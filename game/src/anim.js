// Animation clocks for deal weight, flip rotation, chain snap and the win flourish.
// Passing now = null renders the settled frame used by screenshots.
export function createAnim() {
  return {
    dealAt: 0,
    flip: null,
    chainSnap: new Map(),
    endAt: 0,
    shakeAt: 0,
  };
}

export function clamp01(t) {
  return Math.max(0, Math.min(1, t));
}

export function easeOutCubic(t) {
  const x = clamp01(t);
  return 1 - (1 - x) ** 3;
}

export function easeOutBack(t) {
  const x = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2;
}

export function markDeal(anim, now) {
  if (anim) anim.dealAt = now;
}

export function markFlip(anim, uid, now) {
  if (anim) anim.flip = { uid, at: now };
}

export function markChainSnap(anim, uid, now) {
  if (anim) anim.chainSnap.set(uid, now);
}

export function markEnd(anim, now) {
  if (anim) anim.endAt = now;
}

export function dealProgress(anim, index, now) {
  if (!anim || now === null || now === undefined) return 1;
  const elapsed = now - anim.dealAt - index * 55;
  return clamp01(elapsed / 260);
}

export function dealOffset(anim, index, now) {
  const p = easeOutCubic(dealProgress(anim, index, now));
  return { dy: (1 - p) * 70, alpha: 0.25 + 0.75 * p, scale: 0.9 + 0.1 * p };
}

export function flipRotation(anim, uid, now) {
  if (!anim || !anim.flip || anim.flip.uid !== uid || now === null || now === undefined) return 0;
  const p = clamp01((now - anim.flip.at) / 300);
  return (1 - easeOutCubic(p)) * Math.PI;
}

export function chainSnap(anim, uid, now) {
  if (!anim || now === null || now === undefined) return { dy: 0, scale: 1, alpha: 1 };
  const at = anim.chainSnap.get(uid);
  if (at === undefined) return { dy: 0, scale: 1, alpha: 1 };
  const p = easeOutBack((now - at) / 260);
  return { dy: (1 - p) * 46, scale: 0.86 + 0.14 * p, alpha: clamp01((now - at) / 120) };
}

export function endElapsed(anim, now) {
  if (!anim || now === null || now === undefined) return 3;
  return Math.max(0, (now - anim.endAt) / 1000);
}

export function flourishProgress(anim, now) {
  const elapsed = endElapsed(anim, now);
  return clamp01(elapsed / 0.9);
}
