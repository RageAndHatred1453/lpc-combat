function Fighter(x, facing, charIndex, label) {
  this.spawnX = x; this.charIndex = charIndex; this.char = CHARACTERS[charIndex];
  this.name = label || this.char.name;
  this.reset(facing);
  this.stats = { hits: 0, maxCombo: 0, dmg: 0 };
}

Fighter.prototype.reset = function (facing) {
  this.x = this.spawnX; this.y = VIEW.GROUND;
  this.vx = 0; this.vy = 0; this.facing = facing;
  this.hp = MATCH.hp; this.ghost = MATCH.hp;
  this.state = 'idle'; this.frame = 0; this.animT = 0; this.hasHit = false;
  this.stun = 0; this.blocking = false; this.ko = 0; this.flashT = 0;
  this.meter = 0; this.empowered = false;
  this.combo = 0; this.comboT = 0;
  this.airborne = false; this.stepT = 0;
};

Fighter.prototype.data = function () { return sprites[this.char.id + '_' + this.state]; };
Fighter.prototype.getAnim = function () { const d = this.data(); return d ? d.anim : null; };

Fighter.prototype.setState = function (s) {
  this.state = s; this.frame = 0; this.animT = 0; this.hasHit = false;
};

Fighter.prototype.update = function (dt, opp, st, live) {
  const A = this.getAnim();
  if (!A) return;

  this.flashT = Math.max(0, this.flashT - dt);
  this.animT += dt;
  if (this.animT >= A.ms) {
    this.animT = 0;
    if (this.frame < A.frames - 1) this.frame++;
    else if (A.loop) this.frame = 0;
    else if (this.state === 'hurt' && this.hp <= 0) this.frame = A.frames - 1;
    else this.setState('idle');
  }

  this.comboT -= dt;
  if (this.comboT <= 0) this.combo = 0;
  this.ghost = Math.max(this.hp, this.ghost - dt * 0.03);

  const grounded = this.y >= VIEW.GROUND - 0.5;
  const busy = this.state === 'slash' || this.state === 'hurt';
  const canAct = live && this.stun <= 0 && !busy && this.hp > 0;

  if (canAct) {
    this.vx = 0;
    this.blocking = st.block && grounded;
    if (!this.blocking) {
      const spd = 3.2 + this.char.stats.speed * 0.18;
      if (st.left)  { this.vx = -spd; this.facing = -1; }
      if (st.right) { this.vx =  spd; this.facing =  1; }
    }
    if (st.jump && grounded) { this.vy = -12.5; this.airborne = true; AudioEngine.play('jump'); dust(this.x, VIEW.GROUND, 5); }

    if (st.slash && grounded) {
      this.empowered = this.meter >= 100;
      if (this.empowered) { this.meter = 0; AudioEngine.play('empower'); ring(this.x, this.y - 60, '#ffc94a'); }
      this.setState('slash');
      AudioEngine.play('swing');
    } else if (this.state === 'idle') {
      if (grounded) this.facing = opp.x > this.x ? 1 : -1;
      if (this.vx !== 0) this.setState('walk');
    } else if (this.state === 'walk' && this.vx === 0) {
      this.setState('idle');
    }
  } else if (this.stun > 0) this.stun -= dt;

  const wasAir = this.airborne;
  this.vy += 0.7 * dt / 16;
  this.x += this.vx * dt / 16;
  this.y += this.vy * dt / 16;
  this.vx *= (this.state === 'hurt') ? 0.92 : 0.8;
  if (this.y >= VIEW.GROUND) {
    this.y = VIEW.GROUND; this.vy = 0;
    if (wasAir) { this.airborne = false; AudioEngine.play('land'); dust(this.x, VIEW.GROUND, 6); }
  }
  this.x = clamp(this.x, 44, VIEW.W - 44);

  if (this.state === 'walk' && grounded) {
    this.stepT += dt;
    if (this.stepT > 220) { this.stepT = 0; dust(this.x - this.facing * 8, VIEW.GROUND, 2); }
  }

  if (this.state === 'slash' && !this.hasHit && A.hit && A.hit.includes(this.frame)) {
    const reach = A.reach * (this.empowered ? 1.15 : 1);
    const hb = { x: this.facing > 0 ? this.x : this.x - reach, y: this.y - 96, w: reach, h: 86 };
    const ob = { x: opp.x - 26, y: opp.y - 96, w: 52, h: 96 };
    if (hb.x < ob.x + ob.w && hb.x + hb.w > ob.x && hb.y < ob.y + ob.h && hb.y + hb.h > ob.y) {
      this.hasHit = true;
      const dmg = Math.round(A.dmg * (this.empowered ? 1.6 : 1));
      opp.takeDamage(dmg, this.facing * A.kb * (this.empowered ? 1.4 : 1), this);
    }
  }

  if (this.hp <= 0 && this.state !== 'hurt') this.ko = Math.min(1, this.ko + dt / 400);
};

Fighter.prototype.takeDamage = function (dmg, kb, attacker) {
  const grounded = this.y >= VIEW.GROUND - 0.5;
  if (this.blocking && grounded) {
    const chip = Math.max(1, Math.ceil(dmg * 0.2));
    this.hp = Math.max(0, this.hp - chip);
    this.vx = kb * 0.3; this.stun = 160; this.flashT = 70;
    this.meter = Math.min(100, this.meter + 6);
    AudioEngine.play('block');
    sparks(this.x + this.facing * -18, this.y - 60, '#7fd4ff', 10, 3);
    addFloat(this.x, this.y - 110, 'БЛОК', '#7fd4ff');
    addShake(2); addFreeze(40);
    return true;
  }
  this.hp = Math.max(0, this.hp - dmg);
  this.setState('hurt'); this.blocking = false;
  this.vx = kb; this.stun = 380; this.flashT = 140;
  this.meter = Math.min(100, this.meter + 10);
  attacker.meter = Math.min(100, attacker.meter + 16);
  attacker.combo++; attacker.comboT = 900;
  attacker.stats.hits++; attacker.stats.dmg += dmg;
  attacker.stats.maxCombo = Math.max(attacker.stats.maxCombo, attacker.combo);
  AudioEngine.play('hit'); AudioEngine.play('hurt');
  sparks(this.x, this.y - 62, attacker.empowered ? '#ffc94a' : '#ff6a4a', attacker.empowered ? 26 : 16, 4.5);
  addFloat(this.x, this.y - 112, '-' + dmg, attacker.empowered ? '#ffc94a' : '#ff8a7a');
  addShake(attacker.empowered ? 10 : 6);
  addFreeze(attacker.empowered ? 110 : 70);
  addFlash(attacker.empowered ? 0.35 : 0.18);
  return false;
};

Fighter.prototype.draw = function (g) {
  const d = this.data();
  if (!d) return;
  const A = d.anim, img = d.img;
  const row = A.single ? 0 : (this.facing > 0 ? DIR.RIGHT : DIR.LEFT);
  const r = clamp(row, 0, A.dirs - 1);
  const sx = clamp(this.frame, 0, A.frames - 1) * A.fs;
  const sy = r * A.fs;
  const anchor = 60 + (A.fs - 64) / 2;

  const h = VIEW.GROUND - this.y;
  const sh = clamp(1 - h / 260, 0.35, 1);
  g.globalAlpha = 0.35 * sh; g.fillStyle = '#000';
  g.beginPath(); g.ellipse(this.x, VIEW.GROUND + 8, 26 * sh, 6 * sh, 0, 0, TAU); g.fill();
  g.globalAlpha = 1;

  if (this.meter >= 100) {
    g.globalCompositeOperation = 'lighter';
    const pul = 0.5 + 0.5 * Math.sin(performance.now() / 120);
    g.globalAlpha = 0.25 + 0.2 * pul; g.fillStyle = '#ffc94a';
    g.beginPath(); g.ellipse(this.x, VIEW.GROUND + 6, 34, 8, 0, 0, TAU); g.fill();
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }

  g.save();
  g.translate(this.x, this.y);
  if (this.ko > 0) g.rotate(this.facing * this.ko * Math.PI / 2);
  if (A.single && this.facing < 0) g.scale(-1, 1);
  if (this.flashT > 0 && 'filter' in g) g.filter = 'brightness(2.3) saturate(0.35)';
  g.drawImage(img, sx, sy, A.fs, A.fs, -A.fs / 2, -anchor, A.fs, A.fs);
  g.restore();

  if (this.state === 'slash' && this.frame >= 1 && this.frame <= 4) {
    const p = this.frame / (A.frames - 1);
    g.save();
    g.translate(this.x, this.y - 62);
    g.scale(this.facing, 1);
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.75 * (1 - p * 0.6);
    g.strokeStyle = this.empowered ? '#ffc94a' : '#dfe6ff';
    g.lineWidth = 7 * (1 - p) + 2;
    g.beginPath();
    g.arc(6, 0, A.reach * 0.82, -1.25 + p * 1.5, -0.35 + p * 1.7);
    g.stroke();
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.restore();
  }

  if (this.blocking) {
    g.save();
    g.translate(this.x + this.facing * 20, this.y - 56);
    g.strokeStyle = 'rgba(127,212,255,.9)'; g.lineWidth = 3;
    g.beginPath(); g.arc(0, 0, 34, -1.1, 1.1); g.stroke();
    g.globalAlpha = 0.15; g.fillStyle = '#7fd4ff';
    g.beginPath(); g.arc(0, 0, 34, -1.1, 1.1); g.lineTo(0, 0); g.fill();
    g.globalAlpha = 1; g.restore();
  }
};