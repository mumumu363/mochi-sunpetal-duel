// Card faces, card backs and the table layout every screen shares. One
// drawCard paints the player's fan, the fox's revealed cards, the trick
// in the middle and the title fan, so values and suits read the same
// everywhere: a huge value, a huge suit shape, colour on the border.

import { drawSuitIcon, suitById } from './suits.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;

export function playerCardRect(index, count) {
  const w = 146;
  const h = 204;
  const step = 122;
  const total = w + step * (count - 1);
  const x = 640 - total / 2 + index * step;
  const fan = (index - (count - 1) / 2) * 0.045;
  return { x, y: 498 + Math.abs(index - (count - 1) / 2) * 7, w, h, angle: fan };
}

export function foxCardRect(index, count) {
  const w = 108;
  const h = 150;
  const step = 96;
  const total = w + step * (count - 1);
  const x = 655 - total / 2 + index * step;
  const fan = (index - (count - 1) / 2) * -0.04;
  return { x, y: 74 + Math.abs(index - (count - 1) / 2) * 5, w, h, angle: fan };
}

export function trickCardRect(side) {
  if (side === 'player') return { x: 492, y: 242, w: 138, h: 192, angle: -0.09 };
  return { x: 652, y: 232, w: 138, h: 192, angle: 0.09 };
}

export function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function drawCard(ctx, card, rect, options) {
  const opts = options || {};
  const suit = suitById(card.suit);
  ctx.save();
  ctx.translate(rect.x + rect.w / 2, rect.y + rect.h / 2);
  ctx.rotate(rect.angle || 0);
  if (opts.lift) ctx.translate(0, -opts.lift);
  if (opts.scaleX !== undefined) ctx.scale(opts.scaleX, 1);
  const w = rect.w;
  const h = rect.h;

  // Shadow, then the cream face with a suit-coloured border.
  ctx.fillStyle = 'rgba(70,45,20,0.28)';
  roundedRect(ctx, -w / 2 + 4, -h / 2 + 7, w, h, 16);
  ctx.fill();
  const face = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  face.addColorStop(0, '#fffdf4');
  face.addColorStop(1, suit.pale);
  ctx.fillStyle = opts.dimmed ? '#e8e2d2' : face;
  roundedRect(ctx, -w / 2, -h / 2, w, h, 16);
  ctx.fill();
  ctx.lineWidth = opts.highlight ? 7 : 5;
  ctx.strokeStyle = opts.highlight ? '#ffb400' : suit.color;
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  roundedRect(ctx, -w / 2 + 7, -h / 2 + 7, w - 14, h - 14, 12);
  ctx.stroke();

  // Value and suit in the corner, huge value and shape in the middle.
  ctx.fillStyle = suit.dark;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = '900 ' + Math.round(w * 0.3) + 'px Arial, sans-serif';
  ctx.fillText(String(card.value), -w / 2 + 10, -h / 2 + 6);
  drawSuitIcon(ctx, card.suit, -w / 2 + w * 0.21, -h / 2 + h * 0.36, w * 0.27);
  drawSuitIcon(ctx, card.suit, 0, h * 0.08, w * 0.78);
  ctx.textAlign = 'center';
  ctx.fillStyle = suit.dark;
  ctx.font = '900 ' + Math.round(w * 0.17) + 'px Arial, sans-serif';
  ctx.fillText(suit.name, 0, h / 2 - h * 0.17);

  if (opts.isTrump) {
    ctx.fillStyle = '#ffb400';
    roundedRect(ctx, -w * 0.34, -h / 2 - 13, w * 0.68, 26, 13);
    ctx.fill();
    ctx.strokeStyle = '#a87408';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#5c3d00';
    ctx.font = '900 15px Arial, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('TRUMP', 0, -h / 2);
  }
  if (opts.dimmed) {
    ctx.fillStyle = 'rgba(90,80,60,0.25)';
    roundedRect(ctx, -w / 2, -h / 2, w, h, 16);
    ctx.fill();
  }
  ctx.restore();
}

export function drawCardBack(ctx, rect, options) {
  const opts = options || {};
  ctx.save();
  ctx.translate(rect.x + rect.w / 2, rect.y + rect.h / 2);
  ctx.rotate(rect.angle || 0);
  if (opts.scaleX !== undefined) ctx.scale(opts.scaleX, 1);
  const w = rect.w;
  const h = rect.h;
  ctx.fillStyle = 'rgba(70,45,20,0.28)';
  roundedRect(ctx, -w / 2 + 4, -h / 2 + 7, w, h, 16);
  ctx.fill();
  const back = ctx.createLinearGradient(0, -h / 2, w / 2, h / 2);
  back.addColorStop(0, '#ff8a5c');
  back.addColorStop(0.55, '#f2603c');
  back.addColorStop(1, '#d94f7a');
  ctx.fillStyle = back;
  roundedRect(ctx, -w / 2, -h / 2, w, h, 16);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#fff3e0';
  ctx.stroke();
  // Petal lattice on the back.
  ctx.fillStyle = 'rgba(255,243,224,0.5)';
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 3; col++) {
      const px = -w / 2 + (col + 0.5) * (w / 3);
      const py = -h / 2 + (row + 0.5) * (h / 4);
      ctx.beginPath();
      ctx.ellipse(px, py, w * 0.09, h * 0.055, (row + col) % 2 ? 0.7 : -0.7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  drawSuitIcon(ctx, 'sun', 0, 0, w * 0.62, '#fff3e0');
  ctx.restore();
}

export function pointInRect(px, py, rect) {
  return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
}
