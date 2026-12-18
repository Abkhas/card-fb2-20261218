// The duel table renderer: backdrop, rival block, Bell medallion, intent banner, priced relic
// chips, chain row, arithmetic line, fanned hand, baseline and the one primary action button.
import { COLORS, FONTS, VIEW } from './constants.js';
import { getRelic } from './relics.js';
import { liveEnd, END_NAMES } from './cards.js';
import { evaluateChain, cardsLink } from './chain.js';
import { intentLines } from './intent.js';
import { primaryActionLabel } from './duel.js';
import { drawCard, drawCardBack, roundRect, drawSuitGlyph } from './render-cards.js';
import { drawPortrait } from './render-portrait.js';
import { dealOffset, flipRotation, chainSnap } from './anim.js';

export const DUEL_LAYOUT = {
  portrait: { x: 14, y: 10, w: 76, h: 76 },
  rivalName: { x: 100, y: 32 },
  rivalHp: { x: 100, y: 46, w: 224, h: 20 },
  rivalHand: { x: 22, y: 108, cardW: 46, cardH: 64, step: 28 },
  bell: { cx: 512, cy: 72, r: 52 },
  intent: { x: 574, y: 8, w: 436, h: 84 },
  chips: { x: 280, y: 176, h: 36, gap: 8 },
  chain: { y: 220, cardW: 116, cardH: 164, gap: 18 },
  arithmetic: { y: 418, size: 32 },
  hand: { y: 446, cardW: 116, cardH: 168, step: 82, lift: 14, rightEdge: 775 },
  action: { x: 790, y: 462, w: 218, h: 88 },
  baseline: { y: 620 },
};

const STARS = [
  [46, 28, 1.2], [92, 70, 0.8], [170, 22, 1.1], [270, 40, 0.7], [332, 18, 1.0],
  [700, 30, 0.8], [760, 70, 1.2], [860, 26, 0.9], [930, 64, 1.1], [990, 34, 0.7],
  [130, 130, 0.7], [900, 140, 0.8], [60, 230, 0.6], [970, 250, 0.7],
];

export function drawBackdrop(ctx, variant = 'duel') {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  if (variant === 'draft') {
    g.addColorStop(0, '#170f2e');
    g.addColorStop(0.55, '#0d1230');
    g.addColorStop(1, '#070b1a');
  } else {
    g.addColorStop(0, '#070b1a');
    g.addColorStop(0.55, '#0d1734');
    g.addColorStop(1, '#080b18');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  // Warm halo behind the hero object.
  const halo = ctx.createRadialGradient(512, 150, 20, 512, 150, 430);
  halo.addColorStop(0, 'rgba(255,210,74,0.16)');
  halo.addColorStop(0.45, 'rgba(155,109,255,0.08)');
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  // Aviary cage arches, kept faint so cards stay dominant.
  ctx.save();
  ctx.strokeStyle = 'rgba(255,210,74,0.075)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 10; i += 1) {
    const x = 32 + i * 96;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 408);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.ellipse(512, 40, 480, 86, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(512, 96, 480, 52, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Stars / dust.
  ctx.fillStyle = 'rgba(255,238,190,0.55)';
  for (const [x, y, r] of STARS) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  if (variant === 'duel' || variant === 'draft') {
    // Table surface.
    const table = ctx.createLinearGradient(0, 404, 0, 640);
    table.addColorStop(0, '#1e1530');
    table.addColorStop(0.35, '#150f25');
    table.addColorStop(1, '#090712');
    ctx.fillStyle = table;
    ctx.fillRect(0, 404, VIEW.width, 236);
    // Gold inlay.
    const inlay = ctx.createLinearGradient(0, 0, VIEW.width, 0);
    inlay.addColorStop(0, 'rgba(255,210,74,0)');
    inlay.addColorStop(0.2, 'rgba(255,210,74,0.65)');
    inlay.addColorStop(0.8, 'rgba(255,210,74,0.65)');
    inlay.addColorStop(1, 'rgba(255,210,74,0)');
    ctx.fillStyle = inlay;
    ctx.fillRect(0, 402, VIEW.width, 3);
    ctx.fillStyle = 'rgba(255,210,74,0.14)';
    ctx.fillRect(0, 408, VIEW.width, 1);
    // Wood grain arcs.
    ctx.strokeStyle = 'rgba(255,255,255,0.035)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 7; i += 1) {
      ctx.beginPath();
      ctx.ellipse(512, 640, 240 + i * 90, 60 + i * 22, 0, Math.PI, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Vignette.
  const v = ctx.createRadialGradient(512, 320, 240, 512, 320, 660);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

function drawRelicIcon(ctx, type, cx, cy, size, color = COLORS.gold) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  const s = size;
  if (type === 'flipWard') {
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.36, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.36, s * 0.2);
    ctx.lineTo(s * 0.55, s * 0.5);
    ctx.stroke();
  } else if (type === 'ringThreshold') {
    drawSuitGlyph(ctx, 'key', 0, 0, s * 1.05, color);
  } else if (type === 'energy') {
    drawSuitGlyph(ctx, 'feather', 0, 0, s * 1.05, color);
  } else if (type === 'chainBonus') {
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(0, s * 0.45);
      ctx.quadraticCurveTo(i * s * 0.42, 0, i * s * 0.46, -s * 0.42);
      ctx.stroke();
    }
  } else if (type === 'twinBonus') {
    ctx.beginPath();
    ctx.arc(-s * 0.18, 0, s * 0.28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(s * 0.18, 0, s * 0.28, 0, Math.PI * 2);
    ctx.stroke();
  } else if (type === 'ringHeal') {
    ctx.beginPath();
    ctx.moveTo(0, s * 0.42);
    ctx.bezierCurveTo(-s * 0.6, 0, -s * 0.3, -s * 0.48, 0, -s * 0.14);
    ctx.bezierCurveTo(s * 0.3, -s * 0.48, s * 0.6, 0, 0, s * 0.42);
    ctx.fill();
  } else if (type === 'drawOnFlip') {
    ctx.beginPath();
    ctx.ellipse(-s * 0.22, -s * 0.05, s * 0.26, s * 0.36, -0.5, 0, Math.PI * 2);
    ctx.ellipse(s * 0.22, -s * 0.05, s * 0.26, s * 0.36, 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === 'purseBonus') {
    ctx.beginPath();
    ctx.arc(0, s * 0.12, s * 0.34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.24, -s * 0.24);
    ctx.lineTo(s * 0.24, -s * 0.24);
    ctx.stroke();
  } else {
    // shield for ward effects, diamond otherwise
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.46);
    ctx.lineTo(s * 0.38, -s * 0.22);
    ctx.lineTo(s * 0.28, s * 0.28);
    ctx.lineTo(0, s * 0.48);
    ctx.lineTo(-s * 0.28, s * 0.28);
    ctx.lineTo(-s * 0.38, -s * 0.22);
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
}

function drawBell(ctx, state) {
  const { cx, cy, r } = DUEL_LAYOUT.bell;
  const value = state.bell.value;
  const threshold = state.bell.threshold;
  const ready = value <= threshold;
  ctx.save();
  // Glow
  const glow = ctx.createRadialGradient(cx, cy, r * 0.5, cx, cy, r * 1.7);
  glow.addColorStop(0, ready ? 'rgba(255,210,74,0.38)' : 'rgba(255,210,74,0.16)');
  glow.addColorStop(1, 'rgba(255,210,74,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.7, 0, Math.PI * 2);
  ctx.fill();
  // Loop + clapper
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy - r - 2, 9, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();
  ctx.fillStyle = COLORS.gold;
  ctx.beginPath();
  ctx.arc(cx, cy + r + 5, 7, 0, Math.PI * 2);
  ctx.fill();
  // Outer disc
  const disc = ctx.createRadialGradient(cx - 16, cy - 22, 6, cx, cy, r);
  disc.addColorStop(0, '#2b3768');
  disc.addColorStop(0.55, '#141b3c');
  disc.addColorStop(1, '#080c1e');
  ctx.fillStyle = disc;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,210,74,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 8, 0, Math.PI * 2);
  ctx.stroke();
  // Clock ticks
  ctx.strokeStyle = 'rgba(255,210,74,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (r - 15), cy + Math.sin(a) * (r - 15));
    ctx.lineTo(cx + Math.cos(a) * (r - 10), cy + Math.sin(a) * (r - 10));
    ctx.stroke();
  }
  // Label
  ctx.fillStyle = COLORS.gold;
  ctx.font = `800 20px ${FONTS.ui}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BELL', cx, cy - r * 0.52);
  // Giant numeral
  ctx.font = `900 74px ${FONTS.ui}`;
  ctx.lineWidth = 5;
  ctx.strokeStyle = 'rgba(5,8,20,0.8)';
  ctx.strokeText(String(value), cx, cy + 12);
  ctx.fillStyle = ready ? '#ffe27a' : COLORS.cream;
  ctx.fillText(String(value), cx, cy + 12);
  // Score + ring rule
  ctx.font = `800 20px ${FONTS.ui}`;
  ctx.fillStyle = COLORS.cream;
  ctx.fillText(`SCORE ${state.player.points}:${state.rival.points} · R${state.round}`, cx, 145);
  ctx.fillStyle = ready ? '#ffe27a' : COLORS.gold;
  ctx.fillText(`RING ≤${threshold}: ${state.bell.purseDamage} DMG`, cx, 164);
  ctx.restore();
}

function drawRivalBlock(ctx, state) {
  const L = DUEL_LAYOUT;
  drawPortrait(ctx, state.rivalDef, L.portrait.x, L.portrait.y, L.portrait.w);
  ctx.fillStyle = COLORS.cream;
  ctx.font = `800 24px ${FONTS.ui}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(state.rival.name.toUpperCase(), L.rivalName.x, L.rivalName.y);
  // HP bar
  const { x, y, w, h } = L.rivalHp;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = '#1b1020';
  ctx.fill();
  const ratio = Math.max(0, state.rival.hp / state.rival.maxHp);
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, '#ff5364');
  grad.addColorStop(1, '#ffb36b');
  ctx.save();
  roundRect(ctx, x, y, w, h, 10);
  ctx.clip();
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w * ratio, h);
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,210,74,0.7)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, w, h, 10);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 20px ${FONTS.ui}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`HP ${state.rival.hp}/${state.rival.maxHp}`, x + w / 2, y + h / 2 + 1);

  // Rival hand, fanned card backs + count.
  const H = L.rivalHand;
  for (let i = 0; i < 5; i += 1) {
    drawCardBack(ctx, H.x + i * H.step, H.y + Math.abs(i - 2) * 2, H.cardW, H.cardH, {
      rotation: (-0.15 + i * 0.075),
    });
  }
  const bx = H.x + 4 * H.step + H.cardW + 14;
  const by = H.y + 14;
  ctx.fillStyle = '#11172e';
  ctx.beginPath();
  ctx.arc(bx, by, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = COLORS.cream;
  ctx.font = `900 20px ${FONTS.ui}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(state.rival.handCount ?? 5), bx, by + 1);
}

function drawIntent(ctx, state) {
  const L = DUEL_LAYOUT.intent;
  const lines = intentLines(state.rivalDef, state.rival.intent);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 3;
  const grad = ctx.createLinearGradient(L.x, L.y, L.x, L.y + L.h);
  grad.addColorStop(0, '#32122e');
  grad.addColorStop(1, '#1b0c20');
  ctx.fillStyle = grad;
  roundRect(ctx, L.x, L.y, L.w, L.h, 12);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#ff6b7a';
  ctx.lineWidth = 2.5;
  roundRect(ctx, L.x, L.y, L.w, L.h, 12);
  ctx.stroke();
  ctx.fillStyle = '#ff6b7a';
  roundRect(ctx, L.x, L.y, 7, L.h, 4);
  ctx.fill();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `800 28px ${FONTS.narrow}`;
  ctx.fillStyle = '#ffe6a0';
  ctx.fillText(lines.next, L.x + 18, L.y + 37);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(lines.then, L.x + 18, L.y + 75);
}

function drawRelicChips(ctx, state) {
  const relics = state.player.relics ?? [];
  if (relics.length === 0) return;
  const L = DUEL_LAYOUT.chips;
  ctx.font = `800 20px ${FONTS.ui}`;
  const items = relics.map((id) => {
    const relic = getRelic(id);
    const name = (relic?.name ?? id).toUpperCase();
    const tw = ctx.measureText(name).width;
    return { relic, name, width: Math.max(132, tw + 74) };
  });
  const total = items.reduce((sum, item) => sum + item.width, 0) + (items.length - 1) * L.gap;
  let x = Math.min(L.x, Math.max(270, 615 - total / 2));
  for (const item of items) {
    roundRect(ctx, x, L.y, item.width, L.h, 18);
    ctx.fillStyle = 'rgba(18,24,52,0.95)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,210,74,0.75)';
    ctx.lineWidth = 2;
    ctx.stroke();
    drawRelicIcon(ctx, item.relic?.effect.type ?? 'none', x + 18, L.y + L.h / 2, 18, COLORS.gold);
    ctx.fillStyle = COLORS.cream;
    ctx.font = `800 20px ${FONTS.ui}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(item.name, x + 33, L.y + L.h / 2 + 1);
    const px = x + item.width - 19;
    ctx.fillStyle = COLORS.gold;
    ctx.beginPath();
    ctx.arc(px, L.y + L.h / 2, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1b1308';
    ctx.font = `900 20px ${FONTS.ui}`;
    ctx.textAlign = 'center';
    ctx.fillText(String(item.relic?.price ?? 0), px, L.y + L.h / 2 + 1);
    x += item.width + L.gap;
  }
}

export function handLayout(state) {
  const H = DUEL_LAYOUT.hand;
  const n = state.player.hand.length;
  if (n === 0) return [];
  const total = H.cardW + (n - 1) * H.step;
  const startX = Math.min((VIEW.width - total) / 2, H.rightEdge - total);
  return state.player.hand.map((card, index) => {
    const selected = index === state.player.selected && state.phase === 'player';
    return {
      index,
      card,
      x: startX + index * H.step,
      y: H.y - (selected ? H.lift : 0),
      w: H.cardW,
      h: H.cardH,
      selected,
      rotation: selected ? 0 : (index - (n - 1) / 2) * 0.028,
    };
  });
}

function drawChainRow(ctx, state, opts) {
  const L = DUEL_LAYOUT.chain;
  const chain = state.player.chain;
  const n = chain.length;
  if (n === 0) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,210,74,0.25)';
    ctx.setLineDash([8, 8]);
    ctx.lineWidth = 2;
    roundRect(ctx, 392, 262, 240, 78, 14);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = 'rgba(255,243,214,0.55)';
    ctx.font = `800 24px ${FONTS.ui}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PLAY A CHAIN', 512, 302);
  } else {
    const total = n * L.cardW + (n - 1) * L.gap;
    const startX = (VIEW.width - total) / 2;
    for (let i = 0; i < n; i += 1) {
      const card = chain[i];
      const snap = chainSnap(opts.anim, card.uid, opts.now);
      drawCard(ctx, card, startX + i * (L.cardW + L.gap), L.y + snap.dy, L.cardW, L.cardH, {
        selected: false,
        alpha: snap.alpha,
        scale: snap.scale,
        showEffect: true,
      });
      if (i > 0 && cardsLink(chain[i - 1], card)) {
        const gx = startX + i * (L.cardW + L.gap) - L.gap / 2;
        ctx.save();
        ctx.strokeStyle = 'rgba(255,210,74,0.9)';
        ctx.lineWidth = 3;
        ctx.shadowColor = 'rgba(255,210,74,0.7)';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(gx, L.y + L.cardH / 2, 10, Math.PI * 0.2, Math.PI * 1.8);
        ctx.stroke();
        ctx.restore();
      }
    }
  }
  const ev = evaluateChain(chain, state);
  const text = ev.arithmetic;
  ctx.save();
  ctx.font = `900 ${DUEL_LAYOUT.arithmetic.size}px ${FONTS.ui}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.lineWidth = 6;
  ctx.strokeStyle = 'rgba(5,8,20,0.85)';
  ctx.strokeText(text, 512, DUEL_LAYOUT.arithmetic.y);
  ctx.fillStyle = chain.length > 0 ? COLORS.cream : 'rgba(255,243,214,0.6)';
  ctx.fillText(text, 512, DUEL_LAYOUT.arithmetic.y);
  ctx.restore();
}

function drawHand(ctx, state, opts) {
  const layout = handLayout(state);
  // Draw in hand order so a lifted selected card never covers the next card's cost or suit glyph.
  for (const item of layout) {
    const deal = dealOffset(opts.anim, item.index, opts.now);
    const flip = flipRotation(opts.anim, item.card.uid, opts.now);
    drawCard(ctx, item.card, item.x, item.y + deal.dy, item.w, item.h, {
      selected: item.selected,
      alpha: deal.alpha,
      scale: deal.scale,
      rotation: item.rotation + flip,
      showEffect: true,
    });
  }
}

function drawBaseline(ctx, state) {
  const y = DUEL_LAYOUT.baseline.y;
  // Player HP bar
  const x = 20;
  const w = 208;
  const h = 20;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = '#0b1226';
  ctx.fill();
  const ratio = Math.max(0, state.player.hp / state.player.maxHp);
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, '#16b9e8');
  grad.addColorStop(1, '#7ed957');
  ctx.save();
  roundRect(ctx, x, y, w, h, 10);
  ctx.clip();
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w * ratio, h);
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,210,74,0.7)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, w, h, 10);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 20px ${FONTS.ui}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`HP ${state.player.hp}/${state.player.maxHp}`, x + w / 2, y + h / 2 + 1);

  // Energy pips
  const pips = state.player.maxEnergy;
  for (let i = 0; i < pips; i += 1) {
    const cx = 250 + i * 27;
    const cy = y + 10;
    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.fillStyle = i < state.player.energy ? COLORS.gold : '#1a2140';
    ctx.fill();
    ctx.strokeStyle = i < state.player.energy ? '#fff1b0' : 'rgba(255,210,74,0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Deck / discard counts on the same baseline.
  ctx.font = `800 20px ${FONTS.ui}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'right';
  const cy = y + 10;
  const disc = `DISC ${state.player.discard.length}`;
  const deck = `DECK ${state.player.deck.length}`;
  const discW = ctx.measureText(disc).width;
  const deckW = ctx.measureText(deck).width;
  let rx = 1004;
  ctx.fillStyle = COLORS.cream;
  ctx.fillText(disc, rx, cy + 1);
  rx -= discW + 8;
  drawCardBack(ctx, rx - 14, cy - 9, 14, 18, { rotation: 0 });
  rx -= 14 + 18;
  ctx.fillStyle = COLORS.cream;
  ctx.fillText(deck, rx, cy + 1);
  rx -= deckW + 8;
  drawCardBack(ctx, rx - 14, cy - 9, 14, 18, { rotation: 0 });
}

function splitButtonLabel(label) {
  if (label.includes(', ')) {
    const idx = label.indexOf(', ');
    return [label.slice(0, idx), label.slice(idx + 2)];
  }
  if (label.includes(' — ')) {
    const idx = label.indexOf(' — ');
    return [label.slice(0, idx), label.slice(idx + 3)];
  }
  return [label, ''];
}

function drawActionButton(ctx, state) {
  const L = DUEL_LAYOUT.action;
  const label = primaryActionLabel(state);
  const [line1, line2] = splitButtonLabel(label);
  ctx.save();
  ctx.shadowColor = 'rgba(255,210,74,0.55)';
  ctx.shadowBlur = 18;
  const grad = ctx.createLinearGradient(L.x, L.y, L.x, L.y + L.h);
  grad.addColorStop(0, '#ffe680');
  grad.addColorStop(1, '#dfa128');
  ctx.fillStyle = grad;
  roundRect(ctx, L.x, L.y, L.w, L.h, 16);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#fff6cf';
  ctx.lineWidth = 2.5;
  roundRect(ctx, L.x + 1, L.y + 1, L.w - 2, L.h - 2, 15);
  ctx.stroke();
  ctx.fillStyle = '#1b1207';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let size = 22;
  ctx.font = `900 ${size}px ${FONTS.ui}`;
  while (ctx.measureText(line1).width > L.w - 18 && size > 20) {
    size -= 1;
    ctx.font = `900 ${size}px ${FONTS.ui}`;
  }
  ctx.fillText(line1, L.x + L.w / 2, L.y + (line2 ? 32 : 44));
  if (line2) {
    ctx.font = `800 21px ${FONTS.ui}`;
    ctx.fillText(line2, L.x + L.w / 2, L.y + 62);
  }
}

function drawTableProps(ctx) {
  // A brass perch and loose feathers in the lower-left margin.
  ctx.save();
  ctx.globalAlpha = 0.9;
  ctx.strokeStyle = '#b57a1e';
  ctx.fillStyle = '#b57a1e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(110, 592);
  ctx.lineTo(110, 500);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(110, 498, 42, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
  ctx.fillStyle = '#6b4310';
  ctx.beginPath();
  ctx.ellipse(110, 594, 44, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffd24a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(110, 592, 44, 9, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Hanging feathers
  const feathers = [
    [72, 466, '#16b9e8', -0.3],
    [110, 456, '#e44bd0', 0.05],
    [148, 466, '#7ed957', 0.3],
  ];
  for (const [fx, fy, color, rot] of feathers) {
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.75;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(8, 16, 6, 34, 0, 46);
    ctx.bezierCurveTo(-6, 34, -8, 16, 0, 0);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

export function drawDuel(ctx, state, opts = {}) {
  const anim = opts.anim ?? null;
  const now = opts.now ?? null;
  drawBackdrop(ctx, 'duel');
  drawTableProps(ctx);
  drawRivalBlock(ctx, state);
  drawBell(ctx, state);
  drawIntent(ctx, state);
  drawRelicChips(ctx, state);
  drawChainRow(ctx, state, { anim, now });
  drawHand(ctx, state, { anim, now });
  drawBaseline(ctx, state);
  drawActionButton(ctx, state);
}

export function actionButtonRect() {
  return { ...DUEL_LAYOUT.action };
}

export function bellRect() {
  const { cx, cy, r } = DUEL_LAYOUT.bell;
  return { x: cx - r, y: cy - r, w: r * 2, h: r * 2 };
}
