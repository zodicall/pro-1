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
 * Generates a refined matte charcoal, newsprint, and oxblood protest poster PNG (data URL).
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

  // Base matte charcoal background
  ctx.fillStyle = '#171615';
  ctx.fillRect(0, 0, width, height);

  // Subtle matte oxblood print frame
  ctx.strokeStyle = '#383430';
  ctx.lineWidth = isStory ? 4 : 3;
  ctx.strokeRect(
    isStory ? 40 : 28,
    isStory ? 40 : 28,
    width - (isStory ? 80 : 56),
    height - (isStory ? 80 : 56)
  );

  // Thin top accent bar
  ctx.fillStyle = '#9E2A2B';
  ctx.fillRect(isStory ? 40 : 28, isStory ? 40 : 28, width - (isStory ? 80 : 56), isStory ? 10 : 6);

  const pad = isStory ? 84 : 64;
  const innerW = width - pad * 2;
  const workerPer100 = Math.round(payload.laborSharePct);
  const bossPer100 = 100 - workerPer100;

  if (isStory) {
    // --- INSTAGRAM STORY (1080 x 1920) ---
    ctx.fillStyle = '#F3EFE7';
    ctx.font = '700 42px "Oswald", Impact, sans-serif';
    ctx.fillText('ARTI DEĞER', pad, 134);

    ctx.fillStyle = '#A69F95';
    ctx.font = '500 22px "IBM Plex Mono", monospace';
    ctx.fillText('2025 RESMİ KAYITLARLA ÖMÜR HESABI', pad, 172);

    ctx.strokeStyle = '#34302C';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pad, 202);
    ctx.lineTo(width - pad, 202);
    ctx.stroke();

    ctx.fillStyle = '#D47A72';
    ctx.font = '600 24px "IBM Plex Mono", monospace';
    ctx.fillText(
      `${payload.benchmarkLabel} · ${payload.profitModeLabel}`,
      pad,
      260,
      innerW
    );

    // Towering Hero Statement
    ctx.fillStyle = '#F3EFE7';
    ctx.font = '700 88px "Oswald", Impact, sans-serif';
    let nextY = drawWrappedText(ctx, 'BEN SAAT', pad, 386, innerW, 96);

    ctx.fillStyle = '#D47A72';
    ctx.font = '700 144px "Oswald", Impact, sans-serif';
    ctx.fillText(
      `${payload.bossStartTime}’${getTurkishClockAblative(payload.bossStartTime, true)}`,
      pad,
      nextY + 42
    );

    ctx.fillStyle = '#F3EFE7';
    ctx.font = '700 88px "Oswald", Impact, sans-serif';
    nextY = drawWrappedText(
      ctx,
      'SONRA PATRONA ÇALIŞIYORUM.',
      pad,
      nextY + 146,
      innerW,
      98
    );

    // Matte Oxblood Callout Box
    const stampY = nextY + 36;
    ctx.fillStyle = '#9E2A2B';
    ctx.fillRect(pad, stampY, innerW, 204);

    ctx.fillStyle = '#F3EFE7';
    ctx.font = '500 23px "IBM Plex Mono", monospace';
    ctx.fillText(
      `GÜNDE ${payload.shiftHours} SAAT · ${payload.careerYears} YILLIK ÇALIŞMA HAYATIMDA`,
      pad + 34,
      stampY + 58,
      innerW - 68
    );

    ctx.fillStyle = '#F3EFE7';
    ctx.font = '700 68px "Oswald", Impact, sans-serif';
    ctx.fillText(
      `${formatTrNumber(payload.stolenYears, 1)} TAM YIL ŞİRKET KÂRINA`,
      pad + 34,
      stampY + 148,
      innerW - 68
    );

    // 100 TL Split Bar
    const barY = stampY + 260;
    ctx.fillStyle = '#C4BEB3';
    ctx.font = '500 23px "IBM Plex Mono", monospace';
    ctx.fillText('ÜRETTİĞİM HER 100 TL’NİN DAĞILIMI:', pad, barY);

    const barH = 74;
    const wWidth = Math.max(120, Math.round((innerW * payload.laborSharePct) / 100));
    const bWidth = innerW - wWidth;

    ctx.fillStyle = '#F3EFE7';
    ctx.fillRect(pad, barY + 24, wWidth, barH);
    ctx.fillStyle = '#9E2A2B';
    ctx.fillRect(pad + wWidth, barY + 24, bWidth, barH);

    ctx.strokeStyle = '#383430';
    ctx.lineWidth = 2;
    ctx.strokeRect(pad, barY + 24, innerW, barH);

    ctx.fillStyle = '#181715';
    ctx.font = '700 28px "Oswald", sans-serif';
    ctx.fillText(`BEN: %${workerPer100}`, pad + 20, barY + 72);

    ctx.fillStyle = '#F3EFE7';
    ctx.fillText(`ŞİRKET KÂRI: %${bossPer100}`, pad + wWidth + 20, barY + 72);

    // Waffle Year Matrix
    const gridY = barY + 152;
    ctx.fillStyle = '#E6E0D6';
    ctx.font = '500 21px "IBM Plex Mono", monospace';
    ctx.fillText(
      `HER KUTU = 1 YILIM (AÇIK: ${payload.selfYearBlocks} YIL · KOYU KIRMIZI: ${payload.stolenYearBlocks} YIL)`,
      pad,
      gridY,
      innerW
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
      ctx.fillStyle = i < payload.selfYearBlocks ? '#F3EFE7' : '#9E2A2B';
      ctx.fillRect(cx, cy, cellSize, Math.round(cellSize * 0.65));
    }

    // Bottom Shorter Week Callout & Source
    const footerY = height - 210;
    ctx.strokeStyle = '#34302C';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pad, footerY);
    ctx.lineTo(width - pad, footerY);
    ctx.stroke();

    ctx.fillStyle = '#F3EFE7';
    ctx.font = '600 27px "Public Sans", sans-serif';
    ctx.fillText(
      `Bu kârın yarısı izin olsa: Haftada ${formatTrNumber(payload.shorterWeekDays, 1)} gün çalışmak yeterdi.`,
      pad,
      footerY + 56,
      innerW
    );

    ctx.fillStyle = '#A69F95';
    ctx.font = '500 20px "IBM Plex Mono", monospace';
    drawWrappedText(ctx, `Kaynak: ${payload.source}`, pad, footerY + 106, innerW, 28);
  } else {
    // --- X / LANDSCAPE CARD (1200 x 675) ---
    ctx.fillStyle = '#F3EFE7';
    ctx.font = '700 30px "Oswald", Impact, sans-serif';
    ctx.fillText('ARTI DEĞER', pad, 86);

    ctx.fillStyle = '#D47A72';
    ctx.font = '600 17px "IBM Plex Mono", monospace';
    ctx.fillText(
      `${payload.benchmarkLabel} · ${payload.profitModeLabel}`,
      pad + 174,
      84,
      innerW - 174
    );

    ctx.strokeStyle = '#34302C';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pad, 108);
    ctx.lineTo(width - pad, 108);
    ctx.stroke();

    // Left 60%: Main Headline + 100 TL Bar
    const leftW = 630;
    ctx.fillStyle = '#F3EFE7';
    ctx.font = '700 62px "Oswald", Impact, sans-serif';
    ctx.fillText('BEN SAAT', pad, 186);

    ctx.fillStyle = '#D47A72';
    ctx.font = '700 86px "Oswald", Impact, sans-serif';
    ctx.fillText(
      `${payload.bossStartTime}’${getTurkishClockAblative(payload.bossStartTime, true)} SONRA`,
      pad,
      280,
      leftW
    );

    ctx.fillStyle = '#F3EFE7';
    ctx.font = '700 60px "Oswald", Impact, sans-serif';
    ctx.fillText('PATRONA ÇALIŞIYORUM.', pad, 354, leftW);

    // Split bar
    const barY = 402;
    const barH = 54;
    const wWidth = Math.max(104, Math.round((leftW * payload.laborSharePct) / 100));
    const bWidth = leftW - wWidth;

    ctx.fillStyle = '#F3EFE7';
    ctx.fillRect(pad, barY, wWidth, barH);
    ctx.fillStyle = '#9E2A2B';
    ctx.fillRect(pad + wWidth, barY, bWidth, barH);
    ctx.strokeStyle = '#383430';
    ctx.lineWidth = 2;
    ctx.strokeRect(pad, barY, leftW, barH);

    ctx.fillStyle = '#181715';
    ctx.font = '700 22px "Oswald", sans-serif';
    ctx.fillText(`BEN: %${workerPer100}`, pad + 14, barY + 35);
    ctx.fillStyle = '#F3EFE7';
    ctx.fillText(`ŞİRKET KÂRI: %${bossPer100}`, pad + wWidth + 14, barY + 35);

    ctx.fillStyle = '#D6CFC3';
    ctx.font = '500 19px "Public Sans", sans-serif';
    ctx.fillText(
      `Bu kârın yarısı izin olsa: Haftada ${formatTrNumber(payload.shorterWeekDays, 1)} gün çalışmak yeterdi.`,
      pad,
      504,
      leftW
    );

    // Right 40%: Matte Oxblood Stamp + Mini Waffle Matrix
    const rightX = pad + leftW + 44;
    const rightW = width - rightX - pad;

    ctx.fillStyle = '#9E2A2B';
    ctx.fillRect(rightX, 134, rightW, 144);

    ctx.fillStyle = '#F3EFE7';
    ctx.font = '500 16px "IBM Plex Mono", monospace';
    ctx.fillText(`${payload.careerYears} YILLIK ÖMÜRDE`, rightX + 22, 174, rightW - 44);

    ctx.fillStyle = '#F3EFE7';
    ctx.font = '700 44px "Oswald", Impact, sans-serif';
    ctx.fillText(
      `${formatTrNumber(payload.stolenYears, 1)} YIL KÂRA`,
      rightX + 22,
      238,
      rightW - 44
    );

    ctx.fillStyle = '#C4BEB3';
    ctx.font = '500 15px "IBM Plex Mono", monospace';
    ctx.fillText(
      `HER KUTU = 1 YIL (${payload.selfYearBlocks} BEN / ${payload.stolenYearBlocks} KÂR)`,
      rightX,
      316,
      rightW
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
      ctx.fillStyle = i < payload.selfYearBlocks ? '#F3EFE7' : '#9E2A2B';
      ctx.fillRect(cx, cy, cellW, cellH);
    }

    // Bottom source bar
    ctx.strokeStyle = '#34302C';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pad, 580);
    ctx.lineTo(width - pad, 580);
    ctx.stroke();

    ctx.fillStyle = '#A69F95';
    ctx.font = '500 16px "IBM Plex Mono", monospace';
    ctx.fillText(`Kaynak: ${payload.source} · ARTI DEĞER 2025`, pad, 616, innerW);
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
