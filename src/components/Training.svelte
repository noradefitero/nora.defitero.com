<script lang="ts">
	import { onMount } from 'svelte'
	import { gsap } from 'gsap'
	import { ScrollTrigger } from 'gsap/ScrollTrigger'

	interface Study {
		title: string
		organization: string
		year: string
		description: string
	}

	const LEAF_COUNT = 8
	const LEAF_INDICES = Array.from({ length: LEAF_COUNT }, (_, index) => index)

	// Una entrada por cara, de la primera a la última. Sustituye cualquier `null`
	// por { title, organization, year, description } para añadir un estudio cursado.
	const STUDIES: (Study | null)[] = Array.from({ length: LEAF_COUNT * 2 }, () => null)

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
	class={`relative w-full font-text text-primary ${reducedMotion ? 'min-h-svh' : 'h-[900svh]'}`}
>
	<div
		bind:this={stageElement}
		class="relative flex h-svh w-full items-center justify-center overflow-hidden"
	>
		<div
			class="pointer-events-none absolute inset-x-0 top-10 flex flex-col items-center gap-2 px-6 text-center md:top-16"
		>
			<h2 class="text-7xl text-primary max-md:text-5xl">Training</h2>
		</div>

		<div
			bind:this={bookElement}
			class="book relative h-[min(54svh,30rem)] min-h-[240px] w-[min(38svh,21rem)] min-w-[150px] rounded-r-[6%] bg-black-secondary shadow-2xl shadow-black/60"
		>
			<div class="spine absolute inset-y-0 left-0 w-3 rounded-l-[6%] bg-black"></div>

			{#each LEAF_INDICES as index (index)}
				{@const frontStudy = STUDIES[index * 2]}
				{@const backStudy = STUDIES[index * 2 + 1]}
				<div
					data-leaf
					class="leaf absolute top-[3%] left-[2%] h-[94%] w-[94%]"
					style:z-index={(LEAF_COUNT + 1 - index) * 2}
				>
					<div
						class="face face--front absolute inset-0 flex flex-col rounded-r-[6%] border-l border-black-secondary/20 bg-primary p-6 text-black"
					>
						{#if frontStudy}
							<div class="flex h-full flex-col justify-center gap-2">
								<h3 class="font-display text-2xl leading-tight">{frontStudy.title}</h3>
								<p
									class="font-text text-[0.65rem] font-semibold tracking-[0.18em] text-black-secondary uppercase"
								>
									{frontStudy.organization}
								</p>
								<p class="font-text text-xs text-black-secondary">{frontStudy.year}</p>
								<p class="font-text text-sm leading-relaxed text-black-secondary">
									{frontStudy.description}
								</p>
							</div>
						{:else}
							<div class="flex h-full flex-col justify-center gap-4 opacity-20" aria-hidden="true">
								<span class="h-px w-full bg-black-secondary"></span>
								<span class="h-px w-4/5 bg-black-secondary"></span>
								<span class="h-px w-3/5 bg-black-secondary"></span>
							</div>
						{/if}
						<span
							class="absolute right-5 bottom-4 font-display text-xs text-black-secondary/60"
							aria-hidden="true">{index * 2 + 1}</span
						>
					</div>

					<div
						class="face face--back absolute inset-0 flex flex-col items-end rounded-l-[6%] border-r border-black-secondary/20 bg-primary p-6 text-right text-black"
					>
						{#if backStudy}
							<div class="flex h-full w-full flex-col items-end justify-center gap-2">
								<h3 class="font-display text-2xl leading-tight">{backStudy.title}</h3>
								<p
									class="font-text text-[0.65rem] font-semibold tracking-[0.18em] text-black-secondary uppercase"
								>
									{backStudy.organization}
								</p>
								<p class="font-text text-xs text-black-secondary">{backStudy.year}</p>
								<p class="font-text text-sm leading-relaxed text-black-secondary">
									{backStudy.description}
								</p>
							</div>
						{:else}
							<div
								class="flex h-full w-full flex-col items-end justify-center gap-4 opacity-20"
								aria-hidden="true"
							>
								<span class="h-px w-full bg-black-secondary"></span>
								<span class="h-px w-4/5 bg-black-secondary"></span>
								<span class="h-px w-3/5 bg-black-secondary"></span>
							</div>
						{/if}
						<span
							class="absolute bottom-4 left-5 font-display text-xs text-black-secondary/60"
							aria-hidden="true">{index * 2 + 2}</span
						>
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
