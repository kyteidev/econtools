<script lang="ts">
	import Button from '#lib/components/ui/Button.svelte';
	import ColorPicker from 'svelte-awesome-color-picker';
	import { cubicInOut } from 'svelte/easing';
	import { scale } from 'svelte/transition';

	type Props = {
		colorPickerOpen: boolean;
		newColor: string;
		confirmColor: () => void;
	};

	let { colorPickerOpen = $bindable(), newColor = $bindable(), confirmColor }: Props = $props();
</script>

<div
	class=" flex flex-col items-center justify-center rounded-xl bg-base-300 py-2"
	transition:scale={{ start: 0.9, duration: 200, easing: cubicInOut }}
>
	<div
		style="
            --cp-bg-color: var(--color-base-200);
            --cp-border-color: var(--color-base-200);
            --cp-text-color: var(--color-content);
            --cp-input-color: var(--color-base-100);
            --cp-button-hover-color: var(--color-base-50);
            --focus-color: var(--color-content);
        "
	>
		<ColorPicker bind:hex={newColor} isDialog={false} isAlpha={false} />
	</div>
	<div class="flex w-full gap-2 px-2">
		<Button
			classes="w-full"
			text="cancel"
			label="Cancel"
			action={() => {
				colorPickerOpen = false;
			}}
		/>
		<Button
			classes="w-full bg-primary hover:bg-primary-hover"
			text="add color"
			label="Add color"
			action={confirmColor}
		/>
	</div>
</div>
