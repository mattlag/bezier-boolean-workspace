import {
	disjointSquare,
	figureEight,
	letterO_inner,
	letterO_outer,
	nestedCircles,
	offsetCircle,
	offsetCircle2,
	offsetSquare,
	smallCenteredSquare,
	tallRectangle,
	unitCircle,
	unitSquare,
	wideRectangle,
} from '../fixtures/index.js';

const OPERATIONS = ['unite', 'divide', 'subtract', 'exclude', 'intersect'];

/**
 * Each test case: { name, collection, operations }
 * If operations is omitted, all 5 are used.
 */
export const visualTestCases = [];

// Helper to add a shape set for multiple operations
function addCases(name, collection, operations = OPERATIONS) {
	for (const op of operations) {
		visualTestCases.push({
			name: `${name} — ${op}`,
			collection,
			operation: op,
		});
	}
}

addCases('Two overlapping squares', [unitSquare, offsetSquare]);
addCases('Two non-overlapping squares', [unitSquare, disjointSquare]);
addCases('Two overlapping circles', [unitCircle, offsetCircle]);
addCases('Large square + small centered square', [
	unitSquare,
	smallCenteredSquare,
]);
addCases(
	'Letter "O" (outer + hole)',
	[letterO_outer, letterO_inner],
	['unite', 'subtract'],
);
addCases('Figure-8 (self-intersecting)', [figureEight], ['unite']);
addCases(
	'Three overlapping circles',
	[unitCircle, offsetCircle, offsetCircle2],
	['unite', 'intersect', 'exclude'],
);
addCases('Cross shape (rectangles)', [tallRectangle, wideRectangle]);
addCases('Nested concentric circles', nestedCircles, ['unite', 'subtract']);
