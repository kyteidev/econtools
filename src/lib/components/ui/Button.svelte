<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		classes?: string;
		title: string;
		color?: string;
		selected?: boolean;
		disabled?: boolean;
		defaultPadding?: boolean;
		action: () => void;
	} & ({ text: string; children?: never } | { children: Snippet; text?: never });

	let {
		text,
		children,
		classes = '',
		color = '',
		title,
		selected,
		disabled,
		defaultPadding = true,
		action
	}: Props = $props();
</script>

<button
	class="{classes} flex items-center justify-center rounded-xl
        transition duration-200 ease-in-out
        hover:cursor-pointer focus:outline-0 focus-visible:ring-2 focus-visible:ring-content
        disabled:opacity-50
        {selected
		? 'bg-primary hover:bg-primary-hover'
		: color !== ''
			? color
			: 'bg-base-200 hover:bg-base-100 active:bg-base-200 disabled:bg-base-200'}
        {defaultPadding ? 'px-2 py-1' : ''}"
	aria-pressed={selected}
	aria-label={children ? title : undefined}
	onclick={action}
	{title}
	{disabled}
>
	{#if children}
		{@render children()}
	{:else}
		{text}
	{/if}
</button>
