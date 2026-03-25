# API Design

This document defines the public API surface of the library. The library is written in plain JavaScript, bundled via Vite into a single ESM file in `dist/`.

## Public Entry Point

### `combine(collection, operation, options?)`

The single main export. Performs a boolean operation on a collection of Bezier Loops.

```js
import { combine } from 'bezier-boolean';

const result = combine(collection, 'unite');

// With custom epsilon
const result2 = combine(collection, 'unite', { epsilon: 1e-6 });
```

**Parameters**:

- `collection` — `BezierCollection` — an array of BezierLoops (see `data-structures.md`)
- `operation` — `string` — one of: `'unite'`, `'divide'`, `'subtract'`, `'exclude'`, `'intersect'`
- `options` — `object` (optional) — configuration overrides:
  - `epsilon` — `number` — numerical tolerance for point equality, intersection detection, and parameter clamping. Default: `1e-9`. See `bezier-math.md` for details.

**Returns**: `BezierCollection` — an array of BezierLoops representing the result

**Throws**: If `operation` is not one of the recognized strings

### Behavior by Operation

| Operation     | Description                                                   | Minimum Loops |
| ------------- | ------------------------------------------------------------- | ------------- |
| `'unite'`     | Union of all filled regions                                   | 1             |
| `'divide'`    | All paths slice each other; every closed fragment is returned | 2             |
| `'subtract'`  | First loop minus all subsequent loops (order matters)         | 2             |
| `'exclude'`   | Only non-overlapping filled regions are kept                  | 2             |
| `'intersect'` | Only regions where all loops overlap are kept                 | 2             |

If fewer loops than the minimum are provided, the operation should return the input unchanged (no work to do).

### Single-Loop Behavior

When a single loop is provided:

- **unite**: Returns the loop as-is (or resolves self-intersections if present)
- **divide / subtract / exclude / intersect**: Returns the loop as-is (need at least 2 loops)

## Input Preprocessing

Before the algorithm runs, the `combine` function should:

1. Validate and normalize each loop (enforce connectivity, close open loops per `data-structures.md`)
2. Discard empty loops (0 segments after validation)
3. Determine winding direction of each loop

This preprocessing is internal — the caller doesn't need to ensure perfect input.

## Output Format

The output is always a `BezierCollection` — an array of BezierLoops.

Each output loop:

- Is closed and well-connected (last `p4` equals first `p1`)
- Has correct winding direction
- Contains no self-intersections
- Uses the same `[p1, p2, p3, p4]` curve format as input (line segments remain `[p1, false, false, p4]` where applicable)

An empty result (e.g., subtracting a shape entirely from another) returns an empty array `[]`.

## Module Structure

### Source layout (`src/`)

```
src/
  index.js          — public API: exports combine()
  combine.js        — orchestrates the 5-phase pipeline
  data/
    validate.js     — input validation and normalization
  math/
    point.js        — point operations (equality, distance, lerp)
    curve.js        — de Casteljau eval, subdivision, AABB, flatness
    intersect.js    — curve-curve intersection
    winding.js      — winding number, signed area, direction detection
  algorithm/
    split.js        — Phase 2: split curves at intersections
    graph.js        — Phase 3: build segment graph
    classify.js     — Phase 4: region winding classification
    select.js       — Phase 5: segment selection per operation
    reconstruct.js  — Phase 5: loop reconstruction from selected edges
```

### Test layout (`test/`)

```
test/
  fixtures/              — shared bezier curve data, imported by tests and visual suite
    shapes/              — basic geometric shapes (square, circle, triangle, ...)
    font-shapes/         — font glyph-like shapes (letter-o, letter-b, ...)
    edge-cases/          — degenerate and tricky inputs
    index.js             — barrel re-export
  math/                  — unit tests for src/math/
  data/                  — unit tests for src/data/
  algorithm/             — unit tests for src/algorithm/
  visual/                — browser-based visual test suite (see test-plan.md Phase 2)
    index.html
    visual-test-app.js
    visual-test-cases.js
    style.css
  helpers.js             — assertion utilities
  combine.test.js        — integration tests
  edge-cases.test.js
  font-shapes.test.js
```

### Build output (`dist/`)

Vite builds `src/index.js` into:

- `dist/bezier-boolean.js` — ESM module
- (optionally) `dist/bezier-boolean.umd.js` — UMD for script tag usage

### Package entry (`package.json`)

```json
{
	"name": "bezier-boolean",
	"type": "module",
	"main": "dist/bezier-boolean.js",
	"module": "dist/bezier-boolean.js",
	"exports": {
		".": {
			"import": "./dist/bezier-boolean.js"
		}
	}
}
```

## Error Handling

- **Invalid operation string**: Throw an `Error` with a descriptive message
- **Invalid input types** (not an array, etc.): Throw an `Error`
- **Malformed curves** (wrong number of points): Discard during preprocessing, don't throw
- **Numerical failures** (degenerate intersections that can't be resolved): Return the best-effort result rather than throwing — robustness over strictness

## No Global State

The library is stateless. No configuration objects, no singletons, no side effects on import. Each call to `combine()` is fully independent.
