<script lang="ts">
	import { settingsManager } from '#lib/managers/settings.svelte.ts';

	type Props = {
		width: number;
		height: number;
		grid_size: number;
		arrow_size: number;
		line_thickness: number;
	};

	let { width, height, grid_size, arrow_size, line_thickness }: Props = $props();

	const AXIS_OFFSET = 100;
	const AXIS_LABEL_OFFSET = 20;
</script>

<!-- grid pattern -->
<defs>
	<pattern id="grid-small" width={grid_size} height={grid_size} patternUnits="userSpaceOnUse">
		<path
			class="stroke-gray-500"
			d="M {grid_size} 0 H 0 V {grid_size}"
			fill="none"
			opacity="0.25"
		/>
	</pattern>
	<pattern id="grid-big" width={grid_size * 5} height={grid_size * 5} patternUnits="userSpaceOnUse">
		<path
			class="stroke-gray-500"
			d="M {grid_size * 5} 0 H 0 V {grid_size * 5}"
			fill="none"
			opacity="0.5"
		/>
	</pattern>

	<!-- arrow -->
	<marker
		id="marker-arrow"
		viewBox="0 0 10 10"
		refX="5"
		refY="5"
		markerWidth={arrow_size}
		markerHeight={arrow_size}
		orient="auto-start-reverse"
	>
		<path d="M 0 0 L 10 5 L 0 10 z" fill="black" />
	</marker>
</defs>
<rect {width} {height} class="fill-gray-100" />

{#if settingsManager.settings.showGrid}
	<rect {width} {height} fill="url(#grid-big)" />
	<rect {width} {height} fill="url(#grid-small)" />
{/if}

<!-- axes -->
<line
	x1={AXIS_OFFSET}
	y1={height - AXIS_OFFSET}
	x2={width - AXIS_OFFSET}
	y2={height - AXIS_OFFSET}
	stroke="black"
	stroke-width={line_thickness}
	stroke-linecap="round"
	marker-end="url(#marker-arrow)"
/>
<line
	x1={AXIS_OFFSET}
	y1={AXIS_OFFSET}
	x2={AXIS_OFFSET}
	y2={height - AXIS_OFFSET}
	stroke="black"
	stroke-width={line_thickness}
	stroke-linecap="round"
	marker-start="url(#marker-arrow)"
/>
<text
	x={AXIS_OFFSET - AXIS_LABEL_OFFSET + 10}
	y={AXIS_OFFSET + AXIS_LABEL_OFFSET}
	text-anchor="end"
>
	Price
</text>
<text
	x={width - (AXIS_OFFSET + AXIS_LABEL_OFFSET) + 10}
	y={height - (AXIS_OFFSET - AXIS_LABEL_OFFSET)}
	text-anchor="end"
>
	Quantity
</text>
<text x={AXIS_OFFSET - AXIS_LABEL_OFFSET} y={height - (AXIS_OFFSET - AXIS_LABEL_OFFSET)}> 0 </text>
