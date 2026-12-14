import { ArStickerMode, BackgroundMode } from '../types/booth';

export interface NormalizedLandmark {
  x: number;
  y: number;
  z: number;
}

interface Pt {
  x: number;
  y: number;
}

const FACE_OVAL = [
  10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379,
  378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127,
  162, 21, 54, 103, 67, 109, 10,
];

const LEFT_EYE = [33, 160, 158, 133, 153, 144, 33];
const RIGHT_EYE = [263, 387, 385, 362, 380, 373, 263];
const LIPS_OUTER = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40, 185, 61];
const LEFT_BROW = [70, 63, 105, 66, 107];
const RIGHT_BROW = [336, 296, 334, 293, 300];

function toScreen(lm: NormalizedLandmark, w: number, h: number, mirrored: boolean): Pt {
  return {
    x: (mirrored ? 1 - lm.x : lm.x) * w,
    y: lm.y * h,
  };
}

/**
 * Draws a studio-lit virtual background or DSLR bokeh blur onto target canvas.
 */
export function drawVirtualBackground(
  ctx: CanvasRenderingContext2D,
  video: HTMLVideoElement,
  w: number,
  h: number,
  mode: BackgroundMode,
  mirrored: boolean
): void {
  ctx.save();

  if (mode === 'blur') {
    // Slightly scale video when blurring so edge blur doesn't bleed dark borders
    ctx.filter = 'blur(15px)';
    const pad = 24;
    if (mirrored) {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, -pad, -pad, w + pad * 2, h + pad * 2);
    ctx.filter = 'none';
    ctx.restore();
    return;
  }

  if (mode === 'sky-studio') {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#bae6fd');
    grad.addColorStop(0.55, '#e0f2fe');
    grad.addColorStop(1, '#7dd3fc');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Studio softbox glow
    const glow = ctx.createRadialGradient(w * 0.5, h * 0.32, w * 0.05, w * 0.5, h * 0.45, w * 0.65);
    glow.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
    glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // Subtle cloud bokeh
    ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.beginPath();
    ctx.arc(w * 0.14, h * 0.2, w * 0.11, 0, Math.PI * 2);
    ctx.arc(w * 0.86, h * 0.24, w * 0.14, 0, Math.PI * 2);
    ctx.arc(w * 0.82, h * 0.82, w * 0.09, 0, Math.PI * 2);
    ctx.fill();
  } else if (mode === 'sakura-studio') {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#ffd6e7');
    grad.addColorStop(0.55, '#fff0f6');
    grad.addColorStop(1, '#ffbdd8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const glow = ctx.createRadialGradient(w * 0.5, h * 0.35, 10, w * 0.5, h * 0.45, w * 0.65);
    glow.addColorStop(0, 'rgba(255, 255, 255, 0.7)');
    glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
  } else if (mode === 'cream-studio') {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#fdfbf7');
    grad.addColorStop(1, '#ede4d5');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const glow = ctx.createRadialGradient(w * 0.5, h * 0.32, 10, w * 0.5, h * 0.4, w * 0.6);
    glow.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
    glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
  } else if (mode === 'cyber-studio') {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#090d1a');
    grad.addColorStop(0.5, '#0f172a');
    grad.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle neon grid
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.lineWidth = 1.5;
    const step = Math.max(32, Math.round(w / 18));
    for (let x = 0; x <= w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Cyan & violet rim spotlights
    const leftGlow = ctx.createRadialGradient(w * 0.15, h * 0.25, 10, w * 0.15, h * 0.25, w * 0.45);
    leftGlow.addColorStop(0, 'rgba(14, 165, 233, 0.38)');
    leftGlow.addColorStop(1, 'rgba(14, 165, 233, 0)');
    ctx.fillStyle = leftGlow;
    ctx.fillRect(0, 0, w, h);

    const rightGlow = ctx.createRadialGradient(w * 0.88, h * 0.72, 10, w * 0.88, h * 0.72, w * 0.45);
    rightGlow.addColorStop(0, 'rgba(249, 115, 22, 0.28)');
    rightGlow.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = rightGlow;
    ctx.fillRect(0, 0, w, h);
  }

  ctx.restore();
}

function drawHeart(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.3);
  ctx.bezierCurveTo(-size * 0.55, -size * 0.25, -size, size * 0.35, 0, size);
  ctx.bezierCurveTo(size, size * 0.35, size * 0.55, -size * 0.25, 0, size * 0.3);
  ctx.fill();
  ctx.restore();
}

function drawSparkle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2;
    ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
    ctx.lineTo(Math.cos(angle + Math.PI / 4) * (r * 0.28), Math.sin(angle + Math.PI / 4) * (r * 0.28));
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Renders AR Face Stickers anchored to MediaPipe 468 facial landmarks
 * with scale-invariant inter-ocular sizing and head-roll rotation tracking.
 */
export function drawFaceArSticker(
  ctx: CanvasRenderingContext2D,
  landmarks: NormalizedLandmark[],
  w: number,
  h: number,
  sticker: ArStickerMode,
  mirrored: boolean
): void {
  if (sticker === 'none' || landmarks.length < 455) return;

  const eyeA = toScreen(landmarks[33], w, h, mirrored);
  const eyeB = toScreen(landmarks[263], w, h, mirrored);
  const leftEye = eyeA.x < eyeB.x ? eyeA : eyeB;
  const rightEye = eyeA.x < eyeB.x ? eyeB : eyeA;

  const eyeCenter: Pt = {
    x: (leftEye.x + rightEye.x) / 2,
    y: (leftEye.y + rightEye.y) / 2,
  };
  const eyeDist = Math.hypot(rightEye.x - leftEye.x, rightEye.y - leftEye.y);
  const roll = Math.atan2(rightEye.y - leftEye.y, rightEye.x - leftEye.x);

  const forehead = toScreen(landmarks[10], w, h, mirrored);
  const chin = toScreen(landmarks[152], w, h, mirrored);
  const nose = toScreen(landmarks[1], w, h, mirrored);
  const cheekA = toScreen(landmarks[205], w, h, mirrored);
  const cheekB = toScreen(landmarks[425], w, h, mirrored);
  const faceHeight = Math.hypot(chin.x - forehead.x, chin.y - forehead.y);

  ctx.save();

  if (sticker === 'cat-ears') {
    // 1. Cat ears above forehead, tilted with head roll
    ctx.save();
    ctx.translate(forehead.x, forehead.y);
    ctx.rotate(roll);

    const earSpread = eyeDist * 0.68;
    const earBaseY = -faceHeight * 0.04;
    const earW = eyeDist * 0.44;
    const earH = eyeDist * 0.58;

    [-1, 1].forEach((side) => {
      const cx = side * earSpread;
      // Outer ear
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(2.5, eyeDist * 0.03);
      ctx.beginPath();
      ctx.moveTo(cx - side * earW * 0.45, earBaseY);
      ctx.quadraticCurveTo(cx + side * earW * 0.05, earBaseY - earH * 1.15, cx + side * earW * 0.52, earBaseY - earH * 0.85);
      ctx.quadraticCurveTo(cx + side * earW * 0.72, earBaseY - earH * 0.2, cx + side * earW * 0.42, earBaseY + earH * 0.14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner pink ear
      ctx.fillStyle = '#fda4af';
      ctx.beginPath();
      ctx.moveTo(cx - side * earW * 0.22, earBaseY - earH * 0.06);
      ctx.quadraticCurveTo(cx + side * earW * 0.1, earBaseY - earH * 0.82, cx + side * earW * 0.38, earBaseY - earH * 0.62);
      ctx.quadraticCurveTo(cx + side * earW * 0.46, earBaseY - earH * 0.2, cx + side * earW * 0.25, earBaseY + earH * 0.02);
      ctx.closePath();
      ctx.fill();
    });
    ctx.restore();

    // 2. Cute pink nose & whiskers anchored to nose tip
    ctx.save();
    ctx.translate(nose.x, nose.y);
    ctx.rotate(roll);
    const nr = eyeDist * 0.1;
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.ellipse(0, 0, nr * 1.25, nr * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();

    // Whiskers
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = Math.max(2, eyeDist * 0.022);
    ctx.lineCap = 'round';
    [-1, 1].forEach((side) => {
      [-0.22, 0, 0.22].forEach((angleOffset, i) => {
        const yOff = (i - 1) * eyeDist * 0.09;
        ctx.beginPath();
        ctx.moveTo(side * eyeDist * 0.25, yOff);
        ctx.lineTo(
          side * eyeDist * 0.74,
          yOff + Math.sin(angleOffset) * eyeDist * 0.22
        );
        ctx.stroke();
      });
    });
    ctx.restore();
  } else if (sticker === 'y2k-shades') {
    ctx.save();
    ctx.translate(eyeCenter.x, eyeCenter.y);
    ctx.rotate(roll);

    const glassW = eyeDist * 1.48;
    const lensW = glassW * 0.42;
    const lensH = eyeDist * 0.34;
    const gap = glassW * 0.08;

    // Metallic rim & dark iridescent lenses
    const lensGrad = ctx.createLinearGradient(0, -lensH / 2, 0, lensH / 2);
    lensGrad.addColorStop(0, 'rgba(14, 165, 233, 0.88)');
    lensGrad.addColorStop(0.48, 'rgba(15, 23, 42, 0.94)');
    lensGrad.addColorStop(1, 'rgba(56, 189, 248, 0.82)');

    ctx.lineWidth = Math.max(3, eyeDist * 0.04);
    ctx.strokeStyle = '#e2e8f0';
    ctx.fillStyle = lensGrad;

    // Bridge
    ctx.beginPath();
    ctx.moveTo(-gap, -lensH * 0.18);
    ctx.quadraticCurveTo(0, -lensH * 0.38, gap, -lensH * 0.18);
    ctx.stroke();

    // Left & Right sleek lenses
    [-1, 1].forEach((side) => {
      const xStart = side === -1 ? -gap - lensW : gap;
      ctx.beginPath();
      ctx.roundRect(xStart, -lensH * 0.48, lensW, lensH, [
        lensH * 0.22,
        lensH * 0.22,
        lensH * 0.42,
        lensH * 0.42,
      ]);
      ctx.fill();
      ctx.stroke();

      // Glossy reflection slash
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(xStart + 3, -lensH * 0.44, lensW - 6, lensH - 6, lensH * 0.2);
      ctx.clip();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.beginPath();
      ctx.moveTo(xStart + lensW * 0.16, -lensH * 0.5);
      ctx.lineTo(xStart + lensW * 0.4, -lensH * 0.5);
      ctx.lineTo(xStart + lensW * 0.18, lensH * 0.6);
      ctx.lineTo(xStart - lensW * 0.04, lensH * 0.6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });

    ctx.restore();
  } else if (sticker === 'heart-blush') {
    const blushR = eyeDist * 0.25;
    [cheekA, cheekB].forEach((cheek) => {
      const grad = ctx.createRadialGradient(cheek.x, cheek.y, 1, cheek.x, cheek.y, blushR);
      grad.addColorStop(0, 'rgba(251, 113, 133, 0.55)');
      grad.addColorStop(1, 'rgba(251, 113, 133, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cheek.x, cheek.y, blushR, 0, Math.PI * 2);
      ctx.fill();

      drawHeart(ctx, cheek.x, cheek.y - blushR * 0.35, blushR * 0.45, '#fb7185');
    });

    // Floating sparkles near temples
    ctx.save();
    ctx.translate(forehead.x, forehead.y);
    ctx.rotate(roll);
    drawSparkle(ctx, -eyeDist * 0.72, -eyeDist * 0.1, eyeDist * 0.14, '#fef08a');
    drawSparkle(ctx, eyeDist * 0.74, -eyeDist * 0.16, eyeDist * 0.17, '#ffffff');
    drawSparkle(ctx, eyeDist * 0.55, -eyeDist * 0.38, eyeDist * 0.1, '#7dd3fc');
    ctx.restore();
  } else if (sticker === 'crown') {
    ctx.save();
    ctx.translate(forehead.x, forehead.y);
    ctx.rotate(roll);

    const cw = eyeDist * 1.15;
    const ch = eyeDist * 0.62;
    const baseY = -faceHeight * 0.12;

    const goldGrad = ctx.createLinearGradient(0, baseY - ch, 0, baseY);
    goldGrad.addColorStop(0, '#fef08a');
    goldGrad.addColorStop(0.55, '#facc15');
    goldGrad.addColorStop(1, '#d97706');

    ctx.fillStyle = goldGrad;
    ctx.strokeStyle = '#fef9c3';
    ctx.lineWidth = Math.max(2, eyeDist * 0.025);

    ctx.beginPath();
    ctx.moveTo(-cw * 0.44, baseY);
    ctx.lineTo(-cw * 0.52, baseY - ch * 0.78);
    ctx.lineTo(-cw * 0.22, baseY - ch * 0.36);
    ctx.lineTo(0, baseY - ch);
    ctx.lineTo(cw * 0.22, baseY - ch * 0.36);
    ctx.lineTo(cw * 0.52, baseY - ch * 0.78);
    ctx.lineTo(cw * 0.44, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sky-blue center jewel + side pearls
    ctx.fillStyle = '#0ea5e9';
    ctx.beginPath();
    ctx.arc(0, baseY - ch * 0.3, eyeDist * 0.075, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-cw * 0.26, baseY - ch * 0.2, eyeDist * 0.045, 0, Math.PI * 2);
    ctx.arc(cw * 0.26, baseY - ch * 0.2, eyeDist * 0.045, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  } else if (sticker === 'angel-halo') {
    ctx.save();
    ctx.translate(forehead.x, forehead.y);
    ctx.rotate(roll);

    const haloY = -faceHeight * 0.28;
    const rx = eyeDist * 0.62;
    const ry = eyeDist * 0.16;

    ctx.shadowColor = '#fde047';
    ctx.shadowBlur = 18;
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = Math.max(5, eyeDist * 0.075);
    ctx.beginPath();
    ctx.ellipse(0, haloY, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(2, eyeDist * 0.025);
    ctx.beginPath();
    ctx.ellipse(0, haloY, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    drawSparkle(ctx, -rx * 1.1, haloY - ry * 0.4, eyeDist * 0.12, '#ffffff');
    drawSparkle(ctx, rx * 1.08, haloY + ry * 0.2, eyeDist * 0.15, '#fef08a');
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Renders the 468-point MediaPipe Face Mesh debug contours & landmarks onto the telemetry overlay.
 */
export function drawFaceMeshDebug(
  ctx: CanvasRenderingContext2D,
  landmarks: NormalizedLandmark[],
  w: number,
  h: number,
  mirrored: boolean
): void {
  if (landmarks.length < 455) return;

  ctx.save();

  const trace = (indices: number[], color: string, width: number) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    indices.forEach((idx, i) => {
      const p = toScreen(landmarks[idx], w, h, mirrored);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();
  };

  trace(FACE_OVAL, 'rgba(56, 189, 248, 0.75)', 1.8);
  trace(LEFT_EYE, 'rgba(125, 211, 252, 0.9)', 1.5);
  trace(RIGHT_EYE, 'rgba(125, 211, 252, 0.9)', 1.5);
  trace(LEFT_BROW, 'rgba(186, 230, 253, 0.8)', 1.4);
  trace(RIGHT_BROW, 'rgba(186, 230, 253, 0.8)', 1.4);
  trace(LIPS_OUTER, 'rgba(14, 165, 233, 0.85)', 1.5);

  // Draw all 468 landmark micro-dots
  ctx.fillStyle = 'rgba(224, 242, 254, 0.72)';
  for (let i = 0; i < landmarks.length; i += 2) {
    const p = toScreen(landmarks[i], w, h, mirrored);
    ctx.fillRect(p.x - 1, p.y - 1, 2, 2);
  }

  ctx.restore();
}
