# Bezier Math — Core Building Blocks

This document describes the foundational math operations the library needs. These are low-level utilities that the algorithm pipeline (see `algorithm-overview.md`) builds on.

All operations work with the data structures defined in `data-structures.md`.

## Numerical Tolerance

Floating-point comparisons throughout the library use an epsilon value that defaults to `1e-9` but can be overridden by the caller via an optional `epsilon` property in the options object passed to `combine()` (see `api-design.md`).

- **Default EPSILON**: `1e-9` — used for point equality, parameter bounds, and intersection refinement
- Two points are considered equal if `|a.x - b.x| < epsilon && |a.y - b.y| < epsilon`
- Parameter values `t` are clamped to `[0, 1]` — values within epsilon of 0 or 1 snap to the boundary
- Internally, the epsilon value is threaded through all math operations from the top-level `combine()` call — no global/module-level mutable state

## Curve Evaluation — De Casteljau's Algorithm

Given a BezierCurve and a parameter `t` in `[0, 1]`, return the Point on the curve at that parameter.

- **Input**: BezierCurve, number `t`
- **Output**: Point
- For line segments (`p2` and `p3` are `false`), linear interpolation between `p1` and `p4`
- For curves, standard cubic de Casteljau evaluation

## Curve Subdivision — Split at Parameter

Given a BezierCurve and a parameter `t`, split it into two BezierCurves that together represent the original.

- **Input**: BezierCurve, number `t`
- **Output**: `[BezierCurve, BezierCurve]` — left and right halves
- For line segments, produce two line segments
- The split point becomes `left.p4` and `right.p1`
- Uses de Casteljau intermediate values to compute the new control points

## Axis-Aligned Bounding Box (AABB)

Compute a tight bounding box for a BezierCurve.

- **Input**: BezierCurve
- **Output**: `{minX, minY, maxX, maxY}`
- For line segments, the box is simply the min/max of `p1` and `p4`
- For curves, find the extrema by solving the derivative (a quadratic in `t` for each axis), evaluating the curve at those `t` values, and taking the min/max across all evaluated points plus the endpoints

### AABB Overlap Test

- **Input**: two AABBs
- **Output**: boolean — do they overlap?
- Used as broad-phase culling before expensive curve-curve intersection

## Curve-Curve Intersection

Find all intersection points between two BezierCurves. This is the most performance-critical math operation.

- **Input**: BezierCurve A, BezierCurve B
- **Output**: Array of `{point, tA, tB}` — the intersection point and parameter values on each curve

### Approach: Recursive Subdivision with Refinement

1. **Broad phase**: Compute AABBs for both curves. If they don't overlap, return no intersections.
2. **Recursive subdivision**: If AABBs overlap and the curves are not yet "flat enough" (control points are close to the baseline), subdivide both curves at `t = 0.5` and recurse on all 4 pairs of sub-curves.
3. **Base case**: When both curves are approximately linear (flatness below a threshold), compute the line-line intersection and map back to the original parameter space.
4. **Refinement**: Optionally apply Newton-Raphson iteration to refine the intersection parameters to higher precision.
5. **Deduplication**: Merge intersection results that are within EPSILON of each other (same intersection found via different subdivision paths).

### Flatness Test

A curve is "flat enough" when the maximum distance from the control points `p2` and `p3` to the line segment `p1→p4` is below a flatness threshold. A good default is `1e-6`.

### Special Cases

- **Line-line intersection**: Direct algebraic solution (2D line segment intersection)
- **Line-curve intersection**: Can use the recursive approach, or algebraically solve by substituting the line equation into the cubic
- **Tangent intersections**: Two curves touching but not crossing — these must be detected (the curves share a point but don't interleave). Tangent intersections are found when the cross product of the tangent vectors at the intersection point is near zero.

## Tangent at Parameter

Compute the tangent vector at parameter `t` on a BezierCurve.

- **Input**: BezierCurve, number `t`
- **Output**: Point (as a direction vector, not normalized)
- For curves: first derivative of the cubic Bezier parametric equation
- For lines: direction vector `{x: p4.x - p1.x, y: p4.y - p1.y}`

## Winding Number of a Point Relative to a Loop

Determine the winding number of a test point with respect to a BezierLoop.

- **Input**: Point, BezierLoop
- **Output**: integer (winding number)

### Approach

Cast a horizontal ray from the test point to +∞ in x. For each curve segment in the loop:

1. Check if the ray could intersect the segment (using the segment's AABB y-range)
2. Find all intersections of the ray with the segment
3. For each intersection, determine if the curve is crossing upward (+1) or downward (-1) at that point, based on the tangent's y-component

Sum all contributions. The result is the winding number.

### Handling line segments

Same approach — a horizontal ray vs. a line segment is a simple geometric test.

## Signed Area and Winding Direction of a Loop

Determine whether a BezierLoop is CW or CCW.

- **Input**: BezierLoop
- **Output**: `"cw"` or `"ccw"`

### Approach

Compute the signed area by integrating `x * dy` along the path using the parametric Bezier formula. For cubic Bezier curves, this integral has a closed-form solution involving the control point coordinates. For line segments, use the standard trapezoidal contribution `(p4.x - p1.x) * (p4.y + p1.y) / 2`.

The sign of the total determines direction (see `data-structures.md` for sign convention).

## Point-on-Curve Test

Determine if a Point lies on a BezierCurve, and if so, return the parameter `t`.

- **Input**: Point, BezierCurve
- **Output**: number `t` or `null`
- Approach: Project the point onto the curve by solving for the nearest parameter, then check if the distance is within EPSILON
- For lines: simple parameter calculation via projection
- For curves: use Newton's method starting from a few initial guesses, or subdivide and check
