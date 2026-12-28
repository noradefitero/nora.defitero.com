<script lang="ts">
	import type * as THREE from 'three'
	import type { Snippet } from 'svelte'
	import { T, type Props } from '@threlte/core'
	import { useGltf, useMeshopt } from '@threlte/extras'
	import type { ThrelteGltf } from '@threlte/extras'
	import { SheetObject } from '@threlte/theatre'
	import { onMount } from 'svelte'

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
			setTimeout(() => (model ??= load('/models/exoplanet.glb').promise), 0)
	}

	const planetTimeRot = 0.00003
	let time = $state(0)

	onMount(() => {
		let animationFrame: number
		const animate = (timestamp: number) => {
			time = timestamp
			animationFrame = requestAnimationFrame(animate)
		}
		animationFrame = requestAnimationFrame(animate)
		return () => cancelAnimationFrame(animationFrame)
	})
</script>

<SheetObject key="Exoplanet" onchange={handleChange}>
	{#snippet children({ Declare, Sync })}
		<Declare props={{ load: false }} />
		<T.Group
			bind:ref
			dispose={false}
			position={[-143.3, 0, -188.9]}
			rotation={[-0, -0.32, -0.6]}
			scale={[25, 25, 25]}
			{...props}
		>
			<Sync visible />
			{#if model}
				{#await model}
					{@render fallback?.()}
				{:then gltf}
					<T is={gltf.scene} rotation={[0, time * planetTimeRot, 0]} position={[0, 0, 0]} />
				{:catch err}
					{@render error?.({ error: err })}
				{/await}
			{/if}
		</T.Group>
	{/snippet}
</SheetObject>
