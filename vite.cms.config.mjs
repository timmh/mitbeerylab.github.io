import { relative, resolve } from 'node:path';
import { transform } from '@astrojs/compiler-rs';
import { defineConfig } from 'vite';

// Only compile the component tree imported by the editor. The normal Astro
// build deliberately replaces client imports of .astro files with stubs.
function previewComponents() {
  const styles = new Map();
  return {
    name: 'decap-astro-components',
    transform(source, id) {
      if (!id.endsWith('.astro')) return;
      const filename = '/' + relative(process.cwd(), id).replaceAll('\\', '/');
      const result = transform(source, {
        filename,
        internalURL: '@astrojs/runtime/compiler-runtime',
        scopedStyleStrategy: 'attribute',
        compact: true,
        resolvePath: specifier => specifier,
      });
      for (const message of result.diagnostics) {
        if (message.severity === 1) this.error(message.text);
      }
      styles.set(id, result.css);
      return { code: result.code, moduleType: 'ts' };
    },
    load(id) {
      const [file, query] = id.split('?');
      if (!styles.has(file)) return;
      const params = new URLSearchParams(query);
      if (params.get('type') === 'style') return styles.get(file)[Number(params.get('index'))];
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [previewComponents()],
  resolve: { alias: { '/fonts': resolve('public/fonts') } },
  publicDir: mode === 'site' ? false : 'admin',
  css: { preprocessorOptions: { scss: { loadPaths: ['_sass'], quietDeps: true } } },
  build: {
    outDir: mode === 'site' ? 'public/admin' : 'dist-cms',
    emptyOutDir: mode !== 'site',
    lib: {
      entry: 'src/cms/preview.ts',
      formats: ['iife'],
      name: 'BeeryPreview',
      fileName: () => 'preview.js',
      cssFileName: 'preview',
    },
  },
}));
