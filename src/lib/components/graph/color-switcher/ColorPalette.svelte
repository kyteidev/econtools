<script lang="ts">
	import { IconPlus, IconTrash } from '@tabler/icons-svelte';
	import { flip } from 'svelte/animate';
	import { scale } from 'svelte/transition';

	type Props = {
		currentColor: string;
		colorPaletteOpen: boolean;
		colors: string[];
		addColor: () => void;
		removeColor: (color: string) => void;
	};

	let {
		currentColor = $bindable(),
		colorPaletteOpen = $bindable(),
		colors,
		addColor,
		removeColor
	}: Props = $props();

	let width = $state(0);
</script>

<div
	class="grid min-w-0 scrollbar-none overflow-x-auto overflow-y-hidden transition-[width] duration-200 ease-in-out"
	style="width: {colorPaletteOpen ? width : 0}px;"
	inert={!colorPaletteOpen}
	onwheel={(e) => {
		e.currentTarget.scrollLeft += e.deltaY;
	}}
>
	<div class="w-max" bind:clientWidth={width}>
		<div class="grid grid-flow-col grid-rows-2 gap-2 pl-2">
			{#each colors as color (color)}
				{const removable = $derived(currentColor === color && colors.length > 1)}
				<button
					aria-label={color}
					title={color}
					class="group flex size-6 items-center justify-center rounded-xl border-2 p-2 transition duration-200 ease-in-out hover:cursor-pointer hover:border-content focus:outline-0 focus-visible:ring-2 focus-visible:ring-content active:border-base-50 {currentColor ===
					color
						? 'border-content'
						: 'border-base-50'}"
					style="background-color: {color};"
					animate:flip={{ duration: 200 }}
					transition:scale={{ duration: 200, start: 0.9 }}
					onclick={() => {
						if (removable) {
							removeColor(color);
						} else {
							currentColor = color;
							colorPaletteOpen = false;
						}
					}}
					oncontextmenu={(e) => {
						e.preventDefault();
						removeColor(color);
					}}
				>
					{#if removable}
						<div class="opacity-0 transition duration-200 ease-in-out group-hover:opacity-100">
							<IconTrash size="12" />
						</div>
					{/if}
				</button>
			{/each}

			<!-- button to add color -->
			<button
				aria-label="New color"
				title="New color..."
				class="flex size-6 items-center justify-center rounded-xl border-2 border-base-50 bg-base-50 transition duration-200 ease-in-out hover:cursor-pointer hover:border-content focus:outline-0 focus-visible:ring-2 focus-visible:ring-content active:border-base-50"
				onclick={addColor}
			>
				<IconPlus />
			</button>
		</div>
	</div>
</div>
