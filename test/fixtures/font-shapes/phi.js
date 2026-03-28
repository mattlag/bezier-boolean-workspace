import { makeCircle } from '../shapes/circle.js';

// Greek letter Phi (Φ): large CW outer circle, small CCW inner circle, CW vertical bar
// Center at (50, 50). Outer r=50, inner r=30, bar width=16, bar extends 15 above/below outer circle.

const K = 0.5522847498;

// ── Outer circle: CW (clockwise) ─────────────────────
const ocx = 50,
	ocy = 50,
	or_ = 50;
const okr = K * or_;
export const phi_outer = [
	[
		{ x: ocx + or_, y: ocy },
		{ x: ocx + or_, y: ocy - okr },
		{ x: ocx + okr, y: ocy - or_ },
		{ x: ocx, y: ocy - or_ },
	],
	[
		{ x: ocx, y: ocy - or_ },
		{ x: ocx - okr, y: ocy - or_ },
		{ x: ocx - or_, y: ocy - okr },
		{ x: ocx - or_, y: ocy },
	],
	[
		{ x: ocx - or_, y: ocy },
		{ x: ocx - or_, y: ocy + okr },
		{ x: ocx - okr, y: ocy + or_ },
		{ x: ocx, y: ocy + or_ },
	],
	[
		{ x: ocx, y: ocy + or_ },
		{ x: ocx + okr, y: ocy + or_ },
		{ x: ocx + or_, y: ocy + okr },
		{ x: ocx + or_, y: ocy },
	],
];

// ── Inner circle: CCW (counterclockwise) ──────────────
const ir = 30;
export const phi_inner = makeCircle(50, 50, ir);

// ── Vertical bar: CW rectangle, 16 wide, extends 15 past outer circle ──
const bx = 50 - 8; // left edge at x=42
const bTop = ocy - or_ - 15; // y = -15
const bBot = ocy + or_ + 15; // y = 115
const bw = 16;
export const phi_bar = [
	[{ x: bx, y: bTop }, false, false, { x: bx, y: bBot }],
	[{ x: bx, y: bBot }, false, false, { x: bx + bw, y: bBot }],
	[{ x: bx + bw, y: bBot }, false, false, { x: bx + bw, y: bTop }],
	[{ x: bx + bw, y: bTop }, false, false, { x: bx, y: bTop }],
];

// Full phi collection: all three loops
export const phi = [phi_outer, phi_inner, phi_bar];
