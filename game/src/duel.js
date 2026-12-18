// The duel engine: deck, hand, chain, flip, rival intent, Bell, win and loss.
// Every screenshot state is produced by these legal actions.
import {
  BASE_ENERGY,
  BASE_HP,
  FEATHERS_PER_WIN,
  HAND_SIZE,
  MAX_CHAIN,
  OVERTOLL_DAMAGE,
  OVERTOLL_WARD,
  RIVAL_PURSE_HEAL,
  RIVAL_PURSE_POINTS,
  RIVAL_PURSE_WARD,
} from './constants.js';
import { createRandom, shuffle } from './random.js';
import { cardCost, createCardInstance, deadEnd, END_NAMES, liveEnd, starterDeckDefIds } from './cards.js';
import { relicSum } from './relics.js';
import { getRival } from './rivals.js';
import { evaluateChain } from './chain.js';
import { intentForRound, intentLines, resolveBlow } from './intent.js';
import { bellThreshold, canRing, overtollPenalty, purseDamage, purseHeal, ringSuccess, tollBell } from './bell.js';
import { buildDraftOptions } from './draft.js';

let uidSeed = 0;
function nextUid() {
  uidSeed += 1;
  return `card-${uidSeed}`;
}

export function allDeckInstances(state) {
  return [...state.player.deck, ...state.player.hand, ...state.player.discard, ...state.player.chain];
}

export function createDuel({ rivalIndex = 0, seed = 1, deckDefIds = null, relics = [], campaign = null } = {}) {
  const rival = getRival(rivalIndex);
  const rng = createRandom(seed);
  const defIds = deckDefIds && deckDefIds.length > 0 ? deckDefIds.slice() : starterDeckDefIds();
  const deck = shuffle(defIds.map((defId) => createCardInstance(defId, 0, nextUid())), rng);
  const maxEnergy = BASE_ENERGY + relicSum(relics, 'energy');
  const handSize = HAND_SIZE + relicSum(relics, 'handSize');
  const player = {
    hp: BASE_HP,
    maxHp: BASE_HP,
    ward: relicSum(relics, 'startWard'),
    energy: maxEnergy,
    maxEnergy,
    handSize,
    deck,
    hand: [],
    discard: [],
    chain: [],
    flipsThisTurn: 0,
    flipsTotal: 0,
    ringedThisTurn: false,
    selected: 0,
    relics: relics.slice(),
    damageDealt: 0,
    points: 0,
    rings: 0,
    purses: 0,
  };
  const state = {
    rivalIndex,
    rivalId: rival.id,
    rival,
    name: rival.name,
    seed,
    campaign,
    rng,
    round: 1,
    phase: 'player',
    turn: 'player',
    player,
    rivalDef: rival,
    rival: {
      name: rival.name,
      short: rival.short,
      title: rival.title,
      hp: rival.hp,
      maxHp: rival.hp,
      ward: rival.startWard ?? 0,
      handCount: rival.handCount ?? 5,
      damageDealt: 0,
      points: 0,
      purses: 0,
      intent: intentForRound(rival, 1),
    },
    bell: {
      value: rival.bellStart,
      start: rival.bellStart,
      max: rival.bellStart,
      threshold: 0,
      purseDamage: 0,
      purseHeal: 0,
    },
    log: [],
    result: null,
    stats: {
      flips: 0,
      baitBreaks: 0,
      rings: 0,
      overtolls: 0,
      twins: 0,
      maxChain: 0,
      links: 0,
      cardsPlayed: 0,
      damageDealt: 0,
      rounds: 0,
      outcome: null,
      grade: null,
    },
  };
  // The live combat state is state.rival; the static definition stays under state.rivalDef.
  state.bell.threshold = bellThreshold(state);
  state.bell.purseDamage = purseDamage(state);
  state.bell.purseHeal = purseHeal(state);
  drawCards(state, handSize);
  state.player.ward += relicSum(state.player.relics, 'turnWard');
  state.player.energy = state.player.maxEnergy;
  state.log.push(`${rival.name} enters. Bell starts at ${state.bell.value}.`);
  return state;
}

export function drawCards(state, count) {
  const drawn = [];
  for (let i = 0; i < count; i += 1) {
    if (state.player.deck.length === 0) {
      if (state.player.discard.length === 0) break;
      state.player.deck = shuffle(state.player.discard, state.rng);
      state.player.discard = [];
    }
    const card = state.player.deck.pop();
    if (!card) break;
    state.player.hand.push(card);
    drawn.push(card);
  }
  return drawn;
}

export function applyDamageToRival(state, amount, opts = {}) {
  const value = Math.max(0, Math.floor(amount));
  if (value <= 0) return 0;
  const rival = state.rival;
  if (opts.ignoreWard) {
    const dealt = Math.min(rival.hp, value);
    rival.hp -= dealt;
    return dealt;
  }
  const absorbed = Math.min(rival.ward, value);
  rival.ward -= absorbed;
  const remainder = value - absorbed;
  const dealt = Math.min(rival.hp, remainder);
  rival.hp -= dealt;
  return dealt;
}

export function applyDamageToPlayer(state, amount, opts = {}) {
  const value = Math.max(0, Math.floor(amount));
  if (value <= 0) return 0;
  const player = state.player;
  if (opts.ignoreWard) {
    const dealt = Math.min(player.hp, value);
    player.hp -= dealt;
    return dealt;
  }
  const absorbed = Math.min(player.ward, value);
  player.ward -= absorbed;
  const remainder = value - absorbed;
  const dealt = Math.min(player.hp, remainder);
  player.hp -= dealt;
  return dealt;
}

function applyCardEffect(state, effect) {
  if (!effect || effect.type === 'none') return;
  const player = state.player;
  if (effect.type === 'ward') {
    player.ward += effect.amount;
    state.log.push(`Card effect: +${effect.amount} ward.`);
  } else if (effect.type === 'heal') {
    const before = player.hp;
    player.hp = Math.min(player.maxHp, player.hp + effect.amount);
    state.log.push(`Card effect: healed ${player.hp - before}.`);
  } else if (effect.type === 'draw') {
    const drawn = drawCards(state, effect.amount);
    state.log.push(`Card effect: drew ${drawn.length}.`);
  } else if (effect.type === 'bell') {
    tollBell(state, effect.amount, 'card');
  }
}

export function playCard(state, handIndex) {
  if (state.phase !== 'player') return { ok: false, reason: 'not player phase' };
  const card = state.player.hand[handIndex];
  if (!card) return { ok: false, reason: 'no card' };
  const cost = cardCost(card);
  if (state.player.energy < cost) return { ok: false, reason: 'not enough energy' };
  if (state.player.chain.length >= MAX_CHAIN) return { ok: false, reason: 'chain full' };
  state.player.hand.splice(handIndex, 1);
  state.player.energy -= cost;
  state.player.chain.push(card);
  state.player.selected = Math.max(0, Math.min(state.player.hand.length - 1, state.player.selected));
  state.stats.cardsPlayed += 1;
  const end = liveEnd(card);
  state.log.push(`Played ${end.value} (${end.suit}) for ${cost} energy.`);
  applyCardEffect(state, end.effect);
  if (state.player.hand.length === 0) state.player.selected = 0;
  return { ok: true, card, end, cost };
}

export function playCardByUid(state, uid) {
  const index = state.player.hand.findIndex((card) => card.uid === uid);
  if (index === -1) return { ok: false, reason: 'card not in hand' };
  return playCard(state, index);
}

export function flipCard(state, handIndex) {
  if (state.phase !== 'player') return { ok: false, reason: 'not player phase' };
  const card = state.player.hand[handIndex];
  if (!card) return { ok: false, reason: 'no card' };
  if (state.player.flipsThisTurn > 0) return { ok: false, reason: 'already flipped this turn' };
  card.live = 1 - card.live;
  state.player.flipsThisTurn += 1;
  state.player.flipsTotal += 1;
  state.stats.flips += 1;
  const flipWard = relicSum(state.player.relics, 'flipWard');
  if (flipWard > 0) state.player.ward += flipWard;
  const drawOnFlip = relicSum(state.player.relics, 'drawOnFlip');
  let drawn = 0;
  if (drawOnFlip > 0) drawn = drawCards(state, drawOnFlip).length;
  const end = liveEnd(card);
  state.log.push(`Flipped to ${END_NAMES[card.live]} ${end.value} (${end.suit}); bait broken${flipWard > 0 ? `, +${flipWard} ward` : ''}${drawn > 0 ? `, drew ${drawn}` : ''}.`);
  return { ok: true, card, end, flipWard, drawn };
}

export function ringBell(state) {
  if (!canRing(state)) return { ok: false, reason: 'cannot ring' };
  const player = state.player;
  player.energy -= 1;
  player.ringedThisTurn = true;
  if (ringSuccess(state)) {
    const dmg = purseDamage(state);
    const dealt = applyDamageToRival(state, dmg, { ignoreWard: true });
    player.damageDealt += dealt;
    player.points = Math.floor(player.damageDealt / 2);
    player.rings += 1;
    player.purses += 1;
    state.stats.rings += 1;
    const heal = purseHeal(state);
    const before = player.hp;
    player.hp = Math.min(player.maxHp, player.hp + heal);
    const ringWard = relicSum(player.relics, 'ringWard');
    player.ward += ringWard;
    state.bell.value = state.bell.start;
    state.log.push(`RING: Purse stolen, ${dealt} direct damage, healed ${player.hp - before}${ringWard > 0 ? `, +${ringWard} ward` : ''}.`);
    if (state.rival.hp <= 0) {
      finishDuel(state, 'win');
      return { ok: true, success: true, dealt, ended: true };
    }
    resolveEndTurn(state);
    return { ok: true, success: true, dealt, ended: true };
  }
  const penalty = overtollPenalty();
  applyDamageToPlayer(state, penalty.damage, { ignoreWard: true });
  state.rival.ward += penalty.ward;
  state.bell.value = state.bell.start;
  state.stats.overtolls += 1;
  state.log.push(`OVERTOLL: ${penalty.damage} self-damage, rival +${penalty.ward} ward.`);
  if (state.player.hp <= 0) {
    finishDuel(state, 'loss');
    return { ok: true, success: false, ended: true };
  }
  resolveEndTurn(state);
  return { ok: true, success: false, ended: true };
}

export function endPlayerTurn(state) {
  if (state.phase !== 'player') return { ok: false, reason: 'not player phase' };
  resolveEndTurn(state);
  return { ok: true };
}

function resolveEndTurn(state) {
  const player = state.player;
  const rival = state.rival;
  state.phase = 'resolving';
  state.turn = 'rival';
  const ev = evaluateChain(player.chain, state);
  const chainTotal = ev.total;
  if (chainTotal > 0) {
    const baitBonus = relicSum(player.relics, 'baitBonus');
    const resolved = resolveBlow(chainTotal, player, rival, rival.intent, baitBonus);
    if (resolved.broken) state.stats.baitBreaks += 1;
    if (ev.twin) state.stats.twins += 1;
    if (ev.cards > state.stats.maxChain) state.stats.maxChain = ev.cards;
    state.stats.links += ev.links;
    state.log.push(`Chain: ${ev.arithmetic}. ${resolved.note}.`);
    const dealt = applyDamageToRival(state, resolved.blow);
    player.damageDealt += dealt;
    player.points = Math.floor(player.damageDealt / 2);
    state.stats.damageDealt = player.damageDealt;
    state.log.push(`Blow deals ${dealt} HP damage (${state.rival.name} at ${rival.hp}/${rival.maxHp}).`);
  }
  const resolvedChain = player.chain;
  player.chain = [];
  player.discard.push(...resolvedChain);
  // The chain cards move to the discard pile after resolving.
  if (state.rival.hp <= 0) {
    finishDuel(state, 'win');
    return;
  }
  const thenDamage = rival.intent.thenDamage;
  const dealtToPlayer = applyDamageToPlayer(state, thenDamage);
  rival.damageDealt += dealtToPlayer;
  rival.points = Math.floor(rival.damageDealt / 2);
  state.log.push(`${rival.name} THEN hits ${thenDamage} for ${dealtToPlayer} HP (${player.hp}/${player.maxHp}).`);
  if (player.hp <= 0) {
    finishDuel(state, 'loss');
    return;
  }
  tollBell(state, 1, 'turn-end');
  tollBell(state, 1, 'rival-end');
  state.round += 1;
  beginPlayerTurn(state);
}

function beginPlayerTurn(state) {
  const player = state.player;
  player.energy = player.maxEnergy;
  player.flipsThisTurn = 0;
  player.ringedThisTurn = false;
  const turnWard = relicSum(player.relics, 'turnWard');
  if (turnWard > 0) player.ward += turnWard;
  const missing = Math.max(0, player.handSize - player.hand.length);
  if (missing > 0) drawCards(state, missing);
  state.rival.intent = intentForRound(state.rivalDef, state.round);
  state.phase = 'player';
  state.turn = 'player';
  state.log.push(`Round ${state.round}. Bell ${state.bell.value}. Energy ${player.energy}.`);
}

export function finishDuel(state, outcome) {
  if (state.result) return state.result;
  state.phase = outcome;
  state.turn = 'done';
  const player = state.player;
  const rival = state.rival;
  const hpRatio = player.hp / player.maxHp;
  const rivalHpRatio = rival.hp / rival.maxHp;
  let grade;
  if (outcome === 'win') {
    if (hpRatio >= 0.55 && state.round <= 7) grade = 'S';
    else if (hpRatio >= 0.25 || state.round <= 9) grade = 'A';
    else grade = 'B';
  } else {
    grade = rivalHpRatio <= 0.35 ? 'C' : 'D';
  }
  const stats = {
    ...state.stats,
    outcome,
    grade,
    rounds: state.round,
    hpLeft: player.hp,
    hpMax: player.maxHp,
    rivalHpLeft: rival.hp,
    rivalHpMax: rival.maxHp,
    flips: player.flipsTotal,
    damageDealt: player.damageDealt,
  };
  state.stats = stats;
  const score = `${player.points}:${rival.points}`;
  if (outcome === 'win') {
    const feathers = FEATHERS_PER_WIN + (grade === 'S' ? 2 : grade === 'A' ? 1 : 0);
    const draftOptions = buildDraftOptions(state.rivalIndex, allDeckInstances(state), state);
    state.result = {
      outcome: 'win',
      grade,
      score,
      points: { player: player.points, rival: rival.points },
      feathers,
      rivalName: rival.name,
      rivalTitle: rival.title,
      rivalIndex: state.rivalIndex,
      rounds: state.round,
      hpLeft: player.hp,
      hpMax: player.maxHp,
      draft: { options: draftOptions, chosen: null },
      chosenCard: null,
      keyCards: [],
      keep: [],
      stats,
      contracts: [],
    };
    state.log.push(`VICTORY vs ${rival.name}. Grade ${grade}. Score ${score}.`);
  } else {
    const lines = intentLines(state.rivalDef, rival.intent);
    state.result = {
      outcome: 'loss',
      grade,
      score,
      points: { player: player.points, rival: rival.points },
      feathers: 0,
      rivalName: rival.name,
      rivalTitle: rival.title,
      rivalIndex: state.rivalIndex,
      rounds: state.round,
      hpLeft: player.hp,
      hpMax: player.maxHp,
      draft: null,
      chosenCard: null,
      keyCards: [lines.next, lines.then, `${rival.name}: ${state.rivalDef.title}`],
      keep: ['Drafted cards', 'Equipped relics', 'Contract seals'],
      stats,
      contracts: [],
    };
    state.log.push(`DEFEAT vs ${rival.name}. Grade ${grade}. Score ${score}.`);
  }
  return state.result;
}

export function primaryActionLabel(state) {
  if (state.phase !== 'player') return 'RESOLVE';
  const selected = state.player.hand[state.player.selected];
  if (selected) {
    if (state.player.flipsThisTurn === 0) {
      const nextEnd = deadEnd(selected);
      const nextName = END_NAMES[1 - selected.live];
      return `FLIP — ${nextName} ${nextEnd.value} live, break bait`;
    }
    const cost = cardCost(selected);
    if (state.player.energy >= cost && state.player.chain.length < MAX_CHAIN) {
      return `PLAY — ${liveEnd(selected).value} dmg, ${cost} energy`;
    }
  }
  if (canRing(state) && ringSuccess(state)) {
    return `RING — Bell ${state.bell.value}: steal Purse, ${purseDamage(state)} dmg`;
  }
  if (canRing(state)) {
    return `RING — overtoll, ${OVERTOLL_DAMAGE} self-dmg`;
  }
  const total = evaluateChain(state.player.chain, state).total;
  return `END TURN — resolve ${total}`;
}

export function selectHandCard(state, index) {
  if (state.phase !== 'player') return;
  if (index < 0 || index >= state.player.hand.length) return;
  state.player.selected = index;
}

export function usePrimaryAction(state) {
  if (state.phase !== 'player') return { ok: false, reason: 'not player phase' };
  const selected = state.player.hand[state.player.selected];
  if (selected) {
    if (state.player.flipsThisTurn === 0) return flipCard(state, state.player.selected);
    const cost = cardCost(selected);
    if (state.player.energy >= cost && state.player.chain.length < MAX_CHAIN) return playCard(state, state.player.selected);
  }
  if (canRing(state)) return ringBell(state);
  return endPlayerTurn(state);
}
