<script lang="ts">
	import ToolCard from '#lib/components/ui/ToolCard.svelte';
	import { IconChartLine } from '@tabler/icons-svelte';
</script>

<div class="flex h-full w-full flex-col items-center space-y-2">
	<div class="mt-32 mb-16 text-center align-middle">
		<h2 class="text-4xl">select a tool to get started</h2>
	</div>
	<div class="grid grid-cols-2">
		<ToolCard
			icon={IconChartLine}
			title="graph maker"
			description="draw supply & demand graphs"
			page="/tools/graph-maker"
		/>
	</div>
</div>
