import { classifyEdges } from './algorithm/classify.js';
import { buildGraph } from './algorithm/graph.js';
import { reconstructLoops } from './algorithm/reconstruct.js';
import { selectEdges } from './algorithm/select.js';
import { findAndSplitIntersections } from './algorithm/split.js';
import { validateCollection } from './data/validate.js';
import { DEFAULT_EPSILON } from './math/point.js';

const VALID_OPERATIONS = [
	'unite',
	'divide',
	'subtract',
	'exclude',
	'intersect',
];
const MIN_LOOPS = {
	unite: 1,
	divide: 2,
	subtract: 2,
	exclude: 2,
	intersect: 2,
};

/**
 * Perform a boolean operation on a collection of Bezier Loops.
 *
 * @param {Array} collection - BezierCollection (array of BezierLoops)
 * @param {string} operation - One of: 'unite', 'divide', 'subtract', 'exclude', 'intersect'
 * @param {object} [options] - Optional configuration
 * @param {number} [options.epsilon=1e-9] - Numerical tolerance
 * @returns {Array} BezierCollection — array of result BezierLoops
 */
export function combine(collection, operation, options = {}) {
	if (!VALID_OPERATIONS.includes(operation)) {
		throw new Error(
			`Invalid operation: "${operation}". Must be one of: ${VALID_OPERATIONS.join(', ')}`,
		);
	}

	if (!Array.isArray(collection)) {
		throw new Error('Collection must be an array of BezierLoops');
	}

	const epsilon = options.epsilon ?? DEFAULT_EPSILON;

	// Step 1: Validate and normalize input
	const validated = validateCollection(collection, epsilon);

	if (validated.length === 0) return [];

	// If not enough loops for the operation, return input as-is
	if (validated.length < MIN_LOOPS[operation]) {
		return validated;
	}

	// Steps 2-6: The algorithm pipeline
	// Phase 1 & 2: Find intersections and split curves
	const { splitCollection, intersectionNodes } = findAndSplitIntersections(
		validated,
		epsilon,
	);

	// Phase 3: Build segment graph
	const { nodes, edges } = buildGraph(
		splitCollection,
		intersectionNodes,
		epsilon,
	);

	// Phase 4: Classify edges by winding
	const classifications = classifyEdges(edges, validated, epsilon);

	// Phase 5a: Select edges based on operation
	const selectedEdges = selectEdges(
		edges,
		classifications,
		operation,
		validated.length,
	);

	// Phase 5b: Reconstruct output loops
	const result = reconstructLoops(selectedEdges, epsilon);

	return result;
}
