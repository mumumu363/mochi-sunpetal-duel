# mochi-sunpetal-duel

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/mumumu363/mochi-sunpetal-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/mumumu363/mochi-sunpetal-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Mochi and the Sunpetal Duel** — an original trick-taking card game in plain HTML5/JavaScript (no build step, no network, no image assets: every card, character and flower is drawn by the game's own canvas painters). Mochi the rice cake sits down at a garden tea table across from a flower-crowned fox, and they duel for petals over three rounds.

## How it plays

- **Four garden suits, told apart by colour and shape:** coral SUN, green LEAF, blue DROP, golden STAR, values 1-9 with the number and suit shape huge on every card.
- **Trick-taking with a rotating trump.** The leader sets the suit and the follower must follow it if they can. Trump beats the led suit; trump rotates every round and is always on display.
- **Every trick is a decision.** Win cheap, shed weak, guard trump, or spend it on a fat trick. Pair and run bonuses reward how the two cards combine, and a trump snatch pays extra.
- **Garden charms bend one trick each:** PEEK turns the fox's hand face up, SWAP trades a card with the draw pile, DOUBLE makes the next trick pay twice. A fresh charm arrives each round.
- **A readable fox.** She wins with the cheapest card that does the job, sheds her weakest when beaten, and guards her trump — and the tell under her portrait says what she is holding, so you can counter her.
- **Petals and hearts.** Trick winners bank petals, round winners bank a bonus and take a heart. First to 60 petals, or last heart standing, takes the duel.
- Cards slide, lift, flip and snap; petal bursts and synthesised WebAudio chimes mark every trick. No audio files.

## Controls

- Mouse / touch: click a card to play it, click PEEK / SWAP / DOUBLE charms
- Keys: 1-5 play a card, arrows + Enter choose, P / S / D charms, R restart

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Hand-in check: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`

## Source layout

- `game/js/suits.js` — the four suits and their shape icons
- `game/js/deck.js` — deck building, shuffling, dealing
- `game/js/trick-rules.js` — legal plays, trick winner, petal scoring
- `game/js/opponent-ai.js` — the fox's readable play and her tell
- `game/js/match-state.js` — rounds, tricks, charms, hearts, match flow
- `game/js/card-render.js` — card faces, backs and table layout
- `game/js/characters.js` — Mochi and the fox, every mood
- `game/js/garden-render.js` — sky, hills, fence, flower beds, tea table
- `game/js/hud-screens.js` — score HUD, trump panel, title / win / loss
- `game/js/sound.js` — synthesised WebAudio snaps and chimes
- `game/js/game-main.js` — canvas loop, input, play table, screenshot scenes

MIT licensed. Built for the make.fun bounty [Make the best card game](https://make.fun/bounty/best-card-game-20261218-0000).
