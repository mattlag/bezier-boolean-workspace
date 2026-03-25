import {
	aabbOverlap,
	boundingBox,
	flatness,
	isLine,
	subdivide,
	tangentAt,
} from './curve.js';
import { cross, DEFAULT_EPSILON } from './point.js';

const FLATNESS_THRESHOLD = 1e-6;
const MAX_RECURSION = 40;

/**
 * Find all intersections between two Bezier curves.
 * Returns array of { point, tA, tB }.
 */
export function curveIntersections(curveA, curveB, epsilon = DEFAULT_EPSILON) {
	const results = [];
	findIntersections(curveA, curveB, 0, 1, 0, 1, results, 0, epsilon);
	return deduplicateIntersections(results, epsilon);
}

/**
 * Recursive subdivision intersection finder.
 */
function findIntersections(
	curveA,
	curveB,
	tAMin,
	tAMax,
	tBMin,
	tBMax,
	results,
	depth,
	epsilon,
) {
	const bboxA = boundingBox(curveA);
	const bboxB = boundingBox(curveB);

	if (!aabbOverlap(bboxA, bboxB)) return;

	if (depth > MAX_RECURSION) {
		// Force base case
		const intersection = lineLineIntersect(
			curveA[0],
			curveA[3],
			curveB[0],
			curveB[3],
			tAMin,
			tAMax,
			tBMin,
			tBMax,
		);
		if (intersection) results.push(intersection);
		return;
	}

	const flatA = isLine(curveA) || flatness(curveA) < FLATNESS_THRESHOLD;
	const flatB = isLine(curveB) || flatness(curveB) < FLATNESS_THRESHOLD;

	if (flatA && flatB) {
		// Both approximately linear — use line-line intersection
		const intersection = lineLineIntersect(
			curveA[0],
			curveA[3],
			curveB[0],
			curveB[3],
			tAMin,
			tAMax,
			tBMin,
			tBMax,
		);
		if (intersection) results.push(intersection);
		return;
	}

	// Subdivide the less-flat curve (or both)
	if (!flatA && !flatB) {
		const [a1, a2] = subdivide(curveA, 0.5);
		const [b1, b2] = subdivide(curveB, 0.5);
		const tAMid = (tAMin + tAMax) / 2;
		const tBMid = (tBMin + tBMax) / 2;
		findIntersections(
			a1,
			b1,
			tAMin,
			tAMid,
			tBMin,
			tBMid,
			results,
			depth + 1,
			epsilon,
		);
		findIntersections(
			a1,
			b2,
			tAMin,
			tAMid,
			tBMid,
			tBMax,
			results,
			depth + 1,
			epsilon,
		);
		findIntersections(
			a2,
			b1,
			tAMid,
			tAMax,
			tBMin,
			tBMid,
			results,
			depth + 1,
			epsilon,
		);
		findIntersections(
			a2,
			b2,
			tAMid,
			tAMax,
			tBMid,
			tBMax,
			results,
			depth + 1,
			epsilon,
		);
	} else if (!flatA) {
		const [a1, a2] = subdivide(curveA, 0.5);
		const tAMid = (tAMin + tAMax) / 2;
		findIntersections(
			a1,
			curveB,
			tAMin,
			tAMid,
			tBMin,
			tBMax,
			results,
			depth + 1,
			epsilon,
		);
		findIntersections(
			a2,
			curveB,
			tAMid,
			tAMax,
			tBMin,
			tBMax,
			results,
			depth + 1,
			epsilon,
		);
	} else {
		const [b1, b2] = subdivide(curveB, 0.5);
		const tBMid = (tBMin + tBMax) / 2;
		findIntersections(
			curveA,
			b1,
			tAMin,
			tAMax,
			tBMin,
			tBMid,
			results,
			depth + 1,
			epsilon,
		);
		findIntersections(
			curveA,
			b2,
			tAMin,
			tAMax,
			tBMid,
			tBMax,
			results,
			depth + 1,
			epsilon,
		);
	}
}

/**
 * Line-line intersection between segments (p1→p2) and (p3→p4).
 * tAMin..tAMax and tBMin..tBMax map the local [0,1] to the original curve parameter range.
 */
function lineLineIntersect(p1, p2, p3, p4, tAMin, tAMax, tBMin, tBMax) {
	const d1 = { x: p2.x - p1.x, y: p2.y - p1.y };
	const d2 = { x: p4.x - p3.x, y: p4.y - p3.y };

	const denom = d1.x * d2.y - d1.y * d2.x;
	if (Math.abs(denom) < 1e-12) return null; // Parallel or collinear

	const d3 = { x: p3.x - p1.x, y: p3.y - p1.y };
	const tLocal = (d3.x * d2.y - d3.y * d2.x) / denom;
	const uLocal = (d3.x * d1.y - d3.y * d1.x) / denom;

	if (
		tLocal < -1e-9 ||
		tLocal > 1 + 1e-9 ||
		uLocal < -1e-9 ||
		uLocal > 1 + 1e-9
	) {
		return null;
	}

	const tClamped = Math.max(0, Math.min(1, tLocal));
	const uClamped = Math.max(0, Math.min(1, uLocal));

	const tA = tAMin + tClamped * (tAMax - tAMin);
	const tB = tBMin + uClamped * (tBMax - tBMin);

	return {
		point: {
			x: p1.x + tClamped * d1.x,
			y: p1.y + tClamped * d1.y,
		},
		tA,
		tB,
	};
}

/**
 * Remove duplicate intersections that are within epsilon of each other.
 */
function deduplicateIntersections(results, epsilon) {
	const out = [];
	for (const r of results) {
		let isDuplicate = false;
		for (const existing of out) {
			if (
				Math.abs(r.tA - existing.tA) < epsilon &&
				Math.abs(r.tB - existing.tB) < epsilon
			) {
				isDuplicate = true;
				break;
			}
		}
		if (!isDuplicate) {
			// Clamp t values to [0, 1]
			r.tA = Math.max(0, Math.min(1, r.tA));
			r.tB = Math.max(0, Math.min(1, r.tB));
			out.push(r);
		}
	}
	return out;
}

/**
 * Determine if an intersection is a tangent contact (touching but not crossing).
 * Returns true if curves touch but don't cross at the given intersection.
 */
export function isTangentIntersection(curveA, curveB, tA, tB) {
	const tanA = tangentAt(curveA, tA);
	const tanB = tangentAt(curveB, tB);
	const crossVal = cross(tanA, tanB);
	// If cross product is near zero, tangents are parallel → tangent contact
	const magA = Math.sqrt(tanA.x * tanA.x + tanA.y * tanA.y);
	const magB = Math.sqrt(tanB.x * tanB.x + tanB.y * tanB.y);
	if (magA < 1e-12 || magB < 1e-12) return true;
	return Math.abs(crossVal) / (magA * magB) < 1e-6;
}
