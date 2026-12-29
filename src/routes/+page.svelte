<script lang="ts">
	import Footer from '#lib/components/ui/Footer.svelte';
	import Header from '#lib/components/ui/Header.svelte';
	import ToolCard from '#lib/components/ui/ToolCard.svelte';
	import { IconCalculator, IconChartLine } from '@tabler/icons-svelte';
</script>

<svelte:head>
	<title>econtools</title>
</svelte:head>
<div class="flex h-full w-full flex-col items-center justify-between space-y-2">
	<Header />
	<!-- minimum height is parent height minus header and footer heights -->
	<div class="flex-1" style="min-height: 100% - calc(var(--spacing) * 32);">
		<div class="mt-32 mb-16 text-center align-middle">
			<h2 class="text-4xl">select a tool to get started</h2>
		</div>
		<div class="mb-32 grid grid-cols-1 place-items-center gap-8 md:grid-cols-2 2xl:grid-cols-3">
			<ToolCard
				icon={IconChartLine}
				title="graph maker"
				description="draw different graphs"
				page="/tools/graph"
			/>
			<ToolCard
				icon={IconCalculator}
				title="elasticity calc"
				description="calculate the elasticity"
				page="/tools/elasticity-calc"
			/>
		</div>
	</div>
	<Footer />
</div>
