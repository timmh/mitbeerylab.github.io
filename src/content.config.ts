import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const publications = defineCollection({
  loader: glob({
    base: './_publications',
    pattern: '*.md',
    // Preserve case and punctuation in Scholar IDs.
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: z.object({
    title: z.string(),
    authors: z.string(),
    year: z.coerce.number().int(),
    journal: z.string().nullish(),
    paper_url: z.string().nullish(),
    doi: z.string().nullish(),
    volume: z.coerce.string().nullish(),
    issue: z.coerce.string().nullish(),
    pages: z.coerce.string().nullish(),
    preprint: z.string().nullish(),
    preprint_url: z.string().nullish(),
    themes: z.array(z.string()).nullish(),
    hide: z.boolean().nullish(),
    scholar_id: z.string().nullish(),
  }),
});

export const collections = { publications };
