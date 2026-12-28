<script lang="ts">
	import type * as THREE from 'three'
	import type { Snippet } from 'svelte'
	import { T, type Props } from '@threlte/core'
	import { Float, useGltf, useMeshopt } from '@threlte/extras'
	import type { ThrelteGltf } from '@threlte/extras'
	import { SheetObject } from '@threlte/theatre'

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
			setTimeout(() => (model ??= load('/models/station.glb').promise), 0)
	}
</script>

<Float floatIntensity={4}>
	<SheetObject key="Station" onchange={handleChange}>
		{#snippet children({ Declare, Transform, Sync })}
			<Declare props={{ load: false }} />
			<Transform>
				<T.Group bind:ref dispose={false} {...props}>
					<Sync visible />
					{#if model}
						{#await model}
							{@render fallback?.()}
						{:then gltf}
							<T is={gltf.scene} />
						{:catch err}
							{@render error?.({ error: err })}
						{/await}
					{/if}
				</T.Group>
			</Transform>
		{/snippet}
	</SheetObject>
</Float>
