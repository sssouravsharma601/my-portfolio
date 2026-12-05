import type { LatestCovers } from './schema';

/**
 * The covers of the home page's latest posts, by slug, generated at build
 * time: vite.config.ts defines __BLOG_COVERS__ from src/blog/load.ts. Kept
 * out of blog/site.ts so that blog pages, which share that module, don't
 * download them.
 */
declare const __BLOG_COVERS__: LatestCovers;

export const latestCovers: LatestCovers = __BLOG_COVERS__;
