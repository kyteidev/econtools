// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { clamp, renderTex } from './helper';

describe('clamp', () => {
	it.each([
		[5, 0, 10, 5],
		[-5, 0, 10, 0],
		[15, 0, 10, 10],
		[0, 0, 10, 0],
		[10, 0, 10, 10],
		[-15, -10, -1, -10],
		[0.5, 0, 1, 0.5],
		[7, 3, 3, 3],
		[Infinity, 0, 10, 10],
		[-Infinity, 0, 10, 0],
		[1e9, 0, Infinity, 1e9]
	])('clamps %s to the range %s..%s as %s', (value, min, max, expected) => {
		expect(clamp(value, min, max)).toBe(expected);
	});

	it('returns NaN for a NaN value', () => {
		expect(clamp(NaN, 0, 10)).toBeNaN();
	});
});

describe('renderTex', () => {
	const render = (text: string) => {
		const node = document.createElement('div');
		renderTex(text)(node);
		return node;
	};

	// The TeX source that KaTeX stores in its MathML annotation
	const source = (node: HTMLElement) => node.querySelector('annotation')?.textContent;

	it('does not touch the DOM until the returned function is called', () => {
		const node = document.createElement('div');
		renderTex('x');
		expect(node.innerHTML).toBe('');
	});

	it('renders TeX in display mode', () => {
		const node = render(String.raw`\frac{1}{2}`);
		expect(node.querySelector('.katex-display')).not.toBeNull();
		expect(node.querySelector('mfrac')).not.toBeNull();
		expect(source(node)).toBe(String.raw`\frac{1}{2}`);
	});

	it('replaces earlier content when rendering again', () => {
		const node = render('x');
		renderTex('y')(node);
		expect(node.querySelectorAll('.katex')).toHaveLength(1);
		expect(source(node)).toBe('y');
	});

	it('shows an error instead of throwing on invalid TeX', () => {
		const node = render(String.raw`\frac{1}`);
		expect(node.querySelector('.katex-error')).not.toBeNull();
	});

	it('does not create links from untrusted TeX', () => {
		const node = render(String.raw`\href{https://example.com}{x}`);
		expect(node.querySelector('a')).toBeNull();
	});

	it('does not load images from untrusted TeX', () => {
		const node = render(String.raw`\includegraphics{https://example.com/a.png}`);
		expect(node.querySelector('img')).toBeNull();
	});

	it('treats HTML in the input as text', () => {
		const node = render('<img src=x onerror=alert(1)>');
		expect(node.querySelector('img')).toBeNull();
	});
});
