// Screenshot scenes. Each one runs the real campaign and duel rules forward with legal actions;
// no pixels or state are faked. The seed is fixed so every render is repeatable.
import { runBotCampaign, startDuel } from './campaign.js';
import { botDraftIndex, botPlayDuel } from './bot.js';
import { endPlayerTurn, flipCard, playCard, playCardByUid, primaryActionLabel, selectHandCard } from './duel.js';
import { cardCost } from './cards.js';
import { MAX_CHAIN } from './constants.js';
import { evaluateChain } from './chain.js';
import { evaluateContracts } from './contracts.js';

export const COVER_SEED = 92;

function findCard(state, defId, live) {
  return state.player.hand.find((card) => card.defId === defId && (live === undefined || card.live === live));
}

function playDef(state, defId, live) {
  const card = findCard(state, defId, live);
  if (!card) throw new Error(`shot: card ${defId} live ${live} not in hand`);
  const result = playCardByUid(state, card.uid);
  if (!result.ok) throw new Error(`shot: play ${defId} failed: ${result.reason}`);
  return result;
}

export function stageCover() {
  const run = runBotCampaign(COVER_SEED, { maxRivals: 3 });
  if (run.campaign.wins !== 3) throw new Error('shot: campaign did not reach Corva');
  const campaign = run.campaign;
  const state = startDuel(campaign);
  // Round 1: flip Feather Oracle to Ember 6, play Feather 7 + Ember 6 for 16.
  const oracleIndex = state.player.hand.findIndex((card) => card.defId === 71 && card.live === 0);
  if (oracleIndex === -1) throw new Error('shot: Feather Oracle not in opening hand');
  if (!flipCard(state, oracleIndex).ok) throw new Error('shot: flip failed');
  playDef(state, 21, 0);
  playDef(state, 71, 1);
  endPlayerTurn(state);
  // Round 2: hold and let the Bell fall to 2.
  endPlayerTurn(state);
  if (state.phase !== 'player' || state.round !== 3 || state.bell.value !== 2) {
    throw new Error('shot: cover did not reach round 3 Bell 2');
  }
  // Round 3: play the 8 + 6 + 3 chain, each card drawing one, keeping a full hand.
  playDef(state, 115, 0);
  playDef(state, 137, 0);
  playDef(state, 57, 0);
  const ev = evaluateChain(state.player.chain, state);
  if (ev.total !== 23 || ev.arithmetic !== '8 + 6 + 3 + CHAIN +6 = 23') {
    throw new Error(`shot: cover chain mismatch ${ev.arithmetic}`);
  }
  const selectIndex = state.player.hand.findIndex((card) => card.defId === 9 && card.live === 0);
  if (selectIndex === -1) throw new Error('shot: DAWN 7 card not in hand');
  selectHandCard(state, selectIndex);
  const label = primaryActionLabel(state);
  if (!label.startsWith('FLIP — DAWN 7 live')) throw new Error(`shot: cover label mismatch ${label}`);
  return { screen: 'duel', state, campaign };
}

export function stageTitle() {
  const run = runBotCampaign(COVER_SEED, { maxRivals: 3 });
  return { screen: 'title', campaign: run.campaign, state: run.lastState };
}

export function stageDraft() {
  const run = runBotCampaign(COVER_SEED, { maxRivals: 3 });
  const campaign = run.campaign;
  const state = startDuel(campaign);
  botPlayDuel(state);
  if (!state.result || state.result.outcome !== 'win' || !state.result.draft) {
    throw new Error('shot: draft duel was not won');
  }
  const selectedIndex = botDraftIndex(state);
  return { screen: 'draft', state, campaign, selectedIndex };
}

function losingLine(state) {
  let guard = 0;
  while (state.phase === 'player' && guard < 30) {
    guard += 1;
    // A weak but legal line: play at most two affordable cards without flipping, then end the turn.
    let played = 0;
    while (played < 2 && state.phase === 'player') {
      const idx = state.player.hand.findIndex((card) => cardCost(card) <= state.player.energy);
      if (idx === -1 || state.player.chain.length >= MAX_CHAIN) break;
      const res = playCard(state, idx);
      if (!res.ok) break;
      played += 1;
    }
    if (state.phase === 'player') endPlayerTurn(state);
  }
}

export function stageEnd() {
  // Real victory vs Madame Corva.
  const run = runBotCampaign(COVER_SEED, { maxRivals: 3 });
  const campaign = run.campaign;
  const winState = startDuel(campaign);
  botPlayDuel(winState);
  if (!winState.result || winState.result.outcome !== 'win') throw new Error('shot: Corva victory failed');
  winState.result.contracts = evaluateContracts(winState.rivalIndex, winState.result.stats, campaign.contractsDone);

  // Real defeat vs Captain Kestrel with the campaign deck after Corva.
  const run4 = runBotCampaign(COVER_SEED, { maxRivals: 4 });
  const campaign4 = run4.campaign;
  const lossState = startDuel(campaign4);
  losingLine(lossState);
  if (!lossState.result || lossState.result.outcome !== 'loss') throw new Error('shot: Kestrel defeat failed');
  return { screen: 'end', winState, lossState, campaign: campaign4 };
}

export function stageShot(name) {
  if (name === 'cover') return stageCover();
  if (name === 'title') return stageTitle();
  if (name === 'draft') return stageDraft();
  if (name === 'end') return stageEnd();
  return null;
}
