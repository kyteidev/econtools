<script lang="ts">
	import {
		IconArrowBackUp,
		IconArrowForwardUp,
		IconArrowUpRightCircle,
		IconHandStop,
		IconHome,
		IconLine,
		IconMarquee,
		IconPoint,
		IconPointer2,
		IconSettings,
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
	import ColorSwitcherButton from './color-switcher/ColorSwitcherButton.svelte';
	import ColorPalette from './color-switcher/ColorPalette.svelte';
	import ColorPicker from './color-switcher/ColorPicker.svelte';
	import QuickSettings from './settings/QuickSettings.svelte';
	import { settingsManager } from '#lib/managers/settings.svelte.ts';
	import GraphMarkings from './GraphMarkings.svelte';
	import { fade, scale } from 'svelte/transition';
	import { cubicInOut } from 'svelte/easing';
	import { clamp } from '#lib/scripts/helper.svelte.ts';
	import FullSettings from './settings/FullSettings.svelte';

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
	type Shape = { id: number; type: Tool; points: Point[]; color: string };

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
	const MIN_ZOOM = 0.25;
	const MAX_ZOOM = 4;
	const MIN_LINE_LENGTH = 20;
	const LINE_THICKNESS = 3;
	const SELECT_LINE_THICKNESS = 16;
	const DEFAULT_BEND = 0.3;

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
	let dragging = $state(false);

	// shape stuff¶
	let shapes = $state<Shape[]>([]);
	let draftShape = $state<Shape | null>(null);
	let pastShapes = $state<Shape[][]>([]);
	let futureShapes = $state<Shape[][]>([]);
	let shapeId = 0;

	let selectedId = $state<number | null>(null);
	let selectedShape = $derived(shapes.find((shape) => shape.id === selectedId));
	let draggedShape: { shape: Shape; handle: number | null; startPos: Point } | null = null;

	// arrows
	const ARROW_SIZE = 4;
	const ARROW_REF_X = 7;
	const ARROW_OVERHANG = ((10 - ARROW_REF_X) / 10) * ARROW_SIZE * LINE_THICKNESS;

	// colors!!!!!
	// the default colors are from tailwind's default color palette
	// tailwind is licensed under the MIT license, which can be found here: https://raw.githubusercontent.com/tailwindlabs/tailwindcss/refs/heads/main/LICENSE
	// im not sure if i need to link to the license if im only taking colors but i'll still link it just in case
	let currentColor = $state<string>('#000000');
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
		panning
			? 'cursor-grabbing'
			: dragging
				? 'cursor-move'
				: (toolCursors[currentTool] ?? 'cursor-default')
	);
	let cursorX = $state(0);
	let cursorY = $state(0);

	// states for dialogs and panels and stuff
	let confirmingDelete = $state(false);
	let quickSettingsOpen = $state(false);
	let fullSettingsOpen = $state(false);

	// shape history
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

	// coordinates and conversion
	const screenPoint = (e: MouseEvent & { currentTarget: SVGSVGElement }): Point => {
		const box = e.currentTarget.getBoundingClientRect();
		return [e.clientX - box.left - box.width / 2, e.clientY - box.top - box.height / 2];
	};

	const screenToGrid = ([x, y]: Point): Point => {
		let grid_size = GRID_SIZE;
		if (!settingsManager.settings.snapToGrid) {
			grid_size = 1.0;
		}

		const xPos = Math.round((x - camera.x) / camera.zoom / grid_size) * grid_size;
		const yPos = Math.round((y - camera.y) / camera.zoom / grid_size) * grid_size;
		return [xPos, yPos];
	};

	const inBounds = ([x, y]: Point): boolean => {
		return x >= 0 && x <= WIDTH && y >= 0 && y <= HEIGHT;
	};

	// drawing
	const startDrag = (e: SvgPointer) => {
		const target = e.target as Element;
		const shapeId = target.getAttribute('data-shape-id');
		let handle: string | number | null = target.getAttribute('data-handle');

		if (handle !== null) {
			handle = Number(handle);
		} else if (shapeId !== null) {
			selectedId = Number(shapeId);
		} else {
			// clicked on blank part
			selectedId = null;
			return;
		}

		// this shit should never be undefined
		const shape = shapes.find((shape) => shape.id === selectedId);
		if (!shape) return; // include this to make typescript happy

		e.preventDefault();
		e.currentTarget.setPointerCapture(e.pointerId);
		if (document.activeElement instanceof HTMLElement) {
			document.activeElement.blur();
		}

		draggedShape = {
			shape: $state.snapshot(shape),
			startPos: screenToGrid(screenPoint(e)),
			handle: handle
		};
	};

	const handleDrag = (e: SvgPointer) => {
		if (!draggedShape) return;

		const [startX, startY] = draggedShape.startPos;
		const originalShape = draggedShape.shape;
		const handle = draggedShape.handle;

		const [mouseX, mouseY] = screenToGrid(screenPoint(e));
		let [offsetX, offsetY] = [mouseX - startX, mouseY - startY];

		const renderedShape = shapes.find((shape) => shape.id === originalShape.id);
		if (!renderedShape) return;

		// make sure shape doesnt go out of bounds
		const movedPoints = handle === null ? originalShape.points : [originalShape.points[handle]];
		const movedX = movedPoints.map((point) => point[0]);
		const movedY = movedPoints.map((point) => point[1]);

		offsetX = clamp(offsetX, -Math.min(...movedX), WIDTH - Math.max(...movedX));
		offsetY = clamp(offsetY, -Math.min(...movedY), HEIGHT - Math.max(...movedY));

		const newPoints = originalShape.points.map(([originalX, originalY], handleIndex): Point => {
			if (handle === null || handleIndex === handle) {
				return [originalX + offsetX, originalY + offsetY];
			} else {
				return [originalX, originalY];
			}
		});
		renderedShape.points = newPoints;
	};

	const finishDrag = () => {
		if (!draggedShape) return;

		const originalShape = draggedShape.shape;
		const currentShapes = $state.snapshot(shapes);
		const movedShape = currentShapes.find((shape) => shape.id === originalShape.id);

		// needs to compare values of movedShape.points and originalShape.points
		if (movedShape && String(movedShape.points) !== String(originalShape.points)) {
			pastShapes.push(
				currentShapes.map((shape) => (shape.id === originalShape.id ? originalShape : shape))
			);
			futureShapes = [];
		}
		draggedShape = null;
	};

	const cancelAction = () => {
		lastPos = null;
		panning = false;
		drawing = false;
		draftShape = null;
		dragging = false;

		if (draggedShape) {
			// why the fuck does assigning draggedShape to another variable work but directly accessing it can return null value?????
			// gotta make typescript happy i guess
			const originalShape = draggedShape.shape;
			const shape = shapes.find((shape) => shape.id === originalShape.id);
			if (shape) {
				shape.points = originalShape.points;
			}
			draggedShape = null;
		}
	};

	const processShape = (shape: Shape): Point[] => {
		if (shape.type !== 'arrow') {
			return shape.points;
		}

		// shorten line a bit to make space for the arrow
		const [[x1, y1], [x2, y2]] = shape.points;
		const lengthX = x2 - x1;
		const lengthY = y2 - y1;
		const length = Math.hypot(lengthX, lengthY);
		if (length === 0) {
			return shape.points;
		}

		const lengthRatio = (length - ARROW_OVERHANG) / length;

		return [
			[x1, y1],
			[x1 + lengthX * lengthRatio, y1 + lengthY * lengthRatio]
		];
	};

	const shapePath = (shape: Shape): string => {
		const [start, ...rest] = processShape(shape);
		const command = shape.type === 'curve' ? 'Q' : 'L';
		return `M ${start.join(' ')} ${command} ${rest.flat().join(' ')}`;
	};

	// events
	const onpointerdown = (e: SvgPointer) => {
		dragging = currentTool === 'select' && e.button === 0;
		if (dragging) {
			startDrag(e);
			return;
		}

		panning = e.button === 1 || (e.button === 0 && currentTool === 'pan');

		let drawTool = null;
		if (['line', 'arrow', 'curve'].includes(currentTool)) {
			drawTool = currentTool;
		}
		drawing = e.button === 0 && drawTool != null;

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
		} else if (drawTool) {
			draftShape = {
				id: shapeId++,
				type: drawTool,
				points: drawTool === 'curve' ? [drawStart, drawStart, drawStart] : [drawStart, drawStart],
				color: currentColor
			};
		}
	};

	const onpointerup = () => {
		if (dragging) {
			finishDrag();
		}

		if (draftShape) {
			const [x1, y1] = draftShape.points[0];
			const [x2, y2] = draftShape.points[draftShape.points.length - 1];
			const shapeLength = Math.hypot(x2 - x1, y2 - y1);
			if (shapeLength >= MIN_LINE_LENGTH) {
				commit();
				shapes.push(draftShape);

				// immediately show handles after finishing curve draw
				if (draftShape.type === 'curve') {
					selectedId = draftShape.id;
					currentTool = 'select';
				}
			}
		}
		cancelAction();
	};

	const onpointercancel = () => {
		cancelAction();
	};

	const onpointermove = (e: SvgPointer) => {
		// cancel draw if pressing RMB
		if ((drawing || dragging) && e.button === 2) {
			e.preventDefault();
			cancelAction();
			return;
		}

		// store cursor position
		[cursorX, cursorY] = screenToGrid(screenPoint(e));

		if (dragging) {
			handleDrag(e);
			return;
		}

		if (panning && lastPos) {
			camera.x += e.clientX - lastPos.x;
			camera.y += e.clientY - lastPos.y;
			lastPos = { x: e.clientX, y: e.clientY };
		} else if (drawing && draftShape) {
			const [x, y] = screenToGrid(screenPoint(e));
			const endPoint: Point = [Math.max(0, Math.min(WIDTH, x)), Math.max(0, Math.min(HEIGHT, y))];

			if (draftShape.type !== 'curve') {
				draftShape.points[1] = endPoint;
			} else {
				// if shape is a curve, also store its control point
				const startPoint = draftShape.points[0];

				// control point position is halfway between start and end pos
				// apply a small curve if the setting is on
				let controlPoint: Point;
				const [midX, midY] = [(startPoint[0] + endPoint[0]) / 2, (startPoint[1] + endPoint[1]) / 2];
				if (!settingsManager.settings.applyCurve) {
					controlPoint = [midX, midY];
				} else {
					let offsetX = -(endPoint[1] - startPoint[1]) * DEFAULT_BEND;
					let offsetY = (endPoint[0] - startPoint[0]) * DEFAULT_BEND;

					// make sure control point is always below curve
					if (offsetY < 0) {
						offsetX *= -1;
						offsetY *= -1;
					}

					controlPoint = [midX + offsetX, midY + offsetY];
				}

				draftShape.points = [startPoint, controlPoint, endPoint];
			}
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
		if (dragging && key === 'escape') {
			cancelAction();
			return;
		}

		if (e.ctrlKey || e.metaKey) {
			// undo and redo
			if (key === 'z') {
				if (dragging) {
					cancelAction();
					return;
				}

				if (e.shiftKey && !dragging) {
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
		currentColor = colors[Math.max(0, colorIndex - 1)];
	};
</script>

<svelte:window {onkeydown} />
<div class="flex h-full w-full flex-col">
	<header
		class="flex h-16 w-full items-center justify-between gap-4 border-b-2 border-base-200 p-2 text-center"
	>
		<!-- components on the left side -->
		<div class="flex min-w-0 flex-1 items-center space-x-2">
			<a
				class="flex h-12 w-12 items-center justify-center rounded-xl bg-base-300 text-center align-middle transition duration-200 ease-in-out hover:bg-base-200 focus:outline-0 focus-visible:ring-2 focus-visible:ring-content active:bg-base-300"
				href={resolve('/')}
			>
				<IconHome size="32" />
			</a>
			<input
				id="graph-title"
				type="text"
				placeholder="untitled graph"
				class="field-sizing-content max-w-full min-w-0 rounded-xl p-2 text-xl transition duration-200 ease-in-out hover:bg-base-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-content"
				onblur={(e) => (e.currentTarget.scrollLeft = 0)}
			/>
		</div>

		<!-- components on the right side -->
		<div class="flex gap-2 text-lg">
			<Button
				title="Quick settings"
				classes="size-12"
				defaultPadding={false}
				action={() => {
					quickSettingsOpen = !quickSettingsOpen;
				}}
			>
				<IconSettings size="24" />
			</Button>
			<Button
				text="export..."
				title="Export..."
				classes="bg-primary hover:bg-primary-hover active:bg-primary max-h-12 h-12"
				action={() => {}}
			/>
		</div>
	</header>

	<!-- main area -->
	<div
		class="relative flex flex-1 bg-base-300"
		style="min-height: calc(100% - var(--spacing) * 16);"
	>
		<!-- quick settings panel -->
		{#if quickSettingsOpen}
			<div class="absolute top-2 right-2">
				<QuickSettings bind:quickSettingsOpen bind:fullSettingsOpen />
			</div>
		{/if}

		<!-- list of tools -->
		<div
			id="tools-panel"
			class="absolute m-2 flex w-20 scrollbar-none flex-col items-center space-y-2 overflow-auto rounded-xl bg-base-200 p-2"
			style="height: calc(100% - var(--spacing) * 4)"
		>
			{#each tools as tool (tool.type)}
				<ToolButton
					icon={tool.icon}
					title={tool.label}
					selected={currentTool === tool.type}
					action={() => (currentTool = tool.type)}
				/>
			{/each}
		</div>

		<!-- bottom "bar" containing color switcher and the undo, redo, and delete all buttons -->
		<div
			class="pointer-events-none absolute right-2 bottom-2 left-24 flex flex-wrap items-end gap-2"
		>
			<!-- color switcher -->
			<div
				id="color-panel"
				class="pointer-events-auto flex h-20 items-center overflow-hidden rounded-xl bg-base-200 p-2"
			>
				<ColorSwitcherButton bind:colorPaletteOpen {colorPickerOpen} {newColor} {currentColor} />
				<ColorPalette bind:currentColor bind:colorPaletteOpen {colors} {addColor} {removeColor} />
			</div>

			<!-- color picker (needs to be absolute positioned) -->
			{#if colorPaletteOpen && colorPickerOpen}
				<div class="pointer-events-auto absolute bottom-full left-0 mb-2">
					<ColorPicker bind:colorPickerOpen bind:newColor {confirmColor} />
				</div>
			{/if}

			<!-- undo, redo, and delete all -->
			<div
				id="controls-panel"
				class="pointer-events-auto flex h-20 scrollbar-none items-center space-x-2 rounded-xl bg-base-200 p-2"
			>
				<ToolButton
					icon={IconArrowBackUp}
					title="Undo (Ctrl/Cmd+Z)"
					disabled={pastShapes.length === 0}
					action={undo}
				/>
				<ToolButton
					icon={IconArrowForwardUp}
					title="Redo (Ctrl/Cmd+Shift+Z)"
					disabled={futureShapes.length === 0}
					action={redo}
				/>
				<ToolButton icon={IconTrash} title="Delete All" action={() => (confirmingDelete = true)} />
			</div>
		</div>

		<!-- graph itself -->
		<div id="graph-panel" class="h-full flex-1 overflow-hidden bg-base-300">
			<svg
				class="block h-full w-full touch-none select-none {cursor}"
				role="application"
				aria-label="Graph drawing area"
				{onpointerdown}
				{onpointerup}
				{onpointermove}
				{onpointercancel}
				{onwheel}
				oncontextmenu={(e) => e.preventDefault()}
			>
				<svg x="50%" y="50%" overflow="visible">
					<g transform="translate({camera.x} {camera.y}) scale({camera.zoom})">
						<GraphMarkings
							width={WIDTH}
							height={HEIGHT}
							grid_size={GRID_SIZE}
							arrow_size={ARROW_SIZE}
							line_thickness={LINE_THICKNESS}
						/>

						<!-- shape rendering -->
						{#each draftShape ? [...shapes, draftShape] : shapes as shape (shape.id)}
							{#if shape.type === 'arrow'}
								<marker
									id="shape-arrow-{shape.id}"
									viewBox="0 0 10 10"
									refX={ARROW_REF_X}
									refY="5"
									markerWidth={ARROW_SIZE}
									markerHeight={ARROW_SIZE}
									orient="auto-start-reverse"
								>
									<path d="M 0 0 L 10 5 L 0 10 z" fill={shape.color} />
								</marker>
							{/if}

							<!-- shape itself -->
							<path
								d={shapePath(shape)}
								fill="none"
								stroke={shape.color}
								stroke-width={LINE_THICKNESS}
								stroke-linecap="round"
								marker-end={shape.type === 'arrow' ? `url(#shape-arrow-${shape.id})` : undefined}
							/>

							<!-- makes it easier to click shapes -->
							{#if currentTool === 'select'}
								<path
									data-shape-id={shape.id}
									d={shapePath(shape)}
									fill="none"
									stroke-width={SELECT_LINE_THICKNESS / camera.zoom}
									stroke-linecap="round"
									class="transition-base cursor-move stroke-primary
									{selectedShape && selectedShape.id === shape.id ? 'opacity-25' : 'opacity-0'}"
								/>
							{/if}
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
								r={9 / camera.zoom}
								fill="none"
								stroke={currentColor}
								stroke-width={3 / camera.zoom}
							/>
							<circle cx={cursorX} cy={cursorY} r={3 / camera.zoom} fill={currentColor} />
						{/if}

						<!-- dash lines for control point of curve -->
						{#if currentTool === 'select' && selectedShape && selectedShape.type === 'curve'}
							<polyline
								transition:fade|global={{ duration: 200, easing: cubicInOut }}
								points={selectedShape.points.join(' ')}
								fill="none"
								stroke-width={1 / camera.zoom}
								stroke-dasharray={5 / camera.zoom}
								class="pointer-events-none stroke-primary"
							/>
						{/if}

						<!-- handle points for shapes -->
						{#if currentTool === 'select' && selectedShape}
							{#each selectedShape.points as [x, y], index (index)}
								<circle
									transition:scale|global={{ start: 0.9, duration: 200, easing: cubicInOut }}
									data-handle={index}
									cx={x}
									cy={y}
									r={SELECT_LINE_THICKNESS / 2 / camera.zoom}
									stroke-width={SELECT_LINE_THICKNESS / 8 / camera.zoom}
									class="transition-base origin-center cursor-move
										  fill-gray-100 stroke-primary transform-fill
									 		hover:fill-primary-hover hover:stroke-primary-hover
									 		active:fill-primary active:stroke-primary
									"
								/>
							{/each}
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

<FullSettings bind:fullSettingsOpen />
