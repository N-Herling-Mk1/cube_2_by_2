// cubeLogic.js
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.159.0/build/three.module.js';

/**
 * Create 8 cubelets for a 2x2 Rubik's Cube with proper external face coloring.
 * @returns {Array<THREE.Mesh>} Array of cubelet meshes.
 */
export function createCubelets() {
  const size = 0.95;
  const spacing = 1.02;
  const cubelets = [];

  // Face color mapping
  const faceColors = {
    U: 0xffffff,  // white (Up)
    D: 0xffff00,  // yellow (Down)
    L: 0xff8000,  // orange (Left)
    R: 0xff0000,  // red (Right)
    F: 0x00ff00,  // green (Front)
    B: 0x0000ff   // blue (Back)
  };

  // BoxGeometry face order in Three.js:
  // [0] right (+X), [1] left (-X), [2] top (+Y), [3] bottom (-Y), [4] front (+Z), [5] back (-Z)

  for (let x = 0; x <= 1; x++) {
    for (let y = 0; y <= 1; y++) {
      for (let z = 0; z <= 1; z++) {
        const geometry = new THREE.BoxGeometry(size, size, size);
        const materials = [];

        for (let i = 0; i < 6; i++) {
          let color = 0x111111; // Default internal face color

          if (i === 0 && x === 1) color = faceColors.R;
          if (i === 1 && x === 0) color = faceColors.L;
          if (i === 2 && y === 1) color = faceColors.U;
          if (i === 3 && y === 0) color = faceColors.D;
          if (i === 4 && z === 1) color = faceColors.F;
          if (i === 5 && z === 0) color = faceColors.B;

          materials.push(new THREE.MeshBasicMaterial({ color }));
        }

        const cubelet = new THREE.Mesh(geometry, materials);
        cubelet.position.set(x * spacing, y * spacing, z * spacing);

        // Logical grid position (used in rotation logic)
        cubelet.userData = { x, y, z };

        cubelets.push(cubelet);
      }
    }
  }

  return cubelets;
}

/**
 * Given a logical position and rotation, return the new logical position after 90° turn.
 * @param {number} x 
 * @param {number} y 
 * @param {number} z 
 * @param {'x'|'y'|'z'} axis 
 * @param {number} direction +1 for clockwise, -1 for counter-clockwise
 * @returns {{x: number, y: number, z: number}} New rotated coordinates
 */
function rotateCoords(x, y, z, axis, direction) {
  let nx = x, ny = y, nz = z;

  switch (axis) {
    case 'x':
      if (direction === 1) {
        ny = 1 - z;
        nz = y;
      } else {
        ny = z;
        nz = 1 - y;
      }
      break;
    case 'y':
      if (direction === 1) {
        nx = z;
        nz = 1 - x;
      } else {
        nx = 1 - z;
        nz = x;
      }
      break;
    case 'z':
      if (direction === 1) {
        nx = 1 - y;
        ny = x;
      } else {
        nx = y;
        ny = 1 - x;
      }
      break;
  }
  return { x: nx, y: ny, z: nz };
}

/**
 * Rotate a specified layer of cubelets around given axis by 90 degrees * direction.
 * @param {Array<THREE.Mesh>} cubelets - Array of all cubelets.
 * @param {'x'|'y'|'z'} axis - Axis to rotate around.
 * @param {number} layerValue - The coordinate on axis (0 or 1) specifying which layer to rotate.
 * @param {number} direction - +1 or -1 indicating direction of 90° rotation.
 * @param {THREE.Group} cubeGroup - The main group containing all cubelets.
 */
export function rotateLayer(cubelets, axis, layerValue, direction, cubeGroup) {
  const angle = direction * (Math.PI / 2); // 90 degrees
  const spacing = 1.02;

  // Select cubelets in the layer to rotate
  const layerCubelets = cubelets.filter(cubelet => cubelet.userData[axis] === layerValue);

  // Create temporary group for rotation
  const tempGroup = new THREE.Group();
  cubeGroup.add(tempGroup);

  // Move layer cubelets to temporary group
  layerCubelets.forEach(cubelet => {
    cubeGroup.remove(cubelet);
    tempGroup.add(cubelet);
  });

  // Apply rotation
  switch (axis) {
    case 'x': tempGroup.rotation.x += angle; break;
    case 'y': tempGroup.rotation.y += angle; break;
    case 'z': tempGroup.rotation.z += angle; break;
  }

  // Update world matrices
  tempGroup.updateMatrixWorld(true);

  // Update logical positions and transform each cubelet back to cubeGroup
  layerCubelets.forEach(cubelet => {
    const { x: oldX, y: oldY, z: oldZ } = cubelet.userData;
    const newCoords = rotateCoords(oldX, oldY, oldZ, axis, direction);
    cubelet.userData.x = newCoords.x;
    cubelet.userData.y = newCoords.y;
    cubelet.userData.z = newCoords.z;

    // Apply the rotation quaternion from tempGroup to cubelet
    cubelet.quaternion.premultiply(tempGroup.quaternion);

    // Detach from tempGroup and add back to cubeGroup
    tempGroup.remove(cubelet);
    cubeGroup.add(cubelet);

    // Snap position to logical grid
    cubelet.position.set(
      cubelet.userData.x * spacing,
      cubelet.userData.y * spacing,
      cubelet.userData.z * spacing
    );
  });

  // Remove temporary group
  cubeGroup.remove(tempGroup);
}
