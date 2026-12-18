// Entry point: canvas loop, mouse and keyboard input, the play table,
// particles, and the staged scenes the screenshots are taken from. The
// rules live in match-state.js; this file only shows and steers them.

import {
  drawCard,
  drawCardBack,
  foxCardRect,
  playerCardRect,
  pointInRect,
  roundedRect,
  trickCardRect,
  VIEW_H,
  VIEW_W,
} from './card-render.js';
import { drawFox, drawMochi } from './characters.js';
import { drawGarden } from './garden-render.js';
import {
  againButtonRect,
  charmButtonRects,
  drawBanner,
  drawCharmButtons,
  drawDeckPile,
  drawFoxTell,
  drawHud,
  drawLoseScreen,
  drawMessage,
  drawTitleScreen,
  drawTrumpPanel,
  drawWinScreen,
  startButtonRect,
} from './hud-screens.js';
import {
  advanceAfterRound,
  advanceAfterTrick,
  armSwapCharm,
  createMatch,
  foxTakeTurn,
  playerPlayCard,
  startMatch,
  useDoubleCharm,
  usePeekCharm,
} from './match-state.js';
import { legalPlays } from './trick-rules.js';
import { trumpForRound } from './suits.js';
import * as sound from './sound.js';

export function createGame(seed) {
  const game = createMatch(seed);
  game.hover = -1;
  game.trickPop = 0;
  game.endSoundPlayed = false;
  return game;
}

function burstPetals(game, x, y, count) {
  const colors = ['#f2603c', '#ffd23c', '#ff7fa5', '#7ed37a'];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    game.particles.push({
      x,
      y,
      vx: Math.cos(angle) * (90 + (i % 4) * 36),
      vy: Math.sin(angle) * 90 - 130,
      life: 0.9,
      color: colors[i % colors.length],
      spin: i * 1.3,
    });
  }
}

export function updateGame(game, dt) {
  game.time += dt;
  if (game.shake > 0) game.shake = Math.max(0, game.shake - dt);
  if (game.trickPop > 0) game.trickPop = Math.max(0, game.trickPop - dt * 3);
  if (game.phase === 'deal') game.dealAnim = Math.min(1, game.dealAnim + dt * 1.6);
  for (const particle of game.particles) {
    particle.life -= dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += 330 * dt;
    particle.spin += dt * 6;
  }
  game.particles = game.particles.filter((particle) => particle.life > 0);

  if (game.timer > 0) {
    game.timer -= dt;
    if (game.timer <= 0 && game.pending) {
      const pending = game.pending;
      game.pending = '';
      runPending(game, pending);
    }
  }
}

function runPending(game, pending) {
  if (pending === 'afterDeal') {
    game.banner = '';
    if (game.trick.leader === 'fox') {
      game.phase = 'foxThinking';
      game.timer = 0.65;
      game.pending = 'foxLeads';
    } else {
      game.phase = 'awaitPlayer';
    }
    sound.playDealTick();
  } else if (pending === 'foxLeads' || pending === 'foxResponds') {
    foxTakeTurn(game);
    game.trickPop = 1;
    sound.playFlip();
    if (game.phase === 'trickShow') announceTrick(game);
  } else if (pending === 'afterTrick') {
    advanceAfterTrick(game);
    if (game.screen === 'win' || game.screen === 'lose') announceEnd(game);
  } else if (pending === 'afterRound') {
    advanceAfterRound(game);
    if (game.screen === 'win' || game.screen === 'lose') announceEnd(game);
  }
}

function announceTrick(game) {
  if (!game.lastResult) return;
  if (game.lastResult.winner === 'player') {
    sound.playPetalChime();
    burstPetals(game, 640, 330, 26);
  } else {
    sound.playFoxTakes();
  }
}

function announceEnd(game) {
  if (game.endSoundPlayed) return;
  game.endSoundPlayed = true;
  if (game.screen === 'win') sound.playWinFanfare();
  else sound.playLoseDip();
}

function tryPlayCard(game, index) {
  const before = game.phase;
  if (playerPlayCard(game, index)) {
    game.trickPop = 1;
    sound.playCardSnap();
    if (game.phase === 'trickShow' && before === 'awaitPlayer') announceTrick(game);
    return true;
  }
  return false;
}

function useCharm(game, id) {
  let used = false;
  if (id === 'peek') used = usePeekCharm(game);
  else if (id === 'swap') used = armSwapCharm(game);
  else if (id === 'double') used = useDoubleCharm(game);
  if (used) sound.playCharmSparkle();
  return used;
}

export function handleClick(game, px, py) {
  if (game.screen === 'title') {
    if (pointInRect(px, py, startButtonRect())) {
      game.endSoundPlayed = false;
      startMatch(game);
      sound.playCardSnap();
    }
    return;
  }
  if (game.screen === 'win' || game.screen === 'lose') {
    if (pointInRect(px, py, againButtonRect())) {
      game.endSoundPlayed = false;
      startMatch(game);
      sound.playCardSnap();
    }
    return;
  }
  for (const button of charmButtonRects()) {
    if (pointInRect(px, py, button)) {
      useCharm(game, button.id);
      return;
    }
  }
  for (let i = game.playerHand.length - 1; i >= 0; i--) {
    const rect = playerCardRect(i, game.playerHand.length);
    if (pointInRect(px, py, rect)) {
      game.selected = i;
      tryPlayCard(game, i);
      return;
    }
  }
}

export function handleKey(game, key) {
  if (game.screen === 'title' && (key === 'Enter' || key === ' ')) {
    game.endSoundPlayed = false;
    startMatch(game);
    return;
  }
  if ((game.screen === 'win' || game.screen === 'lose') && (key === 'Enter' || key === ' ' || key === 'r')) {
    game.endSoundPlayed = false;
    startMatch(game);
    return;
  }
  if (game.screen !== 'play') return;
  if (key === 'r') {
    game.endSoundPlayed = false;
    startMatch(game);
  } else if (key === 'ArrowLeft') {
    game.selected = Math.max(0, game.selected - 1);
  } else if (key === 'ArrowRight') {
    game.selected = Math.min(game.playerHand.length - 1, game.selected + 1);
  } else if (key === 'Enter' || key === ' ') {
    tryPlayCard(game, game.selected);
  } else if (key >= '1' && key <= '5') {
    const index = Number(key) - 1;
    if (index < game.playerHand.length) {
      game.selected = index;
      tryPlayCard(game, index);
    }
  } else if (key === 'p') useCharm(game, 'peek');
  else if (key === 's') useCharm(game, 'swap');
  else if (key === 'd') useCharm(game, 'double');
}

function foxMood(game) {
  if (game.phase === 'foxThinking') return 'thinking';
  if (game.phase === 'trickShow' && game.lastResult) {
    return game.lastResult.winner === 'fox' ? 'smug' : 'sad';
  }
  return 'happy';
}

function mochiMood(game) {
  if (game.phase === 'trickShow' && game.lastResult) {
    return game.lastResult.winner === 'player' ? 'celebrating' : 'sad';
  }
  if (game.phase === 'awaitPlayer') return 'happy';
  return 'thinking';
}

function drawPlayTable(ctx, game) {
  drawHud(ctx, game);
  drawFox(ctx, 152, 178, 152, foxMood(game));
  drawFoxTell(ctx, game);
  drawTrumpPanel(ctx, game);
  drawDeckPile(ctx, game);

  // The fox's hand across the top: backs, unless Peek turned them up.
  game.foxHand.forEach((card, i) => {
    const rect = foxCardRect(i, game.foxHand.length);
    const revealed = game.peeked || i < (game.revealedFox || 0);
    if (revealed) {
      drawCard(ctx, card, rect, { isTrump: card.suit === game.trump.id });
    } else {
      drawCardBack(ctx, rect);
    }
  });

  drawTrick(ctx, game);
  drawBanner(ctx, game);
  drawMessage(ctx, game);
  drawMochi(ctx, 148, 596, 152, mochiMood(game));
  drawPlayerHand(ctx, game);
  drawCharmButtons(ctx, game);
  drawParticles(ctx, game);
}

function drawTrick(ctx, game) {
  const pop = 1 + game.trickPop * 0.06;
  const slots = [
    { side: 'player', card: game.trick.playerCard, label: 'YOU', color: '#256b31' },
    { side: 'fox', card: game.trick.foxCard, label: 'FOX', color: '#c25a1a' },
  ];
  for (const slot of slots) {
    const rect = trickCardRect(slot.side);
    if (game.trick.leader === slot.side) {
      ctx.fillStyle = '#5c3d00';
      ctx.font = '900 17px Arial, sans-serif';
      ctx.fillText('LED', rect.x + 69, rect.y + rect.h + 18);
    }
    if (slot.card) {
      const scaled = {
        x: rect.x + (rect.w - rect.w * pop) / 2,
        y: rect.y + (rect.h - rect.h * pop) / 2,
        w: rect.w * pop,
        h: rect.h * pop,
        angle: rect.angle,
      };
      const winner = game.phase === 'trickShow' && game.lastResult &&
        game.lastResult.winner === slot.side;
      drawCard(ctx, slot.card, scaled, {
        isTrump: slot.card.suit === game.trump.id,
        highlight: winner,
        lift: winner ? 12 : 0,
      });
    } else {
      ctx.save();
      ctx.translate(rect.x + rect.w / 2, rect.y + rect.h / 2);
      ctx.rotate(rect.angle);
      ctx.strokeStyle = 'rgba(122,68,32,0.55)';
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 10]);
      roundedRect(ctx, -rect.w / 2, -rect.h / 2, rect.w, rect.h, 16);
      ctx.stroke();
      ctx.restore();
    }
    // Name pills last, so neither hand nor trump ribbon covers them.
    ctx.fillStyle = slot.color;
    roundedRect(ctx, rect.x + 22, rect.y - 42, 94, 34, 17);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 22px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(slot.label, rect.x + 69, rect.y - 24);
  }
  ctx.fillStyle = '#b83a1e';
  ctx.beginPath();
  ctx.arc(640, 336, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#fff3e0';
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 26px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('VS', 640, 337);
  if (game.doubled) {
    ctx.fillStyle = '#ffb400';
    roundedRect(ctx, 566, 382, 148, 38, 19);
    ctx.fill();
    ctx.fillStyle = '#5c3d00';
    ctx.font = '900 22px Arial, sans-serif';
    ctx.fillText('DOUBLE x2', 640, 402);
  }
}

function drawPlayerHand(ctx, game) {
  const lead = game.trick.leader === 'fox' ? game.trick.foxCard : null;
  const legal = game.phase === 'awaitPlayer' ? legalPlays(game.playerHand, lead) : game.playerHand;
  const shakeX = game.shake > 0 ? Math.sin(game.time * 70) * 7 * game.shake : 0;
  game.playerHand.forEach((card, i) => {
    const rect = playerCardRect(i, game.playerHand.length);
    const dealSlide = game.phase === 'deal' ? (1 - game.dealAnim) * 190 : 0;
    const lifted = i === game.hover || i === game.selected ? 26 : 0;
    drawCard(ctx, card, { ...rect, x: rect.x + shakeX, y: rect.y + dealSlide }, {
      isTrump: card.suit === game.trump.id,
      highlight: game.phase === 'awaitPlayer' && legal.includes(card),
      dimmed: game.phase === 'awaitPlayer' && !legal.includes(card),
      lift: lifted,
    });
  });
}

function drawParticles(ctx, game) {
  for (const particle of game.particles) {
    ctx.save();
    ctx.translate(particle.x, particle.y);
    ctx.rotate(particle.spin);
    ctx.globalAlpha = Math.max(0, Math.min(1, particle.life));
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

export function drawGame(ctx, game, time) {
  game.time = time;
  drawGarden(ctx, time);
  if (game.screen === 'title') drawTitleScreen(ctx, game);
  else if (game.screen === 'win') drawWinScreen(ctx, game);
  else if (game.screen === 'lose') drawLoseScreen(ctx, game);
  else drawPlayTable(ctx, game);
}

// Deterministic scenes for screenshots: the game's own renderer drawing
// real match states, never a mock-up.
export function stageShot(game, scene, time) {
  game.time = time;
  game.particles = [];
  game.timer = 0;
  game.pending = '';
  if (scene === 'title') {
    game.screen = 'title';
    game.phase = 'title';
    return game;
  }
  if (scene === 'win' || scene === 'lose') {
    game.screen = scene;
    game.phase = scene;
    game.playerPetals = scene === 'win' ? 63 : 38;
    game.foxPetals = scene === 'win' ? 41 : 61;
    game.playerHearts = scene === 'win' ? 3 : 1;
    game.foxHearts = scene === 'win' ? 1 : 3;
    return game;
  }
  // Cover: mid-duel, both hands out, trick decided, score in plain sight.
  game.screen = 'play';
  game.phase = 'trickShow';
  game.round = 2;
  game.trickNumber = 5;
  game.trump = trumpForRound(2);
  game.playerPetals = 34;
  game.foxPetals = 27;
  game.playerHearts = 3;
  game.foxHearts = 2;
  game.playerHand = [
    { suit: 'sun', value: 9 },
    { suit: 'leaf', value: 4 },
    { suit: 'drop', value: 8 },
    { suit: 'star', value: 6 },
    { suit: 'sun', value: 2 },
  ];
  game.foxHand = [
    { suit: 'sun', value: 8 },
    { suit: 'drop', value: 3 },
    { suit: 'star', value: 9 },
    { suit: 'leaf', value: 5 },
    { suit: 'drop', value: 6 },
  ];
  game.revealedFox = 2;
  game.peeked = false;
  game.drawPile = new Array(14).fill({ suit: 'sun', value: 1 });
  game.trick = {
    leader: 'fox',
    foxCard: { suit: 'leaf', value: 7 },
    playerCard: { suit: 'leaf', value: 9 },
  };
  game.lastResult = { winner: 'player', petals: 8, bonusLabel: '', why: 'Higher LEAF takes it' };
  game.banner = 'YOU WIN THIS TRICK +8';
  game.bannerKind = 'player';
  game.message = 'Higher LEAF takes it - trump is LEAF this round';
  game.charms = { peek: 1, swap: 2, double: 1 };
  game.doubled = false;
  game.selected = 0;
  game.hover = 2;
  game.trickPop = 0;
  burstPetals(game, 640, 320, 18);
  for (const particle of game.particles) {
    particle.x += particle.vx * 0.32;
    particle.y += particle.vy * 0.32 + 26;
    particle.life = 0.85;
  }
  return game;
}

function bootBrowserGame() {
  const canvas = document.getElementById('game');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const game = createGame(Date.now() % 1000000007);
  let last = performance.now();

  function toGameCoords(event) {
    const box = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - box.left) / box.width) * VIEW_W,
      y: ((event.clientY - box.top) / box.height) * VIEW_H,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    const point = toGameCoords(event);
    game.hover = -1;
    for (let i = game.playerHand.length - 1; i >= 0; i--) {
      if (pointInRect(point.x, point.y, playerCardRect(i, game.playerHand.length))) {
        game.hover = i;
        break;
      }
    }
  });
  canvas.addEventListener('pointerdown', (event) => {
    const point = toGameCoords(event);
    handleClick(game, point.x, point.y);
  });
  window.addEventListener('keydown', (event) => {
    if (['ArrowLeft', 'ArrowRight', ' '].includes(event.key)) event.preventDefault();
    handleKey(game, event.key.length === 1 ? event.key.toLowerCase() : event.key);
  });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    updateGame(game, dt);
    drawGame(ctx, game, game.time);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (typeof document !== 'undefined' && document.getElementById) {
  bootBrowserGame();
}
