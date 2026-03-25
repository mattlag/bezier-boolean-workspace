import { lerp as lerpPoint } from './point.js';

/**
 * Check if a curve segment is a straight line (control points are false).
 */
export function isLine(curve) {
	return curve[1] === false && curve[2] === false;
}

/**
 * Evaluate a cubic Bezier curve at parameter t using de Casteljau's algorithm.
 * Returns the point on the curve.
 */
export function evaluate(curve, t) {
	if (isLine(curve)) {
		return lerpPoint(curve[0], curve[3], t);
	}

	const [p0, p1, p2, p3] = curve;
	const mt = 1 - t;
	const mt2 = mt * mt;
	const t2 = t * t;

	return {
		x:
			mt2 * mt * p0.x + 3 * mt2 * t * p1.x + 3 * mt * t2 * p2.x + t2 * t * p3.x,
		y:
			mt2 * mt * p0.y + 3 * mt2 * t * p1.y + 3 * mt * t2 * p2.y + t2 * t * p3.y,
	};
}

/**
 * Compute the tangent vector (first derivative) at parameter t.
 * Returns a direction vector (not normalized).
 */
export function tangentAt(curve, t) {
	if (isLine(curve)) {
		return {
			x: curve[3].x - curve[0].x,
			y: curve[3].y - curve[0].y,
		};
	}

	const [p0, p1, p2, p3] = curve;
	const mt = 1 - t;
	const mt2 = mt * mt;
	const t2 = t * t;

	// B'(t) = 3(1-t)^2(P1-P0) + 6(1-t)t(P2-P1) + 3t^2(P3-P2)
	return {
		x:
			3 * mt2 * (p1.x - p0.x) +
			6 * mt * t * (p2.x - p1.x) +
			3 * t2 * (p3.x - p2.x),
		y:
			3 * mt2 * (p1.y - p0.y) +
			6 * mt * t * (p2.y - p1.y) +
			3 * t2 * (p3.y - p2.y),
	};
}

/**
 * Split a cubic Bezier curve at parameter t into two curves.
 * Returns [leftCurve, rightCurve].
 */
export function subdivide(curve, t) {
	if (isLine(curve)) {
		const mid = lerpPoint(curve[0], curve[3], t);
		return [
			[curve[0], false, false, mid],
			[mid, false, false, curve[3]],
		];
	}

	const [p0, p1, p2, p3] = curve;

	// de Casteljau intermediate points
	const p01 = lerpPoint(p0, p1, t);
	const p12 = lerpPoint(p1, p2, t);
	const p23 = lerpPoint(p2, p3, t);
	const p012 = lerpPoint(p01, p12, t);
	const p123 = lerpPoint(p12, p23, t);
	const p0123 = lerpPoint(p012, p123, t);

	return [
		[p0, p01, p012, p0123],
		[p0123, p123, p23, p3],
	];
}

/**
 * Compute the axis-aligned bounding box of a curve.
 * Returns { minX, minY, maxX, maxY }.
 */
export function boundingBox(curve) {
	if (isLine(curve)) {
		const [p0, , , p3] = curve;
		return {
			minX: Math.min(p0.x, p3.x),
			minY: Math.min(p0.y, p3.y),
			maxX: Math.max(p0.x, p3.x),
			maxY: Math.max(p0.y, p3.y),
		};
	}

	const [p0, p1, p2, p3] = curve;
	let minX = Math.min(p0.x, p3.x);
	let maxX = Math.max(p0.x, p3.x);
	let minY = Math.min(p0.y, p3.y);
	let maxY = Math.max(p0.y, p3.y);

	// Find extrema by solving derivative = 0 for each axis
	// B'(t) = at^2 + bt + c  (derivative of cubic is quadratic)
	for (const axis of ['x', 'y']) {
		const a = -3 * p0[axis] + 9 * p1[axis] - 9 * p2[axis] + 3 * p3[axis];
		const b = 6 * p0[axis] - 12 * p1[axis] + 6 * p2[axis];
		const c = -3 * p0[axis] + 3 * p1[axis];

		const roots = solveQuadratic(a, b, c);
		for (const t of roots) {
			if (t > 0 && t < 1) {
				const val = evaluate(curve, t)[axis];
				if (axis === 'x') {
					minX = Math.min(minX, val);
					maxX = Math.max(maxX, val);
				} else {
					minY = Math.min(minY, val);
					maxY = Math.max(maxY, val);
				}
			}
		}
	}

	return { minX, minY, maxX, maxY };
}

/**
 * Test whether two AABBs overlap.
 */
export function aabbOverlap(a, b) {
	return (
		a.minX <= b.maxX && a.maxX >= b.minX && a.minY <= b.maxY && a.maxY >= b.minY
	);
}

/**
 * Measure how "flat" a curve is — the maximum distance from control points
 * to the baseline (line from p0 to p3).
 */
export function flatness(curve) {
	if (isLine(curve)) return 0;

	const [p0, p1, p2, p3] = curve;
	// Distance from a point to a line defined by two endpoints
	const dx = p3.x - p0.x;
	const dy = p3.y - p0.y;
	const lenSq = dx * dx + dy * dy;

	if (lenSq < 1e-20) {
		// Degenerate: start and end are the same point
		const d1 = Math.sqrt((p1.x - p0.x) ** 2 + (p1.y - p0.y) ** 2);
		const d2 = Math.sqrt((p2.x - p0.x) ** 2 + (p2.y - p0.y) ** 2);
		return Math.max(d1, d2);
	}

	const d1 =
		Math.abs(dx * (p0.y - p1.y) - dy * (p0.x - p1.x)) / Math.sqrt(lenSq);
	const d2 =
		Math.abs(dx * (p0.y - p2.y) - dy * (p0.x - p2.x)) / Math.sqrt(lenSq);
	return Math.max(d1, d2);
}

/**
 * Solve quadratic equation at^2 + bt + c = 0.
 * Returns array of real roots.
 */
function solveQuadratic(a, b, c) {
	const roots = [];
	if (Math.abs(a) < 1e-12) {
		// Linear: bt + c = 0
		if (Math.abs(b) > 1e-12) {
			roots.push(-c / b);
		}
		return roots;
	}

	const discriminant = b * b - 4 * a * c;
	if (discriminant < 0) return roots;

	if (discriminant < 1e-12) {
		roots.push(-b / (2 * a));
	} else {
		const sqrtD = Math.sqrt(discriminant);
		roots.push((-b - sqrtD) / (2 * a));
		roots.push((-b + sqrtD) / (2 * a));
	}

	return roots;
}
