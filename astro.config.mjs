// @ts-check
import { defineConfig } from 'astro/config'
import tailwindcss from '@tailwindcss/vite'
import svelte from '@astrojs/svelte'
import cloudflare from '@astrojs/cloudflare'
import sitemap from '@astrojs/sitemap'
import mdx from '@astrojs/mdx'

function transformModels() {
	return {
		name: 'transform-models',
		hooks: {
			'astro:build:start': async () => {
				await import('./scripts/transform-models.mjs')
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
		transformModels(),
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
