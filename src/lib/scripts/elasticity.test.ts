import { describe, expect, it } from 'vitest';
import {
	classifyElasticity,
	elasticity,
	elasticityPercent,
	elasticityPoint,
	midpointValueChange,
	percentageValueChange,
	xSymbol
} from './elasticity';

const value = (result: ReturnType<typeof elasticity>) => {
	if (!result.ok) throw new Error(`expected a value, got: ${result.reason}`);
	return result.value;
};

describe('value changes', () => {
	it('measures change against the midpoint', () => {
		expect(midpointValueChange(10, 20)).toBeCloseTo(2 / 3);
		expect(midpointValueChange(20, 10)).toBeCloseTo(-2 / 3);
	});

	it('measures change against the initial value', () => {
		expect(percentageValueChange(10, 20)).toBe(1);
		expect(percentageValueChange(20, 10)).toBe(-0.5);
	});
});

describe('elasticity', () => {
	it.each([
		['demand', 'midpoint', 10, 20, 100, 50, -1],
		['demand', 'percentage', 10, 20, 100, 50, -0.5],
		['supply', 'midpoint', 10, 12, 100, 140, 11 / 6],
		['supply', 'percentage', 10, 12, 100, 140, 2],
		['income', 'percentage', 50, 60, 10, 11, 0.5],
		['cross-price', 'percentage', 4, 5, 20, 15, -1]
	])('calculates %s elasticity with the %s method', (type, method, p1, p2, q1, q2, expected) => {
		expect(value(elasticity(p1, p2, q1, q2, type, method))).toBeCloseTo(expected);
	});

	it('returns positive zero when quantity does not change', () => {
		expect(value(elasticity(20, 10, 5, 5, 'demand', 'percentage'))).toBe(0);
	});

	it('allows one zero value with the midpoint method', () => {
		// dq = (10 - 0) / 5 = 2, dp = (0 - 10) / 5 = -2
		expect(value(elasticity(10, 0, 0, 10, 'demand', 'midpoint'))).toBe(-1);
	});

	it.each(['demand', 'supply'])('treats %s with a fixed price as perfectly elastic', (type) => {
		expect(elasticity(10, 10, 5, 8, type, 'midpoint')).toEqual({ ok: true, value: Infinity });
	});

	it.each([
		['demand', 'midpoint', 10, 20, 0, 0, 'initial and final quantities are zero'],
		['demand', 'midpoint', 0, 0, 5, 8, 'initial and final prices are zero'],
		['income', 'midpoint', 0, 0, 5, 8, 'initial and final incomes are zero'],
		['demand', 'percentage', 10, 20, 0, 5, 'initial quantity is zero'],
		['demand', 'percentage', 0, 20, 5, 8, 'initial price is zero'],
		['income', 'percentage', 0, 20, 5, 8, 'initial income is zero'],
		['demand', 'midpoint', 10, 10, 5, 5, 'price did not change'],
		['income', 'midpoint', 10, 10, 5, 8, 'income did not change'],
		['cross-price', 'percentage', 10, 10, 5, 8, 'price did not change']
	])('rejects %s (%s): p %s to %s, q %s to %s', (type, method, p1, p2, q1, q2, reason) => {
		expect(elasticity(p1, p2, q1, q2, type, method)).toEqual({ ok: false, reason });
	});
});

describe('elasticityPercent', () => {
	it('divides the quantity change by the price change', () => {
		expect(elasticityPercent(10, -20, 'demand')).toEqual({ ok: true, value: -2 });
	});

	it('returns positive zero when quantity does not change', () => {
		expect(value(elasticityPercent(-10, 0, 'demand'))).toBe(0);
	});

	it.each(['demand', 'supply'])('treats %s with no price change as perfectly elastic', (type) => {
		expect(elasticityPercent(0, 5, type)).toEqual({ ok: true, value: Infinity });
	});

	it.each([
		['demand', 0],
		['income', 5],
		['cross-price', 5]
	])('rejects %s with no x change and a quantity change of %s', (type, dq) => {
		expect(elasticityPercent(0, dq, type)).toEqual({ ok: false, reason: 'division by zero' });
	});
});

describe('elasticityPoint', () => {
	it.each([
		[10, 20, '-4', -2],
		[8, 2, '0.5', 2],
		[0, 10, '2', 0]
	])('at p=%s, q=%s with slope %s gives %s', (p, q, slope, expected) => {
		expect(value(elasticityPoint(p, q, slope))).toBeCloseTo(expected);
	});

	it('rejects a zero quantity', () => {
		expect(elasticityPoint(10, 0, '2')).toEqual({ ok: false, reason: 'quantity is zero' });
	});
});

describe('classifyElasticity', () => {
	it.each(['demand', 'supply'])('classifies %s by size, ignoring the sign', (type) => {
		expect(classifyElasticity(type, 0)).toBe('perfectly inelastic');
		expect(classifyElasticity(type, -0.5)).toBe('inelastic');
		expect(classifyElasticity(type, -1)).toBe('unitary elastic');
		expect(classifyElasticity(type, 2)).toBe('elastic');
		expect(classifyElasticity(type, Infinity)).toBe('perfectly elastic');
	});

	it.each([
		[-1, 'inferior good'],
		[0, 'demand does not respond to income'],
		[0.5, 'normal good (necessity); income-inelastic'],
		[1, 'normal good (unitary income elastic)'],
		[2, 'normal good (luxury); income-elastic']
	])('classifies income elasticity %s', (e, label) => {
		expect(classifyElasticity('income', e)).toBe(label);
	});

	it.each([
		[-1, 'goods are more likely complements'],
		[0, 'goods are unrelated'],
		[1, 'goods are more likely substitutes']
	])('classifies cross-price elasticity %s', (e, label) => {
		expect(classifyElasticity('cross-price', e)).toBe(label);
	});

	it('ignores floating point noise around 1', () => {
		expect(classifyElasticity('demand', 1 + 1e-12)).toBe('unitary elastic');
		expect(classifyElasticity('income', 1 - 1e-12)).toBe('normal good (unitary income elastic)');
	});
});

describe('xSymbol', () => {
	it.each([
		['demand', false, 'P'],
		['supply', false, 'P'],
		['income', false, 'Y'],
		['cross-price', false, 'PB'],
		['cross-price', true, 'P_B']
	])('gives the symbol for %s (tex: %s)', (type, tex, symbol) => {
		expect(xSymbol(type, tex)).toBe(symbol);
	});
});

describe('non-finite input', () => {
	// "1e999" matches a plain number pattern, but Number("1e999") is Infinity
	it('does not report an elasticity for an overflowing price', () => {
		expect(elasticity(10, Number('1e999'), 5, 8, 'demand', 'midpoint').ok).toBe(false);
	});

	it('does not report an elasticity for two infinite changes', () => {
		expect(elasticityPercent(Infinity, Infinity, 'demand').ok).toBe(false);
	});
});
