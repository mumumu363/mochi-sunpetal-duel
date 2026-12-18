// The two duelists, drawn big and bright: Mochi, a round white rice
// cake with a leaf on top, and the flower-crowned fox who hosts the
// garden table. Moods: happy, thinking, smug, sad, celebrating.

export function drawMochi(ctx, x, y, size, mood) {
  ctx.save();
  ctx.translate(x, y);
  const s = size;
  // Soft shadow and squashy body.
  ctx.fillStyle = 'rgba(70,45,20,0.22)';
  ctx.beginPath();
  ctx.ellipse(0, s * 0.52, s * 0.52, s * 0.13, 0, 0, Math.PI * 2);
  ctx.fill();
  const body = ctx.createRadialGradient(-s * 0.2, -s * 0.3, s * 0.1, 0, 0, s * 0.75);
  body.addColorStop(0, '#ffffff');
  body.addColorStop(1, '#ffe9d9');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, 0, s * 0.56, s * 0.52, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = s * 0.035;
  ctx.strokeStyle = '#e8c39a';
  ctx.stroke();
  // Little feet.
  ctx.fillStyle = '#ffd9b8';
  ctx.beginPath();
  ctx.ellipse(-s * 0.3, s * 0.5, s * 0.16, s * 0.08, 0, 0, Math.PI * 2);
  ctx.ellipse(s * 0.3, s * 0.5, s * 0.16, s * 0.08, 0, 0, Math.PI * 2);
  ctx.fill();
  // Leaf sprout.
  ctx.fillStyle = '#3f9e4d';
  ctx.beginPath();
  ctx.ellipse(-s * 0.1, -s * 0.56, s * 0.2, s * 0.09, -0.6, 0, Math.PI * 2);
  ctx.ellipse(s * 0.12, -s * 0.58, s * 0.2, s * 0.09, 0.6, 0, Math.PI * 2);
  ctx.fill();
  // Rosy cheeks.
  ctx.fillStyle = 'rgba(255,140,140,0.65)';
  ctx.beginPath();
  ctx.ellipse(-s * 0.34, s * 0.1, s * 0.11, s * 0.07, 0, 0, Math.PI * 2);
  ctx.ellipse(s * 0.34, s * 0.1, s * 0.11, s * 0.07, 0, 0, Math.PI * 2);
  ctx.fill();
  drawEyes(ctx, s, mood);
  drawMouth(ctx, s, mood);
  if (mood === 'celebrating') drawRaisedArms(ctx, s, '#ffe9d9', '#e8c39a');
  ctx.restore();
}

export function drawFox(ctx, x, y, size, mood) {
  ctx.save();
  ctx.translate(x, y);
  const s = size;
  ctx.fillStyle = 'rgba(70,45,20,0.22)';
  ctx.beginPath();
  ctx.ellipse(0, s * 0.56, s * 0.54, s * 0.13, 0, 0, Math.PI * 2);
  ctx.fill();
  // Big tail curling round the side.
  ctx.fillStyle = '#e8762c';
  ctx.beginPath();
  ctx.ellipse(s * 0.58, s * 0.3, s * 0.3, s * 0.42, 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3e0';
  ctx.beginPath();
  ctx.ellipse(s * 0.74, s * 0.02, s * 0.16, s * 0.24, 0.7, 0, Math.PI * 2);
  ctx.fill();
  // Ears with cream inners.
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#e8762c';
    ctx.beginPath();
    ctx.moveTo(side * s * 0.18, -s * 0.34);
    ctx.lineTo(side * s * 0.52, -s * 0.86);
    ctx.lineTo(side * s * 0.62, -s * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd9b8';
    ctx.beginPath();
    ctx.moveTo(side * s * 0.3, -s * 0.36);
    ctx.lineTo(side * s * 0.5, -s * 0.68);
    ctx.lineTo(side * s * 0.55, -s * 0.28);
    ctx.closePath();
    ctx.fill();
  }
  // Head and cream muzzle.
  const head = ctx.createRadialGradient(-s * 0.15, -s * 0.25, s * 0.1, 0, 0, s * 0.8);
  head.addColorStop(0, '#ffa14f');
  head.addColorStop(1, '#e8762c');
  ctx.fillStyle = head;
  ctx.beginPath();
  ctx.ellipse(0, 0, s * 0.56, s * 0.52, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3e0';
  ctx.beginPath();
  ctx.ellipse(0, s * 0.26, s * 0.34, s * 0.26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a2c14';
  ctx.beginPath();
  ctx.ellipse(0, s * 0.14, s * 0.09, s * 0.065, 0, 0, Math.PI * 2);
  ctx.fill();
  drawFlowerCrown(ctx, s);
  drawEyes(ctx, s, mood);
  drawMouth(ctx, s, mood === 'happy' ? 'smug' : mood, s * 0.3);
  if (mood === 'celebrating') drawRaisedArms(ctx, s, '#e8762c', '#c25a1a');
  ctx.restore();
}

function drawFlowerCrown(ctx, s) {
  const blooms = ['#f2603c', '#ffd23c', '#ff7fa5', '#ffffff', '#f2603c'];
  blooms.forEach((color, i) => {
    const a = Math.PI * (0.78 - i * 0.14);
    const px = Math.cos(a) * s * 0.44;
    const py = -Math.sin(a) * s * 0.46 - s * 0.08;
    ctx.fillStyle = color;
    for (let p = 0; p < 5; p++) {
      const pa = (p / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(px + Math.cos(pa) * s * 0.055, py + Math.sin(pa) * s * 0.055, s * 0.05, s * 0.035, pa, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#e8a812';
    ctx.beginPath();
    ctx.arc(px, py, s * 0.035, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawEyes(ctx, s, mood) {
  ctx.fillStyle = '#3a2410';
  ctx.strokeStyle = '#3a2410';
  ctx.lineWidth = s * 0.045;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    const ex = side * s * 0.2;
    const ey = -s * 0.08;
    if (mood === 'celebrating' || mood === 'happy') {
      ctx.beginPath();
      ctx.arc(ex, ey + s * 0.03, s * 0.07, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
    } else if (mood === 'smug') {
      ctx.beginPath();
      ctx.moveTo(ex - s * 0.07, ey);
      ctx.quadraticCurveTo(ex, ey + s * 0.05, ex + s * 0.07, ey);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.ellipse(ex, ey, s * 0.05, s * 0.075, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex + s * 0.018, ey - s * 0.028, s * 0.018, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3a2410';
    }
  }
  if (mood === 'thinking') {
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, -s * 0.26);
    ctx.lineTo(-s * 0.1, -s * 0.2);
    ctx.moveTo(s * 0.3, -s * 0.26);
    ctx.lineTo(s * 0.1, -s * 0.2);
    ctx.stroke();
  }
}

function drawMouth(ctx, s, mood, baseY) {
  const y = baseY === undefined ? s * 0.16 : baseY;
  ctx.strokeStyle = '#7a4420';
  ctx.lineWidth = s * 0.04;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (mood === 'celebrating') {
    ctx.fillStyle = '#a84a3a';
    ctx.ellipse(0, y + s * 0.04, s * 0.11, s * 0.09, 0, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (mood === 'sad') {
    ctx.arc(0, y + s * 0.14, s * 0.1, Math.PI * 1.15, Math.PI * 1.85);
  } else if (mood === 'smug') {
    ctx.moveTo(-s * 0.08, y);
    ctx.quadraticCurveTo(s * 0.05, y + s * 0.08, s * 0.14, y - s * 0.02);
  } else if (mood === 'thinking') {
    ctx.moveTo(-s * 0.06, y + s * 0.02);
    ctx.lineTo(s * 0.06, y + s * 0.02);
  } else {
    ctx.arc(0, y - s * 0.04, s * 0.11, Math.PI * 0.15, Math.PI * 0.85);
  }
  ctx.stroke();
}

function drawRaisedArms(ctx, s, fill, stroke) {
  ctx.strokeStyle = stroke;
  ctx.lineWidth = s * 0.13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-s * 0.48, s * 0.1);
  ctx.lineTo(-s * 0.78, -s * 0.42);
  ctx.moveTo(s * 0.48, s * 0.1);
  ctx.lineTo(s * 0.78, -s * 0.42);
  ctx.stroke();
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(-s * 0.78, -s * 0.44, s * 0.09, 0, Math.PI * 2);
  ctx.arc(s * 0.78, -s * 0.44, s * 0.09, 0, Math.PI * 2);
  ctx.fill();
}
