import { defineCollection, reference } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

const blog = defineCollection({
	loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z.string(),
			topic: reference('topics'),
			heroImage: image().optional(),
			heroImageAlt: z.string().optional(),
			pubDate: z.coerce.date(),
			updatedDate: z.coerce.date().optional(),
			tags: z.array(z.string()).default([]),
			draft: z.boolean().default(false)
		})
})

const topics = defineCollection({
	loader: glob({ base: './src/content/topics', pattern: '**/*.{md,mdx}' }),
	schema: z.object({
		title: z.string(),
		weight: z.number(),
		description: z.string()
	})
})

const education = defineCollection({
	loader: glob({ base: './src/content/education', pattern: '**/*.{md,mdx}' }),
	schema: z.object({
		title: z.string(),
		topic: reference('topics').array(),
		organization: z.string(),
		year: z.string(),
		description: z.string()
	})
})

const projects = defineCollection({
	loader: glob({ base: './src/content/projects', pattern: '**/*.{md,mdx}' }),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			topic: reference('topics').array(),
			study: reference('education').optional(),
			description: z.string(),
			showcase: z.boolean(),
			order: z.number().int().default(999),
			images: image().array().optional()
		})
})

export const collections = { blog, topics, education, projects }
