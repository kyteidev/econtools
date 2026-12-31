<script lang="ts">
	import Button from '#lib/components/ui/Button.svelte';
	import Switch from '#lib/components/ui/Switch.svelte';
	import { settingsManager } from '#lib/managers/settings.svelte.ts';
	import { cubicInOut } from 'svelte/easing';
	import { scale } from 'svelte/transition';

	type Props = {
		quickSettingsOpen: boolean;
		fullSettingsOpen: boolean;
	};

	let { quickSettingsOpen = $bindable(false), fullSettingsOpen = $bindable(false) }: Props =
		$props();
</script>

<div
	class="flex flex-col gap-2 rounded-xl bg-base-200 p-2 text-lg"
	transition:scale={{ start: 0.9, duration: 200, easing: cubicInOut }}
>
	<Switch
		title="Toggle grid"
		label="show grid"
		color="bg-base-100 hover:bg-base-50"
		bind:checked={settingsManager.settings.showGrid}
	/>
	<Switch
		title="Toggle snap"
		label="snap to grid"
		color="bg-base-100 hover:bg-base-50"
		bind:checked={settingsManager.settings.snapToGrid}
	/>
	<Button
		title="Open full settings"
		text="all settings"
		classes="w-full mt-2"
		color="primary"
		action={() => {
			fullSettingsOpen = true;
			quickSettingsOpen = false;
		}}
	/>
	<Button
		title="Close quick settings"
		text="close"
		classes="w-full"
		color="bg-base-100 hover:bg-base-50 active:bg-base-100"
		action={() => (quickSettingsOpen = false)}
	/>
</div>
