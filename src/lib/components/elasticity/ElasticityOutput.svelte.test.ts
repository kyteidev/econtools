import { describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import ElasticityOutput from './ElasticityOutput.svelte';

const setup = async (overrides = {}) => {
	await render(ElasticityOutput, {
		currentType: 'demand',
		currentMethod: 'midpoint',
		elasticityLabels: {
			demand: 'demand elasticity',
			supply: 'supply elasticity',
			income: 'income elasticity',
			'cross-price': 'cross-price elasticity'
		},
		initialPrice: '10',
		finalPrice: '20',
		initialQuantity: '100',
		finalQuantity: '50',
		initialChangeX: '10',
		initialChangeQ: '-20',
		slope: '-4',
		showSteps: false,
		showRevenue: false,
		showMagnitude: false,
		...overrides
	});
};

const text = (value: string) => page.getByText(value, { exact: true });
const heading = (name: string) => page.getByRole('heading', { name, exact: true });
const steps = () => [...document.querySelectorAll('annotation')].map((node) => node.textContent);

describe('empty states', () => {
	it.each([
		[{ currentType: '' }, 'select elasticity type to continue'],
		[{ currentMethod: '' }, 'select a method to continue']
	])('for %o shows "%s"', async (props, message) => {
		await setup(props);
		await expect.element(text(message)).toBeVisible();
	});
});

describe('results', () => {
	it.each([
		[{}, 'demand elasticity: -1.00', 'unitary elastic'],
		[{ currentMethod: 'simple percentage' }, 'demand elasticity: -0.50', 'inelastic'],
		[{ currentMethod: 'from % change' }, 'demand elasticity: -2.00', 'elastic'],
		[
			{ currentMethod: 'point elasticity', initialPrice: '10', initialQuantity: '20' },
			'demand elasticity: -2.00',
			'elastic'
		],
		[{ showMagnitude: true }, '|demand elasticity|: 1.00', 'unitary elastic'],
		[
			{ finalPrice: '10', initialQuantity: '5', finalQuantity: '8' },
			'demand elasticity: ∞',
			'perfectly elastic'
		],
		[
			{
				currentType: 'income',
				currentMethod: 'simple percentage',
				initialPrice: '50',
				finalPrice: '60',
				initialQuantity: '10',
				finalQuantity: '11',
				showMagnitude: true
			},
			'income elasticity: 0.50',
			'normal good (necessity); income-inelastic'
		]
	])('for %o shows "%s"', async (props, title, label) => {
		await setup(props);
		await expect.element(heading(title)).toBeVisible();
		await expect.element(text(label)).toBeVisible();
	});

	it('shows the percentage changes', async () => {
		await setup();
		await expect.element(heading('%∆P: 66.67%')).toBeVisible();
		await expect.element(heading('%∆Q: -66.67%')).toBeVisible();
	});
});

describe('errors', () => {
	it.each([
		[{ initialPrice: '' }, 'enter values to calculate'],
		[{ initialPrice: 'abc' }, 'invalid number'],
		[{ initialPrice: '1e999' }, 'invalid number'],
		[{ initialPrice: '-1' }, 'inputs must be positive'],
		[{ finalQuantity: '200' }, "inputs don't follow law of demand"],
		[{ currentType: 'supply' }, "inputs don't follow law of supply"],
		[{ currentType: 'income', finalPrice: '10' }, 'income did not change'],
		[
			{ currentMethod: 'point elasticity', initialPrice: '-1' },
			'price and quantity must be positive'
		],
		[{ currentMethod: 'point elasticity', slope: '4' }, "inputs don't follow law of demand"],
		[{ currentMethod: 'from % change', initialChangeQ: '-101' }, '% change cannot be below -100%']
	])('for %o shows "%s"', async (props, reason) => {
		await setup(props);
		await expect.element(text(`error: ${reason}`)).toBeVisible();
	});
});

describe('revenue', () => {
	it('shows revenue and its change', async () => {
		await setup({ showRevenue: true });
		await expect.element(heading('initial revenue: 1000.00')).toBeVisible();
		await expect.element(heading('final revenue: 1000.00')).toBeVisible();
		await expect.element(heading('%∆R: 0%')).toBeVisible();
	});

	it('shows an undefined change when initial revenue is 0', async () => {
		await setup({ showRevenue: true, initialPrice: '0' });
		await expect.element(heading('%∆R: undefined')).toBeVisible();
	});

	it.each([{ currentType: 'income' }, { currentMethod: 'from % change' }])(
		'is hidden for %o',
		async (props) => {
			await setup({ showRevenue: true, ...props });
			await expect.element(page.getByText('initial revenue')).not.toBeInTheDocument();
		}
	);
});

describe('steps', () => {
	it('are hidden when turned off', async () => {
		await setup();
		expect(steps()).toHaveLength(0);
	});

	it('shows the midpoint working', async () => {
		await setup({ showSteps: true });
		await expect.poll(steps).toHaveLength(3);
		expect(steps()[0]).toContain(String.raw`\frac{20 - 10}{(10 + 20) / 2}`);
		expect(document.querySelector('.katex-error')).toBeNull();
	});

	it.each(['from % change', 'point elasticity'])('shows one step for %s', async (currentMethod) => {
		await setup({ showSteps: true, currentMethod, initialPrice: '10', initialQuantity: '20' });
		await expect.poll(steps).toHaveLength(1);
		expect(document.querySelector('.katex-error')).toBeNull();
	});
});
