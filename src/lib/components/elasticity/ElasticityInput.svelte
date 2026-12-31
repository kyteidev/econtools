<script lang="ts">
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

		// options
		showSteps: boolean;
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

		// options
		showSteps = $bindable()
	}: Props = $props();

	const midpointFields = [
		{
			label: 'initial price',
			get: () => initialPrice,
			set: (value: string) => (initialPrice = value)
		},
		{
			label: 'initial quantity',
			get: () => initialQuantity,
			set: (value: string) => (initialQuantity = value)
		},
		{
			label: 'final price',
			get: () => finalPrice,
			set: (value: string) => (finalPrice = value)
		},
		{
			label: 'final quantity',
			get: () => finalQuantity,
			set: (value: string) => (finalQuantity = value)
		}
	];
</script>

<div class="flex h-full w-lg flex-col gap-4 overflow-auto rounded-xl bg-base-200 p-4">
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
			size="w-36"
			color="base-100"
			placeholder="method"
			bind:value={currentMethod}
			options={methods}
		/>
	</div>

	<Separator />
	{#if currentMethod}
		<div class="grid w-full grid-cols-2 gap-4">
			{#each midpointFields as { label, get, set } (label)}
				<div class="flex flex-col gap-2">
					<p class="ml-2">{label}</p>
					<Input
						name={label}
						placeholder="0"
						size="w-full h-8"
						color="base-100"
						pattern="(\d+(\.\d*)?|\.\d+)"
						errorMessage="please enter a valid number"
						required
						bind:value={get, set}
					/>
				</div>
			{/each}
		</div>
		<Separator label="options" />
		<Switch title="Toggle steps" label="show steps" bind:checked={showSteps} />
	{/if}
</div>
