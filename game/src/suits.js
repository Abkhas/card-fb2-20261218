// The five suits: every suit has one hue and one drawn glyph, never text alone.
export const SUITS = [
  { id: 'crown', name: 'Crown', color: '#e44bd0', dark: '#68185f', light: '#ffb3f5', glyph: 'crown' },
  { id: 'feather', name: 'Feather', color: '#16b9e8', dark: '#0a4864', light: '#a9ecff', glyph: 'feather' },
  { id: 'key', name: 'Key', color: '#7ed957', dark: '#2c641d', light: '#d0ffad', glyph: 'key' },
  { id: 'moon', name: 'Moon', color: '#9b6dff', dark: '#392676', light: '#d8c7ff', glyph: 'moon' },
  { id: 'ember', name: 'Ember', color: '#ff5364', dark: '#741a29', light: '#ffb6be', glyph: 'flame' },
];

export const SUIT_COUNT = SUITS.length;

export function suitById(id) {
  return SUITS.find((suit) => suit.id === id) ?? SUITS[0];
}

export function suitIndex(id) {
  return SUITS.findIndex((suit) => suit.id === id);
}
