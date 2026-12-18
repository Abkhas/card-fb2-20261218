// Campaign state: twelve rivals in order, feathers, relics, drafted cards and contract seals.
import { MAX_RELICS, START_FEATHERS } from './constants.js';
import { starterDeckDefIds } from './cards.js';
import { shopOptions } from './relics.js';
import { getRival, RIVALS } from './rivals.js';
import { evaluateContracts } from './contracts.js';
import { createDuel } from './duel.js';
import { chooseDraft } from './draft.js';
import { botBuyRelics, botDraftIndex, botPlayDuel } from './bot.js';

export function createCampaign(seed = 1) {
  return {
    seed,
    rivalIndex: 0,
    feathers: START_FEATHERS,
    relics: [],
    deckDefIds: starterDeckDefIds(),
    contractsDone: [],
    wins: 0,
    totalScore: 0,
    history: [],
    market: shopOptions(seed, 0, []),
    lastDuel: null,
  };
}

export function startDuel(campaign) {
  const rivalIndex = Math.min(campaign.rivalIndex, RIVALS.length - 1);
  return createDuel({
    rivalIndex,
    seed: campaign.seed * 1009 + rivalIndex * 101 + 7,
    deckDefIds: campaign.deckDefIds,
    relics: campaign.relics,
    campaign,
  });
}

export function completeWin(campaign, state, draftIndex) {
  if (!state.result || state.result.outcome !== 'win') return { ok: false, reason: 'not a win' };
  const choice = chooseDraft(state, draftIndex);
  if (!choice.ok) return choice;
  const defId = choice.option.defId;
  campaign.deckDefIds.push(defId);
  campaign.feathers += state.result.feathers;
  const newContracts = evaluateContracts(state.rivalIndex, state.result.stats, campaign.contractsDone);
  campaign.contractsDone.push(...newContracts);
  state.result.contracts = newContracts;
  campaign.wins += 1;
  campaign.totalScore += state.player.points;
  campaign.history.push({
    rivalIndex: state.rivalIndex,
    rivalName: state.rival.name,
    outcome: 'win',
    grade: state.result.grade,
    score: state.result.score,
    rounds: state.result.rounds,
    hpLeft: state.result.hpLeft,
    draftDefId: defId,
    contracts: newContracts,
  });
  campaign.rivalIndex = Math.min(RIVALS.length, campaign.rivalIndex + 1);
  campaign.market = shopOptions(campaign.seed, campaign.rivalIndex, campaign.relics);
  campaign.lastDuel = state;
  return { ok: true, defId, newContracts };
}

export function recordLoss(campaign, state) {
  if (!state.result || state.result.outcome !== 'loss') return;
  campaign.history.push({
    rivalIndex: state.rivalIndex,
    rivalName: state.rival.name,
    outcome: 'loss',
    grade: state.result.grade,
    score: state.result.score,
    rounds: state.result.rounds,
    hpLeft: state.result.hpLeft,
    contracts: [],
  });
  campaign.lastDuel = state;
}

export function runBotCampaign(seed = 1, { maxRivals = RIVALS.length, stopOnLoss = true } = {}) {
  const campaign = createCampaign(seed);
  const results = [];
  let lastState = null;
  for (let step = 0; step < maxRivals && campaign.rivalIndex < RIVALS.length; step += 1) {
    botBuyRelics(campaign);
    const state = startDuel(campaign);
    botPlayDuel(state);
    lastState = state;
    if (!state.result || state.result.outcome !== 'win') {
      recordLoss(campaign, state);
      results.push({
        rivalIndex: state.rivalIndex,
        rivalName: state.rival.name,
        outcome: state.result?.outcome ?? 'unknown',
        grade: state.result?.grade ?? '-',
        score: state.result?.score ?? '-',
        rounds: state.round,
        hpLeft: state.player.hp,
        relics: campaign.relics.slice(),
        deckSize: campaign.deckDefIds.length,
      });
      if (stopOnLoss) break;
      break;
    }
    const draftIndex = botDraftIndex(state);
    completeWin(campaign, state, draftIndex);
    results.push({
      rivalIndex: state.rivalIndex,
      rivalName: state.rival.name,
      outcome: 'win',
      grade: state.result.grade,
      score: state.result.score,
      rounds: state.result.rounds,
      hpLeft: state.result.hpLeft,
      featherGain: state.result.feathers,
      draftDefId: state.result.chosenCard,
      contracts: state.result.contracts.slice(),
      relics: campaign.relics.slice(),
      deckSize: campaign.deckDefIds.length,
    });
  }
  return { campaign, results, lastState };
}

export function nextRival(campaign) {
  return getRival(Math.min(campaign.rivalIndex, RIVALS.length - 1));
}
