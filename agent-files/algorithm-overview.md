# Algorithm Overview

This document describes the high-level pipeline for performing boolean operations on Bezier Loops. It builds on the math primitives defined in `bezier-math.md` and the data structures in `data-structures.md`.

## Approach: Graph-Based Modified Greiner-Hormann

The algorithm is inspired by the Greiner-Hormann clipping algorithm, adapted for:

- **Cubic Bezier curves** (not just polygons)
- **Non-zero winding rule** (not even-odd)
- **Degeneracy handling** (overlapping segments, tangent contacts, shared vertices)

The algorithm has 5 phases executed in sequence.

## Phase 1: Find Intersections

Find all pairwise intersections between curve segments across all input loops.

**Input**: BezierCollection (array of BezierLoops)

**Process**:

1. For each pair of loops (i, j) where i < j, and for each pair of segments (one from each loop), compute curve-curve intersections using the method in `bezier-math.md`.
2. Also check for self-intersections within each loop — for each pair of non-adjacent segments in a single loop, compute intersections.
3. Collect all intersection records: `{point, loopIndex, segmentIndex, t}` — each intersection produces two records (one per curve involved).

**Performance consideration**: Use AABB overlap tests to skip segment pairs whose bounding boxes don't intersect. For loops with many segments, a sweep-line or spatial index on segment bounding boxes can further reduce pairwise checks. This is an optimization and not required for v1.

## Phase 2: Split Curves at Intersections

Split every curve segment at its intersection parameters to produce a graph of sub-segments.

**Process**:

1. For each segment, collect all intersection `t` values, sort them in ascending order.
2. Subdivide the segment at each `t` value in sequence (adjusting subsequent `t` values for the shortened parameter range).
3. The result is a new set of loops where every original segment has been replaced by one or more sub-segments, and intersection points sit exactly at segment endpoints.

**Output**: A modified BezierCollection where intersection points are segment boundaries, plus a mapping of which new segment endpoints correspond to intersection points.

## Phase 3: Build Segment Graph

Construct a planar graph from the split segments.

**Nodes**: Every unique endpoint (using EPSILON equality). Intersection points will have degree ≥ 4 (two incoming segments, two outgoing segments, from different loops).

**Edges**: Each sub-segment from Phase 2 is a directed edge. Since loops are directed (their winding determines traversal order), each edge has a direction matching the original loop traversal.

**Edge metadata**: Each edge stores:

- The BezierCurve sub-segment (the actual geometry)
- Which original loop it came from
- The tangent direction at its start and end (for angular sorting at nodes)

## Phase 4: Classify Regions by Winding Number

Determine the winding number contribution of each region to decide which segments to keep.

**Process**:

1. At each graph node with degree > 2 (i.e., intersection points), sort outgoing edges by angle (using their start tangent vectors).
2. Walk the graph to enumerate all minimal enclosed regions (faces of the planar subdivision). Each face is bounded by a cycle of directed edges.
3. For each face, pick a sample point inside it (e.g., slightly offset from the midpoint of one of its boundary edges, toward the face interior).
4. Compute the winding number of that sample point with respect to all original input loops (before splitting). Sum the contributions per the non-zero winding rule.
5. Label each face with its total winding number.

**Simplification for many cases**: When the graph is simple (only two loops, few intersections), the face enumeration can be simplified by walking the intersection graph in the standard Greiner-Hormann entry/exit traversal pattern, extended for non-zero winding.

## Phase 5: Select Segments and Reconstruct Output Loops

Based on the boolean operation and the winding classifications, select which segments to keep and assemble them into output loops.

### Segment Selection Rules

Each boolean operation defines which faces are "filled" (kept) based on the total winding number `w` at that region:

| Operation     | Face is filled when...                                                                        |
| ------------- | --------------------------------------------------------------------------------------------- |
| **Unite**     | `w ≠ 0` (any non-zero winding)                                                                |
| **Intersect** | All input loops contribute non-zero winding at the face (every loop's individual winding ≠ 0) |
| **Subtract**  | First loop's winding ≠ 0 AND all other loops' winding = 0 at that face                        |
| **Exclude**   | Exactly one input loop has non-zero winding at the face                                       |
| **Divide**    | Special — see below                                                                           |

An edge (sub-segment) is kept in the output if it separates a filled face from a non-filled face.

### Divide — Special Case

Divide does not use winding-based fill classification. Instead:

1. Every segment that was created by splitting (i.e., an intersection was involved) produces a boundary.
2. All original segments become boundaries of the output fragments.
3. The output is the complete set of closed loops formed by all boundary segments.
4. Effectively, every intersection slices the paths, and all resulting closed fragments are returned.

### Loop Reconstruction

1. Collect all selected edges.
2. Build chains: starting from any unused edge, follow connected edges (matching endpoint to start point within EPSILON) until the chain closes back to its starting point.
3. Each closed chain is an output BezierLoop.
4. Determine the winding direction of each output loop and ensure it matches the expected fill (outer contours one direction, inner holes the opposite).

## Degeneracy Handling

### Overlapping Points (Coincident Endpoints)

Two segment endpoints from different loops that are within EPSILON of each other should be treated as a single intersection node, even if no curve-curve intersection was computed.

### Overlapping Curve Segments

Two segments from different loops that overlap along a portion of their length (not just at a point). Detection:

- If curve-curve intersection returns a large number of intersections clustered along a range, suspect overlap.
- Compare control points: if two segments have nearly identical control points (within EPSILON), they are overlapping.

Handling: Treat the overlapping portion as shared. Both loops "pass through" this segment. When classifying, the shared segment's winding contributions from both loops must be accounted for.

### Tangent Contact (Touching but Not Crossing)

Two curves that touch at a point but don't cross. At the intersection, the tangent vectors of both curves point in the same or opposite direction (cross product near zero).

Handling: This is still an intersection node in the graph, but when traversing, the winding number does not change across a tangent contact. The face on both sides of the tangent point has the same fill state.

### Self-Intersecting Paths

A single loop that crosses itself (like a figure-8).

Handling: Phase 1 already checks for self-intersections. The self-crossing points are treated as intersection nodes, splitting the loop internally. The resulting sub-regions each get their own winding classification.

## Output Guarantees

After a boolean operation completes:

- All output loops are closed and well-connected
- No output loop self-intersects
- Output loops have correct winding direction for font usage (outer contours CW, holes CCW — or vice versa, consistently)
- The output is a valid BezierCollection that could be fed back into another boolean operation
