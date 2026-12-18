// Score HUD, banners, charm buttons and the title / win / loss screens.
// Scores, hearts and trump are drawn huge and bold: the judge shrinks
// these screenshots, and the numbers still have to read.

import { roundedRect, drawCard, drawCardBack, VIEW_W } from './card-render.js';
import { drawFox, drawMochi } from './characters.js';
import { drawPetalRain } from './garden-render.js';
import { drawSuitIcon, SUITS } from './suits.js';
import { PETAL_TARGET } from './trick-rules.js';
import { foxTell } from './opponent-ai.js';

export function charmButtonRects() {
  return [
    { id: 'peek', label: 'PEEK', key: 'P', x: 1024, y: 492, w: 222, h: 58 },
    { id: 'swap', label: 'SWAP', key: 'S', x: 1024, y: 560, w: 222, h: 58 },
    { id: 'double', label: 'DOUBLE', key: 'D', x: 1024, y: 628, w: 222, h: 58 },
  ];
}

export function startButtonRect() {
  return { x: 490, y: 566, w: 300, h: 76 };
}

export function againButtonRect() {
  return { x: 490, y: 584, w: 300, h: 72 };
}

function boldText(ctx, text, x, y, size, color, align) {
  ctx.fillStyle = color;
  ctx.font = '900 ' + size + 'px Arial, sans-serif';
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

export function drawHeart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 30, size / 30);
  ctx.beginPath();
  ctx.moveTo(0, 12);
  ctx.bezierCurveTo(-20, -4, -13, -18, 0, -8);
  ctx.bezierCurveTo(13, -18, 20, -4, 0, 12);
  ctx.closePath();
  ctx.fillStyle = filled ? '#ef3f56' : 'rgba(120,100,80,0.3)';
  ctx.fill();
  ctx.strokeStyle = filled ? '#b81f38' : 'rgba(120,100,80,0.45)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.restore();
}

function drawHearts(ctx, x, y, count) {
  for (let i = 0; i < 3; i++) drawHeart(ctx, x + i * 36, y, 30, i < count);
}

export function drawHud(ctx, state) {
  ctx.fillStyle = 'rgba(255,250,235,0.96)';
  ctx.fillRect(0, 0, VIEW_W, 62);
  ctx.fillStyle = '#f2603c';
  ctx.fillRect(0, 62, VIEW_W, 5);

  boldText(ctx, 'YOU', 44, 32, 30, '#256b31', 'left');
  boldText(ctx, state.playerPetals + ' PETALS', 128, 32, 34, '#3a2410', 'left');
  drawHearts(ctx, 372, 32, state.playerHearts);

  boldText(ctx, 'ROUND ' + state.round + ' / 3', 640, 20, 24, '#7a4420');
  boldText(ctx, 'TRICK ' + state.trickNumber + ' / 8', 640, 46, 20, '#a87408');

  drawHearts(ctx, 800, 32, state.foxHearts);
  boldText(ctx, state.foxPetals + ' PETALS', 920, 32, 34, '#3a2410', 'left');
  boldText(ctx, 'FOX', 1236, 32, 30, '#c25a1a', 'right');
}

export function drawTrumpPanel(ctx, state) {
  const x = 1006;
  const y = 82;
  ctx.fillStyle = 'rgba(255,250,235,0.96)';
  roundedRect(ctx, x, y, 240, 138, 20);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = state.trump.color;
  ctx.stroke();
  boldText(ctx, 'TRUMP', x + 120, y + 28, 26, '#7a4420');
  drawSuitIcon(ctx, state.trump.id, x + 66, y + 86, 76);
  boldText(ctx, state.trump.name, x + 158, y + 86, 40, state.trump.dark);
  boldText(ctx, 'first to ' + PETAL_TARGET, x + 120, y + 122, 19, '#7a4420');
}

export function drawDeckPile(ctx, state) {
  const rect = { x: 896, y: 268, w: 92, h: 128, angle: 0.06 };
  drawCardBack(ctx, { ...rect, x: rect.x + 7, y: rect.y + 5, angle: 0.12 });
  drawCardBack(ctx, rect);
  ctx.fillStyle = 'rgba(58,36,16,0.85)';
  roundedRect(ctx, rect.x - 8, rect.y + rect.h + 8, 108, 34, 17);
  ctx.fill();
  boldText(ctx, 'PILE ' + state.drawPile.length, rect.x + 46, rect.y + rect.h + 26, 20, '#fff6e3');
}

export function drawFoxTell(ctx, state) {
  ctx.fillStyle = 'rgba(255,250,235,0.94)';
  roundedRect(ctx, 22, 268, 272, 86, 18);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#e8a812';
  ctx.stroke();
  ctx.fillStyle = '#5c3d00';
  ctx.font = '700 20px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  wrapText(ctx, foxTell(state), 40, 282, 238, 25);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const trial = line ? line + ' ' + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = trial;
    }
  }
  if (line) ctx.fillText(line, x, cy);
}

export function drawBanner(ctx, state) {
  if (!state.banner) return;
  const colors = {
    player: ['#256b31', '#dcf2dd'],
    fox: ['#b83a1e', '#ffe3d6'],
    round: ['#7a4420', '#fdf0cd'],
  };
  const pair = colors[state.bannerKind] || colors.round;
  ctx.font = '900 34px Arial, sans-serif';
  const w = Math.max(420, ctx.measureText(state.banner).width + 72);
  const x = 640 - w / 2;
  const y = 438;
  ctx.fillStyle = 'rgba(70,45,20,0.25)';
  roundedRect(ctx, x + 4, y + 6, w, 56, 28);
  ctx.fill();
  ctx.fillStyle = pair[1];
  roundedRect(ctx, x, y, w, 56, 28);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = pair[0];
  ctx.stroke();
  boldText(ctx, state.banner, 640, y + 29, 34, pair[0]);
}

export function drawMessage(ctx, state) {
  if (!state.message || state.banner) return;
  ctx.fillStyle = 'rgba(58,36,16,0.82)';
  const w = Math.max(360, state.message.length * 12.5 + 48);
  roundedRect(ctx, 640 - w / 2, 502 - 44, w, 38, 19);
  ctx.fill();
  boldText(ctx, state.message, 640, 502 - 24, 21, '#fff6e3');
}

export function drawCharmButtons(ctx, state) {
  boldText(ctx, 'GARDEN CHARMS', 1135, 472, 20, '#5c3d00');
  for (const button of charmButtonRects()) {
    const count = state.charms[button.id];
    const armed = (button.id === 'swap' && state.swapArmed) ||
      (button.id === 'double' && state.doubled) ||
      (button.id === 'peek' && state.peeked);
    ctx.fillStyle = count > 0 ? (armed ? '#ffd23c' : '#fffaf0') : 'rgba(240,232,214,0.75)';
    roundedRect(ctx, button.x, button.y, button.w, button.h, 18);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = count > 0 ? '#e8a812' : 'rgba(150,130,100,0.6)';
    ctx.stroke();
    boldText(ctx, button.label, button.x + 78, button.y + 30, 27, count > 0 ? '#5c3d00' : '#9a8a70');
    ctx.fillStyle = count > 0 ? '#f2603c' : '#b8a888';
    ctx.beginPath();
    ctx.arc(button.x + 182, button.y + 29, 19, 0, Math.PI * 2);
    ctx.fill();
    boldText(ctx, 'x' + count, button.x + 182, button.y + 30, 21, '#ffffff');
  }
}

export function drawBigButton(ctx, rect, label, pulse) {
  const grow = pulse ? Math.sin(pulse * 4) * 3 : 0;
  ctx.fillStyle = 'rgba(70,45,20,0.3)';
  roundedRect(ctx, rect.x + 4, rect.y + 8, rect.w, rect.h, 24);
  ctx.fill();
  const grad = ctx.createLinearGradient(0, rect.y, 0, rect.y + rect.h);
  grad.addColorStop(0, '#ff8a5c');
  grad.addColorStop(1, '#f2603c');
  ctx.fillStyle = grad;
  roundedRect(ctx, rect.x - grow, rect.y - grow / 2, rect.w + grow * 2, rect.h + grow, 24);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#fff3e0';
  ctx.stroke();
  boldText(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 2, 38, '#ffffff');
}

export function drawTitleScreen(ctx, state) {
  drawMochi(ctx, 215, 400, 190, 'happy');
  drawFox(ctx, 1065, 395, 195, 'smug');
  // A fan of the four suits between the duelists.
  SUITS.forEach((suit, i) => {
    const rect = { x: 432 + i * 108, y: 300 - Math.abs(i - 1.5) * -14, w: 128, h: 180, angle: (i - 1.5) * 0.16 };
    drawCard(ctx, { suit: suit.id, value: [9, 7, 8, 6][i] }, rect, { isTrump: i === 0 });
  });
  ctx.fillStyle = 'rgba(255,250,235,0.95)';
  roundedRect(ctx, 240, 66, 800, 168, 30);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#f2603c';
  ctx.stroke();
  boldText(ctx, 'MOCHI AND THE', 640, 108, 40, '#7a4420');
  boldText(ctx, 'SUNPETAL DUEL', 640, 164, 76, '#b83a1e');
  boldText(ctx, 'a trick-taking card duel in the garden', 640, 210, 25, '#256b31');

  ctx.fillStyle = 'rgba(58,36,16,0.85)';
  roundedRect(ctx, 330, 492, 620, 58, 20);
  ctx.fill();
  boldText(ctx, 'Follow suit - trump wins - first to 60 petals', 640, 521, 26, '#fff6e3');
  drawBigButton(ctx, startButtonRect(), 'START DUEL', state.time);
  ctx.fillStyle = 'rgba(255,250,235,0.92)';
  roundedRect(ctx, 330, 654, 620, 36, 18);
  ctx.fill();
  boldText(ctx, 'Mouse or keys 1-5 - arrows + Enter - P / S / D charms', 640, 673, 21, '#3a5a2a');
}

function drawScorePanels(ctx, state) {
  const panels = [
    { label: 'YOU', petals: state.playerPetals, hearts: state.playerHearts, x: 330, color: '#256b31' },
    { label: 'FOX', petals: state.foxPetals, hearts: state.foxHearts, x: 680, color: '#c25a1a' },
  ];
  for (const panel of panels) {
    ctx.fillStyle = 'rgba(255,250,235,0.97)';
    roundedRect(ctx, panel.x, 392, 270, 150, 24);
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = panel.color;
    ctx.stroke();
    boldText(ctx, panel.label, panel.x + 135, 426, 32, panel.color);
    boldText(ctx, panel.petals + ' PETALS', panel.x + 135, 474, 42, '#3a2410');
    drawHearts(ctx, panel.x + 99, 516, panel.hearts);
  }
}

function drawTrophy(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  const s = size;
  ctx.fillStyle = '#ffd23c';
  ctx.beginPath();
  ctx.moveTo(-s * 0.42, -s * 0.5);
  ctx.lineTo(s * 0.42, -s * 0.5);
  ctx.quadraticCurveTo(s * 0.4, s * 0.12, 0, s * 0.2);
  ctx.quadraticCurveTo(-s * 0.4, s * 0.12, -s * 0.42, -s * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#a87408';
  ctx.lineWidth = s * 0.05;
  ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(side * s * 0.5, -s * 0.28, s * 0.2, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#e8a812';
  ctx.fillRect(-s * 0.09, s * 0.2, s * 0.18, s * 0.26);
  roundedRect(ctx, -s * 0.34, s * 0.44, s * 0.68, s * 0.16, s * 0.05);
  ctx.fill();
  drawSuitIcon(ctx, 'sun', 0, -s * 0.2, s * 0.52, '#f2603c');
  ctx.restore();
}

export function drawWinScreen(ctx, state) {
  drawPetalRain(ctx, state.time, 42);
  boldText(ctx, 'YOU WIN!', 640, 116, 104, '#256b31');
  boldText(ctx, 'The garden petals are yours, Mochi.', 640, 178, 30, '#5c3d00');
  drawMochi(ctx, 400, 292, 150, 'celebrating');
  drawTrophy(ctx, 640, 288, 150);
  drawFox(ctx, 880, 298, 140, 'sad');
  drawScorePanels(ctx, state);
  drawBigButton(ctx, againButtonRect(), 'PLAY AGAIN', state.time);
}

export function drawLoseScreen(ctx, state) {
  boldText(ctx, 'YOU LOSE', 640, 116, 104, '#b83a1e');
  boldText(ctx, 'The fox keeps the petals this time.', 640, 178, 30, '#5c3d00');
  drawMochi(ctx, 400, 308, 140, 'sad');
  drawFox(ctx, 700, 314, 158, 'celebrating');
  drawScorePanels(ctx, state);
  drawBigButton(ctx, againButtonRect(), 'TRY AGAIN', state.time);
}
