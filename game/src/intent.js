// The rival's telegraphed NEXT/THEN intent: a bait with exact numbers, then the real hit.
import { chooseRivalIntent } from './rivals.js';

export function intentForRound(rival, round) {
  return chooseRivalIntent(rival, round - 1);
}

export function intentLines(rival, intent) {
  return {
    next: `${rival.short} NEXT: halve blow, +${intent.baitWard} ward`,
    then: `THEN: hits ${intent.thenDamage}`,
  };
}

export function baitBroken(player) {
  return player.flipsThisTurn > 0;
}

export function resolveBlow(chainTotal, player, rival, intent, baitBonus) {
  const broken = baitBroken(player);
  if (chainTotal <= 0) {
    return { blow: 0, broken, baitWard: 0, note: 'no blow' };
  }
  if (!broken) {
    const blow = Math.floor(chainTotal / 2);
    rival.ward += intent.baitWard;
    return { blow, broken: false, baitWard: intent.baitWard, note: `bait: blow halved to ${blow}, rival +${intent.baitWard} ward` };
  }
  return { blow: chainTotal + baitBonus, broken: true, baitWard: 0, note: `bait broken: blow ${chainTotal + baitBonus}` };
}
