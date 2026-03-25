/**
 * Phase 5a: Select boundary edges based on the boolean operation.
 *
 * An edge is on the result boundary when the fill status of the region
 * to its LEFT differs from the fill status of the region to its RIGHT.
 *
 * The edge is kept oriented so that the filled region is to its left.
 */

const VALID_OPERATIONS = [
	'unite',
	'divide',
	'subtract',
	'exclude',
	'intersect',
];

/**
 * Select edges based on the boolean operation.
 * Returns array of edges to keep (oriented with the filled side on the left).
 * Edges on the boundary with filled-on-right get reversed.
 */
export function selectEdges(edges, classifications, operation, numLoops) {
	if (!VALID_OPERATIONS.includes(operation)) {
		throw new Error(
			`Invalid operation: "${operation}". Must be one of: ${VALID_OPERATIONS.join(', ')}`,
		);
	}

	if (operation === 'divide') {
		// Divide keeps all boundary edges between any differently-filled regions
		return selectDivideEdges(edges, classifications, numLoops);
	}

	const fillTest = getFillTest(operation, numLoops);
	const selected = [];

	for (const edge of edges) {
		const cls = classifications.get(edge);
		if (!cls) continue;

		const leftFilled = fillTest(cls.leftWinding, cls.leftTotal);
		const rightFilled = fillTest(cls.rightWinding, cls.rightTotal);

		if (leftFilled === rightFilled) continue; // Not a boundary edge

		if (leftFilled && !rightFilled) {
			// Correct orientation
			selected.push(edge);
		} else {
			// Filled on right — reverse the edge so filled is on left
			selected.push(reverseEdge(edge));
		}
	}

	return selected;
}

/**
 * Create a reversed copy of an edge (swap from/to, reverse curve).
 */
function reverseEdge(edge) {
	const curve = edge.curve;
	let reversedCurve;
	if (curve[1] === false) {
		// Line segment
		reversedCurve = [curve[3], false, false, curve[0]];
	} else {
		// Cubic Bezier: reverse control point order
		reversedCurve = [curve[3], curve[2], curve[1], curve[0]];
	}

	return {
		curve: reversedCurve,
		fromKey: edge.toKey,
		toKey: edge.fromKey,
		loopIndex: edge.loopIndex,
		segIndex: edge.segIndex,
		startTangent: { x: -edge.endTangent.x, y: -edge.endTangent.y },
		endTangent: { x: -edge.startTangent.x, y: -edge.startTangent.y },
		used: false,
	};
}

/**
 * For divide: select all edges that separate any two differently-winded regions.
 * Orient each edge so that a non-empty region (at least one loop contributing
 * non-zero winding) is to its left — this excludes the exterior face.
 */
function selectDivideEdges(edges, classifications, numLoops) {
	const selected = [];

	for (const edge of edges) {
		const cls = classifications.get(edge);
		if (!cls) continue;

		// An edge separates regions if the winding signature differs on left vs right
		const leftSig = cls.leftWinding.join(',');
		const rightSig = cls.rightWinding.join(',');
		if (leftSig === rightSig) continue;

		const leftInside = cls.leftTotal !== 0;
		const rightInside = cls.rightTotal !== 0;

		if (leftInside && rightInside) {
			// Both sides are inside some shape — an internal boundary between fragments
			// Include both orientations for both adjacent faces
			selected.push(edge);
			selected.push(reverseEdge(edge));
		} else if (leftInside) {
			// Only left is inside — edge is on the outer boundary, oriented correctly
			selected.push(edge);
		} else if (rightInside) {
			// Only right is inside — reverse to put the filled side on the left
			selected.push(reverseEdge(edge));
		}
		// If neither side is inside, skip (shouldn't happen for valid boundary edges)
	}

	return selected;
}

/**
 * Get the fill test function for an operation.
 * Takes (windingPerLoop, totalWinding) and returns true if the region is filled.
 */
function getFillTest(operation, numLoops) {
	switch (operation) {
		case 'unite':
			// Filled when total winding ≠ 0
			return (wpl, tw) => tw !== 0;

		case 'intersect':
			// Filled when every loop contributes non-zero winding
			return (wpl, tw) => wpl.every((w) => w !== 0);

		case 'subtract':
			// Filled when first loop ≠ 0 AND all other loops = 0
			return (wpl, tw) => {
				if (wpl[0] === 0) return false;
				for (let i = 1; i < wpl.length; i++) {
					if (wpl[i] !== 0) return false;
				}
				return true;
			};

		case 'exclude':
			// Filled when exactly one loop has non-zero winding
			return (wpl, tw) => {
				let count = 0;
				for (const w of wpl) {
					if (w !== 0) count++;
				}
				return count === 1;
			};

		default:
			return () => false;
	}
}
