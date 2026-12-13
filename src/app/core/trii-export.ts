import { getFavoriteColorSwatch } from './trii-logic';
import { TRII_REGIONS } from './trii-presets';
import { TriiCharacter } from './trii-types';

export async function exportTriiCardPng(
  character: TriiCharacter,
  svgElementId = 'main-trii-avatar-svg'
): Promise<boolean> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }
  const svgEl = document.getElementById(svgElementId);
  if (!svgEl) return false;

  const serializer = new XMLSerializer();
  const cloned = svgEl.cloneNode(true) as SVGElement;
  cloned.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  cloned.setAttribute('width', '420');
  cloned.setAttribute('height', '602');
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

    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 600;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    const fav = getFavoriteColorSwatch(character.favoriteColorId);
    const region = TRII_REGIONS[character.regionCode] ?? TRII_REGIONS.BD;

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, 960, 600);
    bg.addColorStop(0, '#F8FAFC');
    bg.addColorStop(1, '#E2E8F0');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 960, 600);

    // Subtle radial spotlight
    const glow = ctx.createRadialGradient(270, 310, 30, 270, 310, 260);
    glow.addColorStop(0, '#FFFFFF');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 600, 600);

    // Top-left brand pill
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

    // Draw character avatar
    ctx.drawImage(img, 70, 36, 385, 550);

    // Right Profile Card
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = 'rgba(15, 23, 42, 0.08)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 8;
    ctx.beginPath();
    ctx.roundRect(500, 72, 412, 456, 28);
    ctx.fill();
    ctx.shadowColor = 'transparent';

    // Color Accent Strip inside card
    ctx.fillStyle = fav.hex;
    ctx.beginPath();
    ctx.roundRect(528, 102, 356, 10, 5);
    ctx.fill();

    // Name
    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 15px Plus Jakarta Sans, system-ui, sans-serif';
    ctx.fillText('Name', 532, 152);
    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 38px Outfit, system-ui, sans-serif';
    ctx.fillText(character.name || 'Trii', 532, 196);

    // Gender & Favorite Color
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

    // Creator
    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 15px Plus Jakarta Sans, system-ui, sans-serif';
    ctx.fillText('Creator', 532, 348);
    ctx.fillStyle = '#1E293B';
    ctx.font = '600 22px Plus Jakarta Sans, system-ui, sans-serif';
    ctx.fillText(character.creator || 'NanoBinanas', 532, 380);

    // Region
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
    URL.revokeObjectURL(url);
  }
}
