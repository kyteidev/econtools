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
		initialChangeX: string;
		initialChangeQ: string;
		slope: string;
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
		initialChangeX,
		initialChangeQ,
		slope,
		showSteps,
		showRevenue,
		showMagnitude
	}: Props = $props();

	const useMagnitude = $derived(
		showMagnitude && (currentType === 'demand' || currentType === 'supply')
	);

	const isPercentMethod = $derived(currentMethod === 'from % change');
	const isPointMethod = $derived(currentMethod === 'point elasticity');
	const inputs = $derived(
		isPointMethod
			? [initialPrice, initialQuantity, slope]
			: isPercentMethod
				? [initialChangeX, initialChangeQ]
				: [initialPrice, finalPrice, initialQuantity, finalQuantity]
	);
	const [p1, p2, q1, q2] = $derived(
		[initialPrice, finalPrice, initialQuantity, finalQuantity].map(Number)
	);

	const valueChange = $derived(
		currentMethod === 'midpoint' ? midpointValueChange : percentageValueChange
	);
	const dp = $derived(isPercentMethod ? Number(initialChangeX) / 100 : valueChange(p1, p2));
	const dq = $derived(isPercentMethod ? Number(initialChangeQ) / 100 : valueChange(q1, q2));

	const result: ElasticityResult = $derived.by(() => {
		if (inputs.some((value: string) => value === '')) {
			return { ok: false, reason: 'enter values to calculate' };
		}

		if (inputs.some((value: string) => !Number.isFinite(Number(value)))) {
			return { ok: false, reason: 'invalid number' };
		}

		const changeDirection = isPointMethod
			? Number(slope)
			: isPercentMethod
				? dp * dq
				: (p2 - p1) * (q2 - q1);
		if (currentType === 'demand' && changeDirection > 0) {
			return { ok: false, reason: "inputs don't follow law of demand" };
		}
		if (currentType === 'supply' && changeDirection < 0) {
			return { ok: false, reason: "inputs don't follow law of supply" };
		}

		if (isPointMethod) {
			if (q1 === 0) return { ok: false, reason: 'quantity is zero' };
			return { ok: true, value: (Number(slope) * p1) / q1 || 0 };
		}

		if (!isPercentMethod) {
			return elasticity(p1, p2, q1, q2, currentType, currentMethod);
		} else if (dp === 0) {
			if ((currentType === 'demand' || currentType === 'supply') && dq !== 0) {
				return { ok: true, value: Infinity };
			} else {
				return { ok: false, reason: 'division by zero' };
			}
		} else {
			return { ok: true, value: dq / dp || 0 };
		}
	});

	const initialRevenue = $derived((Number(initialPrice) * Number(initialQuantity)).toFixed(2));
	const finalRevenue = $derived((Number(finalPrice) * Number(finalQuantity)).toFixed(2));
	const revenueChange = $derived(
		p1 * q1 === 0 ? 'undefined' : toPercent((p2 * q2 - p1 * q1) / (p1 * q1))
	);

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

		if (isPointMethod) {
			return [
				String.raw`\text{${label}} = \frac{dQ}{d${x}} \times \frac{${x}}{Q} = ${slope} \times \frac{${initialPrice}}{${initialQuantity}} = ${value}${magnitude}`
			];
		}

		if (isPercentMethod) {
			return [
				String.raw`\text{${label}} = \frac{\%\Delta Q}{\%\Delta ${x}} = \frac{${toPercentLatex(dq)}}{${toPercentLatex(dp)}} = ${value}${magnitude}`
			];
		}

		return [
			String.raw`\%\Delta ${x} = \frac{${finalPrice} - ${initialPrice}}{${xBase}} = ${toPercentLatex(dp)}`,
			String.raw`\%\Delta Q = \frac{${finalQuantity} - ${initialQuantity}}{${qBase}} = ${toPercentLatex(dq)}`,
			String.raw`\text{${label}} = \frac{\%\Delta Q}{\%\Delta ${x}} = \frac{${toPercentLatex(dq)}}{${toPercentLatex(dp)}} = ${value}${magnitude}`
		];
	});
</script>

<div class="flex min-h-96 w-full max-w-xl min-w-0 rounded-xl bg-base-200 p-4 lg:flex-1">
	{#if !currentType}
		<div class="flex w-full items-center justify-center">
			<p class="text-2xl">select elasticity type to continue</p>
		</div>
	{:else if !currentMethod}
		<div class="flex w-full items-center justify-center">
			<p class="text-2xl">select a method to continue</p>
		</div>
	{:else}
		{#if result.ok}
			<div class="flex w-full min-w-0 flex-col text-2xl">
				<div>
					<h3>
						{useMagnitude ? `|${elasticityLabels[currentType]}|` : elasticityLabels[currentType]}:
						{result.value === Infinity
							? '∞'
							: (useMagnitude ? Math.abs(result.value) : result.value).toFixed(2)}
					</h3>
					<p class="text-base opacity-50">{classifyElasticity(currentType, result.value)}</p>
				</div>
				{#if showRevenue && currentType === 'demand' && (currentMethod === 'midpoint' || currentMethod === 'simple percentage')}
					<div class="mt-4 flex shrink-0 flex-col" transition:slide={{ duration: 200 }}>
						<Separator label="revenue" />
						<div class="mt-4">
							<h3>initial revenue: {initialRevenue}</h3>
							<h3>final revenue: {finalRevenue}</h3>
							<h3>%∆R: {revenueChange}</h3>
						</div>
					</div>
				{/if}
				{#if currentMethod === 'midpoint' || currentMethod === 'simple percentage'}
					<div class="mt-4">
						<Separator label="% change" />
					</div>
					<div class="mt-4">
						<h3>%∆{xSymbol.replace('_', '')}: {priceChange}</h3>
						<h3>%∆Q: {quantityChange}</h3>
					</div>
				{/if}
				{#if showSteps}
					<div class="mt-4 flex shrink-0 flex-col" transition:slide={{ duration: 200 }}>
						<Separator label="steps" />
						{#each steps as step, i (i)}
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
</div>
