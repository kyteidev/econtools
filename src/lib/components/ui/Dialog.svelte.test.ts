import { describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import Dialog from './Dialog.svelte';

const setup = async (props = {}) => {
	const okAction = vi.fn();
	await render(Dialog, { open: true, title: 'Delete graph?', okAction, ...props });
	return { okAction, dialog: document.querySelector('dialog')! };
};

const button = (name: string) => page.getByRole('button', { name, exact: true });

describe('Dialog', () => {
	it('shows the title, message and default buttons', async () => {
		await setup({ message: 'This cannot be undone.' });
		await expect.element(page.getByRole('heading', { name: 'Delete graph?' })).toBeVisible();
		await expect.element(page.getByText('This cannot be undone.')).toBeVisible();
		await expect.element(button('Cancel')).toBeVisible();
		await expect.element(button('Confirm')).toBeVisible();
	});

	it('accepts custom confirm text', async () => {
		await setup({ okText: 'Delete' });
		await expect.element(button('Delete')).toBeVisible();
	});

	it('runs the action once and closes on confirm', async () => {
		const { okAction, dialog } = await setup();
		await button('Confirm').click();
		expect(okAction).toHaveBeenCalledOnce();
		await expect.poll(() => dialog.open).toBe(false);
	});

	it('closes without running the action on cancel', async () => {
		const { okAction, dialog } = await setup();
		await button('Cancel').click();
		await expect.poll(() => dialog.open).toBe(false);
		expect(okAction).not.toHaveBeenCalled();
	});

	it('closes without running the action on Escape', async () => {
		const { okAction, dialog } = await setup();
		await userEvent.keyboard('{Escape}');
		await expect.poll(() => dialog.open).toBe(false);
		expect(okAction).not.toHaveBeenCalled();
	});
});
