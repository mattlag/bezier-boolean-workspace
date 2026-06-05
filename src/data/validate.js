import { DEFAULT_EPSILON, pointsEqual } from '../math/point.js';

/**
 * Validate and normalize a BezierCollection (array of BezierLoops).
 * - Validates each curve segment
 * - Removes orphaned (disconnected) curves
 * - Closes open loops with implicit line segments
 * - Discards empty loops
 * Returns a new cleaned collection.
 */
export function validateCollection(collection, epsilon = DEFAULT_EPSILON) {
	if (!Array.isArray(collection)) return [];

	const result = [];
	for (const loop of collection) {
		const validated = validateLoop(loop, epsilon);
		if (validated && validated.length > 0) {
			result.push(validated);
		}
	}
	return result;
}

/**
 * Validate and normalize a single BezierLoop.
 * Returns a cleaned loop or null if invalid.
 */
export function validateLoop(loop, epsilon = DEFAULT_EPSILON) {
	if (!Array.isArray(loop) || loop.length === 0) return null;

	// Step 1: Filter to valid curve segments only
	const validCurves = loop
		.filter(isValidCurve)
		.map((c) => normalizeCurve(c, epsilon));
	if (validCurves.length === 0) return null;

	// Step 2: Build a connected chain — discard orphaned segments
	const connected = buildConnectedChain(validCurves, epsilon);
	if (connected.length === 0) return null;

	// Step 3: Close the loop if needed
	const closed = closeLoop(connected, epsilon);
	return closed.length > 0 ? closed : null;
}

/**
 * Check if a value is a valid BezierCurve segment.
 */
function isValidCurve(curve) {
	if (!Array.isArray(curve) || curve.length !== 4) return false;

	// p1 and p4 must be points
	if (!isPoint(curve[0]) || !isPoint(curve[3])) return false;

	// p2 and p3 must both be points or both be false
	const p2IsPoint = isPoint(curve[1]);
	const p3IsPoint = isPoint(curve[2]);
	const p2IsFalse = curve[1] === false;
	const p3IsFalse = curve[2] === false;

	if (p2IsPoint && p3IsPoint) return true;
	if (p2IsFalse && p3IsFalse) return true;
	return false; // Mixed — invalid
}

// Collapse a cubic whose control points are colinear with the chord into a true
// line segment. Font seams often use overshooting handles on a straight seam;
// keeping them as curves makes the winding-number ray cast double-count the
// degenerate "spike" and report 0 along the seam.
function normalizeCurve(curve, epsilon) {
	if (curve[1] === false) return curve;
	const [p0, p1, p2, p3] = curve;
	const dx = p3.x - p0.x;
	const dy = p3.y - p0.y;
	const lenSq = dx * dx + dy * dy;
	if (lenSq < epsilon * epsilon) return curve;
	const len = Math.sqrt(lenSq);
	const tol = Math.max(epsilon, len * 1e-6);
	const d1 = Math.abs((p1.x - p0.x) * dy - (p1.y - p0.y) * dx) / len;
	const d2 = Math.abs((p2.x - p0.x) * dy - (p2.y - p0.y) * dx) / len;
	if (d1 < tol && d2 < tol) {
		return [p0, false, false, p3];
	}
	return curve;
}

/**
 * Check if a value is a valid Point ({x, y} with finite numbers).
 */
function isPoint(p) {
	return (
		p !== null &&
		typeof p === 'object' &&
		typeof p.x === 'number' &&
		typeof p.y === 'number' &&
		isFinite(p.x) &&
		isFinite(p.y)
	);
}

/**
 * Build a connected chain from an array of valid curves.
 * Curves where p4 matches the next curve's p1 stay connected.
 * Orphaned curves are discarded.
 */
function buildConnectedChain(curves, epsilon) {
	if (curves.length <= 1) return curves;

	const chain = [curves[0]];
	for (let i = 1; i < curves.length; i++) {
		const prev = chain[chain.length - 1];
		const curr = curves[i];
		if (pointsEqual(prev[3], curr[0], epsilon)) {
			chain.push(curr);
		}
		// else: orphaned — skip
	}
	return chain;
}

/**
 * Close a loop if the last p4 doesn't match the first p1.
 * Adds an implicit line segment to close.
 */
function closeLoop(curves, epsilon) {
	if (curves.length === 0) return curves;

	const first = curves[0];
	const last = curves[curves.length - 1];

	if (pointsEqual(last[3], first[0], epsilon)) {
		return curves; // Already closed
	}

	// Add implicit closing line segment
	return [...curves, [last[3], false, false, first[0]]];
}
