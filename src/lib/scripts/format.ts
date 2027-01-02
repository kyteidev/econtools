// javascript floating point math is just weird

import Decimal from 'decimal.js';

export const numberPattern = String.raw`(\d+(\.\d*)?|\.\d+)([eE](\+|-)?\d+)?`;

export const toInputString = (value: number) => {
	return Number.isFinite(value) ? String(clean(value)) : '';
};

export const clean = (value: number, digits = 12) => {
	return Number(value.toPrecision(digits));
};

export const sum = (a: number, b: number) => {
	return new Decimal(a).plus(b).toNumber();
};

export const difference = (a: number, b: number) => {
	return new Decimal(a).minus(b).toNumber();
};

export const product = (a: number, b: number) => {
	return new Decimal(a).times(b).toNumber();
};

export const quotient = (a: number, b: number) => {
	return new Decimal(a).div(b).toNumber();
};

export const formatNumber = (value: number) => {
	if (value === Infinity) {
		return '∞';
	} else if (value === -Infinity) {
		return '-∞';
	}

	const cleanedValue = clean(value);
	if (Math.abs(cleanedValue) < 1e-6 || Math.abs(cleanedValue) >= 1e21) {
		return String(cleanedValue);
	}

	for (let decimals = 2; decimals <= 10; decimals++) {
		const roundedString = cleanedValue.toFixed(decimals);
		const roundedNumber = Math.abs(Number(roundedString));
		if (roundedNumber !== 0 && (roundedNumber !== 1 || Math.abs(cleanedValue) === 1)) {
			return roundedString;
		}
	}

	return toInputString(cleanedValue);
};

export const formatPercent = (value: number) => {
	return `${formatNumber(value * 100)}%`;
};

export const formatPercentTex = (value: number) => {
	return String.raw`${texNumber(formatNumber(value * 100))}\%`;
};

export const equalsTex = (value: number) => {
	if (Math.abs(value) === Infinity || Number(formatNumber(value)) === clean(value)) {
		return '=';
	} else {
		return String.raw`\approx`;
	}
};

export const texNumber = (text: string) => {
	return /e/i.test(text) ? String.raw`\text{${text}}` : text;
};
