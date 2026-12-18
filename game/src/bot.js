// Greedy bot: reads the bait, flips to break it, searches the best chain, rings the Bell
// at the right moment, drafts the strongest card and buys the strongest affordable relic.
import { MAX_CHAIN, RING_THRESHOLD } from './constants.js';
import { cardCost, liveEnd } from './cards.js';
import { getRelic, shopOptions, buyRelic, relicSum } from './relics.js';
import { evaluateChain } from './chain.js';
import { bellThreshold, canRing, purseDamage, ringSuccess } from './bell.js';
import { allDeckInstances, endPlayerTurn, flipCard, playCardByUid, ringBell } from './duel.js';
import { pickBestDraft } from './draft.js';

function effectValue(effect, state) {
  if (!effect || effect.type === 'none') return 0;
  const player = state.player;
  if (effect.type === 'ward') return effect.amount * 1.15;
  if (effect.type === 'heal') return Math.min(effect.amount, player.maxHp - player.hp) * 1.2;
  if (effect.type === 'draw') return effect.amount * 2.0;
  if (effect.type === 'bell') {
    const after = state.bell.value - effect.amount;
    if (after <= 0) return -8;
    if (after <= bellThreshold(state)) return 1.5;
    return 0.4;
  }
  return 0;
}

function scoreSequence(seq, state, opts) {
  if (seq.length === 0) return { score: 0, ev: evaluateChain([], state), damage: 0, effectScore: 0 };
  const ev = evaluateChain(seq, state);
  const baitBroken = opts.baitBroken;
  const baitBonus = relicSum(state.player.relics, 'baitBonus');
  const blow = baitBroken ? ev.total + baitBonus : Math.floor(ev.total / 2);
  const ward = state.rival.ward + (baitBroken ? 0 : state.rival.intent.baitWard);
  let damage = Math.max(0, blow - ward);
  let lethal = false;
  if (damage >= state.rival.hp) {
    damage = state.rival.hp;
    lethal = true;
  }
  let effectScore = 0;
  for (const card of seq) effectScore += effectValue(liveEnd(card).effect, state);
  let score = damage + effectScore + (lethal ? 1000 : 0);
  if (!baitBroken) score -= 1.5;
  return { score, ev, damage, effectScore, lethal };
}

function bestChain(hand, state, energy, opts) {
  let best = { seq: [], ...scoreSequence([], state, opts) };
  const n = hand.length;
  const maxLen = Math.min(MAX_CHAIN, n);
  function walk(seq, used, cost) {
    if (seq.length > 0) {
      const result = scoreSequence(seq, state, opts);
      if (result.score > best.score) best = { seq: seq.slice(), ...result };
    }
    if (seq.length >= maxLen) return;
    for (let i = 0; i < n; i += 1) {
      if (used.has(i)) continue;
      const card = hand[i];
      const c = cardCost(card);
      if (cost + c > energy) continue;
      used.add(i);
      seq.push(card);
      walk(seq, used, cost + c);
      seq.pop();
      used.delete(i);
    }
  }
  walk([], new Set(), 0);
  return best;
}

function flipPreview(hand, index) {
  const copy = hand.map((card, i) => (i === index ? { ...card, live: 1 - card.live } : card));
  return copy;
}

function chooseFlip(state) {
  if (state.player.flipsThisTurn > 0 || state.player.hand.length === 0) return null;
  const hand = state.player.hand;
  const energy = state.player.energy;
  const baseline = bestChain(hand, state, energy, { baitBroken: false });
  let bestIndex = -1;
  let bestScore = baseline.score;
  for (let i = 0; i < hand.length; i += 1) {
    const flipped = flipPreview(hand, i);
    const plan = bestChain(flipped, state, energy, { baitBroken: true });
    const flipWard = relicSum(state.player.relics, 'flipWard');
    const drawBonus = relicSum(state.player.relics, 'drawOnFlip') * 1.5;
    const score = plan.score + flipWard * 1.15 + drawBonus;
    if (score > bestScore) {
      bestScore = score;
      bestIndex = i;
    }
  }
  if (bestIndex === -1) {
    // Breaking bait is still worth a free flip on a spare card when the hand has one.
    if (hand.length >= 2) {
      let worst = 0;
      let worstCost = -1;
      for (let i = 0; i < hand.length; i += 1) {
        const c = cardCost(hand[i]);
        if (c > worstCost) {
          worstCost = c;
          worst = i;
        }
      }
      bestIndex = worst;
    } else {
      return null;
    }
  }
  return bestIndex;
}

function shouldReserveRing(state) {
  if (state.player.energy < 1) return false;
  if (!ringSuccess(state)) return false;
  // If a chain can already kill the rival without the ring, keep the energy for the chain.
  const flipIdx = chooseFlip(state);
  const hand = flipIdx === null ? state.player.hand : flipPreview(state.player.hand, flipIdx);
  const plan = bestChain(hand, state, state.player.energy - 1, { baitBroken: true });
  return !(plan.damage >= state.rival.hp);
}

export function botPlayTurn(state) {
  if (state.phase !== 'player') return state;
  let guard = 0;
  while (state.phase === 'player' && guard < 40) {
    guard += 1;
    const reserveRing = shouldReserveRing(state);
    const flipIdx = chooseFlip(state);
    if (flipIdx !== null) {
      flipCard(state, flipIdx);
    }
    if (state.phase !== 'player') break;
    const available = Math.max(0, state.player.energy - (reserveRing ? 1 : 0));
    const plan = bestChain(state.player.hand, state, available, { baitBroken: state.player.flipsThisTurn > 0 });
    if (plan.seq.length > 0) {
      for (const card of plan.seq) {
        if (state.phase !== 'player') break;
        playCardByUid(state, card.uid);
      }
    }
    if (state.phase !== 'player') break;
    if (canRing(state) && ringSuccess(state) && state.player.energy >= 1) {
      ringBell(state);
      break;
    }
    endPlayerTurn(state);
    break;
  }
  return state;
}

export function botPlayDuel(state, maxTurns = 60) {
  let turns = 0;
  while (state.phase === 'player' && turns < maxTurns) {
    botPlayTurn(state);
    turns += 1;
  }
  return state;
}

export function botDraftIndex(state) {
  if (!state.result || !state.result.draft) return 0;
  const deckDefIds = allDeckInstances(state).map((card) => card.defId);
  return pickBestDraft(state.result.draft.options, deckDefIds);
}

const CORE_ORDER = ['thimble', 'monocle', 'bell-key', 'gilded-quill'];
const RELIC_PRIORITY = [
  'gilded-quill', 'brass-quill', 'plumed-fan', 'grand-plume', 'bell-key', 'master-key',
  'monocle', 'spare-monocle', 'thimble', 'copper-thimble', 'owl-lens', 'cage-latch',
  'velvet-glove', 'iron-gauntlet', 'brass-perch', 'twin-locket', 'silver-whistle',
  'velvet-pouch', 'gilded-purse', 'magpie-button', 'hush-bell', 'swan-feather',
  'rook-ring', 'moth-brooch',
];

function relicPriority(id) {
  const idx = RELIC_PRIORITY.indexOf(id);
  return idx === -1 ? 999 : idx;
}

export function botBuyRelics(campaign) {
  let bought = 0;
  let guard = 0;
  while (campaign.relics.length < 4 && guard < 8) {
    guard += 1;
    const options = shopOptions(campaign.seed, campaign.rivalIndex, campaign.relics);
    const coreLeft = CORE_ORDER.filter((id) => !campaign.relics.includes(id));
    if (coreLeft.length > 0) {
      const nextCore = coreLeft[0];
      if (options.includes(nextCore)) {
        const relic = getRelic(nextCore);
        if (relic && campaign.feathers >= relic.price) {
          if (buyRelic(campaign, nextCore).ok) {
            bought += 1;
            continue;
          }
        }
        break;
      }
    }
    const affordable = options
      .map((id) => getRelic(id))
      .filter((relic) => relic && campaign.feathers >= relic.price)
      .sort((a, b) => relicPriority(a.id) - relicPriority(b.id));
    if (affordable.length === 0) break;
    if (!buyRelic(campaign, affordable[0].id).ok) break;
    bought += 1;
  }
  return bought;
}

export { RING_THRESHOLD, bellThreshold, purseDamage };
