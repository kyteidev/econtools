<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		open: boolean;
		size: string;
		children: Snippet;
	};

	let { open = $bindable(false), size, children }: Props = $props();
	let dialog = $state<HTMLDialogElement>();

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
	class="m-auto rounded-xl backdrop:bg-black backdrop:opacity-50"
	onclose={() => (open = false)}
	onclick={(e) => {
		if (e.target === dialog) dialog.close();
	}}
>
	<div class="{size} bg-base-300 p-4 text-content">
		{@render children()}
	</div>
</dialog>
