import { combine } from '../../src/index.js';
import { visualTestCases } from './visual-test-cases.js';

const CANVAS_SIZE = 300;
const PADDING = 20;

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

		for (const testCase of visualTestCases) {
			const row = document.createElement('div');
			row.className = 'test-row';

			// Label
			const label = document.createElement('div');
			label.className = 'test-label';
			label.innerHTML = `
        <h3>${escapeHtml(testCase.name)}</h3>
        <span class="operation">${escapeHtml(testCase.operation)}</span>
      `;
			row.appendChild(label);

			// Canvas pair
			const pair = document.createElement('div');
			pair.className = 'canvas-pair';

			// Before canvas
			const beforeWrapper = document.createElement('div');
			beforeWrapper.className = 'canvas-wrapper';
			beforeWrapper.innerHTML = '<span>Before</span>';
			const beforeCanvas = document.createElement('canvas');
			beforeCanvas.width = CANVAS_SIZE;
			beforeCanvas.height = CANVAS_SIZE;
			beforeWrapper.appendChild(beforeCanvas);
			pair.appendChild(beforeWrapper);

			// After canvas
			const afterWrapper = document.createElement('div');
			afterWrapper.className = 'canvas-wrapper';
			afterWrapper.innerHTML = '<span>After</span>';
			const afterCanvas = document.createElement('canvas');
			afterCanvas.width = CANVAS_SIZE;
			afterCanvas.height = CANVAS_SIZE;
			afterWrapper.appendChild(afterCanvas);
			pair.appendChild(afterWrapper);

			row.appendChild(pair);
			container.appendChild(row);

			// Compute bounds for auto-scaling
			const allLoops = testCase.collection;
			const bounds = computeBounds(allLoops);

			// Draw before
			drawLoops(beforeCanvas, allLoops, bounds, true);

			// Compute and draw after
			try {
				const result = combine(testCase.collection, testCase.operation);
				drawLoops(afterCanvas, result, bounds, false);
			} catch (e) {
				const errorDiv = document.createElement('div');
				errorDiv.className = 'error-msg';
				errorDiv.textContent = `Error: ${e.message}`;
				afterWrapper.appendChild(errorDiv);
			}
		}
	}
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

function drawLoops(canvas, loops, bounds, isInput) {
	const ctx = canvas.getContext('2d');
	ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

	// Compute transform to fit bounds into canvas with padding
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

	function tx(x) {
		return x * scale + offsetX;
	}
	function ty(y) {
		return y * scale + offsetY;
	}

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
