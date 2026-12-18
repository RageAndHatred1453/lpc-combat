const game = new Game();
let running = false;

function loadingScreen(done, total) {
  ctx.fillStyle = '#0d0716'; ctx.fillRect(0, 0, VIEW.W, VIEW.H);
  ctx.fillStyle = '#ffc94a'; ctx.font = 'bold 22px monospace'; ctx.textAlign = 'center';
  ctx.fillText('LPC KOMBAT', VIEW.W / 2, VIEW.H / 2 - 30);
  ctx.fillStyle = '#9d8fc0'; ctx.font = '14px monospace';
  ctx.fillText(`загрузка бойцов… ${done} / ${total}`, VIEW.W / 2, VIEW.H / 2 + 4);
  ctx.fillStyle = '#241634'; ctx.fillRect(VIEW.W / 2 - 120, VIEW.H / 2 + 22, 240, 8);
  ctx.fillStyle = '#7f6bff'; ctx.fillRect(VIEW.W / 2 - 120, VIEW.H / 2 + 22, 240 * done / total, 8);
}
loadingScreen(0, 8);

const touchEl = document.getElementById('touch');
const coarse = matchMedia('(pointer: coarse)').matches;
const TOUCH_PHASES = ['intro', 'fight', 'ko', 'roundEnd', 'pause'];

loadAll(loadingScreen)
  .then(() => {
    if (running) return;
    running = true;
    let last = performance.now();
    function loop(t) {
      const dt = clamp(t - last, 0, 50); last = t;
      game.update(dt);
      game.draw(ctx, t);
      touchEl.hidden = !(coarse && TOUCH_PHASES.includes(game.phase));
      endFrame();
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  })
  .catch(err => {
    ctx.fillStyle = '#0d0716'; ctx.fillRect(0, 0, VIEW.W, VIEW.H);
    ctx.fillStyle = '#ff6a5a'; ctx.font = '16px monospace'; ctx.textAlign = 'center';
    ctx.fillText('ОШИБКА: ' + err.message, VIEW.W / 2, VIEW.H / 2);
    ctx.fillStyle = '#9d8fc0'; ctx.font = '12px monospace';
    ctx.fillText('проверь, что 8 png лежат прямо в assets/', VIEW.W / 2, VIEW.H / 2 + 26);
    console.error(err);
  });

document.getElementById('btnSound').addEventListener('click', () => {
  AudioEngine.ensure(); game.setSound(!AudioEngine.isMuted());
});
document.getElementById('btnPause').addEventListener('click', () => { AudioEngine.ensure(); game.togglePause(); });
document.getElementById('btnRestart').addEventListener('click', () => { AudioEngine.ensure(); game.restart(); });
document.getElementById('difficulty').addEventListener('change', e => { game.diff = e.target.value; });
document.addEventListener('pointerdown', () => AudioEngine.ensure(), { once: true });
addEventListener('blur', () => { if (['intro', 'fight', 'ko', 'roundEnd'].includes(game.phase)) game.togglePause(); });

cvs.addEventListener('click', e => {
  const r = cvs.getBoundingClientRect();
  const x = (e.clientX - r.left) * VIEW.W / r.width;
  const y = (e.clientY - r.top) * VIEW.H / r.height;
  AudioEngine.ensure();
  if (game.phase === 'menu') {
    if (y > 250 && y < 342) {
      if (x > 250 && x < 500) { game.mode = '1p'; game.enterSelect(); }
      else if (x > 560 && x < 810) { game.mode = '2p'; game.enterSelect(); }
    }
  } else if (game.phase === 'select') {
    CHARACTERS.forEach((ch, i) => {
      const cx = 250 + i * 300;
      if (x > cx && x < cx + 220 && y > 140 && y < 400) { game.sel[game.pick] = i; game.confirmPick(); }
    });
  } else if (game.phase === 'matchEnd') {
    game.restart();
  }
});
cvs.addEventListener('mousemove', e => {
  if (game.phase !== 'menu') { game.menuHover = -1; return; }
  const r = cvs.getBoundingClientRect();
  const x = (e.clientX - r.left) * VIEW.W / r.width;
  const y = (e.clientY - r.top) * VIEW.H / r.height;
  game.menuHover = (y > 250 && y < 342) ? (x > 250 && x < 500 ? 0 : x > 560 && x < 810 ? 1 : -1) : -1;
});

touchEl.addEventListener('contextmenu', e => e.preventDefault());
touchEl.querySelectorAll('button').forEach(b => {
  const code = b.dataset.k;
  const down = e => { e.preventDefault(); AudioEngine.ensure(); setKey(code, true); };
  const up = e => { e.preventDefault(); setKey(code, false); };
  b.addEventListener('pointerdown', down);
  b.addEventListener('pointerup', up);
  b.addEventListener('pointerleave', up);
  b.addEventListener('pointercancel', up);
});