<script lang="ts">
	import Button from './Button.svelte';
	import Modal from './Modal.svelte';

	type Props = {
		open: boolean;
		title: string;
		message?: string;
		okText?: string;
		okColor?: string;
		okAction: () => void;
	};

	let {
		open = $bindable(false),
		title,
		message = '',
		okText = 'Confirm',
		okColor = 'bg-primary hover:bg-primary-hover',
		okAction
	}: Props = $props();

	const action = () => {
		open = false;
		okAction();
	};
</script>

<Modal bind:open size="w-96 h-60">
	<div class="flex h-full w-full flex-col items-center justify-between space-y-4 text-center">
		<h3 class="mt-8 text-2xl">{title}</h3>
		<p class="text-gray-400">{message}</p>
		<div class="mb-8 flex w-full items-center justify-center space-x-4">
			<Button text="Cancel" label="Cancel" action={() => (open = false)} />
			<Button classes={okColor} text={okText} label={okText} {action} />
		</div>
	</div>
</Modal>
