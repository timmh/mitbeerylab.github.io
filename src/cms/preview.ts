import DOMPurify from 'dompurify';
import { templates, type Draft, type Template } from './render';
import { initActivityFilters } from '../lib/initActivityFilters';
import { initCarousel } from '../lib/initCarousel';
import { initGallery } from '../lib/initGallery';
import { initThemeFilters } from '../lib/initThemeFilters';

interface PreviewProps {
  entry: { get(key: 'data'): { toJS(): Draft } };
  config: { site_url: string };
  getAsset(path: string): { url: string } | undefined;
}

interface Preview {
  props: PreviewProps;
  root: HTMLElement | null;
  timer: number;
  revision: number;
  slides?: string[];
  schedule(): void;
}

interface Decap {
  registerPreviewStyle(path: string, options?: { raw: boolean }): void;
  registerPreviewTemplate(name: string, component: unknown): void;
}

declare global {
  interface Window {
    h(tag: string, props: object): unknown;
    createClass(spec: Record<string, unknown> & ThisType<Preview>): unknown;
  }
}

function resolveUrls(main: HTMLElement, name: Template, props: PreviewProps) {
  const site = ['localhost', '127.0.0.1'].includes(location.hostname)
    ? new URL('../', location.href)
    : new URL(props.config.site_url.replace(/\/?$/, '/'));

  for (const link of main.querySelectorAll('a[href]')) {
    const path = link.getAttribute('href')!;
    if (!/^(?:[a-z]+:|\/\/|#)/i.test(path)) {
      link.setAttribute('href', new URL(path.replace(/^\//, ''), site).href);
    }
    link.setAttribute('rel', 'noopener noreferrer');
  }

  const perFile = ['pi', 'postdocs', 'grad_students', 'photos', 'gallery'].includes(name);
  for (const img of main.querySelectorAll('img[src]')) {
    const path = img.getAttribute('src')!.replace(/^\.?\//, '');
    if (!path.startsWith('images/')) continue;
    // File-specific media folders store basenames. Other widgets store images/uploads/...
    const filename = path.split('/').pop()!;
    const media = perFile ? filename : path.startsWith('images/uploads/') ? path : null;
    const asset = media && props.getAsset(media)?.url;
    const src = asset && /^(blob:|https?:)/.test(asset) ? asset : new URL(path, site).href;
    img.setAttribute('src', src);
    img.closest('.gallery-thumb')?.setAttribute('href', src);
  }
}

async function update(name: Template, props: PreviewProps) {
  const data = props.entry.get('data').toJS();
  const html = await templates[name](data);
  // Keep only the page content. Navigation, footer and scripts have no place in
  // the editor iframe. Never execute script or inline handlers from a draft.
  const fragment = DOMPurify.sanitize(html, {
    RETURN_DOM_FRAGMENT: true,
    FORBID_TAGS: ['style', 'link', 'script', 'iframe', 'object', 'embed'],
  });
  const main = fragment?.querySelector('main');
  if (!main) throw new Error('Missing preview content');
  resolveUrls(main, name, props);
  if (name === 'publications' && data.hide) {
    const notice = document.createElement('p');
    notice.className = 'alert alert-warning';
    notice.textContent = 'Hidden from the public site.';
    main.prepend(notice);
  }
  if (['positions', 'research', 'welcome'].includes(name)) {
    const meta = document.createElement('div');
    meta.className = 'well well-sm';
    const title = document.createElement('strong');
    title.textContent = data.title ?? '';
    meta.append(title, document.createElement('br'), data.excerpt ?? '');
    main.prepend(meta);
  }
  if (data.items?.length === 0 && name !== 'research_themes' && name !== 'gallery') {
    const empty = document.createElement('p');
    empty.className = 'text-muted';
    empty.textContent = 'Add an item to see it here.';
    main.append(empty);
  }
  return main;
}

function preview(name: Template) {
  return window.createClass({
    componentDidMount() {
      this.revision = 0;
      this.schedule();
    },
    componentDidUpdate(previous: PreviewProps) {
      if (previous.entry !== this.props.entry || previous.getAsset !== this.props.getAsset) {
        this.schedule();
      }
    },
    componentWillUnmount() {
      clearTimeout(this.timer);
      this.revision++;
    },
    schedule() {
      clearTimeout(this.timer);
      const revision = ++this.revision;
      this.timer = window.setTimeout(async () => {
        try {
          const main = await update(name, this.props);
          if (!this.root || revision !== this.revision) return;
          if (name === 'carousel' || name === 'welcome') {
            // Show the slide being edited, and keep it selected when its image loads.
            const slides = [...main.querySelectorAll('.item')].map(item => item.textContent ?? '');
            const changed = this.slides && slides.findIndex((value, i) => value !== this.slides![i]);
            const current = [...this.root.querySelectorAll('.item')].findIndex(item => item.classList.contains('active'));
            initCarousel(main, false, changed != null && changed >= 0 ? changed : current);
            this.slides = slides;
          }
          this.root.replaceChildren(main);
          if (name === 'activities') initActivityFilters(main);
          if (name === 'gallery') initGallery(main);
          if (['projects', 'research_themes', 'publications'].includes(name)) initThemeFilters(main);
          if (name === 'projects') main.querySelectorAll('details').forEach(item => item.open = true);
        } catch (error) {
          if (this.root && revision === this.revision) {
            this.root.textContent = 'Preview unavailable. Check the fields or continue editing.';
            console.error('Decap preview', name, error);
          }
        }
      }, 80);
    },
    render() {
      return window.h('div', { ref: (element: HTMLElement | null) => { this.root = element; } });
    },
  });
}

export function register(cms: Decap) {
  cms.registerPreviewStyle(new URL('preview.css', location.href).href);
  cms.registerPreviewStyle('body { padding-top: 12px !important; overflow-wrap: anywhere; }', { raw: true });
  for (const name of Object.keys(templates) as Template[]) {
    cms.registerPreviewTemplate(name, preview(name));
  }
}
