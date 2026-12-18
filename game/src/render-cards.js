// Card, suit glyph and card-back drawing. The live end is always upright and gold-framed;
// the dead end is printed upside down below it, so both ends are visible on every card.
import { COLORS, FONTS } from './constants.js';
import { getCardDef, liveEnd, deadEnd, effectShort } from './cards.js';
import { suitById } from './suits.js';

export function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function drawSuitGlyph(ctx, suitId, cx, cy, size, color = '#ffffff') {
  const s = size;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.5, s * 0.09);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  if (suitId === 'crown') {
    ctx.beginPath();
    ctx.moveTo(-s * 0.46, s * 0.28);
    ctx.lineTo(-s * 0.5, -s * 0.28);
    ctx.lineTo(-s * 0.2, -s * 0.02);
    ctx.lineTo(0, -s * 0.42);
    ctx.lineTo(s * 0.2, -s * 0.02);
    ctx.lineTo(s * 0.5, -s * 0.28);
    ctx.lineTo(s * 0.46, s * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(-s * 0.46, s * 0.36, s * 0.92, s * 0.14);
  } else if (suitId === 'feather') {
    ctx.beginPath();
    ctx.moveTo(-s * 0.42, s * 0.42);
    ctx.bezierCurveTo(-s * 0.58, -s * 0.1, -s * 0.18, -s * 0.48, s * 0.42, -s * 0.44);
    ctx.bezierCurveTo(s * 0.46, s * 0.1, s * 0.08, s * 0.46, -s * 0.42, s * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(10,20,45,0.55)';
    ctx.beginPath();
    ctx.moveTo(-s * 0.36, s * 0.36);
    ctx.lineTo(s * 0.3, -s * 0.3);
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(-s * 0.5, s * 0.5);
    ctx.lineTo(-s * 0.28, s * 0.28);
    ctx.stroke();
  } else if (suitId === 'key') {
    ctx.beginPath();
    ctx.arc(-s * 0.22, 0, s * 0.24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(s * 0.48, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.28, 0);
    ctx.lineTo(s * 0.28, s * 0.24);
    ctx.moveTo(s * 0.44, 0);
    ctx.lineTo(s * 0.44, s * 0.2);
    ctx.stroke();
  } else if (suitId === 'moon') {
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.44, Math.PI * 0.25, Math.PI * 1.75, false);
    ctx.arc(s * 0.24, -s * 0.02, s * 0.34, Math.PI * 1.62, Math.PI * 0.36, true);
    ctx.closePath();
    ctx.fill();
  } else {
    // flame
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.5);
    ctx.bezierCurveTo(s * 0.16, -s * 0.2, s * 0.48, -s * 0.02, s * 0.34, s * 0.28);
    ctx.bezierCurveTo(s * 0.22, s * 0.5, -s * 0.22, s * 0.5, -s * 0.34, s * 0.28);
    ctx.bezierCurveTo(-s * 0.46, s * 0.02, -s * 0.16, -s * 0.12, 0, -s * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.06);
    ctx.bezierCurveTo(s * 0.12, s * 0.1, s * 0.18, s * 0.22, s * 0.08, s * 0.32);
    ctx.bezierCurveTo(-s * 0.04, s * 0.4, -s * 0.18, s * 0.24, -s * 0.08, s * 0.1);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawFlipMark(ctx, cx, cy, r) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = '#0b1024';
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.52, Math.PI * 1.1, Math.PI * 1.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.52, Math.PI * 0.1, Math.PI * 0.85);
  ctx.stroke();
  ctx.fillStyle = COLORS.gold;
  ctx.beginPath();
  ctx.moveTo(r * 0.54, -r * 0.16);
  ctx.lineTo(r * 0.2, -r * 0.44);
  ctx.lineTo(r * 0.66, -r * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-r * 0.54, r * 0.16);
  ctx.lineTo(-r * 0.2, r * 0.44);
  ctx.lineTo(-r * 0.66, r * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawEffectIcon(ctx, type, cx, cy, size, color = COLORS.cream) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  const s = size;
  if (type === 'ward') {
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.5);
    ctx.lineTo(s * 0.42, -s * 0.24);
    ctx.lineTo(s * 0.3, s * 0.3);
    ctx.lineTo(0, s * 0.52);
    ctx.lineTo(-s * 0.3, s * 0.3);
    ctx.lineTo(-s * 0.42, -s * 0.24);
    ctx.closePath();
    ctx.stroke();
  } else if (type === 'draw') {
    roundRect(ctx, -s * 0.34, -s * 0.44, s * 0.68, s * 0.88, 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.16, 0);
    ctx.lineTo(s * 0.16, 0);
    ctx.moveTo(0, -s * 0.16);
    ctx.lineTo(0, s * 0.16);
    ctx.stroke();
  } else if (type === 'heal') {
    ctx.beginPath();
    ctx.moveTo(0, s * 0.42);
    ctx.bezierCurveTo(-s * 0.62, 0, -s * 0.3, -s * 0.5, 0, -s * 0.14);
    ctx.bezierCurveTo(s * 0.3, -s * 0.5, s * 0.62, 0, 0, s * 0.42);
    ctx.fill();
  } else if (type === 'bell') {
    ctx.beginPath();
    ctx.moveTo(-s * 0.4, s * 0.3);
    ctx.quadraticCurveTo(-s * 0.24, s * 0.12, -s * 0.24, -s * 0.16);
    ctx.quadraticCurveTo(0, -s * 0.52, s * 0.24, -s * 0.16);
    ctx.quadraticCurveTo(s * 0.24, s * 0.12, s * 0.4, s * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, s * 0.42, s * 0.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawHalf(ctx, end, x, y, w, h, opts) {
  const suit = suitById(end.suit);
  const bandH = Math.max(22, h * 0.26);
  // Suit band
  const grad = ctx.createLinearGradient(x, y, x + w, y + bandH);
  grad.addColorStop(0, suit.color);
  grad.addColorStop(1, suit.dark);
  ctx.fillStyle = grad;
  roundRect(ctx, x, y, w, bandH + 8, 9);
  ctx.fill();
  ctx.fillStyle = suit.color;
  ctx.fillRect(x, y + bandH - 2, w, 8);
  const glyphSize = Math.min(bandH * 0.72, 30);
  const glyphX = x + Math.max(42, w * 0.39);
  drawSuitGlyph(ctx, suit.id, glyphX, y + bandH / 2, glyphSize, '#ffffff');
  if (opts.showSuitName) {
    ctx.fillStyle = '#ffffff';
    ctx.font = `800 ${Math.max(20, Math.round(bandH * 0.52))}px ${FONTS.ui}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(suit.name.toUpperCase(), glyphX + glyphSize * 0.68, y + bandH / 2 + 1);
  }
  // Big value. On big cards leave room for the full effect badge below it.
  const label = opts.showEffect ? effectShort(end.effect) : '';
  const reserve = opts.big && label ? 28 : 0;
  const valueSize = opts.big ? Math.round(h * 0.48) : Math.round(h * 0.56);
  const valueCenterY = y + bandH + (h - bandH - reserve) / 2 + valueSize * 0.02;
  ctx.font = `900 ${valueSize}px ${FONTS.ui}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(3, valueSize * 0.07);
  ctx.strokeStyle = 'rgba(5,8,20,0.75)';
  ctx.strokeText(String(end.value), x + w / 2, valueCenterY);
  ctx.fillStyle = '#fff8e8';
  ctx.fillText(String(end.value), x + w / 2, valueCenterY);
  // Effect: full text badge on big cards, compact icon + number chip on small cards.
  if (opts.showEffect && end.effect && end.effect.type !== 'none') {
    if (opts.big && label) {
      const fs = 22;
      ctx.font = `800 ${fs}px ${FONTS.ui}`;
      const tw = ctx.measureText(label).width;
      const bw = Math.min(w - 10, tw + 18);
      const bh = fs + 10;
      const bx = x + 5;
      const by = y + h - bh - 5;
      ctx.fillStyle = 'rgba(7,11,26,0.86)'; 
      roundRect(ctx, bx, by, bw, bh, 8);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,210,74,0.6)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = COLORS.cream;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, bx + bw / 2, by + bh / 2 + 1);
    } else {
      const cw = 38;
      const ch = 24;
      const cx = x + w - cw - 4;
      const cy = y + bandH + 4;
      ctx.fillStyle = 'rgba(7,11,26,0.88)';
      roundRect(ctx, cx, cy, cw, ch, 8);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,210,74,0.7)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      drawEffectIcon(ctx, end.effect.type, cx + 11, cy + ch / 2, 12, COLORS.cream);
      ctx.fillStyle = COLORS.cream;
      ctx.font = `900 20px ${FONTS.ui}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(end.effect.amount), cx + 27, cy + ch / 2 + 1);
    }
  }
}

export function drawCard(ctx, cardOrDef, x, y, w, h, opts = {}) {
  const def = cardOrDef.ends ? cardOrDef : getCardDef(cardOrDef.defId);
  const live = opts.live ?? cardOrDef.live ?? 0;
  const liveE = def.ends[live] ?? def.ends[0];
  const deadE = def.ends[1 - live] ?? def.ends[1];
  const radius = Math.max(8, Math.round(w * 0.085));
  const alpha = opts.alpha ?? 1;
  const rotation = opts.rotation ?? 0;
  const scale = opts.scale ?? 1;
  const cx = x + w / 2;
  const cy = y + h / 2;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.scale(scale, scale);
  ctx.translate(-w / 2, -h / 2);

  // Shadow / glow
  ctx.save();
  ctx.shadowColor = opts.selected ? 'rgba(255,210,74,0.85)' : 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = opts.selected ? 22 : 10;
  ctx.shadowOffsetY = opts.selected ? 0 : 4;
  ctx.fillStyle = '#0b1024';
  roundRect(ctx, 0, 0, w, h, radius);
  ctx.fill();
  ctx.restore();

  // Card body
  const body = ctx.createLinearGradient(0, 0, w, h);
  body.addColorStop(0, '#121a36');
  body.addColorStop(1, '#0b1022');
  ctx.fillStyle = body;
  roundRect(ctx, 0, 0, w, h, radius);
  ctx.fill();

  const liveH = h * 0.5;
  const deadH = h - liveH;

  // Dead end (bottom half), drawn upside down.
  ctx.save();
  ctx.beginPath();
  roundRect(ctx, 2, liveH + 2, w - 4, deadH - 4, radius - 2);
  ctx.clip();
  ctx.globalAlpha *= 0.86;
  ctx.translate(w / 2, liveH + deadH / 2);
  ctx.rotate(Math.PI);
  ctx.translate(-w / 2, -deadH / 2);
  drawHalf(ctx, deadE, 0, 0, w, deadH, { showEffect: false, big: false, showSuitName: false });
  ctx.restore();
  ctx.fillStyle = 'rgba(5,8,20,0.26)';
  roundRect(ctx, 2, liveH + 2, w - 4, deadH - 4, radius - 2);
  ctx.fill();

  // Live end (top half), upright.
  ctx.save();
  ctx.beginPath();
  roundRect(ctx, 2, 2, w - 4, liveH - 4, radius - 2);
  ctx.clip();
  drawHalf(ctx, liveE, 0, 0, w, liveH, { showEffect: opts.showEffect !== false, big: !!opts.big, showSuitName: !!opts.showSuitName });
  ctx.restore();

  // Gold live frame around the live half.
  ctx.save();
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = Math.max(3, w * 0.032);
  ctx.shadowColor = 'rgba(255,210,74,0.55)';
  ctx.shadowBlur = 8;
  roundRect(ctx, 2.5, 2.5, w - 5, liveH - 5, radius - 2);
  ctx.stroke();
  ctx.restore();

  // Divider and flip mark.
  ctx.strokeStyle = 'rgba(255,210,74,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(6, liveH);
  ctx.lineTo(w - 6, liveH);
  ctx.stroke();
  drawFlipMark(ctx, w / 2, liveH, Math.max(10, w * 0.095));

  // Cost badge on the left edge, where an overlapped hand card still shows it.
  const cost = def.cost;
  const badgeR = Math.max(14, w * 0.13);
  const bx = badgeR + 5;
  const by = badgeR + 5;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 6;
  ctx.fillStyle = COLORS.gold;
  ctx.beginPath();
  ctx.arc(bx, by, badgeR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#3a2608';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(bx, by, badgeR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#1c1308';
  ctx.font = `900 ${Math.max(20, Math.round(badgeR * 1.3))}px ${FONTS.ui}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(cost), bx, by + 1);

  // Outer border / selection.
  ctx.strokeStyle = opts.selected ? '#fff2b0' : 'rgba(160,180,235,0.55)';
  ctx.lineWidth = opts.selected ? 3.5 : 2;
  roundRect(ctx, 1, 1, w - 2, h - 2, radius);
  ctx.stroke();
  if (opts.selected) {
    ctx.strokeStyle = 'rgba(255,210,74,0.45)';
    ctx.lineWidth = 7;
    roundRect(ctx, -3, -3, w + 6, h + 6, radius + 3);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawCardBack(ctx, x, y, w, h, opts = {}) {
  const rotation = opts.rotation ?? 0;
  const alpha = opts.alpha ?? 1;
  const cx = x + w / 2;
  const cy = y + h / 2;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.translate(-w / 2, -h / 2);
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#241a4a');
  grad.addColorStop(1, '#0d1430');
  ctx.fillStyle = grad;
  roundRect(ctx, 0, 0, w, h, 8);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 2;
  roundRect(ctx, 2, 2, w - 4, h - 4, 7);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,210,74,0.4)';
  ctx.lineWidth = 1;
  roundRect(ctx, 6, 6, w - 12, h - 12, 5);
  ctx.stroke();
  // Cage bars + feather emblem.
  ctx.strokeStyle = 'rgba(22,185,232,0.45)';
  ctx.lineWidth = 1.5;
  for (let i = 1; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo((w * i) / 4, 10);
    ctx.lineTo((w * i) / 4, h - 10);
    ctx.stroke();
  }
  drawSuitGlyph(ctx, 'feather', w / 2, h / 2, Math.min(w, h) * 0.42, COLORS.gold);
  ctx.restore();
}

export { liveEnd, deadEnd };
