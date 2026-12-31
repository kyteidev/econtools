<script lang="ts">
	type Props = {
		currentMethod: string;
	};

	let { currentMethod }: Props = $props();
</script>

<div class="flex h-full w-lg items-center justify-center overflow-auto rounded-xl bg-base-200 p-4">
	{#if !currentMethod}
		<p>select a method to continue</p>
	{/if}
</div>
