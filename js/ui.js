let BG = null;
function buildBG() {
  const sky = makeLayer(VIEW.W, VIEW.H, g => {
    const gr = g.createLinearGradient(0, 0, 0, VIEW.H);
    gr.addColorStop(0, '#1b1030'); gr.addColorStop(0.55, '#2b1745'); gr.addColorStop(1, '#0d0716');
    g.fillStyle = gr; g.fillRect(0, 0, VIEW.W, VIEW.H);
    for (let i = 0; i < 90; i++) {
      g.globalAlpha = rand(0.2, 0.9); g.fillStyle = '#cfd6ff';
      g.fillRect(rand(0, VIEW.W), rand(0, 260), 1.5, 1.5);
    }
    g.globalAlpha = 1;
    const mg = g.createRadialGradient(760, 108, 10, 760, 108, 130);
    mg.addColorStop(0, 'rgba(244,240,255,.9)'); mg.addColorStop(0.25, 'rgba(207,214,255,.25)'); mg.addColorStop(1, 'rgba(207,214,255,0)');
    g.fillStyle = mg; g.beginPath(); g.arc(760, 108, 130, 0, TAU); g.fill();
    g.fillStyle = '#f4f0ff'; g.beginPath(); g.arc(760, 108, 44, 0, TAU); g.fill();
    g.fillStyle = 'rgba(180,180,210,.35)';
    g.beginPath(); g.arc(748, 98, 9, 0, TAU); g.arc(772, 120, 6, 0, TAU); g.fill();
  });
  const far = makeLayer(VIEW.W + 120, VIEW.H, g => {
    g.fillStyle = '#241638';
    g.beginPath(); g.moveTo(0, 340);
    for (let x = 0; x <= VIEW.W + 120; x += 60) g.lineTo(x, 340 - Math.abs(Math.sin(x * 0.013)) * 90 - rand(0, 20));
    g.lineTo(VIEW.W + 120, VIEW.H); g.lineTo(0, VIEW.H); g.fill();
  });
  const mid = makeLayer(VIEW.W + 160, VIEW.H, g => {
    g.fillStyle = '#1a0f2a';
    g.beginPath(); g.moveTo(0, 400);
    for (let x = 0; x <= VIEW.W + 160; x += 40) g.lineTo(x, 400 - Math.abs(Math.sin(x * 0.02 + 2)) * 60);
    g.lineTo(VIEW.W + 160, VIEW.H); g.lineTo(0, VIEW.H); g.fill();
    g.fillStyle = '#150c22';
    const tx = 180;
    g.fillRect(tx, 300, 10, 120); g.fillRect(tx + 90, 300, 10, 120);
    g.fillRect(tx - 14, 292, 128, 10); g.fillRect(tx - 6, 312, 112, 7);
    const px = 620;
    for (let i = 0; i < 3; i++) {
      const w = 120 - i * 30, y = 380 - i * 42;
      g.beginPath(); g.moveTo(px - w / 2 - 12, y); g.lineTo(px + w / 2 + 12, y);
      g.lineTo(px + w / 2 - 8, y - 16); g.lineTo(px - w / 2 + 8, y - 16); g.fill();
      g.fillRect(px - w / 2 + 10, y - 40, w - 20, 26);
    }
  });
  const floor = makeLayer(VIEW.W, VIEW.H - VIEW.GROUND + 4, g => {
    const gr = g.createLinearGradient(0, 0, 0, g.canvas.height);
    gr.addColorStop(0, '#4a2f1b'); gr.addColorStop(0.15, '#3a2417'); gr.addColorStop(1, '#20120a');
    g.fillStyle = gr; g.fillRect(0, 0, VIEW.W, g.canvas.height);
    g.strokeStyle = 'rgba(0,0,0,.35)';
    for (let x = 0; x < VIEW.W; x += 64) { g.beginPath(); g.moveTo(x, 6); g.lineTo(x - 14, g.canvas.height); g.stroke(); }
    g.fillStyle = '#ffc94a'; g.globalAlpha = 0.5; g.fillRect(0, 0, VIEW.W, 2); g.globalAlpha = 1;
  });
  const vig = makeLayer(VIEW.W, VIEW.H, g => {
    const v = g.createRadialGradient(VIEW.W / 2, VIEW.H * 0.45, VIEW.H * 0.35, VIEW.W / 2, VIEW.H * 0.5, VIEW.W * 0.72);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(5,2,10,.5)');
    g.fillStyle = v; g.fillRect(0, 0, VIEW.W, VIEW.H);
  });
  BG = { sky, far, mid, floor, vig };
}

function drawArena(g, t) {
  if (!BG) buildBG();
  g.drawImage(BG.sky, 0, 0);
  g.drawImage(BG.far, -30 + Math.sin(t / 9000) * 6, 0);
  g.drawImage(BG.mid, -50 + Math.sin(t / 7000) * 10, 0);
  g.globalCompositeOperation = 'lighter';
  for (const [lx, ly] of [[210, 330], [700, 320]]) {
    const fl = 0.6 + 0.4 * Math.sin(t / 160 + lx);
    const lg = g.createRadialGradient(lx, ly, 2, lx, ly, 46);
    lg.addColorStop(0, `rgba(255,170,60,${0.5 * fl})`); lg.addColorStop(1, 'rgba(255,170,60,0)');
    g.fillStyle = lg; g.beginPath(); g.arc(lx, ly, 46, 0, TAU); g.fill();
    g.fillStyle = '#ffb43c'; g.fillRect(lx - 4, ly - 6, 8, 12);
  }
  g.globalCompositeOperation = 'source-over';
  g.drawImage(BG.floor, 0, VIEW.GROUND);
  const fog = g.createLinearGradient(0, VIEW.GROUND - 70, 0, VIEW.GROUND);
  fog.addColorStop(0, 'rgba(127,107,255,0)'); fog.addColorStop(1, 'rgba(127,107,255,.10)');
  g.fillStyle = fog; g.fillRect(0, VIEW.GROUND - 70, VIEW.W, 70);
}

function drawVignette(g) { if (BG) g.drawImage(BG.vig, 0, 0); }

function drawHUD(g, p1, p2, timer, wins) {
  for (const [i, f] of [p1, p2].entries()) {
    const x = i === 0 ? 30 : VIEW.W - 30 - 380;
    g.fillStyle = 'rgba(10,6,18,.75)'; rr(g, x - 3, 17, 386, 26, 5); g.fill();
    g.fillStyle = '#241634'; g.fillRect(x, 20, 380, 20);
    const gw = 380 * f.ghost / MATCH.hp, hw = 380 * f.hp / MATCH.hp;
    g.fillStyle = '#ffe9a8';
    g.fillRect(i === 0 ? x : x + 380 - gw, 20, gw, 20);
    const hg = g.createLinearGradient(0, 20, 0, 40);
    hg.addColorStop(0, f.hp > 30 ? '#ff6a5a' : '#ffc94a'); hg.addColorStop(1, f.hp > 30 ? '#c22a26' : '#d98a1f');
    g.fillStyle = hg;
    g.fillRect(i === 0 ? x : x + 380 - hw, 20, hw, 20);
    g.strokeStyle = '#cfd6ff'; g.lineWidth = 1.5; g.strokeRect(x, 20, 380, 20);
    g.fillStyle = '#241634'; g.fillRect(x, 44, 380, 5);
    g.fillStyle = f.meter >= 100 ? '#ffc94a' : '#7f6bff';
    g.fillRect(i === 0 ? x : x + 380 - 380 * f.meter / 100, 44, 380 * f.meter / 100, 5);
    g.fillStyle = '#f2ecff'; g.font = 'bold 13px monospace';
    g.textAlign = i === 0 ? 'left' : 'right';
    const nameW = g.measureText(f.name).width;
    g.fillText(f.name, i === 0 ? x : x + 380, 64);
    g.fillStyle = '#9d8fc0'; g.font = '10px monospace';
    g.fillText(f.char.title, i === 0 ? x + nameW + 10 : x + 380 - nameW - 10, 64);
    for (let r = 0; r < MATCH.winsNeeded; r++) {
      g.beginPath();
      g.arc(i === 0 ? x + 8 + r * 16 : x + 372 - r * 16, 76, 5, 0, TAU);
      g.fillStyle = r < wins[i] ? '#ffc94a' : 'rgba(255,255,255,.15)'; g.fill();
    }
    if (f.combo >= 2) {
      g.fillStyle = '#ffc94a'; g.font = 'bold 18px monospace';
      g.textAlign = i === 0 ? 'left' : 'right';
      g.fillText(f.combo + ' COMBO', i === 0 ? x : x + 380, 98);
    }
    if (f.meter >= 100) {
      g.fillStyle = '#ffc94a'; g.font = 'bold 10px monospace';
      g.textAlign = i === 0 ? 'left' : 'right';
      g.fillText('КИ ГОТОВО — УДАР УСИЛЕН', i === 0 ? x + 60 : x + 320, 76);
    }
  }
  const low = timer <= 10;
  g.save();
  g.translate(VIEW.W / 2, 32);
  if (low) g.scale(1 + 0.06 * Math.sin(performance.now() / 90), 1 + 0.06 * Math.sin(performance.now() / 90));
  g.fillStyle = 'rgba(10,6,18,.8)';
  g.beginPath(); g.moveTo(-34, -16); g.lineTo(34, -16); g.lineTo(26, 16); g.lineTo(-26, 16); g.closePath(); g.fill();
  g.strokeStyle = low ? '#e8433f' : '#ffc94a'; g.lineWidth = 1.5; g.stroke();
  g.fillStyle = low ? '#ff6a5a' : '#f2ecff'; g.font = 'bold 24px monospace'; g.textAlign = 'center';
  g.fillText(Math.ceil(Math.max(0, timer)), 0, 9);
  g.restore();
}

function center(g, text, y, size, col, pop) {
  g.save();
  g.translate(VIEW.W / 2, y);
  if (pop) g.scale(pop, pop);
  g.font = `bold ${size}px monospace`; g.textAlign = 'center';
  g.lineWidth = size / 8; g.strokeStyle = 'rgba(10,6,18,.85)';
  g.strokeText(text, 0, 0);
  g.fillStyle = col || '#ffc94a'; g.fillText(text, 0, 0);
  g.restore();
}

function drawIdlePreview(g, ch, x, y, scale, facing, t) {
  const d = sprites[ch.id + '_idle'];
  if (!d) return;
  const A = d.anim;
  const fr = Math.floor(t / A.ms) % A.frames;
  const row = clamp(facing > 0 ? DIR.RIGHT : DIR.LEFT, 0, A.dirs - 1);
  g.save();
  g.translate(x, y); g.scale(facing * scale, scale);
  g.drawImage(d.img, fr * A.fs, row * A.fs, A.fs, A.fs, -A.fs / 2, -(60 + (A.fs - 64) / 2), A.fs, A.fs);
  g.restore();
}

function statBar(g, x, y, label, v, color) {
  g.fillStyle = '#9d8fc0'; g.font = '10px monospace'; g.textAlign = 'left';
  g.fillText(label, x, y + 8);
  for (let i = 0; i < 5; i++) {
    g.fillStyle = i < v ? color : 'rgba(255,255,255,.12)';
    g.fillRect(x + 52 + i * 14, y, 10, 8);
  }
}

function drawMenu(g, t, game) {
  drawArena(g, t);
  drawIdlePreview(g, CHARACTERS[0], 150, VIEW.GROUND, 2, 1, t);
  drawIdlePreview(g, CHARACTERS[1], 810, VIEW.GROUND, 2, -1, t);
  g.save();
  g.translate(VIEW.W / 2, 150);
  g.rotate(-0.06);
  g.fillStyle = 'rgba(232,67,63,.85)';
  g.fillRect(-260, -34, 520, 64);
  g.restore();
  center(g, 'LPC KOMBAT', 168, 56, '#fff2c9');
  center(g, 'дуэль под луной · best of 3', 205, 16, '#cfd6ff');

  const cards = [[250, '1', 'ПРОТИВ КОМПЬЮТЕРА', 'один игрок против ИИ'], [560, '2', 'ДВА ИГРОКА', 'одна клавиатура на двоих']];
  cards.forEach(([x, key, title, sub], i) => {
    const hov = game.menuHover === i;
    g.fillStyle = hov ? 'rgba(127,107,255,.22)' : 'rgba(20,11,34,.82)';
    rr(g, x, 250, 250, 92, 10); g.fill();
    g.strokeStyle = hov ? '#ffc94a' : '#3a2a55'; g.lineWidth = hov ? 2 : 1; g.stroke();
    g.fillStyle = '#ffc94a'; g.font = 'bold 26px monospace'; g.textAlign = 'left';
    g.fillText(key, x + 18, 285);
    g.fillStyle = '#f2ecff'; g.font = 'bold 15px monospace';
    g.fillText(title, x + 48, 282);
    g.fillStyle = '#9d8fc0'; g.font = '11px monospace';
    g.fillText(sub, x + 48, 304);
    g.fillStyle = '#7f6bff'; g.font = '10px monospace';
    g.fillText('нажми ' + key + ' или кликни', x + 48, 326);
  });

  const d = DIFF[game.diff];
  center(g, '‹  сложность: ' + d.label.toUpperCase() + '  ›', 380, 16, '#39d98a');
  center(g, 'A/D или ←/→ — сменить сложность', 402, 11, '#9d8fc0');
  center(g, 'P1: A D W S F   ·   P2: ← → ↑ ↓ K   ·   P пауза · M звук', 440, 12, '#cfd6ff');
  center(g, 'удар копит ки — полный ки усиливает следующий удар', 462, 11, '#9d8fc0');
  drawVignette(g);
}

function drawSelect(g, t, game) {
  drawArena(g, t);
  center(g, 'ВЫБОР БОЙЦА', 70, 36);
  const who = game.pick === 0 ? 'ИГРОК 1' : (game.mode === '1p' ? 'КОМПЬЮТЕР' : 'ИГРОК 2');
  const col = game.pick === 0 ? '#e8433f' : '#7f6bff';
  center(g, who + ': выбери персонажа', 104, 18, col);

  CHARACTERS.forEach((ch, i) => {
    const x = 250 + i * 300;
    const sel = game.sel[game.pick] === i;
    g.fillStyle = 'rgba(20,11,34,.85)';
    rr(g, x, 140, 220, 260, 12); g.fill();
    g.strokeStyle = sel ? col : '#3a2a55'; g.lineWidth = sel ? 3 : 1; g.stroke();
    if (sel) {
      g.globalAlpha = 0.12; g.fillStyle = col; rr(g, x, 140, 220, 260, 12); g.fill(); g.globalAlpha = 1;
    }
    drawIdlePreview(g, ch, x + 110, 300, 2.2, i === 0 ? 1 : -1, t);
    g.fillStyle = ch.color; g.font = 'bold 20px monospace'; g.textAlign = 'center';
    g.fillText(ch.name, x + 110, 336);
    g.fillStyle = '#9d8fc0'; g.font = '11px monospace';
    g.fillText(ch.title, x + 110, 354);
    statBar(g, x + 30, 366, 'СИЛА', ch.stats.power, '#e8433f');
    statBar(g, x + 30, 380, 'ТЕМП', ch.stats.speed, '#39d98a');
    statBar(g, x + 30, 394, 'ДИСТ', ch.stats.range, '#7f6bff');
    [0, 1].forEach(side => {
      if (game.locked[side] !== i) return;
      const label = side === 0 ? 'P1' : (game.mode === '1p' ? 'CPU' : 'P2');
      const c = side === 0 ? '#e8433f' : '#7f6bff';
      g.save();
      g.translate(x + 110 + (game.locked[0] === i && game.locked[1] === i ? (side === 0 ? -40 : 40) : 0), 200);
      g.rotate(-0.2);
      g.strokeStyle = c; g.lineWidth = 3;
      g.strokeRect(-40, -18, 80, 36);
      g.fillStyle = c; g.font = 'bold 16px monospace'; g.textAlign = 'center';
      g.fillText(label, 0, 6);
      g.restore();
    });
  });
  center(g, 'A/D или ←/→ — выбор · F / K / Enter — подтвердить · Esc — назад', 452, 13, '#cfd6ff');
  drawVignette(g);
}

function drawPause(g) {
  g.fillStyle = 'rgba(8,4,14,.72)'; g.fillRect(0, 0, VIEW.W, VIEW.H);
  center(g, 'ПАУЗА', 220, 44);
  center(g, 'P — продолжить · R — заново · Enter — в меню', 268, 15, '#cfd6ff');
}

function drawMatchEnd(g, game) {
  g.fillStyle = 'rgba(8,4,14,.78)'; g.fillRect(0, 0, VIEW.W, VIEW.H);
  const w = game.wins[0] > game.wins[1] ? 0 : 1;
  const wf = w === 0 ? game.p1 : game.p2;
  center(g, game.big, 150, 40, '#ffc94a');
  center(g, wf.name + ' побеждает в матче', 190, 18, wf.char.color);
  const rows = [['попаданий', f => f.stats.hits], ['макс. комбо', f => f.stats.maxCombo], ['урон', f => f.stats.dmg]];
  g.font = '13px monospace';
  g.fillStyle = '#f2ecff'; g.textAlign = 'center';
  g.fillText(game.p1.name, VIEW.W / 2 - 90, 224);
  g.fillText(game.p2.name, VIEW.W / 2 + 90, 224);
  rows.forEach(([label, fn], i) => {
    const y = 250 + i * 26;
    g.fillStyle = '#9d8fc0'; g.textAlign = 'center'; g.fillText(label, VIEW.W / 2, y);
    g.fillStyle = '#e8433f'; g.textAlign = 'right'; g.fillText(String(fn(game.p1)), VIEW.W / 2 - 90, y);
    g.fillStyle = '#7f6bff'; g.textAlign = 'left'; g.fillText(String(fn(game.p2)), VIEW.W / 2 + 90, y);
  });
  center(g, 'R — реванш · Enter — меню', 380, 16, '#39d98a');
}