<script lang="ts">
	import Input from '../ui/Input.svelte';

	type Props = {
		label: string;
		value: string;
		allowNegative?: boolean;
	};

	let { label, value = $bindable(), allowNegative }: Props = $props();
</script>

<div class="flex flex-col gap-2">
	<p class="ml-2">{label}</p>
	<Input
		name={label}
		placeholder="0"
		size="w-full h-8"
		color="base-100"
		pattern={(allowNegative ? '-?' : '') + String.raw`(\d+(\.\d*)?|\.\d+)`}
		errorMessage="please enter a valid number"
		bind:value
	/>
</div>
