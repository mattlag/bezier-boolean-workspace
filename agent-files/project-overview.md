# Project Overview

Bezier curves are widely used in computer graphics. There are many generic libraries to work with these, but they are all very large and general purpose. This project aims to create a targeted subset of functionality that works with Bezier Loops:

1. Bezier Loops are a targeted-case of general Bezier Curves
2. Functionally we are only concerned with Boolean operations

## Bezier Curve Notation and Bezier Loops

For our purposes, there are a few JSON-based data structures we will be working with: - Point: simple {x, y} - Bezier Curve: an array of 4 Points [p1, p2, p3, p4] and a straight line will be described as [p1, false, false p4] - Bezier Path or Bezier Loop: an array of Bezier curves. Specifically, for our implementation, two critical things can be assumed: - Curves are well connected, so curve n.p4 will equal curve n+1.p1 - orphaned curves can be discarded - Paths are loops, so the last curve.p4 will equal the first curve.p1 - If the last curve does not explicitly connect to the first, an implicit bezier line connecting the two can be assumed.

## Boolean operations

The library will, at a high level, accept a collection of Bezier Loops, as well as a Boolean operation to apply to the collection.

### Path Winding

The broader context for these operations will focus on Font data, where loop winding will be very important. In font data, paths (bezier loops) with the same winding will visually appear the same, and overlapping paths of different winding will invert where they overlap.

For example, three overlapping paths with the same winding will appear "filled" and merged with each other.

If one outer path has a certain winding, and inside of it another path has a different winding, then that inner path will appear transparent. This is how the letter `o` is created with two paths.

If two paths overlap only partially and have separate windings, like a Venn Diagram, then both the paths will appear filled, but where they overlap will appear transparent.

In general, it is best practice for font paths to not have segments of their paths cross, and that they are simple. In practice, overlapping paths of different windings introduce many complex edge cases that must be accounted for.

This font context is important such that the results of the boolean combine operations meet the user's expectations.

### Individual Operations

A collection of bezier loops will be passed to the algorithm, and one of the following operations will be done on them: - Unite: Result will be a union of shapes that visually appear filled. - Divide: Each path will be used to slice all other paths into many new pieces. - Subtract: Paths that visually appear filled will be used as cutters that remove pieces of paths below them in the collection. - Exclude: Only the parts of paths that visually appear filled that are not overlapping will be kept. - Intersect: Only the parts of paths that visually appear filled that overlap will be kept.

As noted above, the desired outcomes are slightly different than a pure Bezier Curve math context. Operating within a Font Data context, where winding matters, these Boolean operations must produce the expected results based on how a path's winding affects it's "visually filled" state.

### Edge cases and considerations

A random collection of notes in no particular order: - Points overlapping, Curves overlapping, and Lines overlapping will all have to be handled - Self-intersecting paths (like a figure 8) will have to be handled

# Project organizational notes

    - Main working files can be split apart and organized in an `src` folder.
    - A test suite that covers all functionality will be created in a `test` folder, with file names that mirror the `src` folder (and have any additional test files as needed)
    - `src` files will have a build process to be combined into a single .js file and put in the `dist` folder. The project will be shipped as a js library, as well as an NPM library.
    - Use Vite and Vitest for any needs
