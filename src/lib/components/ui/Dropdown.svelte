<script lang="ts">
	import { IconChevronDown } from '@tabler/icons-svelte';
	import { cubicInOut } from 'svelte/easing';
	import { slide } from 'svelte/transition';

	type Props = {
		size: string;
		value?: string;
		placeholder?: string;
		options: string[];
		color?: string;
	};

	let {
		size,
		value = $bindable(''),
		placeholder = 'select',
		options,
		color = 'base-200'
	}: Props = $props();

	let open = $state(false);
	let root: HTMLDivElement;

	const onpointerdown = (e: PointerEvent) => {
		if (e.target instanceof Node && !root.contains(e.target)) {
			open = false;
		}
	};

	const onkeydown = (e: KeyboardEvent) => {
		if (e.key === 'Escape') {
			open = false;
		}
	};
</script>

<svelte:window {onpointerdown} {onkeydown} />
<div bind:this={root} class="relative flex flex-col rounded-xl {size}">
	<button
		type="button"
		aria-expanded={open}
		onclick={() => (open = !open)}
		class="peer group focus transition-base w-full rounded-xl px-2 py-1 text-content {color}"
	>
		<span>{value ? value : placeholder}</span>
		<IconChevronDown class="transition-base float-right {open ? '' : '-rotate-90'}" />
	</button>

	{#if open}
		<ul
			transition:slide={{ duration: 200, easing: cubicInOut }}
			class="absolute top-full left-0 z-50 mt-2 w-full overflow-hidden rounded-xl shadow-xl {color}"
		>
			{#each options as option (option)}
				<li>
					<button
						type="button"
						onclick={() => {
							value = option;
							open = false;
						}}
						class="transition-base w-full px-2 py-1 {color}"
					>
						{option}
					</button>
				</li>
			{/each}
		</ul>
	{/if}
</div>
