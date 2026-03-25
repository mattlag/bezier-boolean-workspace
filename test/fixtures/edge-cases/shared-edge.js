// Two squares sharing an edge (right edge of first = left edge of second)
export const sharedEdgeLeft = [
	[{ x: 0, y: 0 }, false, false, { x: 50, y: 0 }],
	[{ x: 50, y: 0 }, false, false, { x: 50, y: 100 }],
	[{ x: 50, y: 100 }, false, false, { x: 0, y: 100 }],
	[{ x: 0, y: 100 }, false, false, { x: 0, y: 0 }],
];

export const sharedEdgeRight = [
	[{ x: 50, y: 0 }, false, false, { x: 100, y: 0 }],
	[{ x: 100, y: 0 }, false, false, { x: 100, y: 100 }],
	[{ x: 100, y: 100 }, false, false, { x: 50, y: 100 }],
	[{ x: 50, y: 100 }, false, false, { x: 50, y: 0 }],
];
