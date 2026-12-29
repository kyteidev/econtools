<script>
	import { resolve } from '$app/paths';
	import { IconFolderUser } from '@tabler/icons-svelte';
</script>

<header
	class="flex h-16 w-full items-center justify-between border-b-2 border-base-200 p-4 text-center text-3xl"
>
	<a class="inline-block text-center align-middle" href={resolve('/')}>econtools</a>
	<div class="flex items-center">
		<a href={resolve('/projects')}><IconFolderUser /></a>
	</div>
</header>
