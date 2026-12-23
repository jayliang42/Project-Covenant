import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { REFERENCE_DOCS } from './data/reference.mjs';

/** Bilingual text. Chinese is required; English is optional while drafting. */
const text = z.strictObject({
  zh: z.string().min(1),
  en: z.string().optional(),
});

/**
 * Tracks: one YAML file per audience in src/content/tracks/.
 * Units are declared here, in order; lessons point at a unit by its id.
 */
const tracks = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/tracks' }),
  schema: z.object({
    title: text,
    who: text, // "我想…" line shown on the chooser
    tagline: text,
    description: text,
    color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    art: z.string().optional(), // file name in ../assets/art without .svg
    units: z
      .array(
        z.object({
          id: z.string().regex(/^[a-z0-9-]+$/),
          title: text,
          summary: text.optional(),
        }),
      )
      .min(1),
  }),
});

const scripture = z.object({
  ref: z.string(), // Chinese reference, e.g. 约 3:16
  refEn: z.string(), // English reference, e.g. John 3:16 (used for the reader link)
  text: text.optional(), // only public-domain wording (和合本 1919 / WEB)
});

// A quiz question. `type` defaults to multiple choice. The other shapes are described in
// src/lib/quiz.ts; the build checks each one in src/lib/content.ts.
const question = z.object({
  type: z.enum(['choice', 'order', 'match', 'cloze']).default('choice'),
  q: text.optional(),
  options: z.array(text).max(5).default([]),
  answer: z.number().int().min(0).default(0),
  items: z.array(text).default([]), // order: written in the right order
  pairs: z.array(z.object({ left: text, right: text })).default([]), // match
  verse: z.string().optional(), // cloze: refEn of one of this lesson's scripture blocks
  blank: text.optional(), // cloze: the words taken out of that verse
  explain: text.optional(),
  /** In a lesson with `steps: true`: ask this question after the nth `##` section (1 = the first). Without it the question comes at the end. */
  section: z.number().int().min(1).optional(),
});

/**
 * Lessons: Markdown in src/content/lessons/<track>/<file>.md.
 * The folder name is the track; `unit` must match a unit id in that track.
 */
const lessons = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/lessons' }),
  schema: z.object({
    title: text,
    summary: text,
    unit: z.string(),
    order: z.number(),
    minutes: z.number().int().positive().default(5),
    status: z.enum(['published', 'planned']).default('published'),
    review: z.enum(['draft', 'checked', 'reviewed']).default('draft'),
    /** Set together with review: reviewed. Role of the person who reviewed (no names needed) and the month, e.g. "2027-01". */
    reviewedBy: z.string().optional(),
    reviewedOn: z.string().regex(/^\d{4}-\d{2}$/).optional(),
    art: z.string().optional(),
    scripture: z.array(scripture).default([]),
    /** "Before you read": two or three sentences placing the passage, and one thing to look for. */
    before: text.optional(),
    /** Study questions in three layers (observe, interpret, apply). When present they replace `reflect` on the page. */
    study: z
      .object({ observe: z.array(text).default([]), interpret: z.array(text).default([]), apply: z.array(text).default([]) })
      .optional(),
    /** One place where readers really get stuck, with the main ways it is read. */
    hard: z.object({ q: text, a: text }).optional(),
    reflect: z.array(text).default([]),
    check: z.array(question).default([]),
    /** Read the lesson one section at a time, with a question after a section. */
    steps: z.boolean().default(false),
    /** Drawings from src/data/figures, each shown after the text of the nth `##` section (1 = the first), on its own screen in the step view. */
    figures: z.array(z.object({ id: z.string(), section: z.number().int().min(1) })).default([]),
    further: z
      .array(z.object({ label: text, path: z.string(), why: text.optional() }))
      .default([]),
    // Public sources used when the lesson's facts were checked. Shown at the end of the lesson.
    // `kind` marks a primary text or standard reference work (shown first);
    // `supports` says which statement in the lesson the source backs up.
    sources: z
      .array(z.object({ label: text, url: z.url(), kind: z.enum(['primary', 'reference']).optional(), supports: text.optional() }))
      .default([]),
  }),
});

/**
 * Library documents read inside the app (see src/data/reference.mjs). They are
 * loaded straight from the repository, so the library and the app share one text.
 */
const reference = defineCollection({
  loader: glob({ pattern: REFERENCE_DOCS.map((d) => d.path), base: '..' }),
  schema: z.looseObject({}),
});

export const collections = { tracks, lessons, reference };
