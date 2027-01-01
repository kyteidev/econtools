<script lang="ts">
	import { fade } from 'svelte/transition';
	import Dropdown from '../ui/Dropdown.svelte';
	import Input from '../ui/Input.svelte';
	import Separator from '../ui/Separator.svelte';
	import Switch from '../ui/Switch.svelte';

	type Props = {
		currentType: string;
		elasticityTypes: string[];

		currentMethod: string;
		methods: string[];

		// values
		initialPrice: string;
		initialQuantity: string;
		finalPrice: string;
		finalQuantity: string;

		initialChangeX: string;
		initialChangeQ: string;

		slope: string;
		intercept: string;

		// options
		showSteps: boolean;
		showRevenue: boolean;
		showMagnitude: boolean;
	};

	let {
		currentType = $bindable(),
		elasticityTypes,

		currentMethod = $bindable(),
		methods,

		// values
		initialPrice = $bindable(),
		initialQuantity = $bindable(),
		finalPrice = $bindable(),
		finalQuantity = $bindable(),

		initialChangeX = $bindable(),
		initialChangeQ = $bindable(),

		slope = $bindable(),
		intercept = $bindable(),

		// options
		showSteps = $bindable(),
		showRevenue = $bindable(),
		showMagnitude = $bindable()
	}: Props = $props();

	const xLabel = $derived.by(() => {
		switch (currentType) {
			case 'demand':
			case 'supply':
				return 'price';
			case 'income':
				return 'income';
			case 'cross-price':
				return 'price of good B';
		}
	});
	const qLabel = $derived.by(() => {
		if (currentType === 'cross-price') {
			return 'quantity of good A';
		} else {
			return 'quantity';
		}
	});
	const xSymbol = $derived.by(() => {
		switch (currentType) {
			case 'demand':
			case 'supply':
				return 'P';
			case 'income':
				return 'Y';
			case 'cross-price':
				return 'PB';
		}
	});

	const midpointFields = [
		{
			get label() {
				return `initial ${xLabel}`;
			},
			get: () => initialPrice,
			set: (value: string) => (initialPrice = value)
		},
		{
			get label() {
				return `final ${xLabel}`;
			},
			get: () => finalPrice,
			set: (value: string) => (finalPrice = value)
		},
		{
			get label() {
				return `initial ${qLabel}`;
			},
			get: () => initialQuantity,
			set: (value: string) => (initialQuantity = value)
		},
		{
			get label() {
				return `final ${qLabel}`;
			},
			get: () => finalQuantity,
			set: (value: string) => (finalQuantity = value)
		}
	];

	// for point elasticity method; auto update intercept/slope as only one is required for calculation
	let inputSource = $state<'intercept' | 'slope'>('intercept');
	$effect(() => {
		if (currentMethod !== 'point elasticity') return;

		const format = (value: number) => {
			if (!Number.isFinite(value)) {
				return '';
			} else {
				const text = value.toFixed(6).replace(/\.?0+$/, '');
				return text === '-0' ? '0' : text;
			}
		};

		const x = Number(initialPrice);
		const q = Number(initialQuantity);

		if (inputSource === 'intercept') {
			slope = format((q - Number(intercept)) / x);
		} else {
			intercept = format(q - Number(slope) * x);
		}
	});

	let bodyHeight = $state(0);
</script>

<div
	class="flex min-h-96 w-full max-w-xl min-w-0 flex-col gap-4 rounded-xl bg-base-200 p-4 lg:sticky lg:top-6 lg:flex-1"
>
	<h3 class="text-3xl">elasticity calculator</h3>
	<div class="flex w-full gap-2">
		<Dropdown
			size="w-44"
			color="base-100"
			placeholder="elasticity type"
			bind:value={currentType}
			options={elasticityTypes}
		/>
		<Dropdown
			size="w-48"
			color="base-100"
			placeholder="method"
			bind:value={currentMethod}
			options={methods}
		/>
	</div>

	<div
		class="shrink-0 transition-[height] duration-200 ease-in-out"
		style="height: {`${bodyHeight}px`};"
	>
		<div class="flex flex-col gap-4" bind:clientHeight={bodyHeight}>
			<Separator />
			{#if currentMethod && currentType}
				<!-- inputs -->
				{#if currentMethod === 'midpoint' || currentMethod === 'simple percentage'}
					<div class="grid w-full grid-cols-2 gap-4">
						{#each midpointFields as { label, get, set }, index (index)}
							<div class="flex flex-col gap-2">
								<p class="ml-2">{label}</p>
								<Input
									name={label}
									placeholder="0"
									size="w-full h-8"
									color="base-100"
									pattern="(\d+(\.\d*)?|\.\d+)"
									errorMessage="please enter a valid number"
									bind:value={get, set}
								/>
							</div>
						{/each}
					</div>
				{:else if currentMethod === 'from % change'}
					<div class="grid w-full grid-cols-2 gap-4">
						<div class="flex flex-col gap-2">
							<p class="ml-2">{`% change in ${xLabel}`}</p>
							<Input
								name={`% change in ${xLabel}`}
								placeholder="0"
								size="w-full h-8"
								color="base-100"
								pattern="-?(\d+(\.\d*)?|\.\d+)"
								errorMessage="please enter a valid number"
								bind:value={initialChangeX}
							/>
						</div>
						<div class="flex flex-col gap-2">
							<p class="ml-2">{`% change in ${qLabel}`}</p>
							<Input
								name={`% change in ${qLabel}`}
								placeholder="0"
								size="w-full h-8"
								color="base-100"
								pattern="-?(\d+(\.\d*)?|\.\d+)"
								errorMessage="please enter a valid number"
								bind:value={initialChangeQ}
							/>
						</div>
					</div>
				{:else if currentMethod === 'point elasticity'}
					<div class="flex flex-col gap-2">
						<div class="grid w-full grid-cols-2 gap-4">
							<div class="flex flex-col gap-2">
								<p class="ml-2">{xLabel}</p>
								<Input
									name={`${xLabel}`}
									placeholder="0"
									size="w-full h-8"
									color="base-100"
									pattern="(\d+(\.\d*)?|\.\d+)"
									errorMessage="please enter a valid number"
									bind:value={initialPrice}
								/>
							</div>
							<div class="flex flex-col gap-2">
								<p class="ml-2">{qLabel}</p>
								<Input
									name={`${qLabel}`}
									placeholder="0"
									size="w-full h-8"
									color="base-100"
									pattern="(\d+(\.\d*)?|\.\d+)"
									errorMessage="please enter a valid number"
									bind:value={initialQuantity}
								/>
							</div>
							<div class="flex flex-col gap-2">
								<p class="ml-2">a (intercept)</p>
								<Input
									name="intercept"
									placeholder="0"
									size="w-full h-8"
									color="base-100"
									pattern="-?(\d+(\.\d*)?|\.\d+)"
									errorMessage="please enter a valid number"
									bind:value={
										() => intercept,
										(value) => {
											inputSource = 'intercept';
											intercept = value;
										}
									}
								/>
							</div>
							<div class="flex flex-col gap-2">
								<p class="ml-2">b (slope)</p>
								<Input
									name="b (slope)"
									placeholder="0"
									size="w-full h-8"
									color="base-100"
									pattern="-?(\d+(\.\d*)?|\.\d+)"
									errorMessage="please enter a valid number"
									bind:value={
										() => slope,
										(value) => {
											inputSource = 'slope';
											slope = value;
										}
									}
								/>
							</div>
						</div>
						<p class="ml-2 text-sm opacity-50">
							Format: Q = a + b × {xSymbol}
						</p>
					</div>
				{/if}

				<!-- options -->
				<Separator label="options" />
				<div class="grid w-full grid-cols-2 gap-4">
					<Switch
						title="Toggle steps"
						label="show steps"
						color="bg-base-100 hover:bg-base-50"
						bind:checked={showSteps}
					/>
					{#if currentType === 'demand' && (currentMethod === 'midpoint' || currentMethod === 'simple percentage')}
						<div class="flex" transition:fade={{ duration: 200 }}>
							<Switch
								title="Toggle revenue"
								label="show revenue"
								color="bg-base-100 hover:bg-base-50"
								bind:checked={showRevenue}
							/>
						</div>
					{/if}
					{#if currentType === 'demand' || currentType === 'supply'}
						<div class="flex" transition:fade={{ duration: 200 }}>
							<Switch
								title="Toggle absolute value"
								label="absolute value"
								color="bg-base-100 hover:bg-base-50"
								bind:checked={showMagnitude}
							/>
						</div>
					{/if}
				</div>
			{/if}
		</div>
	</div>
</div>
