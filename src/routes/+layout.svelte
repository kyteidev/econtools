<script lang="ts">
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';
	import { resolve } from '$app/paths';
	import { IconFolderUser } from '@tabler/icons-svelte';

	let { children }: LayoutProps = $props();

	let description: string =
		'A collection of tools for economics: draw supply & demand graphs, calculate elasticity, and more!';
</script>

<svelte:head>
	<meta property="description" content={description} />
	<link rel="icon" href={favicon} />
</svelte:head>
<div
	class="flex h-screen w-screen flex-col overflow-auto bg-base-300 font-varela text-base-content"
>
	<header
		class="flex h-16 w-full items-center justify-between border-b-2 border-base-200 p-4 text-center text-3xl"
	>
		<a class="inline-block text-center align-middle" href={resolve('/')}>econtools</a>
		<div class="flex items-center">
			<a href={resolve('/projects')}><IconFolderUser /></a>
		</div>
	</header>
	<main class="flex min-h-0 flex-1 flex-col">
		<div class="min-h-0 flex-1">
			{@render children()}
		</div>
		<footer
			class="text-md h-16 w-full items-center justify-center border-t-2 border-base-200 p-4 text-center"
		>
			made with ❤️ by kyteidev. source available on <a
				class="text-link underline"
				href="https://github.com/kyteidev/econtools"
			>
				github
			</a>
		</footer>
	</main>
</div>
