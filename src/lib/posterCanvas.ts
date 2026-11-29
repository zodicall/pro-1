import { formatTrNumber } from './surplusMath';

export type PosterFormat = 'story' | 'landscape';

export interface SharePosterPayload {
  format: PosterFormat;
  benchmarkLabel: string;
  profitModeLabel: string;
  bossStartTime: string;
  shiftHours: number;
  careerYears: number;
  stolenYears: number;
  selfYearBlocks: number;
  stolenYearBlocks: number;
  laborSharePct: number;
  capitalSharePct: number;
  shorterWeekDays: number;
  source: string;
}

/**
 * Returns the grammatically accurate Turkish ablative suffix ('DAN/'DEN/'TAN/'TEN) for a HH:MM clock time.
 */
export function getTurkishClockAblative(timeStr: string, uppercase = false): string {
  const parts = timeStr.split(':');
  const mins = Number(parts[1] ?? 0);
  const hours = Number(parts[0] ?? 0);
  const target = mins === 0 ? hours : mins;
  const lastDigit = target % 10;

  let suffix = 'den';
  if (target === 0 || target === 10 || target === 30) {
    suffix = 'dan';
  } else if (target === 20 || target === 50) {
    suffix = 'den';
  } else if (target === 40) {
    suffix = 'tan';
  } else if (lastDigit === 3 || lastDigit === 4 || lastDigit === 5) {
    suffix = 'ten';
  } else if (lastDigit === 6 || lastDigit === 9) {
    suffix = 'dan';
  } else {
    suffix = 'den';
  }

  return uppercase ? suffix.toLocaleUpperCase('tr-TR') : suffix;
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ');
  let line = '';
  let currentY = y;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

/**
 * Generates a high-contrast Constructivist poster PNG (data URL) matching the site's visual identity.
 * Supports Instagram Story (1080x1920) and X/Twitter Landscape (1200x675).
 */
export function renderSharePosterDataUrl(payload: SharePosterPayload): string {
  const isStory = payload.format === 'story';
  const width = isStory ? 1080 : 1200;
  const height = isStory ? 1920 : 675;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Base stark ink background
  ctx.fillStyle = '#0F0D0C';
  ctx.fillRect(0, 0, width, height);

  // Subtle Constructivist diagonal red wedge
  ctx.fillStyle = 'rgba(204, 20, 20, 0.14)';
  ctx.beginPath();
  if (isStory) {
    ctx.moveTo(460, 0);
    ctx.lineTo(width, 0);
    ctx.lineTo(width, 960);
    ctx.lineTo(140, 1280);
  } else {
    ctx.moveTo(740, 0);
    ctx.lineTo(width, 0);
    ctx.lineTo(width, height);
    ctx.lineTo(540, height);
  }
  ctx.closePath();
  ctx.fill();

  // Outer red poster frame
  ctx.strokeStyle = '#CC1414';
  ctx.lineWidth = isStory ? 10 : 6;
  ctx.strokeRect(
    isStory ? 36 : 24,
    isStory ? 36 : 24,
    width - (isStory ? 72 : 48),
    height - (isStory ? 72 : 48)
  );

  const pad = isStory ? 84 : 64;
  const innerW = width - pad * 2;
  const workerPer100 = Math.round(payload.laborSharePct);
  const bossPer100 = 100 - workerPer100;

  if (isStory) {
    // --- INSTAGRAM STORY (1080 x 1920) ---
    // Top Masthead
    ctx.fillStyle = '#F4EFE6';
    ctx.font = '700 44px "Oswald", Impact, sans-serif';
    ctx.fillText('ARTI DEĞER', pad, 130);

    ctx.fillStyle = '#C8C0B4';
    ctx.font = '500 22px "IBM Plex Mono", monospace';
    ctx.fillText('2025 RESMİ BİLANÇO HESABI', pad, 168);

    ctx.strokeStyle = '#3A3430';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pad, 198);
    ctx.lineTo(width - pad, 198);
    ctx.stroke();

    // Benchmark badge line
    ctx.fillStyle = '#F87171';
    ctx.font = '700 26px "IBM Plex Mono", monospace';
    ctx.fillText(
      `${payload.benchmarkLabel.toUpperCase()} · ${payload.profitModeLabel.toUpperCase()}`,
      pad,
      258
    );

    // Towering Hero Statement
    ctx.fillStyle = '#F4EFE6';
    ctx.font = '700 94px "Oswald", Impact, sans-serif';
    let nextY = drawWrappedText(ctx, 'BEN SAAT', pad, 390, innerW, 102);

    ctx.fillStyle = '#EF4444';
    ctx.font = '700 148px "Oswald", Impact, sans-serif';
    ctx.fillText(
      `${payload.bossStartTime}’${getTurkishClockAblative(payload.bossStartTime, true)}`,
      pad,
      nextY + 42
    );

    ctx.fillStyle = '#F4EFE6';
    ctx.font = '700 94px "Oswald", Impact, sans-serif';
    nextY = drawWrappedText(
      ctx,
      'SONRA PATRONA ÇALIŞIYORUM.',
      pad,
      nextY + 148,
      innerW,
      104
    );

    // Big Red Stamp Box
    const stampY = nextY + 34;
    ctx.fillStyle = '#CC1414';
    ctx.fillRect(pad, stampY, innerW, 210);

    ctx.fillStyle = '#FEE2E2';
    ctx.font = '600 24px "IBM Plex Mono", monospace';
    ctx.fillText(
      `GÜNDE ${payload.shiftHours} SAAT · ${payload.careerYears} YILLIK ÇALIŞMA HAYATIMDA`,
      pad + 34,
      stampY + 58
    );

    ctx.fillStyle = '#F4EFE6';
    ctx.font = '700 72px "Oswald", Impact, sans-serif';
    ctx.fillText(
      `${formatTrNumber(payload.stolenYears, 1)} TAM YIL PATRONA`,
      pad + 34,
      stampY + 150
    );

    // 100 TL Split Bar
    const barY = stampY + 266;
    ctx.fillStyle = '#C8C0B4';
    ctx.font = '600 24px "IBM Plex Mono", monospace';
    ctx.fillText('ÜRETTİĞİM HER 100 BİRİMİN DAĞILIMI:', pad, barY);

    const barH = 76;
    const wWidth = Math.max(120, Math.round((innerW * payload.laborSharePct) / 100));
    const bWidth = innerW - wWidth;

    ctx.fillStyle = '#F4EFE6';
    ctx.fillRect(pad, barY + 24, wWidth, barH);
    ctx.fillStyle = '#CC1414';
    ctx.fillRect(pad + wWidth, barY + 24, bWidth, barH);

    ctx.strokeStyle = '#F4EFE6';
    ctx.lineWidth = 3;
    ctx.strokeRect(pad, barY + 24, innerW, barH);

    ctx.fillStyle = '#0F0D0C';
    ctx.font = '700 28px "Oswald", sans-serif';
    ctx.fillText(`BEN: ${workerPer100}`, pad + 20, barY + 73);

    ctx.fillStyle = '#F4EFE6';
    ctx.fillText(`PATRON: ${bossPer100}`, pad + wWidth + 20, barY + 73);

    // Waffle Year Matrix
    const gridY = barY + 156;
    ctx.fillStyle = '#F4EFE6';
    ctx.font = '600 22px "IBM Plex Mono", monospace';
    ctx.fillText(
      `HER KUTU = 1 YILIM (BEYAZ: ${payload.selfYearBlocks} YIL · KIRMIZI: ${payload.stolenYearBlocks} YIL)`,
      pad,
      gridY
    );

    const cols = 10;
    const gap = 10;
    const cellSize = Math.floor((innerW - gap * (cols - 1)) / cols);
    const totalBlocks = Math.min(45, payload.careerYears);
    for (let i = 0; i < totalBlocks; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const cx = pad + col * (cellSize + gap);
      const cy = gridY + 24 + row * (cellSize * 0.65 + gap);
      ctx.fillStyle = i < payload.selfYearBlocks ? '#F4EFE6' : '#CC1414';
      ctx.fillRect(cx, cy, cellSize, Math.round(cellSize * 0.65));
    }

    // Bottom Shorter Week Callout & Source
    const footerY = height - 210;
    ctx.strokeStyle = '#3A3430';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pad, footerY);
    ctx.lineTo(width - pad, footerY);
    ctx.stroke();

    ctx.fillStyle = '#F4EFE6';
    ctx.font = '600 28px "Public Sans", sans-serif';
    ctx.fillText(
      `Patronun payının yarısı izin olsa: Haftada ${formatTrNumber(payload.shorterWeekDays, 1)} gün yeterdi.`,
      pad,
      footerY + 56
    );

    ctx.fillStyle = '#A89F93';
    ctx.font = '500 20px "IBM Plex Mono", monospace';
    drawWrappedText(ctx, `Kaynak: ${payload.source}`, pad, footerY + 106, innerW, 28);
  } else {
    // --- X / LANDSCAPE CARD (1200 x 675) ---
    // Top Masthead Row
    ctx.fillStyle = '#F4EFE6';
    ctx.font = '700 32px "Oswald", Impact, sans-serif';
    ctx.fillText('ARTI DEĞER', pad, 84);

    ctx.fillStyle = '#F87171';
    ctx.font = '700 18px "IBM Plex Mono", monospace';
    ctx.fillText(
      `${payload.benchmarkLabel.toUpperCase()} · ${payload.profitModeLabel.toUpperCase()}`,
      pad + 178,
      82
    );

    ctx.strokeStyle = '#3A3430';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pad, 106);
    ctx.lineTo(width - pad, 106);
    ctx.stroke();

    // Left 60%: Main Headline + 100 TL Bar
    const leftW = 630;
    ctx.fillStyle = '#F4EFE6';
    ctx.font = '700 66px "Oswald", Impact, sans-serif';
    ctx.fillText('BEN SAAT', pad, 186);

    ctx.fillStyle = '#EF4444';
    ctx.font = '700 90px "Oswald", Impact, sans-serif';
    ctx.fillText(
      `${payload.bossStartTime}’${getTurkishClockAblative(payload.bossStartTime, true)} SONRA`,
      pad,
      282
    );

    ctx.fillStyle = '#F4EFE6';
    ctx.font = '700 64px "Oswald", Impact, sans-serif';
    ctx.fillText('PATRONA ÇALIŞIYORUM.', pad, 358);

    // Split bar
    const barY = 404;
    const barH = 54;
    const wWidth = Math.max(96, Math.round((leftW * payload.laborSharePct) / 100));
    const bWidth = leftW - wWidth;

    ctx.fillStyle = '#F4EFE6';
    ctx.fillRect(pad, barY, wWidth, barH);
    ctx.fillStyle = '#CC1414';
    ctx.fillRect(pad + wWidth, barY, bWidth, barH);
    ctx.strokeStyle = '#F4EFE6';
    ctx.lineWidth = 2;
    ctx.strokeRect(pad, barY, leftW, barH);

    ctx.fillStyle = '#0F0D0C';
    ctx.font = '700 22px "Oswald", sans-serif';
    ctx.fillText(`BEN: %${workerPer100}`, pad + 14, barY + 35);
    ctx.fillStyle = '#F4EFE6';
    ctx.fillText(`PATRON: %${bossPer100}`, pad + wWidth + 14, barY + 35);

    ctx.fillStyle = '#DCD5C9';
    ctx.font = '600 20px "Public Sans", sans-serif';
    ctx.fillText(
      `Patronun payının yarısı izin olsa: Haftada ${formatTrNumber(payload.shorterWeekDays, 1)} gün çalışmak yeterdi.`,
      pad,
      504
    );

    // Right 40%: Red Stamp + Mini Waffle Matrix
    const rightX = pad + leftW + 44;
    const rightW = width - rightX - pad;

    ctx.fillStyle = '#CC1414';
    ctx.fillRect(rightX, 134, rightW, 146);

    ctx.fillStyle = '#FEE2E2';
    ctx.font = '600 16px "IBM Plex Mono", monospace';
    ctx.fillText(`${payload.careerYears} YILLIK ÖMÜRDE`, rightX + 22, 174);

    ctx.fillStyle = '#F4EFE6';
    ctx.font = '700 44px "Oswald", Impact, sans-serif';
    ctx.fillText(
      `${formatTrNumber(payload.stolenYears, 1)} YIL PATRONA`,
      rightX + 22,
      240,
      rightW - 44
    );

    ctx.fillStyle = '#C8C0B4';
    ctx.font = '600 15px "IBM Plex Mono", monospace';
    ctx.fillText(
      `HER KUTU = 1 YIL (${payload.selfYearBlocks} BEN / ${payload.stolenYearBlocks} PATRON)`,
      rightX,
      316
    );

    const cols = 7;
    const gap = 8;
    const cellW = Math.floor((rightW - gap * (cols - 1)) / cols);
    const cellH = 26;
    const totalBlocks = Math.min(45, payload.careerYears);
    for (let i = 0; i < totalBlocks; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const cx = rightX + col * (cellW + gap);
      const cy = 332 + row * (cellH + gap);
      if (cy + cellH > 555) break;
      ctx.fillStyle = i < payload.selfYearBlocks ? '#F4EFE6' : '#CC1414';
      ctx.fillRect(cx, cy, cellW, cellH);
    }

    // Bottom source bar
    ctx.strokeStyle = '#3A3430';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pad, 580);
    ctx.lineTo(width - pad, 580);
    ctx.stroke();

    ctx.fillStyle = '#A89F93';
    ctx.font = '500 16px "IBM Plex Mono", monospace';
    ctx.fillText(`Kaynak: ${payload.source} · ARTI DEĞER 2025`, pad, 616);
  }

  return canvas.toDataURL('image/png');
}

export function downloadSharePosterPng(payload: SharePosterPayload): string {
  const dataUrl = renderSharePosterDataUrl(payload);
  if (!dataUrl) return '';
  const link = document.createElement('a');
  const slug = payload.benchmarkLabel
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  link.download = `arti-deger-${slug || 'omur-faturam'}-${payload.format}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return dataUrl;
}
