export type TriiCategoryId =
  | 'faceShape'
  | 'hair'
  | 'eyebrows'
  | 'eyes'
  | 'nose'
  | 'mouth'
  | 'ear'
  | 'facialHair'
  | 'glasses'
  | 'facePaint'
  | 'body'
  | 'rigging'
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
  | 'none'
  | 'natural-arch'
  | 'thick-straight'
  | 'thin-curved'
  | 'bushy'
  | 'angled-fierce'
  | 'cheerful-raised'
  | 'soft-rounded'
  | 'minimal'
  | 'worried-arch'
  | 'flat-line'
  | 'heavy-bushy'
  | 'diagonal-drop';

export type EyeStyleId =
  | 'none'
  | 'sparkly-lashes'
  | 'classic-oval'
  | 'cheerful-arc'
  | 'cool-half'
  | 'starry-anime'
  | 'round-curious'
  | 'gentle-almond'
  | 'cat-eye'
  | 'wink-left'
  | 'chill-sleepy'
  | 'anime-sparkle'
  | 'wink-right'
  | 'sleepy-line'
  | 'heart-eyes'
  | 'spiral-dizzy'
  | 'dots-simple';

export type NoseStyleId =
  | 'none'
  | 'button-hook'
  | 'small-dot'
  | 'classic-triangle'
  | 'rounded-bulb'
  | 'sharp-bridge'
  | 'wide-friendly'
  | 'upturned'
  | 'minimal-line'
  | 'pug-button'
  | 'flat-dot';

export type MouthStyleId =
  | 'none'
  | 'open-smile'
  | 'gentle-grin'
  | 'big-laugh'
  | 'cat-smile'
  | 'cool-smirk'
  | 'surprised-o'
  | 'sweet-pout'
  | 'tongue-out'
  | 'calm-line'
  | 'cheerful-tooth'
  | 'smirk-side'
  | 'gasp-tiny'
  | 'flat-line'
  | 'buck-tooth'
  | 'sad-frown'
  | 'tiny-o';

export type EarStyleId =
  | 'classic-round'
  | 'pointed-elf'
  | 'compact-tuck'
  | 'wide-cup'
  | 'heart-lobe'
  | 'small-flat';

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
  | 'cozy-sweater'
  | 'shirt-and-skirt'
  | 'sleeveless-dress'
  | 'sun-dress'
  | 'pleated-dress'
  | 'overalls-skirt'
  | 'tunic-kurta';

export type EarringStyleId =
  | 'none'
  | 'gold-studs'
  | 'silver-hoops'
  | 'gem-drops'
  | 'star-studs'
  | 'double-rings';

export type HeadwearStyleId = 'none' | 'sport-cap' | 'beanie' | 'headband' | 'crown';

export type TriiGender = 'Female' | 'Male' | 'Non-Binary';

export type TriiReaction = 'wave' | 'jump' | 'dance' | 'spin' | 'poke' | 'wink';

export type TriiExpression =
  | 'auto'
  | 'happy'
  | 'anger'
  | 'sorrow'
  | 'surprised'
  | 'sleepy'
  | 'faceless'
  | 'laugh'
  | 'wink'
  | 'cool'
  | 'shy'
  | 'talking';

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

export interface TriiVoiceSettings {
  pitch: number; // 0.65 .. 1.65 (1.0 default)
  speed: number; // 0.7 .. 1.5
  warmth: number; // 0.75 .. 1.3
  vibrato: number; // 0 .. 1
}

export interface TriiBoneRig {
  name: string;
  hipY: number; // -26 .. 20
  spineTilt: number; // -25 .. 25
  headTilt: number; // -30 .. 30
  leftUpperArm: number; // -160 .. 160
  leftForearm: number; // -120 .. 120
  rightUpperArm: number; // -160 .. 160
  rightForearm: number; // -120 .. 120
  leftThigh: number; // -60 .. 45
  leftShin: number; // -45 .. 70
  rightThigh: number; // -45 .. 60
  rightShin: number; // -70 .. 45
}

export type TriiBoneKey = Exclude<keyof TriiBoneRig, 'name'>;

export type OstTrackId = 'off' | 'fable-breeze' | 'plaza-waltz' | 'studio-groove';

export type BoothBackdropId =
  | 'studio-light'
  | 'sunset-coral'
  | 'mint-meadow'
  | 'starry-night'
  | 'arcade-sky';

export type RelationshipStatus = 'single' | 'crush' | 'dating' | 'married';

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
  facePaintDataUrl: string | null;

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

  // Ears & Earrings
  earStyle: EarStyleId;
  earScale: number; // 0.75 .. 1.35
  earY: number; // -10 .. 10
  earrings: EarringStyleId;
  earringsColor: string;

  // Facial Hair
  facialHairStyle: FacialHairStyleId;
  facialHairColor: string;
  facialHairScale: number; // 0.8 .. 1.25
  facialHairY: number; // -8 .. 10

  // Glasses
  glassesStyle: GlassesStyleId;
  glassesColor: string;
  glassesScale: number; // 0.85 .. 1.2
  glassesY: number; // -10 .. 10

  // Body & Outfit
  outfitStyle: OutfitStyleId;
  favoriteColorId: string;
  bodyHeight: number; // 0.85 .. 1.18
  bodyBuild: number; // 0.82 .. 1.22
  headScale: number; // 0.88 .. 1.12
  showShirtFlag: boolean;

  // Voice, Rig & Plaza Friends
  voice: TriiVoiceSettings;
  rig: TriiBoneRig;
  friendIds?: string[];

  // Tomodachi Life Social, Houses & Hospital NICU
  relationshipStatus?: RelationshipStatus;
  crushId?: string | null;
  spouseId?: string | null;
  houseNumber?: number;
  houseTheme?: string;
  isBaby?: boolean;
  inNicu?: boolean;
  parentIds?: [string, string];
  babyBirthDate?: string;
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
