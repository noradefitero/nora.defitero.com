import { defineCollection, reference } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import type { TagCloudItem } from 'opentagcloud'

interface BlogCategory extends TagCloudItem {}


const blog = defineCollection({
  loader: glob({ base: "./src/content/blog", pattern: "**/*.{md,mdx}" }),
  schema:
		z.object({
			title: z.string(),
			description: z.string(),
			topic: reference("topics").array(),
			// heroImage: z.optional(image()),
			pubDate: z.coerce.date(),
			updatedDate: z.coerce.date().optional(),
			tags: z.array(z.string()).default([]),
			draft: z.boolean().default(false),
  		}),
});

const topics = defineCollection({
  loader: glob({ base: "./src/content/topics", pattern: "**/*.{md,mdx}" }),
  schema: z.object({
    title: z.string(),
	weight: z.number(),
	description: z.string(),
  }),
});

const education = defineCollection({
  loader: glob({ base: "./src/content/education", pattern: "**/*.{md,mdx}" }),
  schema: z.object({
    title: z.string(),
	topic: reference("topics"),
	organization: z.string(),
	year: z.string(),
	description: z.string()
  }),
});


export const collections = { blog, topics, education }