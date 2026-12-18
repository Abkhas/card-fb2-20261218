// Procedural rival portraits: each named rival has a face with hat, scarf, eyes and a squint.
import { COLORS } from './constants.js';
import { roundRect, drawSuitGlyph } from './render-cards.js';

function shade(hex, amount) {
  const n = parseInt(hex.replace('#', ''), 16);
  const r = Math.max(0, Math.min(255, ((n >> 16) & 255) + amount));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amount));
  const b = Math.max(0, Math.min(255, (n & 255) + amount));
  return `rgb(${r},${g},${b})`;
}

function drawHat(ctx, hat, rival, p) {
  const accent = rival.accent;
  const dark = '#17121f';
  if (hat === 'wide') {
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.ellipse(50, 25, 43, 10, -0.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#241a2e';
    ctx.beginPath();
    ctx.ellipse(50, 18, 24, 15, 0, Math.PI, Math.PI * 2);
    ctx.lineTo(74, 25);
    ctx.lineTo(26, 25);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.fillRect(27, 19, 46, 5);
    // sweeping feather
    ctx.save();
    ctx.translate(67, 18);
    ctx.rotate(-0.55);
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(10, -18, 28, -26, 38, -24);
    ctx.bezierCurveTo(30, -10, 16, 2, 0, 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(2, 2);
    ctx.lineTo(34, -22);
    ctx.stroke();
    ctx.restore();
  } else if (hat === 'top') {
    ctx.fillStyle = dark;
    ctx.fillRect(31, 1, 38, 26);
    ctx.fillStyle = '#2a2238';
    ctx.beginPath();
    ctx.ellipse(50, 27, 39, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.fillRect(31, 19, 38, 5);
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(31, 1, 38, 26);
  } else if (hat === 'cap') {
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.ellipse(50, 22, 27, 15, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = shade(accent, -50);
    ctx.beginPath();
    ctx.ellipse(58, 24, 26, 6, 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(50, 22, 27, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#2a1a10';
    ctx.beginPath();
    ctx.arc(50, 11, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (hat === 'hood') {
    ctx.fillStyle = shade(accent, -70);
    ctx.beginPath();
    ctx.moveTo(15, 62);
    ctx.bezierCurveTo(8, 30, 24, 5, 50, 5);
    ctx.bezierCurveTo(76, 5, 92, 30, 85, 62);
    ctx.bezierCurveTo(74, 40, 70, 24, 50, 22);
    ctx.bezierCurveTo(30, 24, 26, 40, 15, 62);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (hat === 'tricorn') {
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.moveTo(8, 28);
    ctx.quadraticCurveTo(28, 18, 50, 4);
    ctx.quadraticCurveTo(72, 18, 92, 28);
    ctx.quadraticCurveTo(70, 32, 50, 22);
    ctx.quadraticCurveTo(30, 32, 8, 28);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(50, 15, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (hat === 'plume') {
    ctx.fillStyle = '#20142c';
    ctx.beginPath();
    ctx.ellipse(50, 24, 32, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2c1a3e';
    ctx.fillRect(34, 3, 32, 22);
    ctx.fillStyle = accent;
    ctx.fillRect(34, 18, 32, 5);
    ctx.save();
    ctx.translate(64, 12);
    ctx.rotate(-0.4);
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.ellipse(16, -8, 22, 9, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#16b9e8';
    ctx.beginPath();
    ctx.ellipse(12, -13, 8, 4, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (hat === 'veil') {
    ctx.fillStyle = 'rgba(255,240,210,0.75)';
    ctx.beginPath();
    ctx.moveTo(20, 20);
    ctx.quadraticCurveTo(50, -4, 80, 20);
    ctx.lineTo(86, 62);
    ctx.quadraticCurveTo(68, 48, 50, 46);
    ctx.quadraticCurveTo(32, 48, 14, 62);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(22, 20);
    ctx.quadraticCurveTo(50, 2, 78, 20);
    ctx.stroke();
  } else if (hat === 'helmet') {
    ctx.fillStyle = '#4f6b78';
    ctx.beginPath();
    ctx.arc(50, 28, 30, Math.PI, Math.PI * 2);
    ctx.lineTo(80, 34);
    ctx.lineTo(20, 34);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#2a3a44';
    ctx.fillRect(20, 30, 60, 6);
    ctx.fillStyle = COLORS.gold;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.arc(30 + i * 13, 14, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (hat === 'circlet') {
    ctx.fillStyle = p.hair;
    ctx.beginPath();
    ctx.arc(50, 36, 29, Math.PI * 0.95, Math.PI * 2.05);
    ctx.lineTo(76, 54);
    ctx.lineTo(24, 54);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(24, 30);
    ctx.quadraticCurveTo(50, 18, 76, 30);
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(50, 14);
    ctx.lineTo(56, 24);
    ctx.lineTo(50, 30);
    ctx.lineTo(44, 24);
    ctx.closePath();
    ctx.fill();
  } else if (hat === 'crown') {
    ctx.fillStyle = p.hair;
    ctx.beginPath();
    ctx.arc(50, 34, 28, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.gold;
    ctx.beginPath();
    ctx.moveTo(26, 22);
    ctx.lineTo(26, 6);
    ctx.lineTo(38, 14);
    ctx.lineTo(50, 2);
    ctx.lineTo(62, 14);
    ctx.lineTo(74, 6);
    ctx.lineTo(74, 22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(50, 15, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawPortrait(ctx, rival, x, y, size, opts = {}) {
  const p = rival.portrait;
  const s = size / 100;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // Frame
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = '#0a1024';
  roundRect(ctx, 0, 0, 100, 100, 16);
  ctx.fill();
  ctx.restore();
  ctx.save();
  roundRect(ctx, 2, 2, 96, 96, 14);
  ctx.clip();
  const bg = ctx.createLinearGradient(0, 0, 100, 100);
  bg.addColorStop(0, p.bg);
  bg.addColorStop(1, '#0a1024');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 100, 100);
  // Subtle halo
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.beginPath();
  ctx.arc(50, 42, 40, 0, Math.PI * 2);
  ctx.fill();

  // Hair behind head
  ctx.fillStyle = p.hair;
  ctx.beginPath();
  ctx.ellipse(50, 43, 28, 31, 0, 0, Math.PI * 2);
  ctx.fill();

  // Shoulders / coat
  ctx.fillStyle = shade(rival.accent2, -20);
  ctx.beginPath();
  ctx.moveTo(4, 100);
  ctx.quadraticCurveTo(12, 72, 34, 68);
  ctx.lineTo(66, 68);
  ctx.quadraticCurveTo(88, 72, 96, 100);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = rival.accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(24, 78);
  ctx.lineTo(50, 96);
  ctx.lineTo(76, 78);
  ctx.stroke();

  // Neck
  ctx.fillStyle = shade(p.skin, -18);
  ctx.beginPath();
  ctx.roundRect(41, 60, 18, 16, 6);
  ctx.fill();

  // Scarf
  if (p.scarf) {
    ctx.fillStyle = rival.accent;
    ctx.beginPath();
    ctx.ellipse(50, 72, 27, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = shade(rival.accent, -35);
    ctx.beginPath();
    ctx.ellipse(50, 76, 22, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = rival.accent;
    ctx.beginPath();
    ctx.moveTo(62, 74);
    ctx.lineTo(74, 96);
    ctx.lineTo(64, 98);
    ctx.lineTo(56, 78);
    ctx.closePath();
    ctx.fill();
  }

  // Face
  ctx.fillStyle = p.skin;
  ctx.beginPath();
  ctx.moveTo(31, 36);
  ctx.quadraticCurveTo(30, 64, 50, 71);
  ctx.quadraticCurveTo(70, 64, 69, 36);
  ctx.quadraticCurveTo(68, 18, 50, 17);
  ctx.quadraticCurveTo(32, 18, 31, 36);
  ctx.closePath();
  ctx.fill();
  // Ear
  ctx.fillStyle = shade(p.skin, -12);
  ctx.beginPath();
  ctx.ellipse(29, 47, 4, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Cheek shadow
  ctx.fillStyle = 'rgba(120,60,50,0.12)';
  ctx.beginPath();
  ctx.ellipse(61, 52, 8, 5, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Eyes and brows
  const eyeY = 43;
  const leftX = 40;
  const rightX = 60;
  ctx.strokeStyle = shade(p.hair, -10);
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  // brows
  ctx.beginPath();
  ctx.moveTo(33, 35);
  ctx.lineTo(45, 32);
  ctx.moveTo(55, 32);
  ctx.lineTo(67, 35);
  ctx.stroke();

  const drawEye = (ex, open = true) => {
    if (!open) {
      ctx.strokeStyle = '#2a1a1a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ex - 6, eyeY);
      ctx.quadraticCurveTo(ex, eyeY + 3, ex + 6, eyeY);
      ctx.stroke();
      return;
    }
    ctx.fillStyle = '#fff8ee';
    ctx.beginPath();
    ctx.ellipse(ex, eyeY, 6, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = p.eye;
    ctx.beginPath();
    ctx.arc(ex + 0.5, eyeY, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 0.6, eyeY - 1, 0.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2a1a1a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(ex - 6, eyeY - 1);
    ctx.quadraticCurveTo(ex, eyeY - 5, ex + 6, eyeY - 1);
    ctx.stroke();
  };

  // Accessories that cover eyes
  const acc = p.accessory;
  if (acc === 'monocle') {
    drawEye(leftX, true);
    drawEye(rightX, true);
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(rightX, eyeY, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,210,74,0.75)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(rightX + 9, eyeY + 5);
    ctx.quadraticCurveTo(74, 62, 68, 78);
    ctx.stroke();
    // squint on the other eye
    ctx.strokeStyle = 'rgba(60,30,25,0.6)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(34, 47);
    ctx.lineTo(31, 49);
    ctx.moveTo(46, 47);
    ctx.lineTo(49, 49);
    ctx.stroke();
  } else if (acc === 'spectacles') {
    drawEye(leftX, true);
    drawEye(rightX, true);
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(leftX, eyeY, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(rightX, eyeY, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(leftX + 9, eyeY);
    ctx.lineTo(rightX - 9, eyeY);
    ctx.stroke();
  } else if (acc === 'goggles') {
    ctx.fillStyle = '#2c3a44';
    ctx.beginPath();
    ctx.arc(leftX, eyeY, 9, 0, Math.PI * 2);
    ctx.arc(rightX, eyeY, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6fe3ff';
    ctx.beginPath();
    ctx.arc(leftX, eyeY, 6, 0, Math.PI * 2);
    ctx.arc(rightX, eyeY, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(leftX, eyeY, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(rightX, eyeY, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(leftX + 9, eyeY);
    ctx.lineTo(rightX - 9, eyeY);
    ctx.stroke();
  } else if (acc === 'eyepatch') {
    drawEye(leftX, true);
    ctx.fillStyle = '#17121f';
    ctx.beginPath();
    ctx.ellipse(rightX, eyeY, 9, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#17121f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(31, 34);
    ctx.lineTo(70, 40);
    ctx.stroke();
  } else if (acc === 'mask') {
    drawEye(leftX, true);
    drawEye(rightX, true);
    ctx.fillStyle = rival.accent;
    ctx.beginPath();
    ctx.moveTo(29, 39);
    ctx.quadraticCurveTo(40, 33, 50, 39);
    ctx.quadraticCurveTo(60, 33, 71, 39);
    ctx.quadraticCurveTo(70, 52, 58, 51);
    ctx.quadraticCurveTo(52, 47, 50, 44);
    ctx.quadraticCurveTo(48, 47, 42, 51);
    ctx.quadraticCurveTo(30, 52, 29, 39);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.ellipse(leftX, eyeY, 5, 3, 0, 0, Math.PI * 2);
    ctx.ellipse(rightX, eyeY, 5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    drawEye(leftX, true);
    drawEye(rightX, true);
  }

  // Nose
  ctx.strokeStyle = shade(p.skin, -45);
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(50, 44);
  ctx.quadraticCurveTo(47, 53, 52, 55);
  ctx.stroke();

  // Mouth
  ctx.strokeStyle = '#6b2430';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  if (p.beautyMark) {
    ctx.moveTo(42, 61);
    ctx.quadraticCurveTo(50, 65, 59, 60);
  } else {
    ctx.moveTo(43, 61);
    ctx.quadraticCurveTo(50, 63, 58, 61);
  }
  ctx.stroke();
  if (p.beautyMark) {
    ctx.fillStyle = '#2a1418';
    ctx.beginPath();
    ctx.arc(62, 57, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  if (p.moustache) {
    ctx.strokeStyle = shade(p.hair, 10);
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(42, 57);
    ctx.quadraticCurveTo(50, 54, 58, 57);
    ctx.stroke();
  }
  if (p.beard) {
    ctx.fillStyle = p.hair;
    ctx.beginPath();
    ctx.moveTo(33, 55);
    ctx.quadraticCurveTo(36, 74, 50, 76);
    ctx.quadraticCurveTo(64, 74, 67, 55);
    ctx.quadraticCurveTo(58, 64, 50, 63);
    ctx.quadraticCurveTo(42, 64, 33, 55);
    ctx.closePath();
    ctx.fill();
  }
  // Earring
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(28, 55, 3.5, 0, Math.PI * 2);
  ctx.stroke();

  // Hat on top
  drawHat(ctx, p.hat, rival, p);

  // Remove the clip, keep the portrait scale for the frame border.
  ctx.restore();
  ctx.strokeStyle = opts.border ?? COLORS.gold;
  ctx.lineWidth = opts.borderWidth ?? 3;
  roundRect(ctx, 1.5, 1.5, 97, 97, 15);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 1;
  roundRect(ctx, 5, 5, 90, 90, 12);
  ctx.stroke();
  ctx.restore();
}

export { drawSuitGlyph };
