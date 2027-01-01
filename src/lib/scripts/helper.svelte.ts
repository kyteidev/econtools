import katex from 'katex';

export const clamp = (value: number, min: number, max: number) => {
	return Math.min(max, Math.max(min, value));
};

export const isNull = (value: unknown) => {
	return value === null;
};

export const toPercent = (value: number) => {
	return `${(value * 100).toFixed(2)}%`;
};

export const toPercentLatex = (value: number) => {
	return toPercent(value).replace('%', '\\%');
};

export const renderLatex = (text: string) => {
	return (node: HTMLElement) => {
		katex.render(text, node, { displayMode: true, throwOnError: false, trust: false });
	};
};
