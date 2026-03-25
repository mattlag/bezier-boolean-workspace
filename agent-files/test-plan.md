# Test Plan

Tests use **Vitest** and mirror the `src/` folder structure. All test files live in `test/`.

## Test File Structure

```
test/
  fixtures/                — shared bezier curve data (see "Shared Test Fixtures" below)
    shapes/
      square.js
      circle.js
      triangle.js
      rectangle.js
      ...
    font-shapes/
      letter-o.js
      letter-b.js
      figure-eight.js
      ...
    edge-cases/
      self-intersecting.js
      shared-edge.js
      shared-vertex.js
      nested-circles.js
      ...
    index.js               — barrel export for convenient imports
  math/
    point.test.js
    curve.test.js
    intersect.test.js
    winding.test.js
  data/
    validate.test.js
  algorithm/
    split.test.js
    graph.test.js
    classify.test.js
    select.test.js
    reconstruct.test.js
  combine.test.js
  edge-cases.test.js
  font-shapes.test.js
  visual/                  — visual test suite (see "Phase 2" below)
    index.html
    visual-test-app.js
    visual-test-cases.js
    style.css
```

## Shared Test Fixtures

All reusable bezier curve data lives in `test/fixtures/`. Each file exports one or more named BezierLoops or BezierCollections as plain JS (`.js` files using ESM exports). These fixtures are the single source of truth for test shape data — both the Vitest automated tests and the visual test suite import from here.

### Guidelines

- **One logical shape group per file** — e.g., `square.js` exports a unit square loop and any variants (offset square, rotated square, etc.)
- **Named exports** — every export should have a descriptive name: `export const unitSquare = [...]`, `export const overlappingSquares = [...]`
- **Plain data only** — fixture files contain raw BezierLoop / BezierCollection arrays, no logic or assertions
- **Barrel export** — `test/fixtures/index.js` re-exports everything for convenient single-import access: `import { unitSquare, letterO } from '../fixtures/index.js'`
- **Grow incrementally** — as new test cases are written, add new fixture files or extend existing ones. Don't front-load every possible shape.

### Example fixture file (`test/fixtures/shapes/square.js`)

```js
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
```

## Test Helpers

A shared `test/helpers.js` file should provide:

- **Assertion helpers**: `expectLoopClosed(loop)`, `expectWindingDirection(loop, direction)`, `expectPointNear(a, b, epsilon)`
- Shape factories that aren't worth a standalone fixture file can live here, but prefer `test/fixtures/` for anything reused across multiple test files

## Unit Tests — Math Primitives

### `point.test.js`

- Point equality within epsilon
- Point equality rejects points outside epsilon
- Distance between two points
- Linear interpolation (lerp) at t=0, 0.5, 1

### `curve.test.js`

- De Casteljau evaluation at t=0 returns p1
- De Casteljau evaluation at t=1 returns p4
- De Casteljau evaluation at t=0.5 on a known curve returns the expected midpoint
- Evaluation on a line segment (false control points) returns linear interpolation
- Subdivision at t=0.5 produces two curves whose concatenation equals the original
- Subdivision at t=0 and t=1 edge cases
- AABB of a straight line segment
- AABB of a curve with extrema outside the endpoint range (e.g., an S-curve)
- AABB overlap: overlapping boxes return true
- AABB overlap: non-overlapping boxes return false
- Tangent vector at start and end of a curve
- Tangent vector at midpoint

### `intersect.test.js`

- Two crossing line segments — finds 1 intersection with correct t values
- Two parallel line segments — finds 0 intersections
- Two collinear overlapping line segments — handled gracefully
- Two curves that cross once — finds 1 intersection
- Two curves that cross twice — finds 2 intersections
- Two curves that don't intersect — finds 0 intersections
- Curve and line that intersect — finds intersection
- Tangent contact (curves touch but don't cross) — detected as intersection with tangent flag
- Self-intersection of a pinched curve — handled if applicable

### `winding.test.js`

- Point inside a CCW square loop → winding number +1
- Point outside a CCW square loop → winding number 0
- Point inside a CW square loop → winding number -1
- Point between two nested loops of opposite winding → winding number 0 (hole)
- Signed area of a known square loop — correct magnitude and sign
- Winding direction detection: CCW loop → "ccw"
- Winding direction detection: CW loop → "cw"

## Unit Tests — Validation

### `validate.test.js`

- Well-formed loop passes validation unchanged
- Loop with disconnected curves — orphaned segments removed
- Open loop (last p4 ≠ first p1) — implicit closing line segment added
- Empty loop — discarded
- Curve with wrong number of elements — discarded
- Mixed control points (one false, one point) — discarded

## Integration Tests — Boolean Operations

### `combine.test.js`

Each test provides a known input and checks properties of the output (loop count, winding, containment of key points).

#### Unite

- Two overlapping squares → 1 output loop
- Two non-overlapping squares → 2 output loops (unchanged)
- Two identical squares → 1 output loop (deduplicated)
- Three overlapping circles → 1 merged output loop

#### Subtract

- Large square minus small centered square → 2 output loops (outer contour + inner hole)
- Large square minus non-overlapping square → 1 output loop (unchanged base)
- Large square minus fully covering square → 0 output loops (empty result)
- Large square minus overlapping circle → 1 output loop with a bite taken out

#### Intersect

- Two overlapping squares → 1 output loop (the overlapping rectangle)
- Two non-overlapping squares → 0 output loops (empty result)
- Two identical squares → 1 output loop (the square itself)

#### Exclude

- Two overlapping squares → output loops covering only non-overlapping regions
- Two identical squares → 0 output loops (cancel each other out)

#### Divide

- Two overlapping squares → 3 output loops (left-only, overlap, right-only)
- Cross shape (two overlapping rectangles) → 5 fragments

## Edge Case Tests

### `edge-cases.test.js`

- Single loop input to each operation — returns input as-is (except unite resolves self-intersections)
- Empty collection — returns empty array
- Self-intersecting loop (figure-8) with unite — resolves into separate filled regions
- Two loops sharing an edge — edge is correctly handled without duplication or gaps
- Two loops sharing a single vertex — vertex is treated as tangent intersection
- Very small loops (near-zero area) — doesn't crash or produce NaN
- Loop with many segments (100+) — completes without excessive runtime
- Deeply nested loops (5 concentric circles alternating winding) — correct non-zero winding resolution

## Font-Realistic Tests

### `font-shapes.test.js`

These test shapes that mimic real font glyph structures.

- **Letter "O"**: Outer CCW loop + inner CW loop → unite produces 2 loops (outer + hole)
- **Letter "B"**: Outer CCW loop + 2 inner CW loops (holes) → unite produces 3 loops
- **Letter "8" (self-intersecting)**: A single figure-8 path → unite resolves self-intersection into proper fills
- **Overlapping same-winding paths**: Two CCW circles overlapping → unite merges into 1 loop
- **Overlapping opposite-winding paths**: CCW circle + CW circle overlapping like a Venn diagram → correct exclusion behavior where they overlap
- **Stacked glyphs**: Simulating two "O" shapes overlapped → subtract removes one from the other correctly

## Verification Strategy

Tests verify results by checking:

1. **Loop count**: expected number of output loops
2. **Closure**: every output loop is closed (`last.p4` ≈ `first.p1`)
3. **No self-intersection**: output loops don't cross themselves
4. **Winding direction**: output loops have the expected CW/CCW direction
5. **Point containment**: specific test points are inside or outside expected filled regions (using the winding number calculation)
6. **Round-trip**: output can be fed back into `combine()` without error

Tests should NOT verify exact coordinates (floating-point math makes this fragile). Instead, verify topological and containment properties.

---

## Phase 2 — Visual Test Suite

A browser-based visual test tool that lets a human visually confirm boolean operations produce correct results. Located in `test/visual/`.

### Purpose

Automated tests verify topological properties (loop count, winding, containment), but some correctness is best judged visually — especially for complex curves, font-like shapes, and edge cases. The visual suite renders before/after canvases side by side so a human can confirm the algorithm worked as intended.

### Structure

```
test/visual/
  index.html             — the main page, served by Vite dev server
  visual-test-app.js     — renders the test case list and canvas pairs
  visual-test-cases.js   — imports fixtures and defines visual test entries
  style.css              — layout styling
```

### How It Works

1. `visual-test-cases.js` imports BezierLoops from `test/fixtures/` and defines an array of visual test case objects, each specifying:
   - `name` — human-readable label (e.g., "Two overlapping squares — Unite")
   - `collection` — the input BezierCollection
   - `operation` — one of the five boolean operations
2. `visual-test-app.js` iterates through the test cases and for each one:
   - Renders a **"Before" canvas** showing the input loops (each loop in a different color, with winding direction indicated by fill opacity or arrow markers)
   - Calls `combine(collection, operation)` to compute the result
   - Renders an **"After" canvas** showing the output loops
3. The page is a scrollable, self-contained list — all test cases visible at once.

### Canvas Rendering

- Each canvas should be a reasonable fixed size (e.g., 300×300) with the shapes auto-scaled/centered to fit
- Input loops use distinct colors per loop, with semi-transparent fill to show overlap
- Output loops use a single fill color with solid fill for filled regions and empty for holes
- Curve control points can optionally be shown as small dots for debugging (toggle-able)
- The operation name and test case name are displayed as a label above each canvas pair

### Test Case Coverage

The visual suite should permutate through shape fixtures × operations. At minimum:

| Shape fixture(s)                     | Operations to show                                  |
| ------------------------------------ | --------------------------------------------------- |
| Two overlapping squares              | All 5 (unite, divide, subtract, exclude, intersect) |
| Two non-overlapping squares          | All 5                                               |
| Two overlapping circles              | All 5                                               |
| Large square + small centered square | All 5                                               |
| Letter "O" (outer + hole)            | Unite, subtract                                     |
| Letter "B" (outer + 2 holes)         | Unite                                               |
| Figure-8 (self-intersecting)         | Unite                                               |
| Three overlapping circles            | Unite, intersect, exclude                           |
| Venn diagram (opposite winding)      | All 5                                               |
| Nested concentric circles            | Unite, subtract                                     |

New visual cases should be added as new fixtures are created — `visual-test-cases.js` simply imports from `test/fixtures/` and wires up entries.

### Running the Visual Suite

Add a script to `package.json`:

```json
{
	"scripts": {
		"test:visual": "vite serve test/visual"
	}
}
```

Running `npm run test:visual` starts a local dev server. Open the URL in a browser to view all visual test cases. The page live-reloads when source or fixture files change.
