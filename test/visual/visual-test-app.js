import { combine } from '../../src/index.js';
import { visualTestSections } from './visual-test-cases.js';

const CANVAS_SIZE = 200;
const PADDING = 16;

const LOOP_COLORS = [
	'rgba(233, 69, 96, 0.4)',
	'rgba(52, 152, 219, 0.4)',
	'rgba(46, 204, 113, 0.4)',
	'rgba(241, 196, 15, 0.4)',
	'rgba(155, 89, 182, 0.4)',
];

const LOOP_STROKE_COLORS = [
	'#e94560',
	'#3498db',
	'#2ecc71',
	'#f1c40f',
	'#9b59b6',
];

const RESULT_FILL = 'rgba(46, 204, 113, 0.5)';
const RESULT_STROKE = '#2ecc71';

let showControlPoints = false;

function init() {
	const container = document.getElementById('test-container');
	const checkbox = document.getElementById('showControlPoints');

	checkbox.addEventListener('change', () => {
		showControlPoints = checkbox.checked;
		render();
	});

	render();

	function render() {
		container.innerHTML = '';

		for (const section of visualTestSections) {
			// Section header
			const header = document.createElement('h2');
			header.className = 'section-header';
			header.textContent = section.heading;
			container.appendChild(header);

			for (const testCase of section.cases) {
				const row = document.createElement('div');
				row.className = 'test-row';

				// Label
				const label = document.createElement('h3');
				label.textContent = escapeHtml(testCase.name);
				row.appendChild(label);

				const opBadge = document.createElement('span');
				opBadge.className = 'operation';
				opBadge.textContent = testCase.operation;
				row.appendChild(opBadge);

				// Canvas row: Before / Before Preview / After / After Preview
				const canvasRow = document.createElement('div');
				canvasRow.className = 'canvas-row';

				const beforeCanvas = makeCanvas('Before');
				const beforePreviewCanvas = makeCanvas('Before Preview');
				const afterCanvas = makeCanvas('After');
				const afterPreviewCanvas = makeCanvas('After Preview');

				canvasRow.appendChild(beforeCanvas.wrapper);
				canvasRow.appendChild(beforePreviewCanvas.wrapper);
				canvasRow.appendChild(afterCanvas.wrapper);
				canvasRow.appendChild(afterPreviewCanvas.wrapper);

				row.appendChild(canvasRow);
				container.appendChild(row);

				// Compute bounds for auto-scaling
				const allLoops = testCase.collection;
				const bounds = computeBounds(allLoops);

				// Draw before (colorful per-loop)
				drawLoops(beforeCanvas.canvas, allLoops, bounds, true);
				// Draw before preview (black filled, winding rule)
				drawPreview(beforePreviewCanvas.canvas, allLoops, bounds);

				// Compute and draw after
				try {
					const result = combine(testCase.collection, testCase.operation);
					drawLoops(afterCanvas.canvas, result, bounds, false);
					drawPreview(afterPreviewCanvas.canvas, result, bounds);
				} catch (e) {
					const errorDiv = document.createElement('div');
					errorDiv.className = 'error-msg';
					errorDiv.textContent = `Error: ${e.message}`;
					afterCanvas.wrapper.appendChild(errorDiv);
				}
			}
		}
	}
}

function makeCanvas(labelText) {
	const wrapper = document.createElement('div');
	wrapper.className = 'canvas-wrapper';
	const span = document.createElement('span');
	span.textContent = labelText;
	wrapper.appendChild(span);
	const canvas = document.createElement('canvas');
	canvas.width = CANVAS_SIZE;
	canvas.height = CANVAS_SIZE;
	wrapper.appendChild(canvas);
	return { wrapper, canvas };
}

/**
 * Draw a filled preview honoring the non-zero winding rule.
 * All loops are added as sub-paths of a single path, then filled
 * once with black using the 'nonzero' rule so CW / CCW winding
 * creates holes and fills as expected.
 */
function drawPreview(canvas, loops, bounds) {
	const ctx = canvas.getContext('2d');
	ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

	const { tx, ty } = makeTransform(bounds);

	ctx.beginPath();
	for (const loop of loops) {
		for (let si = 0; si < loop.length; si++) {
			const curve = loop[si];
			if (si === 0) {
				ctx.moveTo(tx(curve[0].x), ty(curve[0].y));
			}
			if (curve[1] === false) {
				ctx.lineTo(tx(curve[3].x), ty(curve[3].y));
			} else {
				ctx.bezierCurveTo(
					tx(curve[1].x),
					ty(curve[1].y),
					tx(curve[2].x),
					ty(curve[2].y),
					tx(curve[3].x),
					ty(curve[3].y),
				);
			}
		}
		ctx.closePath();
	}
	ctx.fillStyle = '#000';
	ctx.fill('nonzero');
}

function computeBounds(loops) {
	let minX = Infinity,
		minY = Infinity,
		maxX = -Infinity,
		maxY = -Infinity;

	for (const loop of loops) {
		for (const curve of loop) {
			for (const pt of curve) {
				if (pt === false) continue;
				minX = Math.min(minX, pt.x);
				minY = Math.min(minY, pt.y);
				maxX = Math.max(maxX, pt.x);
				maxY = Math.max(maxY, pt.y);
			}
		}
	}

	return { minX, minY, maxX, maxY };
}

/**
 * Build tx/ty transform functions for a given bounds.
 */
function makeTransform(bounds) {
	const bw = bounds.maxX - bounds.minX || 1;
	const bh = bounds.maxY - bounds.minY || 1;
	const scale = Math.min(
		(CANVAS_SIZE - 2 * PADDING) / bw,
		(CANVAS_SIZE - 2 * PADDING) / bh,
	);
	const offsetX =
		PADDING +
		(CANVAS_SIZE - 2 * PADDING - bw * scale) / 2 -
		bounds.minX * scale;
	const offsetY =
		PADDING +
		(CANVAS_SIZE - 2 * PADDING - bh * scale) / 2 -
		bounds.minY * scale;

	return {
		tx: (x) => x * scale + offsetX,
		ty: (y) => y * scale + offsetY,
	};
}

function drawLoops(canvas, loops, bounds, isInput) {
	const ctx = canvas.getContext('2d');
	ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

	const { tx, ty } = makeTransform(bounds);

	for (let li = 0; li < loops.length; li++) {
		const loop = loops[li];
		const fillColor = isInput
			? LOOP_COLORS[li % LOOP_COLORS.length]
			: RESULT_FILL;
		const strokeColor = isInput
			? LOOP_STROKE_COLORS[li % LOOP_STROKE_COLORS.length]
			: RESULT_STROKE;

		ctx.beginPath();
		for (let si = 0; si < loop.length; si++) {
			const curve = loop[si];
			const p0 = curve[0];

			if (si === 0) {
				ctx.moveTo(tx(p0.x), ty(p0.y));
			}

			if (curve[1] === false) {
				// Line segment
				ctx.lineTo(tx(curve[3].x), ty(curve[3].y));
			} else {
				// Cubic bezier
				ctx.bezierCurveTo(
					tx(curve[1].x),
					ty(curve[1].y),
					tx(curve[2].x),
					ty(curve[2].y),
					tx(curve[3].x),
					ty(curve[3].y),
				);
			}
		}
		ctx.closePath();
		ctx.fillStyle = fillColor;
		ctx.fill();
		ctx.strokeStyle = strokeColor;
		ctx.lineWidth = 2;
		ctx.stroke();

		// Control points
		if (showControlPoints) {
			for (const curve of loop) {
				for (let i = 0; i < 4; i++) {
					if (curve[i] === false) continue;
					ctx.beginPath();
					ctx.arc(
						tx(curve[i].x),
						ty(curve[i].y),
						i === 0 || i === 3 ? 3 : 2,
						0,
						Math.PI * 2,
					);
					ctx.fillStyle = i === 0 || i === 3 ? '#fff' : '#ff0';
					ctx.fill();
				}
			}
		}
	}
}

function escapeHtml(str) {
	const div = document.createElement('div');
	div.textContent = str;
	return div.innerHTML;
}

init();
