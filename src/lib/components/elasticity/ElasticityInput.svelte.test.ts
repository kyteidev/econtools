import { describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import ElasticityInput from './ElasticityInput.svelte';

const blank = {
	initialPrice: '',
	initialQuantity: '',
	finalPrice: '',
	finalQuantity: '',
	initialChangeX: '',
	initialChangeQ: '',
	slope: '',
	intercept: ''
};

const zeros = Object.fromEntries(Object.keys(blank).map((key) => [key, '0']));

const setup = (overrides = {}) =>
	render(ElasticityInput, {
		currentType: 'demand',
		elasticityTypes: ['demand', 'supply', 'income', 'cross-price'],
		currentMethod: 'point elasticity',
		methods: ['midpoint', 'simple percentage', 'from % change', 'point elasticity'],
		...blank,
		showSteps: false,
		showRevenue: false,
		showMagnitude: false,
		...overrides
	});

// ElasticityInputField names each input after its label
const find = (label: string) => document.querySelector<HTMLInputElement>(`input[name="${label}"]`);
const fill = (label: string, value: string) =>
	userEvent.fill(page.elementLocator(find(label)!), value);
const text = (value: string) => page.getByText(value, { exact: true });
const clear = () => page.getByRole('button', { name: 'Clear', exact: true }).click();

// switches method through the dropdown, as a user would
const chooseMethod = async (from: string, to: string) => {
	await page.getByRole('button', { name: from, exact: true }).click();
	await page.getByRole('button', { name: to, exact: true }).click();
	await expect.element(page.getByRole('list')).not.toBeInTheDocument();
};

const P = 'price';
const Q = 'quantity';
const A = 'a (intercept)';
const B = 'b (slope)';

const expectPoint = async (price: string, quantity: string, a: string, b: string) => {
	await expect
		.poll(() => [P, Q, A, B].map((label) => find(label)!.value))
		.toEqual([price, quantity, a, b]);
};

// price 2, quantity 10, intercept 4, so the slope is calculated as 3
const fillThree = async () => {
	await fill(P, '2');
	await fill(Q, '10');
	await fill(A, '4');
};

describe('labels and options', () => {
	it.each([
		['demand', 'price', 'quantity'],
		['supply', 'price', 'quantity'],
		['income', 'income', 'quantity'],
		['cross-price', 'price of good B', 'quantity of good A']
	])('names the %s fields', async (currentType, x, q) => {
		await setup({ currentType, currentMethod: 'midpoint' });
		for (const label of [`initial ${x}`, `final ${x}`, `initial ${q}`, `final ${q}`]) {
			expect(find(label)).not.toBeNull();
		}
	});

	it.each([
		['demand', 'P'],
		['income', 'Y'],
		['cross-price', 'PB']
	])('shows the point elasticity format for %s', async (currentType, symbol) => {
		await setup({ currentType });
		await expect.element(text(`Format: Q = a + b × ${symbol}`)).toBeInTheDocument();
	});

	it.each([
		['demand', 'midpoint', true, true],
		['demand', 'simple percentage', true, true],
		['demand', 'point elasticity', false, true],
		['supply', 'midpoint', false, true],
		['income', 'midpoint', false, false]
	])('%s with %s: revenue %s, absolute %s', async (currentType, currentMethod, revenue, abs) => {
		await setup({ currentType, currentMethod });
		expect(text('show revenue').query() !== null).toBe(revenue);
		expect(text('absolute value').query() !== null).toBe(abs);
	});

	it.each([{ currentType: '' }, { currentMethod: '' }])('hides inputs for %o', async (missing) => {
		await setup(missing);
		expect(document.querySelectorAll('input[name]')).toHaveLength(0);
		await expect.element(text('Clear')).not.toBeInTheDocument();
	});
});

describe('calculating the fourth field', () => {
	it.each([
		['slope', [P, '2'], [Q, '10'], [A, '4']],
		['intercept', [P, '2'], [Q, '10'], [B, '3']],
		['quantity', [P, '2'], [A, '4'], [B, '3']],
		['price', [Q, '10'], [A, '4'], [B, '3']]
	])('calculates the %s from the other three', async (_, ...entries) => {
		await setup();
		for (const [label, value] of entries) await fill(label, value);
		await expectPoint('2', '10', '4', '3');
	});

	it('waits until three fields have values', async () => {
		await setup();
		await fill(P, '2');
		await fill(Q, '10');
		await expectPoint('2', '10', '', '');
	});

	it('works when the fields start at 0', async () => {
		await setup(zeros);
		await fillThree();
		await expectPoint('2', '10', '4', '3');
	});

	it('updates while a number is typed one key at a time', async () => {
		await setup();
		await fillThree();
		await userEvent.clear(page.elementLocator(find(P)!));
		await userEvent.type(page.elementLocator(find(P)!), '0.5');
		await expectPoint('0.5', '10', '4', '12');
	});

	it('handles a negative slope', async () => {
		await setup();
		await fill(P, '5');
		await fill(Q, '20');
		await fill(B, '-2');
		await expectPoint('5', '20', '30', '-2');
	});

	it('shows 0 rather than floating point noise for the quantity', async () => {
		await setup();
		await fill(P, '3');
		await fill(A, '0.3');
		await fill(B, '-0.1');
		await expectPoint('3', '0', '0.3', '-0.1');
	});
});

describe('when all four fields have values', () => {
	it.each([
		[P, '3', ['3', '10', '4', '2']],
		[Q, '16', ['2', '16', '4', '6']],
		[A, '0', ['2', '10', '0', '5']]
	])('keeps recalculating the slope when %s changes', async (label, value, expected) => {
		await setup();
		await fillThree();
		await fill(label, value);
		await expectPoint(...(expected as [string, string, string, string]));
	});

	it('recalculates the least recently updated field when the slope is edited', async () => {
		await setup();
		await fillThree();
		await fill(B, '6');
		await expectPoint('1', '10', '4', '6'); // price was updated longest ago

		await fill(Q, '22');
		await expectPoint('3', '22', '4', '6'); // price is still the calculated field

		await fill(P, '2');
		await expectPoint('2', '22', '10', '6'); // the intercept is now the oldest
	});
});

describe('incomplete and impossible values', () => {
	it('leaves the slope blank when the price is 0, then recovers', async () => {
		await setup();
		await fill(P, '0');
		await fill(Q, '10');
		await fill(A, '4');
		await expectPoint('0', '10', '4', '');
		await fill(P, '2');
		await expectPoint('2', '10', '4', '3');
	});

	it('leaves the price blank when the slope is 0', async () => {
		await setup();
		await fill(Q, '10');
		await fill(A, '4');
		await fill(B, '0');
		await expectPoint('', '10', '4', '0');
	});

	it('does not recalculate from a partial number', async () => {
		await setup();
		await fillThree();
		await fill(A, '-');
		await expectPoint('2', '10', '-', '3');
		await fill(A, '-2');
		await expectPoint('2', '10', '-2', '6');
	});

	it('lets a field be emptied, then fills it on the next edit', async () => {
		await setup();
		await fillThree();
		await fill(A, '');
		await expectPoint('2', '10', '', '3');
		await fill(P, '5');
		await expectPoint('5', '10', '-5', '3');
	});
});

describe('switching methods', () => {
	it('keeps Q = a + bP after the price is changed in another method', async () => {
		await setup();
		await fillThree();
		await chooseMethod('point elasticity', 'midpoint');
		await fill('initial price', '4');
		await chooseMethod('midpoint', 'point elasticity');
		await expectPoint('4', '10', '4', '1.5');
	});
});

describe('clear button', () => {
	it('empties the point elasticity fields', async () => {
		await setup();
		await fillThree();
		await clear();
		await expectPoint('', '', '', '');
	});

	it('does not bring back old values after clearing', async () => {
		await setup();
		await fillThree();
		await clear();
		await fill(P, '5');
		await expectPoint('5', '', '', '');
		await fill(Q, '20');
		await fill(B, '2');
		await expectPoint('5', '20', '10', '2');
	});

	it.each([
		['midpoint', ['initial price', 'final price', 'initial quantity', 'final quantity']],
		['from % change', ['% change in price', '% change in quantity']]
	])('empties the %s fields', async (currentMethod, labels) => {
		await setup({ currentMethod, ...zeros });
		await clear();
		await expect
			.poll(() => labels.map((label) => find(label)!.value))
			.toEqual(labels.map(() => ''));
	});
});
