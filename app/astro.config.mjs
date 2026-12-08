import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import rehypeBilingual from './src/lib/rehype-bilingual.mjs';
import rehypeLessonLinks from './src/lib/rehype-lesson-links.mjs';
import pwa from './src/lib/pwa-integration.mjs';

// BASE_PATH lets the same build run at a domain root, under a GitHub Pages
// sub-path (e.g. BASE_PATH=/Project-Covenant/learn/), or inside a Capacitor shell.
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  base,
  site: process.env.SITE_URL || undefined,
  trailingSlash: 'always',
  build: { format: 'directory' },
  markdown: {
    // rehypeBilingual tags each paragraph as Chinese or English for the 中文/EN/中英 switch.
    // rehypeLessonLinks turns “课名” into a link when it is exactly another lesson's title.
    processor: unified({ rehypePlugins: [rehypeLessonLinks, rehypeBilingual] }),
  },
  integrations: [pwa()],
  devToolbar: { enabled: false },
});
