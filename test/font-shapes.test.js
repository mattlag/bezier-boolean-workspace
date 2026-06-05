import { describe, expect, it } from 'vitest';
import { combine } from '../src/index.js';
import {
	figureEight,
	letterO,
	letterO_inner,
	letterO_outer,
	letterO_twoCrescents,
	offsetCircle,
	unitCircle,
} from './fixtures/index.js';
import { expectLoopClosed } from './helpers.js';

describe('font-shapes', () => {
	it('Letter "O": outer + inner hole — unite produces 2 loops', () => {
		const result = combine(letterO, 'unite');
		expect(result.length).toBe(2);
		result.forEach((loop) => expectLoopClosed(loop));
	});

	it('Overlapping same-winding circles — unite merges to 1 loop', () => {
		const result = combine([unitCircle, offsetCircle], 'unite');
		expect(result.length).toBe(1);
		expectLoopClosed(result[0]);
	});

	it('Figure-8 self-intersecting — unite resolves correctly', () => {
		const result = combine([figureEight], 'unite');
		expect(Array.isArray(result)).toBe(true);
		result.forEach((loop) => expectLoopClosed(loop));
	});

	// Regression: letter "o" built from two overlapping crescent paths
	// that share a thin near-coincident seam along x ≈ 320–323.
	it('Letter O from two crescents — unite produces outer + hole', () => {
		const result = combine(letterO_twoCrescents, 'unite');
		expect(Array.isArray(result)).toBe(true);
		expect(result.length).toBe(2);
		result.forEach((loop) => expectLoopClosed(loop));
	});

	it('Two "O" shapes overlapped — subtract works', () => {
		// Shift letterO slightly to make a second O that overlaps
		const shiftedOuter = letterO_outer.map((curve) => {
			return curve.map((pt) => {
				if (pt === false) return false;
				return { x: pt.x + 30, y: pt.y };
			});
		});
		const shiftedInner = letterO_inner.map((curve) => {
			return curve.map((pt) => {
				if (pt === false) return false;
				return { x: pt.x + 30, y: pt.y };
			});
		});

		const result = combine(
			[...letterO, shiftedOuter, shiftedInner],
			'subtract',
		);
		expect(Array.isArray(result)).toBe(true);
		result.forEach((loop) => expectLoopClosed(loop));
	});
});
