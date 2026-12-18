// Ассеты лежат плоско в assets/ (8 файлов, имена с префиксами персонажей).
const VIEW = { W: 960, H: 540, GROUND: 468 };
const MATCH = { hp: 100, timer: 60, winsNeeded: 2 };
const DIR = { UP: 0, LEFT: 1, DOWN: 2, RIGHT: 3 };

const CHARACTERS = [
  {
    id: 'inoue', name: 'INOUE', title: 'Алая катана', color: '#e8433f',
    stats: { power: 4, speed: 3, range: 4 },
    files: {
      idle: 'assets/Inoue_idle.png',
      walk: 'assets/Inoue_walk_128.png',
      hurt: 'assets/Inoue_hurt.png',
      slash: 'assets/Inoue_slash_128.png',
    },
    anims: {
      idle:  { frames: 2, dirs: 4, ms: 340, loop: true },
      walk:  { frames: 9, dirs: 4, ms: 85,  loop: true },
      hurt:  { frames: 6, dirs: 1, ms: 75,  loop: false, single: true },
      slash: { frames: 6, dirs: 4, ms: 70,  loop: false, hit: [2, 3], dmg: 12, reach: 96, kb: 6.5 },
    },
  },
  {
    id: 'witcha', name: 'WITCHA', title: 'Лунный клинок', color: '#7f6bff',
    stats: { power: 3, speed: 4, range: 3 },
    files: {
      idle: 'assets/Witcha_idle.png',
      walk: 'assets/Witcha_walk.png',
      hurt: 'assets/Witcha_hurt.png',
      slash: 'assets/Witcha_slash.png',
    },
    anims: {
      idle:  { frames: 2, dirs: 4, ms: 340, loop: true },
      walk:  { frames: 9, dirs: 4, ms: 80,  loop: true },
      hurt:  { frames: 6, dirs: 1, ms: 75,  loop: false, single: true },
      slash: { frames: 6, dirs: 4, ms: 70,  loop: false, hit: [2, 3], dmg: 11, reach: 88, kb: 6 },
    },
  },
];

const DIFF = {
  easy:   { label: 'ученик', react: 420, aggro: 0.28, block: 0.12, cd: 900 },
  normal: { label: 'воин',   react: 260, aggro: 0.48, block: 0.26, cd: 640 },
  hard:   { label: 'мастер', react: 140, aggro: 0.72, block: 0.46, cd: 420 },
};

const C1 = { l: 'KeyA', r: 'KeyD', j: 'KeyW', b: 'KeyS', s: 'KeyF' };
const C2 = { l: 'ArrowLeft', r: 'ArrowRight', j: 'ArrowUp', b: 'ArrowDown', s: 'KeyK' };