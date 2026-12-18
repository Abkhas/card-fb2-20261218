// 36 contracts, three for each rival. Each contract reads real duel statistics.
import { RIVALS } from './rivals.js';

export const CONTRACT_COUNT = 36;

function gradeRank(grade) {
  return { S: 0, A: 1, B: 2, C: 3, D: 4 }[grade] ?? 4;
}

function buildContracts() {
  const contracts = [];
  RIVALS.forEach((rival, rivalIndex) => {
    const breakTarget = 2 + (rivalIndex % 2);
    contracts.push({
      id: `${rival.id}-bait`,
      rivalIndex,
      text: `${rival.short}: break bait ${breakTarget} times`,
      check: (stats) => stats.baitBreaks >= breakTarget,
    });
    const mode = rivalIndex % 3;
    if (mode === 0) {
      contracts.push({
        id: `${rival.id}-purse`,
        rivalIndex,
        text: `${rival.short}: steal the Purse once`,
        check: (stats) => stats.rings >= 1,
      });
    } else if (mode === 1) {
      contracts.push({
        id: `${rival.id}-twin`,
        rivalIndex,
        text: `${rival.short}: trigger a TWIN`,
        check: (stats) => stats.twins >= 1,
      });
    } else {
      contracts.push({
        id: `${rival.id}-chain`,
        rivalIndex,
        text: `${rival.short}: play a 3-card chain`,
        check: (stats) => stats.maxChain >= 3,
      });
    }
    const gradeTarget = rivalIndex < 4 ? 'B' : 'A';
    contracts.push({
      id: `${rival.id}-grade`,
      rivalIndex,
      text: `${rival.short}: win with grade ${gradeTarget} or better`,
      check: (stats) => stats.outcome === 'win' && gradeRank(stats.grade) <= gradeRank(gradeTarget),
    });
  });
  return contracts;
}

export const CONTRACTS = buildContracts();

export function contractsForRival(rivalIndex) {
  return CONTRACTS.filter((contract) => contract.rivalIndex === rivalIndex);
}

export function evaluateContracts(rivalIndex, stats, alreadyDone = []) {
  const done = new Set(alreadyDone);
  const newlyDone = [];
  for (const contract of contractsForRival(rivalIndex)) {
    if (!done.has(contract.id) && contract.check(stats)) newlyDone.push(contract.id);
  }
  return newlyDone;
}
