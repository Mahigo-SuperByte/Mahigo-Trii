import {
  DEFAULT_NUSRAT,
  EYE_COLORS,
  FAVORITE_COLORS,
  GLASSES_COLORS,
  HAIR_COLORS,
  MOUTH_COLORS,
  SKIN_TONES,
  TRII_REGIONS,
} from './trii-presets';
import {
  EarringStyleId,
  EyebrowStyleId,
  EyeStyleId,
  FaceShapeId,
  FacialHairStyleId,
  GlassesStyleId,
  HairStyleId,
  HeadwearStyleId,
  MouthStyleId,
  NoseStyleId,
  OutfitStyleId,
  TriiCategoryId,
  TriiCharacter,
  TriiGender,
  TriiHistoryState,
  TriiRegionCode,
  TriiSliderSpec,
} from './trii-types';

export const FACE_SHAPE_OPTIONS: FaceShapeId[] = [
  'oval',
  'round',
  'heart',
  'square',
  'diamond',
  'long',
  'soft',
  'angular',
];

export const HAIR_STYLE_OPTIONS: HairStyleId[] = [
  'side-braid',
  'short-crop',
  'long-waves',
  'bob-cut',
  'twin-pigtails',
  'high-ponytail',
  'curly-afro',
  'spiky-dash',
  'top-bun',
  'side-part',
  'buzz-fade',
  'twin-buns',
];

export const EYEBROW_STYLE_OPTIONS: EyebrowStyleId[] = [
  'natural-arch',
  'thick-straight',
  'thin-curved',
  'bushy',
  'angled-fierce',
  'cheerful-raised',
  'soft-rounded',
  'minimal',
];

export const EYE_STYLE_OPTIONS: EyeStyleId[] = [
  'sparkly-lashes',
  'classic-oval',
  'cheerful-arc',
  'cool-half',
  'starry-anime',
  'round-curious',
  'gentle-almond',
  'cat-eye',
  'wink-left',
  'chill-sleepy',
];

export const NOSE_STYLE_OPTIONS: NoseStyleId[] = [
  'button-hook',
  'small-dot',
  'classic-triangle',
  'rounded-bulb',
  'sharp-bridge',
  'wide-friendly',
  'upturned',
  'minimal-line',
];

export const MOUTH_STYLE_OPTIONS: MouthStyleId[] = [
  'open-smile',
  'gentle-grin',
  'big-laugh',
  'cat-smile',
  'cool-smirk',
  'surprised-o',
  'sweet-pout',
  'tongue-out',
  'calm-line',
  'cheerful-tooth',
];

export const FACIAL_HAIR_OPTIONS: FacialHairStyleId[] = [
  'none',
  'neat-mustache',
  'handlebar',
  'goatee',
  'stubble',
  'full-beard',
  'chin-strap',
  'wizard-beard',
];

export const GLASSES_OPTIONS: GlassesStyleId[] = [
  'none',
  'classic-round',
  'bold-square',
  'cat-eye',
  'aviator-shades',
  'sport-visor',
  'half-rim',
  'star-shades',
];

export const OUTFIT_OPTIONS: OutfitStyleId[] = [
  'national-jersey',
  'casual-hoodie',
  'varsity-jacket',
  'classic-tee',
  'formal-blazer',
  'cozy-sweater',
];

export const EARRING_OPTIONS: EarringStyleId[] = [
  'none',
  'gold-studs',
  'silver-hoops',
  'gem-drops',
];

export const HEADWEAR_OPTIONS: HeadwearStyleId[] = [
  'none',
  'sport-cap',
  'beanie',
  'headband',
  'crown',
];

const RANDOM_NAMES: Record<TriiGender, string[]> = {
  Female: ['Nusrat', 'Sora', 'Elena', 'Amina', 'Priya', 'Chloe', 'Mina', 'Yuna'],
  Male: ['Rafi', 'Kenji', 'Mateo', 'Tariq', 'Liam', 'Arjun', 'Noah', 'Soren'],
  'Non-Binary': ['Alex', 'River', 'Sky', 'Léo', 'Sage', 'Kai', 'Rowan', 'Quinn'],
};

export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function createMulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(list: readonly T[], rng: () => number): T {
  const index = Math.floor(rng() * list.length);
  return list[Math.min(list.length - 1, Math.max(0, index))];
}

export function createRandomTrii(seed = Date.now()): TriiCharacter {
  const rng = createMulberry32(seed);
  const genders: TriiGender[] = ['Female', 'Male', 'Non-Binary'];
  const gender = pick(genders, rng);
  const name = pick(RANDOM_NAMES[gender], rng);
  const regionCodes = Object.keys(TRII_REGIONS) as TriiRegionCode[];
  const regionCode = pick(regionCodes, rng);
  const region = TRII_REGIONS[regionCode];
  const hairSwatch = pick(HAIR_COLORS, rng);
  const skinSwatch = pick(SKIN_TONES.slice(0, 7), rng);
  const eyeSwatch = pick(EYE_COLORS, rng);
  const favSwatch = pick(FAVORITE_COLORS, rng);
  const glassesSwatch = pick(GLASSES_COLORS, rng);
  const mouthSwatch = pick(MOUTH_COLORS, rng);

  const allowFacialHair = gender !== 'Female' && rng() > 0.55;

  return {
    ...DEFAULT_NUSRAT,
    id: `trii-${Math.floor(rng() * 900000 + 100000)}`,
    name,
    gender,
    creator: 'NanoBinanas',
    regionCode,
    catchphrase: region.greeting,

    faceShape: pick(FACE_SHAPE_OPTIONS, rng),
    faceWidth: Number((0.92 + rng() * 0.16).toFixed(2)),
    faceJaw: Number((0.92 + rng() * 0.16).toFixed(2)),
    skinColor: skinSwatch.hex,
    blushEnabled: rng() > 0.45,
    frecklesEnabled: rng() > 0.72,
    beautyMarkEnabled: rng() > 0.75,
    dimplesEnabled: rng() > 0.7,

    hairStyle: pick(HAIR_STYLE_OPTIONS, rng),
    hairColor: hairSwatch.hex,
    hairFlip: rng() > 0.5,
    hairScale: Number((0.95 + rng() * 0.12).toFixed(2)),
    hairY: Math.round((rng() - 0.5) * 6),
    headwear: rng() > 0.72 ? pick(HEADWEAR_OPTIONS.slice(1), rng) : 'none',

    eyebrowStyle: pick(EYEBROW_STYLE_OPTIONS, rng),
    eyebrowColor: hairSwatch.hex,
    eyebrowScale: Number((0.9 + rng() * 0.2).toFixed(2)),
    eyebrowY: Math.round((rng() - 0.5) * 8),
    eyebrowSpacing: Math.round((rng() - 0.5) * 6),
    eyebrowTilt: Math.round((rng() - 0.5) * 14),

    eyeStyle: pick(EYE_STYLE_OPTIONS, rng),
    eyeColor: eyeSwatch.hex,
    eyeScale: Number((0.9 + rng() * 0.22).toFixed(2)),
    eyeY: Math.round((rng() - 0.5) * 8),
    eyeSpacing: Math.round((rng() - 0.5) * 6),
    eyeTilt: Math.round((rng() - 0.5) * 10),

    noseStyle: pick(NOSE_STYLE_OPTIONS, rng),
    noseScale: Number((0.88 + rng() * 0.24).toFixed(2)),
    noseY: Math.round((rng() - 0.5) * 8),

    mouthStyle: pick(MOUTH_STYLE_OPTIONS, rng),
    mouthColor: mouthSwatch.hex,
    mouthScale: Number((0.9 + rng() * 0.22).toFixed(2)),
    mouthWidth: Number((0.92 + rng() * 0.18).toFixed(2)),
    mouthY: Math.round((rng() - 0.5) * 8),

    facialHairStyle: allowFacialHair ? pick(FACIAL_HAIR_OPTIONS.slice(1), rng) : 'none',
    facialHairColor: hairSwatch.hex,
    facialHairScale: 1.0,
    facialHairY: 0,

    glassesStyle: rng() > 0.65 ? pick(GLASSES_OPTIONS.slice(1), rng) : 'none',
    glassesColor: glassesSwatch.hex,
    glassesScale: 1.0,
    glassesY: 0,
    earrings: rng() > 0.6 ? pick(EARRING_OPTIONS.slice(1), rng) : 'none',

    outfitStyle: pick(OUTFIT_OPTIONS, rng),
    favoriteColorId: favSwatch.id,
    bodyHeight: Number((0.92 + rng() * 0.18).toFixed(2)),
    bodyBuild: Number((0.92 + rng() * 0.16).toFixed(2)),
    headScale: Number((0.95 + rng() * 0.1).toFixed(2)),
    showShirtFlag: rng() > 0.35,
  };
}

export function createHistoryState(initial: TriiCharacter): TriiHistoryState {
  return {
    past: [],
    present: initial,
    future: [],
  };
}

export function pushHistory(
  history: TriiHistoryState,
  next: TriiCharacter,
  maxPast = 40
): TriiHistoryState {
  if (JSON.stringify(history.present) === JSON.stringify(next)) {
    return history;
  }
  const nextPast = [...history.past, history.present];
  if (nextPast.length > maxPast) {
    nextPast.shift();
  }
  return {
    past: nextPast,
    present: next,
    future: [],
  };
}

export function undoHistory(history: TriiHistoryState): TriiHistoryState {
  if (history.past.length === 0) return history;
  const previous = history.past[history.past.length - 1];
  return {
    past: history.past.slice(0, -1),
    present: previous,
    future: [history.present, ...history.future],
  };
}

export function redoHistory(history: TriiHistoryState): TriiHistoryState {
  if (history.future.length === 0) return history;
  const next = history.future[0];
  return {
    past: [...history.past, history.present],
    present: next,
    future: history.future.slice(1),
  };
}

export function upsertPlazaRoster(
  roster: TriiCharacter[],
  character: TriiCharacter
): TriiCharacter[] {
  const idx = roster.findIndex((item) => item.id === character.id);
  const copy = { ...character };
  if (idx === -1) {
    return [copy, ...roster];
  }
  return roster.map((item, i) => (i === idx ? copy : item));
}

export function removeFromPlazaRoster(
  roster: TriiCharacter[],
  id: string
): TriiCharacter[] {
  return roster.filter((item) => item.id !== id);
}

export function getSkinShade(hex: string): string {
  const match = SKIN_TONES.find((s) => s.hex.toLowerCase() === hex.toLowerCase());
  return match ? match.shadeHex : '#A66539';
}

export function getHairShade(hex: string): string {
  const match = HAIR_COLORS.find((s) => s.hex.toLowerCase() === hex.toLowerCase());
  return match ? match.shadeHex : '#151314';
}

export function getFavoriteColorSwatch(id: string) {
  return FAVORITE_COLORS.find((c) => c.id === id) ?? FAVORITE_COLORS[0];
}

export function getReactionGreeting(character: TriiCharacter): string {
  const custom = character.catchphrase.trim();
  if (custom.length > 0) return custom;
  const region = TRII_REGIONS[character.regionCode] ?? TRII_REGIONS.BD;
  return `Hi! I'm ${character.name} from ${region.name}!`;
}

export function serializeTrii(character: TriiCharacter): string {
  return JSON.stringify(character);
}

export function deserializeTrii(raw: string): TriiCharacter | null {
  try {
    const parsed = JSON.parse(raw) as Partial<TriiCharacter>;
    if (!parsed || typeof parsed !== 'object') return null;
    if (typeof parsed.name !== 'string' || typeof parsed.id !== 'string') {
      return null;
    }
    return {
      ...DEFAULT_NUSRAT,
      ...parsed,
      faceWidth: clampNumber(parsed.faceWidth ?? DEFAULT_NUSRAT.faceWidth, 0.85, 1.15),
      faceJaw: clampNumber(parsed.faceJaw ?? DEFAULT_NUSRAT.faceJaw, 0.85, 1.15),
      hairScale: clampNumber(parsed.hairScale ?? DEFAULT_NUSRAT.hairScale, 0.9, 1.15),
      hairY: clampNumber(parsed.hairY ?? DEFAULT_NUSRAT.hairY, -8, 8),
      eyebrowScale: clampNumber(parsed.eyebrowScale ?? DEFAULT_NUSRAT.eyebrowScale, 0.75, 1.3),
      eyebrowY: clampNumber(parsed.eyebrowY ?? DEFAULT_NUSRAT.eyebrowY, -12, 12),
      eyebrowSpacing: clampNumber(parsed.eyebrowSpacing ?? DEFAULT_NUSRAT.eyebrowSpacing, -8, 10),
      eyebrowTilt: clampNumber(parsed.eyebrowTilt ?? DEFAULT_NUSRAT.eyebrowTilt, -20, 20),
      eyeScale: clampNumber(parsed.eyeScale ?? DEFAULT_NUSRAT.eyeScale, 0.78, 1.28),
      eyeY: clampNumber(parsed.eyeY ?? DEFAULT_NUSRAT.eyeY, -12, 12),
      eyeSpacing: clampNumber(parsed.eyeSpacing ?? DEFAULT_NUSRAT.eyeSpacing, -8, 10),
      eyeTilt: clampNumber(parsed.eyeTilt ?? DEFAULT_NUSRAT.eyeTilt, -16, 16),
      noseScale: clampNumber(parsed.noseScale ?? DEFAULT_NUSRAT.noseScale, 0.75, 1.35),
      noseY: clampNumber(parsed.noseY ?? DEFAULT_NUSRAT.noseY, -10, 12),
      mouthScale: clampNumber(parsed.mouthScale ?? DEFAULT_NUSRAT.mouthScale, 0.75, 1.35),
      mouthWidth: clampNumber(parsed.mouthWidth ?? DEFAULT_NUSRAT.mouthWidth, 0.8, 1.25),
      mouthY: clampNumber(parsed.mouthY ?? DEFAULT_NUSRAT.mouthY, -10, 12),
      facialHairScale: clampNumber(parsed.facialHairScale ?? DEFAULT_NUSRAT.facialHairScale, 0.8, 1.25),
      facialHairY: clampNumber(parsed.facialHairY ?? DEFAULT_NUSRAT.facialHairY, -8, 10),
      glassesScale: clampNumber(parsed.glassesScale ?? DEFAULT_NUSRAT.glassesScale, 0.85, 1.2),
      glassesY: clampNumber(parsed.glassesY ?? DEFAULT_NUSRAT.glassesY, -10, 10),
      bodyHeight: clampNumber(parsed.bodyHeight ?? DEFAULT_NUSRAT.bodyHeight, 0.85, 1.18),
      bodyBuild: clampNumber(parsed.bodyBuild ?? DEFAULT_NUSRAT.bodyBuild, 0.82, 1.22),
      headScale: clampNumber(parsed.headScale ?? DEFAULT_NUSRAT.headScale, 0.88, 1.12),
    };
  } catch {
    return null;
  }
}

export function getCategorySliders(
  category: TriiCategoryId,
  character: TriiCharacter
): TriiSliderSpec[] {
  switch (category) {
    case 'faceShape':
      return [
        {
          id: 'faceWidth',
          label: 'Face Width',
          min: 0.85,
          max: 1.15,
          step: 0.01,
          value: character.faceWidth,
          leftIcon: 'narrow',
          rightIcon: 'wide',
        },
        {
          id: 'faceJaw',
          label: 'Chin & Jaw',
          min: 0.85,
          max: 1.15,
          step: 0.01,
          value: character.faceJaw,
          leftIcon: 'small-dot',
          rightIcon: 'large-dot',
        },
        {
          id: 'headScale',
          label: 'Head Size',
          min: 0.88,
          max: 1.12,
          step: 0.01,
          value: character.headScale,
          leftIcon: 'chibi',
          rightIcon: 'tall',
        },
      ];
    case 'hair':
      return [
        {
          id: 'hairScale',
          label: 'Hair Volume',
          min: 0.9,
          max: 1.15,
          step: 0.01,
          value: character.hairScale,
          leftIcon: 'small-dot',
          rightIcon: 'large-dot',
        },
        {
          id: 'hairY',
          label: 'Hair Height',
          min: -8,
          max: 8,
          step: 1,
          value: character.hairY,
          leftIcon: 'vertical',
          rightIcon: 'vertical-wide',
        },
        {
          id: 'headScale',
          label: 'Head Size',
          min: 0.88,
          max: 1.12,
          step: 0.01,
          value: character.headScale,
          leftIcon: 'narrow',
          rightIcon: 'wide',
        },
      ];
    case 'eyebrows':
      return [
        {
          id: 'eyebrowScale',
          label: 'Brow Size',
          min: 0.75,
          max: 1.3,
          step: 0.02,
          value: character.eyebrowScale,
          leftIcon: 'small-dot',
          rightIcon: 'large-dot',
        },
        {
          id: 'eyebrowY',
          label: 'Vertical',
          min: -12,
          max: 12,
          step: 1,
          value: character.eyebrowY,
          leftIcon: 'vertical',
          rightIcon: 'vertical-wide',
        },
        {
          id: 'eyebrowTilt',
          label: 'Brow Angle',
          min: -20,
          max: 20,
          step: 1,
          value: character.eyebrowTilt,
          leftIcon: 'tilt-down',
          rightIcon: 'tilt-up',
        },
      ];
    case 'eyes':
      return [
        {
          id: 'eyeScale',
          label: 'Eye Size',
          min: 0.78,
          max: 1.28,
          step: 0.02,
          value: character.eyeScale,
          leftIcon: 'small-dot',
          rightIcon: 'large-dot',
        },
        {
          id: 'eyeY',
          label: 'Vertical',
          min: -12,
          max: 12,
          step: 1,
          value: character.eyeY,
          leftIcon: 'vertical',
          rightIcon: 'vertical-wide',
        },
        {
          id: 'eyeSpacing',
          label: 'Spacing',
          min: -8,
          max: 10,
          step: 1,
          value: character.eyeSpacing,
          leftIcon: 'narrow',
          rightIcon: 'wide',
        },
      ];
    case 'nose':
      return [
        {
          id: 'noseScale',
          label: 'Nose Size',
          min: 0.75,
          max: 1.35,
          step: 0.02,
          value: character.noseScale,
          leftIcon: 'small-dot',
          rightIcon: 'large-dot',
        },
        {
          id: 'noseY',
          label: 'Vertical',
          min: -10,
          max: 12,
          step: 1,
          value: character.noseY,
          leftIcon: 'vertical',
          rightIcon: 'vertical-wide',
        },
        {
          id: 'faceWidth',
          label: 'Face Width',
          min: 0.85,
          max: 1.15,
          step: 0.01,
          value: character.faceWidth,
          leftIcon: 'narrow',
          rightIcon: 'wide',
        },
      ];
    case 'mouth':
      return [
        {
          id: 'mouthScale',
          label: 'Mouth Size',
          min: 0.75,
          max: 1.35,
          step: 0.02,
          value: character.mouthScale,
          leftIcon: 'small-dot',
          rightIcon: 'large-dot',
        },
        {
          id: 'mouthY',
          label: 'Vertical',
          min: -10,
          max: 12,
          step: 1,
          value: character.mouthY,
          leftIcon: 'vertical',
          rightIcon: 'vertical-wide',
        },
        {
          id: 'mouthWidth',
          label: 'Mouth Width',
          min: 0.8,
          max: 1.25,
          step: 0.02,
          value: character.mouthWidth,
          leftIcon: 'narrow',
          rightIcon: 'wide',
        },
      ];
    case 'facialHair':
      return [
        {
          id: 'facialHairScale',
          label: 'Beard Size',
          min: 0.8,
          max: 1.25,
          step: 0.02,
          value: character.facialHairScale,
          leftIcon: 'small-dot',
          rightIcon: 'large-dot',
        },
        {
          id: 'facialHairY',
          label: 'Vertical',
          min: -8,
          max: 10,
          step: 1,
          value: character.facialHairY,
          leftIcon: 'vertical',
          rightIcon: 'vertical-wide',
        },
        {
          id: 'faceJaw',
          label: 'Chin & Jaw',
          min: 0.85,
          max: 1.15,
          step: 0.01,
          value: character.faceJaw,
          leftIcon: 'narrow',
          rightIcon: 'wide',
        },
      ];
    case 'glasses':
      return [
        {
          id: 'glassesScale',
          label: 'Frame Size',
          min: 0.85,
          max: 1.2,
          step: 0.02,
          value: character.glassesScale,
          leftIcon: 'small-dot',
          rightIcon: 'large-dot',
        },
        {
          id: 'glassesY',
          label: 'Vertical',
          min: -10,
          max: 10,
          step: 1,
          value: character.glassesY,
          leftIcon: 'vertical',
          rightIcon: 'vertical-wide',
        },
        {
          id: 'eyeSpacing',
          label: 'Eye Spacing',
          min: -8,
          max: 10,
          step: 1,
          value: character.eyeSpacing,
          leftIcon: 'narrow',
          rightIcon: 'wide',
        },
      ];
    case 'body':
    case 'favoriteColor':
    case 'profile':
      return [
        {
          id: 'bodyHeight',
          label: 'Height',
          min: 0.85,
          max: 1.18,
          step: 0.01,
          value: character.bodyHeight,
          leftIcon: 'chibi',
          rightIcon: 'tall',
        },
        {
          id: 'bodyBuild',
          label: 'Build',
          min: 0.82,
          max: 1.22,
          step: 0.01,
          value: character.bodyBuild,
          leftIcon: 'narrow',
          rightIcon: 'wide',
        },
        {
          id: 'headScale',
          label: 'Head Scale',
          min: 0.88,
          max: 1.12,
          step: 0.01,
          value: character.headScale,
          leftIcon: 'small-dot',
          rightIcon: 'large-dot',
        },
      ];
  }
}
