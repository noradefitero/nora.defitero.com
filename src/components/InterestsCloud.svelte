<script lang="ts">
	import { onMount } from 'svelte'
	import { gsap } from 'gsap'
	import { ScrollTrigger } from 'gsap/ScrollTrigger'
	import { TOPICS } from '../topics'
	import { TagCloud } from 'opentagcloud'

	const itemStyles =
		'p-4 bg-black rounded-2xl border-black hover:bg-primary transition-all duration-700 ease-in-out'

	const items = TOPICS.map((item) => ({
		...item,
		class: itemStyles
	}))

	let sectionElement = $state<HTMLElement>()
	let cloudElement = $state<HTMLElement>()

	onMount(() => {
		if (!sectionElement || !cloudElement) return

		gsap.registerPlugin(ScrollTrigger)
		const ctx = gsap.context(() => {
			ScrollTrigger.create({
				trigger: sectionElement,
				start: 'top top',
				end: () => `+=${Math.max(sectionElement.offsetHeight - window.innerHeight, 0)}`,
				pin: cloudElement,
				pinSpacing: false,
				anticipatePin: 1,
				invalidateOnRefresh: true
			})
		})
		ScrollTrigger.refresh()
		const frame = requestAnimationFrame(() => ScrollTrigger.refresh())
		return () => {
			cancelAnimationFrame(frame)
			ctx.revert()
		}
	})
</script>

<div bind:this={sectionElement} class="relative h-[180svh] w-full">
	<div
		bind:this={cloudElement}
		class="flex h-svh w-full items-center justify-center"
	>
		<div
			class="w-4/5 font-text font-extrabold text-primary transition-all duration-700 ease-in-out"
			style="--otc-hover-color:#1f1f22"
		>
			<TagCloud {items} density={1} />
		</div>
	</div>
</div>
