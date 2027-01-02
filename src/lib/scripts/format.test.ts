import { describe, expect, it } from 'vitest';
import {
	clean,
	difference,
	equalsTex,
	formatNumber,
	formatPercent,
	formatPercentTex,
	numberPattern,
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

describe('difference', () => {
	it('subtracts b from a', () => {
		expect(difference(5, 3)).toBe(2);
		expect(difference(3, 5)).toBe(-2);
	});

	it('returns 0 for values that differ only by floating point noise', () => {
		expect(difference(0.1 + 0.2, 0.3)).toBe(0);
		expect(difference(0, 0)).toBe(0);
	});

	it('uses a relative tolerance, so tiny values stay distinct', () => {
		expect(difference(2e-20, 1e-20)).toBe(1e-20);
	});

	it('treats a gap of 1 as noise at a magnitude of 1e12', () => {
		expect(difference(1e12 + 1, 1e12)).toBe(0);
	});

	it('returns Infinity when only the first value is infinite', () => {
		expect(difference(Infinity, 5)).toBe(Infinity);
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
		// Current behavior: only positive infinity gets the symbol.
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
		[Infinity, '∞%']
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
	it.each([0, 2, -2.5, 0.1 + 0.2, 1e-9, Infinity])('uses "=" when %s is shown exactly', (value) => {
		expect(equalsTex(value)).toBe('=');
	});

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
