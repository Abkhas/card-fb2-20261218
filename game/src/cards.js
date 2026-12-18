// The 144-card catalogue. Every card has two ends (DUSK and DAWN); exactly one end is live.
import { SUITS } from './suits.js';

const RANKS = [
  'Acolyte', 'Broker', 'Cipher', 'Dancer', 'Envoy', 'Falconer', 'Gambit', 'Herald',
  'Illusionist', 'Jailer', 'Keeper', 'Lamplighter', 'Masker', 'Nightingale', 'Oracle',
  'Pilgrim', 'Quill', 'Rook', 'Sovereign', 'Thief', 'Usher', 'Vesper', 'Warden',
  'Xenial', 'Yeoman', 'Zealot', 'Augur', 'Baron', 'Countess',
];

const EFFECT_CYCLE = [
  { type: 'none', amount: 0 },
  { type: 'ward', amount: 3 },
  { type: 'draw', amount: 1 },
  { type: 'bell', amount: 1 },
  { type: 'heal', amount: 2 },
  { type: 'ward', amount: 4 },
  { type: 'none', amount: 0 },
  { type: 'draw', amount: 1 },
];

export const CARD_COUNT = 144;
export const END_NAMES = ['DUSK', 'DAWN'];

function buildCards() {
  const cards = [];
  for (let i = 0; i < CARD_COUNT; i += 1) {
    const suitA = i % SUITS.length;
    const rankIndex = Math.floor(i / SUITS.length);
    const suitB = (suitA + 1 + (rankIndex % 4)) % SUITS.length;
    const valueA = 1 + ((rankIndex * 3 + suitA * 2 + 1) % 9);
    const valueB = 1 + ((rankIndex * 5 + suitA * 4 + 3) % 9);
    const cost = 1 + (valueA + valueB >= 12 ? 1 : 0) + (Math.max(valueA, valueB) >= 8 ? 1 : 0);
    const effectA = EFFECT_CYCLE[(rankIndex + suitA * 2) % EFFECT_CYCLE.length];
    const effectB = EFFECT_CYCLE[(rankIndex * 3 + suitA + 4) % EFFECT_CYCLE.length];
    cards.push({
      id: i,
      name: `${SUITS[suitA].name} ${RANKS[rankIndex]}`,
      cost,
      rarity: cost === 3 ? 'grand' : cost === 2 ? 'fine' : 'plain',
      ends: [
        { suit: SUITS[suitA].id, value: valueA, effect: { ...effectA } },
        { suit: SUITS[suitB].id, value: valueB, effect: { ...effectB } },
      ],
    });
  }
  return cards;
}

export const CARD_DEFS = buildCards();

export function getCardDef(defId) {
  return CARD_DEFS[defId] ?? CARD_DEFS[0];
}

export function liveEnd(instance) {
  return getCardDef(instance.defId).ends[instance.live] ?? getCardDef(instance.defId).ends[0];
}

export function deadEnd(instance) {
  return getCardDef(instance.defId).ends[1 - instance.live] ?? getCardDef(instance.defId).ends[1];
}

export function cardCost(instance) {
  return getCardDef(instance.defId).cost;
}

export function createCardInstance(defId, live = 0, uid = null) {
  return { uid: uid ?? `c${defId}-${live}-${Math.floor(Math.random() * 1e9)}`, defId, live };
}

export function findCardDef(predicate) {
  return CARD_DEFS.find(predicate) ?? null;
}

export function findDefByLiveEnd(suit, value, end = 0) {
  return CARD_DEFS.find((card) => {
    const e = card.ends[end];
    return e.suit === suit && e.value === value;
  }) ?? null;
}

// The 18-card starter deck: four fixed anchor cards plus a spread of the catalogue.
export function starterDeckDefIds() {
  const anchors = [];
  const add = (predicate) => {
    const def = CARD_DEFS.find(predicate);
    if (def && !anchors.includes(def.id)) anchors.push(def.id);
  };
  // Crown Xenial (cost 2, live Crown 8, draw 1), Key Baron (cost 1, live Key 6, draw 1),
  // Key Lamplighter (cost 1, live Key 3, draw 1) and Ember Broker (cost 1, DUSK 4 / DAWN Feather 7).
  add((card) => card.name === 'Crown Xenial' && card.ends[0].value === 8);
  add((card) => card.name === 'Key Baron' && card.ends[0].value === 6);
  add((card) => card.name === 'Key Lamplighter' && card.ends[0].value === 3);
  add((card) => card.ends[0].suit === 'ember' && card.ends[0].value === 4 && card.ends[1].value === 7);
  const spread = [33, 2, 14, 21, 39, 46, 52, 58, 64, 71, 77, 83, 0, 1];
  const ids = anchors.slice();
  for (const id of spread) {
    if (ids.length >= 18) break;
    if (!ids.includes(id)) ids.push(id);
  }
  let cursor = 0;
  while (ids.length < 18) {
    if (!ids.includes(cursor)) ids.push(cursor);
    cursor += 1;
  }
  return ids.slice(0, 18);
}

export function describeEffect(effect) {
  if (!effect || effect.type === 'none') return '';
  if (effect.type === 'ward') return `+${effect.amount} ward`;
  if (effect.type === 'draw') return `draw ${effect.amount}`;
  if (effect.type === 'bell') return `bell -${effect.amount}`;
  if (effect.type === 'heal') return `heal ${effect.amount}`;
  return '';
}

export function effectShort(effect) {
  if (!effect || effect.type === 'none') return '';
  if (effect.type === 'ward') return `+${effect.amount} WARD`;
  if (effect.type === 'draw') return `DRAW ${effect.amount}`;
  if (effect.type === 'bell') return `BELL -${effect.amount}`;
  if (effect.type === 'heal') return `HEAL ${effect.amount}`;
  return '';
}
