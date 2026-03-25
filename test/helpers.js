import { expect } from 'vitest';
import { pointsEqual } from '../src/math/point.js';
import { windingDirection } from '../src/math/winding.js';

const DEFAULT_TEST_EPSILON = 1e-6;

/**
 * Assert that a loop is closed (last p4 ≈ first p1).
 */
export function expectLoopClosed(loop, epsilon = DEFAULT_TEST_EPSILON) {
	expect(loop.length).toBeGreaterThan(0);
	const first = loop[0][0];
	const last = loop[loop.length - 1][3];
	expect(pointsEqual(first, last, epsilon)).toBe(true);
}

/**
 * Assert the winding direction of a loop.
 */
export function expectWindingDirection(loop, direction) {
	expect(windingDirection(loop)).toBe(direction);
}

/**
 * Assert two points are approximately equal.
 */
export function expectPointNear(a, b, epsilon = DEFAULT_TEST_EPSILON) {
	expect(Math.abs(a.x - b.x)).toBeLessThan(epsilon);
	expect(Math.abs(a.y - b.y)).toBeLessThan(epsilon);
}
