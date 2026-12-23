import { createRenderer } from '@astrojs/runtime';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import Home from '../components/Home.astro';
import People from '../components/People.astro';
import PublicationList from '../components/PublicationList.astro';
import Site from '../layouts/Site.astro';
import Gallery from '../pages/gallery.astro';
import News from '../pages/news.astro';
import Projects from '../pages/projects.astro';
import Activities from '../pages/talksteaching.astro';
import { students } from '../lib/data';
import welcome from '../../_pages/home.md?raw';

// Decap supplies a partial entry on every edit, including newly added rows.
export interface Draft {
  title?: string;
  excerpt?: string;
  body?: string;
  hide?: boolean;
  items?: Record<string, unknown>[];
}

const renderer = createRenderer({
  site: location.origin,
  compressHTML: true,
  // We attach the site's controls explicitly after sanitizing the preview.
  resolve: async () => '',
});

function page(component: Parameters<typeof renderer.renderToString>[0], props: object, body?: string) {
  const html = body && DOMPurify.sanitize(marked.parse(body, { async: false }), {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ['style', 'form', 'input', 'button'],
    FORBID_ATTR: ['style', 'id', 'name', 'class', 'srcset'],
    ALLOW_DATA_ATTR: false,
  });
  return renderer.renderToString(component, { props, slots: { default: html || '' } });
}

// File collections register by file name. Folder collections register once.
export const templates = {
  welcome: data => page(Home, data, data.body),
  carousel: data => page(Home, { slides: data.items ?? [] }, welcome.replace(/^---[\s\S]*?\n---\s*/, '')),
  news: data => page(News, { news: data.items ?? [] }),
  positions: data => page(Site, data, data.body),
  research: data => page(Site, { ...data, id: 'research' }, data.body),
  projects: data => page(Projects, { projects: data.items ?? [] }),
  research_themes: data => page(Projects, { themes: data.items ?? [] }),
  activities: data => page(Activities, { activities: data.items ?? [] }),
  gallery: data => page(Gallery, { gallery: data.items ?? [] }),
  publications: data => page(PublicationList, { papers: [data], withThemes: true }),
  pi: data => page(People, { roster: { pi: data } }),
  postdocs: data => page(People, { roster: { postdocs: data.items ?? [] } }),
  grad_students: data => page(People, { roster: { grads: data.items ?? [] } }),
  alumni: data => page(People, { roster: { alumni: data.items ?? [] } }),
  photos: data => page(People, { roster: { photos: data.items ?? [] } }),
  msvisit: data => studentPage('msvisit', data),
  undergrads: data => studentPage('undergrads', data),
} satisfies Record<string, (data: Draft) => Promise<string>>;

function studentPage(id: string, data: Draft) {
  const group = students.find(group => group.id === id);
  return page(People, { roster: { students: [{ ...group, members: data.items ?? [] }] } });
}

export type Template = keyof typeof templates;
