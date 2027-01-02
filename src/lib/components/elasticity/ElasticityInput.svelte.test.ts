import { describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import ElasticityInput from './ElasticityInput.svelte';

const setup = async (overrides = {}) => {
	await render(ElasticityInput, {
		currentType: 'demand',
		elasticityTypes: ['demand', 'supply', 'income', 'cross-price'],
		currentMethod: 'midpoint',
		methods: ['midpoint', 'simple percentage', 'from % change', 'point elasticity'],
		initialPrice: '0',
		initialQuantity: '0',
		finalPrice: '0',
		finalQuantity: '0',
		initialChangeX: '0',
		initialChangeQ: '0',
		slope: '0',
		intercept: '0',
		showSteps: false,
		showRevenue: false,
		showMagnitude: false,
		...overrides
	});
};

// ElasticityInputField names each input after its label
const find = (label: string) => document.querySelector<HTMLInputElement>(`input[name="${label}"]`);
const field = (label: string) => page.elementLocator(find(label)!);
const text = (value: string) => page.getByText(value, { exact: true });

describe('input labels', () => {
	it.each([
		['demand', 'price', 'quantity'],
		['supply', 'price', 'quantity'],
		['income', 'income', 'quantity'],
		['cross-price', 'price of good B', 'quantity of good A']
	])('names the %s fields', async (currentType, x, q) => {
		await setup({ currentType });
		for (const label of [`initial ${x}`, `final ${x}`, `initial ${q}`, `final ${q}`]) {
			expect(find(label)).not.toBeNull();
		}
	});

	it('shows two fields for the % change method', async () => {
		await setup({ currentMethod: 'from % change' });
		expect(find('% change in price')).not.toBeNull();
		expect(find('% change in quantity')).not.toBeNull();
		expect(find('initial price')).toBeNull();
	});

	it.each([
		['demand', 'P'],
		['income', 'Y'],
		['cross-price', 'PB']
	])('shows the point elasticity format for %s', async (currentType, symbol) => {
		await setup({ currentType, currentMethod: 'point elasticity' });
		await expect.element(text(`Format: Q = a + b × ${symbol}`)).toBeInTheDocument();
	});

	it.each([{ currentType: '' }, { currentMethod: '' }])('hides inputs for %o', async (missing) => {
		await setup(missing);
		await expect.element(text('show steps')).not.toBeInTheDocument();
	});
});

describe('options', () => {
	it.each([
		['demand', 'midpoint', true, true],
		['demand', 'simple percentage', true, true],
		['demand', 'from % change', false, true],
		['demand', 'point elasticity', false, true],
		['supply', 'midpoint', false, true],
		['income', 'midpoint', false, false],
		['cross-price', 'midpoint', false, false]
	])(
		'%s with %s: revenue %s, absolute value %s',
		async (currentType, currentMethod, revenue, absolute) => {
			await setup({ currentType, currentMethod });
			await expect.element(text('show steps')).toBeInTheDocument();
			expect(text('show revenue').query() !== null).toBe(revenue);
			expect(text('absolute value').query() !== null).toBe(absolute);
		}
	);
});

describe('point elasticity auto calculation (Q = a + b × P)', () => {
	const point = (overrides = {}) =>
		setup({
			currentMethod: 'point elasticity',
			initialPrice: '2',
			initialQuantity: '10',
			...overrides
		});

	it('calculates the slope from a typed intercept', async () => {
		await point();
		await field('a (intercept)').fill('4');
		await expect.element(field('b (slope)')).toHaveValue('3');
	});

	it('calculates the intercept from a typed slope', async () => {
		await point();
		await field('b (slope)').fill('3');
		await expect.element(field('a (intercept)')).toHaveValue('4');
	});

	it('handles a negative slope', async () => {
		await point({ initialPrice: '5', initialQuantity: '20' });
		await field('b (slope)').fill('-2');
		await expect.element(field('a (intercept)')).toHaveValue('30');
	});

	it('updates the slope when the price changes', async () => {
		await point();
		await field('a (intercept)').fill('4');
		await field('price').fill('3');
		await expect.element(field('b (slope)')).toHaveValue('2');
	});

	it('updates the intercept when the price changes', async () => {
		await point();
		await field('b (slope)').fill('3');
		await field('price').fill('4');
		await expect.element(field('a (intercept)')).toHaveValue('-2');
	});

	it('leaves the slope blank when the price is 0', async () => {
		await point({ initialPrice: '0' });
		await expect.element(field('b (slope)')).toHaveValue('');
	});
});
