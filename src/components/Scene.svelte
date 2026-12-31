<script lang="ts">
	import { onMount } from 'svelte'
	import { Canvas, T } from '@threlte/core'
	import { Project, Sheet, Sequence, SheetObject } from '@threlte/theatre'
	import { Stars } from '@threlte/extras'
	import { ACESFilmicToneMapping, WebGLRenderer } from 'three'
	import stateJson from '@components/sequence.json'
	import { useStore } from '@nanostores/svelte-runes'
	import { scroll } from '@store/scroll'

	import Station from '@objects/Station.svelte'
	import Earth from '@objects/Earth.svelte'
	import Nebula from '@objects/Nebula.svelte'
	import Exoplanet from '@objects/Exoplanet.svelte'
	import Chipset from '@objects/Chipset.svelte'
	import Ship from '@objects/Ship.svelte'
	import Train from '@objects/Train.svelte'
	import Railway from '@objects/Railway.svelte'
	// import Landscape from '@objects/Landscape.svelte'

	const TIMELINE_VELOCITY = 0.001

	export interface FreezeSectionProp {
		id: string
		topOffset: number
		bottomOffset: number
	}

	interface Props {
		freezeSections?: FreezeSectionProp[]
	}

	const { freezeSections = [] }: Props = $props()

	interface FreezeSection {
		element: HTMLElement
		topOffset: number
		bottomOffset: number
	}

	const scrollState = useStore(scroll)

	let sections: FreezeSection[] = $state([])

	const initializeSections = () => {
		sections = freezeSections.flatMap((item) => {
			const element = document.getElementById(item.id)
			if (!element) return []
			return [
				{
					element,
					topOffset: item.topOffset,
					bottomOffset: item.bottomOffset
				}
			]
		})
	}

	onMount(() => {
		initializeSections()
		const handleResize = () => {
			sections = [...sections]
		}
		window.addEventListener('resize', handleResize)
		return () => {
			window.removeEventListener('resize', handleResize)
		}
	})

	let tlPosition = $derived.by(() => {
		const scrollTop = scrollState.current.scrollTop
		if (!sections.length) {
			return scrollTop * TIMELINE_VELOCITY
		}

		// Compute bounds live so layout changes and ScrollSmoother's
		// transform-based scrolling don't leave stale positions.
		// Positive offsets extend the frozen range (start earlier / end later);
		// negative offsets shrink it (start later / end earlier).
		const ranges = sections
			.map(({ element, topOffset, bottomOffset }) => {
				const rect = element.getBoundingClientRect()
				const top = Math.max(0, rect.top + scrollTop - topOffset)
				const bottom = rect.top + scrollTop + rect.height + bottomOffset
				return { top, end: Math.max(top, bottom) }
			})
			.sort((a, b) => a.top - b.top)

		let frozen = 0
		for (const { top, end } of ranges) {
			if (scrollTop <= top) break
			frozen += Math.min(scrollTop, end) - top
		}
		return (scrollTop - frozen) * TIMELINE_VELOCITY
	})

	const createRenderer = (canvas: HTMLCanvasElement) => {
		const renderer = new WebGLRenderer({
			canvas,
			powerPreference: 'high-performance',
			antialias: true,
			alpha: true
		})
		renderer.toneMappingExposure = 1.1
		renderer.setClearColor('#0a0a12', 1)
		return renderer
	}
</script>

{#if import.meta.env.MODE === 'development'}
	{#await import('@threlte/theatre') then { Studio }}
		<Studio />
	{/await}
{/if}
<Canvas toneMapping={ACESFilmicToneMapping} {createRenderer}>
	<Project config={{ state: stateJson }}>
		<Sheet>
			<SheetObject key="Camera">
				{#snippet children({ Transform })}
					<Transform>
						<T.PerspectiveCamera makeDefault fov={26} near={0.1} far={2000} />
					</Transform>
				{/snippet}
			</SheetObject>
			<T.DirectionalLight
				position={[176.3, 183.1, 126.1]}
				intensity={2.2}
				color="#fff5e6"
				castShadow={false}
				target.position={[47.3, 20.6, -220.4]}
			/>
			<T.AmbientLight intensity={0.61} color="#7883a0" />
			<Nebula />
			<Stars />
			<Earth />
			<Station />
			<Chipset />
			<Exoplanet />
			<Railway />
			<Train />
			<Ship />
			<!-- <Landscape /> -->
			<Sequence position={tlPosition} />
		</Sheet>
	</Project>
</Canvas>
