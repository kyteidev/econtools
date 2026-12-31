<script lang="ts">
	import { classifyElasticity, midpointElasticity } from '#lib/scripts/elasticity.svelte.ts';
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

	let elasticity = $derived.by(() => {
		const inputs = [initialPrice, finalPrice, initialQuantity, finalQuantity];
		const [p1, p2, q1, q2] = inputs.map(Number);
		return midpointElasticity(p1, p2, q1, q2, currentType);
	});
</script>

<div class="flex h-full w-lg items-center justify-center overflow-auto rounded-xl bg-base-200 p-4">
	{#if !currentMethod}
		<p class="text-2xl">select a method to continue</p>
	{:else if !currentType}
		<p class="text-2xl">select elasticity type to continue</p>
	{/if}

	{#if currentType}
		{#if currentMethod === 'midpoint'}
			{#if elasticity.ok}
				<div class="flex h-full w-full flex-col gap-4">
					<div>
						<h3 class="text-2xl">{elasticityLabels[currentType]}: {elasticity.value.toFixed(2)}</h3>
						<p class="opacity-50">{classifyElasticity(currentType, elasticity.value)}</p>
					</div>
					<Separator />
				</div>
			{:else}
				<div class="flex h-full w-full items-center justify-center">
					<p class="text-2xl text-error">error: {elasticity.reason}</p>
				</div>
			{/if}
		{/if}
	{/if}
</div>
