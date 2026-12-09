import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Quote,
  Code,
  Eye,
  Upload,
  Plus,
  Trash2,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Sparkles,
  Link2,
  Table,
  Image as ImageIcon,
  Globe,
  Smartphone,
  Monitor,
  HelpCircle,
  Tag,
  Wrench,
  BookOpen,
  Wand2,
  Zap,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type { BlogAuthor, BlogCategory, BlogFaqItem, BlogPostStatus } from '@/lib/directus';
import {
  analyzeBlogSeo,
  parseSecondaryKeywords,
  parseSmartTags,
  suggestTagsFromPost,
} from '@/lib/seo-analyzer';
import { LIVE_TOOL_CONFIGS } from '@/data/tools';
import { CATEGORIES, getToolUrl } from '@/lib/tool-types';

export interface PostFormState {
  id?: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_image: string;
  cover_alt: string;
  cover_caption: string;
  og_image: string;
  category_id: string;
  author_id: string;
  related_tool: string;
  primary_keyword: string;
  secondary_keywords: string[];
  search_intent: string;
  tags: string[];
  faqs: BlogFaqItem[];
  seo_title: string;
  seo_description: string;
  canonical_url: string;
  noindex: boolean;
  is_featured: boolean;
  status: BlogPostStatus;
  publish_date: string;
}

export interface BlogPostEditorProps {
  post: PostFormState;
  onChange: (next: PostFormState) => void;
  onSave: (overrideStatus?: BlogPostStatus) => Promise<void>;
  onCancel: () => void;
  saving: boolean;
  isAdmin: boolean;
  categories: BlogCategory[];
  authors: BlogAuthor[];
  onQuickCreateCategory: (name: string) => Promise<BlogCategory | null>;
  onNotify: (type: 'success' | 'error', text: string) => void;
}

type EditorMode = 'visual' | 'html' | 'preview';
type SeoSubTab = 'serp' | 'checklist' | 'faqs';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

const ARTICLE_TEMPLATES: { label: string; html: string }[] = [
  {
    label: 'How-To Tutorial',
    html: `<p><strong>Quick answer:</strong> Summarize the fastest way to solve the reader's problem in 2–3 clear sentences including your primary keyword naturally.</p>
<h2>Why This Matters (And Privacy Considerations)</h2>
<p>Explain the real-world use case, common frustrations, and how browser-based processing keeps files private on the reader's device.</p>
<h2>Step-by-Step Guide</h2>
<ol>
  <li><strong>Open the tool:</strong> Navigate directly to the ToolsFlash tool in your browser with no signup required.</li>
  <li><strong>Configure your settings:</strong> Choose the ideal format, quality, or page range for your goal.</li>
  <li><strong>Process &amp; download:</strong> Run the conversion locally and inspect your output file.</li>
</ol>
<h2>Best Settings &amp; Practical Tips</h2>
<ul>
  <li><strong>Tip 1:</strong> Share a concrete setting recommendation with real numbers or dimensions.</li>
  <li><strong>Tip 2:</strong> Highlight a common mistake and how to avoid it.</li>
</ul>
<h2>Common Limits to Keep in Mind</h2>
<p>Be transparent about browser memory limits, encrypted files, or edge cases so readers trust your guidance.</p>`,
  },
  {
    label: 'Format Comparison',
    html: `<p><strong>Short verdict:</strong> State clearly when to pick Format A versus Format B so busy readers get immediate clarity.</p>
<h2>Key Differences at a Glance</h2>
<table>
  <thead>
    <tr><th>Feature</th><th>Option A</th><th>Option B</th></tr>
  </thead>
  <tbody>
    <tr><td>File Size</td><td>Smaller</td><td>Larger</td></tr>
    <tr><td>Compatibility</td><td>Universal</td><td>Modern browsers</td></tr>
    <tr><td>Best Use Case</td><td>Sharing &amp; Email</td><td>Archiving / Editing</td></tr>
  </tbody>
</table>
<h2>When to Choose Option A</h2>
<p>Explain concrete scenarios where Option A wins.</p>
<h2>When to Choose Option B</h2>
<p>Explain concrete scenarios where Option B is the smarter choice.</p>
<h2>How to Convert Between Them Privately</h2>
<p>Link directly to the relevant ToolsFlash converter so readers can act immediately.</p>`,
  },
  {
    label: 'Troubleshooting Guide',
    html: `<p>Running into upload rejections, oversized attachments, or unreadable files? Here are the exact causes and tested browser-side fixes.</p>
<h2>Most Common Causes</h2>
<ul>
  <li>File exceeds portal size caps (e.g., 2 MB, 5 MB, or 10 MB limits).</li>
  <li>Unsupported file format or codec.</li>
  <li>Hidden metadata or unoptimized high-DPI scans.</li>
</ul>
<h2>Fix 1: Reduce File Size Without Losing Readability</h2>
<p>Walk through exact target presets and quality sliders.</p>
<h2>Fix 2: Convert to a Universally Accepted Format</h2>
<p>Explain which target format solves compatibility issues across macOS, Windows, iOS, and Android.</p>`,
  },
];

export const BlogPostEditor: React.FC<BlogPostEditorProps> = ({
  post,
  onChange,
  onSave,
  onCancel,
  saving,
  isAdmin,
  categories,
  authors,
  onQuickCreateCategory,
  onNotify,
}) => {
  const [editorMode, setEditorMode] = useState<EditorMode>('visual');
  const [seoTab, setSeoTab] = useState<SeoSubTab>('serp');
  const [serpDevice, setSerpDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [slugLocked, setSlugLocked] = useState(Boolean(post.id));
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingInline, setUploadingInline] = useState(false);

  // Chip inputs
  const [tagDraft, setTagDraft] = useState('');
  const [secondaryKwDraft, setSecondaryKwDraft] = useState('');
  const [quickCatName, setQuickCatName] = useState('');
  const [showQuickCat, setShowQuickCat] = useState(false);
  const [showAstroGuide, setShowAstroGuide] = useState(!post.id);
  const [selectedToolToInsert, setSelectedToolToInsert] = useState(
    LIVE_TOOL_CONFIGS[0]?.slug || 'merge-pdf'
  );

  const visualRef = useRef<HTMLDivElement | null>(null);
  const htmlTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const inlineImgInputRef = useRef<HTMLInputElement | null>(null);

  // Sync visual contentEditable whenever switching INTO visual mode or applying template
  const syncVisualDom = (html: string) => {
    if (visualRef.current && visualRef.current.innerHTML !== html) {
      visualRef.current.innerHTML = html;
    }
  };

  const setField = <K extends keyof PostFormState>(key: K, value: PostFormState[K]) => {
    onChange({ ...post, [key]: value });
  };

  const seoReport = useMemo(
    () =>
      analyzeBlogSeo({
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt,
        content: post.content,
        seoTitle: post.seo_title,
        seoDescription: post.seo_description,
        primaryKeyword: post.primary_keyword,
        secondaryKeywords: post.secondary_keywords,
        coverImage: post.cover_image,
        coverAlt: post.cover_alt,
        relatedTool: post.related_tool,
        faqs: post.faqs,
        noindex: post.noindex,
      }),
    [post]
  );

  const toolsByCategory = useMemo(() => {
    const grouped = new Map<string, typeof LIVE_TOOL_CONFIGS>();
    for (const tool of LIVE_TOOL_CONFIGS) {
      const catName = CATEGORIES[tool.category].name;
      const list = grouped.get(catName) || [];
      list.push(tool);
      grouped.set(catName, list);
    }
    return Array.from(grouped.entries());
  }, []);

  const insertHtmlIntoEditor = (snippet: string) => {
    if (editorMode === 'visual' && visualRef.current) {
      visualRef.current.focus();
      try {
        document.execCommand('insertHTML', false, snippet);
        setField('content', visualRef.current.innerHTML);
        return;
      } catch {
        // Fallback to appending cleanly
      }
    }
    if (editorMode === 'html' && htmlTextareaRef.current) {
      const el = htmlTextareaRef.current;
      const start = el.selectionStart ?? post.content.length;
      const end = el.selectionEnd ?? post.content.length;
      const next = `${post.content.slice(0, start)}${snippet}${post.content.slice(end)}`;
      setField('content', next);
      return;
    }
    const next = `${post.content}\n${snippet}`;
    setField('content', next);
    syncVisualDom(next);
  };

  const runVisualCmd = (command: string, value?: string) => {
    if (editorMode !== 'visual') {
      setEditorMode('visual');
      setTimeout(() => {
        syncVisualDom(post.content);
        visualRef.current?.focus();
        document.execCommand(command, false, value);
        if (visualRef.current) setField('content', visualRef.current.innerHTML);
      }, 20);
      return;
    }
    visualRef.current?.focus();
    document.execCommand(command, false, value);
    if (visualRef.current) {
      setField('content', visualRef.current.innerHTML);
    }
  };

  const handleInsertLink = () => {
    const url = window.prompt('Enter destination URL (e.g. /pdf-tools/merge-pdf or https://...):');
    if (!url || !url.trim()) return;
    if (editorMode === 'visual') {
      runVisualCmd('createLink', url.trim());
    } else {
      const text = window.prompt('Anchor text:') || 'Learn more';
      insertHtmlIntoEditor(`<a href="${url.trim()}">${text}</a>`);
    }
  };

  const handleInsertToolCta = () => {
    const tool = LIVE_TOOL_CONFIGS.find((t) => t.slug === selectedToolToInsert);
    if (!tool) return;
    const url = getToolUrl(tool);
    insertHtmlIntoEditor(
      `<p>Try our free browser-based <a href="${url}"><strong>${tool.name}</strong></a> — ${tool.shortDescription}</p>`
    );
    if (!post.related_tool) {
      setField('related_tool', tool.slug);
    }
  };

  const uploadImageFile = async (file: File, slugHint: string): Promise<string | null> => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('slug', slugHint || post.slug || 'blog-image');
    const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
    const data = (await res.json()) as { url?: string; error?: string; optimized?: boolean };
    if (!res.ok || !data.url) {
      onNotify('error', data.error || 'Image upload failed.');
      return null;
    }
    onNotify(
      'success',
      data.optimized
        ? 'Image uploaded & auto-optimized to WebP!'
        : 'Image uploaded successfully.'
    );
    return data.url;
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const url = await uploadImageFile(file, post.slug || post.title || 'cover');
      if (url) {
        onChange({
          ...post,
          cover_image: url,
          cover_alt: post.cover_alt || post.title || '',
        });
      }
    } finally {
      setUploadingCover(false);
      if (coverInputRef.current) coverInputRef.current.value = '';
    }
  };

  const handleInlineImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingInline(true);
    try {
      const alt =
        window.prompt(
          'Enter descriptive SEO Alt Text for this image (required for Google Images):',
          post.primary_keyword ? `${post.primary_keyword} illustration` : ''
        ) || 'ToolsFlash guide screenshot';
      const url = await uploadImageFile(file, slugify(alt) || post.slug || 'article-image');
      if (url) {
        const safeAlt = alt.replace(/"/g, '&quot;');
        insertHtmlIntoEditor(
          `<figure><img src="${url}" alt="${safeAlt}" loading="lazy" /><figcaption>${safeAlt}</figcaption></figure><p></p>`
        );
      }
    } finally {
      setUploadingInline(false);
      if (inlineImgInputRef.current) inlineImgInputRef.current.value = '';
    }
  };

  const addTagsFromInput = (raw: string, notifyBatch = false) => {
    const beforeCount = post.tags.length;
    const merged = parseSmartTags(raw, post.tags);
    const addedCount = merged.length - beforeCount;
    setTagDraft('');
    if (addedCount > 0) {
      setField('tags', merged);
      if (notifyBatch && addedCount > 1) {
        onNotify('success', `Added ${addedCount} separate tags automatically.`);
      }
    }
  };

  const handleAutoSuggestTags = () => {
    const merged = suggestTagsFromPost({
      title: post.title,
      primaryKeyword: post.primary_keyword,
      secondaryKeywords: post.secondary_keywords,
      existing: post.tags,
    });
    const added = merged.length - post.tags.length;
    if (added <= 0) {
      onNotify('error', 'Enter a Post Title or Focus Keyword first to suggest SEO tags.');
      return;
    }
    setField('tags', merged);
    onNotify('success', `Suggested ${added} SEO tag${added === 1 ? '' : 's'} from your title & keywords.`);
  };

  const addSecondaryKeywords = (raw: string, notifyBatch = false) => {
    const beforeCount = post.secondary_keywords.length;
    const merged = parseSecondaryKeywords(raw, post.secondary_keywords);
    const addedCount = merged.length - beforeCount;
    setSecondaryKwDraft('');
    if (addedCount > 0) {
      setField('secondary_keywords', merged);
      if (notifyBatch && addedCount > 1) {
        onNotify('success', `Added ${addedCount} secondary keywords.`);
      }
    }
  };

  const handleAutoFillSeoBasics = () => {
    if (!post.title.trim()) {
      onNotify('error', 'Write a Post Title (H1) first, then click Auto-Fill SEO Basics.');
      return;
    }
    const plainBody = post.content
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const generatedSlug = post.slug.trim() || slugify(post.title);
    const generatedExcerpt =
      post.excerpt.trim() ||
      (plainBody.length >= 40
        ? `${plainBody.slice(0, 148).replace(/\s+\S*$/, '')}.`
        : `${post.title.trim()} — step-by-step browser guide with zero file uploads on ToolsFlash.`);
    const generatedSeoTitle =
      post.seo_title.trim() ||
      (post.title.trim().length <= 47
        ? `${post.title.trim()} | ToolsFlash`
        : post.title.trim().slice(0, 60));
    const generatedSeoDesc =
      post.seo_description.trim() || generatedExcerpt.slice(0, 155);
    const suggestedTags =
      post.tags.length > 0
        ? post.tags
        : suggestTagsFromPost({
            title: post.title,
            primaryKeyword: post.primary_keyword,
            secondaryKeywords: post.secondary_keywords,
          });

    onChange({
      ...post,
      slug: generatedSlug,
      excerpt: generatedExcerpt,
      seo_title: generatedSeoTitle,
      seo_description: generatedSeoDesc,
      tags: suggestedTags,
      cover_alt: post.cover_image && !post.cover_alt ? post.title.trim() : post.cover_alt,
    });
    onNotify('success', 'SEO title, description, excerpt, slug, and tags auto-filled cleanly.');
  };

  const addFaqItem = () => {
    setField('faqs', [...post.faqs, { question: '', answer: '' }]);
  };

  const updateFaqItem = (idx: number, field: 'question' | 'answer', val: string) => {
    const next = post.faqs.map((item, i) => (i === idx ? { ...item, [field]: val } : item));
    setField('faqs', next);
  };

  const removeFaqItem = (idx: number) => {
    setField(
      'faqs',
      post.faqs.filter((_, i) => i !== idx)
    );
  };

  const handleQuickAddCat = async () => {
    if (!quickCatName.trim()) return;
    const created = await onQuickCreateCategory(quickCatName.trim());
    if (created) {
      setField('category_id', String(created.id));
      setQuickCatName('');
      setShowQuickCat(false);
    }
  };

  const scoreColor =
    seoReport.score >= 85
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : seoReport.score >= 68
        ? 'bg-sky-50 text-sky-700 border-sky-200'
        : seoReport.score >= 48
          ? 'bg-amber-50 text-amber-800 border-amber-200'
          : 'bg-rose-50 text-rose-700 border-rose-200';

  const serpTitle = (post.seo_title || post.title || 'Your SEO Blog Title Here').slice(0, 65);
  const serpDesc = (
    post.seo_description ||
    post.excerpt ||
    'Write a clear, helpful 120–155 character meta description that earns clicks in Google Search results.'
  ).slice(0, 165);

  const kwLower = post.primary_keyword.trim().toLowerCase();
  const bodyPlainLower = post.content
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
  const first100Lower = bodyPlainLower.split(/\s+/).slice(0, 100).join(' ');
  const kwPlacement = {
    inTitle: Boolean(kwLower && (post.seo_title || post.title).toLowerCase().includes(kwLower)),
    inSlug: Boolean(
      kwLower &&
        (post.slug.toLowerCase().includes(slugify(kwLower)) ||
          post.slug.toLowerCase().includes(kwLower.replace(/\s+/g, '-')))
    ),
    inIntro: Boolean(kwLower && first100Lower.includes(kwLower)),
    inDesc: Boolean(kwLower && (post.seo_description || post.excerpt).toLowerCase().includes(kwLower)),
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void onSave();
      }}
      className="min-h-screen bg-slate-50 dark:bg-slate-950"
    >
      {/* Full-Width Pinned Top Editor Bar (sticky top-0 z-40 — NEVER overlaps Post Title) */}
      <header className="sticky top-0 z-40 border-b border-outline-variant bg-surface/95 shadow-xs backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-outline-variant bg-surface px-3 py-1.5 text-xs font-semibold text-on-surface-variant hover:bg-surface-container"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All Posts
            </button>
            <div>
              <h2 className="font-headline text-base font-bold text-on-surface sm:text-lg">
                {post.id ? 'Edit SEO Blog Post' : 'Create New SEO Blog Post'}
              </h2>
              <p className="text-[11px] text-on-surface-variant">
                {seoReport.wordCount} words &bull; {seoReport.readingTimeMinutes} min read &bull;{' '}
                {seoReport.h2Count} H2 sections &bull; {seoReport.internalLinkCount} internal link(s)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleAutoFillSeoBasics}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
              title="Auto-fill empty slug, SEO title, meta description, excerpt, and tags"
            >
              <Wand2 className="h-3.5 w-3.5" />
              Auto-Fill SEO
            </button>

            <button
              type="button"
              onClick={() => setSeoTab('checklist')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${scoreColor}`}
              title="Click to inspect full 14-point SEO & AdSense Checklist"
            >
              <Sparkles className="h-3.5 w-3.5" />
              SEO {seoReport.score}/100 ({seoReport.grade})
            </button>

            {post.id && post.slug && (
              <a
                href={
                  post.status === 'published'
                    ? `/blog/${post.slug}`
                    : `/blog/preview/${post.slug}`
                }
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-outline-variant px-3 py-1.5 text-xs font-semibold text-on-surface hover:bg-surface-container"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                {post.status === 'published' ? 'View Live' : 'Preview Draft'}
              </a>
            )}

            <button
              type="button"
              disabled={saving}
              onClick={() => void onSave('draft')}
              className="cursor-pointer rounded-lg border border-outline-variant bg-surface px-3.5 py-1.5 text-xs font-semibold text-on-surface hover:bg-surface-container disabled:opacity-50"
            >
              Save Draft
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => void onSave('published')}
              className="cursor-pointer rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {saving
                ? 'Saving...'
                : post.status === 'published'
                  ? 'Update Published'
                  : 'Publish Now'}
            </button>

            <button
              type="submit"
              disabled={saving}
              className="cursor-pointer rounded-lg bg-primary px-4 py-1.5 text-xs font-bold text-on-primary hover:opacity-90 disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace Container (clean spacing cleanly below sticky header) */}
      <div className="mx-auto max-w-[1440px] space-y-5 px-4 py-6 sm:px-6">
        {/* Collapsible Publisher Quick Guide & Astro SEO Edge Banner */}
        <div className="rounded-2xl border border-indigo-200/80 bg-gradient-to-r from-indigo-50/90 via-white to-emerald-50/70 px-4 py-3 dark:border-indigo-900/70 dark:from-indigo-950/40 dark:via-slate-900 dark:to-emerald-950/30">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-900 dark:text-indigo-200">
              <Zap className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              <span>Astro SEO-First Blog Studio — Built to Outrank WordPress on Core Web Vitals &amp; Google Search</span>
            </div>
            <button
              type="button"
              onClick={() => setShowAstroGuide((v) => !v)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100/70 dark:text-indigo-300"
            >
              {showAstroGuide ? 'Hide Guide' : 'Show Publisher SEO Guide'}
              {showAstroGuide ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          </div>

          {showAstroGuide && (
            <div className="mt-3 grid gap-2.5 border-t border-indigo-200/60 pt-3 text-[11px] sm:grid-cols-2 lg:grid-cols-4 dark:border-indigo-900/50">
              <div className="rounded-xl bg-white/80 p-2.5 dark:bg-slate-900/70">
                <p className="font-bold text-slate-900 dark:text-white">1. Keyword &amp; Clear H1</p>
                <p className="mt-0.5 leading-relaxed text-slate-600 dark:text-slate-400">
                  Put your Primary Focus Keyword naturally in the Title, short URL slug, and first 100 words.
                </p>
              </div>
              <div className="rounded-xl bg-white/80 p-2.5 dark:bg-slate-900/70">
                <p className="font-bold text-slate-900 dark:text-white">2. Helpful Guide + Tool Links</p>
                <p className="mt-0.5 leading-relaxed text-slate-600 dark:text-slate-400">
                  Write 800+ original words with H2/H3 headings, link 2+ ToolsFlash tools, and pick a Related Tool CTA.
                </p>
              </div>
              <div className="rounded-xl bg-white/80 p-2.5 dark:bg-slate-900/70">
                <p className="font-bold text-slate-900 dark:text-white">3. Tags, FAQs &amp; WebP Cover</p>
                <p className="mt-0.5 leading-relaxed text-slate-600 dark:text-slate-400">
                  Paste or type space-separated tags, add 2–4 real FAQs (auto <code>FAQPage</code> JSON-LD), and upload an Auto-WebP cover with Alt Text.
                </p>
              </div>
              <div className="rounded-xl bg-emerald-50/80 p-2.5 dark:bg-emerald-950/40">
                <p className="font-bold text-emerald-900 dark:text-emerald-200">Automatic Astro SEO Edge</p>
                <p className="mt-0.5 leading-relaxed text-emerald-800 dark:text-emerald-300">
                  Zero-JS SSR HTML (LCP &le; 1.5s, 0 CLS), auto <code>BlogPosting</code> + <code>BreadcrumbList</code>, instant <code>/sitemap-blog.xml</code> &amp; <code>/rss.xml</code>.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Two-Column WordPress Layout */}
        <div className="grid gap-6 xl:grid-cols-[1fr_350px]">
        {/* LEFT COLUMN: Writing Canvas + SEO Studio */}
        <div className="min-w-0 space-y-6">
          {/* Title + Permalink + Excerpt Card */}
          <div className="space-y-4 rounded-2xl border border-outline-variant bg-surface p-5 shadow-xs">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                Post Title (H1) <span className="text-primary">*</span>
              </label>
              <input
                type="text"
                required
                value={post.title}
                onChange={(e) => {
                  const nextTitle = e.target.value;
                  onChange({
                    ...post,
                    title: nextTitle,
                    slug: slugLocked ? post.slug : slugify(nextTitle),
                  });
                }}
                placeholder="e.g. How to Compress PDF Files Under 100KB Without Losing Quality"
                className="mt-1.5 w-full rounded-xl border border-outline-variant bg-surface px-4 py-3 font-headline text-xl font-bold text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            {/* Permalink Bar */}
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-outline-variant bg-surface-container-low px-3.5 py-2 text-xs">
              <span className="font-semibold text-on-surface-variant">Permalink:</span>
              <span className="font-mono text-on-surface-variant">https://toolsflash.org/blog/</span>
              <input
                type="text"
                required
                value={post.slug}
                onChange={(e) => {
                  setSlugLocked(true);
                  setField('slug', slugify(e.target.value));
                }}
                className="min-w-[180px] flex-1 rounded-md border border-outline-variant bg-surface px-2 py-1 font-mono text-xs text-primary focus:border-primary focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  setSlugLocked(false);
                  setField('slug', slugify(post.title));
                }}
                className="cursor-pointer rounded-md border border-outline-variant bg-surface px-2.5 py-1 text-[11px] font-semibold text-on-surface-variant hover:text-primary"
              >
                Auto from Title
              </button>
            </div>

            {/* Excerpt */}
            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  Excerpt / Article Summary <span className="text-primary">*</span>
                </label>
                <span className="font-mono text-[11px] text-on-surface-variant">
                  {post.excerpt.length} chars
                </span>
              </div>
              <textarea
                rows={2}
                required
                value={post.excerpt}
                onChange={(e) => setField('excerpt', e.target.value)}
                placeholder="Concise 1–2 sentence summary shown on blog cards, RSS feeds, and social previews..."
                className="mt-1.5 w-full rounded-xl border border-outline-variant bg-surface px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>

          {/* Rich WordPress Content Editor */}
          <div className="overflow-hidden rounded-2xl border border-outline-variant bg-surface shadow-xs">
            {/* Mode Switcher + Starter Templates */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant bg-surface-container-low px-4 py-2.5">
              <div className="flex items-center gap-1 rounded-lg border border-outline-variant bg-surface p-0.5">
                {(
                  [
                    { id: 'visual', label: 'Visual Editor', Icon: BookOpen },
                    { id: 'html', label: 'HTML Code', Icon: Code },
                    { id: 'preview', label: 'Live Preview', Icon: Eye },
                  ] as const
                ).map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setEditorMode(id);
                      if (id === 'visual') {
                        setTimeout(() => syncVisualDom(post.content), 0);
                      }
                    }}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                      editorMode === id
                        ? 'bg-primary text-on-primary'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-on-surface-variant">Templates:</span>
                {ARTICLE_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.label}
                    type="button"
                    onClick={() => {
                      if (
                        post.content.trim().length > 120 &&
                        !window.confirm(`Replace current editor content with "${tpl.label}" template?`)
                      ) {
                        return;
                      }
                      setField('content', tpl.html);
                      setTimeout(() => syncVisualDom(tpl.html), 0);
                    }}
                    className="cursor-pointer rounded-md border border-outline-variant bg-surface px-2 py-1 text-[11px] font-semibold text-on-surface-variant hover:border-primary hover:text-primary"
                  >
                    + {tpl.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Formatting Toolbar */}
            {editorMode !== 'preview' && (
              <div className="flex flex-wrap items-center gap-1 border-b border-outline-variant bg-surface px-3 py-2">
                <button
                  type="button"
                  title="Heading 2 (adds to TOC)"
                  onClick={() =>
                    editorMode === 'visual'
                      ? runVisualCmd('formatBlock', '<h2>')
                      : insertHtmlIntoEditor('<h2>Section Heading</h2>\n<p></p>')
                  }
                  className="cursor-pointer rounded-md border border-outline-variant px-2 py-1 text-xs font-bold hover:bg-surface-container"
                >
                  H2
                </button>
                <button
                  type="button"
                  title="Heading 3 (sub-section in TOC)"
                  onClick={() =>
                    editorMode === 'visual'
                      ? runVisualCmd('formatBlock', '<h3>')
                      : insertHtmlIntoEditor('<h3>Subheading</h3>\n<p></p>')
                  }
                  className="cursor-pointer rounded-md border border-outline-variant px-2 py-1 text-xs font-bold hover:bg-surface-container"
                >
                  H3
                </button>
                <button
                  type="button"
                  title="Paragraph"
                  onClick={() =>
                    editorMode === 'visual'
                      ? runVisualCmd('formatBlock', '<p>')
                      : insertHtmlIntoEditor('<p>Paragraph text</p>')
                  }
                  className="cursor-pointer rounded-md border border-outline-variant px-2 py-1 text-xs font-semibold hover:bg-surface-container"
                >
                  P
                </button>

                <span className="mx-1 h-5 w-px bg-outline-variant" />

                <button
                  type="button"
                  title="Bold"
                  onClick={() =>
                    editorMode === 'visual'
                      ? runVisualCmd('bold')
                      : insertHtmlIntoEditor('<strong>bold text</strong>')
                  }
                  className="cursor-pointer rounded-md p-1.5 hover:bg-surface-container"
                >
                  <Bold className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Italic"
                  onClick={() =>
                    editorMode === 'visual'
                      ? runVisualCmd('italic')
                      : insertHtmlIntoEditor('<em>italic text</em>')
                  }
                  className="cursor-pointer rounded-md p-1.5 hover:bg-surface-container"
                >
                  <Italic className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Underline"
                  onClick={() =>
                    editorMode === 'visual'
                      ? runVisualCmd('underline')
                      : insertHtmlIntoEditor('<u>underlined text</u>')
                  }
                  className="cursor-pointer rounded-md p-1.5 hover:bg-surface-container"
                >
                  <Underline className="h-3.5 w-3.5" />
                </button>

                <span className="mx-1 h-5 w-px bg-outline-variant" />

                <button
                  type="button"
                  title="Bullet List"
                  onClick={() =>
                    editorMode === 'visual'
                      ? runVisualCmd('insertUnorderedList')
                      : insertHtmlIntoEditor('<ul>\n  <li>Item one</li>\n  <li>Item two</li>\n</ul>')
                  }
                  className="cursor-pointer rounded-md p-1.5 hover:bg-surface-container"
                >
                  <List className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Numbered List"
                  onClick={() =>
                    editorMode === 'visual'
                      ? runVisualCmd('insertOrderedList')
                      : insertHtmlIntoEditor('<ol>\n  <li>Step one</li>\n  <li>Step two</li>\n</ol>')
                  }
                  className="cursor-pointer rounded-md p-1.5 hover:bg-surface-container"
                >
                  <ListOrdered className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Callout / Blockquote"
                  onClick={() =>
                    insertHtmlIntoEditor(
                      '<blockquote><p><strong>Pro Tip:</strong> Add an original, practical insight here.</p></blockquote><p></p>'
                    )
                  }
                  className="cursor-pointer rounded-md p-1.5 hover:bg-surface-container"
                >
                  <Quote className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Comparison Table"
                  onClick={() =>
                    insertHtmlIntoEditor(
                      '<table><thead><tr><th>Feature</th><th>Option A</th><th>Option B</th></tr></thead><tbody><tr><td>Quality</td><td>High</td><td>Balanced</td></tr><tr><td>File Size</td><td>Medium</td><td>Small</td></tr></tbody></table><p></p>'
                    )
                  }
                  className="cursor-pointer rounded-md p-1.5 hover:bg-surface-container"
                >
                  <Table className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Insert Link"
                  onClick={handleInsertLink}
                  className="cursor-pointer rounded-md p-1.5 hover:bg-surface-container"
                >
                  <Link2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={uploadingInline}
                  title="Upload & Insert Inline Image (WebP + Alt Text)"
                  onClick={() => inlineImgInputRef.current?.click()}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-outline-variant px-2 py-1 text-xs font-semibold hover:bg-surface-container"
                >
                  <ImageIcon className="h-3.5 w-3.5 text-primary" />
                  {uploadingInline ? 'Uploading...' : 'Add Image'}
                </button>
                <input
                  ref={inlineImgInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
                  className="sr-only"
                  onChange={handleInlineImageUpload}
                />

                {/* One-click Internal Tool Link Inserter */}
                <div className="ml-auto flex items-center gap-1">
                  <select
                    value={selectedToolToInsert}
                    onChange={(e) => setSelectedToolToInsert(e.target.value)}
                    aria-label="Pick a ToolsFlash tool to link"
                    className="max-w-[175px] rounded-md border border-outline-variant bg-surface px-2 py-1 text-[11px]"
                  >
                    {toolsByCategory.map(([catName, tools]) => (
                      <optgroup key={catName} label={catName}>
                        {tools.map((t) => (
                          <option key={t.slug} value={t.slug}>
                            {t.name}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleInsertToolCta}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-primary-container px-2.5 py-1 text-[11px] font-bold text-on-primary-container hover:opacity-90"
                  >
                    <Wrench className="h-3 w-3" />
                    Insert Tool Link
                  </button>
                </div>
              </div>
            )}

            {/* Editor Surface */}
            {editorMode === 'visual' && (
              <div
                ref={(el) => {
                  visualRef.current = el;
                  if (el && el.innerHTML === '' && post.content) {
                    el.innerHTML = post.content;
                  }
                }}
                contentEditable
                suppressContentEditableWarning
                onInput={(e) => setField('content', e.currentTarget.innerHTML)}
                className="prose-content min-h-[420px] max-h-[680px] overflow-y-auto bg-surface p-6 focus:outline-none"
              />
            )}

            {editorMode === 'html' && (
              <textarea
                ref={htmlTextareaRef}
                rows={20}
                required
                value={post.content}
                onChange={(e) => setField('content', e.target.value)}
                className="w-full bg-surface p-4 font-mono text-xs leading-relaxed text-on-surface focus:outline-none"
              />
            )}

            {editorMode === 'preview' && (
              <div className="min-h-[420px] bg-surface-container-low/40 p-6">
                <div className="mx-auto max-w-2xl rounded-xl border border-outline-variant bg-surface p-6">
                  {post.cover_image && (
                    <img
                      src={post.cover_image}
                      alt={post.cover_alt || post.title}
                      className="mb-5 aspect-video w-full rounded-xl object-cover"
                    />
                  )}
                  <h1 className="font-headline text-2xl font-extrabold text-on-surface">
                    {post.title || 'Untitled Post'}
                  </h1>
                  <p className="mt-2 text-sm text-on-surface-variant">{post.excerpt}</p>
                  <div
                    className="prose-content mt-6 border-t border-outline-variant pt-5"
                    dangerouslySetInnerHTML={{ __html: post.content }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Yoast / Rank Math Style SEO & Schema Studio */}
          <div className="overflow-hidden rounded-2xl border border-outline-variant bg-surface shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant bg-surface-container-low px-5 py-3">
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-primary" />
                <h3 className="font-headline text-sm font-bold text-on-surface">
                  SEO, Keywords, SERP Preview &amp; FAQ Schema
                </h3>
              </div>

              <div className="flex flex-wrap gap-1">
                {(
                  [
                    { id: 'serp', label: 'Keywords & Google SERP' },
                    { id: 'checklist', label: `SEO Checklist (${seoReport.score}/100)` },
                    { id: 'faqs', label: `FAQ Schema (${post.faqs.length})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSeoTab(tab.id)}
                    className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      seoTab === tab.id
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface text-on-surface-variant hover:bg-surface-container'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-5">
              {/* SUB-TAB 1: KEYWORDS & GOOGLE SERP PREVIEW */}
              {seoTab === 'serp' && (
                <div className="space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-on-surface">
                        Primary Focus Keyword (Target Search Query)
                      </label>
                      <input
                        type="text"
                        value={post.primary_keyword}
                        onChange={(e) => setField('primary_keyword', e.target.value)}
                        placeholder="e.g. compress pdf under 100kb"
                        className="mt-1.5 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-sm"
                      />
                      <p className="mt-1 text-[11px] text-on-surface-variant">
                        Density: <strong>{seoReport.keywordDensityPercent}%</strong> (
                        {seoReport.primaryKeywordOccurrences} matches in body)
                      </p>
                      {kwLower && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {(
                            [
                              { ok: kwPlacement.inTitle, label: 'In Title' },
                              { ok: kwPlacement.inSlug, label: 'In Slug' },
                              { ok: kwPlacement.inIntro, label: 'In Intro' },
                              { ok: kwPlacement.inDesc, label: 'In Meta Desc' },
                            ] as const
                          ).map((pill) => (
                            <span
                              key={pill.label}
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                pill.ok
                                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                  : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                              }`}
                            >
                              {pill.ok ? '✓' : '○'} {pill.label}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-on-surface">
                        Search Intent
                      </label>
                      <select
                        value={post.search_intent}
                        onChange={(e) => setField('search_intent', e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-sm"
                      >
                        <option value="how-to">How-To / Tutorial</option>
                        <option value="informational">Informational Guide</option>
                        <option value="comparison">Comparison / Format Guide</option>
                        <option value="commercial">Tool Workflow / Best Practices</option>
                      </select>
                    </div>
                  </div>

                  {/* Secondary / LSI Keywords */}
                  <div>
                    <label className="block text-xs font-bold text-on-surface">
                      Secondary / LSI Keywords (press Enter, comma, or paste a list)
                    </label>
                    <div className="mt-1.5 flex gap-2">
                      <input
                        type="text"
                        value={secondaryKwDraft}
                        onChange={(e) => setSecondaryKwDraft(e.target.value)}
                        onPaste={(e) => {
                          const text = e.clipboardData.getData('text');
                          if (/[,;\r\n|]/.test(text)) {
                            e.preventDefault();
                            addSecondaryKeywords(`${secondaryKwDraft},${text}`, true);
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ',' || e.key === ';') {
                            e.preventDefault();
                            addSecondaryKeywords(secondaryKwDraft);
                          }
                        }}
                        onBlur={() => {
                          if (secondaryKwDraft.trim()) addSecondaryKeywords(secondaryKwDraft);
                        }}
                        placeholder="e.g. shrink pdf size, reduce pdf without losing quality (paste list supported)"
                        className="flex-1 rounded-lg border border-outline-variant bg-surface px-3 py-2 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => addSecondaryKeywords(secondaryKwDraft)}
                        className="cursor-pointer rounded-lg border border-outline-variant px-3 py-1.5 text-xs font-semibold hover:bg-surface-container"
                      >
                        Add
                      </button>
                    </div>
                    {seoReport.secondaryCoverage.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {seoReport.secondaryCoverage.map((item) => (
                          <span
                            key={item.keyword}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                              item.found
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                : 'border-outline-variant bg-surface-container-low text-on-surface-variant'
                            }`}
                          >
                            {item.found ? '✓' : '○'} {item.keyword} ({item.count})
                            <button
                              type="button"
                              onClick={() =>
                                setField(
                                  'secondary_keywords',
                                  post.secondary_keywords.filter((k) => k !== item.keyword)
                                )
                              }
                              className="ml-0.5 cursor-pointer opacity-70 hover:opacity-100"
                            >
                              &times;
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* SEO Meta Title & Description */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-on-surface">SEO Meta Title</label>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setField('seo_title', post.title.slice(0, 60))}
                            className="cursor-pointer text-[11px] font-semibold text-primary hover:underline"
                          >
                            Copy H1
                          </button>
                          <span
                            className={`font-mono text-[11px] font-bold ${
                              (post.seo_title || post.title).length > 60
                                ? 'text-rose-600'
                                : 'text-emerald-600'
                            }`}
                          >
                            {(post.seo_title || post.title).length}/60
                          </span>
                        </div>
                      </div>
                      <input
                        type="text"
                        value={post.seo_title}
                        onChange={(e) => setField('seo_title', e.target.value)}
                        placeholder="Leave blank to use Post Title (max 60 chars)"
                        className="mt-1.5 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-xs"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-on-surface">
                          SEO Meta Description
                        </label>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setField('seo_description', post.excerpt.slice(0, 155))}
                            className="cursor-pointer text-[11px] font-semibold text-primary hover:underline"
                          >
                            Copy Excerpt
                          </button>
                          <span
                            className={`font-mono text-[11px] font-bold ${
                              (post.seo_description || post.excerpt).length > 155
                                ? 'text-rose-600'
                                : 'text-emerald-600'
                            }`}
                          >
                            {(post.seo_description || post.excerpt).length}/155
                          </span>
                        </div>
                      </div>
                      <textarea
                        rows={3}
                        value={post.seo_description}
                        onChange={(e) => setField('seo_description', e.target.value)}
                        placeholder="Clear, benefit-driven summary with primary keyword (120–155 chars)"
                        className="mt-1.5 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-xs"
                      />
                    </div>
                  </div>

                  {/* Live Google Search Snippet Preview */}
                  <div className="rounded-xl border border-outline-variant bg-surface-container-low p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                        Live Google Search Snippet Preview
                      </span>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => setSerpDevice('desktop')}
                          className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold ${
                            serpDevice === 'desktop'
                              ? 'bg-primary text-on-primary'
                              : 'bg-surface text-on-surface-variant'
                          }`}
                        >
                          <Monitor className="h-3 w-3" /> Desktop
                        </button>
                        <button
                          type="button"
                          onClick={() => setSerpDevice('mobile')}
                          className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold ${
                            serpDevice === 'mobile'
                              ? 'bg-primary text-on-primary'
                              : 'bg-surface text-on-surface-variant'
                          }`}
                        >
                          <Smartphone className="h-3 w-3" /> Mobile
                        </button>
                      </div>
                    </div>

                    <div
                      className={`rounded-xl border border-slate-200 bg-white p-4 text-left shadow-2xs ${
                        serpDevice === 'mobile' ? 'max-w-[360px]' : 'w-full'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-rose-700 text-[10px] font-bold text-white">
                          TF
                        </span>
                        <div className="leading-tight">
                          <p className="text-xs font-medium text-slate-900">ToolsFlash</p>
                          <p className="text-[11px] text-slate-500">
                            https://toolsflash.org &rsaquo; blog &rsaquo; {post.slug || 'your-post-slug'}
                          </p>
                        </div>
                      </div>
                      <p className="mt-2 text-lg leading-snug font-medium text-[#1a0dab]">
                        {serpTitle}
                      </p>
                      <div className="mt-1 flex gap-3">
                        <p className="flex-1 text-xs leading-relaxed text-[#4d5156]">
                          <span className="text-slate-400">
                            {new Date(post.publish_date || Date.now()).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}{' '}
                            —{' '}
                          </span>
                          {serpDesc}
                        </p>
                        {post.cover_image && (
                          <img
                            src={post.cover_image}
                            alt=""
                            className="h-16 w-16 shrink-0 rounded-lg object-cover"
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SUB-TAB 2: FULL SEO & ADSENSE CHECKLIST */}
              {seoTab === 'checklist' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-outline-variant bg-surface-container-low p-4">
                    <div>
                      <p className="text-sm font-bold text-on-surface">
                        Overall SEO &amp; AdSense Readiness: {seoReport.score}/100 ({seoReport.grade})
                      </p>
                      <p className="mt-0.5 text-xs text-on-surface-variant">
                        Every check aligns with Google Search Central helpful-content guidelines,
                        Rich Results schema, and AdSense quality standards.
                      </p>
                    </div>
                    <div className="h-3 w-48 overflow-hidden rounded-full bg-surface-container">
                      <div
                        className={`h-full rounded-full transition-all ${
                          seoReport.score >= 85
                            ? 'bg-emerald-500'
                            : seoReport.score >= 68
                              ? 'bg-sky-500'
                              : seoReport.score >= 48
                                ? 'bg-amber-500'
                                : 'bg-rose-500'
                        }`}
                        style={{ width: `${seoReport.score}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {seoReport.checks.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-start gap-2.5 rounded-xl border border-outline-variant bg-surface p-3"
                      >
                        {item.status === 'pass' ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                        ) : item.status === 'warn' ? (
                          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                        ) : (
                          <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                        )}
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-on-surface">{item.label}</p>
                          <p className="mt-0.5 text-[11px] leading-relaxed text-on-surface-variant">
                            {item.detail}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SUB-TAB 3: STRUCTURED FAQ BUILDER + TECHNICAL INDEXING */}
              {seoTab === 'faqs' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="flex items-center gap-1.5 text-sm font-bold text-on-surface">
                        <HelpCircle className="h-4 w-4 text-primary" />
                        Article FAQs (Visible Accordion + FAQPage JSON-LD)
                      </h4>
                      <p className="mt-0.5 text-xs text-on-surface-variant">
                        Add real reader questions to boost long-tail ranking and Rich Results.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={addFaqItem}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-on-primary"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add FAQ
                    </button>
                  </div>

                  {post.faqs.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-outline-variant p-6 text-center text-xs text-on-surface-variant">
                      No FAQs added yet. Click <strong>Add FAQ</strong> to create structured Q&amp;A
                      items.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {post.faqs.map((faq, idx) => (
                        <div
                          key={idx}
                          className="space-y-2 rounded-xl border border-outline-variant bg-surface-container-low p-3.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold uppercase text-on-surface-variant">
                              FAQ #{idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeFaqItem(idx)}
                              className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-rose-600 hover:underline"
                            >
                              <Trash2 className="h-3.5 w-3.5" /> Remove
                            </button>
                          </div>
                          <input
                            type="text"
                            value={faq.question}
                            onChange={(e) => updateFaqItem(idx, 'question', e.target.value)}
                            placeholder="Question (e.g. Does compressing a PDF reduce text sharpness?)"
                            className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-xs font-semibold"
                          />
                          <textarea
                            rows={2}
                            value={faq.answer}
                            onChange={(e) => updateFaqItem(idx, 'answer', e.target.value)}
                            placeholder="Clear, accurate answer..."
                            className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-xs"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Advanced Technical SEO */}
                  <div className="grid gap-4 border-t border-outline-variant pt-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-on-surface">
                        Custom Canonical URL (optional)
                      </label>
                      <input
                        type="url"
                        value={post.canonical_url}
                        onChange={(e) => setField('canonical_url', e.target.value)}
                        placeholder="Leave blank for automatic self-canonical"
                        className="mt-1 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 font-mono text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-on-surface">
                        Custom Social OG Image URL (optional)
                      </label>
                      <input
                        type="text"
                        value={post.og_image}
                        onChange={(e) => setField('og_image', e.target.value)}
                        placeholder="Defaults to Cover Image"
                        className="mt-1 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 font-mono text-xs"
                      />
                    </div>
                  </div>

                  <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={post.noindex}
                      onChange={(e) => setField('noindex', e.target.checked)}
                    />
                    <span>Exclude from Google Search &amp; Sitemap (noindex)</span>
                  </label>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT SIDEBAR: WordPress-Style Publish, Taxonomy, Cover, Related Tool, Outline */}
        <aside className="space-y-4">
          {/* Publish Settings */}
          <div className="space-y-3 rounded-2xl border border-outline-variant bg-surface p-4 shadow-xs">
            <h3 className="font-headline text-sm font-bold text-on-surface">Publish Settings</h3>

            <div>
              <label className="block text-xs font-semibold text-on-surface-variant">Status</label>
              <select
                value={post.status}
                onChange={(e) => setField('status', e.target.value as BlogPostStatus)}
                className="mt-1 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-sm font-semibold"
              >
                <option value="draft">Draft (hidden)</option>
                <option value="review">In Review</option>
                <option value="scheduled">Scheduled</option>
                <option value="published">Published (Live &amp; Indexed)</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface-variant">
                Publish Date &amp; Time
              </label>
              <input
                type="datetime-local"
                value={post.publish_date}
                onChange={(e) => setField('publish_date', e.target.value)}
                className="mt-1 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-xs"
              />
            </div>

            {isAdmin && (
              <label className="flex cursor-pointer items-center gap-2 pt-1 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={post.is_featured}
                  onChange={(e) => setField('is_featured', e.target.checked)}
                />
                <span>Pin as Featured Post at top of /blog</span>
              </label>
            )}
          </div>

          {/* Category, Author, Related Tool & Tags */}
          <div className="space-y-3.5 rounded-2xl border border-outline-variant bg-surface p-4 shadow-xs">
            <h3 className="font-headline text-sm font-bold text-on-surface">
              Taxonomy &amp; Internal Linking
            </h3>

            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-on-surface-variant">Category</label>
                <button
                  type="button"
                  onClick={() => setShowQuickCat((v) => !v)}
                  className="cursor-pointer text-[11px] font-semibold text-primary hover:underline"
                >
                  + New Category
                </button>
              </div>
              <select
                value={post.category_id}
                onChange={(e) => setField('category_id', e.target.value)}
                className="mt-1 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-sm"
              >
                <option value="">Uncategorized</option>
                {categories.map((c) => (
                  <option key={String(c.id)} value={String(c.id)}>
                    {c.name}
                  </option>
                ))}
              </select>

              {showQuickCat && (
                <div className="mt-2 flex gap-1.5">
                  <input
                    type="text"
                    value={quickCatName}
                    onChange={(e) => setQuickCatName(e.target.value)}
                    placeholder="New category name..."
                    className="min-w-0 flex-1 rounded-lg border border-outline-variant bg-surface px-2.5 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => void handleQuickAddCat()}
                    className="cursor-pointer rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-on-primary"
                  >
                    Add
                  </button>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface-variant">Author</label>
              <select
                value={post.author_id}
                onChange={(e) => setField('author_id', e.target.value)}
                className="mt-1 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-sm"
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
              <label className="block text-xs font-semibold text-on-surface-variant">
                Related ToolsFlash Tool (Topic Cluster CTA)
              </label>
              <select
                value={post.related_tool}
                onChange={(e) => setField('related_tool', e.target.value)}
                className="mt-1 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-xs"
              >
                <option value="">None selected</option>
                {toolsByCategory.map(([catName, tools]) => (
                  <optgroup key={catName} label={catName}>
                    {tools.map((t) => (
                      <option key={t.slug} value={t.slug}>
                        {t.name} ({getToolUrl(t)})
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            {/* Smart Interactive Tag Chips (Space / Enter / Comma / Auto-Split Paste) */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <label className="flex items-center gap-1 text-xs font-semibold text-on-surface-variant">
                  <Tag className="h-3 w-3" /> Tags ({post.tags.length})
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAutoSuggestTags}
                    className="cursor-pointer text-[11px] font-semibold text-primary hover:underline"
                    title="Auto-generate SEO tags from your Title and Focus Keywords"
                  >
                    Auto-Suggest
                  </button>
                  {post.tags.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setField('tags', [])}
                      className="cursor-pointer text-[11px] font-semibold text-rose-600 hover:underline"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
              <div className="mt-1 flex gap-1.5">
                <input
                  type="text"
                  value={tagDraft}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (/[\s,;|]/.test(val)) {
                      addTagsFromInput(val, true);
                    } else {
                      setTagDraft(val);
                    }
                  }}
                  onPaste={(e) => {
                    const pasted = e.clipboardData.getData('text');
                    if (pasted && pasted.trim().length > 0) {
                      e.preventDefault();
                      addTagsFromInput(`${tagDraft} ${pasted}`, true);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (
                      e.key === 'Enter' ||
                      e.key === ',' ||
                      e.key === ';' ||
                      e.key === ' ' ||
                      e.key === 'Tab'
                    ) {
                      if (tagDraft.trim()) {
                        e.preventDefault();
                        addTagsFromInput(tagDraft);
                      } else if (e.key === 'Enter' || e.key === ',') {
                        e.preventDefault();
                      }
                    } else if (e.key === 'Backspace' && !tagDraft && post.tags.length > 0) {
                      setField('tags', post.tags.slice(0, -1));
                    }
                  }}
                  onBlur={() => {
                    if (tagDraft.trim()) addTagsFromInput(tagDraft);
                  }}
                  placeholder="Type word + Space, or paste tags..."
                  className="min-w-0 flex-1 rounded-lg border border-outline-variant bg-surface px-2.5 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => addTagsFromInput(tagDraft)}
                  className="cursor-pointer rounded-lg border border-outline-variant px-2.5 py-1.5 text-xs font-semibold hover:bg-surface-container"
                >
                  Add
                </button>
              </div>
              <p className="mt-1 text-[10px] leading-snug text-on-surface-variant">
                Tip: Each word becomes a separate tag on Space/Enter, or paste any list of words/tags directly.
              </p>
              {post.tags.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded-full bg-primary-container px-2.5 py-0.5 text-[11px] font-semibold text-on-primary-container"
                    >
                      #{tag}
                      <button
                        type="button"
                        aria-label={`Remove tag ${tag}`}
                        onClick={() =>
                          setField(
                            'tags',
                            post.tags.filter((t) => t !== tag)
                          )
                        }
                        className="cursor-pointer hover:opacity-70"
                      >
                        &times;
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Featured Cover Image */}
          <div className="space-y-3 rounded-2xl border border-outline-variant bg-surface p-4 shadow-xs">
            <h3 className="font-headline text-sm font-bold text-on-surface">
              Featured Image (Auto-WebP)
            </h3>

            <div className="flex gap-1.5">
              <input
                type="text"
                value={post.cover_image}
                onChange={(e) => setField('cover_image', e.target.value)}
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
                onChange={handleCoverUpload}
              />
            </div>

            {post.cover_image && (
              <img
                src={post.cover_image}
                alt={post.cover_alt || 'Cover preview'}
                className="aspect-video w-full rounded-xl border border-outline-variant object-cover"
              />
            )}

            <div>
              <label className="block text-xs font-semibold text-on-surface-variant">
                Cover Alt Text {post.cover_image ? <span className="text-primary">*</span> : ''}
              </label>
              <input
                type="text"
                required={Boolean(post.cover_image)}
                value={post.cover_alt}
                onChange={(e) => setField('cover_alt', e.target.value)}
                placeholder="Describe image for Google Images & screen readers"
                className="mt-1 w-full rounded-lg border border-outline-variant bg-surface px-3 py-1.5 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface-variant">
                Cover Caption (optional)
              </label>
              <input
                type="text"
                value={post.cover_caption}
                onChange={(e) => setField('cover_caption', e.target.value)}
                placeholder="Caption below cover photo"
                className="mt-1 w-full rounded-lg border border-outline-variant bg-surface px-3 py-1.5 text-xs"
              />
            </div>
          </div>

          {/* Live Document Outline (TOC) */}
          <div className="rounded-2xl border border-outline-variant bg-surface p-4 shadow-xs">
            <h3 className="font-headline text-sm font-bold text-on-surface">
              Live Table of Contents ({seoReport.outline.length})
            </h3>
            {seoReport.outline.length === 0 ? (
              <p className="mt-2 text-xs text-on-surface-variant">
                Add H2 and H3 headings in your article to build an automatic SEO Table of Contents.
              </p>
            ) : (
              <ul className="mt-2.5 space-y-1.5 text-xs text-on-surface-variant">
                {seoReport.outline.map((h, i) => (
                  <li key={`${h.text}-${i}`} className={h.level === 3 ? 'pl-3' : 'font-semibold text-on-surface'}>
                    {h.level === 2 ? '•' : '↳'} {h.text}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
        </div>
      </div>
    </form>
  );
};

export default BlogPostEditor;
