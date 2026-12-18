// Reward draft: three real catalogue cards, each with a real preview chain from the current deck.
import { CARD_DEFS, getCardDef, liveEnd } from './cards.js';
import { bestPreviewChain, evaluateChain } from './chain.js';
import { draftOptionsFor } from './rivals.js';

export function buildDraftOptions(rivalIndex, deckInstances, state = null) {
  return draftOptionsFor(rivalIndex).map((defId, index) => {
    const def = getCardDef(defId);
    const preview = bestPreviewChain(deckInstances, defId, state);
    const live = def.ends[0];
    return {
      index,
      defId,
      name: def.name,
      cost: def.cost,
      live,
      dead: def.ends[1],
      preview,
    };
  });
}

export function draftStrength(defId, deckDefIds = []) {
  const def = CARD_DEFS[defId];
  if (!def) return 0;
  const live = def.ends[0];
  const dead = def.ends[1];
  let score = Math.max(live.value, dead.value) * 1.1 + (live.value + dead.value) * 0.25 - def.cost * 1.2;
  const sameSuit = deckDefIds.filter((id) => CARD_DEFS[id]?.ends[0].suit === live.suit).length;
  const sameValue = deckDefIds.filter((id) => CARD_DEFS[id]?.ends[0].value === live.value).length;
  score += sameSuit * 0.5 + sameValue * 1.4;
  if (live.effect.type === 'ward') score += 1.2;
  if (live.effect.type === 'draw') score += 1.5;
  if (live.effect.type === 'heal') score += 0.8;
  if (live.effect.type === 'bell') score -= 0.6;
  return score;
}

export function pickBestDraft(options, deckDefIds = []) {
  let bestIndex = 0;
  let bestScore = -Infinity;
  options.forEach((option, index) => {
    const score = draftStrength(option.defId, deckDefIds);
    if (score > bestScore) {
      bestScore = score;
      bestIndex = index;
    }
  });
  return bestIndex;
}

export function chooseDraft(state, index) {
  if (!state.result || !state.result.draft) return { ok: false, reason: 'no draft' };
  const option = state.result.draft.options[index];
  if (!option) return { ok: false, reason: 'bad draft index' };
  state.result.draft.chosen = index;
  state.result.chosenCard = option.defId;
  return { ok: true, option };
}

export function previewForDraft(state, index) {
  const option = state.result?.draft?.options?.[index];
  if (!option) return null;
  return option.preview;
}

export { evaluateChain, liveEnd };
