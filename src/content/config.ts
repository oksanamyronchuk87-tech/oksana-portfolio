import { defineCollection, z } from 'astro:content';

// The six fixed portfolio categories. Keep this list in sync with
// src/lib/categories.ts (labels + index numbers live there).
const categorySlug = z.enum([
  'product-photography',
  'lifestyle-campaigns',
  'fashion',
  'ai-video',
  'ugc-avatars',
  'cgi-video',
]);

const videoSchema = z.object({
  sourceType: z.enum(['upload', 'external']),
  file: z.string().optional(),
  externalUrl: z.string().optional(),
  poster: z.string().optional(),
});

const projects = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    category: categorySlug,
    // Optional filter tab within the category (see src/lib/categories.ts).
    // Empty or unknown values are fine: the project just shows under "All".
    subcategory: z
      .string()
      .nullable()
      .optional()
      .transform((v) => v || undefined),
    year: z.union([z.string(), z.number()]).optional(),

    // Media
    coverImage: z.string(),
    // Optional wide cover for the large landscape slots on the homepage
    // (Selected Work N°01 and N°06). Falls back to coverImage.
    landscapeCover: z.string().nullable().optional().transform((v) => v || undefined),
    coverOrientation: z
      .enum(['landscape', 'portrait', 'square', 'wide'])
      .default('portrait'),

    gallery: z
      .array(
        z.union([
          z.string(),
          z.object({
            image: z.string(),
            title: z.string().optional(),
          }),
        ])
      )
      .default([]),

    // Interactive before / after sliders
    beforeAfter: z
      .array(
        z.object({
          before: z.string().optional(),
          after: z.string().optional(),
          title: z.string().optional().nullable(),
        })
      )
      .nullable()
      .optional()
      .transform((v) => v ?? []),

    // New format: multiple videos
    videos: z.array(videoSchema).default([]),

    // Legacy format: keep for existing projects
    video: videoSchema.optional(),

    // Second of the video where the silent card / hover preview starts.
    previewStart: z
      .union([z.number(), z.string()])
      .nullable()
      .optional()
      .transform((v) => {
        const n = typeof v === 'string' ? parseFloat(v) : v;
        return n != null && Number.isFinite(n) && n >= 0 ? n : undefined;
      }),

    // "How it's made" block on the project page. Gallery images whose
    // caption mentions "reference" or "original" are added automatically.
    process: z
      .array(
        z.object({
          image: z.string().optional().nullable(),
          title: z.string().optional().nullable(),
          note: z.string().optional().nullable(),
        })
      )
      .nullable()
      .optional()
      .transform((v) => (v ?? []).filter((s) => s && s.image)),
    tools: z
      .array(z.string().nullable())
      .nullable()
      .optional()
      .transform((v) => (v ?? []).filter((t): t is string => !!t && !!t.trim())),

    // Editorial / ordering controls
    order: z.number().default(99),
    featured: z.boolean().default(false),
    published: z.boolean().default(true),
  }),
});

const homepage = defineCollection({
  type: 'data',
  schema: z.object({
    heroEyebrow: z.string(),
    heroSubtitle: z.string(),
    heroShowreel: z.object({
      enabled: z.boolean().default(false),
      video: z.string().optional(),
      poster: z.string().optional(),
      // Montage: short clips from several projects, played one after another.
      // When empty, the single `video` above plays on a loop instead.
      clips: z
        .array(
          z.object({
            project: z.string(),
            start: z.union([z.number(), z.string()]).nullable().optional(),
            duration: z.union([z.number(), z.string()]).nullable().optional(),
            focus: z.union([z.number(), z.string()]).nullable().optional(),
          })
        )
        .nullable()
        .optional()
        .transform((v) => v ?? []),
    }),
    selectedWorkHeading: z.string(),
    selectedWorkNote: z.string(),
    categoryHeading: z.string(),
    categoryNote: z.string(),
    servicesEyebrow: z.string(),
    servicesIntro: z.string(),
    services: z.array(z.string()),
    // "How I work" section
    processEyebrow: z.string().optional().default('How I Work'),
    processHeading: z.string().optional().default('From brief\nto final cut'),
    processSteps: z
      .array(
        z.object({
          title: z.string(),
          text: z.string().optional().nullable(),
          duration: z.string().optional().nullable(),
        })
      )
      .nullable()
      .optional()
      .transform((v) => v ?? []),
    processNote: z.string().optional().nullable(),
    ctaHeading: z.string(),
    ctaSubtitle: z.string(),
  }),
});

const about = defineCollection({
  type: 'data',
  schema: z.object({
    eyebrow: z.string(),
    lede: z.string(),
    body: z.string(),
    portraitImage: z.string(),
  }),
});

const settings = defineCollection({
  type: 'data',
  schema: z.object({
    name: z.string(),
    professionalTitle: z.string(),
    instagramUrl: z.string(),
    email: z.string(),
    upworkUrl: z.string(),
    footerYear: z.string(),
    seoTitle: z.string(),
    seoDescription: z.string(),
    socialImage: z.string().optional(),
  }),
});

export const collections = {
  projects,
  homepage,
  about,
  settings,
};
