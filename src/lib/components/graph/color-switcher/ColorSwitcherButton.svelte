<script lang="ts">
	type Props = {
		colorPaletteOpen: boolean;
		colorPickerOpen: boolean;
		newColor: string;
		currentColor: string;
	};

	let { colorPaletteOpen = $bindable(), colorPickerOpen, newColor, currentColor }: Props = $props();
</script>

<button
	aria-label="Color switcher"
	title="Color switcher"
	class="size-16 max-h-16 min-h-16 max-w-16 min-w-16 rounded-xl border-2 border-base-100 p-2 hover:cursor-pointer hover:border-content focus:ring-2 focus:ring-content focus:outline-0 active:border-base-100 {!colorPickerOpen
		? 'transition duration-200 ease-in-out'
		: ''}"
	style="background-color: {colorPickerOpen ? newColor : currentColor};"
	onclick={() => {
		colorPaletteOpen = !colorPaletteOpen;
	}}
></button>
