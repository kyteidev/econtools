<script lang="ts">
	import Button from '#lib/components/ui/Button.svelte';
	import Switch from '#lib/components/ui/Switch.svelte';
	import { settingsManager } from '#lib/managers/settings.svelte.ts';
	import { cubicInOut } from 'svelte/easing';
	import { scale } from 'svelte/transition';

	type Props = {
		quickSettingsOpen: boolean;
	};

	let { quickSettingsOpen = $bindable(false) }: Props = $props();
</script>

<div
	class="flex flex-col gap-2 rounded-xl bg-base-300 p-2 text-lg"
	transition:scale={{ start: 0.9, duration: 200, easing: cubicInOut }}
>
	<Switch title="Toggle grid" label="show grid" bind:checked={settingsManager.settings.showGrid} />
	<Switch
		title="Toggle snap"
		label="snap to grid"
		bind:checked={settingsManager.settings.snapToGrid}
	/>
	<Button
		title="Close quick settings"
		text="Close"
		classes="w-full mt-2"
		action={() => (quickSettingsOpen = false)}
	/>
</div>
