import { bindings, defineConfig } from 'cf/config'
import * as entrypoint from '@astrojs/cloudflare/entrypoints/server' with { type: 'cf-worker' }

export default defineConfig({
	worker: {
		name: 'nora-defitero-com',
		compatibilityDate: '2026-12-22',
		compatibilityFlags: ['global_fetch_strictly_public'],
		entrypoint,
		env: {
			ASSETS: bindings.assets()
		},
		observability: {
			enabled: true
		}
	}
})
