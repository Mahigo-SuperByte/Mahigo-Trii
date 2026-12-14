import { getFavoriteColorSwatch } from './trii-logic';
import { TRII_REGIONS } from './trii-presets';
import { BoothBackdropId, TriiCharacter, TriiExpression } from './trii-types';

async function renderSvgToImage(svgElementId: string, w: number, h: number): Promise<{ img: HTMLImageElement; revoke: () => void } | null> {
  const svgEl = document.getElementById(svgElementId);
  if (!svgEl) return null;

  const serializer = new XMLSerializer();
  const cloned = svgEl.cloneNode(true) as SVGElement;
  cloned.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  cloned.setAttribute('width', String(w));
  cloned.setAttribute('height', String(h));
  const svgString = serializer.serializeToString(cloned);
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = (err) => reject(err);
      image.src = url;
    });
    return { img, revoke: () => URL.revokeObjectURL(url) };
  } catch {
    URL.revokeObjectURL(url);
    return null;
  }
}

export async function exportTriiCardPng(
  character: TriiCharacter,
  svgElementId = 'main-trii-avatar-svg'
): Promise<boolean> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }
  const rendered = await renderSvgToImage(svgElementId, 420, 602);
  if (!rendered) return false;

  try {
    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 600;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    const fav = getFavoriteColorSwatch(character.favoriteColorId);
    const region = TRII_REGIONS[character.regionCode] ?? TRII_REGIONS.BD;

    const bg = ctx.createLinearGradient(0, 0, 960, 600);
    bg.addColorStop(0, '#F8FAFC');
    bg.addColorStop(1, '#E2E8F0');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 960, 600);

    const glow = ctx.createRadialGradient(270, 310, 30, 270, 310, 260);
    glow.addColorStop(0, '#FFFFFF');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 600, 600);

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(36, 32, 275, 58, 16);
    ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 26px Outfit, system-ui, sans-serif';
    ctx.fillText('Geminii Trii', 60, 68);
    ctx.fillStyle = '#64748B';
    ctx.font = '600 13px Plus Jakarta Sans, system-ui, sans-serif';
    ctx.fillText('Nano Binanas', 214, 67);

    ctx.drawImage(rendered.img, 70, 36, 385, 550);

    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = 'rgba(15, 23, 42, 0.08)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 8;
    ctx.beginPath();
    ctx.roundRect(500, 72, 412, 456, 28);
    ctx.fill();
    ctx.shadowColor = 'transparent';

    ctx.fillStyle = fav.hex;
    ctx.beginPath();
    ctx.roundRect(528, 102, 356, 10, 5);
    ctx.fill();

    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 15px Plus Jakarta Sans, system-ui, sans-serif';
    ctx.fillText('Name', 532, 152);
    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 38px Outfit, system-ui, sans-serif';
    ctx.fillText(character.name || 'Trii', 532, 196);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 15px Plus Jakarta Sans, system-ui, sans-serif';
    ctx.fillText('Gender', 532, 256);
    ctx.fillText('Favorite Color', 710, 256);

    ctx.fillStyle = '#1E293B';
    ctx.font = '600 22px Plus Jakarta Sans, system-ui, sans-serif';
    ctx.fillText(character.gender, 532, 288);

    ctx.fillStyle = fav.hex;
    ctx.beginPath();
    ctx.roundRect(710, 270, 22, 22, 5);
    ctx.fill();
    ctx.fillStyle = '#1E293B';
    ctx.fillText(fav.name, 742, 288);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 15px Plus Jakarta Sans, system-ui, sans-serif';
    ctx.fillText('Creator', 532, 348);
    ctx.fillStyle = '#1E293B';
    ctx.font = '600 22px Plus Jakarta Sans, system-ui, sans-serif';
    ctx.fillText(character.creator || 'NanoBinanas', 532, 380);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 15px Plus Jakarta Sans, system-ui, sans-serif';
    ctx.fillText('Nationality / Region', 532, 436);
    ctx.fillStyle = '#1E293B';
    ctx.font = '600 22px Plus Jakarta Sans, system-ui, sans-serif';
    ctx.fillText(region.name, 532, 468);

    const pngUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    const safeName = (character.name || 'trii').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    link.download = `geminii-trii-${safeName}.png`;
    link.href = pngUrl;
    link.click();
    return true;
  } finally {
    rendered.revoke();
  }
}

export async function exportBoothPhotoPng(
  character: TriiCharacter,
  svgElementId: string,
  backdrop: BoothBackdropId,
  expression: TriiExpression,
  caption: string
): Promise<boolean> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }
  const rendered = await renderSvgToImage(svgElementId, 460, 660);
  if (!rendered) return false;

  try {
    const canvas = document.createElement('canvas');
    canvas.width = 760;
    canvas.height = 920;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    // Polaroid outer paper frame
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, 760, 920);

    // Inner photo backdrop box
    const px = 44;
    const py = 44;
    const pw = 672;
    const ph = 700;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 24);
    ctx.clip();

    const grad = ctx.createLinearGradient(px, py, px + pw, py + ph);
    switch (backdrop) {
      case 'sunset-coral':
        grad.addColorStop(0, '#FDBA74');
        grad.addColorStop(0.55, '#FB7185');
        grad.addColorStop(1, '#7C3AED');
        break;
      case 'mint-meadow':
        grad.addColorStop(0, '#BAE6FD');
        grad.addColorStop(0.6, '#A7F3D0');
        grad.addColorStop(1, '#34D399');
        break;
      case 'starry-night':
        grad.addColorStop(0, '#0F172A');
        grad.addColorStop(0.6, '#1E1B4B');
        grad.addColorStop(1, '#312E81');
        break;
      case 'arcade-sky':
        grad.addColorStop(0, '#0EA5E9');
        grad.addColorStop(0.5, '#6366F1');
        grad.addColorStop(1, '#EC4899');
        break;
      case 'studio-light':
      default:
        grad.addColorStop(0, '#FFFFFF');
        grad.addColorStop(1, '#E2E8F0');
        break;
    }
    ctx.fillStyle = grad;
    ctx.fillRect(px, py, pw, ph);

    if (backdrop === 'starry-night') {
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      for (let i = 0; i < 36; i++) {
        const sx = px + ((i * 197) % pw);
        const sy = py + ((i * 113) % (ph * 0.72));
        const r = (i % 3) + 1;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Soft ground floor
    ctx.fillStyle = backdrop === 'starry-night' ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.28)';
    ctx.beginPath();
    ctx.ellipse(380, 695, 220, 40, 0, 0, Math.PI * 2);
    ctx.fill();

    // Draw Trii inside frame
    ctx.drawImage(rendered.img, 150, 72, 460, 660);

    // Top badge
    ctx.fillStyle = 'rgba(15,23,42,0.72)';
    ctx.beginPath();
    ctx.roundRect(px + 20, py + 20, 220, 36, 12);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 15px Outfit, system-ui, sans-serif';
    ctx.fillText(`GeminiiBooth · ${expression.toUpperCase()}`, px + 36, py + 43);

    ctx.restore();

    // Polaroid bottom caption area
    const fav = getFavoriteColorSwatch(character.favoriteColorId);
    ctx.fillStyle = fav.hex;
    ctx.beginPath();
    ctx.roundRect(44, 772, 12, 102, 6);
    ctx.fill();

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 34px Outfit, system-ui, sans-serif';
    ctx.fillText(character.name || 'Trii', 74, 814);

    ctx.fillStyle = '#475569';
    ctx.font = '600 20px Plus Jakarta Sans, system-ui, sans-serif';
    const note = (caption || character.catchphrase || 'Cheering from Trii Plaza!').slice(0, 48);
    ctx.fillText(note, 74, 854);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 14px Plus Jakarta Sans, system-ui, sans-serif';
    ctx.fillText('Geminii Trii · Nano Binanas', 525, 854);

    const pngUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    const safeName = (character.name || 'trii').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    link.download = `geminiibooth-${safeName}-${expression}.png`;
    link.href = pngUrl;
    link.click();
    return true;
  } finally {
    rendered.revoke();
  }
}

export async function exportAvatarFullBodyPng(
  character: TriiCharacter,
  svgElementId = 'main-trii-avatar-svg'
): Promise<boolean> {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  const rendered = await renderSvgToImage(svgElementId, 600, 840);
  if (!rendered) return false;

  try {
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 840;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    const fav = getFavoriteColorSwatch(character.favoriteColorId);
    const grad = ctx.createRadialGradient(300, 775, 10, 300, 775, 180);
    grad.addColorStop(0, fav.hex + '44');
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 680, 600, 160);

    ctx.drawImage(rendered.img, 0, 0, 600, 840);

    const pngUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    const safeName = (character.name || 'trii').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    link.download = `mii-${safeName}-fullbody.png`;
    link.href = pngUrl;
    link.click();
    return true;
  } finally {
    rendered.revoke();
  }
}

export async function exportAvatarFacePng(
  character: TriiCharacter,
  svgElementId = 'main-trii-avatar-svg'
): Promise<boolean> {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  const rendered = await renderSvgToImage(svgElementId, 600, 840);
  if (!rendered) return false;

  try {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    const fav = getFavoriteColorSwatch(character.favoriteColorId);
    const bg = ctx.createRadialGradient(256, 256, 20, 256, 256, 280);
    bg.addColorStop(0, '#FFFFFF');
    bg.addColorStop(0.7, '#F1F5F9');
    bg.addColorStop(1, fav.hex + '22');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 512);

    ctx.save();
    ctx.beginPath();
    ctx.arc(256, 256, 244, 0, Math.PI * 2);
    ctx.clip();

    ctx.drawImage(rendered.img, 70, 20, 460, 460, 20, 20, 472, 472);
    ctx.restore();

    ctx.lineWidth = 8;
    ctx.strokeStyle = fav.hex;
    ctx.beginPath();
    ctx.arc(256, 256, 246, 0, Math.PI * 2);
    ctx.stroke();

    const pngUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    const safeName = (character.name || 'trii').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    link.download = `mii-${safeName}-face.png`;
    link.href = pngUrl;
    link.click();
    return true;
  } finally {
    rendered.revoke();
  }
}
