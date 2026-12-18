function runAI(f, opp, diff, dt) {
  const out = { left: false, right: false, jump: false, block: false, slash: false };
  f.aiT = (f.aiT || 0) - dt;
  f.aiCd = (f.aiCd || 0) - dt;
  const d = opp.x - f.x, ad = Math.abs(d);
  const reach = f.getAnim() && f.char.anims.slash.reach || 90;

  if (f.aiT <= 0) {
    f.aiT = diff.react * rand(0.7, 1.3);
    f.aiMove = 0; f.aiBlock = false;
    const oppAttacking = opp.state === 'slash';
    if (oppAttacking && ad < reach + 40 && Math.random() < diff.block) {
      f.aiBlock = true;
    } else if (ad > reach * 0.85) {
      f.aiMove = d > 0 ? 1 : -1;
      if (Math.random() < 0.06) out.jump = true;
    } else {
      if (f.aiCd <= 0 && Math.random() < diff.aggro) {
        out.slash = true; f.aiCd = diff.cd * rand(0.8, 1.4);
      } else if (Math.random() < 0.25) {
        f.aiMove = d > 0 ? -1 : 1;
      }
    }
  }
  if (f.aiBlock) out.block = true;
  else if (f.aiMove === 1) out.right = true;
  else if (f.aiMove === -1) out.left = true;
  return out;
}