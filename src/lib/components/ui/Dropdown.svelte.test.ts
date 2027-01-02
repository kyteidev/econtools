import { describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import Dropdown from './Dropdown.svelte';

const setup = async (initial = '') => {
	// stands in for a parent using bind:value
	const state = { value: initial };
	await render(Dropdown, {
		size: 'w-44',
		options: ['demand', 'supply'],
		get value() {
			return state.value;
		},
		set value(next: string) {
			state.value = next;
		}
	});
	const trigger = document.querySelector<HTMLButtonElement>('button[aria-expanded]')!;
	return { state, trigger };
};

const option = (name: string) =>
	page.getByRole('listitem').getByRole('button', { name, exact: true });
const list = () => page.getByRole('list');

describe('Dropdown', () => {
	it('starts closed with a placeholder', async () => {
		const { trigger } = await setup();
		await expect.element(trigger).toHaveTextContent('select');
		await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
		await expect.element(list()).not.toBeInTheDocument();
	});

	it('shows the current value', async () => {
		const { trigger } = await setup('supply');
		await expect.element(trigger).toHaveTextContent('supply');
	});

	it('opens and closes from the trigger', async () => {
		const { trigger } = await setup();
		await userEvent.click(trigger);
		await expect.element(trigger).toHaveAttribute('aria-expanded', 'true');
		await expect.element(option('demand')).toBeVisible();
		await userEvent.click(trigger);
		await expect.element(list()).not.toBeInTheDocument();
	});

	it('selects an option, updates the bound value and closes', async () => {
		const { state, trigger } = await setup();
		await userEvent.click(trigger);
		await option('supply').click();
		expect(state.value).toBe('supply');
		await expect.element(trigger).toHaveTextContent('supply');
		await expect.element(list()).not.toBeInTheDocument();
	});

	it('closes on Escape', async () => {
		const { trigger } = await setup();
		await userEvent.click(trigger);
		await userEvent.keyboard('{Escape}');
		await expect.element(list()).not.toBeInTheDocument();
	});

	it('closes on an outside click', async () => {
		const outside = document.body.appendChild(document.createElement('button'));
		outside.textContent = 'outside';
		outside.style.marginTop = '200px';
		const { trigger } = await setup();
		await userEvent.click(trigger);
		await userEvent.click(outside);
		await expect.element(list()).not.toBeInTheDocument();
		outside.remove();
	});

	it('can be used with only the keyboard', async () => {
		const { state, trigger } = await setup();
		trigger.focus();
		await userEvent.keyboard('{Enter}');
		await userEvent.tab();
		await userEvent.keyboard('{Enter}');
		expect(state.value).toBe('demand');
	});
});
