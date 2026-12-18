// The twelve named rivals of the Gilded Aviary, their telegraphed intents and their faces.
export const RIVAL_COUNT = 12;

export const RIVALS = [
  {
    id: 'brass-finch', name: 'The Brass Finch', short: 'FINCH', title: 'Clockwork Courier',
    hp: 76, bellStart: 8, startWard: 0, handCount: 5,
    accent: '#f0b44a', accent2: '#6e3d12',
    intents: [
      { baitWard: 4, thenDamage: 9 },
      { baitWard: 5, thenDamage: 10 },
    ],
    portrait: { skin: '#d9a066', hair: '#4a2c18', hat: 'cap', accessory: 'goggles', scarf: true, beard: false, moustache: false, beautyMark: false, eye: '#2a1a12', bg: '#3a2610' },
  },
  {
    id: 'lady-wren', name: 'Lady Wren', short: 'WREN', title: 'Thimble Spy',
    hp: 84, bellStart: 8, startWard: 0, handCount: 5,
    accent: '#7ed957', accent2: '#245c1b',
    intents: [
      { baitWard: 5, thenDamage: 10 },
      { baitWard: 6, thenDamage: 11 },
    ],
    portrait: { skin: '#f0c9a0', hair: '#6b3d22', hat: 'hood', accessory: 'none', scarf: true, beard: false, moustache: false, beautyMark: true, eye: '#3a2a1a', bg: '#14331a' },
  },
  {
    id: 'owl-notary', name: 'The Owl Notary', short: 'NOTARY', title: 'Ledger Keeper',
    hp: 92, bellStart: 8, startWard: 2, handCount: 5,
    accent: '#9b6dff', accent2: '#33216e',
    intents: [
      { baitWard: 6, thenDamage: 11 },
      { baitWard: 7, thenDamage: 12 },
    ],
    portrait: { skin: '#c98e6b', hair: '#2a2430', hat: 'top', accessory: 'spectacles', scarf: false, beard: true, moustache: true, beautyMark: false, eye: '#1a1420', bg: '#241a48' },
  },
  {
    id: 'madame-corva', name: 'Madame Corva', short: 'CORVA', title: 'Magpie Matron',
    hp: 100, bellStart: 6, startWard: 2, handCount: 5,
    accent: '#16b9e8', accent2: '#0b4b66',
    intents: [
      { baitWard: 7, thenDamage: 12 },
      { baitWard: 8, thenDamage: 13 },
    ],
    portrait: { skin: '#f2d0b4', hair: '#15121c', hat: 'wide', accessory: 'monocle', scarf: true, beard: false, moustache: false, beautyMark: true, eye: '#1b2a3a', bg: '#0d3146' },
  },
  {
    id: 'captain-kestrel', name: 'Captain Kestrel', short: 'KESTREL', title: 'Storm Falconer',
    hp: 108, bellStart: 8, startWard: 2, handCount: 5,
    accent: '#ff8a3d', accent2: '#6e2f0e',
    intents: [
      { baitWard: 8, thenDamage: 13 },
      { baitWard: 9, thenDamage: 14 },
    ],
    portrait: { skin: '#b97850', hair: '#2a1a14', hat: 'tricorn', accessory: 'eyepatch', scarf: true, beard: true, moustache: true, beautyMark: false, eye: '#201410', bg: '#3b1a0c' },
  },
  {
    id: 'plumed-count', name: 'The Plumed Count', short: 'COUNT', title: 'Peacock Duelist',
    hp: 116, bellStart: 8, startWard: 3, handCount: 5,
    accent: '#e44bd0', accent2: '#61165a',
    intents: [
      { baitWard: 8, thenDamage: 14 },
      { baitWard: 9, thenDamage: 15 },
    ],
    portrait: { skin: '#e8c2a2', hair: '#1c1824', hat: 'plume', accessory: 'monocle', scarf: true, beard: false, moustache: true, beautyMark: false, eye: '#2a1a2a', bg: '#3a1238' },
  },
  {
    id: 'sister-starling', name: 'Sister Starling', short: 'STARLING', title: 'Choir Keeper',
    hp: 124, bellStart: 8, startWard: 3, handCount: 5,
    accent: '#ffd24a', accent2: '#6b4a12',
    intents: [
      { baitWard: 9, thenDamage: 14 },
      { baitWard: 9, thenDamage: 15 },
    ],
    portrait: { skin: '#f4d8c0', hair: '#8a5a34', hat: 'veil', accessory: 'none', scarf: true, beard: false, moustache: false, beautyMark: false, eye: '#2a2018', bg: '#3a2e12' },
  },
  {
    id: 'iron-heron', name: 'The Iron Heron', short: 'HERON', title: 'Foundry Warden',
    hp: 128, bellStart: 8, startWard: 4, handCount: 5,
    accent: '#6fb7c9', accent2: '#1e4a58',
    intents: [
      { baitWard: 9, thenDamage: 15 },
      { baitWard: 10, thenDamage: 16 },
    ],
    portrait: { skin: '#8a5a3c', hair: '#1c1a1c', hat: 'helmet', accessory: 'goggles', scarf: false, beard: true, moustache: true, beautyMark: false, eye: '#141418', bg: '#18323a' },
  },
  {
    id: 'mademoiselle-vireo', name: 'Mademoiselle Vireo', short: 'VIREO', title: 'Masked Soprano',
    hp: 136, bellStart: 8, startWard: 4, handCount: 5,
    accent: '#ff5364', accent2: '#6b1a24',
    intents: [
      { baitWard: 9, thenDamage: 14 },
      { baitWard: 10, thenDamage: 15 },
    ],
    portrait: { skin: '#f0c8a8', hair: '#3a1c2a', hat: 'circlet', accessory: 'mask', scarf: true, beard: false, moustache: false, beautyMark: true, eye: '#2a1820', bg: '#3c141c' },
  },
  {
    id: 'raven-assessor', name: 'The Raven Assessor', short: 'RAVEN', title: 'Tax Collector',
    hp: 144, bellStart: 8, startWard: 5, handCount: 5,
    accent: '#8d7bff', accent2: '#2e286b',
    intents: [
      { baitWard: 10, thenDamage: 15 },
      { baitWard: 11, thenDamage: 16 },
    ],
    portrait: { skin: '#d8b090', hair: '#18161e', hat: 'top', accessory: 'spectacles', scarf: false, beard: false, moustache: true, beautyMark: false, eye: '#18141e', bg: '#201c44' },
  },
  {
    id: 'swan-regent', name: 'The Swan Regent', short: 'REGENT', title: 'Gilded Tyrant',
    hp: 144, bellStart: 8, startWard: 5, handCount: 5,
    accent: '#fff0c2', accent2: '#6b5a2a',
    intents: [
      { baitWard: 11, thenDamage: 15 },
      { baitWard: 12, thenDamage: 16 },
    ],
    portrait: { skin: '#f6dfcf', hair: '#e8e2d8', hat: 'crown', accessory: 'none', scarf: true, beard: false, moustache: false, beautyMark: true, eye: '#3a3030', bg: '#3a3424' },
  },
  {
    id: 'nightingale', name: 'The Nightingale', short: 'NIGHTINGALE', title: 'The Gilded Nightingale',
    hp: 156, bellStart: 8, startWard: 6, handCount: 5,
    accent: '#ff6bb5', accent2: '#6b1e4a',
    intents: [
      { baitWard: 12, thenDamage: 16 },
      { baitWard: 13, thenDamage: 17 },
    ],
    portrait: { skin: '#e6b28a', hair: '#241820', hat: 'wide', accessory: 'mask', scarf: true, beard: false, moustache: false, beautyMark: true, eye: '#2a1822', bg: '#3a1230' },
  },
];

export function getRival(index) {
  return RIVALS[Math.max(0, Math.min(RIVALS.length - 1, index))];
}

export function chooseRivalIntent(rival, roundIndex) {
  return rival.intents[Math.abs(roundIndex) % rival.intents.length];
}

// Three reward cards offered after each rival falls. Corva's table is tuned for the draft shot.
export const DRAFT_TABLE = [
  [6, 20, 30],
  [51, 9, 44],
  [14, 25, 54],
  [99, 6, 51],
  [36, 44, 65],
  [81, 89, 16],
  [126, 134, 43],
  [32, 52, 70],
  [141, 96, 59],
  [104, 111, 23],
  [68, 113, 78],
  [48, 93, 138],
];

export function draftOptionsFor(rivalIndex) {
  return (DRAFT_TABLE[rivalIndex] ?? DRAFT_TABLE[0]).slice();
}
