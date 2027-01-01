<script lang="ts">
	type Props = {
		label?: string;
	};

	let { label }: Props = $props();
</script>

{#if label}
	<div role="separator" class="flex w-full items-center gap-2">
		<span class="h-px flex-1 rounded-full bg-base-100"></span>
		<span class="text-sm text-content opacity-25">{label}</span>
		<span class="h-px flex-1 rounded-full bg-base-100"></span>
	</div>
{:else}
	<div role="separator" class="h-px w-full rounded-full bg-base-100"></div>
{/if}
