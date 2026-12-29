<script lang="ts">
	import type { IconLine } from '@tabler/icons-svelte';

	// idk what the type of a tabler icon component is
	interface Props {
		icon: typeof IconLine;
		label: string;
		selected?: boolean;
		disabled?: boolean;
		action: () => void;
	}

	let { icon: Icon, label, selected, disabled, action }: Props = $props();
</script>

<button
	class="flex size-16 max-h-16 min-h-16 max-w-16 min-w-16 items-center justify-center rounded-xl transition duration-200 ease-in-out active:bg-base-200 disabled:bg-base-200 disabled:opacity-50 {selected
		? 'bg-primary hover:bg-primary-hover'
		: 'bg-base-200 hover:bg-base-100'}"
	aria-pressed={selected}
	onclick={action}
	title={label}
	{disabled}
>
	<Icon size="36" />
</button>
