# Data Structures

This document defines the core data types used throughout the library. All data is plain JSON — no classes or prototypes.

## Point

An object with numeric `x` and `y` properties.

```json
{ "x": 100, "y": 200 }
```

Constraints:

- `x` and `y` must be finite numbers (no NaN, no Infinity)

## BezierCurve

An array of exactly 4 elements representing a cubic Bezier curve segment: `[p1, p2, p3, p4]`

- `p1` — start point (on-curve)
- `p2` — first control point (off-curve), or `false` for a straight line
- `p3` — second control point (off-curve), or `false` for a straight line
- `p4` — end point (on-curve)

### Curved segment example

```json
[
	{ "x": 0, "y": 0 },
	{ "x": 33, "y": 100 },
	{ "x": 66, "y": 100 },
	{ "x": 100, "y": 0 }
]
```

### Straight line example

When `p2` and `p3` are both `false`, the segment is treated as a straight line from `p1` to `p4`.

```json
[
	{ "x": 0, "y": 0 }, 
	false, 
	false, 
	{ "x": 100, "y": 0 }
]
```

Constraints:

- Always exactly 4 elements
- `p1` and `p4` are always Point objects
- `p2` and `p3` are either both Points (curved) or both `false` (line). Mixed is not valid.

## BezierLoop

An ordered array of BezierCurve segments that form a closed loop.

```json
[
	[{ "x": 0, "y": 0 }, false, false, { "x": 100, "y": 0 }],
	[{ "x": 100, "y": 0 }, false, false, { "x": 100, "y": 100 }],
	[{ "x": 100, "y": 100 }, false, false, { "x": 0, "y": 100 }],
	[{ "x": 0, "y": 100 }, false, false, { "x": 0, "y": 0 }]
]
```

Constraints and assumptions:

- **Connected endpoints**: Each curve's `p4` equals the next curve's `p1`. If a curve's `p4` does not match the next curve's `p1`, the curves are not connected — discard the orphaned curve.
- **Closed loop**: The last curve's `p4` equals the first curve's `p1`. If not, an implicit straight line segment is added to close the loop.
- **Minimum size**: A valid loop has at least 1 curve segment (after closure).

## Winding Direction

A BezierLoop has a **winding direction**: clockwise (CW) or counter-clockwise (CCW).

### How to determine winding

Compute the signed area of the loop. Use the shoelace-style formula adapted for cubic Bezier curves (integrate `x * dy` along each segment using the parametric form). The sign of the result determines direction:

- **Positive signed area → Counter-clockwise (CCW)**
- **Negative signed area → Clockwise (CW)**

(Convention assumes standard screen coordinates where Y increases downward. If Y increases upward, the signs are reversed.)

### Non-zero winding rule

This library uses the **non-zero winding number rule** to determine filled regions. For a given test point:

1. Cast a ray from the point to infinity
2. For each loop segment the ray crosses, add +1 if the segment crosses left-to-right, -1 if right-to-left
3. If the total winding number is non-zero, the point is inside a filled region

This is the standard rule used in font rendering (TrueType and OpenType).

## BezierCollection

The top-level input to a boolean operation. An ordered array of BezierLoops.

```json
[
	[
		/* BezierLoop 1 - curves... */
	],
	[
		/* BezierLoop 2 - curves... */
	]
]
```

Constraints:

- Must contain at least 1 loop (operations on empty collections return an empty array)
- Order matters for `subtract` — the first loop is the base shape, subsequent loops are cutters
- Each loop is independently validated (connectivity, closure)
