/**
 * Default epsilon for floating-point comparisons.
 */
export const DEFAULT_EPSILON = 1e-9;

/**
 * Check if two points are equal within epsilon.
 */
export function pointsEqual(a, b, epsilon = DEFAULT_EPSILON) {
	return Math.abs(a.x - b.x) < epsilon && Math.abs(a.y - b.y) < epsilon;
}

/**
 * Euclidean distance between two points.
 */
export function distance(a, b) {
	const dx = a.x - b.x;
	const dy = a.y - b.y;
	return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Squared distance between two points (avoids sqrt).
 */
export function distanceSq(a, b) {
	const dx = a.x - b.x;
	const dy = a.y - b.y;
	return dx * dx + dy * dy;
}

/**
 * Linear interpolation between two points at parameter t.
 */
export function lerp(a, b, t) {
	return {
		x: a.x + (b.x - a.x) * t,
		y: a.y + (b.y - a.y) * t,
	};
}

/**
 * 2D cross product of vectors (a→b) and (a→c).
 * Positive if c is to the left of a→b.
 */
export function cross(a, b) {
	return a.x * b.y - a.y * b.x;
}

/**
 * Dot product of two vectors (treated as points / direction vectors).
 */
export function dot(a, b) {
	return a.x * b.x + a.y * b.y;
}

/**
 * Subtract point b from point a, returning a vector.
 */
export function subtract(a, b) {
	return { x: a.x - b.x, y: a.y - b.y };
}

/**
 * Add two points/vectors.
 */
export function add(a, b) {
	return { x: a.x + b.x, y: a.y + b.y };
}

/**
 * Scale a point/vector by a scalar.
 */
export function scale(p, s) {
	return { x: p.x * s, y: p.y * s };
}

/**
 * Length of a vector.
 */
export function length(v) {
	return Math.sqrt(v.x * v.x + v.y * v.y);
}
