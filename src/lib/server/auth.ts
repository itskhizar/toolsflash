import crypto from 'node:crypto';

/**
 * Two-role RBAC model for ToolsFlash CMS:
 * - `admin`: Full access (posts, categories, authors, users/roles, messages, redirects, cache/settings).
 * - `publisher`: SEO blogging workspace (create/edit/publish posts, upload media, create categories/authors;
 *   cannot delete other users' posts or access admin-only user/inbox/redirect/settings management).
 */
export type UserRole = 'admin' | 'publisher';

export type Permission =
  | 'posts:read'
  | 'posts:create'
  | 'posts:edit_own'
  | 'posts:edit_any'
  | 'posts:delete_own'
  | 'posts:delete_any'
  | 'media:upload'
  | 'categories:create'
  | 'categories:delete'
  | 'authors:create'
  | 'authors:delete'
  | 'users:manage'
  | 'messages:manage'
  | 'redirects:manage'
  | 'settings:manage';

export const ROLE_PERMISSIONS: Record<UserRole, ReadonlySet<Permission>> = {
  admin: new Set<Permission>([
    'posts:read',
    'posts:create',
    'posts:edit_own',
    'posts:edit_any',
    'posts:delete_own',
    'posts:delete_any',
    'media:upload',
    'categories:create',
    'categories:delete',
    'authors:create',
    'authors:delete',
    'users:manage',
    'messages:manage',
    'redirects:manage',
    'settings:manage',
  ]),
  publisher: new Set<Permission>([
    'posts:read',
    'posts:create',
    'posts:edit_own',
    'posts:delete_own',
    'media:upload',
    'categories:create',
    'authors:create',
  ]),
};

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.has(permission) ?? false;
}

export function normalizeUserRole(raw: unknown): UserRole {
  const val = String(raw || '').trim().toLowerCase();
  return val === 'admin' ? 'admin' : 'publisher';
}

export interface SessionPayload {
  userId: number;
  email: string;
  name: string;
  role: UserRole;
  exp: number;
}

export const SESSION_COOKIE_NAME = 'tf_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

// Simple in-memory brute-force protection for /api/auth/login
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_FAILURES = 10;
const loginFailures = new Map<string, { count: number; resetAt: number }>();

export function getClientIpFromRequest(request: Request): string {
  const cfIp = request.headers.get('cf-connecting-ip');
  if (cfIp) return cfIp.trim();
  const xff = request.headers.get('x-forwarded-for');
  if (xff) return xff.split(',')[0].trim();
  return 'local';
}

export function isLoginRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = loginFailures.get(ip);
  if (!entry || entry.resetAt <= now) return false;
  return entry.count >= LOGIN_MAX_FAILURES;
}

export function recordLoginFailure(ip: string): void {
  const now = Date.now();
  if (loginFailures.size > 500) {
    for (const [k, v] of loginFailures.entries()) {
      if (v.resetAt <= now) loginFailures.delete(k);
    }
  }
  const existing = loginFailures.get(ip);
  if (!existing || existing.resetAt <= now) {
    loginFailures.set(ip, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
  } else {
    existing.count += 1;
  }
}

export function clearLoginFailures(ip: string): void {
  loginFailures.delete(ip);
}

function getSigningSecret(): string {
  const secret =
    process.env.ADMIN_SECRET ||
    (typeof import.meta !== 'undefined' && import.meta.env?.ADMIN_SECRET) ||
    'toolsflash-dev-session-secret-change-in-production';
  return String(secret);
}

/**
 * Hashes a plaintext password with a random 16-byte salt using Node's built-in scrypt.
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

/**
 * Verifies a plaintext password against a stored `salt:hash` string in constant time.
 */
export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, 'hex');
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

/**
 * Signs a session payload using HMAC-SHA256.
 */
export function signSessionToken(payload: Omit<SessionPayload, 'exp'>): string {
  const fullPayload: SessionPayload = {
    ...payload,
    role: normalizeUserRole(payload.role),
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

/**
 * Verifies a signed session token and checks expiry.
 */
export function verifySessionToken(token: string | undefined | null): SessionPayload | null {
  if (!token || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return {
      ...parsed,
      role: normalizeUserRole(parsed.role),
    };
  } catch {
    return null;
  }
}

export function extractCookieValue(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(';');
  for (const part of parts) {
    const [rawKey, ...rest] = part.trim().split('=');
    if (rawKey === name) {
      return decodeURIComponent(rest.join('='));
    }
  }
  return null;
}

export function getSessionFromRequest(request: Request): SessionPayload | null {
  const token = extractCookieValue(request.headers.get('cookie'), SESSION_COOKIE_NAME);
  return verifySessionToken(token);
}

export function buildSessionCookieHeader(token: string, request: Request): string {
  const isSecure = new URL(request.url).protocol === 'https:';
  const flags = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ];
  if (isSecure) flags.push('Secure');
  return flags.join('; ');
}

export function buildClearSessionCookieHeader(): string {
  return `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

export function jsonResponse(
  data: unknown,
  status = 200,
  extraHeaders?: Record<string, string>
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...(extraHeaders || {}),
    },
  });
}

export function requireSession(
  request: Request,
  allowedRoles: UserRole[] = ['admin', 'publisher']
): { session: SessionPayload } | { error: Response } {
  const session = getSessionFromRequest(request);
  if (!session) {
    return { error: jsonResponse({ error: 'Authentication required. Please sign in.' }, 401) };
  }
  if (!allowedRoles.includes(session.role)) {
    return {
      error: jsonResponse(
        { error: 'Forbidden: insufficient permissions for your account role.' },
        403
      ),
    };
  }
  return { session };
}
