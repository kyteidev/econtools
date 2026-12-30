<script lang="ts">
	import {
		IconArrowBackUp,
		IconArrowForwardUp,
		IconArrowUpRightCircle,
		IconHandStop,
		IconHome,
		IconLine,
		IconMarquee,
		IconPlus,
		IconPoint,
		IconPointer2,
		IconTextSize,
		IconTrash,
		IconVectorSpline
	} from '@tabler/icons-svelte';
	import ToolButton from './ToolButton.svelte';
	import BucketDroplet from '@tabler/icons-svelte/icons/bucket-droplet';
	import Eraser from '@tabler/icons-svelte/icons/eraser';
	import { resolve } from '$app/paths';
	import Button from '../ui/Button.svelte';
	import Dialog from '../ui/Dialog.svelte';
	import ColorPicker from 'svelte-awesome-color-picker';
	import { cubicInOut } from 'svelte/easing';
	import { scale } from 'svelte/transition';
	import { flip } from 'svelte/animate';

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
		{ type: 'select', label: 'Select (S)', icon: IconPointer2 },
		{ type: 'pan', label: 'Pan (G)', icon: IconHandStop },
		{ type: 'erase', label: 'Erase (E)', icon: Eraser },
		{ type: 'marquee', label: 'Marquee (M)', icon: IconMarquee },
		{ type: 'line', label: 'Line (L)', icon: IconLine },
		{ type: 'arrow', label: 'Arrow (A)', icon: IconArrowUpRightCircle },
		{ type: 'curve', label: 'Curve (C)', icon: IconVectorSpline },
		{ type: 'point', label: 'Point (P)', icon: IconPoint },
		{ type: 'label', label: 'Label (T)', icon: IconTextSize },
		{ type: 'shade', label: 'Shade (F)', icon: BucketDroplet }
	];

	// settings
	const MIN_LENGTH = 5;
	const MIN_ZOOM = 0.25;
	const MAX_ZOOM = 4;
	const AXIS_OFFSET = 100;
	const AXIS_LABEL_OFFSET = 20;
	const LINE_THICKNESS = 3;

	// camera and grid
	const WIDTH = 1000;
	const HEIGHT = 700;
	const GRID_SIZE = 10;
	const DEFAULT_ZOOM = 0.75;
	let camera = $state({
		x: (-WIDTH / 2) * DEFAULT_ZOOM,
		y: (-HEIGHT / 2) * DEFAULT_ZOOM,
		zoom: DEFAULT_ZOOM
	});
	let lastPos: { x: number; y: number } | null = null;

	// tool stuff
	let currentTool = $state<Tool>('select');
	let panning = $state<boolean>(false);
	let drawing = $state<boolean>(false);

	// shape stuff¶
	let shapes = $state<Shape[]>([]);
	let draftShape = $state<Shape | null>(null);
	let pastShapes = $state<Shape[][]>([]);
	let futureShapes = $state<Shape[][]>([]);
	let shapeId = 0;

	// colors!!!!!
	// the default colors are from tailwind's default color palette
	// tailwind is licensed under the MIT license, which can be found here: https://raw.githubusercontent.com/tailwindlabs/tailwindcss/refs/heads/main/LICENSE
	// im not sure if i need to link to the license if im only taking colors but i'll still link it just in case
	let currentColor = $state<string>('#000000');
	let colorPaletteWidth = $state(0);
	let colorPaletteOpen = $state(false);
	let colorPickerOpen = $state(false);
	let newColor = $state('#000000');
	let colors = $state([
		'#fb2c36',
		'#ff6900',
		'#fd9a00',
		'#efb100',
		'#7ccf00',
		'#00c950',
		'#00bc7d',
		'#00bba7',
		'#00b8db',
		'#00a6f4',
		'#2b7fff',
		'#615fff',
		'#8e51ff',
		'#ad46ff',
		'#e12afb',
		'#f6339a',
		'#ff2056',
		'#62748e',
		'#000000'
	]);

	// cursor stuff yeah
	const toolCursors: Partial<Record<Tool, string>> = {
		pan: 'cursor-grab',
		line: 'cursor-crosshair',
		arrow: 'cursor-crosshair',
		curve: 'cursor-crosshair',
		point: 'cursor-crosshair',
		label: 'cursor-text'
	};
	let cursor = $derived(
		panning ? 'cursor-grabbing' : (toolCursors[currentTool] ?? 'cursor-default')
	);
	let cursorX = $state(0);
	let cursorY = $state(0);

	// states for dialogs
	let confirmingDelete = $state(false);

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

	const screenPoint = (e: MouseEvent & { currentTarget: SVGSVGElement }): Point => {
		const box = e.currentTarget.getBoundingClientRect();
		return [e.clientX - box.left - box.width / 2, e.clientY - box.top - box.height / 2];
	};

	const screenToGrid = ([x, y]: Point): Point => {
		const xPos = Math.round((x - camera.x) / camera.zoom / GRID_SIZE) * GRID_SIZE;
		const yPos = Math.round((y - camera.y) / camera.zoom / GRID_SIZE) * GRID_SIZE;
		return [xPos, yPos];
	};

	const inBounds = ([x, y]: Point): boolean => {
		return x > 0 && x < WIDTH && y > 0 && y < HEIGHT;
	};

	const onpointerdown = (e: SvgPointer) => {
		panning = e.button === 1 || (e.button === 0 && currentTool === 'pan');
		drawing = e.button === 0 && currentTool === 'line';
		if (!panning && !drawing) return;

		const drawStart = screenToGrid(screenPoint(e));
		if (drawing && !inBounds(drawStart)) {
			drawing = false;
			return;
		}

		e.preventDefault();
		e.currentTarget.setPointerCapture(e.pointerId);

		if (document.activeElement instanceof HTMLElement) {
			document.activeElement.blur();
		}

		if (panning) {
			lastPos = { x: e.clientX, y: e.clientY };
		} else {
			draftShape = {
				id: shapeId++,
				type: 'line',
				points: [drawStart, drawStart],
				color: currentColor
			};
		}
	};

	const onpointerup = () => {
		if (draftShape) {
			const [[x1, y1], [x2, y2]] = draftShape.points;
			const shapeLength = Math.hypot(x2 - x1, y2 - y1);
			if (shapeLength >= MIN_LENGTH) {
				commit();
				shapes.push(draftShape);
			}
		}
		onpointercancel();
	};

	const onpointercancel = () => {
		lastPos = null;
		panning = false;
		drawing = false;
		draftShape = null;
	};

	const onpointermove = (e: SvgPointer) => {
		// store cursor position
		[cursorX, cursorY] = screenToGrid(screenPoint(e));

		if (panning && lastPos) {
			camera.x += e.clientX - lastPos.x;
			camera.y += e.clientY - lastPos.y;
			lastPos = { x: e.clientX, y: e.clientY };
		} else if (drawing && draftShape) {
			draftShape.points[1] = screenToGrid(screenPoint(e));
		}
	};

	const onwheel = (e: WheelEvent & { currentTarget: SVGSVGElement }) => {
		e.preventDefault();

		const [x, y] = screenPoint(e);

		const zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, camera.zoom * Math.exp(-e.deltaY * 0.002)));
		const zoom_ratio = zoom / camera.zoom;

		camera = { x: x - (x - camera.x) * zoom_ratio, y: y - (y - camera.y) * zoom_ratio, zoom };
	};

	const onkeydown = (e: KeyboardEvent) => {
		// dont trigger shortcuts in text fields
		if (
			e.target instanceof Element &&
			e.target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')
		)
			return;

		const key = e.key.toLowerCase();
		if (e.ctrlKey || e.metaKey) {
			// undo and redo
			if (key === 'z') {
				if (e.shiftKey) {
					redo();
				} else {
					undo();
				}
			}
		} else {
			// for quickly selecting a tool
			switch (key) {
				case 's':
					currentTool = 'select';
					break;
				case 'g':
					currentTool = 'pan';
					break;
				case 'e':
					currentTool = 'erase';
					break;
				case 'm':
					currentTool = 'marquee';
					break;
				case 'l':
					currentTool = 'line';
					break;
				case 'a':
					currentTool = 'arrow';
					break;
				case 'c':
					currentTool = 'curve';
					break;
				case 'p':
					currentTool = 'point';
					break;
				case 't':
					currentTool = 'label';
					break;
				case 'f':
					currentTool = 'shade';
					break;
			}
		}
	};

	const addColor = () => {
		newColor = currentColor;
		colorPickerOpen = !colorPickerOpen;
	};

	const confirmColor = () => {
		if (colors.includes(newColor)) return;

		colors.push(newColor);
		currentColor = newColor;
		colorPickerOpen = false;
	};

	const removeColor = (color?: string) => {
		if (colors.length === 1) return;

		if (color && currentColor !== color) {
			colors = colors.filter((c) => c !== color);
			return;
		}

		const colorIndex = colors.indexOf(currentColor);
		colors.splice(colorIndex, 1);
		currentColor = colors[colorIndex - 1];
	};
</script>

<svelte:window {onkeydown} />
<div class="flex h-full w-full flex-col">
	<header
		class="flex h-16 w-full items-center justify-between space-x-4 border-b-2 border-base-200 p-4 text-center"
	>
		<div class="flex min-w-0 flex-1 items-center space-x-2">
			<a
				class="flex h-12 w-12 items-center justify-center rounded-xl bg-base-300 text-center align-middle transition duration-200 ease-in-out hover:bg-base-200"
				href={resolve('/')}
			>
				<IconHome size="32" />
			</a>
			<input
				id="graph-title"
				type="text"
				placeholder="untitled graph"
				class="field-sizing-content max-w-full min-w-0 rounded-xl p-2 text-xl transition duration-200 ease-in-out hover:bg-base-200 focus:bg-base-200 focus:ring-2 focus:outline-none"
				onblur={(e) => (e.currentTarget.scrollLeft = 0)}
			/>
		</div>
		<div class="text-sm">
			<Button
				text="export..."
				label="Export..."
				classes="bg-primary hover:bg-primary-hover active:bg-primary"
				action={() => {}}
			/>
		</div>
	</header>

	<!-- main area -->
	<div
		class="relative flex flex-1 bg-base-200"
		style="min-height: 100% - calc(var(--spacing) * 16);"
	>
		<!-- list of tools -->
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

		<!-- color switcher -->
		<div
			id="color-panel"
			class="absolute bottom-2 left-24 flex h-20 items-center overflow-hidden rounded-xl bg-base-300 p-2"
		>
			<button
				aria-label="Color picker"
				title="Color picker"
				class="size-16 max-h-16 min-h-16 max-w-16 min-w-16 rounded-xl border-2 border-base-100 p-2 hover:cursor-pointer hover:border-content active:border-base-100 {!colorPickerOpen
					? 'transition duration-200 ease-in-out'
					: ''}"
				style="background-color: {colorPickerOpen ? newColor : currentColor};"
				onclick={() => {
					colorPaletteOpen = !colorPaletteOpen;
				}}
			></button>
			<div
				class="grid shrink-0 transition-[width] duration-200 ease-in-out"
				style="width: {colorPaletteOpen ? colorPaletteWidth : 0}px;"
				inert={!colorPaletteOpen}
			>
				<div class="w-max" bind:clientWidth={colorPaletteWidth}>
					<div class="grid grid-flow-col grid-rows-2 gap-2 pl-2">
						{#each colors as color (color)}
							{const removable = $derived(currentColor === color && colors.length > 1)}
							<button
								aria-label={color}
								title={color}
								class="group flex size-6 items-center justify-center rounded-xl border-2 p-2 transition-colors duration-200 ease-in-out hover:cursor-pointer hover:border-content active:border-base-100 {currentColor ===
								color
									? 'border-content'
									: 'border-base-100'}"
								style="background-color: {color};"
								animate:flip={{ duration: 200 }}
								transition:scale={{ duration: 200, start: 0.9 }}
								onclick={() => {
									if (removable) {
										removeColor(color);
									} else {
										currentColor = color;
									}
								}}
								oncontextmenu={(e) => {
									e.preventDefault();
									removeColor(color);
								}}
							>
								{#if removable}
									<div
										class="opacity-0 transition duration-200 ease-in-out group-hover:opacity-100"
									>
										<IconTrash size="12" />
									</div>
								{/if}
							</button>
						{/each}

						<!-- button to add color -->
						<button
							aria-label="New color"
							title="New color..."
							class="flex size-6 items-center justify-center rounded-xl border-2 border-base-100 bg-base-100 transition duration-200 ease-in-out hover:cursor-pointer hover:border-content active:border-base-100"
							onclick={addColor}
						>
							<IconPlus />
						</button>
					</div>
				</div>
			</div>
		</div>

		<!-- color picker (needs to be absolute positioned) -->
		{#if colorPaletteOpen && colorPickerOpen}
			<div
				class="absolute bottom-24 left-24 flex flex-col items-center justify-center rounded-xl bg-base-300 py-2"
				transition:scale={{ start: 0.9, duration: 200, easing: cubicInOut }}
			>
				<div
					style="
						--cp-bg-color: var(--color-base-200);
						--cp-border-color: var(--color-base-200);
						--cp-text-color: var(--color-content);
						--cp-input-color: var(--color-base-100);
						--cp-button-hover-color: var(--color-base-50);
						--focus-color: var(--color-content);
					"
				>
					<ColorPicker bind:hex={newColor} isDialog={false} isAlpha={false} />
				</div>
				<div class="flex w-full gap-2 px-2">
					<Button
						classes="w-full"
						text="cancel"
						label="Cancel"
						action={() => {
							colorPickerOpen = false;
						}}
					/>
					<Button
						classes="w-full bg-primary hover:bg-primary-hover"
						text="add color"
						label="Add color"
						action={confirmColor}
					/>
				</div>
			</div>
		{/if}

		<!-- tools -->
		<div
			id="controls-panel"
			class="absolute right-2 bottom-2 flex h-20 items-center space-x-2 rounded-xl bg-base-300 p-2"
		>
			<ToolButton
				icon={IconArrowBackUp}
				label="Undo (Ctrl/Cmd+Z)"
				disabled={pastShapes.length === 0}
				action={undo}
			/>
			<ToolButton
				icon={IconArrowForwardUp}
				label="Redo (Ctrl/Cmd+Shift+Z)"
				disabled={futureShapes.length === 0}
				action={redo}
			/>
			<ToolButton icon={IconTrash} label="Delete All" action={() => (confirmingDelete = true)} />
		</div>

		<!-- graph itself -->
		<div id="graph-panel" class="h-full flex-1 overflow-hidden bg-base-200">
			<svg
				class="block h-full w-full touch-none select-none {cursor}"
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
						<!-- grid pattern -->
						<defs>
							<pattern
								id="grid-small"
								width={GRID_SIZE}
								height={GRID_SIZE}
								patternUnits="userSpaceOnUse"
							>
								<path
									class="stroke-gray-500"
									d="M {GRID_SIZE} 0 H 0 V {GRID_SIZE}"
									fill="none"
									opacity="0.25"
								/>
							</pattern>
							<pattern
								id="grid-big"
								width={GRID_SIZE * 5}
								height={GRID_SIZE * 5}
								patternUnits="userSpaceOnUse"
							>
								<path
									class="stroke-black"
									d="M {GRID_SIZE * 5} 0 H 0 V {GRID_SIZE * 5}"
									fill="none"
									opacity="0.5"
								/>
							</pattern>
						</defs>
						<rect width={WIDTH} height={HEIGHT} fill="white" />
						<rect width={WIDTH} height={HEIGHT} fill="url(#grid-big)" />
						<rect width={WIDTH} height={HEIGHT} fill="url(#grid-small)" />

						<!-- axes -->
						<line
							x1={AXIS_OFFSET}
							y1={HEIGHT - AXIS_OFFSET}
							x2={WIDTH - AXIS_OFFSET}
							y2={HEIGHT - AXIS_OFFSET}
							stroke="black"
							stroke-width={LINE_THICKNESS}
							stroke-linecap="round"
						/>
						<line
							x1={AXIS_OFFSET}
							y1={AXIS_OFFSET}
							x2={AXIS_OFFSET}
							y2={HEIGHT - AXIS_OFFSET}
							stroke="black"
							stroke-width={LINE_THICKNESS}
							stroke-linecap="round"
						/>
						<text x={AXIS_OFFSET - AXIS_LABEL_OFFSET} y={AXIS_OFFSET + AXIS_LABEL_OFFSET}>P</text>
						<text
							x={WIDTH - (AXIS_OFFSET + AXIS_LABEL_OFFSET)}
							y={HEIGHT - (AXIS_OFFSET - AXIS_LABEL_OFFSET)}
						>
							Q
						</text>
						<text
							x={AXIS_OFFSET - AXIS_LABEL_OFFSET}
							y={HEIGHT - (AXIS_OFFSET - AXIS_LABEL_OFFSET)}
						>
							0
						</text>

						<!-- shape rendering -->
						{#each draftShape ? [...shapes, draftShape] : shapes as shape (shape.id)}
							<polyline
								points={shape.points.join(' ')}
								fill="none"
								stroke={shape.color}
								stroke-width={LINE_THICKNESS}
								stroke-linecap="round"
							/>
						{/each}

						<!-- other stuff like QOL stuff idk -->
						{#if ['line', 'arrow', 'curve', 'point'].includes(currentTool) && inBounds( [cursorX, cursorY] )}
							<line
								x1="0"
								y1={cursorY}
								x2={WIDTH}
								y2={cursorY}
								stroke="black"
								stroke-width="1"
								stroke-dasharray="5 5"
							/>
							<line
								x1={cursorX}
								y1="0"
								x2={cursorX}
								y2={HEIGHT}
								stroke="black"
								stroke-width="1"
								stroke-dasharray="5 5"
							/>
							<circle
								cx={cursorX}
								cy={cursorY}
								r="8"
								fill="none"
								stroke={currentColor}
								stroke-width="3"
							/>
							<circle cx={cursorX} cy={cursorY} r="2" fill={currentColor} />
						{/if}
					</g>
				</svg>
			</svg>
		</div>
	</div>
</div>

<Dialog
	bind:open={confirmingDelete}
	title="Are you sure you want to delete everything?"
	okText="Delete"
	okColor="bg-error hover:bg-error-hover"
	okAction={deleteAll}
/>
