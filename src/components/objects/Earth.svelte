<script lang="ts">
	import type * as THREE from 'three'
	import type { Snippet } from 'svelte'
	import { T, type Props } from '@threlte/core'
	import { useGltf, useMeshopt } from '@threlte/extras'
	import type { ThrelteGltf } from '@threlte/extras'
	import { SheetObject } from '@threlte/theatre'
	import { onMount } from 'svelte'
	import { scroll } from '@store/scroll'

	let {
		fallback,
		error,
		ref = $bindable(),
		...props
	}: Props<THREE.Group> & {
		ref?: THREE.Group
		fallback?: Snippet
		error?: Snippet<[{ error: Error }]>
	} = $props()

	const { load } = useGltf({ meshoptDecoder: useMeshopt() })
	let model: Promise<ThrelteGltf<any>> | null = $state(null)
	const handleChange = (v: unknown) => {
		if (!model && (v as { load?: boolean })?.load)
			setTimeout(() => (model ??= load('/models/earth.glb').promise), 0)
	}

	const planetTimeRot = 0.00001
	const initialRotX = 0.9
	const initialRotY = 0.9
	let time = $state(0)
	let scrollTop = $state(0)

	onMount(() => {
		let animationFrame: number
		const animate = (timestamp: number) => {
			time = timestamp
			scrollTop = scroll.get().scrollTop
			animationFrame = requestAnimationFrame(animate)
		}
		animationFrame = requestAnimationFrame(animate)
		return () => cancelAnimationFrame(animationFrame)
	})

	let rotX = $derived(initialRotX - scrollTop * 0.0004)
	let rotY = $derived(initialRotY + scrollTop * 0.001)
</script>

<SheetObject key="Earth" onchange={handleChange}>
	{#snippet children({ Declare, Sync })}
		<Declare props={{ load: false }} />
		<T.Group
			bind:ref
			dispose={false}
			position={[30.8, 14, -137.7]}
			rotation={[rotX, rotY, 0]}
			scale={[33.1, 33.1, 33.1]}
			{...props}
		>
			<Sync visible />
			{#if model}
				{#await model}
					{@render fallback?.()}
				{:then gltf}
					<T is={gltf.scene} rotation={[0, time * planetTimeRot, 0]} />
				{:catch err}
					{@render error?.({ error: err })}
				{/await}
			{/if}
		</T.Group>
	{/snippet}
</SheetObject>
