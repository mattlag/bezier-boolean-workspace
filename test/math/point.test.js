import { describe, expect, it } from 'vitest';
import {
	cross,
	distance,
	dot,
	length,
	lerp,
	pointsEqual,
	scale,
	subtract,
} from '../../src/math/point.js';

describe('point', () => {
	describe('pointsEqual', () => {
		it('should return true for identical points', () => {
			expect(pointsEqual({ x: 1, y: 2 }, { x: 1, y: 2 })).toBe(true);
		});

		it('should return true for points within epsilon', () => {
			expect(pointsEqual({ x: 1, y: 2 }, { x: 1 + 1e-10, y: 2 - 1e-10 })).toBe(
				true,
			);
		});

		it('should return false for points outside epsilon', () => {
			expect(pointsEqual({ x: 1, y: 2 }, { x: 1.1, y: 2 })).toBe(false);
		});

		it('should respect custom epsilon', () => {
			expect(pointsEqual({ x: 0, y: 0 }, { x: 0.5, y: 0 }, 1)).toBe(true);
			expect(pointsEqual({ x: 0, y: 0 }, { x: 0.5, y: 0 }, 0.1)).toBe(false);
		});
	});

	describe('distance', () => {
		it('should return 0 for identical points', () => {
			expect(distance({ x: 5, y: 5 }, { x: 5, y: 5 })).toBe(0);
		});

		it('should compute correct distance', () => {
			expect(distance({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(5);
		});
	});

	describe('lerp', () => {
		it('should return start point at t=0', () => {
			const result = lerp({ x: 0, y: 0 }, { x: 10, y: 20 }, 0);
			expect(result.x).toBe(0);
			expect(result.y).toBe(0);
		});

		it('should return end point at t=1', () => {
			const result = lerp({ x: 0, y: 0 }, { x: 10, y: 20 }, 1);
			expect(result.x).toBe(10);
			expect(result.y).toBe(20);
		});

		it('should return midpoint at t=0.5', () => {
			const result = lerp({ x: 0, y: 0 }, { x: 10, y: 20 }, 0.5);
			expect(result.x).toBe(5);
			expect(result.y).toBe(10);
		});
	});

	describe('cross', () => {
		it('should return 0 for parallel vectors', () => {
			expect(cross({ x: 1, y: 0 }, { x: 2, y: 0 })).toBe(0);
		});

		it('should return positive for CCW rotation', () => {
			expect(cross({ x: 1, y: 0 }, { x: 0, y: 1 })).toBe(1);
		});

		it('should return negative for CW rotation', () => {
			expect(cross({ x: 0, y: 1 }, { x: 1, y: 0 })).toBe(-1);
		});
	});

	describe('subtract', () => {
		it('should subtract two points', () => {
			const result = subtract({ x: 5, y: 10 }, { x: 3, y: 4 });
			expect(result.x).toBe(2);
			expect(result.y).toBe(6);
		});
	});

	describe('dot', () => {
		it('should compute dot product', () => {
			expect(dot({ x: 1, y: 2 }, { x: 3, y: 4 })).toBe(11);
		});

		it('should return 0 for perpendicular vectors', () => {
			expect(dot({ x: 1, y: 0 }, { x: 0, y: 1 })).toBe(0);
		});
	});

	describe('scale', () => {
		it('should scale a vector', () => {
			const result = scale({ x: 3, y: 4 }, 2);
			expect(result.x).toBe(6);
			expect(result.y).toBe(8);
		});
	});

	describe('length', () => {
		it('should compute vector length', () => {
			expect(length({ x: 3, y: 4 })).toBe(5);
		});
	});
});
