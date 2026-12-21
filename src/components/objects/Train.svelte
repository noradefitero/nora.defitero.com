<script lang="ts">
	import { T } from '@threlte/core'
	import { useGltf, useMeshopt } from '@threlte/extras'
	import { SheetObject } from '@threlte/theatre'

	const meshoptDecoder = useMeshopt()
	const model = useGltf('/models/train.glb', {
		meshoptDecoder
	})
</script>

{#if $model}
	<SheetObject key="Train">
		{#snippet children({ Transform })}
			<Transform>
				<T.Group>
					<T.Mesh is={$model.scene} />
				</T.Group>
			</Transform>
		{/snippet}
	</SheetObject>
{/if}
