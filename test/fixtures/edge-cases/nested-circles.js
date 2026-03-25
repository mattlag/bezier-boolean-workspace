import { makeCircle } from '../shapes/circle.js';

// Nested concentric circles with alternating winding
const K = 0.5522847498;

function makeCWCircle(cx, cy, r) {
	const kr = K * r;
	return [
		[
			{ x: cx + r, y: cy },
			{ x: cx + r, y: cy - kr },
			{ x: cx + kr, y: cy - r },
			{ x: cx, y: cy - r },
		],
		[
			{ x: cx, y: cy - r },
			{ x: cx - kr, y: cy - r },
			{ x: cx - r, y: cy - kr },
			{ x: cx - r, y: cy },
		],
		[
			{ x: cx - r, y: cy },
			{ x: cx - r, y: cy + kr },
			{ x: cx - kr, y: cy + r },
			{ x: cx, y: cy + r },
		],
		[
			{ x: cx, y: cy + r },
			{ x: cx + kr, y: cy + r },
			{ x: cx + r, y: cy + kr },
			{ x: cx + r, y: cy },
		],
	];
}

// 5 concentric circles: CCW, CW, CCW, CW, CCW (radii 50, 40, 30, 20, 10)
export const nestedCircles = [
	makeCircle(50, 50, 50),
	makeCWCircle(50, 50, 40),
	makeCircle(50, 50, 30),
	makeCWCircle(50, 50, 20),
	makeCircle(50, 50, 10),
];
