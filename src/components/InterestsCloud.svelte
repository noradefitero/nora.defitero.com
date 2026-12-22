<script lang="ts">
	import type { CollectionEntry } from 'astro:content'
	import { onMount } from 'svelte'
	import { gsap } from 'gsap'
	import { ScrollTrigger } from 'gsap/ScrollTrigger'
	import { TagCloud, type TagCloudItem } from 'opentagcloud'

	interface Props {
		topicsCollection: CollectionEntry<'topics'>[]
	}

	const { topicsCollection }: Props = $props()

	const itemStyles =
		'p-4 bg-black rounded-2xl border-black hover:bg-primary transition-all duration-700 ease-in-out'

	$inspect(topicsCollection)
	const items: TagCloudItem[] = topicsCollection.map((item) => ({
		label: item.data.title,
		weight: item.data.weight,
		class: itemStyles,
		href: `/${item.collection}/${item.id}`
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
