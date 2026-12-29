<script lang="ts">
	import {
		IconArrowBackUp,
		IconArrowForwardUp,
		IconArrowUpRightCircle,
		IconHandStop,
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
		| 'select'
		| 'pan'
		| 'erase'
		| 'marquee'
		| 'line'
		| 'arrow'
		| 'curve'
		| 'point'
		| 'label'
		| 'shade';
	type Point = [x: number, y: number];
	type Shape = { id: number; type: 'line'; points: Point[]; color: string };

	type SvgPointer = PointerEvent & { currentTarget: SVGSVGElement };

	const tools: { type: Tool; label: string; icon: typeof IconLine }[] = [
		{ type: 'select', label: 'Select', icon: IconPointer2 },
		{ type: 'pan', label: 'Pan', icon: IconHandStop },
		{ type: 'erase', label: 'Erase', icon: Eraser },
		{ type: 'marquee', label: 'Marquee', icon: IconMarquee },
		{ type: 'line', label: 'Line', icon: IconLine },
		{ type: 'arrow', label: 'Arrow', icon: IconArrowUpRightCircle },
		{ type: 'curve', label: 'Curve', icon: IconVectorSpline },
		{ type: 'point', label: 'Point', icon: IconPoint },
		{ type: 'label', label: 'Label', icon: IconTextSize },
		{ type: 'shade', label: 'Shade', icon: BucketDroplet }
	];

	// camera and grid
	const WIDTH = 800;
	const HEIGHT = 600;
	const GRID_SIZE = 10;
	let camera = $state({ x: -WIDTH / 2, y: -HEIGHT / 2, zoom: 1.0 });
	let gridId = $props.id();
	let lastPos: { x: number; y: number } | null = null;

	let panning = $state<boolean>(false);

	let currentTool = $state<Tool>('select');

	// shape stuff¶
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

	const screenPoint = (e: SvgPointer): Point => {
		const box = e.currentTarget.getBoundingClientRect();
		return [e.clientX - box.left, e.clientY - box.top];
	};

	const screenToGrid = ([x, y]: Point): Point => {
		return [(x - camera.x) / camera.zoom, (y - camera.y) / camera.zoom];
	};

	const onpointerdown = (e: SvgPointer) => {
		panning = e.button === 1 || (e.button === 0 && currentTool === 'pan');
		if (panning) {
			e.preventDefault();
			e.currentTarget.setPointerCapture(e.pointerId);
			lastPos = { x: e.clientX, y: e.clientY };
		}
	};

	const onpointerup = () => {
		lastPos = null;
		panning = false;
	};

	const onpointermove = (e: SvgPointer) => {
		if (panning && lastPos) {
			camera.x += e.clientX - lastPos.x;
			camera.y += e.clientY - lastPos.y;
			lastPos = { x: e.clientX, y: e.clientY };
		}
	};

	const onpointercancel = () => {
		lastPos = null;
		panning = false;
	};

	const onwheel = (e: WheelEvent & { currentTarget: SVGSVGElement }) => {
		e.preventDefault();

		const box = e.currentTarget.getBoundingClientRect();
		const x = e.clientX - box.left;
		const y = e.clientY - box.top;

		const zoom = Math.min(4, Math.max(0.25, camera.zoom * Math.exp(-e.deltaY * 0.002)));
		const zoom_ratio = zoom / camera.zoom;

		camera = { x: x - (x - camera.x) * zoom_ratio, y: y - (y - camera.y) * zoom_ratio, zoom };
	};
</script>

<div class="relative flex h-full w-full bg-base-200">
	<div
		id="tools-panel"
		class="absolute m-2 flex w-20 scrollbar-none flex-col items-center space-y-2 overflow-auto rounded-xl bg-base-300 p-2"
		style="height: calc(100% - var(--spacing) * 4)"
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
		class="absolute bottom-2 left-24 flex h-20 items-center space-x-2 rounded-xl bg-base-300 p-2"
	>
		<ToolButton icon={IconArrowBackUp} label="Undo" action={undo} />
		<ToolButton icon={IconArrowForwardUp} label="Redo" action={redo} />
		<ToolButton icon={IconTrash} label="Delete All" action={deleteAll} />
	</div>
	<div id="graph-panel" class="h-full flex-1 overflow-hidden bg-base-200">
		<svg
			class="block h-full w-full touch-none select-none {panning
				? 'cursor-grabbing'
				: currentTool === 'pan'
					? 'cursor-grab'
					: 'cursor-default'}"
			role="application"
			aria-label="Graph drawing area"
			{onpointerdown}
			{onpointerup}
			{onpointermove}
			{onpointercancel}
			{onwheel}
		>
			<svg x="50%" y="50%" overflow="visible">
				<g transform="translate({camera.x} {camera.y}) scale({camera.zoom})">
					<defs>
						<pattern id={gridId} width={GRID_SIZE} height={GRID_SIZE} patternUnits="userSpaceOnUse">
							<path
								class="stroke-gray-500"
								d="M {GRID_SIZE} 0 H 0 V {GRID_SIZE}"
								fill="none"
								opacity="0.35"
							/>
						</pattern>
					</defs>
					<rect width={WIDTH} height={HEIGHT} fill="white" />
					<rect width={WIDTH} height={HEIGHT} fill="url(#{gridId})" />

					<line x1="60" y1={HEIGHT - 60} x2={WIDTH - 60} y2={HEIGHT - 60} stroke="black" />
					<line x1="60" y1="60" x2="60" y2={HEIGHT - 60} stroke="black" />
					<text x="40" y="80">P</text>
					<text x={WIDTH - 80} y={HEIGHT - 40}>Q</text>
					<text x="40" y={HEIGHT - 40}>0</text>
				</g>
			</svg>
		</svg>
	</div>
</div>
