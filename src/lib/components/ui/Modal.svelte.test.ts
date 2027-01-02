import { createRawSnippet } from 'svelte';
import { describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import Modal from './Modal.svelte';

const children = createRawSnippet(() => ({
	render: () => '<div style="width: 200px; height: 100px"><p>modal content</p></div>'
}));

const setup = async (open = true) => {
	// stands in for a parent using bind:open
	const state = { open };
	const screen = await render(Modal, {
		size: 'w-96',
		children,
		get open() {
			return state.open;
		},
		set open(next: boolean) {
			state.open = next;
		}
	});
	const dialog = document.querySelector('dialog')!;
	const content = dialog.querySelector('p')!;
	return { screen, state, dialog, content };
};

// a point on the backdrop, well away from the centered dialog
const backdrop = { position: { x: 5, y: 5 } };

describe('Modal', () => {
	it('is closed when open is false', async () => {
		const { dialog } = await setup(false);
		expect(dialog.open).toBe(false);
	});

	it('opens as a modal when open is true', async () => {
		const { dialog } = await setup();
		expect(dialog.matches(':modal')).toBe(true);
	});

	it('closes on Escape and updates open', async () => {
		const { state, dialog } = await setup();
		await userEvent.keyboard('{Escape}');
		await expect.poll(() => state.open).toBe(false);
		expect(dialog.open).toBe(false);
	});

	it('closes on a backdrop click', async () => {
		const { state, dialog } = await setup();
		await userEvent.click(document.body, { ...backdrop, force: true });
		await expect.poll(() => state.open).toBe(false);
		expect(dialog.open).toBe(false);
	});

	it('stays open when the content is clicked', async () => {
		const { state, dialog, content } = await setup();
		await userEvent.click(content);
		expect(dialog.open).toBe(true);
		expect(state.open).toBe(true);
	});

	it('stays open when a drag starts inside and ends on the backdrop', async () => {
		const { dialog, content } = await setup();
		await userEvent.dragAndDrop(content, document.body, {
			targetPosition: { x: 5, y: 5 },
			force: true
		});
		expect(dialog.open).toBe(true);
	});

	it('returns focus to the element that had it before opening', async () => {
		const opener = document.body.appendChild(document.createElement('button'));
		const { screen } = await setup(false);
		opener.focus();
		await screen.rerender({ open: true });
		await userEvent.keyboard('{Escape}');
		await expect.poll(() => document.activeElement).toBe(opener);
		opener.remove();
	});
});
