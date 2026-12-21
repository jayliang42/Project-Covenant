import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import rehypeBilingual from './src/lib/rehype-bilingual.mjs';
import rehypeLessonLinks from './src/lib/rehype-lesson-links.mjs';
import rehypeScriptureLinks from './src/lib/rehype-scripture-links.mjs';
import rehypeGlossary from './src/lib/rehype-glossary.mjs';
import rehypeSentencePairs from './src/lib/rehype-sentence-pairs.mjs';
import rehypeLibraryLinks from './src/lib/rehype-library-links.mjs';
import pwa from './src/lib/pwa-integration.mjs';

// BASE_PATH lets the same build run at a domain root, under a GitHub Pages
// sub-path (e.g. BASE_PATH=/Project-Covenant/learn/), or inside a Capacitor shell.
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  base,
  // The native apps build into their own folder, so the site in dist/ is never overwritten by it.
  outDir: process.env.OUT_DIR || 'dist',
  site: process.env.SITE_URL || undefined,
  trailingSlash: 'always',
  build: { format: 'directory' },
  markdown: {
    // rehypeBilingual tags each paragraph as Chinese or English for the 中文/EN/中英 switch.
    // rehypeScriptureLinks links references such as （尼 4:14） to the chapter pages.
    // rehypeGlossary explains a glossary word the first time a lesson uses it.
    // rehypeLibraryLinks points the library documents' relative links at the app's own pages.
    // rehypeSentencePairs adds a sentence-by-sentence view of a paragraph for 中英 mode.
    // rehypeLessonLinks turns “课名” into a link when it is exactly another lesson's title.
    processor: unified({ rehypePlugins: [rehypeLibraryLinks, rehypeLessonLinks, rehypeScriptureLinks, rehypeGlossary, rehypeBilingual, rehypeSentencePairs] }),
  },
  integrations: [pwa()],
  devToolbar: { enabled: false },
});
