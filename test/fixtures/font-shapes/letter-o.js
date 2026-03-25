import { makeCircle } from '../shapes/circle.js';

// Letter "O": outer CCW + inner CW (hole)
export const letterO_outer = makeCircle(50, 50, 50);

// Inner circle for "O" — CW winding (reversed order)
const K = 0.5522847498;
const cx = 50,
	cy = 50,
	r = 30;
const kr = K * r;
export const letterO_inner = [
	// CW winding: reverse the CCW circle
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

export const letterO = [letterO_outer, letterO_inner];
