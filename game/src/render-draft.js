// Reward draft screen: three large real catalogue cards, each with a real preview chain.
import { COLORS, FONTS, VIEW } from './constants.js';
import { getCardDef } from './cards.js';
import { drawBackdrop } from './render-table.js';
import { drawPortrait } from './render-portrait.js';
import { drawCard, roundRect } from './render-cards.js';

export const DRAFT_LAYOUT = {
  cardW: 210,
  cardH: 300,
  gap: 44,
  y: 132,
  button: { x: 252, y: 560, w: 520, h: 48 },
};

export function draftCardRects() {
  const total = 3 * DRAFT_LAYOUT.cardW + 2 * DRAFT_LAYOUT.gap;
  const startX = (VIEW.width - total) / 2;
  return [0, 1, 2].map((i) => ({
    index: i,
    x: startX + i * (DRAFT_LAYOUT.cardW + DRAFT_LAYOUT.gap),
    y: DRAFT_LAYOUT.y,
    w: DRAFT_LAYOUT.cardW,
    h: DRAFT_LAYOUT.cardH,
  }));
}

function comboTag(preview) {
  const parts = [];
  if (preview.links > 0) parts.push(`CHAIN +${preview.linkBonus}`);
  if (preview.twin) parts.push(`TWIN +${preview.twinBonus}`);
  return parts.join(' · ') || 'NEW CARD';
}

export function drawDraft(ctx, state, opts = {}) {
  drawBackdrop(ctx, 'draft');
  const result = state.result;
  const options = result?.draft?.options ?? [];
  const selected = Math.max(0, Math.min(options.length - 1, opts.selectedIndex ?? 0));
  const rival = state.rivalDef;

  // Header
  drawPortrait(ctx, rival, 44, 30, 64);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `900 46px ${FONTS.display}`;
  ctx.fillStyle = '#fff3d6';
  ctx.fillText('REWARD DRAFT', 122, 66);
  ctx.font = `600 22px ${FONTS.ui}`;
  ctx.fillStyle = '#ffd98a';
  ctx.fillText(`${rival.name} yields · choose 1 of 3 cards`, 124, 96);

  const progress = (state.rivalIndex ?? 0) + 1;
  ctx.textAlign = 'right';
  ctx.font = `900 30px ${FONTS.ui}`;
  ctx.fillStyle = COLORS.gold;
  ctx.fillText(`${progress} / 12 RIVALS`, 980, 54);
  ctx.font = `800 22px ${FONTS.ui}`;
  ctx.fillStyle = '#7ed957';
  ctx.fillText(`+${result?.feathers ?? 0} FEATHERS`, 980, 84);

  // Three big cards.
  const rects = draftCardRects();
  for (const rect of rects) {
    const option = options[rect.index];
    if (!option) continue;
    const def = getCardDef(option.defId);
    const isSel = rect.index === selected;
    drawCard(ctx, def, rect.x, rect.y - (isSel ? 8 : 0), rect.w, rect.h, {
      live: 0,
      selected: isSel,
      showSuitName: true,
      showEffect: true,
      big: true,
    });
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `800 23px ${FONTS.ui}`;
    ctx.fillStyle = isSel ? '#ffe6a0' : COLORS.cream;
    ctx.fillText(option.name, rect.x + rect.w / 2, 456);
    if (isSel) {
      ctx.font = `900 24px ${FONTS.ui}`;
      ctx.fillStyle = COLORS.gold;
      ctx.fillText(`PREVIEW ${option.preview.total}`, rect.x + rect.w / 2, 486);
      ctx.font = `700 17px ${FONTS.ui}`;
      ctx.fillStyle = 'rgba(255,243,214,0.72)';
      ctx.fillText(comboTag(option.preview), rect.x + rect.w / 2, 510);
    } else {
      ctx.font = `700 18px ${FONTS.ui}`;
      ctx.fillStyle = 'rgba(255,243,214,0.72)';
      ctx.fillText(comboTag(option.preview), rect.x + rect.w / 2, 488);
    }
  }

  // Selected preview arithmetic.
  const option = options[selected];
  if (option) {
    const line = option.preview.arithmetic;
    ctx.save();
    ctx.font = `900 32px ${FONTS.ui}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(5,8,20,0.85)';
    ctx.strokeText(line, 512, 544);
    ctx.fillStyle = COLORS.cream;
    ctx.fillText(line, 512, 544);
    ctx.restore();
  }

  // Draft button.
  const B = DRAFT_LAYOUT.button;
  ctx.save();
  ctx.shadowColor = 'rgba(255,210,74,0.55)';
  ctx.shadowBlur = 16;
  const grad = ctx.createLinearGradient(B.x, B.y, B.x, B.y + B.h);
  grad.addColorStop(0, '#ffe680');
  grad.addColorStop(1, '#dfa128');
  ctx.fillStyle = grad;
  roundRect(ctx, B.x, B.y, B.w, B.h, 14);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#fff6cf';
  ctx.lineWidth = 2;
  roundRect(ctx, B.x + 1, B.y + 1, B.w - 2, B.h - 2, 13);
  ctx.stroke();
  const tag = option ? (option.preview.twin ? `TWIN +${option.preview.twinBonus}` : option.preview.links > 0 ? `CHAIN +${option.preview.linkBonus}` : 'NEW CARD') : '';
  const label = option ? `DRAFT — take ${option.name}, ${tag}` : 'DRAFT';
  ctx.fillStyle = '#1b1207';
  ctx.font = `900 24px ${FONTS.ui}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, B.x + B.w / 2, B.y + B.h / 2 + 1);
}

export function draftButtonRect() {
  return { ...DRAFT_LAYOUT.button };
}
