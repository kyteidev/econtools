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

	const methods = ['midpoint', 'simple percentage', 'from % change', 'point elasticity'];
	let currentMethod = $state('');

	// values
	let initialPrice = $state('');
	let initialQuantity = $state('');
	let finalPrice = $state('');
	let finalQuantity = $state('');

	let initialChangeX = $state('');
	let initialChangeQ = $state('');

	let slope = $state('');
	let intercept = $state('');

	// options
	let showSteps = $state(true);
	let showRevenue = $state(true);
	let showMagnitude = $state(false);
</script>

<div
	class="flex w-full max-w-7xl flex-col items-center gap-6 px-4 py-24 lg:flex-row lg:items-start lg:justify-center lg:gap-8 xl:gap-32"
>
	<ElasticityInput
		{elasticityTypes}
		bind:currentType
		{methods}
		bind:currentMethod
		bind:initialPrice
		bind:initialQuantity
		bind:finalPrice
		bind:finalQuantity
		bind:initialChangeX
		bind:initialChangeQ
		bind:slope
		bind:intercept
		bind:showSteps
		bind:showRevenue
		bind:showMagnitude
	/>
	<ElasticityOutput
		{currentMethod}
		{currentType}
		{elasticityLabels}
		{initialPrice}
		{initialQuantity}
		{finalPrice}
		{finalQuantity}
		{initialChangeX}
		{initialChangeQ}
		{slope}
		{showSteps}
		{showRevenue}
		{showMagnitude}
	/>
</div>
