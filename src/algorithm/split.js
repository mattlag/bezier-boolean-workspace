import { subdivide } from '../math/curve.js';
import { curveIntersections } from '../math/intersect.js';
import { DEFAULT_EPSILON } from '../math/point.js';

/**
 * Phase 1 & 2: Find all intersections between loops and split curves at those points.
 *
 * Returns a new collection where every intersection point sits at a segment boundary,
 * plus metadata about which endpoints are intersection nodes.
 *
 * Output: { splitCollection, intersectionNodes }
 *   splitCollection — array of loops, each loop an array of curve segments
 *   intersectionNodes — Set of serialized point keys that are intersection points
 */
export function findAndSplitIntersections(
	collection,
	epsilon = DEFAULT_EPSILON,
) {
	// Phase 1: collect all intersections
	const intersections = findAllIntersections(collection, epsilon);

	// Phase 2: split curves at intersection parameters
	return splitAtIntersections(collection, intersections, epsilon);
}

/**
 * Find all pairwise intersections between curve segments across all loops,
 * plus self-intersections within loops.
 *
 * Returns array of { loopI, segI, tI, loopJ, segJ, tJ, point }
 */
function findAllIntersections(collection, epsilon) {
	const results = [];

	for (let li = 0; li < collection.length; li++) {
		const loopI = collection[li];
		for (let lj = li; lj < collection.length; lj++) {
			const loopJ = collection[lj];
			for (let si = 0; si < loopI.length; si++) {
				const startJ = li === lj ? si + 2 : 0; // skip adjacent segments for self-intersection
				for (let sj = startJ; sj < loopJ.length; sj++) {
					// For self-intersection, skip the last segment vs first (they share a vertex)
					if (li === lj && si === 0 && sj === loopJ.length - 1) continue;

					const hits = curveIntersections(loopI[si], loopJ[sj], epsilon);
					for (const hit of hits) {
						// Skip intersections exactly at shared endpoints between adjacent segments
						if (li === lj) {
							if (
								(hit.tA < epsilon || hit.tA > 1 - epsilon) &&
								(hit.tB < epsilon || hit.tB > 1 - epsilon)
							) {
								continue;
							}
						}
						results.push({
							loopI: li,
							segI: si,
							tI: hit.tA,
							loopJ: lj,
							segJ: sj,
							tJ: hit.tB,
							point: hit.point,
						});
					}
				}
			}
		}
	}

	return results;
}

/**
 * Split all curves at their intersection parameters.
 */
function splitAtIntersections(collection, intersections, epsilon) {
	// Organize t values per (loop, segment), along with canonical intersection points
	const tMap = new Map(); // key: "loopIdx-segIdx" → sorted array of { t, point }

	for (const ix of intersections) {
		addT(tMap, ix.loopI, ix.segI, ix.tI, ix.point);
		addT(tMap, ix.loopJ, ix.segJ, ix.tJ, ix.point);
	}

	// Build the new collection with split segments
	const splitCollection = [];
	const intersectionNodes = new Set();

	for (let li = 0; li < collection.length; li++) {
		const loop = collection[li];
		const newLoop = [];

		for (let si = 0; si < loop.length; si++) {
			const key = `${li}-${si}`;
			const entries = tMap.get(key);

			if (!entries || entries.length === 0) {
				newLoop.push(loop[si]);
				continue;
			}

			// Sort and deduplicate by t value, filter out endpoints
			const sorted = entries
				.filter((e) => e.t > epsilon && e.t < 1 - epsilon)
				.sort((a, b) => a.t - b.t);

			// Deduplicate t values that are very close
			const ts = [];
			for (const entry of sorted) {
				if (ts.length === 0 || entry.t - ts[ts.length - 1].t > epsilon) {
					ts.push(entry);
				}
			}

			if (ts.length === 0) {
				newLoop.push(loop[si]);
				continue;
			}

			// Subdivide at each t
			let remaining = loop[si];
			let offset = 0;

			for (const { t, point: canonicalPt } of ts) {
				// Remap t to the remaining portion's parameter space
				const localT = (t - offset) / (1 - offset);
				const clamped = Math.max(0.001, Math.min(0.999, localT));
				const [left, right] = subdivide(remaining, clamped);

				// Snap the split point to the canonical intersection point
				// so both curves share the exact same endpoint
				left[3] = canonicalPt;
				right[0] = canonicalPt;

				newLoop.push(left);

				// Mark the canonical point as an intersection node
				intersectionNodes.add(pointKey(canonicalPt, epsilon));

				remaining = right;
				offset = t;
			}
			newLoop.push(remaining);
		}

		splitCollection.push(newLoop);
	}

	return { splitCollection, intersectionNodes };
}

function addT(map, loop, seg, t, point) {
	const key = `${loop}-${seg}`;
	if (!map.has(key)) map.set(key, []);
	map.get(key).push({ t, point });
}

/**
 * Create a string key for a point (for Set/Map lookup).
 */
export function pointKey(p, epsilon = DEFAULT_EPSILON) {
	// Round to epsilon-scale grid for hashing
	const scale = 1 / (epsilon * 10);
	return `${Math.round(p.x * scale)},${Math.round(p.y * scale)}`;
}
