<script lang="ts">
	import {
		classifyElasticity,
		valueChange,
		midpointElasticity
	} from '#lib/scripts/elasticity.svelte.ts';
	import Separator from '../ui/Separator.svelte';

	type Props = {
		currentMethod: string;
		currentType: string;
		elasticityLabels: Record<string, string>;
		initialPrice: string;
		initialQuantity: string;
		finalPrice: string;
		finalQuantity: string;
	};

	let {
		currentMethod,
		currentType,
		elasticityLabels,
		initialPrice,
		initialQuantity,
		finalPrice,
		finalQuantity
	}: Props = $props();

	const toPercent = (value: number) => {
		return `${(value * 100).toFixed(2)}%`;
	};

	const inputs = $derived([initialPrice, finalPrice, initialQuantity, finalQuantity]);
	const [p1, p2, q1, q2] = $derived(inputs.map(Number));
	const elasticity = $derived(midpointElasticity(p1, p2, q1, q2, currentType));

	const initialRevenue = $derived((Number(initialPrice) * Number(initialQuantity)).toFixed(2));
	const finalRevenue = $derived((Number(finalPrice) * Number(finalQuantity)).toFixed(2));
	const revenueChange = $derived(
		toPercent((Number(finalRevenue) - Number(initialRevenue)) / Number(initialRevenue))
	);

	const priceChange = $derived(toPercent(valueChange(p1, p2)));
	const quantityChange = $derived(toPercent(valueChange(q1, q2)));
</script>

<div class="flex h-full w-lg items-center justify-center overflow-auto rounded-xl bg-base-200 p-4">
	{#if !currentMethod}
		<p class="text-2xl">select a method to continue</p>
	{:else if !currentType}
		<p class="text-2xl">select elasticity type to continue</p>
	{:else if [p1, p2, q1, q2].some(Number.isNaN)}
		<p class="text-2xl text-error">error: invalid number</p>
	{:else}
		{#if currentMethod === 'midpoint'}
			{#if elasticity.ok}
				<div class="flex h-full w-full flex-col gap-4 text-2xl">
					<div>
						<h3>{elasticityLabels[currentType]}: {elasticity.value.toFixed(2)}</h3>
						<p class="text-base opacity-50">{classifyElasticity(currentType, elasticity.value)}</p>
					</div>
					<Separator label="revenue" />
					<div>
						<h3>initial revenue: {initialRevenue}</h3>
						<h3>final revenue: {finalRevenue}</h3>
						<h3>%∆R: {revenueChange}</h3>
					</div>
					<Separator label="% change" />
					<div>
						<h3>%∆P: {priceChange}</h3>
						<h3>%∆Q: {quantityChange}</h3>
					</div>
				</div>
			{:else}
				<div class="flex h-full w-full items-center justify-center">
					<p class="text-2xl text-error">error: {elasticity.reason}</p>
				</div>
			{/if}
		{/if}
	{/if}
</div>
