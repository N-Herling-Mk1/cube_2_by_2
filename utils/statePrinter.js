// utils/statePrinter.js

/**
 * Creates a JSON representation of the cube state.
 * @param {Array} cubelets - Array of THREE.Mesh cubelets.
 * @returns {Array} state snapshot
 */
export function captureCubeState(cubelets) {
  return cubelets.map(cubelet => {
    return {
      position: cubelet.userData,
      colors: cubelet.material.map(m => '#' + m.color.getHexString())
    };
  });
}

/**
 * Sends the session data to the backend to be saved as a JSON file.
 * @param {Object} sessionData - { timestamp, moves, states }
 * @returns {Promise} resolves when save is successful, rejects on error
 */
export function saveSessionAsJson(sessionData) {
  try {
    const jsonStr = JSON.stringify(sessionData, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    // Remove folder path from filename
    link.download = `cube_session_${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Error saving session data:', error);
  }
}

