# THE GILDED AVIARY

[![make.fun best card game](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![Live rank](https://make.fun/badge/best-card-game-20261218-0000/Abkhas/card-fb2-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![Live reward](https://make.fun/badge/best-card-game-20261218-0000/Abkhas/card-fb2-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A complete browser card duel against twelve named rivals. Every card has two ends: the live end is upright and gold-framed, the dead end is printed upside down below it. Flip a card to make its other end live and break the rival's NEXT bait. Chain cards by suit or close value, trigger TWIN resonance, and race the shared Bell before it reaches zero.

## Play

```bash
node serve.ts
# open http://localhost:8080
```

No build step and no network requests. All art, portraits and glyphs are drawn in code on one 1024x640 canvas.

## The decision

- **FLIP** once per turn to swap a card's live end and break the rival's NEXT bait. Unbroken bait halves your blow and gives the rival ward.
- **PLAY** cards for 1–3 energy. Adjacent live cards link on the same suit or values within 3; each link adds +3. Two equal live values trigger TWIN +4.
- **RING** the Bell at or below its threshold (3, or 4 with the Bell Key) to steal the Purse for 12 direct damage and heal 4. Ring early and it is an OVERTOLL. Let the Bell reach 0 and the rival takes the Purse.
- **DRAFT** one of three real cards after a win, then buy priced relics with feathers.

## Controls

- Click a hand card to select it. Click the gold action button or press `Space`/`Enter` to FLIP/PLAY/RING.
- `1`–`8` select a hand card, `F` flips, `P` plays, `R` rings, `E` ends the turn.
- `M` opens the relic market from the title screen. `Esc` returns to the title.

## True scale

- 144 cards in `game/src/cards.js`
- 12 named rivals in `game/src/rivals.js`
- 36 contracts in `game/src/contracts.js`
- 24 priced relics in `game/src/relics.js`
- 5 suits, each with its own hue and glyph in `game/src/suits.js`

## Verify

```bash
node tools/verify.mjs
```

The greedy bot reads the bait, flips to break it, searches the best legal chain, rings the Bell at the right moment, drafts the strongest card and buys the strongest affordable relic. Seed 92 clears all 12 rivals; seeds 1–5 also clear 12/12.

## Screenshots

1. `screenshots/1-cover.jpg` — live round 3 vs Madame Corva: Bell 2, chain 8 + 6 + 3 + CHAIN +6 = 23, FLIP — DAWN 7 live.
2. `screenshots/2-title.jpg` — title, true counts, twelve-rival campaign ladder and six verbs.
3. `screenshots/3-draft.jpg` — reward draft after Corva with a real TWIN preview chain.
4. `screenshots/4-results.jpg` — equal-weight VICTORY and DEFEAT screens.

## Source layout

- `game/src/cards.js`, `suits.js`, `relics.js`, `rivals.js`, `contracts.js` — data and counts.
- `game/src/chain.js`, `intent.js`, `bell.js`, `duel.js`, `draft.js`, `bot.js`, `campaign.js` — rules and bot.
- `game/src/render-cards.js`, `render-portrait.js`, `render-table.js`, `render-title.js`, `render-draft.js`, `render-end.js`, `render-market.js` — drawing.
- `game/src/anim.js`, `input.js`, `main.js`, `shots.js` — animation, input, boot and real-state screenshot staging.
- `main.ts` — entrypoint that builds `/output/dossier.json`.
- `tools/verify.mjs` — count, bot and screenshot-state verification.

MIT licensed. See `LICENSE`.
