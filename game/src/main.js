// Boot, the fixed 1024x640 canvas, the interactive screen loop and the ?shot= screenshot mode.
import { VIEW } from './constants.js';
import { createCampaign, startDuel, completeWin, recordLoss } from './campaign.js';
import { endPlayerTurn, flipCard, playCard, ringBell, selectHandCard, usePrimaryAction, primaryActionLabel } from './duel.js';
import { buyRelic, shopOptions } from './relics.js';
import { createInput } from './input.js';
import { createAnim, markDeal, markFlip, markChainSnap, markEnd } from './anim.js';
import { drawDuel, actionButtonRect, bellRect, handLayout } from './render-table.js';
import { drawTitle, titleButtonAt } from './render-title.js';
import { drawDraft, draftCardRects, draftButtonRect } from './render-draft.js';
import { drawResultScreen, drawResultsSplit, resultButtonRect } from './render-end.js';
import { drawMarket, marketCardRects, marketBackRect } from './render-market.js';
import { stageShot, COVER_SEED } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : COVER_SEED;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

function announce(text) {
  status.textContent = text;
}

// ---- Screenshot mode: stage a real state, paint it settled, signal ready. ----
if (shot) {
  const scene = stageShot(shot);
  function paintShot() {
    if (scene.screen === 'duel') drawDuel(ctx, scene.state, { anim: null, now: null });
    else if (scene.screen === 'title') drawTitle(ctx, scene.campaign, {});
    else if (scene.screen === 'draft') drawDraft(ctx, scene.state, { selectedIndex: scene.selectedIndex ?? 0 });
    else if (scene.screen === 'end') {
      drawResultsSplit(ctx, scene.winState, scene.lossState, { anim: null, now: null });
    }
    window.__shotReady = true;
  }
  let frames = 0;
  function shotFrame() {
    frames += 1;
    paintShot();
    if (frames < 2) requestAnimationFrame(shotFrame);
  }
  requestAnimationFrame(shotFrame);
} else {
  runInteractive();
}

function runInteractive() {
  let campaign = createCampaign(seed);
  let screen = 'title';
  let duel = null;
  let anim = createAnim();
  let draftSelected = 0;
  let marketNote = '';

  function enterDuel() {
    if (campaign.rivalIndex >= 12) {
      campaign = createCampaign(seed);
      announce('New campaign started.');
    }
    duel = startDuel(campaign);
    anim = createAnim();
    markDeal(anim, performance.now());
    screen = 'duel';
    announce(`${duel.rival.name}. Round ${duel.round}. Bell ${duel.bell.value}.`);
  }

  function enterResult() {
    anim = createAnim();
    markEnd(anim, performance.now());
    screen = 'result';
    if (duel.result.outcome === 'win') {
      announce(`Victory against ${duel.rival.name}. Grade ${duel.result.grade}.`);
    } else {
      recordLoss(campaign, duel);
      announce(`Defeat against ${duel.rival.name}. Grade ${duel.result.grade}.`);
    }
  }

  function afterDuelAction(result) {
    const now = performance.now();
    if (result?.ok) {
      if (result.flipWard !== undefined && result.card) markFlip(anim, result.card.uid, now);
      else if (result.card && result.cost !== undefined) markChainSnap(anim, result.card.uid, now);
    }
    if (duel.phase === 'win' || duel.phase === 'loss') {
      enterResult();
      return;
    }
    if (duel.phase === 'player' && duel.player.chain.length === 0 && duel.player.flipsThisTurn === 0) {
      // A new round began: replay the deal weight.
      markDeal(anim, now);
      anim.chainSnap.clear();
    }
    announce(`${duel.rival.name}: HP ${duel.rival.hp}/${duel.rival.maxHp}. You: HP ${duel.player.hp}/${duel.player.maxHp}. ${primaryActionLabel(duel)}`);
  }

  function handleDuelClick(px, py) {
    const a = actionButtonRect();
    if (px >= a.x && px <= a.x + a.w && py >= a.y && py <= a.y + a.h) {
      afterDuelAction(usePrimaryAction(duel));
      return;
    }
    const b = bellRect();
    if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) {
      if (duel.phase === 'player') afterDuelAction(ringBell(duel));
      return;
    }
    const layout = handLayout(duel);
    for (let i = layout.length - 1; i >= 0; i -= 1) {
      const item = layout[i];
      if (px >= item.x && px <= item.x + item.w && py >= item.y && py <= item.y + item.h) {
        selectHandCard(duel, item.index);
        announce(`${primaryActionLabel(duel)}`);
        return;
      }
    }
  }

  function handleClick(px, py) {
    if (screen === 'title') {
      const hit = titleButtonAt(px, py);
      if (hit === 'market') {
        screen = 'market';
        marketNote = '';
      } else if (hit === 'enter' || (px >= 0 && py >= 0)) {
        enterDuel();
      }
    } else if (screen === 'duel') {
      handleDuelClick(px, py);
    } else if (screen === 'result') {
      const r = resultButtonRect();
      if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) {
        if (duel.result.outcome === 'win') {
          draftSelected = 0;
          screen = 'draft';
        } else {
          duel = startDuel(campaign);
          anim = createAnim();
          markDeal(anim, performance.now());
          screen = 'duel';
        }
      }
    } else if (screen === 'draft') {
      const rects = draftCardRects();
      for (const rect of rects) {
        if (px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h) {
          draftSelected = rect.index;
          return;
        }
      }
      const b = draftButtonRect();
      if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) {
        completeWin(campaign, duel, draftSelected);
        if (campaign.rivalIndex >= 12) {
          screen = 'title';
          announce('Campaign complete. All twelve rivals defeated.');
        } else {
          enterDuel();
        }
      }
    } else if (screen === 'market') {
      const options = shopOptions(campaign.seed, campaign.rivalIndex, campaign.relics);
      const rects = marketCardRects();
      for (const rect of rects) {
        if (px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h) {
          const res = buyRelic(campaign, options[rect.index]);
          marketNote = res.ok ? `${res.relic.name} equipped.` : res.reason;
          announce(marketNote);
          return;
        }
      }
      const b = marketBackRect();
      if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) {
        screen = 'title';
      }
    }
  }

  function handleKey(key) {
    if (screen === 'title') {
      if (key === 'Enter' || key === ' ') enterDuel();
      else if (key === 'm') {
        screen = 'market';
        marketNote = '';
      }
      return;
    }
    if (screen === 'market') {
      if (key === 'Escape' || key === 'm' || key === 'Enter') screen = 'title';
      return;
    }
    if (screen === 'result') {
      if (key === 'Enter' || key === ' ') {
        if (duel.result.outcome === 'win') {
          draftSelected = 0;
          screen = 'draft';
        } else {
          duel = startDuel(campaign);
          anim = createAnim();
          markDeal(anim, performance.now());
          screen = 'duel';
        }
      }
      return;
    }
    if (screen === 'draft') {
      if (key === '1' || key === '2' || key === '3') draftSelected = Number(key) - 1;
      else if (key === 'ArrowLeft') draftSelected = Math.max(0, draftSelected - 1);
      else if (key === 'ArrowRight') draftSelected = Math.min(2, draftSelected + 1);
      else if (key === 'Enter' || key === ' ') {
        completeWin(campaign, duel, draftSelected);
        if (campaign.rivalIndex >= 12) screen = 'title';
        else enterDuel();
      }
      return;
    }
    if (screen === 'duel') {
      if (key >= '1' && key <= '8') {
        selectHandCard(duel, Number(key) - 1);
      } else if (key === 'f') {
        afterDuelAction(flipCard(duel, duel.player.selected));
      } else if (key === 'p' || key === 'Enter' || key === ' ') {
        const selected = duel.player.hand[duel.player.selected];
        if (selected && duel.player.flipsThisTurn > 0) afterDuelAction(playCard(duel, duel.player.selected));
        else afterDuelAction(usePrimaryAction(duel));
      } else if (key === 'r') {
        afterDuelAction(ringBell(duel));
      } else if (key === 'e' || key === 'Backspace') {
        afterDuelAction(endPlayerTurn(duel));
      } else if (key === 'Escape') {
        screen = 'title';
      }
    }
  }

  createInput(canvas, { onClick: handleClick, onKey: handleKey });

  function draw(now) {
    if (screen === 'title') drawTitle(ctx, campaign, {});
    else if (screen === 'market') drawMarket(ctx, campaign);
    else if (screen === 'duel') drawDuel(ctx, duel, { anim, now });
    else if (screen === 'draft') drawDraft(ctx, duel, { selectedIndex: draftSelected });
    else if (screen === 'result') drawResultScreen(ctx, duel, { anim, now });
  }

  function frame(now) {
    draw(now);
    requestAnimationFrame(frame);
  }
  announce('The Gilded Aviary. Press Enter or click to enter the Aviary.');
  requestAnimationFrame(frame);
}
