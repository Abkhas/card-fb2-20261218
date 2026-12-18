// The 24 priced relics. Four can be equipped; each one changes a real number in the duel.
export const RELIC_COUNT = 24;

export const RELIC_DEFS = [
  { id: 'monocle', name: 'Monocle', price: 3, effect: { type: 'flipWard', amount: 3 }, desc: 'First FLIP each turn: +3 ward.' },
  { id: 'spare-monocle', name: 'Spare Monocle', price: 4, effect: { type: 'flipWard', amount: 4 }, desc: 'First FLIP each turn: +4 ward.' },
  { id: 'thimble', name: 'Thimble', price: 2, effect: { type: 'turnWard', amount: 2 }, desc: 'Start of turn: +2 ward.' },
  { id: 'copper-thimble', name: 'Copper Thimble', price: 3, effect: { type: 'turnWard', amount: 3 }, desc: 'Start of turn: +3 ward.' },
  { id: 'plumed-fan', name: 'Plumed Fan', price: 5, effect: { type: 'chainBonus', amount: 1 }, desc: 'Each chain link: +1 more.' },
  { id: 'grand-plume', name: 'Grand Plume', price: 6, effect: { type: 'chainBonus', amount: 2 }, desc: 'Each chain link: +2 more.' },
  { id: 'brass-perch', name: 'Brass Perch', price: 3, effect: { type: 'twinBonus', amount: 2 }, desc: 'TWIN resonance: +2 more.' },
  { id: 'twin-locket', name: 'Twin Locket', price: 4, effect: { type: 'twinBonus', amount: 3 }, desc: 'TWIN resonance: +3 more.' },
  { id: 'bell-key', name: 'Bell Key', price: 4, effect: { type: 'ringThreshold', amount: 1 }, desc: 'RING at Bell 4 or less.' },
  { id: 'master-key', name: 'Master Key', price: 6, effect: { type: 'ringThreshold', amount: 2 }, desc: 'RING at Bell 5 or less.' },
  { id: 'magpie-button', name: 'Magpie Button', price: 2, effect: { type: 'purseBonus', amount: 2 }, desc: 'Purse deals +2.' },
  { id: 'gilded-purse', name: 'Gilded Purse', price: 4, effect: { type: 'purseBonus', amount: 4 }, desc: 'Purse deals +4.' },
  { id: 'gilded-quill', name: 'Gilded Quill', price: 6, effect: { type: 'energy', amount: 1 }, desc: '+1 energy each turn.' },
  { id: 'brass-quill', name: 'Brass Quill', price: 6, effect: { type: 'energy', amount: 1 }, desc: '+1 energy each turn.' },
  { id: 'silver-whistle', name: 'Silver Whistle', price: 4, effect: { type: 'handSize', amount: 1 }, desc: 'Draw to 7 cards.' },
  { id: 'velvet-pouch', name: 'Velvet Pouch', price: 5, effect: { type: 'handSize', amount: 1 }, desc: 'Draw to 7 cards.' },
  { id: 'velvet-glove', name: 'Velvet Glove', price: 4, effect: { type: 'baitBonus', amount: 3 }, desc: '+3 damage when bait is broken.' },
  { id: 'iron-gauntlet', name: 'Iron Gauntlet', price: 5, effect: { type: 'baitBonus', amount: 5 }, desc: '+5 damage when bait is broken.' },
  { id: 'cage-latch', name: 'Cage Latch', price: 3, effect: { type: 'startWard', amount: 4 }, desc: 'Start each duel with +4 ward.' },
  { id: 'owl-lens', name: 'Owl Lens', price: 4, effect: { type: 'startWard', amount: 6 }, desc: 'Start each duel with +6 ward.' },
  { id: 'hush-bell', name: 'Hush Bell', price: 3, effect: { type: 'ringHeal', amount: 2 }, desc: 'Purse heals +2 more.' },
  { id: 'swan-feather', name: 'Swan Feather', price: 4, effect: { type: 'ringHeal', amount: 4 }, desc: 'Purse heals +4 more.' },
  { id: 'moth-brooch', name: 'Moth Brooch', price: 3, effect: { type: 'drawOnFlip', amount: 1 }, desc: 'First FLIP each turn: draw 1.' },
  { id: 'rook-ring', name: 'Rook Ring', price: 4, effect: { type: 'ringWard', amount: 4 }, desc: 'RING grants +4 ward.' },
];

export function getRelic(relicId) {
  return RELIC_DEFS.find((relic) => relic.id === relicId) ?? null;
}

export function relicSum(relicIds, type) {
  let total = 0;
  for (const id of relicIds ?? []) {
    const relic = getRelic(id);
    if (relic && relic.effect.type === type) total += relic.effect.amount;
  }
  return total;
}

export function relicById(relicId) {
  return getRelic(relicId);
}

const CORE_SHOP = ['monocle', 'thimble', 'bell-key', 'gilded-quill'];
const SHOP_ROTATION = [
  'plumed-fan', 'brass-perch', 'velvet-glove', 'magpie-button',
  'silver-whistle', 'cage-latch', 'hush-bell', 'moth-brooch',
  'spare-monocle', 'copper-thimble', 'twin-locket', 'gilded-purse',
  'rook-ring', 'iron-gauntlet', 'swan-feather', 'gilded-quill',
  'master-key', 'grand-plume', 'velvet-pouch', 'brass-quill',
];

// Four priced chips for the market: core upgrades first, then a deterministic rotation.
export function shopOptions(seed, rivalIndex, owned = []) {
  const ownedSet = new Set(owned);
  const options = [];
  for (const id of CORE_SHOP) {
    if (!ownedSet.has(id) && !options.includes(id)) options.push(id);
  }
  const offset = Math.abs((seed * 7 + rivalIndex * 5) % SHOP_ROTATION.length);
  for (let i = 0; i < SHOP_ROTATION.length && options.length < 4; i += 1) {
    const id = SHOP_ROTATION[(offset + i) % SHOP_ROTATION.length];
    if (!ownedSet.has(id) && !options.includes(id)) options.push(id);
  }
  return options.slice(0, 4);
}

export function buyRelic(campaign, relicId) {
  const relic = getRelic(relicId);
  if (!relic) return { ok: false, reason: 'unknown relic' };
  if (campaign.relics.includes(relicId)) return { ok: false, reason: 'already owned' };
  if (campaign.relics.length >= 4) return { ok: false, reason: 'four relics equipped' };
  if (campaign.feathers < relic.price) return { ok: false, reason: 'not enough feathers' };
  campaign.feathers -= relic.price;
  campaign.relics.push(relicId);
  campaign.market = shopOptions(campaign.seed, campaign.rivalIndex, campaign.relics);
  return { ok: true, relic };
}
