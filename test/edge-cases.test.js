import { describe, expect, it } from 'vitest';
import { combine } from '../src/index.js';
import {
	nestedCircles,
	selfIntersecting,
	sharedEdgeLeft,
	sharedEdgeRight,
	sharedVertexA,
	sharedVertexB,
} from './fixtures/index.js';
import { expectLoopClosed } from './helpers.js';

describe('edge cases', () => {
	it('should return empty array for empty collection', () => {
		expect(combine([], 'unite')).toEqual([]);
	});

	it('should handle single loop for all operations', () => {
		const square = [
			[{ x: 0, y: 0 }, false, false, { x: 10, y: 0 }],
			[{ x: 10, y: 0 }, false, false, { x: 10, y: 10 }],
			[{ x: 10, y: 10 }, false, false, { x: 0, y: 10 }],
			[{ x: 0, y: 10 }, false, false, { x: 0, y: 0 }],
		];
		for (const op of ['unite', 'divide', 'subtract', 'exclude', 'intersect']) {
			const result = combine([square], op);
			expect(result.length).toBeGreaterThanOrEqual(op === 'unite' ? 1 : 1);
		}
	});

	it('should handle self-intersecting path with unite', () => {
		const result = combine([selfIntersecting], 'unite');
		// Should produce some valid output without crashing
		expect(Array.isArray(result)).toBe(true);
		result.forEach((loop) => expectLoopClosed(loop));
	});

	it('should handle two loops sharing an edge', () => {
		const result = combine([sharedEdgeLeft, sharedEdgeRight], 'unite');
		expect(Array.isArray(result)).toBe(true);
		result.forEach((loop) => expectLoopClosed(loop));
	});

	it('should handle two loops sharing a vertex', () => {
		const result = combine([sharedVertexA, sharedVertexB], 'unite');
		expect(Array.isArray(result)).toBe(true);
		result.forEach((loop) => expectLoopClosed(loop));
	});

	it('should handle very small loops without NaN', () => {
		const tiny = [
			[{ x: 0, y: 0 }, false, false, { x: 0.001, y: 0 }],
			[{ x: 0.001, y: 0 }, false, false, { x: 0.001, y: 0.001 }],
			[{ x: 0.001, y: 0.001 }, false, false, { x: 0, y: 0.001 }],
			[{ x: 0, y: 0.001 }, false, false, { x: 0, y: 0 }],
		];
		const result = combine([tiny], 'unite');
		expect(Array.isArray(result)).toBe(true);
		// No NaN in output
		for (const loop of result) {
			for (const curve of loop) {
				expect(isFinite(curve[0].x)).toBe(true);
				expect(isFinite(curve[3].x)).toBe(true);
			}
		}
	});

	it('should handle deeply nested circles', () => {
		const result = combine(nestedCircles, 'unite');
		expect(Array.isArray(result)).toBe(true);
		result.forEach((loop) => expectLoopClosed(loop));
	});
});
