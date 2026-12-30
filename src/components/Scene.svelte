<script lang="ts">
	import { onMount } from 'svelte'
	import { Canvas } from '@threlte/core'
	import { Project, Sheet, Sequence } from '@threlte/theatre'
	import stateJson from '@components/sequence.json'
	import { useStore } from '@nanostores/svelte-runes'
	import { scroll } from '@store/scroll'
	import SceneContent from '@components/SceneContent.svelte'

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
</script>

{#if import.meta.env.MODE === 'development'}
	{#await import('@threlte/theatre') then { Studio }}
		<Studio />
	{/await}
{/if}
<Canvas>
	<Project config={{ state: stateJson }}>
		<Sheet>
			<SceneContent />
			<Sequence position={tlPosition} />
		</Sheet>
	</Project>
</Canvas>
