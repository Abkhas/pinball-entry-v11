// The whole game state: score, balls, tide, tour, locks, save, tilt.
// Every module reads and writes this one object; shots.js stages it.
import { BALLS_PER_GAME, DOCKS, HARBOR_LETTERS } from './config.js';
import { LEVEL, makeLamp } from './palette.js';

export function newState() {
  return {
    phase: 'attract', // attract | serving | playing | ballover | gameover
    score: 0,
    ball: 1,
    ballsLeft: BALLS_PER_GAME,
    tide: 1,
    tideStreak: 0,
    combo: 0,
    cargo: 0, // cargo loaded this ball (0..6 rungs)
    ladder: 0, // 0 LOAD, 1 SAIL, 2 REGATTA-ready
    tour: DOCKS.map(() => false),
    tourComplete: 0,
    harbor: HARBOR_LETTERS.map(() => true), // true = standing
    anchors: 0, // locked balls 0..3
    anchorLamps: [makeLamp(), makeLamp(), makeLamp()],
    regatta: false, // multiball active
    regattaJackpot: false,
    jackpotValue: 250000,
    beaconLit: true,
    channelLit: false,
    spinnerSpins: 0,
    buoyHits: 0,
    skillShot: null,
    ballSave: 0, // seconds left
    ballSaveUsed: false,
    swell: 0, // 0..100 tilt meter
    tilt: false,
    tiltTimer: 0,
    shake: 0,
    bonus: 0,
    popups: [],
    flashes: [],
    message: '',
    messageTimer: 0,
    multiballBalls: 0,
    ballsInPlay: 0,
    highScores: [
      { name: 'MARA', score: 1240000 },
      { name: 'JONAS', score: 980000 },
      { name: 'TAMSIN', score: 640000 },
      { name: 'PIETER', score: 410000 },
      { name: 'OLD SALT', score: 220000 },
    ],
    stats: { bumpers: 0, ramps: 0, targets: 0, docks: 0, locks: 0, jackpots: 0 },
  };
}

export function addScore(state, base, label, x, y) {
  const pts = base * state.tide;
  state.score += pts;
  state.bonus += pts;
  state.popups.push({ x, y, text: '+' + pts.toLocaleString('en-US'), t: 0, life: 1.1 });
  if (state.popups.length > 12) state.popups.shift();
  return pts;
}

export function setMessage(state, text, secs = 2.2) {
  state.message = text;
  state.messageTimer = secs;
}

export function tourLitCount(state) {
  return state.tour.filter(Boolean).length;
}

export function harborDownCount(state) {
  return state.harbor.filter((s) => !s).length;
}

export function dockLevel(state, i) {
  return state.tour[i] ? LEVEL.LOCKED : LEVEL.OFF;
}

export function anchorLevel(state, i) {
  if (state.regatta) return LEVEL.JACKPOT;
  return i < state.anchors ? LEVEL.LOCKED : LEVEL.ARMED;
}

export function tideLevel(state) {
  return state.tide >= 5 ? LEVEL.JACKPOT : state.tide >= 3 ? LEVEL.LOCKED : state.tide >= 2 ? LEVEL.ARMED : LEVEL.OFF;
}
