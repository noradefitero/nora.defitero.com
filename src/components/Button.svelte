<script lang="ts">
	import type { Snippet } from 'svelte'
	import type { HTMLAnchorAttributes } from 'svelte/elements'
	import { twMerge } from 'tailwind-merge'

	type Variant = 'dark' | 'light'

	interface Props {
		/** When provided the component renders as `<a>`, otherwise as `<button>`. */
		href?: string
		/** Visual variant matching the surrounding background. */
		variant?: Variant
		/** Disabled state (only honored when rendered as a `<button>`). */
		disabled?: boolean
		/** Anchor target (e.g. `'_blank'`). Pair with `rel="noopener noreferrer"`. */
		target?: HTMLAnchorAttributes['target']
		/** Anchor rel attribute. */
		rel?: HTMLAnchorAttributes['rel']
		/** Extra classes forwarded to the rendered element. */
		class?: string
		/** Click handler (works on both link and button). */
		onclick?: (e: MouseEvent) => void
		/** Mouse enter — forwarded alongside the internal hover swap. */
		onmouseenter?: (e: MouseEvent) => void
		/** Mouse leave — forwarded alongside the internal hover swap. */
		onmouseleave?: (e: MouseEvent) => void
		/** Focus — forwarded alongside the internal hover swap. */
		onfocus?: (e: FocusEvent) => void
		/** Blur — forwarded alongside the internal hover swap. */
		onblur?: (e: FocusEvent) => void
		children: Snippet
	}

	let {
		href,
		variant = 'light',
		disabled = false,
		target,
		rel,
		class: className = '',
		onclick,
		onmouseenter,
		onmouseleave,
		onfocus,
		onblur,
		children
	}: Props = $props()

	const isLink = $derived(href !== undefined)
	let rootElement: HTMLElement | undefined = $state()

	const running = new WeakMap<HTMLElement, Animation>()

	const swapOrder = (arrowFirst: boolean) => {
		if (!rootElement) return
		const root = rootElement
		const text = root.querySelector<HTMLElement>('[data-slot="text"]')
		const arrow = root.querySelector<HTMLElement>('[data-slot="arrow"]')
		if (!text || !arrow) return

		const desiredFirst = arrowFirst ? arrow : text
		if (root.firstElementChild === desiredFirst) return

		// Medir posiciones visuales actuales (incluye transforms en curso) antes de cancelar.
		const first = new Map<HTMLElement, DOMRect>([
			[text, text.getBoundingClientRect()],
			[arrow, arrow.getBoundingClientRect()]
		])
		running.get(text)?.cancel()
		running.get(arrow)?.cancel()

		if (arrowFirst) root.append(arrow, text)
		else root.append(text, arrow)

		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

		for (const el of [text, arrow]) {
			const from = first.get(el)
			if (!from) continue
			const to = el.getBoundingClientRect()
			const dx = from.left - to.left
			const dy = from.top - to.top
			if (!dx && !dy) continue

			running.set(
				el,
				el.animate(
					[{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0, 0)' }],
					{ duration: 500, easing: 'ease-out' }
				)
			)
		}
	}

	const handleEnter = (e: MouseEvent) => {
		swapOrder(true)
		onmouseenter?.(e)
	}
	const handleLeave = (e: MouseEvent) => {
		swapOrder(false)
		onmouseleave?.(e)
	}
	const handleFocus = (e: FocusEvent) => {
		swapOrder(true)
		onfocus?.(e)
	}
	const handleBlur = (e: FocusEvent) => {
		swapOrder(false)
		onblur?.(e)
	}

	/*
	 * Per-variant visual tokens.
	 *
	 * The variant name describes the button's own appearance, not the page
	 * background: `dark` renders dark (border + text in --color-black,
	 * hover fills with --color-black); `light` renders light (border +
	 * text in --color-primary, hover fills with --color-primary). Pick
	 * the variant whose color contrasts with the surrounding section.
	 *
	 * All colors live on the `<a>` / `<button>` so the inner content and
	 * arrow SVG inherit `currentColor`, and Tailwind utilities passed via
	 * `class` can override any default. `twMerge` resolves conflicts so
	 * caller classes always win (e.g. `mt-3` over `mt-4`).
	 */
	const variants: Record<Variant, string> = {
		dark: 'border-black text-black visited:text-black hover:bg-black hover:text-primary',
		light: 'border-primary text-primary visited:text-primary hover:bg-primary hover:text-black'
	}

	const baseClasses =
		'group mt-4 inline-flex items-center gap-3 py-1 px-4 border-2 rounded-3xl font-display font-light text-xl no-underline transition-colors duration-700 ease-in-out focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-current'

	const disabledClasses =
		'disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed'

	const classes = $derived(
		twMerge(baseClasses, variants[variant], isLink ? '' : disabledClasses, className)
	)
</script>

{#snippet body()}
	<div data-slot="text">
		{@render children()}
	</div>
	<div data-slot="arrow" class="arrow inline-flex h-[0.4em] items-center" aria-hidden="true">
		<svg
			class="h-full w-[1.05em]"
			viewBox="0 0 21 8"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
		>
			<path
				d="M20.3536 4.03544C20.5488 3.84018 20.5488 3.5236 20.3536 3.32833L17.1716 0.146352C16.9763 -0.0489098 16.6597 -0.0489099 16.4645 0.146352C16.2692 0.341614 16.2692 0.658197 16.4645 0.853459L19.2929 3.68189L16.4645 6.51031C16.2692 6.70558 16.2692 7.02216 16.4645 7.21742C16.6597 7.41268 16.9763 7.41268 17.1716 7.21742L20.3536 4.03544ZM0 3.68188L-4.37114e-08 4.18188L20 4.18189L20 3.68189L20 3.18189L4.37114e-08 3.18188L0 3.68188Z"
				fill="currentColor"
			/>
		</svg>
	</div>
{/snippet}

{#if isLink}
	<a
		bind:this={rootElement}
		{href}
		{target}
		{rel}
		class={classes}
		aria-disabled={disabled || undefined}
		onmouseenter={handleEnter}
		onmouseleave={handleLeave}
		onfocus={handleFocus}
		onblur={handleBlur}
		{onclick}
	>
		{@render body()}
	</a>
{:else}
	<button
		bind:this={rootElement}
		type="button"
		{disabled}
		class={classes}
		onmouseenter={handleEnter}
		onmouseleave={handleLeave}
		onfocus={handleFocus}
		onblur={handleBlur}
		{onclick}
	>
		{@render body()}
	</button>
{/if}
