const AudioEngine = (() => {
  let ac = null, master = null, sfx = null, mus = null, noiseBuf = null;
  let muted = false, intensity = 0, step = 0, nextT = 0, timer = null;

  function ensure() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ac = new AC();
      master = ac.createGain(); master.gain.value = muted ? 0 : 0.9;
      const comp = ac.createDynamicsCompressor();
      master.connect(comp); comp.connect(ac.destination);
      sfx = ac.createGain(); sfx.gain.value = 0.9; sfx.connect(master);
      mus = ac.createGain(); mus.gain.value = 0.30; mus.connect(master);
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      nextT = ac.currentTime + 0.1;
      timer = setInterval(schedule, 110);
    }
    if (ac.state === 'suspended') ac.resume();
    return true;
  }

  function noise(t, dur, type, freq, q, peak, dest) {
    const src = ac.createBufferSource(); src.buffer = noiseBuf;
    const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(dest || sfx);
    src.start(t); src.stop(t + dur + 0.05);
  }
  function tone(t, dur, type, f0, f1, peak, dest) {
    const o = ac.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || sfx);
    o.start(t); o.stop(t + dur + 0.05);
  }

  function play(name) {
    if (!ac || muted) return;
    const t = ac.currentTime;
    switch (name) {
      case 'swing':  noise(t, 0.16, 'bandpass', 1500, 1.2, 0.35); break;
      case 'hit':    tone(t, 0.16, 'sine', 180, 50, 0.7); noise(t, 0.10, 'lowpass', 900, 0.7, 0.5); break;
      case 'block':  tone(t, 0.09, 'square', 1250, 700, 0.22); noise(t, 0.07, 'highpass', 3200, 1, 0.25); break;
      case 'jump':   tone(t, 0.14, 'sine', 260, 520, 0.22); break;
      case 'land':   tone(t, 0.10, 'sine', 130, 60, 0.3); noise(t, 0.06, 'lowpass', 500, 0.7, 0.2); break;
      case 'hurt':   tone(t, 0.14, 'sawtooth', 300, 120, 0.18); break;
      case 'ko':     tone(t, 0.7, 'sine', 120, 30, 0.9); noise(t, 0.5, 'lowpass', 700, 0.6, 0.6); break;
      case 'bell':   tone(t, 0.6, 'triangle', 880, 870, 0.3); tone(t, 0.5, 'triangle', 1320, 1310, 0.15); break;
      case 'select': tone(t, 0.06, 'square', 620, 620, 0.15); break;
      case 'confirm':tone(t, 0.07, 'square', 520, 520, 0.18); tone(t + 0.08, 0.1, 'square', 780, 780, 0.18); break;
      case 'empower':tone(t, 0.35, 'sawtooth', 220, 880, 0.2); noise(t, 0.3, 'highpass', 2500, 1, 0.15); break;
      case 'win':    [523, 659, 784, 1046].forEach((f, i) => tone(t + i * 0.12, 0.3, 'triangle', f, f, 0.25)); break;
    }
  }

  const PENT = [0, 3, 5, 7, 10, 12];
  function schedule() {
    if (!ac) return;
    // после мьюта/сна вкладки не «догоняем» пропущенные такты очередью нот
    if (muted || ac.state !== 'running') { nextT = ac.currentTime + 0.1; return; }
    if (nextT < ac.currentTime - 0.25) nextT = ac.currentTime + 0.05;
    const spb = 0.24;
    while (nextT < ac.currentTime + 0.3) {
      const s = step % 16, t = nextT;
      if (intensity >= 1) {
        if (s === 0 || s === 8) tone(t, 0.22, 'sine', 90, 40, 0.5, mus);
        if (s === 6 || s === 14) noise(t, 0.08, 'bandpass', 400, 2, 0.2, mus);
        if (s % 4 === 2) noise(t, 0.04, 'highpass', 6000, 1, 0.06, mus);
        if (s === 4 || s === 12) {
          const n = PENT[(Math.random() * PENT.length) | 0];
          const f = 220 * Math.pow(2, n / 12);
          tone(t, 0.5, 'triangle', f, f * 0.995, 0.16, mus);
        }
      } else {
        if (s === 0) tone(t, 1.6, 'sine', 55, 55, 0.18, mus);
        if (s === 8 && Math.random() < 0.6) {
          const n = PENT[(Math.random() * PENT.length) | 0];
          tone(t, 0.9, 'triangle', 330 * Math.pow(2, n / 12), 328, 0.10, mus);
        }
      }
      step++; nextT += spb / 2;
    }
  }

  return {
    ensure, play,
    setIntensity(v) { intensity = v; },
    setMuted(m) {
      muted = m;
      if (ac) { master.gain.setTargetAtTime(m ? 0 : 0.9, ac.currentTime, 0.02); nextT = ac.currentTime + 0.1; }
    },
    isMuted: () => muted,
    duck(on) { if (ac) mus.gain.setTargetAtTime(on ? 0.10 : 0.30, ac.currentTime, 0.1); },
  };
})();