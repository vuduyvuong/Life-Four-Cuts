import { CapturedPhoto, CaptureCount, FrameTemplate, SlotRect } from '../types/booth';
import { getFilterById } from '../data/filters';

const imageCache = new Map<string, HTMLImageElement>();

export function loadImage(src: string): Promise<HTMLImageElement> {
  const cached = imageCache.get(src);
  if (cached && cached.complete && cached.naturalWidth > 0) {
    return Promise.resolve(cached);
  }
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imageCache.set(src, img);
      resolve(img);
    };
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function buildSlotPath(ctx: CanvasRenderingContext2D, slot: SlotRect): void {
  const { x, y, w, h, chamfer, radius } = slot;
  ctx.beginPath();
  if (chamfer && chamfer > 0) {
    const c = Math.min(chamfer, w / 4, h / 4);
    ctx.moveTo(x + c, y);
    ctx.lineTo(x + w - c, y);
    ctx.lineTo(x + w, y + c);
    ctx.lineTo(x + w, y + h - c);
    ctx.lineTo(x + w - c, y + h);
    ctx.lineTo(x + c, y + h);
    ctx.lineTo(x, y + h - c);
    ctx.lineTo(x, y + c);
    ctx.closePath();
  } else if (radius && radius > 0) {
    const r = Math.min(radius, w / 2, h / 2);
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  } else {
    ctx.rect(x, y, w, h);
  }
}

function drawCoverInSlot(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  slot: SlotRect,
  cssFilter: string
): void {
  ctx.save();
  buildSlotPath(ctx, slot);
  ctx.clip();

  const scale = Math.max(slot.w / img.naturalWidth, slot.h / img.naturalHeight);
  const sw = slot.w / scale;
  const sh = slot.h / scale;
  const sx = (img.naturalWidth - sw) / 2;
  const sy = (img.naturalHeight - sh) / 2;

  ctx.filter = cssFilter && cssFilter !== 'none' ? cssFilter : 'none';
  ctx.drawImage(img, sx, sy, sw, sh, slot.x, slot.y, slot.w, slot.h);
  ctx.filter = 'none';
  ctx.restore();
}

function drawEmptySlotPlaceholder(
  ctx: CanvasRenderingContext2D,
  slot: SlotRect,
  index: number,
  isDark: boolean
): void {
  ctx.save();
  buildSlotPath(ctx, slot);
  ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.07)' : 'rgba(120, 105, 112, 0.12)';
  ctx.fill();
  ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.18)' : 'rgba(120, 105, 112, 0.28)';
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 10]);
  ctx.stroke();

  ctx.setLineDash([]);
  ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.35)' : 'rgba(110, 95, 102, 0.48)';
  ctx.font = '700 38px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`0${index + 1}`, slot.x + slot.w / 2, slot.y + slot.h / 2);
  ctx.restore();
}

function drawDesignerBackground(
  ctx: CanvasRenderingContext2D,
  frame: FrameTemplate,
  caption: string,
  showDate: boolean
): void {
  const style = frame.style;
  if (!style) return;
  const { width: w, height: h } = frame;

  // Base fill
  if (style.bgAccent) {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, style.bg);
    grad.addColorStop(1, style.bgAccent);
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = style.bg;
  }
  ctx.fillRect(0, 0, w, h);

  // Subtle Y2K technical grid
  if (style.y2kGrid) {
    ctx.save();
    ctx.strokeStyle = 'rgba(99, 102, 241, 0.10)';
    ctx.lineWidth = 1.5;
    for (let x = 0; x <= w; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Outer border frame
  if (style.border) {
    ctx.save();
    ctx.strokeStyle = style.border;
    ctx.lineWidth = 6;
    ctx.strokeRect(24, 24, w - 48, h - 48);
    ctx.restore();
  }

  // 35mm film sprocket holes along both sides
  if (style.filmSprockets) {
    ctx.save();
    ctx.fillStyle = '#2d2722';
    const holeW = 46;
    const holeH = 62;
    for (let y = 60; y < h - 90; y += 110) {
      ctx.beginPath();
      ctx.roundRect(52, y, holeW, holeH, 10);
      ctx.roundRect(w - 52 - holeW, y, holeW, holeH, 10);
      ctx.fill();
    }
    // Side film frame numbers
    ctx.fillStyle = style.subTextColor;
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ['32A', '33A', '34A', '35A'].forEach((label, idx) => {
      const slot = frame.slots[idx];
      if (!slot) return;
      ctx.fillText(label, 134, slot.y + slot.h / 2);
      ctx.fillText(`▸ ${idx + 1}`, w - 134, slot.y + slot.h / 2);
    });
    ctx.restore();
  }

  // Footer typography
  const finalCaption = (caption.trim() || style.defaultCaption).toUpperCase();
  const dateText = formatDateStamp(new Date());

  ctx.save();
  ctx.fillStyle = style.textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 34px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(finalCaption, w / 2, h - 104);

  if (showDate) {
    ctx.fillStyle = style.subTextColor;
    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillText(dateText, w / 2, h - 56);
  }
  ctx.restore();
}

export function formatDateStamp(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}.${mm}.${dd}`;
}

export interface ComposeOptions {
  frame: FrameTemplate;
  photos: CapturedPhoto[];
  captureCount: CaptureCount;
  globalFilterId: string;
  caption: string;
  showDate: boolean;
}

/**
 * Renders the complete high-resolution photo strip onto a target Canvas.
 */
export async function composeStripToCanvas(
  canvas: HTMLCanvasElement,
  options: ComposeOptions
): Promise<void> {
  const { frame, photos, captureCount, globalFilterId, caption, showDate } = options;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  canvas.width = frame.width;
  canvas.height = frame.height;
  ctx.clearRect(0, 0, frame.width, frame.height);

  // Preload frame image & captured photos in parallel
  const [frameImg, loadedPhotos] = await Promise.all([
    frame.kind === 'image' && frame.imageSrc ? loadImage(frame.imageSrc) : Promise.resolve(null),
    Promise.all(
      photos.map(async (p) => ({
        photo: p,
        img: await loadImage(p.dataUrl),
      }))
    ),
  ]);

  // Build mapping from each slot index -> photo entry
  // If frame has 8 slots (2x4) and user chose 4-shot mode, duplicate each photo across the row (2 printable strips).
  const slotAssignments: Array<{ img: HTMLImageElement; filterCss: string } | null> =
    frame.slots.map((_, slotIdx) => {
      let photoIdx = slotIdx;
      if (frame.slotCount === 8 && captureCount === 4) {
        photoIdx = Math.floor(slotIdx / 2);
      }
      const entry = loadedPhotos[photoIdx];
      if (!entry) return null;
      const activeFilter = getFilterById(globalFilterId);
      return {
        img: entry.img,
        filterCss: activeFilter.cssFilter,
      };
    });

  const isDarkTheme =
    frame.id === 'studio-noir' || frame.id === 'studio-film35' || frame.id === 'lpl-cyber';

  if (frame.kind === 'designer') {
    drawDesignerBackground(ctx, frame, caption, showDate);
    frame.slots.forEach((slot, i) => {
      const assigned = slotAssignments[i];
      if (assigned) {
        drawCoverInSlot(ctx, assigned.img, slot, assigned.filterCss);
      } else {
        drawEmptySlotPlaceholder(ctx, slot, i, isDarkTheme);
      }
      if (frame.style?.slotBorder) {
        ctx.save();
        buildSlotPath(ctx, slot);
        ctx.strokeStyle = frame.style.slotBorder;
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.restore();
      }
    });
    return;
  }

  // Image-based frame
  if (frame.layerOrder === 'over') {
    // Photos underneath, transparent PNG frame on top
    ctx.fillStyle = '#111114';
    ctx.fillRect(0, 0, frame.width, frame.height);
    frame.slots.forEach((slot, i) => {
      const assigned = slotAssignments[i];
      if (assigned) {
        drawCoverInSlot(ctx, assigned.img, slot, assigned.filterCss);
      } else {
        drawEmptySlotPlaceholder(ctx, slot, i, true);
      }
    });
    if (frameImg) {
      ctx.drawImage(frameImg, 0, 0, frame.width, frame.height);
    }
  } else {
    // Opaque artwork frame underneath, photos neatly clipped into exact slot rectangles
    if (frameImg) {
      ctx.drawImage(frameImg, 0, 0, frame.width, frame.height);
    }
    frame.slots.forEach((slot, i) => {
      const assigned = slotAssignments[i];
      if (assigned) {
        drawCoverInSlot(ctx, assigned.img, slot, assigned.filterCss);
      }
    });
  }
}

/**
 * Inspects a user-uploaded PNG to determine its dimensions and whether it has transparent cutouts.
 */
export async function createCustomFrameFromDataUrl(
  dataUrl: string,
  fileName: string
): Promise<FrameTemplate> {
  const img = await loadImage(dataUrl);
  const w = img.naturalWidth || 1200;
  const h = img.naturalHeight || 1800;

  // Sample alpha channel to detect transparent cutouts
  const probe = document.createElement('canvas');
  probe.width = 120;
  probe.height = 180;
  const pctx = probe.getContext('2d');
  let transparentPixels = 0;
  if (pctx) {
    pctx.drawImage(img, 0, 0, probe.width, probe.height);
    const data = pctx.getImageData(0, 0, probe.width, probe.height).data;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] < 120) transparentPixels++;
    }
  }

  const hasTransparency = transparentPixels > 800;
  const sx = w / 1200;
  const sy = h / 1800;

  const baseSlots: SlotRect[] = [
    { x: 160, y: 133, w: 337, h: 290 },
    { x: 526, y: 133, w: 337, h: 290 },
    { x: 160, y: 445, w: 337, h: 285 },
    { x: 526, y: 445, w: 337, h: 285 },
    { x: 160, y: 752, w: 337, h: 288 },
    { x: 526, y: 752, w: 337, h: 288 },
    { x: 160, y: 1062, w: 337, h: 292 },
    { x: 526, y: 1062, w: 337, h: 292 },
  ].map((s) => ({
    x: Math.round(s.x * sx),
    y: Math.round(s.y * sy),
    w: Math.round(s.w * sx),
    h: Math.round(s.h * sy),
  }));

  const cleanName = fileName.replace(/\.png$/i, '').slice(0, 18) || 'Custom PNG';

  return {
    id: `custom-${Date.now()}`,
    name: cleanName,
    nameVi: cleanName,
    category: 'custom',
    kind: 'image',
    imageSrc: dataUrl,
    layerOrder: hasTransparency ? 'over' : 'under',
    width: w,
    height: h,
    slotCount: 8,
    badge: 'PNG',
    slots: baseSlots,
  };
}

/**
 * Generates artistic studio demo photos so recruiters/visitors without a webcam
 * can test every frame, filter, reorder, and HD export in one click.
 */
export function generateDemoPhotos(count: CaptureCount): CapturedPhoto[] {
  const scenes = [
    {
      bg1: '#ff9ebb',
      bg2: '#ffd6a5',
      accent: '#fff0f5',
      emoji: '✌️',
      tag: 'SEOUL · 01',
      title: 'PEACE & SMILE',
    },
    {
      bg1: '#a0c4ff',
      bg2: '#bdb2ff',
      accent: '#eef4ff',
      emoji: '🕶️',
      tag: 'STUDIO · 02',
      title: 'COOL VIBE',
    },
    {
      bg1: '#caffbf',
      bg2: '#9bf6ff',
      accent: '#f0fff4',
      emoji: '🫶',
      tag: 'MEMORY · 03',
      title: 'HEART POSE',
    },
    {
      bg1: '#ffc6ff',
      bg2: '#ffadad',
      accent: '#fff5f7',
      emoji: '✨',
      tag: 'FINALE · 04',
      title: 'GOLDEN HOUR',
    },
    {
      bg1: '#fde68a',
      bg2: '#fca5a5',
      accent: '#fffbeb',
      emoji: '🎧',
      tag: 'BEAT · 05',
      title: 'LO-FI MOOD',
    },
    {
      bg1: '#a7f3d0',
      bg2: '#6ee7b7',
      accent: '#ecfdf5',
      emoji: '🌿',
      tag: 'CAFE · 06',
      title: 'MATCHA DAY',
    },
    {
      bg1: '#c4b5fd',
      bg2: '#f9a8d4',
      accent: '#faf5ff',
      emoji: '📸',
      tag: 'FLASH · 07',
      title: 'CLICK CLICK',
    },
    {
      bg1: '#93c5fd',
      bg2: '#67e8f9',
      accent: '#eff6ff',
      emoji: '🌙',
      tag: 'NIGHT · 08',
      title: 'NEON DREAM',
    },
  ];

  const c = document.createElement('canvas');
  c.width = 800;
  c.height = 600;
  const ctx = c.getContext('2d');
  if (!ctx) return [];

  return scenes.slice(0, count).map((s, idx) => {
    const grad = ctx.createLinearGradient(0, 0, c.width, c.height);
    grad.addColorStop(0, s.bg1);
    grad.addColorStop(1, s.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, c.width, c.height);

    // Soft studio bokeh circles
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.arc(160, 130, 120, 0, Math.PI * 2);
    ctx.arc(670, 460, 160, 0, Math.PI * 2);
    ctx.fill();

    // Soft vignette frame
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 10;
    ctx.strokeRect(32, 32, c.width - 64, c.height - 64);

    // Center badge
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.arc(400, 265, 108, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '115px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(s.emoji, 400, 274);

    // Tag pill
    ctx.fillStyle = 'rgba(25, 20, 28, 0.72)';
    ctx.beginPath();
    ctx.roundRect(270, 412, 260, 48, 24);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(s.title, 400, 437);

    ctx.fillStyle = 'rgba(25, 20, 28, 0.65)';
    ctx.font = '700 20px "JetBrains Mono", monospace';
    ctx.fillText(s.tag, 400, 500);

    return {
      id: `demo-${idx}-${Date.now()}`,
      dataUrl: c.toDataURL('image/jpeg', 0.92),
      createdAt: Date.now() + idx,
      filterId: 'original',
    };
  });
}
