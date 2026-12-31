<script lang="ts">
	import ElasticityInput from './ElasticityInput.svelte';
	import ElasticityOutput from './ElasticityOutput.svelte';

	const methods = ['midpoint']; // TODO: add more methods
	let currentMethod = $state('');
</script>

<div class="my-24 flex gap-32 bg-base-300" style="height: calc(100% - var(--spacing) * 48);">
	<ElasticityInput {methods} bind:currentMethod />
	<ElasticityOutput {currentMethod} />
</div>
