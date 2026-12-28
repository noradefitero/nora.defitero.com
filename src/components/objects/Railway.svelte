<script lang="ts">
	import type * as THREE from 'three'
	import type { Snippet } from 'svelte'
	import { T, type Props } from '@threlte/core'
	import { useGltf, useMeshopt } from '@threlte/extras'
	import type { ThrelteGltf } from '@threlte/extras'
	import { SheetObject } from '@threlte/theatre'
	import { Box3, Vector3 } from 'three'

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
			setTimeout(() => (model ??= load('/models/railway.glb').promise), 0)
	}

	const COUNT = 20
	const railways = (gltf: ThrelteGltf<any>) => {
		const size = new Box3().setFromObject(gltf.scene).getSize(new Vector3())
		return Array.from({ length: COUNT }, (_, i) => {
			const segment = gltf.scene.clone(true)
			segment.position.x += i * size.x
			return segment
		})
	}
</script>

<SheetObject key="Railway" onchange={handleChange}>
	{#snippet children({ Declare, Transform, Sync })}
		<Declare props={{ load: false }} />
		<Transform>
			<T.Group bind:ref dispose={false} {...props}>
				<Sync visible />
				{#if model}
					{#await model}
						{@render fallback?.()}
					{:then gltf}
						<T.Group rotation.y={90}>
							{#each railways(gltf) as railway (railway.uuid)}
								<T is={railway} />
							{/each}
						</T.Group>
					{:catch err}
						{@render error?.({ error: err })}
					{/await}
				{/if}
			</T.Group>
		</Transform>
	{/snippet}
</SheetObject>
