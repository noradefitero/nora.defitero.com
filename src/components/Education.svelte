<script lang="ts">
	import { onMount } from 'svelte'
	import { gsap } from 'gsap'
	import { ScrollTrigger } from 'gsap/ScrollTrigger'
	import type { CollectionEntry } from 'astro:content'
	import Button from './Button.svelte'
	import { createEducationURL } from '@utils/createURL'

	interface Props {
		educationCollection: CollectionEntry<'education'>[]
	}

	const { educationCollection = [] }: Props = $props()

	// Hoja 0: portada (frente) + foto/proyecto del primer estudio (reverso).
	// Hoja N (N>0): estudio N-1 (frente) + foto/proyecto del estudio N (reverso).
	const LEAF_COUNT = educationCollection.length + 1
	const LEAF_INDICES = Array.from({ length: LEAF_COUNT }, (_, index) => index)

	let sectionElement: HTMLElement
	let stageElement: HTMLDivElement
	let bookElement: HTMLDivElement

	let reducedMotion = $state(false)

	onMount(() => {
		gsap.registerPlugin(ScrollTrigger)
		const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
		reducedMotion = prefersReducedMotion
		const ctx = gsap.context(() => {
			const leaves = Array.from(sectionElement.querySelectorAll<HTMLElement>('[data-leaf]'))
			if (!leaves.length) return
			leaves.forEach((leaf, index) => {
				gsap.set(leaf, { z: (leaves.length - index) * 0.6 })
			})
			if (prefersReducedMotion) return
			const timeline = gsap.timeline({
				defaults: { ease: 'none' },
				scrollTrigger: {
					trigger: sectionElement,
					start: 'top top',
					end: () => `+=${Math.max(sectionElement.offsetHeight - window.innerHeight, 0)}`,
					scrub: 1,
					pin: stageElement,
					pinSpacing: false,
					anticipatePin: 1,
					invalidateOnRefresh: true
				}
			})
			timeline.fromTo(bookElement, { scale: 0.94 }, { scale: 1, duration: 0.6 }, 0)
			leaves.forEach((leaf, index) => {
				if (index === leaves.length - 1) return
				timeline.to(leaf, { rotateY: -180, duration: 1 }, index)
				timeline.to(leaf, { z: index * 0.6 + 0.6, duration: 1 }, index)
			})
		}, sectionElement)
		ScrollTrigger.refresh()
		const frame = requestAnimationFrame(() => ScrollTrigger.refresh())
		return () => {
			cancelAnimationFrame(frame)
			ctx.revert()
		}
	})
</script>

<section
	bind:this={sectionElement}
	aria-label="Training"
	class={`relative w-full ${reducedMotion ? 'min-h-svh' : 'h-[900svh]'}`}
>
	<div
		bind:this={stageElement}
		class="relative flex h-svh w-full items-center justify-center overflow-hidden"
	>
		<div
			bind:this={bookElement}
			class="book relative h-[min(58svh,30rem)] min-h-60 w-[min(38svh,21rem)] min-w-37.5 rounded-[4%] bg-black-secondary shadow-2xl shadow-black/60"
		>
			<div class="spine absolute inset-y-0 left-0 w-3 rounded-l-[4%] bg-black">
				<span class="absolute inset-x-0 top-[14%] h-px bg-primary/20"></span>
				<span class="absolute inset-x-0 bottom-[14%] h-px bg-primary/20"></span>
			</div>

			{#each LEAF_INDICES as index (index)}
				{@const isCover = index === 0}
				{@const frontStudy = isCover ? null : educationCollection[index - 1]}
				<div
					data-leaf
					class="leaf absolute top-[3%] left-[2%] h-[94%] w-[94%]"
					style:z-index={(LEAF_COUNT + 1 - index) * 2}
				>
					<div
						class="face face--front absolute inset-0 flex flex-col border-l {isCover
							? 'rounded-[4%] border-black bg-gradient-to-br from-black-secondary to-black text-primary shadow-[inset_0_2px_0_rgba(226,227,243,0.14),inset_-2px_0_0_rgba(226,227,243,0.12)]'
							: 'rounded-r-[6%] border-black-secondary/20 bg-primary p-6 text-black'}"
					>
						{#if isCover}
							<div
								class="pointer-events-none absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-black/80 via-black/40 to-transparent"
							></div>
							<div
								class="pointer-events-none absolute inset-y-0 left-4 w-px bg-black/80 shadow-[1px_0_0_rgba(226,227,243,0.12)]"
							></div>
							<div
								class="pointer-events-none absolute inset-y-3 right-3 left-6 rounded-[3%] border-2 border-black/80 shadow-[inset_0_0_0_1px_rgba(226,227,243,0.12)]"
							></div>
							<div
								class="relative flex h-full flex-col items-center justify-center py-8 pr-4 pl-8 text-center"
							>
								<h3 class="font-display text-5xl leading-none font-light text-primary">
									Education
								</h3>
							</div>
						{:else if frontStudy}
							<div class="flex h-full min-h-0 flex-col gap-2">
								<h3 class="font-display text-2xl font-bold">{frontStudy.data.title}</h3>
								<p class="font-text text-black-secondary">
									{frontStudy.data.organization}
								</p>
								<p class="font-text text-xs text-black-secondary">{frontStudy.data.year}</p>
								<p class="min-h-0 flex-1 overflow-hidden text-ellipsis text-black-secondary">
									{frontStudy.data.description}
								</p>
								<Button
									class="mt-3 shrink-0"
									variant="dark"
									href={createEducationURL(frontStudy.id)}
								>
									Learn more
								</Button>
							</div>
						{/if}
					</div>
					<div
						class="face face--back absolute inset-0 flex flex-col overflow-hidden rounded-l-[6%] border-r border-black-secondary/20 bg-primary text-black"
					>
						<div class="flex h-full w-full flex-col gap-4 p-6" aria-hidden="true">
							<span class="h-px w-full bg-black-secondary/50"></span>
							<span class="h-px w-4/5 bg-black-secondary/50"></span>
							<span class="h-px w-3/5 bg-black-secondary/50"></span>
						</div>
					</div>
				</div>
			{/each}
		</div>
	</div>
</section>

<style>
	.book {
		perspective: 1400px;
		transform-style: preserve-3d;
	}

	.spine {
		transform: translate3d(0, 0, -13px);
	}

	.leaf {
		transform-origin: 0% 50%;
		transform-style: preserve-3d;
	}

	.face {
		backface-visibility: hidden;
		-webkit-backface-visibility: hidden;
		clip-path: inset(0 0.5% 0 0.5%);
	}

	.face--front {
		transform: rotateY(0deg) translateZ(0.5px);
	}

	.face--back {
		transform: rotateY(180deg) translateZ(1px);
	}
</style>
