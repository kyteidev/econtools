import { describe, expect, it } from 'vitest';
import {
	clean,
	difference,
	equalsTex,
	formatNumber,
	formatPercent,
	formatPercentTex,
	numberPattern,
	product,
	quotient,
	sum,
	texNumber,
	toInputString
} from './format';

describe('numberPattern', () => {
	const exact = new RegExp(`^${numberPattern}$`);

	it.each(['0', '12', '12.', '12.5', '.5', '1e5', '1E-5', '1.5e+3'])('accepts "%s"', (text) => {
		expect(exact.test(text)).toBe(true);
	});

	it.each(['', '.', 'e5', '1e', '1e+', '-1', '+1', '1.2.3', '1,000', ' 1', 'Infinity', 'NaN'])(
		'rejects "%s"',
		(text) => {
			expect(exact.test(text)).toBe(false);
		}
	);
});

describe('clean', () => {
	it('removes floating point noise', () => {
		expect(clean(0.1 + 0.2)).toBe(0.3);
		expect(clean(0.07 * 100)).toBe(7);
	});

	it('keeps 12 significant digits by default', () => {
		expect(clean(1 / 3)).toBe(0.333333333333);
	});

	it('accepts a custom number of digits', () => {
		expect(clean(1234, 3)).toBe(1230);
	});

	it('passes non-finite values through', () => {
		expect(clean(Infinity)).toBe(Infinity);
		expect(clean(-Infinity)).toBe(-Infinity);
		expect(clean(NaN)).toBeNaN();
	});
});

describe('toInputString', () => {
	it.each([
		[0, '0'],
		[-2.5, '-2.5'],
		[0.1 + 0.2, '0.3'],
		[1e-7, '1e-7'],
		[1e21, '1e+21']
	])('converts %s to "%s"', (value, expected) => {
		expect(toInputString(value)).toBe(expected);
	});

	it.each([Infinity, -Infinity, NaN])('returns an empty string for %s', (value) => {
		expect(toInputString(value)).toBe('');
	});
});

describe('sum', () => {
	it.each([
		[0.1, 0.2, 0.3],
		[0.3, -0.3, 0],
		[-1.5, -2.25, -3.75],
		[Infinity, 5, Infinity]
	])('adds %s and %s to get %s', (a, b, expected) => {
		expect(sum(a, b)).toBe(expected);
	});
});

describe('difference', () => {
	it.each([
		[5, 3, 2],
		[3, 5, -2],
		[0.3, 0.1, 0.2],
		[1.1, 1, 0.1],
		[2e-20, 1e-20, 1e-20],
		[1e12 + 1, 1e12, 1],
		[Infinity, 5, Infinity]
	])('subtracts: %s - %s = %s', (a, b, expected) => {
		expect(difference(a, b)).toBe(expected);
	});

	it('returns NaN for Infinity minus Infinity', () => {
		expect(difference(Infinity, Infinity)).toBeNaN();
	});
});

describe('product', () => {
	it.each([
		[0.1, 3, 0.3],
		[-0.1, 3, -0.3],
		[1.005, 100, 100.5],
		[0.07, 100, 7]
	])('multiplies %s by %s to get %s', (a, b, expected) => {
		expect(product(a, b)).toBe(expected);
	});
});

describe('quotient', () => {
	it.each([
		[0.3, 0.1, 3],
		[10, 4, 2.5],
		[1, 3, 1 / 3],
		[1, 0, Infinity],
		[-1, 0, -Infinity]
	])('divides %s by %s to get %s', (a, b, expected) => {
		expect(quotient(a, b)).toBe(expected);
	});

	it('returns NaN for 0 divided by 0', () => {
		expect(quotient(0, 0)).toBeNaN();
	});
});

describe('formatNumber', () => {
	it.each([
		[0, '0'],
		[1, '1.00'],
		[-1, '-1.00'],
		[2, '2.00'],
		[-2.5, '-2.50'],
		[1 / 3, '0.33'],
		[0.1 + 0.2, '0.30']
	])('formats %s as "%s"', (value, expected) => {
		expect(formatNumber(value)).toBe(expected);
	});

	it.each([
		[0.004, '0.004'],
		[-0.004, '-0.004'],
		[0.000001, '0.000001']
	])('adds decimals so %s does not show as zero', (value, expected) => {
		expect(formatNumber(value)).toBe(expected);
	});

	it.each([
		[0.999, '0.999'],
		[-0.999, '-0.999'],
		[1.001, '1.001'],
		[1.005, '1.005']
	])('adds decimals so %s does not look unit elastic', (value, expected) => {
		expect(formatNumber(value)).toBe(expected);
	});

	it('falls back to the full value when 10 decimals still round to 1', () => {
		expect(formatNumber(0.99999999999)).toBe('0.99999999999');
	});

	it('uses exponent notation for very small and very large values', () => {
		expect(formatNumber(1e-7)).toBe('1e-7');
		expect(formatNumber(-1e-7)).toBe('-1e-7');
		expect(formatNumber(1e21)).toBe('1e+21');
	});

	it('handles non-finite values', () => {
		expect(formatNumber(Infinity)).toBe('∞');
		expect(formatNumber(-Infinity)).toBe('-∞');
		expect(formatNumber(NaN)).toBe('NaN');
	});
});

describe('formatPercent', () => {
	it.each([
		[0, '0%'],
		[0.5, '50.00%'],
		[0.07, '7.00%'],
		[-0.25, '-25.00%'],
		[0.999, '99.90%'],
		[Infinity, '∞%'],
		[-Infinity, '-∞%']
	])('formats %s as "%s"', (value, expected) => {
		expect(formatPercent(value)).toBe(expected);
	});
});

describe('formatPercentTex', () => {
	it('escapes the percent sign', () => {
		expect(formatPercentTex(0.5)).toBe(String.raw`50.00\%`);
	});

	it('wraps exponent notation in \\text', () => {
		expect(formatPercentTex(1e-9)).toBe(String.raw`\text{1e-7}\%`);
	});
});

describe('equalsTex', () => {
	it.each([0, 2, -2.5, 0.1 + 0.2, 1e-9, Infinity, -Infinity])(
		'uses "=" when %s is shown exactly',
		(value) => {
			expect(equalsTex(value)).toBe('=');
		}
	);

	it.each([1 / 3, 2 / 3, 0.125, NaN])('uses \\approx when %s is not shown exactly', (value) => {
		expect(equalsTex(value)).toBe(String.raw`\approx`);
	});
});

describe('texNumber', () => {
	it.each(['1e-7', '2E+21'])('wraps "%s" in \\text', (text) => {
		expect(texNumber(text)).toBe(`\\text{${text}}`);
	});

	it.each(['2.00', '-0.5', '∞'])('leaves "%s" unchanged', (text) => {
		expect(texNumber(text)).toBe(text);
	});
});
