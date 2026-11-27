/**
 * Content collections. Case files live in src/content/files/*.md (frontmatter only).
 * Every number in them must come from CLAUDE.md §6.
 */
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const card = z.object({
  type: z.enum(['metrics', 'list', 'pipeline', 'email', 'stat', 'deck']),
  label: z.string(),
  items: z.array(z.union([z.string(), z.object({ k: z.string(), v: z.string() })])).optional(),
  numbered: z.boolean().optional(),
  total: z.number().optional(),
  won: z.number().optional(),
  caption: z.string().optional(),
  title: z.string().optional(),
  value: z.string().optional(),
});

const step = z.object({ value: z.string(), label: z.string() });

const files = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/files' }),
  schema: z.object({
    no: z.string(),
    order: z.number(),
    ready: z.boolean(),
    client: z.string(),
    title: z.string(),
    sector: z.string(),
    role: z.string().optional(),
    location: z.string().optional(),
    period: z.string(),
    headline: z.object({ value: z.string(), caption: z.string() }),
    framing: z.string().optional(),
    chapters: z
      .array(z.object({ title: z.string(), body: z.string(), result: z.object({ value: z.string(), caption: z.string() }).optional() }))
      .optional(),
    results: z.array(z.object({ value: z.string(), caption: z.string() })).optional(),
    alsoOwned: z.array(z.string()).optional(),
    artifacts: z.array(card).optional(),
    ledger: z.object({ from: z.number(), to: z.number(), prefix: z.string(), suffix: z.string() }).optional(),
    story: z.object({ label: z.string(), title: z.string(), steps: z.array(step) }).optional(),
    phases: z.object({ label: z.string(), steps: z.array(step) }).optional(),
    decks: z.array(z.object({ company: z.string(), purpose: z.string(), role: z.string() })).optional(),
  }),
});

export const collections = { files };
