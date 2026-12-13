import { deserializeTrii, clampBoneRig } from './trii-logic';
import { DEFAULT_NUSRAT } from './trii-presets';
import { TriiBoneRig, TriiCharacter } from './trii-types';

const CTI_MAGIC = [0x43, 0x54, 0x49, 0x31]; // 'CTI1'

export function computeCrc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const b of bytes) {
    crc ^= b;
    for (let k = 0; k < 8; k++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

export function encodeCarryTriiBinary(character: TriiCharacter): Uint8Array {
  const encoder = new TextEncoder();
  const facePaintUrl = character.facePaintDataUrl ?? '';
  const hasFacePaint = facePaintUrl.startsWith('data:');

  const charForJson: TriiCharacter = {
    ...character,
    facePaintDataUrl: hasFacePaint ? null : character.facePaintDataUrl,
  };

  const jsonBytes = encoder.encode(JSON.stringify(charForJson));
  const paintBytes = hasFacePaint ? encoder.encode(facePaintUrl) : new Uint8Array(0);
  const bodyLength = jsonBytes.length + paintBytes.length;

  const body = new Uint8Array(bodyLength);
  body.set(jsonBytes, 0);
  if (paintBytes.length > 0) {
    body.set(paintBytes, jsonBytes.length);
  }

  const crc = computeCrc32(body);
  const out = new Uint8Array(18 + bodyLength);
  out.set(CTI_MAGIC, 0);
  out[4] = 1;
  out[5] = hasFacePaint ? 1 : 0;

  const view = new DataView(out.buffer);
  view.setUint32(6, jsonBytes.length, false);
  view.setUint32(10, paintBytes.length, false);
  view.setUint32(14, crc, false);
  out.set(body, 18);
  return out;
}

export type CarryTriiParseResult =
  | { ok: true; character: TriiCharacter; checksumHex: string }
  | { ok: false; error: string };

export function decodeCarryTriiBinary(buffer: ArrayBuffer | Uint8Array): CarryTriiParseResult {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  if (bytes.byteLength < 18) {
    return { ok: false, error: 'Invalid .cti file: header too short.' };
  }
  for (let i = 0; i < 4; i++) {
    if (bytes[i] !== CTI_MAGIC[i]) {
      return { ok: false, error: 'Invalid .cti magic bytes (expected CTI1).' };
    }
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const version = bytes[4];
  if (version !== 1) {
    return { ok: false, error: `Unsupported .cti version ${version}.` };
  }
  const flags = bytes[5];
  const jsonLen = view.getUint32(6, false);
  const paintLen = view.getUint32(10, false);
  const expectedCrc = view.getUint32(14, false);

  if (18 + jsonLen + paintLen > bytes.byteLength) {
    return { ok: false, error: 'Corrupted .cti file: truncated payload.' };
  }

  const body = bytes.slice(18, 18 + jsonLen + paintLen);
  const actualCrc = computeCrc32(body);
  if (actualCrc !== expectedCrc) {
    return { ok: false, error: 'CRC-32 mismatch: CarryTrii file may be corrupted.' };
  }

  const decoder = new TextDecoder();
  const jsonText = decoder.decode(body.slice(0, jsonLen));
  const parsed = deserializeTrii(jsonText);
  if (!parsed) {
    return { ok: false, error: 'Failed to parse CarryTrii character payload.' };
  }

  let facePaintDataUrl = parsed.facePaintDataUrl;
  if ((flags & 1) !== 0 && paintLen > 0) {
    facePaintDataUrl = decoder.decode(body.slice(jsonLen, jsonLen + paintLen));
  }

  const restored: TriiCharacter = {
    ...DEFAULT_NUSRAT,
    ...parsed,
    id: `trii-${Date.now().toString(36)}`,
    facePaintDataUrl,
  };

  return {
    ok: true,
    character: restored,
    checksumHex: actualCrc.toString(16).toUpperCase().padStart(8, '0'),
  };
}

const RIG_HEADER = 'TRII-RIG/1.0';

export function encodeTriiRigFile(rig: TriiBoneRig, author = 'GeminiiTrii'): string {
  const safe = clampBoneRig(rig);
  const lines = [
    RIG_HEADER,
    `NAME=${safe.name}`,
    `AUTHOR=${author}`,
    `HIP_Y=${safe.hipY}`,
    `SPINE_TILT=${safe.spineTilt}`,
    `HEAD_TILT=${safe.headTilt}`,
    `L_UPPER_ARM=${safe.leftUpperArm}`,
    `L_FOREARM=${safe.leftForearm}`,
    `R_UPPER_ARM=${safe.rightUpperArm}`,
    `R_FOREARM=${safe.rightForearm}`,
    `L_THIGH=${safe.leftThigh}`,
    `L_SHIN=${safe.leftShin}`,
    `R_THIGH=${safe.rightThigh}`,
    `R_SHIN=${safe.rightShin}`,
  ];
  return lines.join('\n') + '\n';
}

export type TriiRigParseResult =
  | { ok: true; rig: TriiBoneRig; author: string }
  | { ok: false; error: string };

export function decodeTriiRigFile(text: string): TriiRigParseResult {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('#'));

  if (lines[0] !== RIG_HEADER) {
    return { ok: false, error: 'Invalid .rig file: missing TRII-RIG/1.0 header.' };
  }

  const kv: Record<string, string> = {};
  for (let i = 1; i < lines.length; i++) {
    const eq = lines[i].indexOf('=');
    if (eq > 0) {
      kv[lines[i].slice(0, eq).trim()] = lines[i].slice(eq + 1).trim();
    }
  }

  const num = (key: string, fallback = 0) => {
    const v = Number.parseFloat(kv[key] ?? '');
    return Number.isFinite(v) ? v : fallback;
  };

  const rig = clampBoneRig({
    name: kv['NAME'] || 'Imported Pose',
    hipY: num('HIP_Y'),
    spineTilt: num('SPINE_TILT'),
    headTilt: num('HEAD_TILT'),
    leftUpperArm: num('L_UPPER_ARM'),
    leftForearm: num('L_FOREARM'),
    rightUpperArm: num('R_UPPER_ARM'),
    rightForearm: num('R_FOREARM'),
    leftThigh: num('L_THIGH'),
    leftShin: num('L_SHIN'),
    rightThigh: num('R_THIGH'),
    rightShin: num('R_SHIN'),
  });

  return {
    ok: true,
    rig,
    author: kv['AUTHOR'] || 'Unknown',
  };
}

export function generateMiiInstructionsText(character: TriiCharacter): string {
  return [
    '============================================================',
    '           GEMINII TRII (NANO BINANAS) — USER MANUAL',
    '        Alternative Name: Mahigo Miingular (Mii on Angular)',
    '============================================================',
    '',
    `Active Trii: ${character.name} (${character.gender}, ${character.regionCode})`,
    `Creator: ${character.creator}`,
    `Catchphrase: "${character.catchphrase}"`,
    '',
    '1. STARTUP, MII MINGLE & INDEXEDDB PLAZA SAVE',
    '   - On first launch, Trii Plaza starts empty like a fresh Wii Channel.',
    '   - Click "Create Mii" and choose Male (Tanvir) or Female (Nusrat).',
    '   - Use "Mii Mingle" (or drag two Miis together) so 2 Miis chat and become Friends!',
    '   - Every created Mii & friendship is saved inside your browser IndexedDB.',
    '',
    '2. EARS, EARRINGS & DRESSES',
    '   - Open the Ear tab to pick ear shapes, scale/position, earring styles,',
    '     and custom earring colors (Sun Gold, Silver, Ruby, Emerald, etc.).',
    '   - Open the Body tab for jerseys, hoodies, Shirt & Skirt, Sleeveless Dress,',
    '     Sun Dress, Pleated Dress, Pinafore Overalls, and Tunic Kurta.',
    '',
    '3. CUSTOM UGC FACE PAINT',
    '   - Select Face Paint to draw tattoos, blush stars, whiskers, or masks.',
    '   - Mirror symmetry and quick stamps sync onto your character in real time.',
    '',
    '4. DIRECT BONE DRAGGING & RIGGING (.rig)',
    '   - Select Rigging & Poses and drag any bone joint or body part directly',
    '     on the Mii (or use the 11 bone sliders) to pose Head, Spine, Arms, and Legs.',
    '   - Export & import custom TRII-RIG/1.0 (.rig) pose files anytime.',
    '',
    '5. CarryTrii Portable Binary (.cti)',
    '   - Save .cti exports a CRC-32 verified binary CTI1 container with JSON + UGC paint.',
    '   - Load .cti parses and verifies the binary file to restore any character.',
    '',
    '6. GEMINIIBOOTH & TOMODACHI TALKING VOICE + OST',
    '   - GeminiiBooth snaps framed PNG photos with Happy, Anger, Sorrow,',
    '     Surprised, Sleepy, Faceless, Laugh, Wink, Cool, Shy, and Talking expressions.',
    '   - When a Mii speaks, its mouth opens and closes in sync with Web Audio Formant TTS.',
    '',
    '7. GAMEPAD CONTROLLER SUPPORT (SETTINGS)',
    '   - Connect any standard Gamepad controller in Settings to play directly.',
    '   - D-Pad Up/Down: Switch Category | Left/Right: Rotate 2.5D Yaw',
    '   - A: Wave & Speak | B: Back / Undo | X: Surprise | Y: Plaza | L/R: Expression',
    '============================================================',
  ].join('\n');
}
