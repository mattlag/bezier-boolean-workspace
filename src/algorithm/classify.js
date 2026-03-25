import { evaluate, tangentAt } from '../math/curve.js';
import { DEFAULT_EPSILON } from '../math/point.js';
import { windingNumber } from '../math/winding.js';

/**
 * Phase 4: Classify edges by the winding numbers on each side.
 *
 * For each edge, compute the winding number of the region to its LEFT and RIGHT
 * with respect to each original loop. An edge is a boundary edge when the fill
 * status differs between the two sides.
 *
 * Returns a Map<edge, { leftWinding: number[], rightWinding: number[],
 *                        leftTotal: number, rightTotal: number }>
 */
export function classifyEdges(
	edges,
	originalCollection,
	epsilon = DEFAULT_EPSILON,
) {
	const classifications = new Map();

	for (const edge of edges) {
		const { left, right } = getSamplePoints(edge.curve);

		const leftWinding = [];
		const rightWinding = [];
		let leftTotal = 0;
		let rightTotal = 0;

		for (let li = 0; li < originalCollection.length; li++) {
			const wl = windingNumber(left, originalCollection[li]);
			const wr = windingNumber(right, originalCollection[li]);
			leftWinding.push(wl);
			rightWinding.push(wr);
			leftTotal += wl;
			rightTotal += wr;
		}

		classifications.set(edge, {
			leftWinding,
			rightWinding,
			leftTotal,
			rightTotal,
		});
	}

	return classifications;
}

/**
 * Get sample points on both sides of the midpoint of a curve.
 * Uses a perpendicular offset from the tangent at t=0.5.
 * Offset scales with segment chord length for robustness with short segments.
 */
function getSamplePoints(curve) {
	const midPt = evaluate(curve, 0.5);
	const tan = tangentAt(curve, 0.5);

	const len = Math.sqrt(tan.x * tan.x + tan.y * tan.y);
	if (len < 1e-12) {
		return { left: midPt, right: midPt };
	}

	// Left normal (rotate tangent 90° CCW)
	const nx = -tan.y / len;
	const ny = tan.x / len;

	// Adaptive offset: scale with chord length, with a minimum
	const chordLen = Math.sqrt(
		(curve[3].x - curve[0].x) ** 2 + (curve[3].y - curve[0].y) ** 2,
	);
	const offset = Math.max(0.5, chordLen * 0.05);

	return {
		left: { x: midPt.x + nx * offset, y: midPt.y + ny * offset },
		right: { x: midPt.x - nx * offset, y: midPt.y - ny * offset },
	};
}
