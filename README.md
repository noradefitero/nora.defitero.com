# nora.defitero.com

Personal portfolio site for Nora de Fitero, built with **Astro** and **Svelte islands**.

## Architecture

- **Static shell in Astro**: page structure, layout, hero, and project sections are authored as `.astro` components for a mostly static HTML output.
- **Interactive islands in Svelte**: only the interactive pieces hydrate on the client (3D scene, GSAP-driven UI, glass controls, and animated sections).
- **Styling**: global styles are loaded from `src/styles/global.css` (Tailwind + theme/fonts).
- **Client animation/state**: GSAP ScrollSmoother/ScrollTrigger run in a client-side Astro script; shared scroll state lives in a nanostore (`src/store/scroll.ts`).

## Project structure

```text
src/
  assets/          # Images/SVG assets
  components/      # Astro + Svelte UI components (including 3D objects)
  layouts/         # Base Astro layout
  pages/           # Astro routes
  store/           # Shared client state (nanostores)
  styles/          # Global CSS / Tailwind theme
```

## Commands

All commands are run from the project root:

| Command | Action |
| :-- | :-- |
| `pnpm install` | Install dependencies |
| `pnpm dev` | Start local dev server |
| `pnpm build` | Build production site to `./dist/` |
| `pnpm preview` | Preview the production build locally |
| `pnpm astro ...` | Run Astro CLI commands |