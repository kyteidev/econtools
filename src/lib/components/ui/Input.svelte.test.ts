import { describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import Input from './Input.svelte';

const setup = async (props = {}) => {
	const screen = await render(Input, { name: 'price', size: 'w-full', value: '', ...props });
	const input = document.querySelector<HTMLInputElement>('input')!;
	return { screen, input };
};

const numeric = { pattern: String.raw`\d+`, errorMessage: 'please enter a valid number' };
const error = () => page.getByText(numeric.errorMessage, { exact: true });

const typeAndLeave = async (input: HTMLInputElement, value: string) => {
	await userEvent.fill(input, value);
	input.blur();
};

describe('Input', () => {
	it('uses the name as its accessible name', async () => {
		const { input } = await setup();
		await expect.element(input).toHaveAccessibleName('price');
	});

	it('updates the bound value when typing', async () => {
		const state = { value: '' };
		// rendered directly, because spreading props in setup would drop the setter
		await render(Input, {
			name: 'price',
			size: 'w-full',
			get value() {
				return state.value;
			},
			set value(next: string) {
				state.value = next;
			}
		});
		const input = document.querySelector<HTMLInputElement>('input')!;
		await userEvent.fill(input, '12');
		expect(state.value).toBe('12');
	});

	it('does not show an error before the field is left', async () => {
		const { input } = await setup(numeric);
		await userEvent.fill(input, 'abc');
		await expect.element(error()).not.toBeInTheDocument();
	});

	it('shows the custom message for a pattern mismatch', async () => {
		const { input } = await setup(numeric);
		await typeAndLeave(input, 'abc');
		await expect.element(error()).toBeVisible();
		await expect.element(input).toHaveAttribute('aria-invalid', 'true');
	});

	it('clears the error once the typed value is valid', async () => {
		const { input } = await setup(numeric);
		await typeAndLeave(input, 'abc');
		await userEvent.fill(input, '5');
		await expect.element(error()).not.toBeInTheDocument();
		await expect.element(input).not.toHaveAttribute('aria-invalid');
	});

	it('clears the error when the app fills in a valid value', async () => {
		const { screen, input } = await setup(numeric);
		await typeAndLeave(input, 'abc');
		await screen.rerender({ value: '5' });
		await expect.element(input).toHaveValue('5');
		await expect.element(error()).not.toBeInTheDocument();
	});

	it('shows the browser message, lowercased and without punctuation, when required', async () => {
		const { input } = await setup({ required: true });
		input.focus();
		input.blur();
		const expected = input.validationMessage.toLowerCase().replace(/\p{P}/gu, '');
		await expect.element(page.getByText(expected, { exact: true })).toBeVisible();
	});

	it('shows the error when validity is checked, as on form submit', async () => {
		const { input } = await setup({ ...numeric, value: 'abc' });
		expect(input.checkValidity()).toBe(false);
		await expect.element(error()).toBeVisible();
	});

	it('limits typing to maxLength', async () => {
		const { input } = await setup({ maxLength: 3 });
		await userEvent.type(input, '12345');
		await expect.element(input).toHaveValue('123');
	});

	it('flags a value shorter than minLength', async () => {
		const { input } = await setup({ minLength: 3 });
		await userEvent.type(input, '1');
		input.blur();
		await expect.element(input).toHaveAttribute('aria-invalid', 'true');
	});
});
