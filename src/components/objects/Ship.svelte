<script lang="ts">
	import { T } from '@threlte/core'
	import { Float, useGltf, useMeshopt } from '@threlte/extras'
	import { SheetObject } from '@threlte/theatre'

	const meshoptDecoder = useMeshopt()
	const model = useGltf('/models/ship.glb', {
		meshoptDecoder
	})
</script>

{#if $model}
<Float floatIntensity={4}>
	<SheetObject key="Ship">
		{#snippet children({ Transform })}
		<Transform>
			<T
				is={$model.scene}
			/>
		</Transform>
		{/snippet}
	</SheetObject>
</Float>
{/if}
