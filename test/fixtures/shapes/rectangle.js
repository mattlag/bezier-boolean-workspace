// Tall rectangle, useful for cross-shape tests
export const tallRectangle = [
	[{ x: 30, y: 0 }, false, false, { x: 70, y: 0 }],
	[{ x: 70, y: 0 }, false, false, { x: 70, y: 100 }],
	[{ x: 70, y: 100 }, false, false, { x: 30, y: 100 }],
	[{ x: 30, y: 100 }, false, false, { x: 30, y: 0 }],
];

// Wide rectangle, overlaps with tallRectangle to form a cross
export const wideRectangle = [
	[{ x: 0, y: 30 }, false, false, { x: 100, y: 30 }],
	[{ x: 100, y: 30 }, false, false, { x: 100, y: 70 }],
	[{ x: 100, y: 70 }, false, false, { x: 0, y: 70 }],
	[{ x: 0, y: 70 }, false, false, { x: 0, y: 30 }],
];
