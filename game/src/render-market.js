// Relic market screen: four priced relics from the real shop, buyable with feathers.
import { COLORS, FONTS, VIEW } from './constants.js';
import { getRelic, shopOptions } from './relics.js';
import { drawBackdrop } from './render-table.js';
import { roundRect } from './render-cards.js';

export const MARKET_LAYOUT = {
  cardW: 220,
  cardH: 300,
  gap: 20,
  y: 144,
  back: { x: 392, y: 574, w: 240, h: 46 },
};

export function marketCardRects() {
  const total = 4 * MARKET_LAYOUT.cardW + 3 * MARKET_LAYOUT.gap;
  const startX = (VIEW.width - total) / 2;
  return [0, 1, 2, 3].map((i) => ({
    index: i,
    x: startX + i * (MARKET_LAYOUT.cardW + MARKET_LAYOUT.gap),
    y: MARKET_LAYOUT.y,
    w: MARKET_LAYOUT.cardW,
    h: MARKET_LAYOUT.cardH,
  }));
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function drawMarket(ctx, campaign) {
  drawBackdrop(ctx, 'draft');
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `900 48px ${FONTS.display}`;
  ctx.fillStyle = '#fff3d6';
  ctx.fillText('RELIC MARKET', 48, 74);
  ctx.font = `700 22px ${FONTS.ui}`;
  ctx.fillStyle = '#ffd98a';
  ctx.fillText('Four priced relics. Equip up to four; every effect changes the duel.', 50, 106);
  ctx.textAlign = 'right';
  ctx.font = `900 28px ${FONTS.ui}`;
  ctx.fillStyle = COLORS.gold;
  ctx.fillText(`${campaign.feathers} FEATHERS`, 976, 68);
  ctx.font = `700 20px ${FONTS.ui}`;
  ctx.fillStyle = COLORS.cream;
  ctx.fillText(`${campaign.relics.length} / 4 EQUIPPED`, 976, 98);

  const options = shopOptions(campaign.seed, campaign.rivalIndex, campaign.relics);
  const rects = marketCardRects();
  for (const rect of rects) {
    const relic = getRelic(options[rect.index]);
    if (!relic) continue;
    const owned = campaign.relics.includes(relic.id);
    const affordable = campaign.feathers >= relic.price && campaign.relics.length < 4 && !owned;
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 16);
    const grad = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
    grad.addColorStop(0, '#1b2348');
    grad.addColorStop(1, '#0c1126');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = owned ? '#7ed957' : affordable ? COLORS.gold : 'rgba(154,166,200,0.4)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    // Price disc
    ctx.fillStyle = COLORS.gold;
    ctx.beginPath();
    ctx.arc(rect.x + rect.w / 2, rect.y + 56, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1b1308';
    ctx.font = `900 44px ${FONTS.ui}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(relic.price), rect.x + rect.w / 2, rect.y + 58);
    ctx.fillStyle = COLORS.cream;
    ctx.font = `900 24px ${FONTS.ui}`;
    ctx.fillText(relic.name, rect.x + rect.w / 2, rect.y + 126);
    ctx.font = `600 18px ${FONTS.ui}`;
    ctx.fillStyle = 'rgba(255,243,214,0.82)';
    const lines = wrapText(ctx, relic.desc, rect.w - 34);
    lines.forEach((line, i) => ctx.fillText(line, rect.x + rect.w / 2, rect.y + 164 + i * 26));
    // Action
    const by = rect.y + rect.h - 58;
    roundRect(ctx, rect.x + 24, by, rect.w - 48, 40, 10);
    ctx.fillStyle = owned ? '#214020' : affordable ? COLORS.gold : '#252b48';
    ctx.fill();
    ctx.fillStyle = owned ? '#bff5a8' : affordable ? '#1b1207' : 'rgba(255,243,214,0.55)';
    ctx.font = `900 20px ${FONTS.ui}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(owned ? 'EQUIPPED' : affordable ? `BUY — ${relic.price}` : campaign.relics.length >= 4 ? 'FULL' : 'NEED FEATHERS', rect.x + rect.w / 2, by + 21);
  }
  const B = MARKET_LAYOUT.back;
  roundRect(ctx, B.x, B.y, B.w, B.h, 12);
  ctx.fillStyle = '#1a2140';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,210,74,0.7)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = COLORS.cream;
  ctx.font = `800 22px ${FONTS.ui}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BACK TO AVIARY', B.x + B.w / 2, B.y + B.h / 2 + 1);
}

export function marketBackRect() {
  return { ...MARKET_LAYOUT.back };
}
