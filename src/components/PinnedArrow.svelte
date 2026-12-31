<script lang="ts">
	import { onMount } from 'svelte'
	import { gsap } from 'gsap'
	import { ScrollTrigger } from 'gsap/ScrollTrigger'
	import { scroll } from '@store/scroll'

	interface Props {
		to: string
		tm_trigger: string
	}

	const { to, tm_trigger }: Props = $props()

	let arrowElement: HTMLButtonElement
	let toElement: HTMLElement | null = null
	let triggerElement: HTMLElement | null = null

	const handleClick = () => {
		const { smoother, scrollTop } = scroll.get()
		if (smoother && toElement && triggerElement) {
			if (scrollTop <= triggerElement.offsetHeight) {
				gsap.to(smoother, {
					scrollTop: toElement.offsetTop,
					duration: 2,
					ease: 'power2.inOut'
				})
			} else {
				gsap.to(smoother, {
					scrollTop: 0,
					duration: 2,
					ease: 'power2.inOut'
				})
			}
		}
	}

	onMount(() => {
		gsap.registerPlugin(ScrollTrigger)

		toElement = document.querySelector<HTMLElement>(to)
		triggerElement = document.querySelector<HTMLElement>(tm_trigger)
		if (!toElement || !triggerElement) return

		const ctx = gsap.context(() => {
			gsap
				.timeline({
					scrollTrigger: {
						trigger: triggerElement,
						start: 'top top',
						end: '+=100%',
						scrub: 1
					}
				})
				.to(arrowElement, {
					keyframes: [
						{
							y: '0svh',
							duration: 2,
							ease: 'power2.out'
						},
						{
							y: '-20svh',
							duration: 4,
							ease: 'power2.inOut'
						}
					]
				})
				.to(arrowElement, {
					rotation: 180,
					duration: 2.5,
					ease: 'power2.inOut'
				})
		})
		return () => ctx.revert()
	})
</script>

<button
	bind:this={arrowElement}
	onclick={handleClick}
	aria-label="Ir a la siguiente sección"
	class="fixed top-1/3 right-2 z-49 cursor-pointer md:right-auto md:left-12"
	style="translate: 0 -33.3333%;"
>
	<svg width="15" height="223" viewBox="0 0 15 223" fill="none" xmlns="http://www.w3.org/2000/svg">
		<path
			d="M6.62361 222.708C7.0123 223.101 7.64545 223.104 8.03781 222.715L14.4316 216.381C14.8239 215.992 14.8269 215.359 14.4382 214.967C14.0495 214.574 13.4164 214.571 13.024 214.96L7.34067 220.59L1.71043 214.907C1.32175 214.515 0.68859 214.512 0.296236 214.9C-0.0961172 215.289 -0.0990898 215.922 0.289597 216.314L6.62361 222.708ZM8.37628 0.00463867L7.37629 -5.61122e-05L6.33404 222L7.33403 222.004L8.33402 222.009L9.37627 0.00933346L8.37628 0.00463867Z"
			fill="white"
		/>
	</svg>
</button>
