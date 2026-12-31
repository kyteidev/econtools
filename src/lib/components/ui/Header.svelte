<script>
	import { resolve } from '$app/paths';
	import { IconFolderUser } from '@tabler/icons-svelte';
</script>

<header
	class="flex h-16 w-full items-center justify-between border-b-2 border-base-200 p-2 text-center text-3xl"
>
	<a class="align-middle1 ml-2 inline-block text-center" href={resolve('/')}>econtools</a>
	<div class="flex items-center">
		<a
			href={resolve('/projects')}
			title="My projects"
			class="flex size-12 items-center justify-center rounded-xl bg-base-300 transition duration-200 ease-in-out hover:bg-base-200 active:bg-base-300"
		>
			<IconFolderUser />
		</a>
	</div>
</header>
