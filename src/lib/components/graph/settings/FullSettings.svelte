<script lang="ts">
	import Button from '#lib/components/ui/Button.svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import Separator from '#lib/components/ui/Separator.svelte';
	import Switch from '#lib/components/ui/Switch.svelte';
	import { settingsManager } from '#lib/managers/settings.svelte.ts';

	type Props = {
		fullSettingsOpen: boolean;
	};

	let { fullSettingsOpen = $bindable(false) }: Props = $props();
</script>

<Modal bind:open={fullSettingsOpen} size="w-sm">
	<div class="flex h-full w-full flex-col items-center justify-between gap-4 text-center">
		<h3 class="w-full text-start text-3xl">Settings</h3>
		<div class="flex w-full flex-col gap-2">
			<Separator label="grid" />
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
			<Separator label="curve tool" />
			<Switch
				title="Curve tool either creates a straight line or a curved line by default"
				label="apply curve by default"
				color="bg-base-100 hover:bg-base-50"
				bind:checked={settingsManager.settings.applyCurve}
			/>
		</div>
		<Button
			title="Close settings"
			text="close"
			classes="w-full"
			action={() => (fullSettingsOpen = false)}
		/>
	</div>
</Modal>
