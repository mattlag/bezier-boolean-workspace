// Cubic Bezier circle approximation
// Kappa = 4 * (sqrt(2) - 1) / 3 ≈ 0.5522847498
const K = 0.5522847498;

/**
 * Create a CCW circle as a 4-segment cubic Bezier loop.
 * @param {number} cx - center x
 * @param {number} cy - center y
 * @param {number} r - radius
 */
export function makeCircle(cx, cy, r) {
	const kr = K * r;
	return [
		// Right to top
		[
			{ x: cx + r, y: cy },
			{ x: cx + r, y: cy + kr },
			{ x: cx + kr, y: cy + r },
			{ x: cx, y: cy + r },
		],
		// Top to left
		[
			{ x: cx, y: cy + r },
			{ x: cx - kr, y: cy + r },
			{ x: cx - r, y: cy + kr },
			{ x: cx - r, y: cy },
		],
		// Left to bottom
		[
			{ x: cx - r, y: cy },
			{ x: cx - r, y: cy - kr },
			{ x: cx - kr, y: cy - r },
			{ x: cx, y: cy - r },
		],
		// Bottom to right
		[
			{ x: cx, y: cy - r },
			{ x: cx + kr, y: cy - r },
			{ x: cx + r, y: cy - kr },
			{ x: cx + r, y: cy },
		],
	];
}

// Standard circle at origin, radius 50
export const unitCircle = makeCircle(50, 50, 50);

// Circle offset to the right, overlapping unitCircle
export const offsetCircle = makeCircle(80, 50, 50);

// Small circle centered inside unitCircle
export const smallCircle = makeCircle(50, 50, 20);

// Non-overlapping circle far away
export const disjointCircle = makeCircle(250, 50, 50);

// Second and third overlapping circles for multi-circle tests
export const offsetCircle2 = makeCircle(65, 76, 50);
