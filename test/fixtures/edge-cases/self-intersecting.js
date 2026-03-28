import { makeCircle } from '../shapes/circle.js';

// Self-intersecting path (like a bowtie/butterfly)
export const selfIntersecting = [
	[{ x: 0, y: 0 }, false, false, { x: 100, y: 100 }],
	[{ x: 100, y: 100 }, false, false, { x: 100, y: 0 }],
	[{ x: 100, y: 0 }, false, false, { x: 0, y: 100 }],
	[{ x: 0, y: 100 }, false, false, { x: 0, y: 0 }],
];

// Figure-8 whose self-intersection (50,50) sits inside a circle
export const figureEightWithCircle = {
	eight: [
		[
			{ x: 50, y: 50 },
			{ x: 100, y: 0 },
			{ x: 100, y: 100 },
			{ x: 50, y: 50 },
		],
		[
			{ x: 50, y: 50 },
			{ x: 0, y: 0 },
			{ x: 0, y: 100 },
			{ x: 50, y: 50 },
		],
	],
	circle: makeCircle(50, 50, 35),
};
