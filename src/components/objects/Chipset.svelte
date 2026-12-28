<script lang="ts">
	import type * as THREE from 'three'
	import type { Snippet } from 'svelte'
	import { T, type Props } from '@threlte/core'
	import { useGltf, useMeshopt } from '@threlte/extras'
	import type { ThrelteGltf } from '@threlte/extras'
	import { SheetObject } from '@threlte/theatre'

	let {
		fallback,
		error,
		ref = $bindable(),
		...props
	}: Props<THREE.Group> & { ref?: THREE.Group; fallback?: Snippet; error?: Snippet<[{ error: Error }]> } =
		$props()

	const { load } = useGltf({ meshoptDecoder: useMeshopt() })
	let model: Promise<ThrelteGltf<any>> | null = $state(null)
	const handleChange = (v: unknown) => {
		if (!model && (v as { load?: boolean })?.load)
			setTimeout(() => (model ??= load('/models/chipset.glb').promise), 0)
	}

	let chipset: THREE.Object3D | undefined = $state()
	let targetX = $state(0)
	let targetY = $state(0)

	const handleMouseMove = (event: MouseEvent) => {
		targetX = (event.clientX / window.innerWidth - 0.5) * 2
		targetY = (event.clientY / window.innerHeight - 0.5) * 2
	}

	$effect(() => {
		if (!chipset) return
		chipset.rotation.x = targetY * 0.4
		chipset.rotation.z = -targetX * 0.45
	})
</script>

<svelte:window onmousemove={handleMouseMove} />

<SheetObject key="Chipset" onchange={handleChange}>
	{#snippet children({ Declare, Transform, Sync })}
		<Declare props={{ load: false }} />
		<Transform>
			<T.Group bind:ref dispose={false} {...props}>
				<Sync visible />
				{#if model}
					{#await model}
						{@render fallback?.()}
					{:then gltf}
						<T is={gltf.scene} bind:ref={chipset} />
					{:catch err}
						{@render error?.({ error: err })}
					{/await}
				{/if}
			</T.Group>
		</Transform>
	{/snippet}
</SheetObject>
