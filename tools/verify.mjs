// Verifies the true scale counts, the greedy bot's 12/12 campaign and the real cover/draft states.
import { CARD_DEFS, getCardDef, liveEnd } from '../game/src/cards.js';
import { RIVALS } from '../game/src/rivals.js';
import { CONTRACTS } from '../game/src/contracts.js';
import { RELIC_DEFS } from '../game/src/relics.js';
import { SUIT_COUNT } from '../game/src/suits.js';
import { runBotCampaign } from '../game/src/campaign.js';
import { stageCover, stageDraft, stageEnd } from '../game/src/shots.js';
import { evaluateChain } from '../game/src/chain.js';
import { primaryActionLabel } from '../game/src/duel.js';

function check(condition, message) {
  if (!condition) {
    console.error('FAIL:', message);
    process.exitCode = 1;
  }
}

check(CARD_DEFS.length === 144, `card count ${CARD_DEFS.length} !== 144`);
check(RIVALS.length === 12, `rival count ${RIVALS.length} !== 12`);
check(CONTRACTS.length === 36, `contract count ${CONTRACTS.length} !== 36`);
check(RELIC_DEFS.length === 24, `relic count ${RELIC_DEFS.length} !== 24`);
check(SUIT_COUNT === 5, `suit count ${SUIT_COUNT} !== 5`);

console.log(`COUNTS cards=${CARD_DEFS.length} rivals=${RIVALS.length} contracts=${CONTRACTS.length} relics=${RELIC_DEFS.length} suits=${SUIT_COUNT}`);

const seed = 92;
const run = runBotCampaign(seed);
for (const r of run.results) {
  console.log(`R${r.rivalIndex + 1} ${r.rivalName}: ${r.outcome.toUpperCase()} grade ${r.grade} score ${r.score} rounds ${r.rounds} hp ${r.hpLeft}`);
}
check(run.campaign.wins === 12, `bot wins ${run.campaign.wins}/12`);
check(run.campaign.deckDefIds.length === 30, `final deck ${run.campaign.deckDefIds.length}`);
console.log(`BOT ${run.campaign.wins}/12 seed ${seed} totalScore ${run.campaign.totalScore} feathers ${run.campaign.feathers} contracts ${run.campaign.contractsDone.length}/36`);
console.log('RELICS', run.campaign.relics.join(', '));
console.log('FINAL DECK:');
for (const defId of run.campaign.deckDefIds) {
  const def = getCardDef(defId);
  console.log(`  ${defId} ${def.name} cost ${def.cost} DUSK ${def.ends[0].suit} ${def.ends[0].value} / DAWN ${def.ends[1].suit} ${def.ends[1].value}`);
}

// Multi-seed robustness check.
for (const s of [1, 2, 3, 4, 5]) {
  const other = runBotCampaign(s);
  check(other.campaign.wins === 12, `bot seed ${s} wins ${other.campaign.wins}/12`);
  console.log(`SEED ${s}: BOT ${other.campaign.wins}/12 contracts ${other.campaign.contractsDone.length}/36`);
}

const cover = stageCover();
const coverEv = evaluateChain(cover.state.player.chain, cover.state);
check(cover.state.round === 3, 'cover round');
check(cover.state.bell.value === 2, 'cover bell');
check(coverEv.arithmetic === '8 + 6 + 3 + CHAIN +6 = 23', `cover chain ${coverEv.arithmetic}`);
check(primaryActionLabel(cover.state).startsWith('FLIP — DAWN 7 live'), 'cover action label');
check(cover.state.player.energy === 1, 'cover energy');
check(cover.state.player.hand.length === 6, 'cover hand size');
console.log(`COVER round=${cover.state.round} bell=${cover.state.bell.value} chain="${coverEv.arithmetic}" label="${primaryActionLabel(cover.state)}" energy=${cover.state.player.energy}/${cover.state.player.maxEnergy} hand=${cover.state.player.hand.length} hp=${cover.state.player.hp}/${cover.state.player.maxHp} rivalHp=${cover.state.rival.hp}/${cover.state.rival.maxHp} score=${cover.state.player.points}:${cover.state.rival.points}`);

const draft = stageDraft();
check(draft.state.result.draft.options.length === 3, 'draft options');
check(draft.state.result.draft.options[0].preview.arithmetic === '7 + 7 + 4 + CHAIN +6 + TWIN +4 = 28', 'draft preview');
console.log(`DRAFT options=${draft.state.result.draft.options.map((o) => `${o.name} [${o.preview.arithmetic}]`).join(' | ')}`);

const end = stageEnd();
check(end.winState.result.outcome === 'win' && end.winState.result.grade === 'S', 'victory panel');
check(end.lossState.result.outcome === 'loss' && end.lossState.result.keyCards.length >= 2, 'defeat panel');
console.log(`END win=${end.winState.result.grade} ${end.winState.result.score} loss=${end.lossState.result.grade} ${end.lossState.result.score} key="${end.lossState.result.keyCards[0]}"`);

if (!process.exitCode) console.log('VERIFY OK');
