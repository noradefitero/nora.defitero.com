<script lang="ts">
	import type { Snippet } from 'svelte'
	import { onMount } from 'svelte'
	import gsap from 'gsap'
	import { twMerge } from 'tailwind-merge'

	interface Props {
		class?: string
		href?: string
		children?: Snippet
		invert?: boolean
	}

	const { class: className = '', href, children, invert = false }: Props = $props()
	let underline = $state<HTMLSpanElement>()
	let tl: gsap.core.Timeline | undefined

	const defaultClass = 'relative inline-block text-blue-500 no-underline'
	const classes = $derived(twMerge(defaultClass, className))

	const handleMouseEnter = () => tl?.play()
	const handleMouseLeave = () => tl?.reverse()

	onMount(() => {
		const ctx = gsap.context(() => {
			if (!underline) return
			const from = invert ? 0 : 1
			const to = invert ? 1 : 0
			gsap.set(underline, { scaleX: from })
			tl = gsap
				.timeline({ paused: true })
				.to(underline, { scaleX: to, duration: 0.3, ease: 'power2.out' })
		})
		return () => {
			tl = undefined
			ctx.revert()
		}
	})
</script>

<div>
	<a
		{href}
		class={classes}
		onmouseenter={handleMouseEnter}
		onmouseleave={handleMouseLeave}
		onfocus={handleMouseEnter}
		onblur={handleMouseLeave}
	>
		{@render children?.()}
		<span
			bind:this={underline}
			class="pointer-events-none absolute bottom-0 left-0 h-0.5 w-full origin-left bg-current"
			style:transform={`scaleX(${invert ? 0 : 1})`}
			aria-hidden="true"
		></span>
	</a>
</div>
