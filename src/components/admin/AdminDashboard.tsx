import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FileText,
  FolderOpen,
  Users,
  Settings,
  Plus,
  Edit3,
  Trash2,
  ExternalLink,
  LogOut,
  Upload,
  Eye,
  Code,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Lock,
  Database,
  Sun,
  Moon,
  Search,
} from 'lucide-react';
import type { BlogAuthor, BlogCategory, BlogPost } from '@/lib/directus';

interface AuthUser {
  id: number;
  email: string;
  name: string;
  role: 'admin' | 'editor';
  tfa_enabled?: boolean;
}

interface CmsUserItem extends AuthUser {
  created_at: string;
}

interface DashboardStats {
  driver: 'postgresql' | 'sqlite';
  totalPosts: number;
  publishedPosts: number;
  draftPosts: number;
  scheduledPosts: number;
  totalCategories: number;
  totalAuthors: number;
  totalUsers: number;
}

type AdminTab = 'posts' | 'categories' | 'authors' | 'settings';

interface PostFormState {
  id?: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_image: string;
  cover_alt: string;
  cover_caption: string;
  category_id: string;
  author_id: string;
  related_tool: string;
  tagsInput: string;
  seo_title: string;
  seo_description: string;
  canonical_url: string;
  noindex: boolean;
  status: 'draft' | 'review' | 'scheduled' | 'published' | 'archived';
  publish_date: string;
}

const EMPTY_FORM: PostFormState = {
  title: '',
  slug: '',
  excerpt: '',
  content: '<h2>Introduction</h2>\n<p>Write your original, helpful blog post here...</p>',
  cover_image: '',
  cover_alt: '',
  cover_caption: '',
  category_id: '',
  author_id: '',
  related_tool: '',
  tagsInput: '',
  seo_title: '',
  seo_description: '',
  canonical_url: '',
  noindex: false,
  status: 'draft',
  publish_date: new Date().toISOString().slice(0, 16),
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export const AdminDashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('posts');
  const [isDark, setIsDark] = useState(false);

  // Auth login form
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginTotp, setLoginTotp] = useState('');
  const [needsTfa, setNeedsTfa] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginBusy, setLoginBusy] = useState(false);

  // 2FA setup state
  const [tfaSetup, setTfaSetup] = useState<{ secret: string; otpauthUri: string } | null>(null);
  const [tfaVerifyCode, setTfaVerifyCode] = useState('');

  // CMS Data
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [authors, setAuthors] = useState<BlogAuthor[]>([]);
  const [users, setUsers] = useState<CmsUserItem[]>([]);

  // Posts filtering & editor
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingPost, setEditingPost] = useState<PostFormState | null>(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [savingPost, setSavingPost] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const coverInputRef = useRef<HTMLInputElement | null>(null);

  // Category / Author / User forms
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [newAuthorName, setNewAuthorName] = useState('');
  const [newAuthorBio, setNewAuthorBio] = useState('');
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPass, setNewUserPass] = useState('');
  const [newUserRole, setNewUserRole] = useState<'editor' | 'admin'>('editor');

  // Notifications
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [purging, setPurging] = useState(false);

  const notify = useCallback((type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 4500);
  }, []);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'));
  }, []);

  const toggleTheme = () => {
    const next = !document.documentElement.classList.contains('dark');
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem('tf_theme', next ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
    setIsDark(next);
  };

  const loadCmsData = useCallback(async (currentUser: AuthUser) => {
    const [postsRes, catsRes, authsRes, meRes] = await Promise.all([
      fetch('/api/admin/posts'),
      fetch('/api/admin/categories'),
      fetch('/api/admin/authors'),
      fetch('/api/auth/me'),
    ]);

    if (postsRes.ok) {
      const data = (await postsRes.json()) as { posts: BlogPost[] };
      setPosts(data.posts);
    }
    if (catsRes.ok) {
      const data = (await catsRes.json()) as { categories: BlogCategory[] };
      setCategories(data.categories);
    }
    if (authsRes.ok) {
      const data = (await authsRes.json()) as { authors: BlogAuthor[] };
      setAuthors(data.authors);
    }
    if (meRes.ok) {
      const data = (await meRes.json()) as { stats?: DashboardStats };
      if (data.stats) setStats(data.stats);
    }

    if (currentUser.role === 'admin') {
      const usersRes = await fetch('/api/admin/users');
      if (usersRes.ok) {
        const data = (await usersRes.json()) as { users: CmsUserItem[] };
        setUsers(data.users);
      }
    }
  }, []);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then(async (data: { authenticated?: boolean; user?: AuthUser; stats?: DashboardStats }) => {
        if (data.authenticated && data.user) {
          setUser(data.user);
          if (data.stats) setStats(data.stats);
          await loadCmsData(data.user);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [loadCmsData]);

  const handleLogin = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoginError(null);
    setLoginBusy(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: loginEmail,
          password: loginPassword,
          ...(loginTotp ? { totpCode: loginTotp } : {}),
        }),
      });
      const data = (await res.json()) as { user?: AuthUser; error?: string; requiresTfa?: boolean };
      if (!res.ok || !data.user) {
        if (data.requiresTfa) setNeedsTfa(true);
        setLoginError(data.error || 'Login failed.');
        return;
      }
      setUser(data.user);
      setLoginPassword('');
      setLoginTotp('');
      setNeedsTfa(false);
      await loadCmsData(data.user);
    } catch {
      setLoginError('Network error during login.');
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setPosts([]);
    setEditingPost(null);
  };

  const openNewPost = () => {
    setPreviewMode(false);
    setEditingPost({
      ...EMPTY_FORM,
      category_id: categories[0] ? String(categories[0].id) : '',
      author_id: authors[0] ? String(authors[0].id) : '',
      publish_date: new Date().toISOString().slice(0, 16),
    });
  };

  const openEditPost = (post: BlogPost) => {
    setPreviewMode(false);
    setEditingPost({
      id: Number(post.id),
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      content: post.content,
      cover_image: post.cover_image || '',
      cover_alt: post.cover_alt || '',
      cover_caption: post.cover_caption || '',
      category_id: post.category ? String(post.category.id) : '',
      author_id: post.author ? String(post.author.id) : '',
      related_tool: post.related_tool || '',
      tagsInput: (post.tags || []).join(', '),
      seo_title: post.seo_title || '',
      seo_description: post.seo_description || '',
      canonical_url: post.canonical_url || '',
      noindex: Boolean(post.noindex),
      status: post.status,
      publish_date: post.publish_date
        ? new Date(post.publish_date).toISOString().slice(0, 16)
        : new Date().toISOString().slice(0, 16),
    });
  };

  const handleUploadCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingPost) return;
    setUploadingCover(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        notify('error', data.error || 'Image upload failed.');
        return;
      }
      setEditingPost({ ...editingPost, cover_image: data.url });
      notify('success', 'Cover image uploaded!');
    } catch {
      notify('error', 'Failed to upload image.');
    } finally {
      setUploadingCover(false);
      if (coverInputRef.current) coverInputRef.current.value = '';
    }
  };

  const handleSavePost = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingPost || !user) return;
    setSavingPost(true);
    try {
      const payload = {
        title: editingPost.title,
        slug: editingPost.slug || slugify(editingPost.title),
        excerpt: editingPost.excerpt,
        content: editingPost.content,
        cover_image: editingPost.cover_image,
        cover_alt: editingPost.cover_alt,
        cover_caption: editingPost.cover_caption,
        category_id: editingPost.category_id ? Number(editingPost.category_id) : null,
        author_id: editingPost.author_id ? Number(editingPost.author_id) : null,
        related_tool: editingPost.related_tool,
        tags: editingPost.tagsInput
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        seo_title: editingPost.seo_title,
        seo_description: editingPost.seo_description,
        canonical_url: editingPost.canonical_url,
        noindex: editingPost.noindex,
        status: editingPost.status,
        publish_date: new Date(editingPost.publish_date).toISOString(),
      };

      const isUpdate = typeof editingPost.id === 'number';
      const url = isUpdate ? `/api/admin/posts/${editingPost.id}` : '/api/admin/posts';
      const res = await fetch(url, {
        method: isUpdate ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { post?: BlogPost; error?: string };
      if (!res.ok) {
        notify('error', data.error || 'Failed to save post.');
        return;
      }

      notify('success', isUpdate ? 'Post updated successfully.' : 'New post created!');
      setEditingPost(null);
      await loadCmsData(user);
    } catch {
      notify('error', 'Network error while saving post.');
    } finally {
      setSavingPost(false);
    }
  };

  const handleDeletePost = async (post: BlogPost) => {
    if (!user || !window.confirm(`Delete "${post.title}" permanently?`)) return;
    const res = await fetch(`/api/admin/posts/${post.id}`, { method: 'DELETE' });
    if (res.ok) {
      notify('success', 'Post deleted.');
      await loadCmsData(user);
    } else {
      notify('error', 'Could not delete post.');
    }
  };

  const handleCreateCategory = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user || !newCatName.trim()) return;
    const res = await fetch('/api/admin/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newCatName, description: newCatDesc }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      notify('error', data.error || 'Failed to add category.');
      return;
    }
    setNewCatName('');
    setNewCatDesc('');
    notify('success', 'Category added.');
    await loadCmsData(user);
  };

  const handleDeleteCategory = async (id: number) => {
    if (!user || !window.confirm('Delete this category?')) return;
    const res = await fetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
    if (res.ok) {
      notify('success', 'Category deleted.');
      await loadCmsData(user);
    } else {
      const data = (await res.json()) as { error?: string };
      notify('error', data.error || 'Cannot delete category.');
    }
  };

  const handleCreateAuthor = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user || !newAuthorName.trim()) return;
    const res = await fetch('/api/admin/authors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newAuthorName, bio: newAuthorBio }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      notify('error', data.error || 'Failed to add author.');
      return;
    }
    setNewAuthorName('');
    setNewAuthorBio('');
    notify('success', 'Author added.');
    await loadCmsData(user);
  };

  const handleDeleteAuthor = async (id: number) => {
    if (!user || !window.confirm('Delete this author?')) return;
    const res = await fetch(`/api/admin/authors/${id}`, { method: 'DELETE' });
    if (res.ok) {
      notify('success', 'Author deleted.');
      await loadCmsData(user);
    } else {
      const data = (await res.json()) as { error?: string };
      notify('error', data.error || 'Cannot delete author.');
    }
  };

  const handleCreateUser = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: newUserName,
        email: newUserEmail,
        password: newUserPass,
        role: newUserRole,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      notify('error', data.error || 'Could not create user.');
      return;
    }
    setNewUserName('');
    setNewUserEmail('');
    setNewUserPass('');
    notify('success', 'User account created.');
    await loadCmsData(user);
  };

  const handleDeleteUser = async (id: number) => {
    if (!user || !window.confirm('Remove this user account?')) return;
    const res = await fetch(`/api/admin/users/${id}`, { method: 'DELETE' });
    const data = (await res.json()) as { error?: string };
    if (res.ok) {
      notify('success', 'User removed.');
      await loadCmsData(user);
    } else {
      notify('error', data.error || 'Cannot remove user.');
    }
  };

  const handleStartTfa = async () => {
    const res = await fetch('/api/auth/tfa', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'setup' }),
    });
    const data = (await res.json()) as { secret?: string; otpauthUri?: string; error?: string };
    if (res.ok && data.secret && data.otpauthUri) {
      setTfaSetup({ secret: data.secret, otpauthUri: data.otpauthUri });
    } else {
      notify('error', data.error || 'Could not initialize 2FA.');
    }
  };

  const handleEnableTfa = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const res = await fetch('/api/auth/tfa', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'enable', code: tfaVerifyCode }),
    });
    const data = (await res.json()) as { tfa_enabled?: boolean; message?: string; error?: string };
    if (res.ok && data.tfa_enabled && user) {
      setUser({ ...user, tfa_enabled: true });
      setTfaSetup(null);
      setTfaVerifyCode('');
      notify('success', data.message || 'Two-factor authentication enabled!');
    } else {
      notify('error', data.error || 'Invalid verification code.');
    }
  };

  const handlePurgeCloudflare = async () => {
    setPurging(true);
    try {
      const res = await fetch('/api/admin/purge-cache', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paths: ['/blog', '/rss.xml', '/'] }),
      });
      const data = (await res.json()) as { success?: boolean; message?: string };
      notify(data.success ? 'success' : 'error', data.message || 'Purge finished.');
    } catch {
      notify('error', 'Failed to reach Cloudflare purge endpoint.');
    } finally {
      setPurging(false);
    }
  };

  const insertSnippet = (snippet: string) => {
    if (!editingPost) return;
    setEditingPost({ ...editingPost, content: `${editingPost.content}\n${snippet}` });
  };

  const filteredPosts = useMemo(() => {
    return posts.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        (p.category?.name || '').toLowerCase().includes(q)
      );
    });
  }, [posts, statusFilter, searchQuery]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface text-sm text-on-surface-variant">
        Loading ToolsFlash Admin...
      </div>
    );
  }

  // ---- LOGIN VIEW ----
  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-surface-container-low px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-outline-variant bg-surface p-7 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <a href="/" className="flex items-center gap-2.5">
              <img src="/favicon.svg?v=2" alt="" className="h-9 w-9 rounded-lg" />
              <span className="font-headline text-xl font-bold text-on-surface">
                Tools<span className="text-primary">Flash</span>{' '}
                <span className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  Admin
                </span>
              </span>
            </a>
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>

          <h1 className="font-headline text-2xl font-bold text-on-surface">Blog CMS Sign In</h1>
          <p className="mt-1 text-sm text-on-surface-variant">
            Manage blog posts, categories, authors, and SEO metadata.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-on-surface">
                Email Address
              </label>
              <input
                id="admin-email"
                type="email"
                required
                placeholder="owner@example.com"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-outline-variant bg-surface px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="admin-pass" className="block text-xs font-semibold text-on-surface">
                Password
              </label>
              <input
                id="admin-pass"
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter password"
                className="mt-1.5 w-full rounded-lg border border-outline-variant bg-surface px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none"
              />
            </div>

            {needsTfa && (
              <div>
                <label htmlFor="admin-totp" className="block text-xs font-semibold text-on-surface">
                  2FA Authenticator Code (6 digits)
                </label>
                <input
                  id="admin-totp"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  value={loginTotp}
                  onChange={(e) => setLoginTotp(e.target.value)}
                  placeholder="123456"
                  className="mt-1.5 w-full rounded-lg border border-outline-variant bg-surface px-3.5 py-2.5 font-mono text-sm tracking-widest text-on-surface focus:border-primary focus:outline-none"
                />
              </div>
            )}

            {loginError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-lg border border-error/30 bg-error-container px-3.5 py-2.5 text-xs font-medium text-on-error-container"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loginBusy}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-on-primary-container disabled:opacity-50"
            >
              <Lock className="h-4 w-4" />
              {loginBusy ? 'Signing in...' : 'Sign In to Dashboard'}
            </button>
          </form>

          <div className="mt-6 rounded-xl border border-outline-variant bg-surface-container-low p-3.5 text-xs text-on-surface-variant">
            <p className="font-semibold text-on-surface">First-boot Admin Account:</p>
            <p className="mt-1 leading-relaxed">
              Configure <code>ADMIN_EMAIL</code> and a strong 16+ character{' '}
              <code>ADMIN_PASSWORD</code> in your server <code>.env</code> file before first start,
              then enable Two-Factor Authentication (2FA) under Settings immediately.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ---- AUTHENTICATED DASHBOARD ----
  return (
    <div className="min-h-screen bg-surface-container-low text-on-surface">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-outline-variant bg-surface/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <a href="/" className="flex items-center gap-2">
              <img src="/favicon.svg?v=2" alt="" className="h-8 w-8 rounded-lg" />
              <span className="font-headline text-lg font-bold">
                Tools<span className="text-primary">Flash</span>
              </span>
            </a>
            <span className="rounded-full bg-primary-container px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-on-primary-container">
              {user.role}
            </span>
            {stats && (
              <span className="hidden items-center gap-1 rounded-full border border-outline-variant bg-surface-container-low px-2.5 py-0.5 font-mono text-[11px] text-on-surface-variant sm:inline-flex">
                <Database className="h-3 w-3" />
                {stats.driver}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="/blog"
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-1.5 rounded-lg border border-outline-variant px-3 py-1.5 text-xs font-semibold text-on-surface-variant hover:bg-surface-container sm:inline-flex"
            >
              View Live Blog
              <ExternalLink className="h-3.5 w-3.5" />
            </a>

            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-outline-variant px-3 py-1.5 text-xs font-semibold text-on-surface-variant hover:bg-surface-container"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {/* Toast */}
        {toast && (
          <div
            role="status"
            className={`mb-5 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium ${
              toast.type === 'success'
                ? 'border-tertiary/30 bg-tertiary-container text-on-tertiary-container'
                : 'border-error/30 bg-error-container text-on-error-container'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{toast.text}</span>
          </div>
        )}

        {/* Stats Strip */}
        {stats && !editingPost && (
          <div className="mb-7 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-outline-variant bg-surface p-4">
              <p className="text-xs font-semibold text-on-surface-variant">Published Posts</p>
              <p className="mt-1 font-headline text-2xl font-bold text-tertiary">
                {stats.publishedPosts}
              </p>
            </div>
            <div className="rounded-xl border border-outline-variant bg-surface p-4">
              <p className="text-xs font-semibold text-on-surface-variant">Drafts / Scheduled</p>
              <p className="mt-1 font-headline text-2xl font-bold text-secondary">
                {stats.draftPosts} / {stats.scheduledPosts}
              </p>
            </div>
            <div className="rounded-xl border border-outline-variant bg-surface p-4">
              <p className="text-xs font-semibold text-on-surface-variant">Categories</p>
              <p className="mt-1 font-headline text-2xl font-bold text-on-surface">
                {stats.totalCategories}
              </p>
            </div>
            <div className="rounded-xl border border-outline-variant bg-surface p-4">
              <p className="text-xs font-semibold text-on-surface-variant">Authors</p>
              <p className="mt-1 font-headline text-2xl font-bold text-on-surface">
                {stats.totalAuthors}
              </p>
            </div>
          </div>
        )}

        {/* Navigation Tabs */}
        {!editingPost && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant pb-3">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'posts', label: 'Posts', Icon: FileText },
                  { id: 'categories', label: 'Categories', Icon: FolderOpen },
                  { id: 'authors', label: 'Authors', Icon: Users },
                  ...(user.role === 'admin'
                    ? [{ id: 'settings' as const, label: 'Users & Settings', Icon: Settings }]
                    : []),
                ] as const
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                    activeTab === id
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface text-on-surface-variant hover:bg-surface-container'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              ))}
            </div>

            {activeTab === 'posts' && (
              <button
                type="button"
                onClick={openNewPost}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-on-primary hover:bg-on-primary-container"
              >
                <Plus className="h-4 w-4" />
                New Post
              </button>
            )}
          </div>
        )}

        {/* POST EDITOR VIEW */}
        {editingPost && (
          <form
            onSubmit={handleSavePost}
            className="space-y-6 rounded-2xl border border-outline-variant bg-surface p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant pb-4">
              <div>
                <h2 className="font-headline text-xl font-bold">
                  {editingPost.id ? 'Edit Blog Post' : 'Create New Blog Post'}
                </h2>
                <p className="text-xs text-on-surface-variant">
                  Published posts automatically update /blog, /rss.xml, and trigger Cloudflare purge.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingPost(null)}
                  className="cursor-pointer rounded-lg border border-outline-variant px-3.5 py-2 text-xs font-semibold text-on-surface-variant hover:bg-surface-container"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingPost}
                  className="cursor-pointer rounded-lg bg-primary px-5 py-2 text-xs font-semibold text-on-primary hover:bg-on-primary-container disabled:opacity-50"
                >
                  {savingPost ? 'Saving...' : 'Save Post'}
                </button>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
              {/* Main fields */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold">Title</label>
                  <input
                    type="text"
                    required
                    value={editingPost.title}
                    onChange={(e) => {
                      const nextTitle = e.target.value;
                      setEditingPost({
                        ...editingPost,
                        title: nextTitle,
                        slug: editingPost.id ? editingPost.slug : slugify(nextTitle),
                      });
                    }}
                    placeholder="e.g. How to Compress PDF Files Fast"
                    className="mt-1.5 w-full rounded-lg border border-outline-variant bg-surface px-3.5 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold">Slug (URL: /blog/slug)</label>
                  <input
                    type="text"
                    required
                    value={editingPost.slug}
                    onChange={(e) => setEditingPost({ ...editingPost, slug: slugify(e.target.value) })}
                    className="mt-1.5 w-full rounded-lg border border-outline-variant bg-surface px-3.5 py-2 font-mono text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold">Excerpt / Summary</label>
                  <textarea
                    rows={2}
                    required
                    value={editingPost.excerpt}
                    onChange={(e) => setEditingPost({ ...editingPost, excerpt: e.target.value })}
                    className="mt-1.5 w-full rounded-lg border border-outline-variant bg-surface px-3.5 py-2 text-sm"
                  />
                </div>

                {/* Content Editor + Preview */}
                <div>
                  <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                    <label className="text-xs font-semibold">Article Content (HTML)</label>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => insertSnippet('<h2>Section Heading</h2>\n<p>Paragraph text...</p>')}
                        className="cursor-pointer rounded border border-outline-variant px-2 py-1 text-[11px] font-semibold hover:bg-surface-container"
                      >
                        + H2
                      </button>
                      <button
                        type="button"
                        onClick={() => insertSnippet('<ul>\n  <li>Point one</li>\n  <li>Point two</li>\n</ul>')}
                        className="cursor-pointer rounded border border-outline-variant px-2 py-1 text-[11px] font-semibold hover:bg-surface-container"
                      >
                        + List
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          insertSnippet(
                            '<p>Try our free <a href="/pdf-tools/merge-pdf">Merge PDF tool</a> right in your browser.</p>'
                          )
                        }
                        className="cursor-pointer rounded border border-outline-variant px-2 py-1 text-[11px] font-semibold hover:bg-surface-container"
                      >
                        + Tool Link
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewMode((v) => !v)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded bg-primary-container px-2.5 py-1 text-[11px] font-semibold text-on-primary-container"
                      >
                        {previewMode ? <Code className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                        {previewMode ? 'Edit HTML' : 'Live Preview'}
                      </button>
                    </div>
                  </div>

                  {previewMode ? (
                    <div
                      className="prose-content min-h-[280px] rounded-xl border border-outline-variant bg-surface-container-low p-5"
                      dangerouslySetInnerHTML={{ __html: editingPost.content }}
                    />
                  ) : (
                    <textarea
                      rows={13}
                      required
                      value={editingPost.content}
                      onChange={(e) => setEditingPost({ ...editingPost, content: e.target.value })}
                      className="w-full rounded-xl border border-outline-variant bg-surface p-3.5 font-mono text-xs leading-relaxed"
                    />
                  )}
                </div>
              </div>

              {/* Right sidebar metadata */}
              <div className="space-y-4 rounded-xl border border-outline-variant bg-surface-container-low p-4">
                <div>
                  <label className="block text-xs font-semibold">Status</label>
                  <select
                    value={editingPost.status}
                    onChange={(e) =>
                      setEditingPost({
                        ...editingPost,
                        status: e.target.value as PostFormState['status'],
                      })
                    }
                    className="mt-1.5 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-sm"
                  >
                    <option value="draft">Draft</option>
                    <option value="review">In Review</option>
                    <option value="scheduled">Scheduled</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold">Publish Date</label>
                  <input
                    type="datetime-local"
                    value={editingPost.publish_date}
                    onChange={(e) => setEditingPost({ ...editingPost, publish_date: e.target.value })}
                    className="mt-1.5 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold">Category</label>
                  <select
                    value={editingPost.category_id}
                    onChange={(e) => setEditingPost({ ...editingPost, category_id: e.target.value })}
                    className="mt-1.5 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-sm"
                  >
                    <option value="">Uncategorized</option>
                    {categories.map((c) => (
                      <option key={String(c.id)} value={String(c.id)}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold">Author</label>
                  <select
                    value={editingPost.author_id}
                    onChange={(e) => setEditingPost({ ...editingPost, author_id: e.target.value })}
                    className="mt-1.5 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-sm"
                  >
                    <option value="">Default Author</option>
                    {authors.map((a) => (
                      <option key={String(a.id)} value={String(a.id)}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold">Tags (comma separated)</label>
                  <input
                    type="text"
                    value={editingPost.tagsInput}
                    onChange={(e) => setEditingPost({ ...editingPost, tagsInput: e.target.value })}
                    placeholder="pdf, privacy, tutorial"
                    className="mt-1.5 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold">Related Tool Slug (optional)</label>
                  <input
                    type="text"
                    value={editingPost.related_tool}
                    onChange={(e) => setEditingPost({ ...editingPost, related_tool: e.target.value })}
                    placeholder="merge-pdf, compress-image..."
                    className="mt-1.5 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 font-mono text-xs"
                  />
                </div>

                {/* Cover Image Upload */}
                <div>
                  <label className="block text-xs font-semibold">Cover Image</label>
                  <div className="mt-1.5 flex gap-2">
                    <input
                      type="text"
                      value={editingPost.cover_image}
                      onChange={(e) => setEditingPost({ ...editingPost, cover_image: e.target.value })}
                      placeholder="/api/media/..."
                      className="min-w-0 flex-1 rounded-lg border border-outline-variant bg-surface px-2.5 py-1.5 font-mono text-xs"
                    />
                    <button
                      type="button"
                      disabled={uploadingCover}
                      onClick={() => coverInputRef.current?.click()}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-on-primary"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      {uploadingCover ? '...' : 'Upload'}
                    </button>
                    <input
                      ref={coverInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
                      className="sr-only"
                      onChange={handleUploadCover}
                    />
                  </div>
                  {editingPost.cover_image && (
                    <img
                      src={editingPost.cover_image}
                      alt={editingPost.cover_alt || 'Cover preview'}
                      className="mt-2 aspect-video w-full rounded-lg border border-outline-variant object-cover"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold">
                    Cover Alt Text {editingPost.cover_image ? '(Required)' : ''}
                  </label>
                  <input
                    type="text"
                    required={Boolean(editingPost.cover_image)}
                    value={editingPost.cover_alt}
                    onChange={(e) => setEditingPost({ ...editingPost, cover_alt: e.target.value })}
                    placeholder="Specific description for Google Images & screen readers"
                    className="mt-1.5 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold">Cover Caption (optional)</label>
                  <input
                    type="text"
                    value={editingPost.cover_caption}
                    onChange={(e) => setEditingPost({ ...editingPost, cover_caption: e.target.value })}
                    placeholder="Visible caption beneath cover image"
                    className="mt-1.5 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-xs"
                  />
                </div>

                {/* SEO Meta */}
                <div className="border-t border-outline-variant pt-4">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold">SEO Title</label>
                    <span
                      className={`font-mono text-[11px] ${
                        editingPost.seo_title.length > 60 ? 'text-error' : 'text-on-surface-variant'
                      }`}
                    >
                      {editingPost.seo_title.length}/60
                    </span>
                  </div>
                  <input
                    type="text"
                    value={editingPost.seo_title}
                    onChange={(e) => setEditingPost({ ...editingPost, seo_title: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-outline-variant bg-surface px-3 py-1.5 text-xs"
                  />

                  <div className="mt-3 flex items-center justify-between">
                    <label className="text-xs font-semibold">SEO Description</label>
                    <span
                      className={`font-mono text-[11px] ${
                        editingPost.seo_description.length > 155
                          ? 'text-error'
                          : 'text-on-surface-variant'
                      }`}
                    >
                      {editingPost.seo_description.length}/155
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    value={editingPost.seo_description}
                    onChange={(e) =>
                      setEditingPost({ ...editingPost, seo_description: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-outline-variant bg-surface px-3 py-1.5 text-xs"
                  />

                  <label className="mt-3 block text-xs font-semibold">Canonical URL (optional)</label>
                  <input
                    type="url"
                    value={editingPost.canonical_url}
                    onChange={(e) =>
                      setEditingPost({ ...editingPost, canonical_url: e.target.value })
                    }
                    placeholder="Leave blank for default self-canonical"
                    className="mt-1 w-full rounded-lg border border-outline-variant bg-surface px-3 py-1.5 font-mono text-xs"
                  />

                  <label className="mt-3 flex cursor-pointer items-center gap-2 text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={editingPost.noindex}
                      onChange={(e) => setEditingPost({ ...editingPost, noindex: e.target.checked })}
                    />
                    <span>Exclude from search engines (noindex)</span>
                  </label>
                </div>
              </div>
            </div>
          </form>
        )}

        {/* POSTS LIST TAB */}
        {!editingPost && activeTab === 'posts' && (
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-1.5">
                {(['all', 'published', 'draft', 'review', 'scheduled', 'archived'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                      statusFilter === st
                        ? 'bg-primary text-on-primary'
                        : 'border border-outline-variant bg-surface text-on-surface-variant hover:bg-surface-container'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-on-surface-variant" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search posts..."
                  className="w-full rounded-lg border border-outline-variant bg-surface py-2 pr-3 pl-9 text-xs"
                />
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-outline-variant bg-surface">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-outline-variant bg-surface-container-low text-xs uppercase text-on-surface-variant">
                    <tr>
                      <th className="px-4 py-3">Post</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Publish Date</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {filteredPosts.map((post) => (
                      <tr key={String(post.id)} className="hover:bg-surface-container-low/70">
                        <td className="px-4 py-3">
                          <p className="font-semibold text-on-surface">{post.title}</p>
                          <p className="font-mono text-xs text-on-surface-variant">
                            /blog/{post.slug}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-xs text-on-surface-variant">
                          {post.category?.name || '—'}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${
                              post.status === 'published'
                                ? 'bg-tertiary-container text-on-tertiary-container'
                                : post.status === 'scheduled'
                                  ? 'bg-secondary-container text-on-secondary-container'
                                  : 'bg-surface-container text-on-surface-variant'
                            }`}
                          >
                            {post.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-on-surface-variant">
                          {new Date(post.publish_date).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1">
                            {post.status === 'published' && (
                              <a
                                href={`/blog/${post.slug}`}
                                target="_blank"
                                rel="noreferrer"
                                title="Open live post"
                                className="rounded-md p-1.5 text-on-surface-variant hover:bg-surface-container hover:text-primary"
                              >
                                <ExternalLink className="h-4 w-4" />
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => openEditPost(post)}
                              title="Edit post"
                              className="cursor-pointer rounded-md p-1.5 text-on-surface-variant hover:bg-surface-container hover:text-primary"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeletePost(post)}
                              title="Delete post"
                              className="cursor-pointer rounded-md p-1.5 text-on-surface-variant hover:bg-error-container hover:text-error"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredPosts.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-xs text-on-surface-variant">
                          No posts match your filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* CATEGORIES TAB */}
        {!editingPost && activeTab === 'categories' && (
          <div className="grid gap-6 md:grid-cols-[1fr_340px]">
            <div className="divide-y divide-outline-variant rounded-2xl border border-outline-variant bg-surface">
              {categories.map((cat) => (
                <div key={String(cat.id)} className="flex items-center justify-between gap-4 p-4">
                  <div>
                    <p className="font-semibold text-on-surface">{cat.name}</p>
                    <p className="font-mono text-xs text-on-surface-variant">/blog/category/{cat.slug}</p>
                    {cat.description && (
                      <p className="mt-1 text-xs text-on-surface-variant">{cat.description}</p>
                    )}
                  </div>
                  {user.role === 'admin' && (
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(Number(cat.id))}
                      className="cursor-pointer rounded-md p-1.5 text-on-surface-variant hover:bg-error-container hover:text-error"
                      title="Delete category"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <form
              onSubmit={handleCreateCategory}
              className="h-fit space-y-3 rounded-2xl border border-outline-variant bg-surface p-5"
            >
              <h3 className="font-headline text-base font-bold">Add Category</h3>
              <div>
                <label className="block text-xs font-semibold">Name</label>
                <input
                  type="text"
                  required
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="e.g. Calculators"
                  className="mt-1 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">Description</label>
                <textarea
                  rows={2}
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full cursor-pointer rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-on-primary"
              >
                Create Category
              </button>
            </form>
          </div>
        )}

        {/* AUTHORS TAB */}
        {!editingPost && activeTab === 'authors' && (
          <div className="grid gap-6 md:grid-cols-[1fr_340px]">
            <div className="divide-y divide-outline-variant rounded-2xl border border-outline-variant bg-surface">
              {authors.map((a) => (
                <div key={String(a.id)} className="flex items-center justify-between gap-4 p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-xs font-bold text-on-primary">
                      {a.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-on-surface">{a.name}</p>
                      {a.bio && <p className="text-xs text-on-surface-variant">{a.bio}</p>}
                    </div>
                  </div>
                  {user.role === 'admin' && (
                    <button
                      type="button"
                      onClick={() => handleDeleteAuthor(Number(a.id))}
                      className="cursor-pointer rounded-md p-1.5 text-on-surface-variant hover:bg-error-container hover:text-error"
                      title="Delete author"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <form
              onSubmit={handleCreateAuthor}
              className="h-fit space-y-3 rounded-2xl border border-outline-variant bg-surface p-5"
            >
              <h3 className="font-headline text-base font-bold">Add Author</h3>
              <div>
                <label className="block text-xs font-semibold">Full Name</label>
                <input
                  type="text"
                  required
                  value={newAuthorName}
                  onChange={(e) => setNewAuthorName(e.target.value)}
                  placeholder="Jane Doe"
                  className="mt-1 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">Bio</label>
                <textarea
                  rows={2}
                  value={newAuthorBio}
                  onChange={(e) => setNewAuthorBio(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full cursor-pointer rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-on-primary"
              >
                Create Author
              </button>
            </form>
          </div>
        )}

        {/* USERS & SETTINGS TAB (Admin Only) */}
        {!editingPost && activeTab === 'settings' && user.role === 'admin' && (
          <div className="space-y-6">
            {/* Two-Factor Authentication (2FA) Card */}
            <div className="rounded-2xl border border-outline-variant bg-surface p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-headline text-base font-bold">
                    Two-Factor Authentication (TOTP 2FA)
                  </h3>
                  <p className="mt-1 text-xs text-on-surface-variant">
                    Status:{' '}
                    <strong className={user.tfa_enabled ? 'text-tertiary' : 'text-error'}>
                      {user.tfa_enabled ? 'Enabled' : 'Not Enabled (Recommended immediately)'}
                    </strong>
                  </p>
                </div>
                {!user.tfa_enabled && !tfaSetup && (
                  <button
                    type="button"
                    onClick={handleStartTfa}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-on-primary"
                  >
                    <Lock className="h-3.5 w-3.5" />
                    Enable 2FA
                  </button>
                )}
              </div>

              {tfaSetup && (
                <form onSubmit={handleEnableTfa} className="mt-4 space-y-3 border-t border-outline-variant pt-4">
                  <p className="text-xs text-on-surface-variant">
                    Add this secret key to Google Authenticator, Authy, or 1Password, then enter the
                    6-digit code to activate 2FA:
                  </p>
                  <div className="rounded-lg border border-outline-variant bg-surface-container-low p-3 font-mono text-xs break-all">
                    <div>
                      <strong>Secret:</strong> {tfaSetup.secret}
                    </div>
                    <div className="mt-1 text-[11px] text-on-surface-variant">
                      <strong>URI:</strong> {tfaSetup.otpauthUri}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]{6}"
                      maxLength={6}
                      required
                      value={tfaVerifyCode}
                      onChange={(e) => setTfaVerifyCode(e.target.value)}
                      placeholder="6-digit code"
                      className="w-40 rounded-lg border border-outline-variant bg-surface px-3 py-2 font-mono text-sm"
                    />
                    <button
                      type="submit"
                      className="cursor-pointer rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-on-primary"
                    >
                      Verify &amp; Activate 2FA
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Cloudflare Cache Purge Card */}
            <div className="flex flex-col gap-4 rounded-2xl border border-outline-variant bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-headline text-base font-bold">Cloudflare Edge Cache Purge</h3>
                <p className="mt-1 text-xs text-on-surface-variant">
                  Purges <code>/blog</code>, <code>/rss.xml</code>, and <code>/</code> immediately
                  using <code>CLOUDFLARE_ZONE_ID</code> &amp; <code>CLOUDFLARE_API_TOKEN</code>.
                </p>
              </div>
              <button
                type="button"
                disabled={purging}
                onClick={handlePurgeCloudflare}
                className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-on-primary disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${purging ? 'animate-spin' : ''}`} />
                {purging ? 'Purging...' : 'Purge Blog Cache'}
              </button>
            </div>

            {/* Users Management */}
            <div className="grid gap-6 md:grid-cols-[1fr_340px]">
              <div className="divide-y divide-outline-variant rounded-2xl border border-outline-variant bg-surface">
                <div className="px-4 py-3">
                  <h3 className="font-headline text-base font-bold">Dashboard Users &amp; Roles</h3>
                </div>
                {users.map((u) => (
                  <div key={u.id} className="flex items-center justify-between gap-4 p-4">
                    <div>
                      <p className="text-sm font-semibold text-on-surface">
                        {u.name}{' '}
                        <span className="ml-1.5 rounded-full bg-surface-container px-2 py-0.5 text-[10px] font-bold uppercase text-on-surface-variant">
                          {u.role}
                        </span>
                      </p>
                      <p className="font-mono text-xs text-on-surface-variant">{u.email}</p>
                    </div>
                    {u.id !== user.id && (
                      <button
                        type="button"
                        onClick={() => handleDeleteUser(u.id)}
                        className="cursor-pointer rounded-md p-1.5 text-on-surface-variant hover:bg-error-container hover:text-error"
                        title="Remove user"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleCreateUser}
                className="h-fit space-y-3 rounded-2xl border border-outline-variant bg-surface p-5"
              >
                <h3 className="font-headline text-base font-bold">Invite Editor / Admin</h3>
                <div>
                  <label className="block text-xs font-semibold">Name</label>
                  <input
                    type="text"
                    required
                    value={newUserName}
                    onChange={(e) => setNewUserName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Email</label>
                  <input
                    type="email"
                    required
                    value={newUserEmail}
                    onChange={(e) => setNewUserEmail(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Password (min 8 chars)</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={newUserPass}
                    onChange={(e) => setNewUserPass(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Role</label>
                  <select
                    value={newUserRole}
                    onChange={(e) => setNewUserRole(e.target.value as 'editor' | 'admin')}
                    className="mt-1 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-sm"
                  >
                    <option value="editor">Editor (posts &amp; media only)</option>
                    <option value="admin">Admin (full access)</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full cursor-pointer rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-on-primary"
                >
                  Create User
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
