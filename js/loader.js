const sprites = {};

function loadAll(onProgress) {
  return new Promise((resolve, reject) => {
    const jobs = [];
    CHARACTERS.forEach(ch => { for (const st in ch.anims) jobs.push({ ch, st }); });
    let done = 0;
    jobs.forEach(({ ch, st }) => {
      const anim = { ...ch.anims[st] };
      const img = new Image();
      img.onload = () => {
        // Размер ячейки — из высоты листа и числа направлений.
        // Ширина может содержать пустые колонки-дополнения, поэтому frames берём из конфига.
        anim.fs = Math.max(1, Math.round(img.height / anim.dirs));
        const maxF = Math.floor(img.width / anim.fs);
        if (anim.frames > maxF) anim.frames = maxF;
        sprites[ch.id + '_' + st] = { img, anim };
        done++;
        onProgress && onProgress(done, jobs.length);
        if (done === jobs.length) resolve();
      };
      img.onerror = () => reject(new Error('Не найден файл: ' + ch.files[st]));
      img.src = ch.files[st];
    });
  });
}