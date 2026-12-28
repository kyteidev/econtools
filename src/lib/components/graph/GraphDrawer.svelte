<script lang="ts">
	import {
		IconArrowBackUp,
		IconArrowForwardUp,
		IconArrowUpRightCircle,
		IconLine,
		IconMarquee,
		IconPoint,
		IconPointer2,
		IconTextSize,
		IconTrash,
		IconVectorSpline
	} from '@tabler/icons-svelte';
	import ToolButton from './ToolButton.svelte';
	import BucketDroplet from '@tabler/icons-svelte/icons/bucket-droplet';
	import Eraser from '@tabler/icons-svelte/icons/eraser';

	type Tool =
		'select' | 'erase' | 'marquee' | 'line' | 'arrow' | 'curve' | 'point' | 'label' | 'shade';
	type Point = [x: number, y: number];
	type Shape = { type: 'line'; points: Point[]; color: string };

	const tools: { type: Tool; label: string; icon: typeof IconLine }[] = [
		{ type: 'select', label: 'Select', icon: IconPointer2 },
		{ type: 'erase', label: 'Erase', icon: Eraser },
		{ type: 'marquee', label: 'Marquee', icon: IconMarquee },
		{ type: 'line', label: 'Line', icon: IconLine },
		{ type: 'arrow', label: 'Arrow', icon: IconArrowUpRightCircle },
		{ type: 'curve', label: 'Curve', icon: IconVectorSpline },
		{ type: 'point', label: 'Point', icon: IconPoint },
		{ type: 'label', label: 'Label', icon: IconTextSize },
		{ type: 'shade', label: 'Shade', icon: BucketDroplet }
	];

	let currentTool = $state<Tool>('line');
	let shapes = $state<Shape[]>([]);
	let pastShapes: Shape[][] = [];
	let futureShapes: Shape[][] = [];

	const commit = () => {
		pastShapes.push($state.snapshot(shapes));
		futureShapes = [];
	};

	const undo = () => {
		const previousShape = pastShapes.pop();
		if (!previousShape) return;

		futureShapes.push($state.snapshot(shapes));
		shapes = previousShape;
	};

	const redo = () => {
		const nextShape = futureShapes.pop();
		if (!nextShape) return;

		pastShapes.push($state.snapshot(shapes));
		shapes = nextShape;
	};

	const deleteAll = () => {
		if (shapes.length === 0) return;

		commit();
		shapes = [];
	};
</script>

<div class="relative flex h-full w-full bg-base-200 p-2">
	<div
		id="tools-panel"
		class="ml-1 flex h-full w-20 scrollbar-none flex-col items-center space-y-2 overflow-auto rounded-xl bg-base-300 p-2"
	>
		{#each tools as tool (tool.type)}
			<ToolButton
				icon={tool.icon}
				label={tool.label}
				selected={currentTool === tool.type}
				action={() => (currentTool = tool.type)}
			/>
		{/each}
	</div>
	<div
		id="controls-panel"
		class="absolute bottom-2 left-26 flex h-20 items-center space-x-2 rounded-xl bg-base-300 p-2"
	>
		<ToolButton icon={IconArrowBackUp} label="Undo" action={undo} />
		<ToolButton icon={IconArrowForwardUp} label="Redo" action={redo} />
		<ToolButton icon={IconTrash} label="Delete All" action={deleteAll} />
	</div>
	<div id="graph-panel" class="h-full flex-1 bg-base-200"></div>
</div>
