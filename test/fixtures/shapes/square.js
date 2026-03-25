// Unit square: 100x100 at origin, CCW winding
export const unitSquare = [
	[{ x: 0, y: 0 }, false, false, { x: 100, y: 0 }],
	[{ x: 100, y: 0 }, false, false, { x: 100, y: 100 }],
	[{ x: 100, y: 100 }, false, false, { x: 0, y: 100 }],
	[{ x: 0, y: 100 }, false, false, { x: 0, y: 0 }],
];

// Square offset to the right, overlapping unitSquare by 50%
export const offsetSquare = [
	[{ x: 50, y: 0 }, false, false, { x: 150, y: 0 }],
	[{ x: 150, y: 0 }, false, false, { x: 150, y: 100 }],
	[{ x: 150, y: 100 }, false, false, { x: 50, y: 100 }],
	[{ x: 50, y: 100 }, false, false, { x: 50, y: 0 }],
];

// Small square centered inside unitSquare
export const smallCenteredSquare = [
	[{ x: 25, y: 25 }, false, false, { x: 75, y: 25 }],
	[{ x: 75, y: 25 }, false, false, { x: 75, y: 75 }],
	[{ x: 75, y: 75 }, false, false, { x: 25, y: 75 }],
	[{ x: 25, y: 75 }, false, false, { x: 25, y: 25 }],
];

// Non-overlapping square far to the right
export const disjointSquare = [
	[{ x: 200, y: 0 }, false, false, { x: 300, y: 0 }],
	[{ x: 300, y: 0 }, false, false, { x: 300, y: 100 }],
	[{ x: 300, y: 100 }, false, false, { x: 200, y: 100 }],
	[{ x: 200, y: 100 }, false, false, { x: 200, y: 0 }],
];

// CW wound square (opposite winding of unitSquare)
export const cwSquare = [
	[{ x: 0, y: 0 }, false, false, { x: 0, y: 100 }],
	[{ x: 0, y: 100 }, false, false, { x: 100, y: 100 }],
	[{ x: 100, y: 100 }, false, false, { x: 100, y: 0 }],
	[{ x: 100, y: 0 }, false, false, { x: 0, y: 0 }],
];

// Large square that fully covers unitSquare
export const largeSquare = [
	[{ x: -50, y: -50 }, false, false, { x: 150, y: -50 }],
	[{ x: 150, y: -50 }, false, false, { x: 150, y: 150 }],
	[{ x: 150, y: 150 }, false, false, { x: -50, y: 150 }],
	[{ x: -50, y: 150 }, false, false, { x: -50, y: -50 }],
];
