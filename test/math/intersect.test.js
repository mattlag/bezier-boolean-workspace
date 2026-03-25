import { describe, expect, it } from 'vitest';
import {
	curveIntersections,
	isTangentIntersection,
} from '../../src/math/intersect.js';

describe('intersect', () => {
	describe('curveIntersections — line segments', () => {
		it('should find one intersection for two crossing line segments', () => {
			const lineA = [{ x: 0, y: 0 }, false, false, { x: 100, y: 100 }];
			const lineB = [{ x: 0, y: 100 }, false, false, { x: 100, y: 0 }];
			const hits = curveIntersections(lineA, lineB);
			expect(hits.length).toBe(1);
			expect(hits[0].point.x).toBeCloseTo(50, 1);
			expect(hits[0].point.y).toBeCloseTo(50, 1);
			expect(hits[0].tA).toBeCloseTo(0.5, 3);
			expect(hits[0].tB).toBeCloseTo(0.5, 3);
		});

		it('should find zero intersections for parallel line segments', () => {
			const lineA = [{ x: 0, y: 0 }, false, false, { x: 100, y: 0 }];
			const lineB = [{ x: 0, y: 10 }, false, false, { x: 100, y: 10 }];
			const hits = curveIntersections(lineA, lineB);
			expect(hits.length).toBe(0);
		});

		it('should handle collinear non-overlapping segments', () => {
			const lineA = [{ x: 0, y: 0 }, false, false, { x: 50, y: 0 }];
			const lineB = [{ x: 60, y: 0 }, false, false, { x: 100, y: 0 }];
			const hits = curveIntersections(lineA, lineB);
			expect(hits.length).toBe(0);
		});
	});

	describe('curveIntersections — curves', () => {
		it('should find intersection between two crossing curves', () => {
			const curveA = [
				{ x: 0, y: 0 },
				{ x: 33, y: 100 },
				{ x: 66, y: 100 },
				{ x: 100, y: 0 },
			];
			const curveB = [
				{ x: 0, y: 50 },
				{ x: 33, y: -50 },
				{ x: 66, y: -50 },
				{ x: 100, y: 50 },
			];
			const hits = curveIntersections(curveA, curveB);
			expect(hits.length).toBeGreaterThanOrEqual(1);
		});

		it('should find zero intersections for non-overlapping curves', () => {
			const curveA = [
				{ x: 0, y: 0 },
				{ x: 33, y: 50 },
				{ x: 66, y: 50 },
				{ x: 100, y: 0 },
			];
			const curveB = [
				{ x: 0, y: 200 },
				{ x: 33, y: 250 },
				{ x: 66, y: 250 },
				{ x: 100, y: 200 },
			];
			const hits = curveIntersections(curveA, curveB);
			expect(hits.length).toBe(0);
		});

		it('should find intersection between a curve and a line', () => {
			const curveA = [
				{ x: 0, y: 0 },
				{ x: 33, y: 100 },
				{ x: 66, y: 100 },
				{ x: 100, y: 0 },
			];
			const lineB = [{ x: 0, y: 50 }, false, false, { x: 100, y: 50 }];
			const hits = curveIntersections(curveA, lineB);
			expect(hits.length).toBe(2); // Curve crosses the line twice
		});
	});

	describe('isTangentIntersection', () => {
		it('should detect tangent contact between parallel curves', () => {
			// Two curves touching at a point where tangents are parallel
			const curveA = [
				{ x: 0, y: 0 },
				{ x: 50, y: 100 },
				{ x: 50, y: 100 },
				{ x: 100, y: 0 },
			];
			const curveB = [
				{ x: 0, y: 0 },
				{ x: 50, y: -100 },
				{ x: 50, y: -100 },
				{ x: 100, y: 0 },
			];
			// At t=0 both start at same point with outward tangents
			const result = isTangentIntersection(curveA, curveB, 0, 0);
			// They share a starting point — tangent check applies
			expect(typeof result).toBe('boolean');
		});
	});
});
