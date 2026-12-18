// Victory and defeat screens. Both use the same panel layout and heading size, so the loss
// screen has equal weight to the win. Shot 4 composes both real panels side by side.
import { COLORS, FONTS, VIEW } from './constants.js';
import { drawPortrait } from './render-portrait.js';
import { drawSuitGlyph, roundRect } from './render-cards.js';
import { easeOutBack, flourishProgress } from './anim.js';
import { RIVALS } from './rivals.js';

const CONFETTI = [
  [0.12, 0.18, 0.4, '#ffd24a', 12], [0.24, 0.1, -0.5, '#16b9e8', 10], [0.36, 0.22, 0.9, '#e44bd0', 11],
  [0.48, 0.08, -0.2, '#7ed957', 9], [0.62, 0.16, 0.6, '#ff5364', 12], [0.74, 0.24, -0.8, '#9b6dff', 10],
  [0.86, 0.12, 0.3, '#ffd24a', 11], [0.18, 0.36, 1.1, '#9b6dff', 9], [0.42, 0.34, -0.4, '#7ed957', 10],
  [0.68, 0.38, 0.7, '#16b9e8', 11], [0.9, 0.34, -0.6, '#e44bd0', 10], [0.08, 0.52, 0.2, '#ff5364', 9],
  [0.32, 0.5, -1.0, '#ffd24a', 10], [0.56, 0.54, 0.5, '#16b9e8', 9], [0.8, 0.5, -0.3, '#7ed957', 11],
  [0.94, 0.58, 0.8, '#ffd24a', 9], [0.26, 0.66, 0.1, '#e44bd0', 9], [0.7, 0.68, -0.7, '#9b6dff', 10],
];

function drawConfetti(ctx, x, y, w, h, p, victory) {
  ctx.save();
  for (let i = 0; i < CONFETTI.length; i += 1) {
    const [fx, fy, rot, color, size] = CONFETTI[i];
    const px = x + fx * w;
    const py = y + fy * h + (1 - p) * -40 + Math.sin(i * 1.7) * 6;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(rot + (1 - p) * 1.4);
    ctx.globalAlpha = victory ? 0.72 : 0.28;
    ctx.fillStyle = victory ? color : i % 2 === 0 ? '#ff5364' : '#9b6dff';
    if (victory) {
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.42, size, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.55);
      ctx.lineTo(size * 0.42, size * 0.45);
      ctx.lineTo(-size * 0.42, size * 0.45);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawGradeStamp(ctx, cx, cy, r, grade, color, p) {
  const scale = 0.55 + 0.45 * easeOutBack(p);
  const rot = (1 - p) * -0.35;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.shadowColor = color;
  ctx.shadowBlur = 22;
  ctx.fillStyle = '#0b1024';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, r - 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.font = `900 ${Math.round(r * 1.35)}px ${FONTS.display}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(grade, 0, 4);
  ctx.restore();
}

function drawButton(ctx, x, y, w, h, label, colorA, colorB) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 12;
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, colorA);
  grad.addColorStop(1, colorB);
  ctx.fillStyle = grad;
  roundRect(ctx, x, y, w, h, 13);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#fff6cf';
  ctx.lineWidth = 2;
  roundRect(ctx, x + 1, y + 1, w - 2, h - 2, 12);
  ctx.stroke();
  ctx.fillStyle = '#1b1207';
  ctx.font = `900 23px ${FONTS.ui}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
}

export function drawResultPanel(ctx, state, x, y, w, h, opts = {}) {
  const result = state.result;
  const win = result.outcome === 'win';
  const rival = state.rivalDef;
  const p = opts.now === null || opts.now === undefined ? 1 : flourishProgress(opts.anim, opts.now);
  const colW = Math.min(560, w - 48);
  const x0 = x + (w - colW) / 2;
  const y0 = y;

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  // Panel background
  const bg = ctx.createLinearGradient(x, y, x + w, y + h);
  if (win) {
    bg.addColorStop(0, '#1d1838');
    bg.addColorStop(0.55, '#121a36');
    bg.addColorStop(1, '#0a0d1e');
  } else {
    bg.addColorStop(0, '#2b1020');
    bg.addColorStop(0.55, '#17132c');
    bg.addColorStop(1, '#0a0a18');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);
  const glow = ctx.createRadialGradient(x + w / 2, y + 180, 20, x + w / 2, y + 180, w * 0.8);
  glow.addColorStop(0, win ? 'rgba(255,210,74,0.2)' : 'rgba(255,83,100,0.18)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x, y, w, h);
  drawConfetti(ctx, x, y, w, h, p, win);

  // Portrait + heading
  drawPortrait(ctx, rival, x0, y0 + 26, 86, { border: win ? COLORS.gold : '#ff8a94' });
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `900 56px ${FONTS.display}`;
  ctx.fillStyle = win ? '#fff3d6' : '#ffd7da';
  ctx.shadowColor = win ? 'rgba(255,210,74,0.5)' : 'rgba(255,83,100,0.5)';
  ctx.shadowBlur = 16;
  ctx.fillText(win ? 'VICTORY' : 'DEFEAT', x0 + 102, y0 + 72);
  ctx.shadowBlur = 0;
  ctx.font = `700 21px ${FONTS.ui}`;
  ctx.fillStyle = win ? '#ffd98a' : '#ffb3ba';
  const sub = win ? `${rival.name} yields · Grade ${result.grade}` : `${rival.name} wins · Grade ${result.grade}`;
  ctx.fillText(sub, x0 + 104, y0 + 102);

  // Grade stamp
  drawGradeStamp(ctx, x0 + 66, y0 + 196, 56, result.grade, win ? COLORS.gold : '#ff7b88', p);

  // Score block
  const shownPlayer = Math.round(result.points.player * p);
  const shownRival = Math.round(result.points.rival * p);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `900 38px ${FONTS.ui}`;
  ctx.fillStyle = COLORS.cream;
  ctx.fillText(`SCORE ${shownPlayer}:${shownRival}`, x0 + 144, y0 + 176);
  ctx.font = `700 20px ${FONTS.ui}`;
  ctx.fillStyle = 'rgba(255,243,214,0.82)';
  ctx.fillText(`ROUNDS ${result.rounds} · HP ${result.hpLeft}/${result.hpMax}`, x0 + 146, y0 + 206);

  if (win) {
    ctx.font = `900 23px ${FONTS.ui}`;
    ctx.fillStyle = '#7ed957';
    ctx.fillText(`REWARD +${result.feathers} FEATHERS`, x0 + 146, y0 + 240);
    ctx.font = `700 20px ${FONTS.ui}`;
    ctx.fillStyle = COLORS.cream;
    ctx.fillText('DRAFT 1 OF 3 · RELIC SHOP', x0 + 146, y0 + 268);
  } else {
    ctx.font = `900 23px ${FONTS.ui}`;
    ctx.fillStyle = '#ff9aa4';
    ctx.fillText('THE PURSE IS LOST', x0 + 146, y0 + 240);
    ctx.font = `700 20px ${FONTS.ui}`;
    ctx.fillStyle = COLORS.cream;
    ctx.fillText('DECK + RELICS KEPT', x0 + 146, y0 + 268);
  }

  // Divider
  ctx.fillStyle = win ? 'rgba(255,210,74,0.55)' : 'rgba(255,123,136,0.55)';
  ctx.fillRect(x0, y0 + 294, colW, 2);

  if (win) {
    ctx.font = `900 22px ${FONTS.ui}`;
    ctx.fillStyle = COLORS.gold;
    ctx.fillText('RIVAL DEFEATED', x0, y0 + 330);
    ctx.font = `800 24px ${FONTS.ui}`;
    ctx.fillStyle = COLORS.cream;
    ctx.fillText(`${rival.name} — ${rival.title}`, x0, y0 + 362);
    ctx.font = `700 20px ${FONTS.ui}`;
    ctx.fillStyle = 'rgba(255,243,214,0.82)';
    const sealed = result.contracts?.length ?? 0;
    const nextName = RIVALS[state.rivalIndex + 1]?.short ?? 'CAMPAIGN COMPLETE';
    ctx.fillText(`${sealed} CONTRACT SEAL${sealed === 1 ? '' : 'S'} · NEXT: ${nextName}`, x0, y0 + 394);
    // Reward card stack
    ctx.save();
    ctx.translate(x0 + 14, y0 + 432);
    for (let i = 0; i < 3; i += 1) {
      ctx.save();
      ctx.rotate((i - 1) * 0.08);
      ctx.fillStyle = '#141c3c';
      roundRect(ctx, i * 10, 0, 62, 86, 8);
      ctx.fill();
      ctx.strokeStyle = COLORS.gold;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    ctx.font = `800 20px ${FONTS.ui}`;
    ctx.fillStyle = COLORS.cream;
    ctx.fillText('REWARD DRAFT + RELIC SHOP', x0 + 112, y0 + 468);
    ctx.fillStyle = '#7ed957';
    ctx.fillText('BOT 12/12', x0 + 112, y0 + 496);
  } else {
    ctx.font = `900 22px ${FONTS.ui}`;
    ctx.fillStyle = '#ff9aa4';
    ctx.fillText('KEY CARDS THAT BEAT YOU', x0, y0 + 330);
    const key1 = result.keyCards?.[0] ?? 'NEXT: halve blow';
    const key2 = result.keyCards?.[1] ?? 'THEN: heavy hit';
    ctx.font = `800 21px ${FONTS.ui}`;
    ctx.fillStyle = COLORS.cream;
    ctx.fillText(key1, x0, y0 + 364);
    ctx.fillText(key2, x0, y0 + 394);
    ctx.font = `700 19px ${FONTS.ui}`;
    ctx.fillStyle = 'rgba(255,243,214,0.78)';
    ctx.fillText(result.keyCards?.[2] ?? '', x0, y0 + 422);
    ctx.font = `900 22px ${FONTS.ui}`;
    ctx.fillStyle = COLORS.gold;
    ctx.fillText('YOU KEEP', x0, y0 + 466);
    ctx.font = `700 20px ${FONTS.ui}`;
    ctx.fillStyle = COLORS.cream;
    ctx.fillText((result.keep ?? []).join(' · '), x0, y0 + 496);
  }

  // Button
  const bx = x0;
  const by = y0 + 548;
  const bw = colW;
  const bh = 48;
  drawButton(ctx, bx, by, bw, bh, win ? 'CLAIM REWARD' : 'RETRY DUEL', win ? '#ffe680' : '#ffb3ba', win ? '#dfa128' : '#e05666');
  ctx.restore();
}

export function drawResultScreen(ctx, state, opts = {}) {
  drawResultPanel(ctx, state, 0, 0, VIEW.width, VIEW.height, opts);
}

export function drawResultsSplit(ctx, winState, lossState, opts = {}) {
  drawResultPanel(ctx, winState, 0, 0, 512, VIEW.height, opts);
  drawResultPanel(ctx, lossState, 512, 0, 512, VIEW.height, opts);
  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(510, 0, 4, VIEW.height);
  ctx.fillStyle = '#ff7b88';
  ctx.fillRect(512, 0, 2, VIEW.height);
}

export function resultButtonRect(w = VIEW.width, h = VIEW.height) {
  const colW = Math.min(560, w - 48);
  const x0 = (w - colW) / 2;
  return { x: x0, y: 548, w: colW, h: 48 };
}
