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
		id: string,
		offset: number
	}

	interface Props {
		freezeSections?: FreezeSectionProp[]
	}

	const { freezeSections = [] }: Props = $props()

	interface FreezeSection {
		element: HTMLElement
		offset: number
		top: number
		bottom: number
	}

	const scrollState = useStore(scroll)

	let sections: FreezeSection[] = $state([])

	const initializeSections = () => {
		sections = freezeSections.flatMap((item) => {
			const element = document.getElementById(item.id)
			if (!element) return []
			const rect = element.getBoundingClientRect()
			const top = rect.top + window.scrollY
			return [{
				element,
				offset: item.offset,
				top,
				bottom: top + rect.height - item.offset
			}]
		})
		sections.sort((a, b) => a.top - b.top)
	}

	const updateSectionBounds = () => {
		sections = sections.map((section) => {
			const rect = section.element.getBoundingClientRect()
			const top = rect.top + window.scrollY
			return {
				...section,
				top,
				bottom: top + rect.height - section.offset
			}
		})
	}

	onMount(() => {
		initializeSections()
		window.addEventListener('resize', updateSectionBounds)
		return () => {
			window.removeEventListener('resize', updateSectionBounds)
		}
	})

	let tlPosition = $derived.by(() => {
		const scrollTop = scrollState.current.scrollTop
		if (!sections.length) {
			return scrollTop * TIMELINE_VELOCITY
		}
		let frozen = 0
		for (const { top, bottom } of sections) {
			const end = Math.max(top, bottom)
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
