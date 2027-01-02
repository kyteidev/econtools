<script lang="ts">
	import Dropdown from '../ui/Dropdown.svelte';
	import Separator from '../ui/Separator.svelte';
	import Switch from '../ui/Switch.svelte';
	import { xSymbol } from '#lib/scripts/elasticity.ts';
	import ElasticityInputField from './ElasticityInputField.svelte';
	import { difference, product, quotient, sum, toInputString } from '#lib/scripts/format.ts';
	import Button from '../ui/Button.svelte';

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

	const clearInputs = () => {
		initialPrice = '';
		initialQuantity = '';
		finalPrice = '';
		finalQuantity = '';

		initialChangeX = '';
		initialChangeQ = '';

		slope = '';
		intercept = '';
	};

	// for point elasticity method; auto update intercept/slope as only one is required for calculation
	let inputHistory = ['slope', 'intercept', 'quantity', 'price'];
	const updateField = (field: string, value: string) => {
		switch (field) {
			case 'price':
				initialPrice = value;
				break;
			case 'quantity':
				initialQuantity = value;
				break;
			case 'intercept':
				intercept = value;
				break;
			case 'slope':
				slope = value;
		}

		inputHistory = inputHistory.filter((value) => value !== field);
		inputHistory.push(field);

		// make sure at least three input fields have a value
		const values: Record<string, string> = {
			price: initialPrice,
			quantity: initialQuantity,
			intercept,
			slope
		};

		const emptyFields = inputHistory.filter((field) => values[field] === '');
		if (emptyFields.length >= 2) return;

		const updateTarget = emptyFields.length > 0 ? emptyFields[0] : inputHistory[0];

		if (updateTarget === field) return;

		const x = Number(initialPrice);
		const q = Number(initialQuantity);
		const a = Number(intercept);
		const b = Number(slope);

		// make sure input is a number before calculating other fields
		// basically dont do anything when user inputs a partial number, like only having - or something
		if ([x, q, a, b].some((value) => !Number.isFinite(value))) return;

		inputHistory = inputHistory.filter((value) => value !== updateTarget);
		inputHistory.splice(0, 0, updateTarget);

		switch (updateTarget) {
			case 'price':
				initialPrice = toInputString(quotient(difference(q, a), b));
				break;
			case 'quantity':
				initialQuantity = toInputString(sum(a, product(b, x)));
				break;
			case 'intercept':
				intercept = toInputString(difference(q, product(b, x)));
				break;
			case 'slope':
				slope = toInputString(quotient(difference(q, a), x));
				break;
		}
	};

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
						<ElasticityInputField
							label="initial {xLabel}"
							bind:value={() => initialPrice, (value) => updateField('price', value)}
						/>
						<ElasticityInputField label="final {xLabel}" bind:value={finalPrice} />
						<ElasticityInputField
							label="initial {qLabel}"
							bind:value={() => initialQuantity, (value) => updateField('quantity', value)}
						/>
						<ElasticityInputField label="final {qLabel}" bind:value={finalQuantity} />
					</div>
				{:else if currentMethod === 'from % change'}
					<div class="grid w-full grid-cols-2 gap-4">
						<ElasticityInputField
							label={`% change in ${xLabel}`}
							allowNegative
							bind:value={initialChangeX}
						/>
						<ElasticityInputField
							label={`% change in ${qLabel}`}
							allowNegative
							bind:value={initialChangeQ}
						/>
					</div>
				{:else if currentMethod === 'point elasticity'}
					<div class="flex flex-col gap-2">
						<div class="grid w-full grid-cols-2 gap-4">
							<ElasticityInputField
								label={`${xLabel}`}
								bind:value={() => initialPrice, (value) => updateField('price', value)}
							/>
							<ElasticityInputField
								label={`${qLabel}`}
								bind:value={() => initialQuantity, (value) => updateField('quantity', value)}
							/>
							<ElasticityInputField
								label="a (intercept)"
								allowNegative
								bind:value={() => intercept, (value) => updateField('intercept', value)}
							/>
							<ElasticityInputField
								label="b (slope)"
								allowNegative
								bind:value={() => slope, (value) => updateField('slope', value)}
							/>
						</div>
						<p class="ml-2 text-sm opacity-50">
							Format: Q = a + b × {xSymbol(currentType)}
						</p>
					</div>
				{/if}

				<Button
					text="Clear"
					title="Clear inputs"
					color="base-100"
					classes="w-24"
					action={clearInputs}
				/>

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
						<div class="flex">
							<Switch
								title="Toggle revenue"
								label="show revenue"
								color="bg-base-100 hover:bg-base-50"
								bind:checked={showRevenue}
							/>
						</div>
					{/if}
					{#if currentType === 'demand' || currentType === 'supply'}
						<div class="flex">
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
