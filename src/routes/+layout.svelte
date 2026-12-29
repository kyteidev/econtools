<script lang="ts">
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	let description: string =
		'A collection of tools for economics: draw supply & demand graphs, calculate elasticity, and more!';
</script>

<svelte:head>
	<meta property="description" content={description} />
	<link rel="icon" href={favicon} />
</svelte:head>
<div class="h-screen w-screen overflow-auto bg-base-300 font-varela text-base-content">
	{@render children()}
</div>
