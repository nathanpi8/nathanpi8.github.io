import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const writing = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/writing" }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    kind: z.enum(["essay", "research", "note"]).default("essay"),
    tags: z.array(z.string()).default([]),
    // Shown at the top of the post, LessWrong style.
    epistemic: z.string().optional(),
    // Set for work published elsewhere (arXiv, Substack). The list links out.
    link: z.string().optional(),
    // Path to a PDF in public/, e.g. /papers/my-paper.pdf
    pdf: z.string().optional(),
    toc: z.boolean().default(true),
    draft: z.boolean().default(false),
  }),
});

export const collections = { writing };
