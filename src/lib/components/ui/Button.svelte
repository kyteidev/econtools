<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		classes?: string;
		label: string;
		selected?: boolean;
		disabled?: boolean;
		action: () => void;
	} & ({ text: string; children?: never } | { children: Snippet; text?: never });

	let { text, children, classes = '', label, selected, disabled, action }: Props = $props();
</script>

<button
	class="{classes} flex items-center justify-center rounded-xl px-4 py-2 transition duration-200 ease-in-out hover:cursor-pointer active:bg-base-200 disabled:bg-base-200 disabled:opacity-50 {selected
		? 'bg-primary hover:bg-primary-hover'
		: 'bg-base-200 hover:bg-base-100'}"
	aria-pressed={selected}
	aria-label={children ? label : undefined}
	onclick={action}
	title={label}
	{disabled}
>
	{#if children}
		{@render children()}
	{:else}
		{text}
	{/if}
</button>
