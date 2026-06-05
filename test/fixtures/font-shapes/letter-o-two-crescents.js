// Letter "o" built from two overlapping crescent-shaped paths
// These two crescent shapes should combine in a Unite action to form
// a visually similar O shape, but with a single outer oval and a single
// inner hole of opposite winding. The seam should be eliminated as an overlap.
// Only two shapes are expected as ouput, not four.
//
// Source point format: each entry has `p` (anchor), `h1` (incoming
// handle), `h2` (outgoing handle). Converted to this repo's segment
// format: [p0, h2(p0), h1(p1), p1].

function toSegments(points) {
	const segments = [];
	for (let i = 0; i < points.length; i++) {
		const a = points[i];
		const b = points[(i + 1) % points.length];
		segments.push([
			{ x: a.p.coord.x, y: a.p.coord.y },
			{ x: a.h2.coord.x, y: a.h2.coord.y },
			{ x: b.h1.coord.x, y: b.h1.coord.y },
			{ x: b.p.coord.x, y: b.p.coord.y },
		]);
	}
	return segments;
}

const leftCrescentPoints = [
	{
		p: { coord: { x: 323.60014977, y: 0.0804815549739245 } },
		h1: { coord: { x: 319.27662738271334, y: -0.027535757827759147 } },
		h2: { coord: { x: 323.60014977, y: 12.071788124405302 } },
	},
	{
		p: { coord: { x: 323.60014977, y: 122.11498373456625 } },
		h1: { coord: { x: 323.60014977, y: 37.93353356150983 } },
		h2: { coord: { x: 321.25315525393194, y: 121.99986305252594 } },
	},
	{
		p: { coord: { x: 316.48259345, y: 121.89388455 } },
		h1: { coord: { x: 318.8807027348812, y: 121.92585934046508 } },
		h2: { coord: { x: 166.48259345, y: 119.89388455 } },
	},
	{
		p: { coord: { x: 132, y: 410 } },
		h1: { coord: { x: 135.04191329, y: 283.3868972 } },
		h2: { coord: { x: 128.99488473678176, y: 535.0814640241442 } },
	},
	{
		p: { coord: { x: 323.60014977, y: 708.8538693657285 } },
		h1: { coord: { x: 177.7970540438784, y: 702.884064961536 } },
		h2: { coord: { x: 323.60014977, y: 811.1777565009269 } },
	},
	{
		p: { coord: { x: 323.60014977, y: 830.7946879542359 } },
		h1: { coord: { x: 323.60014977, y: 847.9714673143715 } },
		h2: { coord: { x: 91.39531302082838, y: 823.2405695331302 } },
	},
	{
		p: { coord: { x: 0, y: 412.57094939 } },
		h1: { coord: { x: 0, y: 611.3133592302678 } },
		h2: { coord: { x: 0, y: 210.608 } },
	},
	{
		p: { coord: { x: 310.48259345, y: -0.106 } },
		h1: { coord: { x: 121.12275115, y: 1.631 } },
		h2: { coord: { x: 314.90421369082253, y: -0.08970043695445075 } },
	},
];

const rightCrescentPoints = [
	{
		p: { coord: { x: 320, y: 0.08048155497392528 } },
		h1: { coord: { x: 320, y: 12.071788124405302 } },
		h2: { coord: { x: 324.32352238728663, y: -0.027535757827759966 } },
	},
	{
		p: { coord: { x: 333.118, y: -0.106 } },
		h1: { coord: { x: 328.69593607917744, y: -0.08970043695445185 } },
		h2: { coord: { x: 522.477, y: 1.631 } },
	},
	{
		p: { coord: { x: 643.6, y: 412.57094939 } },
		h1: { coord: { x: 643.6, y: 210.608 } },
		h2: { coord: { x: 643.6, y: 611.3133592302678 } },
	},
	{
		p: { coord: { x: 320, y: 830.7946879542359 } },
		h1: { coord: { x: 552.2048367491716, y: 823.2405695331302 } },
		h2: { coord: { x: 320, y: 847.9714673143715 } },
	},
	{
		p: { coord: { x: 320, y: 708.8538693657285 } },
		h1: { coord: { x: 320, y: 811.1777565009269 } },
		h2: { coord: { x: 465.80309572612157, y: 702.884064961536 } },
	},
	{
		p: { coord: { x: 511.6, y: 410 } },
		h1: { coord: { x: 514.6052650332182, y: 535.0814640241442 } },
		h2: { coord: { x: 508.558, y: 283.3868972 } },
	},
	{
		p: { coord: { x: 327.118, y: 121.89388455 } },
		h1: { coord: { x: 477.118, y: 119.89388455 } },
		h2: { coord: { x: 324.7194470351188, y: 121.92585934046508 } },
	},
	{
		p: { coord: { x: 320, y: 122.11498373456625 } },
		h1: { coord: { x: 322.34699451606804, y: 121.99986305252594 } },
		h2: { coord: { x: 320, y: 37.93353356150983 } },
	},
];

export const letterO_leftCrescent = toSegments(leftCrescentPoints);
export const letterO_rightCrescent = toSegments(rightCrescentPoints);
export const letterO_twoCrescents = [
	letterO_leftCrescent,
	letterO_rightCrescent,
];
