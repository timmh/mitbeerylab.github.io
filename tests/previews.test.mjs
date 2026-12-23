import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';
import { parse } from 'yaml';

const read = path => readFileSync(`dist/admin/${path}`, 'utf8');
const config = parse(read('config.yml'));
const editor = `https://${config.backend.site_domain}/`;

// Exercise the shipped bundle with Decap's preview lifecycle. Only the editor
// host is stubbed. Rendering uses the compiled Astro templates and real DOM.
function setup(t) {
  const { window } = new JSDOM('', { url: editor, runScripts: 'outside-only' });
  t.after(() => window.close());
  Object.assign(window, {
    Request, Response, ReadableStream, structuredClone,
    matchMedia: () => ({ matches: true }),
    createClass: component => component,
    h(tag, { ref }) {
      const element = window.document.createElement(tag);
      ref(element);
      return element;
    },
  });
  const templates = new Map();
  const styles = [];
  window.eval(read('preview.js'));
  window.BeeryPreview.register({
    registerPreviewStyle: style => styles.push(style),
    registerPreviewTemplate: (name, template) => templates.set(name, template),
  });

  function preview(name, data, getAsset = () => undefined) {
    const props = draft => ({
      entry: { get: () => ({ toJS: () => draft }) },
      config,
      getAsset,
    });
    const component = { ...templates.get(name), props: props(data) };
    const root = component.render();
    component.componentDidMount();
    t.after(() => component.componentWillUnmount());
    const rendered = () => new Promise(resolve => {
      const observer = new window.MutationObserver(() => {
        observer.disconnect();
        resolve(root);
      });
      observer.observe(root, { childList: true });
    });
    return {
      rendered,
      edit(draft) {
        const previous = component.props;
        component.props = props(draft);
        component.componentDidUpdate(previous);
      },
    };
  }
  return { templates, styles, preview };
}

test('all Decap files and folder collections have compiled previews', async t => {
  const { templates, styles, preview } = setup(t);
  const names = config.collections.flatMap(collection =>
    collection.files?.map(file => file.name) ?? [collection.name]);
  assert.equal(config.editor.preview, true);
  assert.deepEqual([...templates.keys()].sort(), names.sort());
  assert.ok(styles.includes(editor + 'preview.css'));
  assert.match(read('preview.css'), /\.software-item/);
  await Promise.all(names.map(async name => {
    const root = await preview(name, { items: [{}] }).rendered();
    assert.ok(root.querySelector('main'), name);
    assert.equal(root.querySelector('script'), null);
  }));
});

test('new edits replace the draft citation and show its visibility and themes', async t => {
  const { preview } = setup(t);
  const theme = parse(readFileSync('_data/research_themes.yml', 'utf8')).items[0]?.name;
  const paper = preview('publications', {});
  paper.edit({ title: 'Old title' });
  paper.edit({ title: 'Current title?', authors: 'A. Author', year: 2026, hide: true, themes: theme ? [theme] : [] });
  const root = await paper.rendered();
  assert.doesNotMatch(root.textContent, /Old title/);
  assert.match(root.querySelector('.publication-item').textContent, /Current title\?\s+A. Author\.\s+\(2026\)/);
  assert.match(root.querySelector('.alert').textContent, /Hidden/);
  if (theme) assert.equal(root.querySelector('.publication-item .badge').textContent, theme);
});

test('Markdown is sanitized, relative links target the public site and uploaded media uses Decap', async t => {
  const { preview } = setup(t);
  const body = '## New heading\n\n[Join](./join-us)\n\n![Test](images/uploads/new.png)\n\n<script>bad()</script>';
  const root = await preview('research', { body }, path => {
    assert.equal(path, 'images/uploads/new.png');
    return { url: 'blob:https://editor.test/new' };
  }).rendered();
  assert.equal(root.querySelector('#research h2').textContent, 'New heading');
  assert.equal(root.querySelector('#research a').href, config.site_url + '/join-us');
  assert.equal(root.querySelector('#research img').src, 'blob:https://editor.test/new');
  assert.doesNotMatch(root.textContent, /bad\(\)/);
});

test('editing a slide shows that slide in the date-sorted carousel', async t => {
  const { preview } = setup(t);
  const slides = [
    { title: 'Older slide', date: '2026-01-01' },
    { title: 'Latest slide', date: '2026-02-01' },
  ];
  const carousel = preview('carousel', { items: slides });
  const first = await carousel.rendered();
  assert.equal(first.querySelector('.item.active .slide-title').textContent, 'Latest slide');
  carousel.edit({ items: [{ ...slides[0], title: 'Updated' }, slides[1]] });
  const second = await carousel.rendered();
  assert.equal(second.querySelector('.item.active .slide-title').textContent, 'Updated');
});
