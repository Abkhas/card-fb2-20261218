// Title and campaign screen: display title, true scale counts, named rival ladder, one-line
// signature rule, six priced verbs and the two entry buttons.
import { COLORS, FONTS, VIEW } from './constants.js';
import { CARD_DEFS } from './cards.js';
import { RIVALS } from './rivals.js';
import { CONTRACTS } from './contracts.js';
import { RELIC_DEFS } from './relics.js';
import { SUIT_COUNT } from './suits.js';
import { drawBackdrop } from './render-table.js';
import { drawPortrait } from './render-portrait.js';
import { roundRect, drawSuitGlyph } from './render-cards.js';

export const TITLE_BUTTONS = {
  enter: { x: 760, y: 590, w: 216, h: 40 },
  market: { x: 626, y: 590, w: 122, h: 40 },
};

const VERBS = [
  ['FLIP', 'swap live end; break bait (free)'],
  ['PLAY', '1–3 energy; link +3'],
  ['RING', 'at Bell ≤4: Purse, 12 dmg'],
  ['TWIN', 'equal live values: +4'],
  ['WARD', 'card effects soak THEN'],
  ['DRAFT', 'win: draft 1 of 3, buy relics'],
];

function fitText(ctx, text, maxWidth, startSize, minSize, fontFn) {
  let size = startSize;
  ctx.font = fontFn(size);
  while (ctx.measureText(text).width > maxWidth && size > minSize) {
    size -= 1;
    ctx.font = fontFn(size);
  }
  return size;
}

function drawStat(ctx, x, y, value, label) {
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `900 50px ${FONTS.ui}`;
  ctx.fillStyle = COLORS.gold;
  const vw = ctx.measureText(String(value)).width;
  ctx.fillText(String(value), x, y);
  ctx.font = `800 20px ${FONTS.ui}`;
  ctx.fillStyle = COLORS.cream;
  ctx.fillText(label, x + vw + 8, y - 4);
  return vw + 8 + ctx.measureText(label).width;
}

function drawRivalChip(ctx, rival, index, x, y, w, h, state) {
  const defeated = index < state;
  const current = index === state;
  ctx.save();
  if (current) {
    ctx.shadowColor = 'rgba(255,210,74,0.75)';
    ctx.shadowBlur = 16;
  }
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  if (current) {
    grad.addColorStop(0, '#3a2c12');
    grad.addColorStop(1, '#1e1730');
  } else if (defeated) {
    grad.addColorStop(0, '#18233e');
    grad.addColorStop(1, '#11172e');
  } else {
    grad.addColorStop(0, '#11162c');
    grad.addColorStop(1, '#0c1022');
  }
  ctx.fillStyle = grad;
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = current ? COLORS.gold : defeated ? 'rgba(126,217,87,0.65)' : 'rgba(154,166,200,0.35)';
  ctx.lineWidth = current ? 2.5 : 1.5;
  roundRect(ctx, x, y, w, h, 12);
  ctx.stroke();
  ctx.save();
  if (!current && !defeated) ctx.globalAlpha = 0.62;
  drawPortrait(ctx, rival, x + 6, y + 8, 46, { borderWidth: 2 });
  ctx.restore();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  let nameSize = 15;
  ctx.font = `800 ${nameSize}px ${FONTS.ui}`;
  while (ctx.measureText(rival.short).width > w - 76 && nameSize > 11) {
    nameSize -= 1;
    ctx.font = `800 ${nameSize}px ${FONTS.ui}`;
  }
  ctx.fillStyle = current ? '#ffe9a8' : COLORS.cream;
  ctx.fillText(rival.short, x + 58, y + 25);
  ctx.font = `600 12px ${FONTS.ui}`;
  ctx.fillStyle = 'rgba(255,243,214,0.65)';
  ctx.fillText(rival.title.length > 17 ? `${rival.title.slice(0, 16)}…` : rival.title, x + 58, y + 44);
  // Progress mark
  const mx = x + w - 15;
  const my = y + 15;
  ctx.beginPath();
  ctx.arc(mx, my, 10, 0, Math.PI * 2);
  ctx.fillStyle = defeated ? '#7ed957' : current ? COLORS.gold : '#1a2140';
  ctx.fill();
  ctx.strokeStyle = defeated ? '#d9ffbf' : current ? '#fff4c2' : 'rgba(154,166,200,0.5)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = defeated ? '#10240c' : '#1b1308';
  ctx.font = `900 13px ${FONTS.ui}`;
  ctx.textAlign = 'center';
  ctx.fillText(defeated ? '✓' : String(index + 1), mx, my + 1);
}

export function drawTitle(ctx, campaign, opts = {}) {
  drawBackdrop(ctx, 'title');
  // Extra airy cage arch and hanging feathers.
  ctx.save();
  ctx.strokeStyle = 'rgba(255,210,74,0.14)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(512, 330, 470, 300, 0, Math.PI * 1.02, Math.PI * 1.98);
  ctx.stroke();
  ctx.restore();

  // Title
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `900 80px ${FONTS.display}`;
  ctx.shadowColor = 'rgba(255,210,74,0.35)';
  ctx.shadowBlur = 22;
  ctx.fillStyle = '#fff3d6';
  ctx.fillText('THE GILDED AVIARY', 48, 112);
  ctx.restore();
  ctx.font = `italic 600 24px ${FONTS.display}`;
  ctx.fillStyle = '#ffd98a';
  ctx.textAlign = 'left';
  ctx.fillText('A duel of two-ended feathers and a midnight bell.', 52, 146);

  // Scale counts, all true in code.
  const stats = [
    [CARD_DEFS.length, 'CARDS'],
    [RIVALS.length, 'RIVALS'],
    [CONTRACTS.length, 'CONTRACTS'],
    [RELIC_DEFS.length, 'RELICS'],
    [SUIT_COUNT, 'SUITS'],
  ];
  let sx = 52;
  const statY = 208;
  for (let i = 0; i < stats.length; i += 1) {
    const [value, label] = stats[i];
    ctx.font = `900 48px ${FONTS.ui}`;
    const vw = ctx.measureText(String(value)).width;
    ctx.font = `800 20px ${FONTS.ui}`;
    const lw = ctx.measureText(label).width;
    const blockW = vw + 8 + lw;
    drawStat(ctx, sx, statY, value, label);
    sx += blockW + 42;
    if (i < stats.length - 1) {
      ctx.fillStyle = 'rgba(255,210,74,0.3)';
      ctx.fillRect(sx - 22, statY - 42, 1.5, 46);
    }
  }
  ctx.fillStyle = 'rgba(255,210,74,0.35)';
  ctx.fillRect(48, 228, 928, 1.5);

  // Campaign ladder: 12 named rivals, 2 rows of 6.
  const state = campaign?.rivalIndex ?? 0;
  const chipW = 148;
  const chipH = 64;
  const gapX = 8;
  const gapY = 10;
  const startX = 48;
  const startY = 246;
  for (let i = 0; i < RIVALS.length; i += 1) {
    const col = i % 6;
    const row = Math.floor(i / 6);
    drawRivalChip(ctx, RIVALS[i], i, startX + col * (chipW + gapX), startY + row * (chipH + gapY), chipW, chipH, state);
  }

  // One-line signature decision.
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  const how = 'FLIP a two-ended card to make DAWN live and break the rival NEXT bait.';
  fitText(ctx, how, 928, 25, 20, (s) => `800 ${s}px ${FONTS.ui}`);
  ctx.fillStyle = '#ffe6a0';
  ctx.fillText(how, 50, 416);

  // Six priced verbs.
  const verbY = 434;
  const pillW = 300;
  const pillH = 56;
  const gap = 12;
  for (let i = 0; i < VERBS.length; i += 1) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 48 + col * (pillW + gap);
    const y = verbY + row * (pillH + 10);
    roundRect(ctx, x, y, pillW, pillH, 12);
    ctx.fillStyle = 'rgba(15,21,46,0.9)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,210,74,0.45)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    const [verb, consequence] = VERBS[i];
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = `900 22px ${FONTS.ui}`;
    ctx.fillStyle = COLORS.gold;
    ctx.fillText(verb, x + 14, y + 19);
    ctx.font = `600 17px ${FONTS.ui}`;
    ctx.fillStyle = COLORS.cream;
    ctx.fillText(consequence, x + 14, y + 41);
  }

  // Footer: bot proof + buttons.
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `800 20px ${FONTS.ui}`;
  ctx.fillStyle = '#7ed957';
  ctx.fillText('BOT 12/12', 50, 611);
  ctx.fillStyle = 'rgba(255,243,214,0.7)';
  ctx.font = `600 18px ${FONTS.ui}`;
  ctx.fillText(`·  ${campaign?.contractsDone?.length ?? 0}/36 contract seals`, 166, 611);

  // Market button
  const mb = TITLE_BUTTONS.market;
  roundRect(ctx, mb.x, mb.y, mb.w, mb.h, 12);
  ctx.fillStyle = '#1a2140';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,210,74,0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = COLORS.cream;
  ctx.font = `800 20px ${FONTS.ui}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('MARKET', mb.x + mb.w / 2, mb.y + mb.h / 2 + 1);

  // Enter button
  const eb = TITLE_BUTTONS.enter;
  ctx.save();
  ctx.shadowColor = 'rgba(255,210,74,0.5)';
  ctx.shadowBlur = 14;
  const grad = ctx.createLinearGradient(eb.x, eb.y, eb.x, eb.y + eb.h);
  grad.addColorStop(0, '#ffe680');
  grad.addColorStop(1, '#dfa128');
  ctx.fillStyle = grad;
  roundRect(ctx, eb.x, eb.y, eb.w, eb.h, 12);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#fff6cf';
  ctx.lineWidth = 2;
  roundRect(ctx, eb.x + 1, eb.y + 1, eb.w - 2, eb.h - 2, 11);
  ctx.stroke();
  ctx.fillStyle = '#1b1207';
  ctx.font = `900 20px ${FONTS.ui}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ENTER THE AVIARY', eb.x + eb.w / 2, eb.y + eb.h / 2 + 1);
}

export function titleButtonAt(px, py) {
  for (const [name, r] of Object.entries(TITLE_BUTTONS)) {
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return name;
  }
  return null;
}
