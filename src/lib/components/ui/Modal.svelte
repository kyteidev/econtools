<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		open: boolean;
		size: string;
		children: Snippet;
	};

	let { open = $bindable(false), size, children }: Props = $props();
	let dialog = $state<HTMLDialogElement>();
	let pressedDialog = false;

	$effect(() => {
		if (open) {
			dialog?.showModal();
		} else {
			dialog?.close();
		}
	});
</script>

<dialog
	bind:this={dialog}
	class="m-auto scale-90 rounded-xl opacity-0 transition-[scale,opacity,display,overlay] transition-discrete duration-200 ease-in-out backdrop:bg-black/50 backdrop:opacity-0 backdrop:transition-[opacity,display,overlay] backdrop:transition-discrete backdrop:duration-200 open:scale-100 open:opacity-100 open:backdrop:opacity-100 starting:open:scale-90 starting:open:opacity-0 starting:open:backdrop:opacity-0"
	onclose={() => (open = false)}
	onpointerdown={(e) => {
		if (e.target === dialog) {
			pressedDialog = true;
		} else {
			pressedDialog = false;
		}
	}}
	onclick={(e) => {
		if (e.target === dialog && pressedDialog) {
			dialog.close();
		}
	}}
>
	<div class="{size} bg-base-300 p-4 text-content">
		{@render children()}
	</div>
</dialog>
