import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { parse } from 'yaml';

const read = path => readFileSync(path, 'utf8');
const config = parse(read('admin/config.yml'));
const site = new URL(config.site_url.replace(/\/?$/, '/'));

test('public routes, canonical URLs and local links work under the configured base', () => {
  const routes = [
    '', '404.html', 'gallery', 'join-us', 'news', 'people', 'people_errors',
    'people_sections', 'people_together', 'projects', 'publications',
    'publications_themes', 'research', 'talksteaching',
  ];
  for (const route of routes) {
    const file = route === '404.html' ? route : (route || 'index') + '.html';
    const html = read('dist/' + file);
    const canonical = new URL(route, site);
    assert.ok(html.includes(`rel="canonical" href="${canonical}"`), file);
    for (const [, path] of html.matchAll(/\s(?:src|href)="([^"]+)"/g)) {
      // An absolute profile URL may share the parent domain with the project site.
      if (/^(?:[a-z]+:|\/\/)/i.test(path)) continue;
      const url = new URL(path, canonical);
      assert.ok(url.pathname.startsWith(site.pathname), `${file} links outside the base at ${path}`);
      const target = 'dist/' + decodeURIComponent(url.pathname.slice(site.pathname.length));
      assert.ok(existsSync(target) || existsSync(target + '.html'), `${file} cannot resolve ${path}`);
    }
  }
});

test('the editor and media folders agree with the repository layout', () => {
  for (const file of ['admin/index.html', 'admin/config.yml']) {
    assert.equal(read('dist/' + file).trim(), read(file).trim());
  }
  const files = config.collections.flatMap(collection => collection.files ?? []);
  for (const { file } of files) assert.ok(existsSync(file), file);
  for (const entry of [config, ...files]) {
    if (!entry.media_folder) continue;
    const folder = entry.media_folder.replace(/^\//, '');
    assert.ok(existsSync(folder), folder);
    assert.match(folder, /^public\/images\//);
  }
});

test('both publication views include the visible Decap entries', () => {
  const papers = config.collections.find(collection => collection.name === 'publications');
  const visible = readdirSync(papers.folder).filter(file => {
    if (!file.endsWith('.md')) return false;
    const frontmatter = read(`${papers.folder}/${file}`).split(/^---\s*$/m)[1];
    return !parse(frontmatter).hide;
  });
  for (const page of ['publications', 'publications_themes']) {
    const html = read(`dist/${page}.html`);
    assert.equal([...html.matchAll(/class="publication-item"/g)].length, visible.length);
  }
});
