import { describe, expect, it } from 'vitest';
import { combine } from '../src/index.js';
import {
	disjointSquare,
	largeSquare,
	offsetCircle,
	offsetCircle2,
	offsetSquare,
	smallCenteredSquare,
	tallRectangle,
	unitCircle,
	unitSquare,
	wideRectangle,
} from './fixtures/index.js';
import { expectLoopClosed } from './helpers.js';

describe('combine', () => {
	describe('input validation', () => {
		it('should throw on invalid operation', () => {
			expect(() => combine([unitSquare], 'invalid')).toThrow();
		});

		it('should throw on non-array collection', () => {
			expect(() => combine('bad', 'unite')).toThrow();
		});

		it('should return empty array for empty collection', () => {
			expect(combine([], 'unite')).toEqual([]);
		});
	});

	describe('unite', () => {
		it('should return single loop as-is', () => {
			const result = combine([unitSquare], 'unite');
			expect(result.length).toBe(1);
		});

		it('should unite two overlapping squares into 1 loop', () => {
			const result = combine([unitSquare, offsetSquare], 'unite');
			expect(result.length).toBe(1);
			expectLoopClosed(result[0]);
		});

		it('should return two loops for non-overlapping squares', () => {
			const result = combine([unitSquare, disjointSquare], 'unite');
			expect(result.length).toBe(2);
			result.forEach((loop) => expectLoopClosed(loop));
		});

		it('should unite three overlapping circles into 1 loop', () => {
			const result = combine(
				[unitCircle, offsetCircle, offsetCircle2],
				'unite',
			);
			expect(result.length).toBe(1);
			expectLoopClosed(result[0]);
		});
	});

	describe('subtract', () => {
		it('should return single loop as-is (needs 2+ loops)', () => {
			const result = combine([unitSquare], 'subtract');
			expect(result.length).toBe(1);
		});

		it('should subtract small square from large — creates hole', () => {
			const result = combine([unitSquare, smallCenteredSquare], 'subtract');
			// Should produce 2 loops: outer contour + inner hole
			expect(result.length).toBe(2);
			result.forEach((loop) => expectLoopClosed(loop));
		});

		it('should return base unchanged when subtracting disjoint shape', () => {
			const result = combine([unitSquare, disjointSquare], 'subtract');
			expect(result.length).toBe(1);
			expectLoopClosed(result[0]);
		});

		it('should return empty when fully covered', () => {
			const result = combine([unitSquare, largeSquare], 'subtract');
			expect(result.length).toBe(0);
		});
	});

	describe('intersect', () => {
		it('should return the overlapping region of two squares', () => {
			const result = combine([unitSquare, offsetSquare], 'intersect');
			expect(result.length).toBe(1);
			expectLoopClosed(result[0]);
		});

		it('should return empty for non-overlapping squares', () => {
			const result = combine([unitSquare, disjointSquare], 'intersect');
			expect(result.length).toBe(0);
		});
	});

	describe('exclude', () => {
		it('should exclude overlapping region of two squares', () => {
			const result = combine([unitSquare, offsetSquare], 'exclude');
			expect(result.length).toBeGreaterThanOrEqual(1);
			result.forEach((loop) => expectLoopClosed(loop));
		});
	});

	describe('divide', () => {
		it('should divide two overlapping squares into 3 fragments', () => {
			const result = combine([unitSquare, offsetSquare], 'divide');
			expect(result.length).toBe(3);
			result.forEach((loop) => expectLoopClosed(loop));
		});

		it('should divide cross shape into 5 fragments', () => {
			const result = combine([tallRectangle, wideRectangle], 'divide');
			expect(result.length).toBe(5);
			result.forEach((loop) => expectLoopClosed(loop));
		});
	});

	describe('options', () => {
		it('should accept custom epsilon', () => {
			const result = combine([unitSquare, offsetSquare], 'unite', {
				epsilon: 1e-6,
			});
			expect(result.length).toBe(1);
		});
	});
});
