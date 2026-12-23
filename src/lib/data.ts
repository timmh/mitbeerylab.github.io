import { z } from 'astro/zod';
import { parse } from 'yaml';
import outreach from '../../_data/outreach.json';

// Only the public data used by these views belongs in the editor bundle.
const files = import.meta.glob<string>('/_data/{alumni,carousel,gallery,grad_students,msvisit,news,photos,pi,postdocs,research_theme_aliases,research_themes,software,undergrads}.yml', {
  query: '?raw',
  import: 'default',
  eager: true,
});

function read(name: string) {
  return parse(files[`/_data/${name}.yml`]);
}

function items<T extends z.ZodType>(name: string, schema: T) {
  // Decap can omit an empty optional list.
  return z.array(schema).parse(read(name)?.items ?? []);
}

const text = z.string().nullish();
const profile = z.object({
  name: z.string(),
  info: z.string(),
  photo: z.string(),
  description: z.string(),
  website: text,
  twitter: text,
  linkedin: text,
  github: text,
  google_scholar: text,
  youtube: text,
  instagram: text,
});
export type Profile = z.infer<typeof profile>;

export const pi = profile.parse(read('pi'));
export const postdocs = items('postdocs', profile);
export const grads = items('grad_students', profile);
const student = z.object({ name: z.string(), info: text });
export const students = [
  { id: 'msvisit', title: 'Masters & Visiting Students', members: items('msvisit', student) },
  { id: 'undergrads', title: 'Undergraduates', members: items('undergrads', student) },
];
export const alumni = items('alumni', z.object({
  name: z.string(), previous: z.string(), current: text, link: text,
}));
export const photos = items('photos', z.object({ name: z.string(), description: text }));
export const gallery = items('gallery', z.object({ image: z.string(), alt: text }));

export const news = items('news', z.object({
  date: z.string(), headline: z.string(), link: text,
}));
export const slides = items('carousel', z.object({
  title: z.string(), description: z.string(), date: z.iso.date(), image: z.string(), link: text,
}));

export const projects = items('software', z.object({
  title: z.string(),
  description: z.string(),
  publication_date: z.iso.date(),
  image: text,
  authors: text,
  themes: z.array(z.string()).nullish(),
  links: z.array(z.object({ label: z.string(), url: z.string() })).nullish(),
  deprecated: z.boolean().nullish(),
}));

export const activities = z.array(z.object({
  title: z.string(),
  type: z.enum(['talk', 'teaching']),
  publish_date: z.iso.date(),
  host: text,
  speaker: text,
  external: text,
})).parse(outreach.items);

export const themes = items('research_themes', z.object({
  name: z.string(), color: z.string(), darker_color: z.string(),
}));
export type Theme = typeof themes[number];

const aliases = z.record(z.string(), z.string()).parse(read('research_theme_aliases'));
export function resolveThemes(names?: string[] | null, available = themes) {
  const unique = new Set(names?.map(name => aliases[name] ?? name));
  return [...unique].map(name => available.find(theme => theme.name === name))
    .filter(theme => theme !== undefined);
}

// A new list item may have no date yet while the editor is typing.
export function newestFirst<T>(items: T[], date: (item: T) => string) {
  return [...items].sort((a, b) => (date(b) || '').localeCompare(date(a) || ''));
}
