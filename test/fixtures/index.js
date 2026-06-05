// Barrel re-export for all test fixtures
export {
	disjointCircle,
	makeCircle,
	offsetCircle,
	offsetCircle2,
	smallCircle,
	unitCircle,
} from './shapes/circle.js';
export { tallRectangle, wideRectangle } from './shapes/rectangle.js';
export {
	cwSquare,
	disjointSquare,
	largeSquare,
	offsetSquare,
	smallCenteredSquare,
	unitSquare,
} from './shapes/square.js';
export { unitTriangle } from './shapes/triangle.js';

export { figureEight } from './font-shapes/figure-eight.js';
export {
	letterO_leftCrescent,
	letterO_rightCrescent,
	letterO_twoCrescents,
} from './font-shapes/letter-o-two-crescents.js';
export {
	letterO,
	letterO_inner,
	letterO_outer,
} from './font-shapes/letter-o.js';
export { phi, phi_bar, phi_inner, phi_outer } from './font-shapes/phi.js';

export { nestedCircles } from './edge-cases/nested-circles.js';
export {
	figureEightWithCircle,
	selfIntersecting,
} from './edge-cases/self-intersecting.js';
export { sharedEdgeLeft, sharedEdgeRight } from './edge-cases/shared-edge.js';
export { sharedVertexA, sharedVertexB } from './edge-cases/shared-vertex.js';
