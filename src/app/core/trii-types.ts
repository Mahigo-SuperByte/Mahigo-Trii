export type TriiCategoryId =
  | 'faceShape'
  | 'hair'
  | 'eyebrows'
  | 'eyes'
  | 'nose'
  | 'mouth'
  | 'facialHair'
  | 'glasses'
  | 'body'
  | 'favoriteColor'
  | 'profile';

export type FaceShapeId =
  | 'oval'
  | 'round'
  | 'heart'
  | 'square'
  | 'diamond'
  | 'long'
  | 'soft'
  | 'angular';

export type HairStyleId =
  | 'side-braid'
  | 'short-crop'
  | 'long-waves'
  | 'bob-cut'
  | 'twin-pigtails'
  | 'high-ponytail'
  | 'curly-afro'
  | 'spiky-dash'
  | 'top-bun'
  | 'side-part'
  | 'buzz-fade'
  | 'twin-buns';

export type EyebrowStyleId =
  | 'natural-arch'
  | 'thick-straight'
  | 'thin-curved'
  | 'bushy'
  | 'angled-fierce'
  | 'cheerful-raised'
  | 'soft-rounded'
  | 'minimal';

export type EyeStyleId =
  | 'sparkly-lashes'
  | 'classic-oval'
  | 'cheerful-arc'
  | 'cool-half'
  | 'starry-anime'
  | 'round-curious'
  | 'gentle-almond'
  | 'cat-eye'
  | 'wink-left'
  | 'chill-sleepy';

export type NoseStyleId =
  | 'button-hook'
  | 'small-dot'
  | 'classic-triangle'
  | 'rounded-bulb'
  | 'sharp-bridge'
  | 'wide-friendly'
  | 'upturned'
  | 'minimal-line';

export type MouthStyleId =
  | 'open-smile'
  | 'gentle-grin'
  | 'big-laugh'
  | 'cat-smile'
  | 'cool-smirk'
  | 'surprised-o'
  | 'sweet-pout'
  | 'tongue-out'
  | 'calm-line'
  | 'cheerful-tooth';

export type FacialHairStyleId =
  | 'none'
  | 'neat-mustache'
  | 'handlebar'
  | 'goatee'
  | 'stubble'
  | 'full-beard'
  | 'chin-strap'
  | 'wizard-beard';

export type GlassesStyleId =
  | 'none'
  | 'classic-round'
  | 'bold-square'
  | 'cat-eye'
  | 'aviator-shades'
  | 'sport-visor'
  | 'half-rim'
  | 'star-shades';

export type OutfitStyleId =
  | 'national-jersey'
  | 'casual-hoodie'
  | 'varsity-jacket'
  | 'classic-tee'
  | 'formal-blazer'
  | 'cozy-sweater';

export type EarringStyleId = 'none' | 'gold-studs' | 'silver-hoops' | 'gem-drops';
export type HeadwearStyleId = 'none' | 'sport-cap' | 'beanie' | 'headband' | 'crown';

export type TriiGender = 'Female' | 'Male' | 'Non-Binary';

export type TriiReaction = 'wave' | 'jump' | 'dance' | 'spin' | 'poke' | 'wink';

export type TriiExpression =
  | 'auto'
  | 'happy'
  | 'laugh'
  | 'wink'
  | 'cool'
  | 'surprised'
  | 'shy';

export type TriiRegionCode =
  | 'BD'
  | 'JP'
  | 'US'
  | 'GB'
  | 'BR'
  | 'FR'
  | 'KR'
  | 'IN'
  | 'CA'
  | 'DE'
  | 'NG'
  | 'AU';

export interface TriiRegionInfo {
  code: TriiRegionCode;
  name: string;
  greeting: string;
  primaryHex: string;
  secondaryHex: string;
}

export interface TriiColorSwatch {
  id: string;
  name: string;
  hex: string;
  shadeHex: string;
  trimHex?: string;
}

export interface TriiCharacter {
  id: string;
  name: string;
  gender: TriiGender;
  creator: string;
  regionCode: TriiRegionCode;
  catchphrase: string;

  // Face & Skin
  faceShape: FaceShapeId;
  faceWidth: number; // 0.85 .. 1.15
  faceJaw: number; // 0.85 .. 1.15
  skinColor: string;
  blushEnabled: boolean;
  frecklesEnabled: boolean;
  beautyMarkEnabled: boolean;
  dimplesEnabled: boolean;

  // Hair
  hairStyle: HairStyleId;
  hairColor: string;
  hairFlip: boolean;
  hairScale: number; // 0.9 .. 1.15
  hairY: number; // -8 .. 8
  headwear: HeadwearStyleId;

  // Eyebrows
  eyebrowStyle: EyebrowStyleId;
  eyebrowColor: string;
  eyebrowScale: number; // 0.75 .. 1.3
  eyebrowY: number; // -12 .. 12
  eyebrowSpacing: number; // -8 .. 10
  eyebrowTilt: number; // -20 .. 20

  // Eyes
  eyeStyle: EyeStyleId;
  eyeColor: string;
  eyeScale: number; // 0.78 .. 1.28
  eyeY: number; // -12 .. 12
  eyeSpacing: number; // -8 .. 10
  eyeTilt: number; // -16 .. 16

  // Nose
  noseStyle: NoseStyleId;
  noseScale: number; // 0.75 .. 1.35
  noseY: number; // -10 .. 12

  // Mouth
  mouthStyle: MouthStyleId;
  mouthColor: string;
  mouthScale: number; // 0.75 .. 1.35
  mouthWidth: number; // 0.8 .. 1.25
  mouthY: number; // -10 .. 12

  // Facial Hair
  facialHairStyle: FacialHairStyleId;
  facialHairColor: string;
  facialHairScale: number; // 0.8 .. 1.25
  facialHairY: number; // -8 .. 10

  // Glasses & Accessories
  glassesStyle: GlassesStyleId;
  glassesColor: string;
  glassesScale: number; // 0.85 .. 1.2
  glassesY: number; // -10 .. 10
  earrings: EarringStyleId;

  // Body & Outfit
  outfitStyle: OutfitStyleId;
  favoriteColorId: string;
  bodyHeight: number; // 0.85 .. 1.18
  bodyBuild: number; // 0.82 .. 1.22
  headScale: number; // 0.88 .. 1.12
  showShirtFlag: boolean;
}

export interface TriiSliderSpec {
  id: string;
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  leftIcon: 'small-dot' | 'vertical' | 'narrow' | 'tilt-down' | 'chibi';
  rightIcon: 'large-dot' | 'vertical-wide' | 'wide' | 'tilt-up' | 'tall';
}

export interface TriiHistoryState {
  past: TriiCharacter[];
  present: TriiCharacter;
  future: TriiCharacter[];
}
