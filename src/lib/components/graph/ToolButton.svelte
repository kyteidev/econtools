<script lang="ts">
	import type { IconLine } from '@tabler/icons-svelte';
	import Button from '../ui/Button.svelte';

	// idk what the type of a tabler icon component is
	interface Props {
		icon: typeof IconLine;
		title: string;
		selected?: boolean;
		disabled?: boolean;
		action: () => void;
	}

	let { icon: Icon, title, selected, disabled, action }: Props = $props();
</script>

<Button
	classes="size-16 max-h-16 min-h-16 max-w-16 min-w-16"
	{title}
	{selected}
	{disabled}
	{action}
>
	<Icon size="36" />
</Button>
