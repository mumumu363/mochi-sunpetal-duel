// The bright daytime garden the duel is played in: blue sky, a big sun,
// rolling green hills, a picket fence, flower beds and the round tea
// table with its checkered cloth. Everything is vector shapes, no
// image assets, and nothing is dark enough to swallow the cards.

import { VIEW_H, VIEW_W } from './card-render.js';

export function drawGarden(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, '#8fd4f7');
  sky.addColorStop(0.55, '#cdeffd');
  sky.addColorStop(1, '#eaf9e3');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  drawSun(ctx, 1150, 96, 52, time);
  drawCloud(ctx, 210 + Math.sin(time * 0.12) * 14, 84, 1);
  drawCloud(ctx, 760 + Math.cos(time * 0.09) * 18, 58, 0.75);
  drawCloud(ctx, 1020, 150, 0.6);

  // Rolling hills.
  ctx.fillStyle = '#9ede8a';
  ctx.beginPath();
  ctx.ellipse(180, 520, 520, 240, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7ed37a';
  ctx.beginPath();
  ctx.ellipse(1120, 540, 560, 260, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5fbf63';
  ctx.fillRect(0, 560, VIEW_W, VIEW_H - 560);
  ctx.beginPath();
  ctx.ellipse(640, 585, 760, 120, 0, 0, Math.PI * 2);
  ctx.fill();

  drawFence(ctx);
  drawFlowerBeds(ctx, time);
  drawTable(ctx);
}

function drawSun(ctx, x, y, r, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(time * 0.2) * 0.04);
  ctx.strokeStyle = '#ffb400';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r * 1.18, Math.sin(a) * r * 1.18);
    ctx.lineTo(Math.cos(a) * r * 1.5, Math.sin(a) * r * 1.5);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffd23c';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8a812';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();
}

function drawCloud(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 74, 30, 0, 0, Math.PI * 2);
  ctx.ellipse(-48, 8, 48, 22, 0, 0, Math.PI * 2);
  ctx.ellipse(50, 8, 52, 24, 0, 0, Math.PI * 2);
  ctx.ellipse(4, -20, 46, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFence(ctx) {
  ctx.fillStyle = '#fff7e8';
  for (let x = 18; x < VIEW_W; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 392);
    ctx.lineTo(x + 13, 372);
    ctx.lineTo(x + 26, 392);
    ctx.lineTo(x + 26, 452);
    ctx.lineTo(x, 452);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillRect(0, 402, VIEW_W, 10);
  ctx.fillRect(0, 432, VIEW_W, 10);
}

function drawFlowerBeds(ctx, time) {
  const colors = ['#f2603c', '#ffd23c', '#ff7fa5', '#ffffff', '#b388ff'];
  for (let i = 0; i < 46; i++) {
    const x = (i * 173) % VIEW_W + 14;
    const y = 640 + ((i * 57) % 66);
    const sway = Math.sin(time * 1.6 + i) * 2;
    ctx.strokeStyle = '#2f7d3a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y + 16);
    ctx.lineTo(x + sway, y);
    ctx.stroke();
    ctx.fillStyle = colors[i % colors.length];
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(x + sway + Math.cos(a) * 6, y + Math.sin(a) * 6, 5.5, 4, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#e8a812';
    ctx.beginPath();
    ctx.arc(x + sway, y, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTable(ctx) {
  // Wooden rim, then the cream-and-coral checkered cloth.
  ctx.fillStyle = 'rgba(70,45,20,0.25)';
  ctx.beginPath();
  ctx.ellipse(640, 408, 492, 196, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b5763a';
  ctx.beginPath();
  ctx.ellipse(640, 392, 492, 196, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff6e3';
  ctx.beginPath();
  ctx.ellipse(640, 384, 462, 180, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(640, 384, 462, 180, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = 'rgba(242,96,60,0.16)';
  const cell = 58;
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 18; col++) {
      if ((row + col) % 2 === 0) {
        ctx.fillRect(160 + col * cell, 196 + row * cell, cell, cell);
      }
    }
  }
  // A painted petal ring in the middle of the cloth.
  ctx.strokeStyle = 'rgba(232,168,18,0.55)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(640, 340, 238, 112, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = '#8a5426';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(640, 392, 492, 196, 0, 0, Math.PI * 2);
  ctx.stroke();
}

export function drawPetalRain(ctx, time, count) {
  const colors = ['#f2603c', '#ffd23c', '#ff7fa5', '#7ed37a', '#8fd4f7'];
  for (let i = 0; i < count; i++) {
    const speed = 46 + (i % 5) * 13;
    const x = ((i * 211) % VIEW_W) + Math.sin(time * 2 + i * 1.7) * 22;
    const y = ((i * 137 + time * speed) % (VIEW_H + 60)) - 30;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(time * (1 + (i % 3) * 0.5) + i);
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
