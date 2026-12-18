// The four garden suits of the Sunpetal Duel. Every suit is told apart by
// colour AND by shape, so a card reads at thumbnail size and for players
// who cannot rely on colour alone: a coral sun, a green leaf, a blue drop
// and a golden star.

export const SUITS = [
  { id: 'sun', name: 'SUN', color: '#f2603c', dark: '#b83a1e', pale: '#ffe3d6' },
  { id: 'leaf', name: 'LEAF', color: '#3f9e4d', dark: '#256b31', pale: '#dcf2dd' },
  { id: 'drop', name: 'DROP', color: '#2e8fd6', dark: '#1b5f93', pale: '#d9eefb' },
  { id: 'star', name: 'STAR', color: '#e8a812', dark: '#a87408', pale: '#fdf0cd' },
];

export function suitById(id) {
  return SUITS.find((suit) => suit.id === id) || SUITS[0];
}

// Trump rotates one step each round, so no suit is safe for long.
export function trumpForRound(round) {
  return SUITS[(round - 1) % SUITS.length];
}

export function drawSuitIcon(ctx, suitId, x, y, size, colorOverride) {
  const suit = suitById(suitId);
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = colorOverride || suit.color;
  ctx.strokeStyle = colorOverride || suit.color;
  if (suitId === 'sun') drawSunIcon(ctx, size);
  else if (suitId === 'leaf') drawLeafIcon(ctx, size);
  else if (suitId === 'drop') drawDropIcon(ctx, size);
  else drawStarIcon(ctx, size);
  ctx.restore();
}

function drawSunIcon(ctx, size) {
  const r = size * 0.34;
  ctx.lineWidth = size * 0.13;
  ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * 1.25);
    ctx.lineTo(Math.cos(a) * r * 1.85, Math.sin(a) * r * 1.85);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.arc(-r * 0.3, -r * 0.3, r * 0.32, 0, Math.PI * 2);
  ctx.fill();
}

function drawLeafIcon(ctx, size) {
  const s = size * 0.62;
  ctx.beginPath();
  ctx.moveTo(-s * 0.7, s * 0.7);
  ctx.quadraticCurveTo(-s * 0.75, -s * 0.55, s * 0.75, -s * 0.75);
  ctx.quadraticCurveTo(s * 0.7, s * 0.6, -s * 0.7, s * 0.7);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = size * 0.09;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-s * 0.55, s * 0.55);
  ctx.quadraticCurveTo(0, 0, s * 0.55, -s * 0.55);
  ctx.stroke();
}

function drawDropIcon(ctx, size) {
  const s = size * 0.6;
  ctx.beginPath();
  ctx.moveTo(0, -s);
  ctx.bezierCurveTo(s * 0.75, -s * 0.1, s * 0.62, s * 0.55, 0, s * 0.8);
  ctx.bezierCurveTo(-s * 0.62, s * 0.55, -s * 0.75, -s * 0.1, 0, -s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.ellipse(-s * 0.22, s * 0.28, s * 0.14, s * 0.24, 0.4, 0, Math.PI * 2);
  ctx.fill();
}

function drawStarIcon(ctx, size) {
  const outer = size * 0.66;
  const inner = outer * 0.48;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.arc(0, 0, outer * 0.2, 0, Math.PI * 2);
  ctx.fill();
}
