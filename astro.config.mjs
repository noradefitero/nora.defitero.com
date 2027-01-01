// @ts-check
import { defineConfig, fontProviders } from 'astro/config'
import tailwindcss from '@tailwindcss/vite'
import svelte from '@astrojs/svelte'
import cloudflare from '@astrojs/cloudflare'
import sitemap from '@astrojs/sitemap'
import mdx from '@astrojs/mdx'
import { transformModels } from './scripts/transform-models.mjs'

import partytown from '@astrojs/partytown'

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
	fonts: [
		{
			name: 'Matangi',
			cssVariable: '--font-display',
			provider: fontProviders.fontsource(),
			weights: [300, 400, 700],
			styles: ['normal'],
			subsets: ['latin'],
			formats: ['woff2']
		},
		{
			name: 'Raleway',
			cssVariable: '--font-text',
			provider: fontProviders.fontsource(),
			weights: [300, 400, 500, 700],
			styles: ['normal'],
			subsets: ['latin'],
			formats: ['woff2']
		}
	],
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
		}),
		partytown({
			config: {
				forward: ['dataLayer.push']
			}
		})
	],
	adapter: cloudflare()
})
