<script lang="ts">
	import { T } from '@threlte/core'
	import { Float, useGltf, useMeshopt } from '@threlte/extras'
	import { SheetObject } from '@threlte/theatre'

	const meshoptDecoder = useMeshopt()
	const model = useGltf('/models/landscape.glb', {
		meshoptDecoder
	})
</script>

{#if $model}
	<SheetObject key="Landscape">
		{#snippet children({ Transform })}
			<Transform>
				<T is={$model.scene} />
			</Transform>
		{/snippet}
	</SheetObject>
{/if}
