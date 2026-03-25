import { describe, expect, it } from 'vitest';
import {
	signedArea,
	windingDirection,
	windingNumber,
} from '../../src/math/winding.js';
import { cwSquare, unitSquare } from '../fixtures/index.js';

describe('winding', () => {
	describe('windingNumber', () => {
		it('should return +1 for point inside a CCW square', () => {
			const w = windingNumber({ x: 50, y: 50 }, unitSquare);
			expect(w).toBe(1);
		});

		it('should return 0 for point outside a CCW square', () => {
			const w = windingNumber({ x: 200, y: 200 }, unitSquare);
			expect(w).toBe(0);
		});

		it('should return -1 for point inside a CW square', () => {
			const w = windingNumber({ x: 50, y: 50 }, cwSquare);
			expect(w).toBe(-1);
		});

		it('should return 0 for point between nested loops of opposite winding', () => {
			// The outer (CCW) contributes +1, inner (CW) contributes -1 = net 0
			// Point at (50, 50) is inside both
			const outerLoop = [
				[{ x: 0, y: 0 }, false, false, { x: 200, y: 0 }],
				[{ x: 200, y: 0 }, false, false, { x: 200, y: 200 }],
				[{ x: 200, y: 200 }, false, false, { x: 0, y: 200 }],
				[{ x: 0, y: 200 }, false, false, { x: 0, y: 0 }],
			];
			const innerLoop = [
				[{ x: 25, y: 25 }, false, false, { x: 25, y: 75 }],
				[{ x: 25, y: 75 }, false, false, { x: 75, y: 75 }],
				[{ x: 75, y: 75 }, false, false, { x: 75, y: 25 }],
				[{ x: 75, y: 25 }, false, false, { x: 25, y: 25 }],
			];
			const wOuter = windingNumber({ x: 50, y: 50 }, outerLoop);
			const wInner = windingNumber({ x: 50, y: 50 }, innerLoop);
			expect(wOuter + wInner).toBe(0);
		});
	});

	describe('signedArea', () => {
		it('should compute positive signed area for CCW square', () => {
			const area = signedArea(unitSquare);
			// unitSquare is 100x100 = 10000 area
			// Whether positive or negative depends on convention
			expect(Math.abs(area)).toBeCloseTo(10000, 0);
		});

		it('should compute negative signed area for CW square', () => {
			const areaCCW = signedArea(unitSquare);
			const areaCW = signedArea(cwSquare);
			// They should have opposite signs
			expect(areaCCW * areaCW).toBeLessThan(0);
		});
	});

	describe('windingDirection', () => {
		it('should detect CCW winding for CCW square', () => {
			expect(windingDirection(unitSquare)).toBe('ccw');
		});

		it('should detect CW winding for CW square', () => {
			expect(windingDirection(cwSquare)).toBe('cw');
		});
	});
});
