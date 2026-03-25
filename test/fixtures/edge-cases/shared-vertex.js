// Two squares sharing only a single vertex at (100, 0)
export const sharedVertexA = [
	[{ x: 0, y: 0 }, false, false, { x: 100, y: 0 }],
	[{ x: 100, y: 0 }, false, false, { x: 100, y: 100 }],
	[{ x: 100, y: 100 }, false, false, { x: 0, y: 100 }],
	[{ x: 0, y: 100 }, false, false, { x: 0, y: 0 }],
];

export const sharedVertexB = [
	[{ x: 100, y: 0 }, false, false, { x: 200, y: 0 }],
	[{ x: 200, y: 0 }, false, false, { x: 200, y: 100 }],
	[{ x: 200, y: 100 }, false, false, { x: 100, y: 100 }],
	[{ x: 100, y: 100 }, false, false, { x: 100, y: 0 }],
];
