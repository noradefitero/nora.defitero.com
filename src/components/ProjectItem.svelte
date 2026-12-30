<script lang="ts">
	import { onMount } from 'svelte'
	import { gsap } from 'gsap'
	import { ScrollTrigger } from 'gsap/ScrollTrigger'
	import { CustomEase } from 'gsap/CustomEase'
	import Button from '@components/Button.svelte'

	interface ProjectImage {
		src: string
		alt: string
	}

	interface Props {
		title: string
		description: string
		images?: ProjectImage[]
		url?: string
	}

	let { title, description, images = [], url }: Props = $props()

	let groupElement: HTMLDivElement
	let backgroundElement: HTMLDivElement
	let titleElement: HTMLHeadingElement
	let descriptionElement: HTMLParagraphElement
	let imagesElement: HTMLUListElement

	// Animation values
	const BACKGROUND_EXPANSION = 40
	const HORIZONTAL_TRAVEL_PERCENT = 70
	const DESCRIPTION_OFFSET = 20
	let slowMiddleEase: ReturnType<typeof CustomEase.create>

	const pinSection = () => {
		gsap.fromTo(
			groupElement,
			{ yPercent: 0 },
			{
				yPercent: 30,
				ease: 'none',
				scrollTrigger: {
					trigger: groupElement,
					start: 'top top',
					end: 'bottom top',
					scrub: 1
				}
			}
		)
	}

	const animateTitle = () => {
		const TITLE_HORIZONTAL_TRAVEL_PERCENT = 80
		gsap.set(backgroundElement, { height: titleElement.offsetHeight })
		gsap.fromTo(
			titleElement,
			{ xPercent: TITLE_HORIZONTAL_TRAVEL_PERCENT },
			{
				xPercent: -TITLE_HORIZONTAL_TRAVEL_PERCENT,
				ease: slowMiddleEase!,
				scrollTrigger: {
					trigger: titleElement,
					start: 'top 150%',
					end: 'bottom -50%',
					scrub: 0.6
				}
			}
		)
	}

	const animateDescription = () => {
		gsap.set(descriptionElement, { opacity: 0, y: -DESCRIPTION_OFFSET })
		const expandedHeight =
			titleElement.offsetHeight + descriptionElement.offsetHeight + BACKGROUND_EXPANSION
		gsap
			.timeline({
				scrollTrigger: {
					trigger: titleElement,
					start: 'top 65%',
					end: 'top 45%',
					scrub: true
				}
			})
			.to(backgroundElement, { height: expandedHeight, ease: 'power1.out' }, 0)
			.to(descriptionElement, { opacity: 1, y: 0, ease: 'power1.out' }, 0)
	}

	const animateImages = () => {
		if (!imagesElement || images.length === 0) return
		gsap.fromTo(
			imagesElement,
			{ xPercent: -HORIZONTAL_TRAVEL_PERCENT },
			{
				xPercent: HORIZONTAL_TRAVEL_PERCENT,
				ease: slowMiddleEase!,
				scrollTrigger: {
					trigger: titleElement,
					start: 'top 120%',
					end: 'bottom -150%',
					scrub: 0.5
				}
			}
		)
	}

	onMount(() => {
		gsap.registerPlugin(ScrollTrigger, CustomEase)
		slowMiddleEase = CustomEase.create('slowMiddle', 'M0,0 C0.4,0.65 0.6,0.35 1,1')
		const ctx = gsap.context(() => {
			pinSection()
			animateTitle()
			animateDescription()
			animateImages()
		})

		ScrollTrigger.refresh()
		return () => ctx.revert()
	})
</script>

<div
	bind:this={groupElement}
	class="flex h-svh w-full flex-col items-center justify-center overflow-hidden"
>
	<div
		bind:this={backgroundElement}
		class="flex w-full flex-col items-center overflow-hidden bg-primary"
	>
		<h3
			bind:this={titleElement}
			class="font-display text-[110px] font-extralight whitespace-nowrap text-black"
		>
			{title}
		</h3>
		<div class="flex flex-col items-center justify-center" bind:this={descriptionElement}>
			<p class="mt-6 w-180 max-w-[90vw] text-xl text-black-secondary">
				{description}
			</p>
			{#if url}
				<Button href={url} variant="dark">Take a Closer Look</Button>
			{/if}
		</div>
	</div>
	{#if images.length > 0}
		<ul bind:this={imagesElement} class="mt-10 flex list-none gap-6">
			{#each images as image (image.src)}
				<li class="w-[80vw] max-w-[620px] shrink-0">
					<img
						src={image.src}
						alt={image.alt}
						loading="lazy"
						class="block h-auto w-full object-cover"
					/>
				</li>
			{/each}
		</ul>
	{/if}
</div>
