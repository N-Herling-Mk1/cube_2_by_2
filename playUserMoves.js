// File: playUserMoves.js

export class UserMovePlayer {
  constructor(updateCubeCallback) {
    this.updateCubeCallback = updateCubeCallback; // function to update cube visuals from state
    this.session = null;     // full session object with moves + states
    this.currentStep = 0;    // index of current state step in playback
    this.delay = 1000;       // delay between states in ms
    this.timerId = null;
    this.states = null;      // array of states currently being played
  }

  // Loads a full session JSON from a File object
  loadSessionFromFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = e => {
        try {
          this.session = JSON.parse(e.target.result);
          this.currentStep = 0;
          this.states = this.session.states || null;
          resolve(this.session);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsText(file);
    });
  }

  // Plays the stored session.states (if any)
  play() {
    if (!this.states || !Array.isArray(this.states)) return;

    this.stop();

    this.currentStep = 0;

    const step = () => {
      if (this.currentStep >= this.states.length) {
        this.stop();
        return;
      }
      const state = this.states[this.currentStep];
      this.updateCubeCallback(state);
      this.currentStep++;

      this.timerId = setTimeout(step, this.delay);
    };

    step();
  }

  // Play an arbitrary array of states, without storing them as session
  playSession(states) {
    if (!Array.isArray(states)) return;

    this.stop();

    this.states = states;
    this.currentStep = 0;

    const step = () => {
      if (this.currentStep >= this.states.length) {
        this.stop();
        return;
      }
      const state = this.states[this.currentStep];
      this.updateCubeCallback(state);
      this.currentStep++;

      this.timerId = setTimeout(step, this.delay);
    };

    step();
  }

  stop() {
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  setDelay(ms) {
    this.delay = ms;
    if (this.timerId) {
      this.stop();
      this.play();
    }
  }
}
