<script>
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
</script>

<svelte:head>
	<title>{page.status} | econtools</title>
</svelte:head>
<div class="flex h-full w-full flex-col items-center justify-center">
	<h1 class="text-9xl">{page.status}</h1>

	<span class="text-2xl">
		{#if page.status === 404}
			page not found
		{:else}
			{page.error?.message ?? 'something went wrong :('}
		{/if}
	</span>

	<a
		class="mt-8 rounded bg-primary px-4 py-2 font-medium transition duration-200 ease-in-out hover:bg-primary-hover"
		href={resolve('/')}
	>
		go home
	</a>
</div>
