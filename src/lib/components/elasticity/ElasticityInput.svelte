<script lang="ts">
	import Dropdown from '../ui/Dropdown.svelte';
	import Separator from '../ui/Separator.svelte';

	type Props = {
		currentMethod: string;
		methods: string[];
	};

	let { currentMethod = $bindable(), methods }: Props = $props();
</script>

<div class="flex h-full w-lg flex-col gap-4 overflow-auto rounded-xl bg-base-200 p-4">
	<h3 class="text-3xl">elasticity calculator</h3>
	<Dropdown
		size="w-48"
		color="base-100"
		placeholder="select method"
		bind:value={currentMethod}
		options={methods}
	/>
	<Separator />
</div>
