import { describe, expect, it } from 'vitest';
import { validateCollection, validateLoop } from '../../src/data/validate.js';
import { unitSquare } from '../fixtures/index.js';

describe('validate', () => {
	describe('validateLoop', () => {
		it('should pass a well-formed loop unchanged', () => {
			const result = validateLoop(unitSquare);
			expect(result).not.toBeNull();
			expect(result.length).toBe(unitSquare.length);
		});

		it('should return null for empty array', () => {
			expect(validateLoop([])).toBeNull();
		});

		it('should return null for non-array', () => {
			expect(validateLoop(null)).toBeNull();
			expect(validateLoop('hello')).toBeNull();
		});

		it('should discard curves with wrong number of elements', () => {
			const bad = [
				[
					{ x: 0, y: 0 },
					{ x: 1, y: 1 },
				],
			]; // only 2 elements
			expect(validateLoop(bad)).toBeNull();
		});

		it('should discard curves with mixed control points', () => {
			const mixed = [
				[{ x: 0, y: 0 }, false, { x: 50, y: 50 }, { x: 100, y: 0 }], // one false, one point
			];
			expect(validateLoop(mixed)).toBeNull();
		});

		it('should close an open loop with implicit line segment', () => {
			// Open square (missing closing segment)
			const open = [
				[{ x: 0, y: 0 }, false, false, { x: 100, y: 0 }],
				[{ x: 100, y: 0 }, false, false, { x: 100, y: 100 }],
				[{ x: 100, y: 100 }, false, false, { x: 0, y: 100 }],
				// Missing: [{ x: 0, y: 100 }, false, false, { x: 0, y: 0 }]
			];
			const result = validateLoop(open);
			expect(result).not.toBeNull();
			expect(result.length).toBe(4); // 3 original + 1 implicit closing
			// Last segment should close back to start
			const last = result[result.length - 1];
			expect(last[3].x).toBeCloseTo(0);
			expect(last[3].y).toBeCloseTo(0);
		});

		it('should remove orphaned disconnected curves', () => {
			const disconnected = [
				[{ x: 0, y: 0 }, false, false, { x: 100, y: 0 }],
				// Gap here — next segment doesn't connect
				[{ x: 500, y: 500 }, false, false, { x: 600, y: 500 }],
			];
			const result = validateLoop(disconnected);
			expect(result).not.toBeNull();
			// Should only have the first segment (+ closing)
			expect(result.length).toBeLessThanOrEqual(2);
		});
	});

	describe('validateCollection', () => {
		it('should validate a collection of loops', () => {
			const result = validateCollection([unitSquare]);
			expect(result.length).toBe(1);
		});

		it('should discard empty loops', () => {
			const result = validateCollection([[], unitSquare]);
			expect(result.length).toBe(1);
		});

		it('should return empty array for non-array input', () => {
			expect(validateCollection(null)).toEqual([]);
			expect(validateCollection('bad')).toEqual([]);
		});
	});
});
