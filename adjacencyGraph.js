// adjacencyGraph.js

const DEFAULT_FACE_COLORS = {
  U: '#ffff00', // Yellow
  D: '#ffffff', // White
  F: '#00ff00', // Green
  B: '#0000ff', // Blue
  L: '#ff8000', // Orange
  R: '#ff0000', // Red
};

const faces = ['U', 'D', 'F', 'B', 'L', 'R'];
const SVG_NS = 'http://www.w3.org/2000/svg';

let svg, faceRects = {};

/**
 * Initializes and inserts the adjacency graph SVG into document body.
 * Should be called once on app startup.
 */
function initAdjacencyGraph() {
  if (svg) return; // already initialized

  svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('id', 'adjacencyGraphSVG');
  svg.setAttribute('width', '240');
  svg.setAttribute('height', '240');
  Object.assign(svg.style, {
    position: 'fixed',
    top: '20px',
    right: '20px',
    background: 'rgba(34,34,34,0.95)',
    borderRadius: '10px',
    boxShadow: '0 0 10px #000',
    zIndex: '1002',
    userSelect: 'none',
  });

  document.body.appendChild(svg);

  const cellSize = 30;
  const offset = 40;

  // Add headers
  faces.forEach((face, i) => {
    // Column labels
    const colLabel = document.createElementNS(SVG_NS, 'text');
    colLabel.setAttribute('x', offset + i * cellSize + cellSize / 2);
    colLabel.setAttribute('y', 20);
    colLabel.setAttribute('text-anchor', 'middle');
    colLabel.setAttribute('font-size', '14');
    colLabel.setAttribute('fill', '#fff');
    colLabel.textContent = face;
    svg.appendChild(colLabel);

    // Row labels
    const rowLabel = document.createElementNS(SVG_NS, 'text');
    rowLabel.setAttribute('x', 10);
    rowLabel.setAttribute('y', offset + i * cellSize + cellSize / 2 + 4);
    rowLabel.setAttribute('text-anchor', 'start');
    rowLabel.setAttribute('font-size', '14');
    rowLabel.setAttribute('fill', '#fff');
    rowLabel.textContent = face;
    svg.appendChild(rowLabel);
  });

  // Create grid squares and track them
  faces.forEach(rowFace => {
    faceRects[rowFace] = {};
    faces.forEach(colFace => {
      const rect = document.createElementNS(SVG_NS, 'rect');
      rect.setAttribute('x', offset + faces.indexOf(colFace) * cellSize);
      rect.setAttribute('y', offset + faces.indexOf(rowFace) * cellSize);
      rect.setAttribute('width', cellSize - 2);
      rect.setAttribute('height', cellSize - 2);
      rect.setAttribute('fill', '#444');
      rect.setAttribute('stroke', '#666');
      rect.setAttribute('stroke-width', '1');
      svg.appendChild(rect);
      faceRects[rowFace][colFace] = rect;
    });
  });
}

/**
 * Updates the adjacency graph with colors reflecting face relationships.
 * Currently colors diagonal cells with face color; other cells have uniform background.
 *
 * @param {Object} faceColors - Map of face key to hex color string.
 */
export function updateGraph(faceColors = {}) {
  if (!svg) initAdjacencyGraph();

  faces.forEach(row => {
    faces.forEach(col => {
      const rect = faceRects[row][col];
      if (!rect) return;

      const color = row === col
        ? (faceColors[row] || DEFAULT_FACE_COLORS[row])
        : '#444';

      rect.setAttribute('fill', color);
    });
  });
}
