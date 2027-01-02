<script lang="ts">
	import { numberPattern } from '#lib/scripts/format.ts';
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
		pattern={(allowNegative ? '-?' : '') + numberPattern}
		errorMessage="please enter a valid number"
		bind:value
	/>
</div>
