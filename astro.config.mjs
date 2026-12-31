// @ts-check
import { defineConfig } from 'astro/config'
import tailwindcss from '@tailwindcss/vite'
import svelte from '@astrojs/svelte'
import cloudflare from '@astrojs/cloudflare'
import sitemap from '@astrojs/sitemap'
import mdx from '@astrojs/mdx'
import { transformModels } from './scripts/transform-models.mjs'

function transformModelsIntegration() {
	return {
		name: 'transform-models',
		hooks: {
			'astro:build:start': async () => {
				await transformModels()
			}
		}
	}
}

// https://astro.build/config
export default defineConfig({
	site: 'https://nora.defitero.com',
	vite: {
		plugins: [tailwindcss()]
	},

	integrations: [
		svelte(),
		sitemap(),
		mdx(),
		transformModelsIntegration(),
		(await import('@playform/compress')).default({
			JavaScript: {
				terser: {
					compress: {
						inline: true
					}
				}
			}
		})
	],
	adapter: cloudflare()
})
