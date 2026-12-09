// TIDE multiplier: climbs on consecutive aimed hits, steps DOWN on a whiff.
// A whiff is a flipper swing that touches nothing — visible, player-caused,
// never a hidden timer. The tide is the pressure on every shot.
import { TIDE_MAX } from './config.js';
import { setMessage } from './state.js';

export function makeTide() {
  return {
    whiffWindow: 0, // seconds left in which a swing counts as a whiff check
    whiffSide: null,
    pendingWhiff: false,
  };
}

// Call on every flipper press; the press is a whiff unless a ball is hit
// before the window closes.
export function flipperPressed(tide, side) {
  tide.whiffWindow = 0.35;
  tide.whiffSide = side;
  tide.pendingWhiff = true;
}

export function ballTouched(tide) {
  tide.pendingWhiff = false;
  tide.whiffWindow = 0;
}

export function updateTide(tide, state, dt) {
  if (tide.pendingWhiff) {
    tide.whiffWindow -= dt;
    if (tide.whiffWindow <= 0) {
      tide.pendingWhiff = false;
      if (state.tide > 1) {
        state.tide -= 1;
        state.tideStreak = 0;
        setMessage(state, `WHIFF — TIDE DROPS TO x${state.tide}`, 1.8);
      }
    }
  }
}

// Aimed hits raise the tide: every 3 consecutive aimed hits, +1, to x5.
export function aimedHit(state) {
  if (state.tideStreak > 0 && state.tideStreak % 3 === 0 && state.tide < TIDE_MAX) {
    state.tide += 1;
    setMessage(state, `TIDE RISES TO x${state.tide}`, 1.6);
  }
}

export function tideLabel(state) {
  return `TIDE x${state.tide}`;
}
