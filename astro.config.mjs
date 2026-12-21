// @ts-check
import { defineConfig } from 'astro/config'

import tailwindcss from '@tailwindcss/vite'

import svelte from '@astrojs/svelte'

import cloudflare from '@astrojs/cloudflare'

import sitemap from '@astrojs/sitemap';

import mdx from '@astrojs/mdx';

// https://astro.build/config
export default defineConfig({
  site: 'https://nora.defitero.com',
  vite: {
    plugins: [tailwindcss()],
  },

  integrations: [svelte(), sitemap(), mdx()],
  adapter: cloudflare(),
})