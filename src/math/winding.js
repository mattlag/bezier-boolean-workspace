import { boundingBox, isLine } from './curve.js';

/**
 * Compute the winding number of a point with respect to a BezierLoop.
 * Uses a horizontal ray cast to +∞ in x.
 */
export function windingNumber(point, loop) {
	let winding = 0;

	for (const curve of loop) {
		winding += curveWindingContribution(point, curve);
	}

	return winding;
}

/**
 * Winding contribution of a single curve segment for a horizontal ray from point.
 */
function curveWindingContribution(point, curve) {
	const bbox = boundingBox(curve);

	// Quick reject: if point is above or below the curve's y range, no crossing
	if (point.y < bbox.minY || point.y > bbox.maxY) return 0;
	// Quick reject: if point is to the right of the curve's x range, no crossing
	if (point.x > bbox.maxX) return 0;

	if (isLine(curve)) {
		return lineWindingContribution(point, curve[0], curve[3]);
	}

	return bezierWindingContribution(point, curve);
}

/**
 * Winding contribution from a line segment.
 */
function lineWindingContribution(point, p0, p3) {
	const y = point.y;

	// Check if ray can cross this segment vertically
	if (p0.y <= y && p3.y > y) {
		// Upward crossing — check if intersection is to the right of point
		const t = (y - p0.y) / (p3.y - p0.y);
		const xAtT = p0.x + t * (p3.x - p0.x);
		if (xAtT > point.x) return 1;
	} else if (p3.y <= y && p0.y > y) {
		// Downward crossing
		const t = (y - p0.y) / (p3.y - p0.y);
		const xAtT = p0.x + t * (p3.x - p0.x);
		if (xAtT > point.x) return -1;
	}

	return 0;
}

/**
 * Winding contribution from a cubic Bezier segment.
 * Subdivide recursively until flat enough to approximate with line segments.
 */
function bezierWindingContribution(point, curve, depth = 0) {
	if (depth > 20) {
		// Fallback to line approximation at max depth
		return lineWindingContribution(point, curve[0], curve[3]);
	}

	const bbox = boundingBox(curve);
	if (point.y < bbox.minY || point.y > bbox.maxY) return 0;
	if (point.x > bbox.maxX) return 0;

	// Check flatness: if control points are close to the baseline, use line approx
	const [p0, p1, p2, p3] = curve;
	const dx = p3.x - p0.x;
	const dy = p3.y - p0.y;
	const lenSq = dx * dx + dy * dy;

	if (lenSq > 1e-20) {
		const invLen = 1 / Math.sqrt(lenSq);
		const d1 = Math.abs(dx * (p0.y - p1.y) - dy * (p0.x - p1.x)) * invLen;
		const d2 = Math.abs(dx * (p0.y - p2.y) - dy * (p0.x - p2.x)) * invLen;
		if (Math.max(d1, d2) < 0.001) {
			return lineWindingContribution(point, p0, p3);
		}
	}

	// Subdivide and recurse
	const m01 = mid(p0, p1);
	const m12 = mid(p1, p2);
	const m23 = mid(p2, p3);
	const m012 = mid(m01, m12);
	const m123 = mid(m12, m23);
	const m0123 = mid(m012, m123);

	const left = [p0, m01, m012, m0123];
	const right = [m0123, m123, m23, p3];

	return (
		bezierWindingContribution(point, left, depth + 1) +
		bezierWindingContribution(point, right, depth + 1)
	);
}

function mid(a, b) {
	return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

/**
 * Compute the signed area of a BezierLoop.
 * Uses ∫ x dy (integral of x(t)*y'(t) dt) for all segment types.
 * Positive = CCW, Negative = CW (in math coordinates with Y up).
 */
export function signedArea(loop) {
	let area = 0;

	for (const curve of loop) {
		if (isLine(curve)) {
			// ∫ x(t)*y'(t) dt for a line from p0 to p3 = (p3.y - p0.y) * (p3.x + p0.x) / 2
			const p0 = curve[0];
			const p3 = curve[3];
			area += ((p3.y - p0.y) * (p3.x + p0.x)) / 2;
		} else {
			// For cubic Bezier, integrate x*dy using the parametric form.
			// Closed-form for cubic Bezier signed area contribution:
			// Area = integral from 0 to 1 of x(t) * y'(t) dt
			const [p0, p1, p2, p3] = curve;
			area += cubicSignedAreaContribution(p0, p1, p2, p3);
		}
	}

	return area;
}

/**
 * Signed area contribution from a cubic Bezier segment.
 * Computes integral of x(t) * y'(t) dt from 0 to 1
 * using Gaussian quadrature for numerical reliability.
 */
function cubicSignedAreaContribution(p0, p1, p2, p3) {
	return numericalSignedAreaContribution(p0, p1, p2, p3);
}

/**
 * Numerical integration of x(t)*y'(t) using Gaussian quadrature (5-point).
 */
function numericalSignedAreaContribution(p0, p1, p2, p3) {
	const curve = [p0, p1, p2, p3];
	// 5-point Gauss-Legendre quadrature on [0, 1]
	const points = [
		{ t: 0.04691007703067, w: 0.1184634425281 },
		{ t: 0.23076534494716, w: 0.23931433524968 },
		{ t: 0.5, w: 0.28444444444444 },
		{ t: 0.76923465505284, w: 0.23931433524968 },
		{ t: 0.95308992296933, w: 0.1184634425281 },
	];

	let integral = 0;
	for (const { t, w } of points) {
		const mt = 1 - t;
		const mt2 = mt * mt;
		const t2 = t * t;

		const x =
			mt2 * mt * p0.x + 3 * mt2 * t * p1.x + 3 * mt * t2 * p2.x + t2 * t * p3.x;
		const dy =
			3 *
			(mt2 * (p1.y - p0.y) + 2 * mt * t * (p2.y - p1.y) + t2 * (p3.y - p2.y));

		integral += w * x * dy;
	}

	return integral;
}

/**
 * Determine the winding direction of a BezierLoop.
 * Returns "cw" or "ccw".
 */
export function windingDirection(loop) {
	const area = signedArea(loop);
	// In screen coordinates (Y down): negative area = CW, positive = CCW
	// But per data-structures.md convention:
	// Positive signed area → CCW, Negative → CW
	return area >= 0 ? 'ccw' : 'cw';
}
