import {
	cwSquare,
	disjointCircle,
	disjointSquare,
	figureEight,
	figureEightWithCircle,
	largeSquare,
	letterO_inner,
	letterO_outer,
	letterO_twoCrescents,
	nestedCircles,
	offsetCircle,
	offsetCircle2,
	offsetSquare,
	phi,
	phi_bar,
	phi_inner,
	phi_outer,
	selfIntersecting,
	sharedEdgeLeft,
	sharedEdgeRight,
	sharedVertexA,
	sharedVertexB,
	smallCenteredSquare,
	smallCircle,
	tallRectangle,
	unitCircle,
	unitSquare,
	unitTriangle,
	wideRectangle,
} from '../fixtures/index.js';

const ALL_OPS = ['unite', 'intersect', 'subtract', 'exclude', 'divide'];

/**
 * Sections of visual test cases, each with a heading and entries.
 * Every entry runs all 5 boolean operations.
 */
export const visualTestSections = [];

function addSection(heading, entries) {
	const cases = [];
	for (const { name, collection, operations } of entries) {
		for (const op of operations || ALL_OPS) {
			cases.push({ name, collection, operation: op });
		}
	}
	visualTestSections.push({ heading, cases });
}

// ── Squares ──────────────────────────────────────────
addSection('shapes/square.js', [
	{ name: 'Two overlapping squares', collection: [unitSquare, offsetSquare] },
	{ name: 'Non-overlapping squares', collection: [unitSquare, disjointSquare] },
	{
		name: 'Large + small centered',
		collection: [unitSquare, smallCenteredSquare],
	},
	{
		name: 'Large covering small',
		collection: [largeSquare, smallCenteredSquare],
	},
	{ name: 'CCW + CW squares', collection: [unitSquare, cwSquare] },
]);

// ── Circles ──────────────────────────────────────────
addSection('shapes/circle.js', [
	{ name: 'Two overlapping circles', collection: [unitCircle, offsetCircle] },
	{
		name: 'Three overlapping circles',
		collection: [unitCircle, offsetCircle, offsetCircle2],
	},
	{ name: 'Circle inside circle', collection: [unitCircle, smallCircle] },
	{ name: 'Non-overlapping circles', collection: [unitCircle, disjointCircle] },
]);

// ── Triangle ─────────────────────────────────────────
addSection('shapes/triangle.js', [
	{ name: 'Triangle + square', collection: [unitTriangle, offsetSquare] },
	{ name: 'Triangle + circle', collection: [unitTriangle, unitCircle] },
]);

// ── Rectangle (cross shape) ─────────────────────────
addSection('shapes/rectangle.js', [
	{
		name: 'Cross shape (tall + wide)',
		collection: [tallRectangle, wideRectangle],
	},
]);

// ── Font shapes: Letter O ────────────────────────────
addSection('font-shapes/letter-o.js', [
	{
		name: 'Letter "O" (outer + hole)',
		collection: [letterO_outer, letterO_inner],
	},
	{ name: 'Outer ring only (single loop)', collection: [letterO_outer] },
]);
// ── Font shapes: Letter O from two crescents ─────────────
addSection('font-shapes/letter-o-two-crescents.js', [
	{
		name: 'Letter O from two crescents',
		collection: letterO_twoCrescents,
		operations: ['unite'],
	},
]);
// ── Font shapes: Phi (Φ) ─────────────────────────────
addSection('font-shapes/phi.js', [
	{ name: 'Phi — all 3 loops', collection: phi },
	{ name: 'Outer CW + inner CCW only', collection: [phi_outer, phi_inner] },
	{ name: 'Outer CW + bar CW only', collection: [phi_outer, phi_bar] },
	{ name: 'Inner CCW + bar CW only', collection: [phi_inner, phi_bar] },
]);

// ── Font shapes: Figure-8 ────────────────────────────
addSection('font-shapes/figure-eight.js', [
	{ name: 'Figure-8 self-intersecting', collection: [figureEight] },
]);

// ── Edge cases: Nested circles ───────────────────────
addSection('edge-cases/nested-circles.js', [
	{ name: 'Five nested concentric circles', collection: nestedCircles },
]);

// ── Edge cases: Shared edge ──────────────────────────
addSection('edge-cases/shared-edge.js', [
	{
		name: 'Two shapes sharing an edge',
		collection: [sharedEdgeLeft, sharedEdgeRight],
	},
]);

// ── Edge cases: Shared vertex ────────────────────────
addSection('edge-cases/shared-vertex.js', [
	{
		name: 'Two shapes sharing a vertex',
		collection: [sharedVertexA, sharedVertexB],
	},
]);

// ── Edge cases: Self-intersecting ────────────────────
addSection('edge-cases/self-intersecting.js', [
	{ name: 'Self-intersecting bowtie', collection: [selfIntersecting] },
	{
		name: 'Figure-8 + circle at crossing',
		collection: [figureEightWithCircle.eight, figureEightWithCircle.circle],
	},
]);
