import { describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import ElasticityInputField from './ElasticityInputField.svelte';

const setup = async (props: { value?: string; allowNegative?: boolean } = {}) => {
	await render(ElasticityInputField, { label: 'price', value: '0', ...props });
	return document.querySelector<HTMLInputElement>('input[name="price"]')!;
};

describe('ElasticityInputField', () => {
	it('shows the label and value', async () => {
		const input = await setup({ value: '12' });
		await expect.element(page.getByText('price', { exact: true })).toBeVisible();
		await expect.element(input).toHaveValue('12');
	});

	it.each(['0', '12', '12.5', '12.', '.5'])('accepts "%s"', async (value) => {
		const input = await setup({ value });
		expect(input.validity.patternMismatch).toBe(false);
	});

	it.each(['abc', '.', '1.2.3', '-1'])('rejects "%s" by default', async (value) => {
		const input = await setup({ value });
		expect(input.validity.patternMismatch).toBe(true);
	});

	it('accepts a negative number when allowed', async () => {
		const input = await setup({ value: '-1', allowNegative: true });
		expect(input.validity.patternMismatch).toBe(false);
	});

	// The slope and intercept are filled in by toInputString, which can produce "1e-7"
	it('accepts the exponent notation that the calculator fills in', async () => {
		const input = await setup({ value: '1e-7', allowNegative: true });
		expect(input.validity.patternMismatch).toBe(false);
	});
});
