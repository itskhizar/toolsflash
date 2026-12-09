import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard,
  FileText,
  FolderOpen,
  Users,
  UserCog,
  Mail,
  ArrowRightLeft,
  Activity,
  Plus,
  Edit3,
  Trash2,
  ExternalLink,
  LogOut,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Lock,
  Database,
  Sun,
  Moon,
  Search,
  Shield,
  PenTool,
  Eye,
  EyeOff,
  Star,
  KeyRound,
  Globe,
  Sparkles,
  Check,
  X,
} from 'lucide-react';
import type { BlogAuthor, BlogCategory, BlogPost, BlogPostStatus } from '@/lib/directus';
import { analyzeBlogSeo } from '@/lib/seo-analyzer';
import BlogPostEditor, { type PostFormState } from './BlogPostEditor';

type UserRole = 'admin' | 'publisher';

interface AuthUser {
  id: number;
  email: string;
  name: string;
  role: UserRole;
}

interface CmsUserItem extends AuthUser {
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
}

interface CmsPostItem extends BlogPost {
  created_by_user_id?: number | null;
  is_featured?: boolean;
}

interface ContactMessageItem {
  id: number;
  name: string;
  email: string;
  phone: string;
  topic: string;
  message: string;
  created_at: string;
}

interface RedirectItem {
  id: number;
  source_path: string;
  target_path: string;
  status_code: number;
  created_at: string;
}

interface DashboardStats {
  driver: 'postgresql';
  database: string;
  totalPosts: number;
  publishedPosts: number;
  draftPosts: number;
  reviewPosts: number;
  scheduledPosts: number;
  archivedPosts: number;
  totalWordsPublished: number;
  totalCategories: number;
  totalAuthors: number;
  totalUsers: number;
  totalContactMessages: number;
  totalRedirects: number;
}

interface HealthSnapshot {
  status: string;
  uptimeSeconds: number;
  database?: { provider: string; configured: boolean; reachable: boolean };
  cms?: { provider: string; configured: boolean; reachable: boolean };
  smtp?: { configured: boolean };
  memoryMB?: { rss: number; heapUsed: number; heapTotal: number };
  timestamp: string;
}

type DashboardTab =
  | 'overview'
  | 'posts'
  | 'categories'
  | 'authors'
  | 'messages'
  | 'redirects'
  | 'users'
  | 'system';

function createEmptyPostForm(defaultAuthorId = ''): PostFormState {
  return {
    title: '',
    slug: '',
    excerpt: '',
    content:
      '<p><strong>Quick summary:</strong> Explain what readers will achieve in 2 concise sentences using your primary keyword naturally.</p>\n<h2>Step-by-Step Guide</h2>\n<p>Write clear, original instructions with practical settings and browser-privacy benefits.</p>',
    cover_image: '',
    cover_alt: '',
    cover_caption: '',
    og_image: '',
    category_id: '',
    author_id: defaultAuthorId,
    related_tool: '',
    primary_keyword: '',
    secondary_keywords: [],
    search_intent: 'informational',
    tags: [],
    faqs: [],
    seo_title: '',
    seo_description: '',
    canonical_url: '',
    noindex: false,
    is_featured: false,
    status: 'draft',
    publish_date: new Date().toISOString().slice(0, 16),
  };
}

function postToFormState(post: CmsPostItem): PostFormState {
  return {
    id: Number(post.id),
    title: post.title || '',
    slug: post.slug || '',
    excerpt: post.excerpt || '',
    content: post.content || '',
    cover_image: post.cover_image || '',
    cover_alt: post.cover_alt || '',
    cover_caption: post.cover_caption || '',
    og_image: post.og_image || '',
    category_id: post.category ? String(post.category.id) : '',
    author_id: post.author ? String(post.author.id) : '',
    related_tool: post.related_tool || '',
    primary_keyword: post.primary_keyword || '',
    secondary_keywords: Array.isArray(post.secondary_keywords) ? post.secondary_keywords : [],
    search_intent: post.search_intent || 'informational',
    tags: Array.isArray(post.tags) ? post.tags : [],
    faqs: Array.isArray(post.faqs) ? post.faqs : [],
    seo_title: post.seo_title || '',
    seo_description: post.seo_description || '',
    canonical_url: post.canonical_url || '',
    noindex: Boolean(post.noindex),
    is_featured: Boolean(post.is_featured),
    status: post.status || 'draft',
    publish_date: post.publish_date
      ? new Date(post.publish_date).toISOString().slice(0, 16)
      : new Date().toISOString().slice(0, 16),
  };
}

function formatDate(iso?: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatDateTime(iso?: string | null): string {
  if (!iso) return 'Never';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const STATUS_STYLES: Record<BlogPostStatus, string> = {
  published: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  draft: 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30',
  review: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
  scheduled: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
  archived: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
};

export const AdminDashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [dbConfigured, setDbConfigured] = useState(true);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [isDark, setIsDark] = useState(false);

  // Login form (simple & secure, no 2FA)
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginBusy, setLoginBusy] = useState(false);

  // Core CMS data
  const [posts, setPosts] = useState<CmsPostItem[]>([]);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [authors, setAuthors] = useState<BlogAuthor[]>([]);

  // Admin-only data
  const [users, setUsers] = useState<CmsUserItem[]>([]);
  const [messages, setMessages] = useState<ContactMessageItem[]>([]);
  const [redirects, setRedirects] = useState<RedirectItem[]>([]);
  const [health, setHealth] = useState<HealthSnapshot | null>(null);

  // Posts filtering & editor
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [onlyMyPosts, setOnlyMyPosts] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingPost, setEditingPost] = useState<PostFormState | null>(null);
  const [savingPost, setSavingPost] = useState(false);

  // Category / Author forms
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [newAuthorName, setNewAuthorName] = useState('');
  const [newAuthorBio, setNewAuthorBio] = useState('');

  // Admin: User creation & password reset
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPass, setNewUserPass] = useState('');
  const [newUserRole, setNewUserRole] = useState<UserRole>('publisher');
  const [resetPasswordUserId, setResetPasswordUserId] = useState<number | null>(null);
  const [resetPasswordValue, setResetPasswordValue] = useState('');

  // Admin: Redirect form
  const [newRedirectSource, setNewRedirectSource] = useState('');
  const [newRedirectTarget, setNewRedirectTarget] = useState('');
  const [newRedirectCode, setNewRedirectCode] = useState<301 | 302>(301);

  // Notifications & actions
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [purging, setPurging] = useState(false);
  const [refreshingHealth, setRefreshingHealth] = useState(false);

  const isAdmin = user?.role === 'admin';

  const notify = useCallback((type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 5000);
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

  const loadHealth = useCallback(async () => {
    setRefreshingHealth(true);
    try {
      const res = await fetch('/api/health');
      if (res.ok) {
        const data = (await res.json()) as HealthSnapshot;
        setHealth(data);
      }
    } finally {
      setRefreshingHealth(false);
    }
  }, []);

  const loadCmsData = useCallback(
    async (currentUser: AuthUser) => {
      const [postsRes, catsRes, authsRes, meRes] = await Promise.all([
        fetch('/api/admin/posts'),
        fetch('/api/admin/categories'),
        fetch('/api/admin/authors'),
        fetch('/api/auth/me'),
      ]);

      if (postsRes.ok) {
        const data = (await postsRes.json()) as { posts: CmsPostItem[] };
        setPosts(data.posts || []);
      }
      if (catsRes.ok) {
        const data = (await catsRes.json()) as { categories: BlogCategory[] };
        setCategories(data.categories || []);
      }
      if (authsRes.ok) {
        const data = (await authsRes.json()) as { authors: BlogAuthor[] };
        setAuthors(data.authors || []);
      }
      if (meRes.ok) {
        const data = (await meRes.json()) as { stats?: DashboardStats };
        if (data.stats) setStats(data.stats);
      }

      if (currentUser.role === 'admin') {
        const [usersRes, msgsRes, redirsRes] = await Promise.all([
          fetch('/api/admin/users'),
          fetch('/api/admin/messages'),
          fetch('/api/admin/redirects'),
        ]);
        if (usersRes.ok) {
          const data = (await usersRes.json()) as { users: CmsUserItem[] };
          setUsers(data.users || []);
        }
        if (msgsRes.ok) {
          const data = (await msgsRes.json()) as { messages: ContactMessageItem[] };
          setMessages(data.messages || []);
        }
        if (redirsRes.ok) {
          const data = (await redirsRes.json()) as { redirects: RedirectItem[] };
          setRedirects(data.redirects || []);
        }
        void loadHealth();
      }
    },
    [loadHealth]
  );

  // Initial session hydration
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/auth/me');
        const data = (await res.json()) as {
          authenticated: boolean;
          user: AuthUser | null;
          stats?: DashboardStats;
          dbConfigured?: boolean;
          error?: string;
        };
        if (!active) return;

        if (typeof data.dbConfigured === 'boolean') {
          setDbConfigured(data.dbConfigured);
        }
        if (data.authenticated && data.user) {
          setUser(data.user);
          if (data.stats) setStats(data.stats);
          await loadCmsData(data.user);
        } else if (data.error) {
          setLoginError(data.error);
        }
      } catch {
        if (active) setLoginError('Unable to reach server. Make sure the Astro server is running.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [loadCmsData]);

  // Ensure publishers cannot land on admin-only tabs
  useEffect(() => {
    if (
      user &&
      user.role !== 'admin' &&
      (activeTab === 'messages' ||
        activeTab === 'redirects' ||
        activeTab === 'users' ||
        activeTab === 'system')
    ) {
      setActiveTab('overview');
    }
  }, [user, activeTab]);

  const handleLogin = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoginBusy(true);
    setLoginError(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: loginEmail.trim(),
          password: loginPassword,
        }),
      });
      const data = (await res.json()) as {
        user?: AuthUser;
        error?: string;
      };
      if (!res.ok || !data.user) {
        setLoginError(data.error || 'Invalid email or password.');
        return;
      }
      setUser(data.user);
      setLoginPassword('');
      setActiveTab('overview');
      await loadCmsData(data.user);
      notify('success', `Welcome back, ${data.user.name}!`);
    } catch {
      setLoginError('Network error while signing in.');
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setStats(null);
    setPosts([]);
    setUsers([]);
    setMessages([]);
    setRedirects([]);
    setEditingPost(null);
    setActiveTab('overview');
  };

  // Post editor handlers
  const canEditPost = useCallback(
    (post: CmsPostItem): boolean => {
      if (!user) return false;
      if (user.role === 'admin') return true;
      return (
        post.created_by_user_id === null ||
        post.created_by_user_id === undefined ||
        post.created_by_user_id === user.id
      );
    },
    [user]
  );

  const canDeletePost = useCallback(
    (post: CmsPostItem): boolean => {
      if (!user) return false;
      if (user.role === 'admin') return true;
      return post.created_by_user_id === user.id;
    },
    [user]
  );

  const openNewPostEditor = () => {
    const defaultAuthorId = authors.length > 0 ? String(authors[0].id) : '';
    setEditingPost(createEmptyPostForm(defaultAuthorId));
  };

  const openEditPostEditor = (post: CmsPostItem) => {
    if (!canEditPost(post)) {
      notify('error', 'Publishers can only edit posts they created.');
      return;
    }
    setEditingPost(postToFormState(post));
  };

  const handleSavePost = async (overrideStatus?: BlogPostStatus) => {
    if (!editingPost || !user) return;
    if (!editingPost.title.trim()) {
      notify('error', 'Post title is required.');
      return;
    }
    if (editingPost.cover_image.trim() && !editingPost.cover_alt.trim()) {
      notify('error', 'Cover image alt text is required whenever a cover image is set.');
      return;
    }

    setSavingPost(true);
    try {
      const targetStatus = overrideStatus ?? editingPost.status;
      const payload = {
        title: editingPost.title.trim(),
        slug: editingPost.slug.trim(),
        excerpt: editingPost.excerpt.trim(),
        content: editingPost.content,
        cover_image: editingPost.cover_image.trim(),
        cover_alt: editingPost.cover_alt.trim(),
        cover_caption: editingPost.cover_caption.trim(),
        og_image: editingPost.og_image.trim(),
        category_id: editingPost.category_id ? Number(editingPost.category_id) : null,
        author_id: editingPost.author_id ? Number(editingPost.author_id) : null,
        related_tool: editingPost.related_tool.trim(),
        primary_keyword: editingPost.primary_keyword.trim(),
        secondary_keywords: editingPost.secondary_keywords,
        search_intent: editingPost.search_intent || 'informational',
        tags: editingPost.tags,
        faqs: editingPost.faqs,
        seo_title: editingPost.seo_title.trim(),
        seo_description: editingPost.seo_description.trim(),
        canonical_url: editingPost.canonical_url.trim(),
        noindex: editingPost.noindex,
        is_featured: isAdmin ? editingPost.is_featured : false,
        status: targetStatus,
        publish_date: editingPost.publish_date
          ? new Date(editingPost.publish_date).toISOString()
          : new Date().toISOString(),
      };

      const isUpdate = Boolean(editingPost.id);
      const endpoint = isUpdate ? `/api/admin/posts/${editingPost.id}` : '/api/admin/posts';
      const method = isUpdate ? 'PUT' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { post?: CmsPostItem; error?: string };
      if (!res.ok || !data.post) {
        notify('error', data.error || 'Failed to save blog post.');
        return;
      }

      setEditingPost(postToFormState(data.post));
      await loadCmsData(user);
      notify(
        'success',
        targetStatus === 'published'
          ? `Published "${data.post.title}"! Live at /blog/${data.post.slug}`
          : `Saved "${data.post.title}" (${targetStatus}).`
      );
    } catch {
      notify('error', 'Network error while saving post.');
    } finally {
      setSavingPost(false);
    }
  };

  const handleDeletePost = async (post: CmsPostItem) => {
    if (!user) return;
    if (!window.confirm(`Permanently delete "${post.title}"? This cannot be undone.`)) return;

    const res = await fetch(`/api/admin/posts/${post.id}`, { method: 'DELETE' });
    const data = (await res.json()) as { deleted?: boolean; error?: string };
    if (!res.ok) {
      notify('error', data.error || 'Failed to delete post.');
      return;
    }
    notify('success', `Deleted "${post.title}".`);
    await loadCmsData(user);
  };

  // Categories
  const handleQuickCreateCategory = async (name: string): Promise<BlogCategory | null> => {
    const res = await fetch('/api/admin/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name.trim(), description: '' }),
    });
    const data = (await res.json()) as { category?: BlogCategory; error?: string };
    if (!res.ok || !data.category) {
      notify('error', data.error || 'Failed to create category.');
      return null;
    }
    setCategories((prev) => [...prev, data.category!].sort((a, b) => a.name.localeCompare(b.name)));
    notify('success', `Category "${data.category.name}" created.`);
    return data.category;
  };

  const handleCreateCategory = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user || !newCatName.trim()) return;
    const res = await fetch('/api/admin/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newCatName.trim(), description: newCatDesc.trim() }),
    });
    const data = (await res.json()) as { category?: BlogCategory; error?: string };
    if (!res.ok) {
      notify('error', data.error || 'Failed to create category.');
      return;
    }
    setNewCatName('');
    setNewCatDesc('');
    notify('success', `Category "${data.category?.name}" created.`);
    await loadCmsData(user);
  };

  const handleDeleteCategory = async (cat: BlogCategory) => {
    if (!user || !isAdmin) return;
    if (!window.confirm(`Delete category "${cat.name}"? Posts in it will become uncategorized.`)) {
      return;
    }
    const res = await fetch(`/api/admin/categories/${cat.id}`, { method: 'DELETE' });
    if (!res.ok) {
      notify('error', 'Failed to delete category.');
      return;
    }
    notify('success', `Deleted category "${cat.name}".`);
    await loadCmsData(user);
  };

  // Authors
  const handleCreateAuthor = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user || !newAuthorName.trim()) return;
    const res = await fetch('/api/admin/authors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newAuthorName.trim(), bio: newAuthorBio.trim() }),
    });
    const data = (await res.json()) as { author?: BlogAuthor; error?: string };
    if (!res.ok) {
      notify('error', data.error || 'Failed to create author.');
      return;
    }
    setNewAuthorName('');
    setNewAuthorBio('');
    notify('success', `Author "${data.author?.name}" added.`);
    await loadCmsData(user);
  };

  const handleDeleteAuthor = async (author: BlogAuthor) => {
    if (!user || !isAdmin) return;
    if (!window.confirm(`Delete author "${author.name}"?`)) return;
    const res = await fetch(`/api/admin/authors/${author.id}`, { method: 'DELETE' });
    if (!res.ok) {
      notify('error', 'Failed to delete author.');
      return;
    }
    notify('success', `Deleted author "${author.name}".`);
    await loadCmsData(user);
  };

  // Admin: Users & Roles
  const handleCreateUser = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user || !isAdmin) return;
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: newUserName.trim(),
        email: newUserEmail.trim(),
        password: newUserPass,
        role: newUserRole,
      }),
    });
    const data = (await res.json()) as { user?: CmsUserItem; error?: string };
    if (!res.ok) {
      notify('error', data.error || 'Failed to create user.');
      return;
    }
    setNewUserName('');
    setNewUserEmail('');
    setNewUserPass('');
    setNewUserRole('publisher');
    notify('success', `Created ${data.user?.role} account for ${data.user?.email}.`);
    await loadCmsData(user);
  };

  const handleUpdateUser = async (
    target: CmsUserItem,
    patch: { role?: UserRole; is_active?: boolean; password?: string }
  ) => {
    if (!user || !isAdmin) return;
    const res = await fetch(`/api/admin/users/${target.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    const data = (await res.json()) as { user?: CmsUserItem; error?: string };
    if (!res.ok) {
      notify('error', data.error || 'Failed to update user.');
      return;
    }
    if (patch.password) {
      setResetPasswordUserId(null);
      setResetPasswordValue('');
      notify('success', `Password updated for ${target.email}.`);
    } else if (patch.role) {
      notify('success', `${target.name} role changed to ${patch.role}.`);
    } else if (typeof patch.is_active === 'boolean') {
      notify(
        'success',
        `${target.name} account ${patch.is_active ? 'activated' : 'deactivated'}.`
      );
    }
    await loadCmsData(user);
  };

  const handleDeleteUser = async (target: CmsUserItem) => {
    if (!user || !isAdmin) return;
    if (!window.confirm(`Permanently delete user "${target.name}" (${target.email})?`)) return;
    const res = await fetch(`/api/admin/users/${target.id}`, { method: 'DELETE' });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      notify('error', data.error || 'Failed to delete user.');
      return;
    }
    notify('success', `Deleted user ${target.email}.`);
    await loadCmsData(user);
  };

  // Admin: Messages
  const handleDeleteMessage = async (msg: ContactMessageItem) => {
    if (!user || !isAdmin) return;
    if (!window.confirm(`Delete message from ${msg.name}?`)) return;
    const res = await fetch(`/api/admin/messages/${msg.id}`, { method: 'DELETE' });
    if (!res.ok) {
      notify('error', 'Failed to delete message.');
      return;
    }
    notify('success', 'Message removed.');
    await loadCmsData(user);
  };

  // Admin: Redirects
  const handleCreateRedirect = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user || !isAdmin) return;
    const res = await fetch('/api/admin/redirects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        source_path: newRedirectSource.trim(),
        target_path: newRedirectTarget.trim(),
        status_code: newRedirectCode,
      }),
    });
    const data = (await res.json()) as { redirect?: RedirectItem; error?: string };
    if (!res.ok) {
      notify('error', data.error || 'Failed to create redirect.');
      return;
    }
    setNewRedirectSource('');
    setNewRedirectTarget('');
    notify('success', `Redirect ${data.redirect?.source_path} → ${data.redirect?.target_path} saved.`);
    await loadCmsData(user);
  };

  const handleDeleteRedirect = async (item: RedirectItem) => {
    if (!user || !isAdmin) return;
    const res = await fetch(`/api/admin/redirects/${item.id}`, { method: 'DELETE' });
    if (!res.ok) {
      notify('error', 'Failed to delete redirect.');
      return;
    }
    notify('success', `Removed redirect for ${item.source_path}.`);
    await loadCmsData(user);
  };

  // Admin: Cloudflare cache purge
  const handlePurgeCache = async () => {
    if (!isAdmin) return;
    setPurging(true);
    try {
      const res = await fetch('/api/admin/purge-cache', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paths: [
            '/',
            '/blog',
            '/rss.xml',
            '/sitemap-index.xml',
            '/sitemap-blog.xml',
            '/sitemap-images.xml',
          ],
        }),
      });
      const data = (await res.json()) as { purged?: boolean; reason?: string; error?: string };
      if (!res.ok) {
        notify('error', data.error || 'Cache purge failed.');
      } else if (data.purged) {
        notify('success', 'Cloudflare cache purged for blog, RSS, and sitemaps.');
      } else {
        notify('success', data.reason || 'Cloudflare credentials not set — skipped in local mode.');
      }
    } finally {
      setPurging(false);
    }
  };

  // Memoized SEO scores per post
  const postSeoScores = useMemo(() => {
    const map = new Map<string | number, number>();
    for (const p of posts) {
      const report = analyzeBlogSeo({
        title: p.title,
        slug: p.slug,
        excerpt: p.excerpt,
        content: p.content,
        primaryKeyword: p.primary_keyword || '',
        secondaryKeywords: p.secondary_keywords || [],
        seoTitle: p.seo_title || '',
        seoDescription: p.seo_description || '',
        coverImage: p.cover_image || '',
        coverAlt: p.cover_alt || '',
        relatedTool: p.related_tool || '',
        faqs: p.faqs || [],
        noindex: Boolean(p.noindex),
      });
      map.set(p.id, report.score);
    }
    return map;
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (onlyMyPosts && user && p.created_by_user_id !== user.id) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        (p.primary_keyword || '').toLowerCase().includes(q) ||
        (p.category?.name || '').toLowerCase().includes(q) ||
        (p.author?.name || '').toLowerCase().includes(q)
      );
    });
  }, [posts, statusFilter, onlyMyPosts, searchQuery, user]);

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-6 py-4 text-sm font-medium text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
          <RefreshCw className="h-4 w-4 animate-spin text-indigo-600" />
          Loading ToolsFlash CMS Studio…
        </div>
      </div>
    );
  }

  // Unauthenticated Sign-In Screen (Simple & Secure — NO 2FA)
  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 px-4 py-12 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950/20">
        <div className="w-full max-w-md">
          <div className="mb-6 flex items-center justify-between">
            <a
              href="/"
              className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-xs font-extrabold text-white">
                TF
              </span>
              ToolsFlash CMS Studio
            </a>
            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              aria-label="Toggle color theme"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-xl shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600/10 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  Sign in to ToolsFlash
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Admin Dashboard &amp; Publisher SEO Blog Studio
                </p>
              </div>
            </div>

            {!dbConfigured && (
              <div className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-200">
                <p className="font-bold">PostgreSQL DATABASE_URL not configured yet</p>
                <p className="mt-1">
                  Set <code className="font-mono">DATABASE_URL</code> in your local{' '}
                  <code className="font-mono">.env</code> file and run{' '}
                  <code className="font-mono">npm run db:init</code> to create the tables and seed
                  Admin &amp; Publisher accounts.
                </p>
              </div>
            )}

            {loginError && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Email address
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="admin@toolsflash.org"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 pr-10 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loginBusy}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
              >
                {loginBusy ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    Signing in…
                  </>
                ) : (
                  'Sign In'
                )}
              </button>
            </form>

            <div className="mt-6 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-5 dark:border-slate-800">
              <div className="rounded-xl bg-indigo-50/70 p-2.5 dark:bg-indigo-950/30">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                  <Shield className="h-3.5 w-3.5" /> Admin Role
                </div>
                <p className="mt-1 text-[11px] leading-snug text-slate-600 dark:text-slate-400">
                  Full control: all posts, users, messages, redirects &amp; system.
                </p>
              </div>
              <div className="rounded-xl bg-emerald-50/70 p-2.5 dark:bg-emerald-950/30">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                  <PenTool className="h-3.5 w-3.5" /> Publisher Role
                </div>
                <p className="mt-1 text-[11px] leading-snug text-slate-600 dark:text-slate-400">
                  SEO Blog Studio: write, optimize &amp; publish articles.
                </p>
              </div>
            </div>
          </div>

          <p className="mt-5 text-center text-xs text-slate-500">
            Protected by HttpOnly HMAC session cookies, scrypt password hashing &amp; RBAC.
          </p>
        </div>
      </div>
    );
  }

  // Full-Screen WordPress-Style SEO Blog Editor Mode
  if (editingPost) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
        {toast && (
          <div
            role="status"
            className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold shadow-lg ${
              toast.type === 'success'
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950 dark:text-emerald-100'
                : 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-700 dark:bg-rose-950 dark:text-rose-100'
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
        <BlogPostEditor
          post={editingPost}
          onChange={setEditingPost}
          onSave={handleSavePost}
          onCancel={() => setEditingPost(null)}
          saving={savingPost}
          isAdmin={isAdmin}
          categories={categories}
          authors={authors}
          onQuickCreateCategory={handleQuickCreateCategory}
          onNotify={notify}
        />
      </div>
    );
  }

  // Navigation items gated strictly by RBAC role
  type NavItem = {
    id: DashboardTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
    adminOnly?: boolean;
  };
  const allNavItems: NavItem[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'posts', label: 'Blog Posts', icon: FileText, badge: posts.length },
    { id: 'categories', label: 'Categories', icon: FolderOpen, badge: categories.length },
    { id: 'authors', label: 'Authors', icon: Users, badge: authors.length },
    {
      id: 'messages',
      label: 'Contact Inbox',
      icon: Mail,
      badge: messages.length,
      adminOnly: true,
    },
    {
      id: 'redirects',
      label: 'URL Redirects',
      icon: ArrowRightLeft,
      badge: redirects.length,
      adminOnly: true,
    },
    {
      id: 'users',
      label: 'Users & Roles',
      icon: UserCog,
      badge: users.length,
      adminOnly: true,
    },
    { id: 'system', label: 'System & SEO', icon: Activity, adminOnly: true },
  ];
  const navItems = allNavItems.filter((item) => !item.adminOnly || isAdmin);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Floating Toast */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold shadow-lg ${
            toast.type === 'success'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950 dark:text-emerald-100'
              : 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-700 dark:bg-rose-950 dark:text-rose-100'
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

      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <a href="/" className="flex items-center gap-2 font-extrabold text-slate-900 dark:text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-xs font-extrabold text-white">
                TF
              </span>
              <span className="hidden sm:inline">ToolsFlash CMS</span>
            </a>
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
                isAdmin
                  ? 'border-indigo-500/30 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300'
                  : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              }`}
            >
              {isAdmin ? <Shield className="h-3 w-3" /> : <PenTool className="h-3 w-3" />}
              {isAdmin ? 'Admin' : 'Publisher'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openNewPostEditor}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              New Blog Post
            </button>

            <a
              href="/blog"
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-indigo-400 hover:text-indigo-600 sm:inline-flex dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              View Blog
            </a>

            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              aria-label="Toggle color theme"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <div className="hidden items-center gap-2 border-l border-slate-200 pl-3 md:flex dark:border-slate-800">
              <div className="text-right leading-tight">
                <p className="text-xs font-bold text-slate-900 dark:text-white">{user.name}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{user.email}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-rose-300 hover:text-rose-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              title="Sign out"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[230px_1fr]">
        {/* Left Navigation Sidebar */}
        <aside className="space-y-4">
          <nav className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex shrink-0 items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                    active
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-700 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </span>
                  {typeof item.badge === 'number' && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* PostgreSQL Status Card */}
          <div className="hidden rounded-2xl border border-slate-200 bg-white p-4 lg:block dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-100">
              <Database className="h-4 w-4 text-emerald-600" />
              PostgreSQL Connected
            </div>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              Database: <span className="font-mono font-semibold">{stats?.database || 'postgresql'}</span>
            </p>
            <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-[11px] dark:border-slate-800">
              <a
                href="/sitemap-index.xml"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between text-slate-600 hover:text-indigo-600 dark:text-slate-400"
              >
                <span>Sitemap Index</span>
                <ExternalLink className="h-3 w-3" />
              </a>
              <a
                href="/sitemap-blog.xml"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between text-slate-600 hover:text-indigo-600 dark:text-slate-400"
              >
                <span>Blog Sitemap</span>
                <ExternalLink className="h-3 w-3" />
              </a>
              <a
                href="/rss.xml"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between text-slate-600 hover:text-indigo-600 dark:text-slate-400"
              >
                <span>RSS Feed</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </aside>

        {/* Main Content Workspace */}
        <main className="min-w-0 space-y-6">
          {/* ================= OVERVIEW TAB ================= */}
          {activeTab === 'overview' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-indigo-200/70 bg-gradient-to-r from-indigo-600 to-violet-600 p-6 text-white shadow-sm dark:border-indigo-900">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold">
                    <Sparkles className="h-3 w-3" />
                    {isAdmin ? 'Administrator Workspace' : 'Publisher SEO Blog Studio'}
                  </span>
                  <h1 className="mt-2 text-2xl font-extrabold">
                    Welcome back, {user.name}
                  </h1>
                  <p className="mt-1 max-w-2xl text-xs text-indigo-100 sm:text-sm">
                    Create search-optimized, AdSense-friendly guides with live SERP previews,
                    focus &amp; secondary keywords, structured FAQPage JSON-LD, and automatic
                    sitemap &amp; RSS indexing.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openNewPostEditor}
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
                >
                  <Plus className="h-4 w-4" />
                  Write New SEO Blog Post
                </button>
              </div>

              {/* KPI Grid */}
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <p className="text-xs font-semibold text-slate-500">Published Posts</p>
                  <p className="mt-1 text-2xl font-extrabold text-emerald-600">
                    {stats?.publishedPosts ?? 0}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Live in blog &amp; sitemap-blog.xml
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <p className="text-xs font-semibold text-slate-500">Drafts &amp; Review</p>
                  <p className="mt-1 text-2xl font-extrabold text-amber-600">
                    {(stats?.draftPosts ?? 0) + (stats?.reviewPosts ?? 0)}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {stats?.draftPosts ?? 0} drafts · {stats?.reviewPosts ?? 0} in review
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <p className="text-xs font-semibold text-slate-500">Published Words</p>
                  <p className="mt-1 text-2xl font-extrabold text-indigo-600">
                    {(stats?.totalWordsPublished ?? 0).toLocaleString()}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {stats?.scheduledPosts ?? 0} scheduled upcoming
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <p className="text-xs font-semibold text-slate-500">
                    {isAdmin ? 'Team & Messages' : 'Categories & Authors'}
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                    {isAdmin ? stats?.totalUsers ?? 0 : stats?.totalCategories ?? 0}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {isAdmin
                      ? `${stats?.totalContactMessages ?? 0} inbox · ${stats?.totalRedirects ?? 0} redirects`
                      : `${stats?.totalAuthors ?? 0} active authors`}
                  </p>
                </div>
              </div>

              {/* Recent Posts Quick Table */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-base font-bold">Recent Articles &amp; SEO Health</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('posts')}
                    className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    Manage all {posts.length} posts →
                  </button>
                </div>
                {posts.length === 0 ? (
                  <p className="py-8 text-center text-sm text-slate-500">
                    No blog posts yet. Click &ldquo;Write New SEO Blog Post&rdquo; to publish your
                    first search-optimized guide.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {posts.slice(0, 6).map((post) => {
                      const score = postSeoScores.get(post.id) ?? 0;
                      const scoreBadge =
                        score >= 80
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : score >= 60
                            ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                            : 'bg-rose-500/15 text-rose-700 dark:text-rose-300';
                      return (
                        <div
                          key={post.id}
                          className="flex flex-wrap items-center justify-between gap-3 py-3"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                                {post.title}
                              </p>
                              <span
                                className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${STATUS_STYLES[post.status]}`}
                              >
                                {post.status}
                              </span>
                            </div>
                            <p className="mt-0.5 text-xs text-slate-500">
                              /blog/{post.slug}
                              {post.primary_keyword ? ` · Keyword: ${post.primary_keyword}` : ''} ·{' '}
                              {post.word_count || 0} words
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`rounded-lg px-2.5 py-1 text-xs font-bold ${scoreBadge}`}>
                              SEO {score}/100
                            </span>
                            {canEditPost(post) && (
                              <button
                                type="button"
                                onClick={() => openEditPostEditor(post)}
                                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-700"
                              >
                                Edit
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}

          {/* ================= BLOG POSTS TAB ================= */}
          {activeTab === 'posts' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-extrabold">Blog Posts</h1>
                  <p className="text-xs text-slate-500">
                    {isAdmin
                      ? 'Admin view: manage, optimize, and publish all articles.'
                      : 'Publisher view: create new articles and manage your own posts.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openNewPostEditor}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-700"
                >
                  <Plus className="h-4 w-4" />
                  Create SEO Blog Post
                </button>
              </div>

              {/* Filter & Search Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['all', 'published', 'draft', 'review', 'scheduled', 'archived'] as const).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setStatusFilter(st)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-semibold capitalize transition ${
                          statusFilter === st
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {st}
                      </button>
                    )
                  )}
                  <label className="ml-2 inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={onlyMyPosts}
                      onChange={(e) => setOnlyMyPosts(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600"
                    />
                    My posts only
                  </label>
                </div>

                <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search title, slug, keyword…"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
              </div>

              {/* Posts List */}
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                {filteredPosts.length === 0 ? (
                  <div className="p-10 text-center text-sm text-slate-500">
                    No matching blog posts found.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-950">
                        <tr>
                          <th className="px-4 py-3 font-bold">Article &amp; Keyword</th>
                          <th className="px-4 py-3 font-bold">Status</th>
                          <th className="px-4 py-3 font-bold">SEO Score</th>
                          <th className="px-4 py-3 font-bold">Category / Author</th>
                          <th className="px-4 py-3 font-bold">Date</th>
                          <th className="px-4 py-3 text-right font-bold">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {filteredPosts.map((post) => {
                          const score = postSeoScores.get(post.id) ?? 0;
                          const scoreColor =
                            score >= 80
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : score >= 60
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-rose-600 dark:text-rose-400';
                          const editable = canEditPost(post);
                          const deletable = canDeletePost(post);
                          return (
                            <tr
                              key={post.id}
                              className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                            >
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-1.5">
                                  {post.is_featured && (
                                    <Star className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-400" />
                                  )}
                                  <span className="font-bold text-slate-900 dark:text-white">
                                    {post.title}
                                  </span>
                                </div>
                                <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                                  <span className="font-mono">/blog/{post.slug}</span>
                                  {post.primary_keyword && (
                                    <span className="rounded bg-indigo-50 px-1.5 py-0.5 font-medium text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                                      KW: {post.primary_keyword}
                                    </span>
                                  )}
                                  <span>· {post.word_count || 0}w</span>
                                  {post.faqs && post.faqs.length > 0 && (
                                    <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                                      {post.faqs.length} FAQs
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <span
                                  className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${STATUS_STYLES[post.status]}`}
                                >
                                  {post.status}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <span className={`font-extrabold ${scoreColor}`}>{score}/100</span>
                              </td>
                              <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                                <div>{post.category?.name || 'Uncategorized'}</div>
                                <div className="text-[11px] text-slate-400">
                                  {post.author?.name || 'No author'}
                                </div>
                              </td>
                              <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                                {formatDate(post.publish_date)}
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex items-center justify-end gap-1.5">
                                  <a
                                    href={
                                      post.status === 'published'
                                        ? `/blog/${post.slug}`
                                        : `/blog/preview/${post.slug}`
                                    }
                                    target="_blank"
                                    rel="noreferrer"
                                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-700 dark:text-slate-300"
                                    title={post.status === 'published' ? 'View live post' : 'Preview draft'}
                                  >
                                    <ExternalLink className="h-3.5 w-3.5" />
                                  </a>
                                  <button
                                    type="button"
                                    disabled={!editable}
                                    onClick={() => openEditPostEditor(post)}
                                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:border-indigo-400 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300"
                                    title={
                                      editable
                                        ? 'Edit in SEO Studio'
                                        : 'Only Admin or the creator can edit this post'
                                    }
                                  >
                                    <Edit3 className="h-3.5 w-3.5" />
                                  </button>
                                  {deletable && (
                                    <button
                                      type="button"
                                      onClick={() => handleDeletePost(post)}
                                      className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:border-rose-400 hover:bg-rose-50 dark:border-slate-700 dark:hover:bg-rose-950/40"
                                      title="Delete post"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================= CATEGORIES TAB ================= */}
          {activeTab === 'categories' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <h1 className="text-lg font-extrabold">Blog Categories ({categories.length})</h1>
                <p className="mt-1 text-xs text-slate-500">
                  Each category generates its own crawlable archive page at{' '}
                  <code className="font-mono">/blog/category/&lt;slug&gt;</code>.
                </p>
                <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                  {categories.map((cat) => (
                    <div key={cat.id} className="flex items-start justify-between gap-3 py-3">
                      <div>
                        <p className="text-sm font-bold">{cat.name}</p>
                        <p className="font-mono text-[11px] text-indigo-600 dark:text-indigo-400">
                          /blog/category/{cat.slug}
                        </p>
                        {cat.description && (
                          <p className="mt-1 text-xs text-slate-500">{cat.description}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <a
                          href={`/blog/category/${cat.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:text-indigo-600 dark:border-slate-700"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => handleDeleteCategory(cat)}
                            className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50 dark:border-slate-700"
                            title="Delete category"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <form
                onSubmit={handleCreateCategory}
                className="h-fit rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <h2 className="text-sm font-extrabold">Add New Category</h2>
                <div className="mt-4 space-y-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Category Name</label>
                    <input
                      type="text"
                      required
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      placeholder="e.g. Video & Audio Guides"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">SEO Description</label>
                    <textarea
                      rows={3}
                      value={newCatDesc}
                      onChange={(e) => setNewCatDesc(e.target.value)}
                      placeholder="Short summary displayed on the category archive page..."
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-indigo-600 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                  >
                    Create Category
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ================= AUTHORS TAB ================= */}
          {activeTab === 'authors' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <h1 className="text-lg font-extrabold">Blog Authors ({authors.length})</h1>
                <p className="mt-1 text-xs text-slate-500">
                  Real author profiles boost Google E-E-A-T trust and appear in BlogPosting schema.
                </p>
                <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                  {authors.map((author) => (
                    <div key={author.id} className="flex items-start justify-between gap-3 py-3">
                      <div>
                        <p className="text-sm font-bold">{author.name}</p>
                        <p className="font-mono text-[11px] text-indigo-600 dark:text-indigo-400">
                          /blog/author/{author.slug}
                        </p>
                        {author.bio && <p className="mt-1 text-xs text-slate-500">{author.bio}</p>}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <a
                          href={`/blog/author/${author.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:text-indigo-600 dark:border-slate-700"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => handleDeleteAuthor(author)}
                            className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50 dark:border-slate-700"
                            title="Delete author"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <form
                onSubmit={handleCreateAuthor}
                className="h-fit rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <h2 className="text-sm font-extrabold">Add Author Profile</h2>
                <div className="mt-4 space-y-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Full Name</label>
                    <input
                      type="text"
                      required
                      value={newAuthorName}
                      onChange={(e) => setNewAuthorName(e.target.value)}
                      placeholder="e.g. Waseem Azam"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Author Bio (E-E-A-T)</label>
                    <textarea
                      rows={3}
                      value={newAuthorBio}
                      onChange={(e) => setNewAuthorBio(e.target.value)}
                      placeholder="Short expertise bio displayed below published articles..."
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-indigo-600 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                  >
                    Create Author
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ================= ADMIN ONLY: CONTACT MESSAGES ================= */}
          {activeTab === 'messages' && isAdmin && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h1 className="text-lg font-extrabold">
                    Contact Form Inbox ({messages.length})
                  </h1>
                  <p className="text-xs text-slate-500">
                    Submissions from <code className="font-mono">/contact</code> saved directly to
                    PostgreSQL alongside SMTP delivery.
                  </p>
                </div>
              </div>
              {messages.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-500">
                  No contact messages received yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold">{msg.name}</span>
                            <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                              {msg.topic}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {msg.email}
                            {msg.phone ? ` · ${msg.phone}` : ''} · {formatDateTime(msg.created_at)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <a
                            href={`mailto:${msg.email}?subject=${encodeURIComponent(`Re: ${msg.topic} — ToolsFlash`)}`}
                            className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-700"
                          >
                            Reply
                          </a>
                          <button
                            type="button"
                            onClick={() => handleDeleteMessage(msg)}
                            className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50 dark:border-slate-700"
                            title="Delete message"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="mt-3 whitespace-pre-wrap text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                        {msg.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ================= ADMIN ONLY: URL REDIRECTS ================= */}
          {activeTab === 'redirects' && isAdmin && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <h1 className="text-lg font-extrabold">
                  SEO URL Redirects ({redirects.length})
                </h1>
                <p className="mt-1 text-xs text-slate-500">
                  Preserve Google link equity whenever you rename a blog slug or merge old URLs.
                </p>
                {redirects.length === 0 ? (
                  <p className="py-8 text-center text-sm text-slate-500">
                    No custom PostgreSQL redirects configured yet.
                  </p>
                ) : (
                  <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                    {redirects.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 py-3 text-xs"
                      >
                        <div className="min-w-0">
                          <span className="mr-2 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold dark:bg-slate-800">
                            {item.status_code}
                          </span>
                          <span className="font-mono font-semibold text-slate-900 dark:text-white">
                            {item.source_path}
                          </span>
                          <span className="mx-2 text-slate-400">→</span>
                          <span className="font-mono text-indigo-600 dark:text-indigo-400">
                            {item.target_path}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteRedirect(item)}
                          className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50 dark:border-slate-700"
                          title="Delete redirect"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <form
                onSubmit={handleCreateRedirect}
                className="h-fit rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <h2 className="text-sm font-extrabold">Add URL Redirect</h2>
                <div className="mt-4 space-y-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Old Path</label>
                    <input
                      type="text"
                      required
                      value={newRedirectSource}
                      onChange={(e) => setNewRedirectSource(e.target.value)}
                      placeholder="/blog/old-slug"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-xs outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Target Path / URL</label>
                    <input
                      type="text"
                      required
                      value={newRedirectTarget}
                      onChange={(e) => setNewRedirectTarget(e.target.value)}
                      placeholder="/blog/new-slug"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-xs outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">HTTP Status</label>
                    <select
                      value={newRedirectCode}
                      onChange={(e) => setNewRedirectCode(Number(e.target.value) === 302 ? 302 : 301)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950"
                    >
                      <option value={301}>301 Permanent (Best for SEO)</option>
                      <option value={302}>302 Temporary</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-indigo-600 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                  >
                    Save Redirect
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ================= ADMIN ONLY: USERS & ROLES (RBAC) ================= */}
          {activeTab === 'users' && isAdmin && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_330px]">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <h1 className="text-lg font-extrabold">
                  Users &amp; Role-Based Access Control ({users.length})
                </h1>
                <p className="mt-1 text-xs text-slate-500">
                  Manage <strong>Admin</strong> (full access) and <strong>Publisher</strong> (SEO
                  blog creation &amp; publishing) accounts.
                </p>

                <div className="mt-4 space-y-3">
                  {users.map((u) => {
                    const isSelf = u.id === user.id;
                    const resetting = resetPasswordUserId === u.id;
                    return (
                      <div
                        key={u.id}
                        className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-bold">{u.name}</span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                                  u.role === 'admin'
                                    ? 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                                    : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                }`}
                              >
                                {u.role}
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                  u.is_active
                                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                                    : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                                }`}
                              >
                                {u.is_active ? 'Active' : 'Disabled'}
                              </span>
                              {isSelf && (
                                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 dark:bg-slate-800">
                                  You
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {u.email} · Last login: {formatDateTime(u.last_login_at)}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            {!isSelf && (
                              <select
                                aria-label={`Role for ${u.name}`}
                                value={u.role}
                                onChange={(e) =>
                                  handleUpdateUser(u, {
                                    role: e.target.value === 'admin' ? 'admin' : 'publisher',
                                  })
                                }
                                className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold dark:border-slate-700 dark:bg-slate-950"
                              >
                                <option value="publisher">Publisher</option>
                                <option value="admin">Admin</option>
                              </select>
                            )}

                            {!isSelf && (
                              <button
                                type="button"
                                onClick={() => handleUpdateUser(u, { is_active: !u.is_active })}
                                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold hover:border-indigo-400 dark:border-slate-700"
                              >
                                {u.is_active ? 'Disable' : 'Activate'}
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => {
                                setResetPasswordUserId(resetting ? null : u.id);
                                setResetPasswordValue('');
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold hover:border-indigo-400 dark:border-slate-700"
                              title="Change password"
                            >
                              <KeyRound className="h-3.5 w-3.5" />
                              Password
                            </button>

                            {!isSelf && (
                              <button
                                type="button"
                                onClick={() => handleDeleteUser(u)}
                                className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50 dark:border-slate-700"
                                title="Delete user"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {resetting && (
                          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                            <input
                              type="password"
                              value={resetPasswordValue}
                              onChange={(e) => setResetPasswordValue(e.target.value)}
                              placeholder="New password (min 8 chars)"
                              className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                if (resetPasswordValue.length < 8) {
                                  notify('error', 'Password must be at least 8 characters.');
                                  return;
                                }
                                void handleUpdateUser(u, { password: resetPasswordValue });
                              }}
                              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700"
                            >
                              <Check className="h-3.5 w-3.5" /> Save
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setResetPasswordUserId(null);
                                setResetPasswordValue('');
                              }}
                              className="rounded-lg border border-slate-200 p-1.5 text-slate-500 dark:border-slate-700"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <form
                onSubmit={handleCreateUser}
                className="h-fit rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <h2 className="text-sm font-extrabold">Add Admin or Publisher</h2>
                <div className="mt-4 space-y-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Full Name</label>
                    <input
                      type="text"
                      required
                      value={newUserName}
                      onChange={(e) => setNewUserName(e.target.value)}
                      placeholder="e.g. Ayesha Khan"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Email Address</label>
                    <input
                      type="email"
                      required
                      value={newUserEmail}
                      onChange={(e) => setNewUserEmail(e.target.value)}
                      placeholder="writer@toolsflash.org"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">
                      Password (min 8 characters)
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={newUserPass}
                      onChange={(e) => setNewUserPass(e.target.value)}
                      placeholder="Strong password"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Role</label>
                    <select
                      value={newUserRole}
                      onChange={(e) =>
                        setNewUserRole(e.target.value === 'admin' ? 'admin' : 'publisher')
                      }
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950"
                    >
                      <option value="publisher">Publisher (SEO Blogging Only)</option>
                      <option value="admin">Admin (Full Platform Access)</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-indigo-600 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                  >
                    Create Account
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ================= ADMIN ONLY: SYSTEM & SEO ================= */}
          {activeTab === 'system' && isAdmin && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h1 className="text-lg font-extrabold">System Health &amp; Infrastructure</h1>
                    <p className="text-xs text-slate-500">
                      Live status from <code className="font-mono">/api/health</code>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void loadHealth()}
                    disabled={refreshingHealth}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold hover:border-indigo-400 dark:border-slate-700"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${refreshingHealth ? 'animate-spin' : ''}`} />
                    Refresh
                  </button>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                    <p className="text-xs font-semibold text-slate-500">PostgreSQL Database</p>
                    <p className="mt-1 text-sm font-extrabold">
                      {health?.database?.reachable ? (
                        <span className="text-emerald-600">Connected &amp; Healthy</span>
                      ) : (
                        <span className="text-rose-600">Unreachable</span>
                      )}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      Provider: {health?.database?.provider || 'postgresql'}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                    <p className="text-xs font-semibold text-slate-500">Nodemailer SMTP</p>
                    <p className="mt-1 text-sm font-extrabold">
                      {health?.smtp?.configured ? (
                        <span className="text-emerald-600">Configured</span>
                      ) : (
                        <span className="text-amber-600">Not Configured Locally</span>
                      )}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      Contact inbox still saves to PostgreSQL
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                    <p className="text-xs font-semibold text-slate-500">Node Server Memory</p>
                    <p className="mt-1 text-sm font-extrabold">
                      {health?.memoryMB ? `${health.memoryMB.rss} MB RSS` : '—'}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      Uptime: {health ? `${health.uptimeSeconds}s` : '—'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <h2 className="flex items-center gap-2 text-sm font-extrabold">
                    <Globe className="h-4 w-4 text-indigo-600" />
                    Google Search Console &amp; AdSense Endpoints
                  </h2>
                  <div className="mt-3 space-y-2 text-xs">
                    {[
                      { label: 'Master Sitemap Index (submit to GSC)', href: '/sitemap-index.xml' },
                      { label: 'Live PostgreSQL Blog Sitemap', href: '/sitemap-blog.xml' },
                      { label: 'Blog Cover Image Sitemap', href: '/sitemap-images.xml' },
                      { label: 'RSS 2.0 Feed', href: '/rss.xml' },
                      { label: 'Robots.txt', href: '/robots.txt' },
                      { label: 'AdSense ads.txt', href: '/ads.txt' },
                    ].map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between rounded-xl border border-slate-100 px-3 py-2 font-medium hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-800"
                      >
                        <span>{link.label}</span>
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-400">
                          {link.href} <ExternalLink className="h-3 w-3" />
                        </span>
                      </a>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <h2 className="text-sm font-extrabold">Cloudflare Edge Cache Purge</h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    Publishing or updating a post automatically purges Cloudflare edge cache when{' '}
                    <code className="font-mono">CLOUDFLARE_ZONE_ID</code> and{' '}
                    <code className="font-mono">CLOUDFLARE_API_TOKEN</code> are configured in
                    production. Use the button below to trigger a manual purge anytime.
                  </p>
                  <button
                    type="button"
                    disabled={purging}
                    onClick={handlePurgeCache}
                    className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-60"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${purging ? 'animate-spin' : ''}`} />
                    {purging ? 'Purging Cache…' : 'Purge Blog, RSS & Sitemaps'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
