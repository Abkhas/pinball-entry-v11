// Input: keyboard and mouse. Left flipper Z / ArrowLeft, right flipper
// Slash / ArrowRight, plunger ArrowDown / Space, N nudge, R restart.
export function bindInput(canvas, game) {
  const down = new Set();
  const press = (code) => {
    if (down.has(code)) return;
    down.add(code);
    game.onKeyDown(code);
  };
  const release = (code) => {
    down.delete(code);
    game.onKeyUp(code);
  };
  window.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
    press(e.code);
  });
  window.addEventListener('keyup', (e) => release(e.code));
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * (canvas.width / r.width);
    game.onPointerDown(x);
  });
  canvas.addEventListener('pointerup', () => game.onPointerUp());
  return { down };
}

export function isLeftFlipper(code) {
  return code === 'KeyZ' || code === 'ArrowLeft';
}
export function isRightFlipper(code) {
  return code === 'Slash' || code === 'ArrowRight';
}
export function isPlunger(code) {
  return code === 'ArrowDown' || code === 'Space';
}
