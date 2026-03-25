import { evaluate, tangentAt } from '../math/curve.js';
import { DEFAULT_EPSILON } from '../math/point.js';
import { pointKey } from './split.js';

/**
 * Phase 3: Build a planar graph from split segments.
 *
 * Nodes: unique endpoints (within epsilon).
 * Edges: directed curve segments with metadata.
 * Duplicate collinear edges (same from/to nodes, same geometry) are merged.
 *
 * Returns: { nodes: Map<key, Node>, edges: Edge[] }
 *   Node: { key, point, outgoing: Edge[], incoming: Edge[] }
 *   Edge: { curve, fromKey, toKey, loopIndex, segIndex, startTangent, endTangent, used: false }
 */
export function buildGraph(
	splitCollection,
	intersectionNodes,
	epsilon = DEFAULT_EPSILON,
) {
	const nodes = new Map(); // key → Node
	const edges = [];

	for (let li = 0; li < splitCollection.length; li++) {
		const loop = splitCollection[li];
		for (let si = 0; si < loop.length; si++) {
			const curve = loop[si];
			const fromPt = curve[0];
			const toPt = curve[3];
			const fromK = pointKey(fromPt, epsilon);
			const toK = pointKey(toPt, epsilon);

			// Ensure nodes exist
			if (!nodes.has(fromK)) {
				nodes.set(fromK, {
					key: fromK,
					point: fromPt,
					outgoing: [],
					incoming: [],
				});
			}
			if (!nodes.has(toK)) {
				nodes.set(toK, { key: toK, point: toPt, outgoing: [], incoming: [] });
			}

			const startTan = tangentAt(curve, 0);
			const endTan = tangentAt(curve, 1);

			const edge = {
				curve,
				fromKey: fromK,
				toKey: toK,
				loopIndex: li,
				segIndex: si,
				startTangent: startTan,
				endTangent: endTan,
				used: false,
			};

			edges.push(edge);
			nodes.get(fromK).outgoing.push(edge);
			nodes.get(toK).incoming.push(edge);
		}
	}

	// Deduplicate edges: remove edges that connect the same nodes with the
	// same geometry (detected via midpoint comparison). Keep only one copy.
	deduplicateEdges(edges, nodes, epsilon);

	// Sort outgoing edges at each node by angle for consistent traversal
	for (const node of nodes.values()) {
		node.outgoing.sort((a, b) => {
			const angleA = Math.atan2(a.startTangent.y, a.startTangent.x);
			const angleB = Math.atan2(b.startTangent.y, b.startTangent.x);
			return angleA - angleB;
		});
	}

	return { nodes, edges };
}

/**
 * Remove duplicate edges (same from/to keys and same midpoint).
 * Modifies edges array in place and cleans up node adjacency.
 */
function deduplicateEdges(edges, nodes, epsilon) {
	const seen = new Map(); // "fromKey|toKey|midKey" → first edge index
	const toRemove = new Set();

	for (let i = 0; i < edges.length; i++) {
		const edge = edges[i];
		const midPt = evaluate(edge.curve, 0.5);
		const midK = pointKey(midPt, epsilon);
		const edgeKey = `${edge.fromKey}|${edge.toKey}|${midK}`;

		if (seen.has(edgeKey)) {
			toRemove.add(i);
		} else {
			seen.set(edgeKey, i);
		}
	}

	if (toRemove.size === 0) return;

	// Remove from node adjacency lists
	for (const idx of toRemove) {
		const edge = edges[idx];
		const fromNode = nodes.get(edge.fromKey);
		const toNode = nodes.get(edge.toKey);

		if (fromNode) {
			fromNode.outgoing = fromNode.outgoing.filter((e) => e !== edge);
		}
		if (toNode) {
			toNode.incoming = toNode.incoming.filter((e) => e !== edge);
		}
	}

	// Remove from edges array (iterate in reverse to preserve indices)
	const sorted = [...toRemove].sort((a, b) => b - a);
	for (const idx of sorted) {
		edges.splice(idx, 1);
	}
}
