// Chain arithmetic: adjacent live cards link on the same suit or values within 3.
// Every link adds the chain bonus; two equal live values trigger TWIN resonance.
import { CHAIN_LINK_BONUS, TWIN_BONUS } from './constants.js';
import { liveEnd } from './cards.js';
import { relicSum } from './relics.js';

export function cardsLink(a, b) {
  const ea = liveEnd(a);
  const eb = liveEnd(b);
  return ea.suit === eb.suit || Math.abs(ea.value - eb.value) <= 3;
}

export function chainLinkBonus(state) {
  return CHAIN_LINK_BONUS + (state ? relicSum(state.player.relics, 'chainBonus') : 0);
}

export function chainTwinBonus(state) {
  return TWIN_BONUS + (state ? relicSum(state.player.relics, 'twinBonus') : 0);
}

export function evaluateChain(chain, state = null) {
  const ends = chain.map((card) => liveEnd(card));
  const values = ends.map((end) => end.value);
  const sum = values.reduce((total, value) => total + value, 0);
  let links = 0;
  for (let i = 1; i < chain.length; i += 1) {
    if (cardsLink(chain[i - 1], chain[i])) links += 1;
  }
  const linkBonus = links * chainLinkBonus(state);
  const seen = new Set();
  let twin = false;
  for (const value of values) {
    if (seen.has(value)) twin = true;
    seen.add(value);
  }
  const twinBonus = twin ? chainTwinBonus(state) : 0;
  const total = sum + linkBonus + twinBonus;
  let arithmetic;
  if (chain.length === 0) {
    arithmetic = 'NO CHAIN';
  } else {
    const parts = values.map(String);
    if (links > 0) parts.push(`CHAIN +${linkBonus}`);
    if (twin) parts.push(`TWIN +${twinBonus}`);
    arithmetic = `${parts.join(' + ')} = ${total}`;
  }
  return { values, sum, links, linkBonus, twin, twinBonus, total, arithmetic, cards: chain.length };
}

export function bestPreviewChain(instances, extraDefId, state = null) {
  const pool = instances.slice();
  if (extraDefId !== null && extraDefId !== undefined) {
    pool.push({ uid: 'preview-extra', defId: extraDefId, live: 0 });
  }
  let best = { total: -1, arithmetic: 'NO CHAIN', values: [], cards: [] };
  const n = pool.length;
  const limit = Math.min(3, n);
  function walk(seq, used) {
    if (seq.length > 0) {
      const ev = evaluateChain(seq, state);
      const includesExtra = extraDefId === null || extraDefId === undefined || seq.some((c) => c.uid === 'preview-extra');
      if (includesExtra && ev.total > best.total) best = { ...ev, cards: seq.map((c) => c.uid) };
    }
    if (seq.length >= limit) return;
    for (let i = 0; i < n; i += 1) {
      if (used.has(i)) continue;
      used.add(i);
      seq.push(pool[i]);
      walk(seq, used);
      seq.pop();
      used.delete(i);
    }
  }
  walk([], new Set());
  return best;
}
