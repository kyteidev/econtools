<script lang="ts">
	type Props = {
		currentMethod: string;
		initialPrice: string;
	};

	let { currentMethod, initialPrice }: Props = $props();
</script>

<div class="flex h-full w-lg items-center justify-center overflow-auto rounded-xl bg-base-200 p-4">
	{#if !currentMethod}
		<p>select a method to continue</p>
	{/if}
	{#if currentMethod === 'midpoint'}
		<div class="h-full w-full">
			<h3 class="text-2xl">elasticity: {initialPrice}</h3>
		</div>
	{/if}
</div>
