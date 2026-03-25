// Self-intersecting path (like a bowtie/butterfly)
export const selfIntersecting = [
	[{ x: 0, y: 0 }, false, false, { x: 100, y: 100 }],
	[{ x: 100, y: 100 }, false, false, { x: 100, y: 0 }],
	[{ x: 100, y: 0 }, false, false, { x: 0, y: 100 }],
	[{ x: 0, y: 100 }, false, false, { x: 0, y: 0 }],
];
