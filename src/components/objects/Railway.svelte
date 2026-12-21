<script lang="ts">
	import { T } from '@threlte/core'
	import { useGltf, useMeshopt } from '@threlte/extras'
	import { SheetObject } from '@threlte/theatre'
	import { Box3, Vector3 } from 'three'

	const meshoptDecoder = useMeshopt()
	const model = useGltf('/models/railway.glb', {
		meshoptDecoder
	})

	const COUNT = 20

	// Los tramos se clonan cuando el glTF ya está cargado y se montan como
	// componentes. Las rieles del modelo corren en su eje X, así que el grupo
	// gira 90° para que la vía quede a lo largo de Z (el eje del tren).
	const railways = $derived.by(() => {
		const gltf = $model
		if (!gltf) return []
		const size = new Box3().setFromObject(gltf.scene).getSize(new Vector3())
		return Array.from({ length: COUNT }, (_, i) => {
			const segment = gltf.scene.clone(true)
			segment.position.x += i * size.x
			return segment
		})
	})
</script>

{#if $model}
	<SheetObject key="Railway">
		{#snippet children({ Transform })}
			<Transform>
				<T.Group rotation.y={90}>
					{#each railways as railway (railway.uuid)}
						<T is={railway} />
					{/each}
				</T.Group>
			</Transform>
		{/snippet}
	</SheetObject>
{/if}
