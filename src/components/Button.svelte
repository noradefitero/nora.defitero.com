<script lang="ts">
	import type { Snippet } from 'svelte'
	import type { HTMLAnchorAttributes } from 'svelte/elements'
	import { flip } from 'svelte/animate'

	type Variant = 'dark' | 'light'
	type Slot = 'text' | 'arrow'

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
	let order = $state<Slot[]>(['text', 'arrow'])

	const enter = () => (order = ['arrow', 'text'])
	const leave = () => (order = ['text', 'arrow'])

	const handleEnter = (e: MouseEvent) => {
		enter()
		onmouseenter?.(e)
	}
	const handleLeave = (e: MouseEvent) => {
		leave()
		onmouseleave?.(e)
	}
	const handleFocus = (e: FocusEvent) => {
		enter()
		onfocus?.(e)
	}
	const handleBlur = (e: FocusEvent) => {
		leave()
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
	 * `base` lives on the `<a>` / `<button>` itself (border + hover bg).
	 * `fg` lives on the inner spans (text + hover swap) — and, via
	 * `currentColor`, also drives the arrow SVG. Keeping text off the
	 * parent means browser-default `<a>` styling (visited color, link
	 * blue, etc.) can never recolor our text. The two halves are mirrored
	 * between link and button so both render identically.
	 */
	const variants: Record<Variant, { base: string; fg: string }> = {
		dark: {
			base: 'border-black hover:bg-black visited:border-black',
			fg: 'text-black group-hover:text-primary visited:text-black'
		},
		light: {
			base: 'border-primary hover:bg-primary visited:border-primary',
			fg: 'text-primary group-hover:text-black visited:text-primary'
		}
	}
	const v = $derived(variants[variant])

	const baseClasses =
		'group mt-4 inline-flex items-center gap-3 py-1 px-4 border-2 rounded-3xl font-display font-light text-xl no-underline transition-colors duration-700 ease-in-out focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-current'

	const disabledClasses =
		'disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed'
</script>

{#snippet body()}
	{#each order as slot (slot)}
		<div animate:flip={{ duration: 500 }}>
			{#if slot === 'text'}
				<span class="transition-colors duration-500 ease-in-out {v.fg}">
					{@render children()}
				</span>
			{:else}
				<span
					class="arrow inline-flex h-2 items-center transition-colors duration-500 ease-in-out {v.fg}"
					aria-hidden="true"
				>
					<svg width="21" height="8" viewBox="0 0 21 8" fill="none" xmlns="http://www.w3.org/2000/svg">
						<path d="M20.3536 4.03544C20.5488 3.84018 20.5488 3.5236 20.3536 3.32833L17.1716 0.146352C16.9763 -0.0489098 16.6597 -0.0489099 16.4645 0.146352C16.2692 0.341614 16.2692 0.658197 16.4645 0.853459L19.2929 3.68189L16.4645 6.51031C16.2692 6.70558 16.2692 7.02216 16.4645 7.21742C16.6597 7.41268 16.9763 7.41268 17.1716 7.21742L20.3536 4.03544ZM0 3.68188L-4.37114e-08 4.18188L20 4.18189L20 3.68189L20 3.18189L4.37114e-08 3.18188L0 3.68188Z" fill="currentColor"/>
					</svg>
				</span>
			{/if}
		</div>
	{/each}
{/snippet}

{#if isLink}
	<a
		{href}
		{target}
		{rel}
		class="{baseClasses} {v.base} {className}"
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
		type="button"
		{disabled}
		class="{baseClasses} {v.base} {disabledClasses} {className}"
		onmouseenter={handleEnter}
		onmouseleave={handleLeave}
		onfocus={handleFocus}
		onblur={handleBlur}
		{onclick}
	>
		{@render body()}
	</button>
{/if}


