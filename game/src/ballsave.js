// HARBOUR LIGHT ball save: after a launch the lighthouse re-serves a
// drained ball while the countdown is visible. One save per ball.
import { setMessage } from './state.js';

export const SAVE_SECONDS = 12;

export function armBallSave(state) {
  state.ballSave = SAVE_SECONDS;
  state.ballSaveUsed = false;
}

export function updateBallSave(state, dt) {
  if (state.ballSave > 0) state.ballSave -= dt;
}

export function tryBallSave(state) {
  if (state.ballSave > 0 && !state.ballSaveUsed) {
    state.ballSaveUsed = true;
    state.ballSave = 0;
    setMessage(state, 'HARBOUR LIGHT — BALL SAVED', 2.4);
    return true;
  }
  return false;
}
