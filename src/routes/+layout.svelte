<script lang="ts">
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';
	import { resolve } from '$app/paths';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>
<div class="flex h-screen w-screen flex-col bg-gray-800 text-white">
	<header
		class="flex h-16 w-full items-center justify-between border-b-2 border-gray-500 bg-blue-950 p-4 text-3xl"
	>
		<a class="inline-block text-center align-middle" href={resolve('/')}>econtools</a>
		<div class="flex items-center">
			<a href={resolve('/about')}>about</a>
		</div>
	</header>
	<div class="flex-1 grow">
		{@render children()}
	</div>
</div>
