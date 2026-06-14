import { z } from "zod";

export const CANONICAL_CATEGORIES = ["Sunglasses", "Optical", "Fashion", "Sport"];

// Used for create + update. update is created by `.partial()` in the route.
export const productCreateSchema = z.object({
  slug: z
    .string()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, digits, dashes."),
  name: z.string().min(2).max(120),
  description: z.string().max(2000).optional().default(""),
  price: z.number().positive(),
  category: z.enum(CANONICAL_CATEGORIES),
  tag: z.string().max(60).nullable().optional(),

  glbSrc: z.string().max(300).nullable().optional(),
  previewSrc: z.string().max(300).nullable().optional(),
  assetSrc: z.string().max(300).nullable().optional(),

  styleFamily: z.string().max(60).nullable().optional(),
  frameShape: z.string().max(60).nullable().optional(),
  lensType: z.string().max(60).nullable().optional(),
  material: z.string().max(60).nullable().optional(),
  fit: z.string().max(60).nullable().optional(),
  bridgeFit: z.string().max(60).nullable().optional(),

  bestFaceShapes: z.array(z.string()).optional().default([]),
  occasions: z.array(z.string()).optional().default([]),
  styleKeywords: z.array(z.string()).optional().default([]),

  recommendationSummary: z.string().max(1000).nullable().optional(),
  trendScore: z.number().int().min(0).max(100).optional().default(50),
  stock: z.number().int().min(0).optional().default(10),
  active: z.boolean().optional().default(true),
});

export function arraysToJson(input) {
  const out = { ...input };
  if (input.bestFaceShapes !== undefined)
    out.bestFaceShapes = input.bestFaceShapes.length
      ? JSON.stringify(input.bestFaceShapes)
      : null;
  if (input.occasions !== undefined)
    out.occasions = input.occasions.length ? JSON.stringify(input.occasions) : null;
  if (input.styleKeywords !== undefined)
    out.styleKeywords = input.styleKeywords.length
      ? JSON.stringify(input.styleKeywords)
      : null;
  return out;
}
