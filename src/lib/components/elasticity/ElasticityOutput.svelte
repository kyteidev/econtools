<script lang="ts">
	import {
		classifyElasticity,
		midpointValueChange,
		percentageValueChange,
		elasticity
	} from '#lib/scripts/elasticity.svelte.ts';
	import { renderLatex, toPercent, toPercentLatex } from '#lib/scripts/helper.svelte.ts';
	import { slide } from 'svelte/transition';
	import Separator from '../ui/Separator.svelte';
	import 'katex/dist/katex.min.css';

	type Props = {
		currentMethod: string;
		currentType: string;
		elasticityLabels: Record<string, string>;
		initialPrice: string;
		initialQuantity: string;
		finalPrice: string;
		finalQuantity: string;
		showSteps: boolean;
		showRevenue: boolean;
		showMagnitude: boolean;
	};

	type ElasticityResult = { ok: true; value: number } | { ok: false; reason: string };

	let {
		currentMethod,
		currentType,
		elasticityLabels,
		initialPrice,
		initialQuantity,
		finalPrice,
		finalQuantity,
		showSteps,
		showRevenue,
		showMagnitude
	}: Props = $props();

	const useMagnitude = $derived(
		showMagnitude && (currentType === 'demand' || currentType === 'supply')
	);

	const inputs = $derived([initialPrice, finalPrice, initialQuantity, finalQuantity]);
	const [p1, p2, q1, q2] = $derived(inputs.map(Number));
	const result: ElasticityResult = $derived.by(() => {
		if (inputs.some((value: string) => value === '')) {
			return { ok: false, reason: 'enter values to calculate' };
		}
		if (currentType === 'demand' && ((p1 > p2 && q1 > q2) || (p1 < p2 && q1 < q2))) {
			return { ok: false, reason: "inputs don't follow law of demand" };
		}
		if (currentType === 'supply' && ((p1 > p2 && q1 < q2) || (p1 < p2 && q1 > q2))) {
			return { ok: false, reason: "inputs don't follow law of supply" };
		}
		return elasticity(p1, p2, q1, q2, currentType, currentMethod);
	});

	const initialRevenue = $derived((Number(initialPrice) * Number(initialQuantity)).toFixed(2));
	const finalRevenue = $derived((Number(finalPrice) * Number(finalQuantity)).toFixed(2));
	const revenueChange = $derived(
		p1 * q1 === 0 ? 'undefined' : toPercent((p2 * q2 - p1 * q1) / (p1 * q1))
	);

	const valueChange = $derived(
		currentMethod === 'midpoint' ? midpointValueChange : percentageValueChange
	);
	const dp = $derived(valueChange(p1, p2));
	const dq = $derived(valueChange(q1, q2));

	const priceChange = $derived(toPercent(dp));
	const quantityChange = $derived(toPercent(dq));

	const xSymbol = $derived(
		currentType === 'income' ? 'Y' : currentType === 'cross-price' ? 'P_B' : 'P'
	);

	let steps = $derived.by(() => {
		if (!result.ok) {
			return [];
		}

		const x = xSymbol;
		const label = elasticityLabels[currentType];
		const value = result.value === Infinity ? String.raw`\infty` : result.value.toFixed(2);
		const magnitude = useMagnitude
			? String.raw`,\quad |\text{${label}}| = ${value.replace('-', '')}`
			: '';

		const xBase =
			currentMethod === 'midpoint' ? `(${initialPrice} + ${finalPrice}) / 2` : initialPrice;
		const qBase =
			currentMethod === 'midpoint'
				? `(${initialQuantity} + ${finalQuantity}) / 2`
				: initialQuantity;

		return [
			String.raw`\%\Delta ${x} = \frac{${finalPrice} - ${initialPrice}}{${xBase}} = ${toPercentLatex(dp)}`,
			String.raw`\%\Delta Q = \frac{${finalQuantity} - ${initialQuantity}}{${qBase}} = ${toPercentLatex(dq)}`,
			String.raw`\text{${label}} = \frac{\%\Delta Q}{\%\Delta ${x}} = \frac{${toPercentLatex(dq)}}{${toPercentLatex(dp)}} = ${value}${magnitude}`
		];
	});
</script>

<div class="flex min-h-96 w-full max-w-lg min-w-0 rounded-xl bg-base-200 p-4 lg:flex-1">
	{#if !currentMethod}
		<div class="flex w-full items-center justify-center">
			<p class="text-2xl">select a method to continue</p>
		</div>
	{:else if !currentType}
		<div class="flex w-full items-center justify-center">
			<p class="text-2xl">select elasticity type to continue</p>
		</div>
	{:else if [p1, p2, q1, q2].some(Number.isNaN)}
		<div class="flex w-full items-center justify-center">
			<p class="text-2xl text-error">error: invalid number</p>
		</div>
	{:else}
		{#if currentMethod === 'midpoint' || currentMethod === 'simple percentage'}
			{#if result.ok}
				<div class="flex w-full min-w-0 flex-col text-2xl">
					<div>
						<h3>
							{useMagnitude ? `|${elasticityLabels[currentType]}|` : elasticityLabels[currentType]}:
							{(useMagnitude ? Math.abs(result.value) : result.value).toFixed(2)}
						</h3>
						<p class="text-base opacity-50">{classifyElasticity(currentType, result.value)}</p>
					</div>
					{#if showRevenue && currentType === 'demand'}
						<div class="mt-4 flex shrink-0 flex-col" transition:slide={{ duration: 200 }}>
							<Separator label="revenue" />
							<div class="mt-4">
								<h3>initial revenue: {initialRevenue}</h3>
								<h3>final revenue: {finalRevenue}</h3>
								<h3>%∆R: {revenueChange}</h3>
							</div>
						</div>
					{/if}
					<div class="mt-4">
						<Separator label="% change" />
					</div>
					<div class="mt-4">
						<h3>%∆{xSymbol.replace('_', '')}: {priceChange}</h3>
						<h3>%∆Q: {quantityChange}</h3>
					</div>
					{#if showSteps}
						<div class="mt-4 flex shrink-0 flex-col" transition:slide={{ duration: 200 }}>
							<Separator label="steps" />
							{#each steps as step (step)}
								<div
									class="shrink-0 overflow-x-auto overflow-y-hidden text-lg"
									{@attach renderLatex(step)}
								></div>
							{/each}
						</div>
					{/if}
				</div>
			{:else}
				<div class="flex w-full items-center justify-center">
					<p class="text-2xl text-error">error: {result.reason}</p>
				</div>
			{/if}
		{/if}
	{/if}
</div>
