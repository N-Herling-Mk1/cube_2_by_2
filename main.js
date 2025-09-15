import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.159.0/build/three.module.js';
import { createCubelets, rotateLayer } from './cubeLogic.js';
import { setupControls } from './controls.js';
import { initMoveTracker, addMove, clearMoves } from './moveTracker.js';
import { captureCubeState, saveSessionAsJson } from '/utils/statePrinter.js';
import { UserMovePlayer } from './playUserMoves.js';

let scene, camera, renderer;
let cubeGroup;
let cubelets = [];

let isFreeRotating = false;
const freeRotationSpeed = 0.01;
let animationId;

let isRecording = false;
const sessionData = {
  timestamp: null,
  moves: [],
  states: []
};

let debugWindow = null;

let rotateSliders = {};
let toggleRotationBtn, resetCubeBtn, snapCubeBtn;
let recordStartBtn, recordStopBtn, loadSessionBtn;
let toggleDebugWindowBtn, playbackSpeedInput;

let userMovePlayer;

window.addEventListener('DOMContentLoaded', () => {
  cacheDomElements();
  initMoveTracker();
  init();
  animate();
  setupEventHandlers();

  userMovePlayer = new UserMovePlayer(applyStateToCube);
});

function cacheDomElements() {
  rotateSliders = {
    x: document.getElementById('rotateX'),
    y: document.getElementById('rotateY'),
    z: document.getElementById('rotateZ')
  };
  toggleRotationBtn = document.getElementById('toggleRotationBtn');
  resetCubeBtn = document.getElementById('resetCubeBtn');
  snapCubeBtn = document.getElementById('snapCubeBtn');
  recordStartBtn = document.getElementById('startRecordBtn');
  recordStopBtn = document.getElementById('stopRecordBtn');
  loadSessionBtn = document.getElementById('loadSessionBtn');
  toggleDebugWindowBtn = document.getElementById('toggleDebugWindowBtn');
  playbackSpeedInput = document.getElementById('playbackSpeed');

  const modal = createResetModal();
  document.body.appendChild(modal);
}

function init() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x111111);

  camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(4, 4, 6);
  camera.lookAt(0, 0, 0);

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  document.body.appendChild(renderer.domElement);

  cubeGroup = new THREE.Group();
  scene.add(cubeGroup);

  cubelets = createCubelets(THREE);
  cubelets.forEach(cubelet => cubeGroup.add(cubelet));

  window.addEventListener('resize', onWindowResize);
  setupControls(cubelets, cubeGroup, THREE, rotateLayer, onMovePerformed);
  setupUIHandlers();
  updateSliders();
}

function setupUIHandlers() {
  toggleRotationBtn.onclick = () => {
    isFreeRotating = !isFreeRotating;
    toggleRotationBtn.textContent = isFreeRotating ? 'Stop Free Rotation' : 'Start Free Rotation';
  };

  resetCubeBtn.onclick = () => openResetModal();
  snapCubeBtn.onclick = () => snapCube();

  Object.entries(rotateSliders).forEach(([axis, slider]) => {
    slider.addEventListener('input', () => {
      cubeGroup.rotation[axis] = THREE.MathUtils.degToRad(parseInt(slider.value));
    });
  });

  if (playbackSpeedInput) {
    playbackSpeedInput.addEventListener('input', () => {
      const delay = parseInt(playbackSpeedInput.value, 10);
      if (userMovePlayer) {
        userMovePlayer.setDelay(delay);
      }
    });
  }
}

function setupEventHandlers() {
  recordStartBtn.onclick = () => {
    if (isRecording) return;
    isRecording = true;
    sessionData.timestamp = Date.now();
    sessionData.moves = [];
    sessionData.states = [];
    recordStartBtn.disabled = true;
    recordStopBtn.disabled = false;
    console.log('Recording started');
  };

  recordStopBtn.onclick = () => {
    if (!isRecording) return;
    isRecording = false;
    recordStartBtn.disabled = false;
    recordStopBtn.disabled = true;
    saveSessionAsJson(sessionData);
    console.log('Recording stopped and session saved');
  };

  loadSessionBtn.onclick = async () => {
    const fileContent = await promptUserToLoadJSONFile();
    if (!fileContent) return;

    try {
      const session = JSON.parse(fileContent);
      if (!session.states || session.states.length === 0) {
        alert('Invalid session file: no states found.');
        return;
      }

      userMovePlayer.stop();
      applyStateToCube(session.states[0]);

      const delay = parseInt(playbackSpeedInput.value, 10);
      userMovePlayer.setDelay(delay);

      userMovePlayer.session = session;
      userMovePlayer.play();
    } catch (err) {
      alert('Failed to load session: ' + err.message);
    }
  };

  toggleDebugWindowBtn.onclick = () => {
    if (!debugWindow || debugWindow.closed) {
      openDebugWindow();
    } else {
      debugWindow.close();
      debugWindow = null;
    }
  };
}

function animate() {
  animationId = requestAnimationFrame(animate);

  if (isFreeRotating) {
    cubeGroup.rotation.y += freeRotationSpeed;
    updateSlidersFromRotation();
  }

  updateDebugWindow();
  renderer.render(scene, camera);
}

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function resetCube() {
  cancelAnimationFrame(animationId);
  clearMoves();
  scene.clear();

  if (renderer) {
    renderer.dispose();
    renderer.domElement?.parentNode?.removeChild(renderer.domElement);
  }

  cubelets = [];
  cubeGroup = null;

  init();
  animate();
  userMovePlayer.stop();
}

function snapCube() {
  ['x', 'y', 'z'].forEach(axis => {
    const deg = THREE.MathUtils.radToDeg(cubeGroup.rotation[axis]);
    cubeGroup.rotation[axis] = THREE.MathUtils.degToRad(Math.round(deg / 90) * 90);
  });
  updateSliders();
}

function updateSliders() {
  Object.entries(rotateSliders).forEach(([axis, slider]) => {
    slider.value = THREE.MathUtils.radToDeg(cubeGroup.rotation[axis]).toFixed(0);
  });
}

function updateSlidersFromRotation() {
  updateSliders();
}

function createResetModal() {
  const modalDiv = document.createElement('div');
  modalDiv.classList.add('modal', 'hidden');
  modalDiv.innerHTML = `
    <div class="modal-content">
      <p>Are you sure you want to reset the cube?</p>
      <div class="modal-buttons">
        <button id="modalYesBtn">Yes</button>
        <button id="modalNoBtn">No</button>
      </div>
    </div>
  `;
  modalDiv.querySelector('#modalYesBtn').onclick = () => {
    closeResetModal();
    resetCube();
  };
  modalDiv.querySelector('#modalNoBtn').onclick = () => closeResetModal();
  return modalDiv;
}

function openResetModal() {
  document.querySelector('.modal').classList.remove('hidden');
}

function closeResetModal() {
  document.querySelector('.modal').classList.add('hidden');
}

function openDebugWindow() {
  if (debugWindow && !debugWindow.closed) {
    debugWindow.focus();
    return;
  }
  debugWindow = window.open('', 'DebugWindow', 'width=400,height=600,resizable,scrollbars');
  if (!debugWindow) {
    alert('Popup blocked! Please allow popups for this site.');
    return;
  }
  debugWindow.document.title = 'Debug Window';
  debugWindow.document.body.style.whiteSpace = 'pre-wrap';
  debugWindow.document.body.style.fontFamily = 'monospace';
 debugWindow.document.body.style.padding = '10px';
  debugWindow.document.body.textContent = 'Debug session data will appear here...';
}

function updateDebugWindow() {
  if (!debugWindow || debugWindow.closed) return;
  debugWindow.document.body.textContent = JSON.stringify(sessionData, null, 2);
}

function onMovePerformed(moveLabel) {
  if (isRecording) {
    const snapshot = captureCubeState(cubelets);
    sessionData.states.push(snapshot);
    sessionData.moves.push(moveLabel);
  }
  updateDebugWindow();
}

function promptUserToLoadJSONFile() {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';

    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) {
        resolve(null);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        resolve(reader.result);
      };
      reader.readAsText(file);
    };

    input.click();
  });
}

// Apply a cube state snapshot to the current cubelets and visuals
function applyStateToCube(state) {
  if (!state || !Array.isArray(state) || state.length !== cubelets.length) return;

  cubelets.forEach((cubelet, i) => {
    const saved = state[i];

    // Update position
    cubelet.position.set(saved.position.x, saved.position.y, saved.position.z);

    // Reset rotation (assuming no rotation stored)
    cubelet.rotation.set(0, 0, 0);

    // Update materials/colors
    if (Array.isArray(saved.colors) && cubelet.material && cubelet.material.length === 6) {
      for (let j = 0; j < 6; j++) {
        const color = saved.colors[j] || '#111111'; // fallback color
        cubelet.material[j].color.set(color);
      }
    }
  });
}
