const held = {}, pressed = {};
const handlers = [];
const GAME_KEYS = new Set([
  'KeyA','KeyD','KeyW','KeyS','KeyF','KeyK','KeyM','KeyP','KeyR',
  'ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','Enter','Escape','Digit1','Digit2',
]);

function setKey(code, down) {
  if (down) {
    if (!held[code]) pressed[code] = true;
    held[code] = true;
    handlers.forEach(h => h(code));
  } else held[code] = false;
}

addEventListener('keydown', e => {
  const tag = (e.target && e.target.tagName) || '';
  if (tag === 'SELECT' || tag === 'INPUT' || tag === 'TEXTAREA') return;
  AudioEngine.ensure();
  if (GAME_KEYS.has(e.code)) e.preventDefault();
  setKey(e.code, true);
});
addEventListener('keyup', e => setKey(e.code, false));
addEventListener('blur', () => { for (const k in held) held[k] = false; });

const isHeld = c => !!held[c];
const justPressed = c => !!pressed[c];
const endFrame = () => { for (const k in pressed) pressed[k] = false; };
const onKeyPress = fn => handlers.push(fn);

function readState(ctrl) {
  return {
    left: isHeld(ctrl.l),
    right: isHeld(ctrl.r),
    jump: justPressed(ctrl.j),
    block: isHeld(ctrl.b),
    slash: justPressed(ctrl.s),
  };
}
const IDLE_INPUT = { left: false, right: false, jump: false, block: false, slash: false };