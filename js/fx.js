const FX = {
  parts: [], floats: [],
  shake: 0, sx: 0, sy: 0,
  freeze: 0, slow: 1, slowT: 0, flash: 0,
};

function addShake(m) { FX.shake = Math.min(18, FX.shake + m); }
function addFreeze(ms) { FX.freeze = Math.max(FX.freeze, ms); }
function setSlow(f, ms) { FX.slow = f; FX.slowT = ms; }
function addFlash(a) { FX.flash = Math.max(FX.flash, a); }

function sparks(x, y, color, n, spd) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, TAU), v = rand(0.3, 1) * spd;
    FX.parts.push({ t: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1,
      life: rand(220, 460), age: 0, color, size: rand(1.5, 3.5) });
  }
}
function dust(x, y, n) {
  for (let i = 0; i < n; i++)
    FX.parts.push({ t: 'dust', x: x + rand(-10, 10), y: y + rand(-3, 2),
      vx: rand(-0.7, 0.7), vy: rand(-0.9, -0.2), life: rand(300, 600), age: 0,
      color: '#8a6a4a', size: rand(2, 4) });
}
function ring(x, y, color) {
  FX.parts.push({ t: 'ring', x, y, life: 420, age: 0, color, size: 6 });
}
function petal() {
  FX.parts.push({ t: 'petal', x: rand(-20, VIEW.W), y: -10, vx: rand(-0.5, -0.15),
    vy: rand(0.35, 0.8), life: 12000, age: 0, color: Math.random() < 0.5 ? '#ff9ecb' : '#ffc94a',
    size: rand(2, 3.5), rot: rand(0, TAU), vr: rand(-0.05, 0.05) });
}
function addFloat(x, y, text, color) {
  FX.floats.push({ x, y, text, color, age: 0, life: 800 });
}

function fxUpdate(dt) {
  if (FX.slowT > 0) { FX.slowT -= dt; if (FX.slowT <= 0) FX.slow = 1; }
  FX.shake = Math.max(0, FX.shake - dt * 0.02);
  FX.sx = rand(-1, 1) * FX.shake; FX.sy = rand(-1, 1) * FX.shake;
  FX.flash = Math.max(0, FX.flash - dt * 0.004);
  const d = dt * FX.slow;
  for (let i = FX.parts.length - 1; i >= 0; i--) {
    const p = FX.parts[i]; p.age += d;
    if (p.age >= p.life) { FX.parts.splice(i, 1); continue; }
    if (p.t === 'spark') { p.vy += 0.12 * d / 16; p.x += p.vx * d / 16; p.y += p.vy * d / 16; }
    else if (p.t === 'dust') { p.x += p.vx * d / 16; p.y += p.vy * d / 16; }
    else if (p.t === 'petal') { p.rot += p.vr * d / 16; p.x += (p.vx + Math.sin(p.age / 400) * 0.3) * d / 16; p.y += p.vy * d / 16;
      if (p.y > VIEW.GROUND + 30) p.age = p.life; }
  }
  if (FX.parts.length > 420) FX.parts.splice(0, FX.parts.length - 420);
  for (let i = FX.floats.length - 1; i >= 0; i--) {
    const f = FX.floats[i]; f.age += dt; f.y -= dt * 0.045;
    if (f.age >= f.life) FX.floats.splice(i, 1);
  }
}

function fxDraw(g) {
  for (const p of FX.parts) {
    const k = 1 - p.age / p.life;
    if (p.t === 'spark') {
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = k; g.fillStyle = p.color;
      g.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      g.globalCompositeOperation = 'source-over';
    } else if (p.t === 'dust') {
      g.globalAlpha = k * 0.5; g.fillStyle = p.color;
      g.beginPath(); g.arc(p.x, p.y, p.size * (1 + p.age / p.life), 0, TAU); g.fill();
    } else if (p.t === 'ring') {
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = k; g.strokeStyle = p.color; g.lineWidth = 3 * k + 1;
      g.beginPath(); g.arc(p.x, p.y, p.size + (1 - k) * 90, 0, TAU); g.stroke();
      g.globalCompositeOperation = 'source-over';
    } else {
      g.globalAlpha = 0.7 * Math.min(1, k * 3); g.fillStyle = p.color;
      g.save(); g.translate(p.x, p.y); g.rotate(p.rot);
      g.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); g.restore();
    }
    g.globalAlpha = 1;
  }
  g.textAlign = 'center'; g.font = 'bold 16px monospace';
  for (const f of FX.floats) {
    g.globalAlpha = 1 - f.age / f.life;
    g.fillStyle = f.color; g.fillText(f.text, f.x, f.y);
    g.globalAlpha = 1;
  }
}

function fxReset() {
  FX.parts.length = 0; FX.floats.length = 0;
  FX.shake = 0; FX.freeze = 0; FX.slow = 1; FX.slowT = 0; FX.flash = 0;
}