import { describe, expect, it } from 'vitest';
import {
	aabbOverlap,
	boundingBox,
	evaluate,
	flatness,
	isLine,
	subdivide,
	tangentAt,
} from '../../src/math/curve.js';
import { expectPointNear } from '../helpers.js';

// A known cubic curve for testing
const curve = [
	{ x: 0, y: 0 },
	{ x: 33, y: 100 },
	{ x: 66, y: 100 },
	{ x: 100, y: 0 },
];
const line = [{ x: 0, y: 0 }, false, false, { x: 100, y: 50 }];

describe('curve', () => {
	describe('isLine', () => {
		it('should detect line segments', () => {
			expect(isLine(line)).toBe(true);
			expect(isLine(curve)).toBe(false);
		});
	});

	describe('evaluate', () => {
		it('should return p1 at t=0', () => {
			const pt = evaluate(curve, 0);
			expectPointNear(pt, { x: 0, y: 0 });
		});

		it('should return p4 at t=1', () => {
			const pt = evaluate(curve, 1);
			expectPointNear(pt, { x: 100, y: 0 });
		});

		it('should compute midpoint of a symmetric curve at t=0.5', () => {
			const pt = evaluate(curve, 0.5);
			// For symmetric curve [0,0],[33,100],[66,100],[100,0], midpoint should be (50, 75)
			expectPointNear(pt, { x: 50, y: 75 }, 0.5);
		});

		it('should do linear interpolation for line segments', () => {
			const pt = evaluate(line, 0.5);
			expectPointNear(pt, { x: 50, y: 25 });
		});

		it('should return p1 at t=0 for line segments', () => {
			const pt = evaluate(line, 0);
			expectPointNear(pt, { x: 0, y: 0 });
		});

		it('should return p4 at t=1 for line segments', () => {
			const pt = evaluate(line, 1);
			expectPointNear(pt, { x: 100, y: 50 });
		});
	});

	describe('subdivide', () => {
		it('should split a curve at t=0.5 and preserve endpoints', () => {
			const [left, right] = subdivide(curve, 0.5);
			expectPointNear(left[0], curve[0]);
			expectPointNear(right[3], curve[3]);
			// The split point should match
			expectPointNear(left[3], right[0]);
		});

		it('should produce a split point matching evaluate at t', () => {
			const t = 0.3;
			const [left, right] = subdivide(curve, t);
			const expectedPt = evaluate(curve, t);
			expectPointNear(left[3], expectedPt, 1e-6);
		});

		it('should split line segments into two line segments', () => {
			const [left, right] = subdivide(line, 0.5);
			expect(isLine(left)).toBe(true);
			expect(isLine(right)).toBe(true);
			expectPointNear(left[0], { x: 0, y: 0 });
			expectPointNear(left[3], { x: 50, y: 25 });
			expectPointNear(right[0], { x: 50, y: 25 });
			expectPointNear(right[3], { x: 100, y: 50 });
		});

		it('should handle t=0 edge case', () => {
			const [left, right] = subdivide(curve, 0);
			expectPointNear(left[0], curve[0]);
			expectPointNear(left[3], curve[0]);
			expectPointNear(right[3], curve[3]);
		});

		it('should handle t=1 edge case', () => {
			const [left, right] = subdivide(curve, 1);
			expectPointNear(left[0], curve[0]);
			expectPointNear(right[0], curve[3]);
			expectPointNear(right[3], curve[3]);
		});
	});

	describe('boundingBox', () => {
		it('should compute AABB for a line segment', () => {
			const bbox = boundingBox(line);
			expect(bbox.minX).toBe(0);
			expect(bbox.minY).toBe(0);
			expect(bbox.maxX).toBe(100);
			expect(bbox.maxY).toBe(50);
		});

		it('should compute tight AABB for a curve', () => {
			const bbox = boundingBox(curve);
			expect(bbox.minX).toBeCloseTo(0, 5);
			expect(bbox.maxX).toBeCloseTo(100, 5);
			// y should extend above 0 due to control points
			expect(bbox.maxY).toBeGreaterThan(0);
			expect(bbox.minY).toBeCloseTo(0, 5);
		});

		it('should capture extrema outside endpoint range', () => {
			// S-curve that bulges beyond the endpoints' x range
			const sCurve = [
				{ x: 0, y: 0 },
				{ x: -50, y: 50 },
				{ x: 150, y: 50 },
				{ x: 100, y: 100 },
			];
			const bbox = boundingBox(sCurve);
			// Control point at x=-50 pulls the curve left of x=0
			expect(bbox.minX).toBeLessThan(0);
		});
	});

	describe('aabbOverlap', () => {
		it('should detect overlapping boxes', () => {
			const a = { minX: 0, minY: 0, maxX: 10, maxY: 10 };
			const b = { minX: 5, minY: 5, maxX: 15, maxY: 15 };
			expect(aabbOverlap(a, b)).toBe(true);
		});

		it('should detect non-overlapping boxes', () => {
			const a = { minX: 0, minY: 0, maxX: 10, maxY: 10 };
			const b = { minX: 20, minY: 20, maxX: 30, maxY: 30 };
			expect(aabbOverlap(a, b)).toBe(false);
		});

		it('should detect touching boxes as overlapping', () => {
			const a = { minX: 0, minY: 0, maxX: 10, maxY: 10 };
			const b = { minX: 10, minY: 0, maxX: 20, maxY: 10 };
			expect(aabbOverlap(a, b)).toBe(true);
		});
	});

	describe('tangentAt', () => {
		it('should compute tangent at start of curve', () => {
			const tan = tangentAt(curve, 0);
			// At t=0: 3*(P1-P0) = 3*(33-0, 100-0) = (99, 300)
			expect(tan.x).toBeCloseTo(99, 5);
			expect(tan.y).toBeCloseTo(300, 5);
		});

		it('should compute tangent at end of curve', () => {
			const tan = tangentAt(curve, 1);
			// At t=1: 3*(P3-P2) = 3*(100-66, 0-100) = (102, -300)
			expect(tan.x).toBeCloseTo(102, 5);
			expect(tan.y).toBeCloseTo(-300, 5);
		});

		it('should compute tangent for line segments', () => {
			const tan = tangentAt(line, 0.5);
			expect(tan.x).toBe(100);
			expect(tan.y).toBe(50);
		});

		it('should compute tangent at midpoint of symmetric curve', () => {
			// For symmetric curve, midpoint tangent should be horizontal
			const tan = tangentAt(curve, 0.5);
			expect(tan.x).toBeGreaterThan(0);
			// y should be near 0 for this symmetric curve
			expect(Math.abs(tan.y)).toBeLessThan(1);
		});
	});

	describe('flatness', () => {
		it('should return 0 for line segments', () => {
			expect(flatness(line)).toBe(0);
		});

		it('should return positive value for curves', () => {
			expect(flatness(curve)).toBeGreaterThan(0);
		});

		it('should return near-zero for nearly-flat curves', () => {
			const almostFlat = [
				{ x: 0, y: 0 },
				{ x: 33, y: 0.001 },
				{ x: 66, y: -0.001 },
				{ x: 100, y: 0 },
			];
			expect(flatness(almostFlat)).toBeLessThan(0.01);
		});
	});
});
