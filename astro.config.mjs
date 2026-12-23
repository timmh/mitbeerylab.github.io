import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';

const base = '/mitbeerylab.github.io/';

// Decap stores uploads as images/uploads/... in Markdown. Point to the
// public URL before Astro tries to import them relative to the .md file.
function publicUrl(node, ctx) {
  const path = node.url.replace(/^\.?\//, '');
  if (path.startsWith('images/') || node.url.startsWith('./')) {
    ctx.setField(node, 'url', base + path);
  }
}

export default defineConfig({
  site: 'https://timm.haucke.xyz',
  base,
  markdown: {
    processor: satteri({
      mdastPlugins: [{ name: 'public-urls', image: publicUrl, link: publicUrl, definition: publicUrl }],
    }),
  },
  compressHTML: true,
  // Keep /people.html and /admin/index.html at their existing GitHub Pages paths.
  build: { format: 'preserve' },
  vite: {
    css: {
      preprocessorOptions: {
        scss: {
          loadPaths: ['_sass'],
          quietDeps: true, // The vendored Bootstrap theme uses legacy Sass syntax.
        },
      },
    },
  },
});
