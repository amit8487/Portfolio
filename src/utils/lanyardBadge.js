const BADGE_WIDTH = 1024;
const BADGE_HEIGHT = 1440;
const ORANGE = '#FF7425';
const BG_DARK = '#0B0B0D';
const PANEL_DARK = '#111114';

function createOffscreenCanvas(width = BADGE_WIDTH, height = BADGE_HEIGHT) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function fitFontSize(ctx, text, fontWeight, fontFamily, startPx, maxWidth) {
  let size = startPx;
  while (size > 28) {
    ctx.font = `${fontWeight} ${size}px ${fontFamily}`;
    if (ctx.measureText(text).width <= maxWidth) return size;
    size -= 4;
  }
  return size;
}

function drawGridAndShell(ctx, width, height, accentRight = false) {
  ctx.fillStyle = BG_DARK;
  ctx.fillRect(0, 0, width, height);

  // Subtle ambient orange glow
  const glow = ctx.createRadialGradient(
    width * (accentRight ? 0.2 : 0.8),
    height * 0.28,
    40,
    width * (accentRight ? 0.2 : 0.8),
    height * 0.28,
    720
  );
  glow.addColorStop(0, 'rgba(255, 116, 37, 0.14)');
  glow.addColorStop(1, 'rgba(255, 116, 37, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Faint architectural grid
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 64; x < width; x += 64) {
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, height);
  }
  for (let y = 64; y < height; y += 64) {
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(width, y + 0.5);
  }
  ctx.stroke();

  // Outer hairline frame inset
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, width - 2, height - 2);

  // Sharp #FF7425 vertical accent strip (matches across front/back seams)
  ctx.fillStyle = ORANGE;
  ctx.fillRect(accentRight ? width - 16 : 0, 0, 16, height);
}

function drawCornerBrackets(ctx, x, y, w, h, arm = 26) {
  ctx.strokeStyle = ORANGE;
  ctx.lineWidth = 3;
  ctx.beginPath();
  // Top-left
  ctx.moveTo(x, y + arm);
  ctx.lineTo(x, y);
  ctx.lineTo(x + arm, y);
  // Top-right
  ctx.moveTo(x + w - arm, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + arm);
  // Bottom-left
  ctx.moveTo(x, y + h - arm);
  ctx.lineTo(x, y + h);
  ctx.lineTo(x + arm, y + h);
  // Bottom-right
  ctx.moveTo(x + w - arm, y + h);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x + w, y + h - arm);
  ctx.stroke();
}

function applyMonochromePixels(ctx, width, height) {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  const contrast = 1.18;
  for (let i = 0; i < data.length; i += 4) {
    const lum = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
    const adj = Math.max(0, Math.min(255, (lum * 0.92 - 128) * contrast + 128));
    data[i] = adj;
    data[i + 1] = adj;
    data[i + 2] = adj;
  }
  ctx.putImageData(imageData, 0, 0);
}

function drawEditorialPortrait(ctx, photo, fx, fy, fw, fh) {
  const offscreen = createOffscreenCanvas(fw, fh);
  const octx = offscreen.getContext('2d');
  if (!octx) return;

  const imgW = photo.naturalWidth || photo.width;
  const imgH = photo.naturalHeight || photo.height;
  const scale = Math.max(fw / imgW, fh / imgH);
  const drawW = imgW * scale;
  const drawH = imgH * scale;
  const drawX = (fw - drawW) / 2;
  const drawY = (fh - drawH) * 0.24;

  const supportsFilter = typeof octx.filter === 'string';
  if (supportsFilter) {
    octx.filter = 'grayscale(100%) contrast(1.18) brightness(0.92)';
    octx.drawImage(photo, drawX, drawY, drawW, drawH);
    octx.filter = 'none';
  } else {
    octx.drawImage(photo, drawX, drawY, drawW, drawH);
    applyMonochromePixels(octx, fw, fh);
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(fx, fy, fw, fh);
  ctx.clip();
  ctx.drawImage(offscreen, fx, fy);

  // Subtle editorial dark vignette for foreground integration
  const fade = ctx.createLinearGradient(0, fy, 0, fy + fh);
  fade.addColorStop(0, 'rgba(11, 11, 13, 0.14)');
  fade.addColorStop(0.55, 'rgba(11, 11, 13, 0.05)');
  fade.addColorStop(1, 'rgba(11, 11, 13, 0.65)');
  ctx.fillStyle = fade;
  ctx.fillRect(fx, fy, fw, fh);
  ctx.restore();
}

function drawMonogramFallback(ctx, fx, fy, fw, fh) {
  const cx = fx + fw / 2;
  const cy = fy + fh / 2;

  ctx.save();
  ctx.beginPath();
  ctx.rect(fx, fy, fw, fh);
  ctx.clip();

  ctx.fillStyle = PANEL_DARK;
  ctx.fillRect(fx, fy, fw, fh);

  const radial = ctx.createRadialGradient(cx, cy - 20, 20, cx, cy, 420);
  radial.addColorStop(0, 'rgba(255, 116, 37, 0.16)');
  radial.addColorStop(0.6, 'rgba(255, 116, 37, 0.03)');
  radial.addColorStop(1, 'rgba(17, 17, 20, 0)');
  ctx.fillStyle = radial;
  ctx.fillRect(fx, fy, fw, fh);

  // Concentric technical rings
  [270, 205, 140].forEach((radius, idx) => {
    ctx.beginPath();
    ctx.strokeStyle =
      idx === 1 ? 'rgba(255, 116, 37, 0.34)' : 'rgba(255, 255, 255, 0.07)';
    ctx.lineWidth = idx === 1 ? 2 : 1.5;
    if (idx === 1) ctx.setLineDash([10, 10]);
    else ctx.setLineDash([]);
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.setLineDash([]);

  // Subtle crosshairs
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx, fy + 40);
  ctx.lineTo(cx, fy + fh - 40);
  ctx.moveTo(fx + 40, cy);
  ctx.lineTo(fx + fw - 40, cy);
  ctx.stroke();

  // Bold AK Monogram
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 220px "Syne", "Inter", system-ui, sans-serif';
  ctx.fillText('AK', cx, cy - 12);

  // Orange underline bar
  ctx.fillStyle = ORANGE;
  ctx.fillRect(cx - 56, cy + 94, 112, 6);

  // Subtitle
  ctx.fillStyle = '#9A9A9A';
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillText('SYSTEMS // VERIFIED', cx, cy + 142);

  ctx.restore();
}

function drawBarcode(ctx, x, y, height) {
  const widths = [4, 2, 7, 3, 2, 6, 3, 5, 2, 8, 3, 2, 5, 4, 2, 7, 3];
  let cursor = x;
  widths.forEach((w, idx) => {
    ctx.fillStyle =
      idx === 7 ? ORANGE : idx % 3 === 0 ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.22)';
    ctx.fillRect(cursor, y, w, height);
    cursor += w + 4;
  });
}

function drawFrontBadge({
  name = 'AMIT KUMAR',
  handle = '@amit8487',
  role = 'BACKEND & SYSTEMS',
  serial = 'AK // 01',
  stack = 'PYTHON · FASTAPI · C++ · REDIS',
  photo = null,
}) {
  const canvas = createOffscreenCanvas();
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  drawGridAndShell(ctx, BADGE_WIDTH, BADGE_HEIGHT, false);

  // Top zone labels kept outside center slot hole (x: 380..644, y: 45..135)
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = ORANGE;
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillText(serial, 72, 92);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#9A9A9A';
  ctx.font = '500 21px "JetBrains Mono", monospace';
  ctx.fillText('PORTFOLIO PASS', 952, 92);

  // Photo or Monogram frame below slot clearance
  const fx = 72;
  const fy = 175;
  const fw = 880;
  const fh = 735;

  if (photo && (photo.naturalWidth || photo.width) > 0) {
    drawEditorialPortrait(ctx, photo, fx, fy, fw, fh);
  } else {
    drawMonogramFallback(ctx, fx, fy, fw, fh);
  }

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(fx, fy, fw, fh);
  drawCornerBrackets(ctx, fx, fy, fw, fh, 28);

  // Sharp #FF7425 horizontal accent strip beneath photo
  ctx.fillStyle = ORANGE;
  ctx.fillRect(72, 944, 880, 6);

  // Role tag
  ctx.textAlign = 'left';
  ctx.font = '700 24px "JetBrains Mono", monospace';
  const roleUpper = role.toUpperCase();
  const pillW = Math.min(880, ctx.measureText(roleUpper).width + 64);
  ctx.fillStyle = 'rgba(255, 116, 37, 0.12)';
  ctx.strokeStyle = 'rgba(255, 116, 37, 0.48)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(72, 982, pillW, 48, 24);
  } else {
    const r = 24;
    ctx.moveTo(72 + r, 982);
    ctx.lineTo(72 + pillW - r, 982);
    ctx.arcTo(72 + pillW, 982, 72 + pillW, 982 + 48, r);
    ctx.arcTo(72 + pillW, 982 + 48, 72, 982 + 48, r);
    ctx.arcTo(72, 982 + 48, 72, 982, r);
    ctx.arcTo(72, 982, 72 + r, 982, r);
  }
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = ORANGE;
  ctx.beginPath();
  ctx.arc(98, 1006, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillText(roleUpper, 116, 1007);

  // Name
  const nameUpper = name.toUpperCase();
  const nameSize = fitFontSize(
    ctx,
    nameUpper,
    '800',
    '"Syne", "Inter", system-ui, sans-serif',
    82,
    880
  );
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 ${nameSize}px "Syne", "Inter", system-ui, sans-serif`;
  ctx.fillText(nameUpper, 72, 1112);

  // Handle
  ctx.fillStyle = '#9A9A9A';
  ctx.font = '500 32px "JetBrains Mono", monospace';
  ctx.fillText(handle, 72, 1188);

  // Bottom stack + barcode strip
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.fillRect(72, 1254, 880, 1);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.font = '500 21px "JetBrains Mono", monospace';
  ctx.fillText(stack.toUpperCase(), 72, 1316);

  drawBarcode(ctx, 810, 1290, 48);

  return canvas.toDataURL('image/png');
}

function drawBackBadge({
  name = 'AMIT KUMAR',
  handle = '@amit8487',
  role = 'BACKEND & SYSTEMS',
  serial = 'AK // 01',
  stack = 'PYTHON · FASTAPI · C++ · REDIS',
  location = 'INDIA (IST / UTC+5:30)',
}) {
  const canvas = createOffscreenCanvas();
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  drawGridAndShell(ctx, BADGE_WIDTH, BADGE_HEIGHT, true);

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = ORANGE;
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillText('// SYSTEMS CREDENTIAL', 72, 92);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#9A9A9A';
  ctx.font = '500 21px "JetBrains Mono", monospace';
  ctx.fillText(serial, 952, 92);

  // Oversized dark typographic mark
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.font = '800 340px "Syne", "Inter", system-ui, sans-serif';
  ctx.fillText('AK', BADGE_WIDTH / 2, 410);

  // Spec cards
  const specs = [
    { label: 'ENGINEER', value: name.toUpperCase() },
    { label: 'DISCIPLINE', value: role.toUpperCase() },
    { label: 'CORE STACK', value: stack.toUpperCase() },
    { label: 'BASE / TIMEZONE', value: location.toUpperCase() },
  ];

  let y = 590;
  specs.forEach(item => {
    ctx.fillStyle = PANEL_DARK;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 2;
    ctx.fillRect(72, y, 880, 132);
    ctx.strokeRect(72, y, 880, 132);

    ctx.fillStyle = ORANGE;
    ctx.fillRect(72, y, 6, 132);

    ctx.textAlign = 'left';
    ctx.font = '700 20px "JetBrains Mono", monospace';
    ctx.fillText(item.label, 108, y + 40);

    ctx.fillStyle = '#FFFFFF';
    const valSize = fitFontSize(
      ctx,
      item.value,
      '700',
      '"JetBrains Mono", monospace',
      30,
      812
    );
    ctx.font = `700 ${valSize}px "JetBrains Mono", monospace`;
    ctx.fillText(item.value, 108, y + 88);

    y += 160;
  });

  ctx.fillStyle = ORANGE;
  ctx.fillRect(72, 1254, 880, 4);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#9A9A9A';
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillText(`${name.toUpperCase()}  //  ${handle}`, 72, 1316);

  drawBarcode(ctx, 810, 1290, 48);

  return canvas.toDataURL('image/png');
}

export function loadBadgePhoto(photoUrl) {
  if (!photoUrl || typeof window === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise(resolve => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => {
      resolve((img.naturalWidth || img.width) > 0 ? img : null);
    };
    img.onerror = () => resolve(null);
    img.src = photoUrl;
  });
}

export function renderBadgeFaces(config = {}) {
  return {
    frontUrl: drawFrontBadge(config),
    backUrl: drawBackBadge(config),
  };
}
