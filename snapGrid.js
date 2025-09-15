// snapGrid.js
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.159.0/build/three.module.js';

/**
 * Container div for snap grid UI (can be styled or updated as needed)
 */
const snapGridContainer = document.createElement('div');
snapGridContainer.id = 'snapGridContainer';

// Basic styles for fixed position box, adjust as you like
Object.assign(snapGridContainer.style, {
  position: 'fixed',
  bottom: '20px',
  right: '20px',
  width: '140px',
  padding: '10px',
  background: 'rgba(34,34,34,0.85)',
  color: '#eee',
  fontSize: '14px',
  borderRadius: '8px',
  boxShadow: '0 0 10px #000',
  userSelect: 'none',
  zIndex: '1003',
  textAlign: 'center',
});

// Optionally add a label or leave empty for now
snapGridContainer.textContent = 'Snap Grid Active';

document.body.appendChild(snapGridContainer);

/**
 * Snap the cube orientation so that a specified face is flush to the camera,
 * by setting Euler rotation directly. Defaults to the face most facing the camera.
 * 
 * Animates rotation smoothly over a given duration (ms).
 * Returns a Promise that resolves when animation finishes.
 * 
 * @param {THREE.Group} cubeGroup - The group representing the Rubik's cube.
 * @param {THREE.Camera} camera - The Three.js camera used to view the scene.
 * @param {String} faceToSnap - Optional face key ('U','D','F','B','L','R'). If omitted, picks the face most facing camera.
 * @param {Number} duration - Animation duration in milliseconds (default 500).
 * @returns {Promise<void>}
 */
export function snapToNearestFace(cubeGroup, camera, faceToSnap = null, duration = 500) {
  return new Promise((resolve) => {
    if (!cubeGroup || !camera) {
      console.warn('snapToNearestFace: Missing cubeGroup or camera');
      resolve();
      return;
    }

    // Face to Euler rotation mapping (rotation order XYZ)
    const faceRotations = {
      F: new THREE.Euler(0, 0, 0),               // Front face default
      B: new THREE.Euler(0, Math.PI, 0),         // Back face
      U: new THREE.Euler(-Math.PI / 2, 0, 0),    // Up face
      D: new THREE.Euler(Math.PI / 2, 0, 0),     // Down face
      L: new THREE.Euler(0, Math.PI / 2, 0),     // Left face
      R: new THREE.Euler(0, -Math.PI / 2, 0),    // Right face
    };

    // If faceToSnap not specified, find most facing face
    if (!faceToSnap) {
      const faceNormals = {
        U: new THREE.Vector3(0, 1, 0),
        D: new THREE.Vector3(0, -1, 0),
        F: new THREE.Vector3(0, 0, 1),
        B: new THREE.Vector3(0, 0, -1),
        L: new THREE.Vector3(-1, 0, 0),
        R: new THREE.Vector3(1, 0, 0),
      };

      const cameraDirection = new THREE.Vector3();
      camera.getWorldDirection(cameraDirection);

      let maxDot = -Infinity;
      for (const [face, normal] of Object.entries(faceNormals)) {
        const worldNormal = normal.clone().applyQuaternion(cubeGroup.quaternion);
        const dot = worldNormal.dot(cameraDirection);
        if (dot > maxDot) {
          maxDot = dot;
          faceToSnap = face;
        }
      }
    }

    if (!faceRotations[faceToSnap]) {
      console.warn(`snapToNearestFace: Unknown face '${faceToSnap}', defaulting to 'F'`);
      faceToSnap = 'F';
    }

    const targetEuler = faceRotations[faceToSnap];
    const currentQuat = cubeGroup.quaternion.clone();
    const targetQuat = new THREE.Quaternion().setFromEuler(targetEuler);

    let startTime = null;

    function animate(time) {
      if (!startTime) startTime = time;
      const elapsed = time - startTime;

      if (typeof duration !== 'number' || duration <= 0) {
        duration = 500;
      }

      const t = Math.min(elapsed / duration, 1);
      const tempQuat = currentQuat.clone();
      tempQuat.slerp(targetQuat, t);

      cubeGroup.quaternion.copy(tempQuat);
      cubeGroup.quaternion.normalize();

      if (t < 1) {
        requestAnimationFrame(animate);
      } else {
        cubeGroup.quaternion.copy(targetQuat);
        resolve();
      }
    }

    requestAnimationFrame(animate);
  });
}
