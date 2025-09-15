// controls.js
import { addMove } from './moveTracker.js';

/**
 * Setup keyboard controls for Rubik's Cube rotations.
 * Only outer faces for 2x2: R, L, U, D, F, B (+ Shift for counter-clockwise)
 *
 * @param {Array} cubelets - Array of cubelet meshes
 * @param {THREE.Group} cubeGroup - Group containing cubelets
 * @param {Object} THREE - Three.js reference
 * @param {Function} rotateLayer - Rotation function
 * @param {Function} [onRotate] - Optional UI update callback
 */
export function setupControls(cubelets, cubeGroup, THREE, rotateLayer, onRotate) {
  window.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    const isShift = e.shiftKey;

    // Face move mapping: axis + layer
    const moveMap = {
      r: { axis: 'x', layer: 1 },
      l: { axis: 'x', layer: 0 },
      u: { axis: 'y', layer: 1 },
      d: { axis: 'y', layer: 0 },
      f: { axis: 'z', layer: 1 },
      b: { axis: 'z', layer: 0 },
    };

    if (!moveMap[key]) return;

    e.preventDefault();

    const { axis, layer } = moveMap[key];
    const direction = isShift ? -1 : 1;
    const moveLabel = key.toUpperCase() + (isShift ? "'" : '');

    console.group(`▶ Move: ${moveLabel}`);
    console.log(`Key pressed: ${e.key} ${isShift ? '(Shift)' : ''}`);
    console.log(`→ Axis: ${axis}`);
    console.log(`→ Layer: ${layer}`);
    console.log(`→ Direction: ${direction === 1 ? 'Clockwise' : 'Counter-clockwise'}`);
    console.groupEnd();

    // Perform rotation
    rotateLayer(cubelets, axis, layer, direction, cubeGroup);

    // Log to move tracker UI
    addMove(moveLabel);

    // Optional UI callback
    if (typeof onRotate === 'function') {
      onRotate();
    }
  });
}
