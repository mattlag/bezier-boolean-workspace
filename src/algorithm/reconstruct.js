import { DEFAULT_EPSILON } from '../math/point.js';

/**
 * Phase 5b: Reconstruct output BezierLoops from the selected edges.
 *
 * Chains selected edges back into closed loops by following connected endpoints.
 * At intersection nodes with multiple outgoing edges, uses angular ordering
 * to correctly trace face boundaries.
 *
 * Returns an array of BezierLoops.
 */
export function reconstructLoops(selectedEdges, epsilon = DEFAULT_EPSILON) {
	if (selectedEdges.length === 0) return [];

	// Reset used flags
	for (const edge of selectedEdges) {
		edge.used = false;
	}

	// Build adjacency: fromKey → [edges]
	const adjacency = new Map();
	for (const edge of selectedEdges) {
		const key = edge.fromKey;
		if (!adjacency.has(key)) adjacency.set(key, []);
		adjacency.get(key).push(edge);
	}

	const loops = [];

	for (const edge of selectedEdges) {
		if (edge.used) continue;

		const loop = traceLoop(edge, adjacency, epsilon);
		if (loop && loop.length > 0) {
			loops.push(loop);
		}
	}

	return loops;
}

/**
 * Trace a closed loop starting from the given edge.
 * At each node, selects the next edge using angular ordering:
 * pick the edge that is next in CW order after the reverse of the incoming direction.
 * This traces the face boundary to the left of the edges.
 */
function traceLoop(startEdge, adjacency, epsilon) {
	const curves = [];
	let current = startEdge;
	const startKey = current.fromKey;
	let safety = 0;
	const maxSteps = 10000;

	while (safety < maxSteps) {
		if (current.used) break;
		current.used = true;
		curves.push(current.curve);

		const nextKey = current.toKey;

		// Check if we've closed the loop
		if (nextKey === startKey && curves.length > 0) {
			return curves;
		}

		// Find the next edge using angular ordering
		const candidates = adjacency.get(nextKey);
		if (!candidates) break;

		const unused = candidates.filter((e) => !e.used);
		if (unused.length === 0) break;

		if (unused.length === 1) {
			current = unused[0];
		} else {
			// Multiple choices: pick the edge that makes the smallest CW turn
			// from the incoming direction. This traces the left face.
			const inAngle = Math.atan2(-current.endTangent.y, -current.endTangent.x);

			let bestEdge = null;
			let bestDiff = Infinity;

			for (const e of unused) {
				const outAngle = Math.atan2(e.startTangent.y, e.startTangent.x);
				// CW angular difference from inAngle to outAngle
				let diff = inAngle - outAngle;
				while (diff <= 0) diff += 2 * Math.PI;
				while (diff > 2 * Math.PI) diff -= 2 * Math.PI;
				if (diff < bestDiff) {
					bestDiff = diff;
					bestEdge = e;
				}
			}

			if (!bestEdge) break;
			current = bestEdge;
		}

		safety++;
	}

	return curves.length > 0 ? curves : null;
}
