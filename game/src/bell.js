// The shared Bell: one counter both sides race. RING at or below the threshold steals the
// Purse; ring early and it is an OVERTOLL; let it reach 0 and the rival takes the Purse.
import {
  OVERTOLL_DAMAGE,
  OVERTOLL_WARD,
  PURSE_DAMAGE,
  PURSE_HEAL,
  RING_THRESHOLD,
  RIVAL_PURSE_HEAL,
  RIVAL_PURSE_POINTS,
  RIVAL_PURSE_WARD,
} from './constants.js';
import { relicSum } from './relics.js';

export function bellThreshold(state) {
  return RING_THRESHOLD + relicSum(state.player.relics, 'ringThreshold');
}

export function purseDamage(state) {
  return PURSE_DAMAGE + relicSum(state.player.relics, 'purseBonus');
}

export function purseHeal(state) {
  return PURSE_HEAL + relicSum(state.player.relics, 'ringHeal');
}

export function canRing(state) {
  return state.phase === 'player' && state.player.energy >= 1 && !state.player.ringedThisTurn;
}

export function ringSuccess(state) {
  return state.bell.value <= bellThreshold(state);
}

export function rivalStealsPurse(state) {
  state.rival.ward += RIVAL_PURSE_WARD;
  state.rival.hp = Math.min(state.rival.maxHp, state.rival.hp + RIVAL_PURSE_HEAL);
  state.rival.points += RIVAL_PURSE_POINTS;
  state.rival.purses = (state.rival.purses ?? 0) + 1;
  state.bell.value = state.bell.start;
  state.log.push(`Bell 0: ${state.rival.name} steals the Purse (+${RIVAL_PURSE_HEAL} HP, +${RIVAL_PURSE_WARD} ward).`);
}

export function tollBell(state, amount = 1, source = 'toll') {
  for (let i = 0; i < amount; i += 1) {
    state.bell.value -= 1;
    if (state.bell.value <= 0) rivalStealsPurse(state);
  }
  state.log.push(`Bell tolls (${source}): ${state.bell.value}.`);
}

export function overtollPenalty() {
  return { damage: OVERTOLL_DAMAGE, ward: OVERTOLL_WARD };
}
