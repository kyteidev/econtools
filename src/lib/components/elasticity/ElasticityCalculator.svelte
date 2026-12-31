<script lang="ts">
	import ElasticityInput from './ElasticityInput.svelte';
	import ElasticityOutput from './ElasticityOutput.svelte';

	const elasticityTypes = ['demand', 'supply', 'income', 'cross-price'];
	const elasticityLabels: Record<string, string> = {
		demand: 'PED',
		supply: 'PES',
		income: 'YED',
		'cross-price': 'XED'
	};
	let currentType = $state('');

	const methods = ['midpoint']; // TODO: add more methods
	let currentMethod = $state('');

	// values
	let initialPrice = $state('');
	let initialQuantity = $state('');
	let finalPrice = $state('');
	let finalQuantity = $state('');

	// options
	let showSteps = $state(true);
</script>

<div class="my-24 flex gap-32 bg-base-300" style="height: calc(100% - var(--spacing) * 48);">
	<ElasticityInput
		{elasticityTypes}
		bind:currentType
		{methods}
		bind:currentMethod
		bind:initialPrice
		bind:initialQuantity
		bind:finalPrice
		bind:finalQuantity
		bind:showSteps
	/>
	<ElasticityOutput
		{currentMethod}
		{currentType}
		{elasticityLabels}
		{initialPrice}
		{initialQuantity}
		{finalPrice}
		{finalQuantity}
	/>
</div>
