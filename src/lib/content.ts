/**
 * Abstracted content layer for ToolsFlash blog & editorial guides.
 *
 * Today this delegates to Directus + PostgreSQL (`@/lib/directus`), degrading
 * gracefully to an empty feed when DIRECTUS_URL is unset. Switching to Astro
 * Content Collections or another CMS only requires updating this single module.
 */
import * as directus from './directus';

export type ContentSource = 'postgresql' | 'directus' | 'collections';

export const CONTENT_SOURCE: ContentSource = 'postgresql';

export type {
  BlogAuthor,
  BlogCategory,
  BlogFaqItem,
  BlogPost,
  BlogPostStatus,
  DirectusConfig,
  PaginatedPosts,
  TocItem,
} from './directus';

export {
  BLOG_FEED_PAGE_SIZE,
  buildCoverSrcSet,
  estimateReadingTime,
  getAllPublishedPosts,
  getBlogAuthors,
  getBlogCategories,
  getGuidesForToolCategory,
  getPostBySlug,
  getPostPreviewBySlug,
  getPublishedPosts,
  getRedirectTarget,
  hasNonIndexableFeedParams,
  processHtmlWithToc,
  resetDirectusBackoff,
} from './directus';

export const contentClient = {
  source: CONTENT_SOURCE,
  getPublishedPosts: directus.getPublishedPosts,
  getAllPublishedPosts: directus.getAllPublishedPosts,
  getPostBySlug: directus.getPostBySlug,
  getPostPreviewBySlug: directus.getPostPreviewBySlug,
  getBlogCategories: directus.getBlogCategories,
  getBlogAuthors: directus.getBlogAuthors,
  getGuidesForToolCategory: directus.getGuidesForToolCategory,
  getRedirectTarget: directus.getRedirectTarget,
};
