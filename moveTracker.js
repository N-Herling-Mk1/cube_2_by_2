//File: moveTracker.js

/**
 * Maximum number of moves to track
 */
const MAX_MOVES = 5;

/**
 * Array to store recent move history
 */
const moves = [];

/**
 * Create and style the move tracker DOM container
 */
const moveTrackerElement = document.createElement('div');
moveTrackerElement.id = 'moveTracker';

// Container styling
Object.assign(moveTrackerElement.style, {
  position: 'fixed',
  top: '20px',
  left: '20px',
  background: 'rgba(30, 30, 30, 0.95)',
  padding: '12px 16px',
  borderRadius: '10px',
  fontSize: '14px',
  lineHeight: '1.5',
  boxShadow: '0 0 12px rgba(255, 255, 255, 0.1)',
  border: '1px solid #666',
  zIndex: '1001',
  width: '120px',
  color: '#f0f0f0',
  userSelect: 'none',
  textAlign: 'left',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'flex-end',
  height: '160px', // fixed height for 5 moves + spacing
});

// Add title header
const title = document.createElement('h3');
title.textContent = 'Last Moves';
Object.assign(title.style, {
  margin: '0 0 6px',
  fontSize: '14px',
  color: '#f0f0f0',
  borderBottom: '1px solid #444',
  paddingBottom: '4px',
  textAlign: 'center',
  flexShrink: '0',
});
moveTrackerElement.appendChild(title);

// Create the list container inside the tracker
const moveList = document.createElement('div');
moveList.id = 'moveList';
Object.assign(moveList.style, {
  display: 'flex',
  flexDirection: 'column-reverse',
  flexGrow: '1',
  justifyContent: 'flex-start',
  overflow: 'hidden',
});
moveTrackerElement.appendChild(moveList);

/**
 * Append the move tracker container to the body (only once)
 * ---------- problem here? ---------
 */
export function initMoveTracker() {
  if (!document.getElementById('moveTracker')) {
    document.body.appendChild(moveTrackerElement);
    render(); // render empty state initially
  }
}

/**
 * Adds a move to the move history and updates the tracker display.
 * Avoids adding empty or duplicate consecutive moves.
 * @param {string} move - Move notation (e.g. "R", "U'", "F")
 */
export function addMove(move) {
  if (!move || moves[moves.length - 1] === move) {
    return;
  }
  moves.push(move);
  if (moves.length > MAX_MOVES) {
    moves.shift();
  }
  render();
}

/**
 * Clears all moves and updates display.
 */
export function clearMoves() {
  moves.length = 0;
  render();
}

/**
 * Renders the current list of moves in reverse order (bottom to top)
 */
function render() {
  console.log("Rendering moves:", moves);
  moveList.innerHTML = '';

  moves.slice().reverse().forEach(m => {
    const entry = document.createElement('div');
    entry.className = 'move-entry';
    entry.textContent = m;

    Object.assign(entry.style, {
      padding: '2px 0',
      color: '#ffcc66',
      fontWeight: 'bold',
      textAlign: 'center',
    });

    moveList.appendChild(entry);
  });
}