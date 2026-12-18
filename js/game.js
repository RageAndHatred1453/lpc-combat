function Game() {
  this.phase = 'menu'; this.prevPhase = 'menu';
  this.mode = '1p'; this.diff = 'normal';
  this.menuHover = -1;
  this.pick = 0; this.sel = [0, 1]; this.locked = [-1, -1];
  this.round = 1; this.wins = [0, 0];
  this.timer = MATCH.timer;
  this.big = ''; this.bigT = 0; this.bigPop = 1;
  this.p1 = null; this.p2 = null;
  this.koT = 0; this.petalT = 0;
  onKeyPress(c => this.onKey(c));
}

Game.prototype.setSound = function (m) {
  AudioEngine.setMuted(m);
  const b = document.getElementById('btnSound');
  b.textContent = m ? '🔇 звук' : '🔊 звук';
  b.setAttribute('aria-pressed', String(!m));
};

Game.prototype.onKey = function (code) {
  if (code === 'KeyM') { this.setSound(!AudioEngine.isMuted()); return; }

  if (this.phase === 'menu') {
    if (code === 'Digit1') { this.mode = '1p'; this.enterSelect(); }
    if (code === 'Digit2') { this.mode = '2p'; this.enterSelect(); }
    if (code === 'KeyA' || code === 'ArrowLeft') this.cycleDiff(-1);
    if (code === 'KeyD' || code === 'ArrowRight') this.cycleDiff(1);
    return;
  }
  if (this.phase === 'select') {
    if (code === 'Escape') {
      if (this.pick === 1) { this.pick = 0; this.locked = [-1, -1]; AudioEngine.play('select'); }
      else this.toMenu();
      return;
    }
    if (code === 'KeyA' || code === 'ArrowLeft') { this.sel[this.pick] = (this.sel[this.pick] + CHARACTERS.length - 1) % CHARACTERS.length; AudioEngine.play('select'); }
    if (code === 'KeyD' || code === 'ArrowRight') { this.sel[this.pick] = (this.sel[this.pick] + 1) % CHARACTERS.length; AudioEngine.play('select'); }
    if (code === 'KeyF' || code === 'KeyK' || code === 'Enter') this.confirmPick();
    return;
  }
  if (this.phase === 'pause') {
    if (code === 'KeyP' || code === 'Escape') this.togglePause();
    if (code === 'KeyR') this.restart();
    if (code === 'Enter') this.toMenu();
    return;
  }
  if (code === 'KeyP' || code === 'Escape') {
    if (['intro', 'fight', 'ko', 'roundEnd'].includes(this.phase)) this.togglePause();
    return;
  }
  if (code === 'KeyR' && this.p1) { this.restart(); return; }
  if (this.phase === 'matchEnd' && code === 'Enter') this.toMenu();
};

Game.prototype.cycleDiff = function (d) {
  const keys = Object.keys(DIFF);
  const i = (keys.indexOf(this.diff) + d + keys.length) % keys.length;
  this.diff = keys[i];
  document.getElementById('difficulty').value = this.diff;
  AudioEngine.play('select');
};

Game.prototype.enterSelect = function () {
  this.phase = 'select'; this.pick = 0; this.sel = [0, 1]; this.locked = [-1, -1];
  AudioEngine.setIntensity(0); AudioEngine.play('confirm');
};

Game.prototype.confirmPick = function () {
  this.locked[this.pick] = this.sel[this.pick];
  AudioEngine.play('confirm');
  if (this.pick === 0) this.pick = 1;
  else this.startMatch();
};

Game.prototype.toMenu = function () {
  this.phase = 'menu'; this.p1 = this.p2 = null;
  fxReset(); AudioEngine.setIntensity(0); AudioEngine.duck(false);
};

Game.prototype.startMatch = function () {
  this.p1 = new Fighter(250, 1, this.sel[0], 'P1 ' + CHARACTERS[this.sel[0]].name);
  this.p2 = new Fighter(710, -1, this.sel[1], (this.mode === '1p' ? 'CPU ' : 'P2 ') + CHARACTERS[this.sel[1]].name);
  this.round = 1; this.wins = [0, 0];
  fxReset();
  AudioEngine.setIntensity(1); AudioEngine.duck(false);
  this.startRound();
};

Game.prototype.restart = function () { if (this.p1) this.startMatch(); else this.toMenu(); };

Game.prototype.startRound = function () {
  this.p1.reset(1); this.p2.reset(-1);
  this.timer = MATCH.timer;
  this.phase = 'intro'; this.big = 'ROUND ' + this.round; this.bigT = 1300; this.bigPop = 1.6;
  AudioEngine.play('bell');
};

Game.prototype.endRound = function (w) {
  if (w >= 0) this.wins[w]++;
  this.phase = 'roundEnd';
  this.big = w < 0 ? 'DRAW' : (w === 0 ? this.p1.name + ' WINS ROUND' : this.p2.name + ' WINS ROUND');
  this.bigT = 1700; this.bigPop = 1.5;
};

Game.prototype.togglePause = function () {
  if (this.phase === 'pause') { this.phase = this.prevPhase; AudioEngine.duck(false); }
  else if (['intro', 'fight', 'ko', 'roundEnd'].includes(this.phase)) {
    this.prevPhase = this.phase; this.phase = 'pause'; AudioEngine.duck(true);
  }
  AudioEngine.play('select');
};

Game.prototype.update = function (dt) {
  this.petalT -= dt;
  if (this.petalT <= 0) { this.petalT = rand(300, 800); petal(); }

  if (this.phase === 'pause' || this.phase === 'menu' || this.phase === 'select' || this.phase === 'matchEnd') {
    fxUpdate(dt); return;
  }

  let sim = dt;
  if (FX.freeze > 0) { FX.freeze -= dt; sim = 0; }
  sim *= FX.slow;
  fxUpdate(dt);
  this.bigPop = lerp(this.bigPop, 1, Math.min(1, dt / 120));

  if (this.phase === 'intro') {
    this.p1.update(sim, this.p2, IDLE_INPUT, false);
    this.p2.update(sim, this.p1, IDLE_INPUT, false);
    this.bigT -= dt;
    if (this.bigT <= 0) { this.phase = 'fight'; this.big = 'FIGHT!'; this.bigT = 650; this.bigPop = 1.8; AudioEngine.play('confirm'); }
    return;
  }

  if (this.phase === 'fight') {
    const s1 = readState(C1);
    const s2 = this.mode === '1p' ? runAI(this.p2, this.p1, DIFF[this.diff], dt) : readState(C2);
    this.p1.update(sim, this.p2, s1, true);
    this.p2.update(sim, this.p1, s2, true);
    const dx = this.p2.x - this.p1.x;
    if (Math.abs(dx) < 44 && this.p1.y >= VIEW.GROUND - 1 && this.p2.y >= VIEW.GROUND - 1) {
      const push = (44 - Math.abs(dx)) / 2 * (dx >= 0 ? 1 : -1);
      this.p1.x = clamp(this.p1.x - push, 44, VIEW.W - 44);
      this.p2.x = clamp(this.p2.x + push, 44, VIEW.W - 44);
    }
    this.timer -= sim / 1000;
    if (this.p2.hp <= 0 || this.p1.hp <= 0) {
      this.phase = 'ko'; this.koT = 1000;
      this.big = 'K.O.'; this.bigPop = 2.2;
      setSlow(0.3, 800); addShake(14); addFlash(0.5);
      const loser = this.p1.hp <= 0 ? this.p1 : this.p2;
      ring(loser.x, loser.y - 60, '#e8433f');
      sparks(loser.x, loser.y - 60, '#ff6a4a', 30, 5);
      AudioEngine.play('ko');
    } else if (this.timer <= 0) {
      this.big = 'TIME UP'; this.bigPop = 1.6;
      const w = this.p1.hp === this.p2.hp ? -1 : (this.p1.hp > this.p2.hp ? 0 : 1);
      this.endRound(w);
    }
    if (this.bigT > 0) this.bigT -= dt;
    return;
  }

  if (this.phase === 'ko') {
    this.p1.update(sim, this.p2, IDLE_INPUT, false);
    this.p2.update(sim, this.p1, IDLE_INPUT, false);
    this.koT -= dt;
    if (this.koT <= 0) this.endRound(this.p2.hp <= 0 ? 0 : 1);
    return;
  }

  if (this.phase === 'roundEnd') {
    this.p1.update(sim, this.p2, IDLE_INPUT, false);
    this.p2.update(sim, this.p1, IDLE_INPUT, false);
    this.bigT -= dt;
    if (this.bigT <= 0) {
      if (this.wins[0] >= MATCH.winsNeeded || this.wins[1] >= MATCH.winsNeeded) {
        this.phase = 'matchEnd';
        this.big = this.wins[0] > this.wins[1] ? 'PLAYER 1 WINS!' : (this.mode === '1p' ? 'CPU WINS!' : 'PLAYER 2 WINS!');
        const wf = this.wins[0] > this.wins[1] ? this.p1 : this.p2;
        sparks(wf.x, wf.y - 70, '#ffc94a', 44, 5.5);
        ring(wf.x, wf.y - 70, '#ffc94a');
        addFlash(0.25);
        AudioEngine.setIntensity(0); AudioEngine.play('win');
      } else { this.round++; this.startRound(); }
    }
  }
};

Game.prototype.draw = function (g, t) {
  g.clearRect(0, 0, VIEW.W, VIEW.H);
  if (this.phase === 'menu') { drawMenu(g, t, this); return; }
  if (this.phase === 'select') { drawSelect(g, t, this); return; }

  g.save();
  g.translate(FX.sx, FX.sy);
  drawArena(g, t);
  if (this.p1 && this.p2) {
    const order = this.p1.state === 'hurt' ? [this.p1, this.p2] : [this.p2, this.p1];
    order.forEach(f => f.draw(g));
  }
  fxDraw(g);
  g.restore();

  drawVignette(g);

  if (FX.flash > 0) {
    g.fillStyle = `rgba(255,240,220,${FX.flash})`;
    g.fillRect(0, 0, VIEW.W, VIEW.H);
  }

  drawHUD(g, this.p1, this.p2, this.timer, this.wins);

  if (this.phase === 'intro' || this.phase === 'ko' || this.phase === 'roundEnd' || (this.phase === 'fight' && this.bigT > 0))
    center(g, this.big, VIEW.H / 2 - 30, this.big === 'K.O.' ? 72 : 44, this.big === 'K.O.' ? '#e8433f' : '#ffc94a', this.bigPop);

  if (this.phase === 'pause') drawPause(g);
  if (this.phase === 'matchEnd') drawMatchEnd(g, this);
};