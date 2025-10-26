import { z } from "zod";

export const analyzeUrlSchema = z.object({
  url: z.string().url("Please enter a valid URL"),
});

export type AnalyzeUrlRequest = z.infer<typeof analyzeUrlSchema>;

export const validationStatusSchema = z.enum(["valid", "warning", "error", "missing"]);
export type ValidationStatus = z.infer<typeof validationStatusSchema>;

export const metaTagSchema = z.object({
  name: z.string(),
  content: z.string().optional(),
  status: validationStatusSchema,
  message: z.string(),
  characterCount: z.number().optional(),
  optimalRange: z.object({
    min: z.number(),
    max: z.number(),
  }).optional(),
});

export type MetaTag = z.infer<typeof metaTagSchema>;

export const seoAnalysisResultSchema = z.object({
  url: z.string(),
  basic: z.object({
    title: metaTagSchema,
    description: metaTagSchema,
    canonical: metaTagSchema,
    robots: metaTagSchema,
    viewport: metaTagSchema,
  }),
  openGraph: z.object({
    "og:title": metaTagSchema,
    "og:description": metaTagSchema,
    "og:image": metaTagSchema,
    "og:type": metaTagSchema,
    "og:url": metaTagSchema,
  }),
  twitter: z.object({
    "twitter:card": metaTagSchema,
    "twitter:title": metaTagSchema,
    "twitter:description": metaTagSchema,
    "twitter:image": metaTagSchema,
  }),
  stats: z.object({
    total: z.number(),
    valid: z.number(),
    warnings: z.number(),
    errors: z.number(),
  }),
});

export type SeoAnalysisResult = z.infer<typeof seoAnalysisResultSchema>;
