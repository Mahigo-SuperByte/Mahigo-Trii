import test from 'node:test';
import assert from 'node:assert/strict';
import {
  decodeCarryTriiBinary,
  decodeTriiRigFile,
  encodeCarryTriiBinary,
  encodeTriiRigFile,
  generateMiiInstructionsText,
} from './trii-binary';
import {
  OUTFIT_OPTIONS,
  applyBoneDragDelta,
  areMiiFriends,
  assignPlazaHouses,
  clampBoneRig,
  clampNumber,
  confessLove,
  createBabyMii,
  createHistoryState,
  createRandomTrii,
  createRandomVoice,
  deserializeTrii,
  dischargeBabyFromNicu,
  generateInfiniteCatchphrase,
  generateInfiniteName,
  getCategorySliders,
  getPlazaSpeechSpec,
  getReactionGreeting,
  linkMiiFriends,
  marryMiis,
  normalizeAngleDelta,
  pushHistory,
  redoHistory,
  removeFromPlazaRoster,
  serializeTrii,
  undoHistory,
  upsertPlazaRoster,
} from './trii-logic';
import { DEFAULT_NUSRAT, DEFAULT_TANVIR, STARTER_PLAZA_TRIIS } from './trii-presets';

test('DEFAULT_NUSRAT and DEFAULT_TANVIR match Female and Male starter presets', () => {
  assert.equal(DEFAULT_NUSRAT.name, 'Nusrat');
  assert.equal(DEFAULT_NUSRAT.gender, 'Female');
  assert.equal(DEFAULT_TANVIR.name, 'Tanvir');
  assert.equal(DEFAULT_TANVIR.gender, 'Male');
  assert.equal(DEFAULT_NUSRAT.regionCode, 'BD');
  assert.equal(DEFAULT_TANVIR.regionCode, 'BD');
});

test('Ear category and Dress outfits are registered properly', () => {
  const earSliders = getCategorySliders('ear', DEFAULT_NUSRAT);
  assert.equal(earSliders.length, 3);
  assert.equal(earSliders[0].id, 'earScale');
  assert.ok(OUTFIT_OPTIONS.includes('shirt-and-skirt'));
  assert.ok(OUTFIT_OPTIONS.includes('sleeveless-dress'));
  assert.ok(OUTFIT_OPTIONS.includes('sun-dress'));
  assert.ok(OUTFIT_OPTIONS.includes('pleated-dress'));
});

test('clampNumber respects bounds and handles non-finite inputs', () => {
  assert.equal(clampNumber(1.5, 0.8, 1.2), 1.2);
  assert.equal(clampNumber(0.2, 0.8, 1.2), 0.8);
  assert.equal(clampNumber(1.0, 0.8, 1.2), 1.0);
  assert.equal(clampNumber(Number.NaN, 0.8, 1.2), 0.8);
});

test('generateInfiniteName creates deterministic and varied names across styles', () => {
  const names = new Set<string>();
  for (let i = 1; i <= 30; i++) {
    names.add(generateInfiniteName(i * 7919, 'all'));
  }
  assert.ok(names.size >= 20);
  assert.equal(generateInfiniteName(12345, 'cosmic'), generateInfiniteName(12345, 'cosmic'));
});

test('createRandomTrii produces deterministic output for a given seed and valid ranges', () => {
  const a = createRandomTrii(42);
  const b = createRandomTrii(42);
  assert.deepEqual(a, b);
  assert.ok(a.eyeScale >= 0.78 && a.eyeScale <= 1.28);
  assert.ok(a.earScale >= 0.75 && a.earScale <= 1.35);
  assert.ok(a.bodyHeight >= 0.85 && a.bodyHeight <= 1.18);
  assert.ok(a.name.length > 0);
});

test('undo and redo history transitions work cleanly', () => {
  const h0 = createHistoryState(DEFAULT_NUSRAT);
  const edited = { ...DEFAULT_NUSRAT, name: 'Aarav', eyeScale: 1.2 };
  const h1 = pushHistory(h0, edited);
  assert.equal(h1.present.name, 'Aarav');
  assert.equal(h1.past.length, 1);

  const h2 = undoHistory(h1);
  assert.equal(h2.present.name, 'Nusrat');
  assert.equal(h2.future.length, 1);

  const h3 = redoHistory(h2);
  assert.equal(h3.present.name, 'Aarav');
  assert.equal(h3.future.length, 0);
});

test('roster upsert and removal updates Plaza list accurately', () => {
  const custom = { ...DEFAULT_NUSRAT, id: 'trii-custom-99', name: 'Zoya' };
  const added = upsertPlazaRoster(STARTER_PLAZA_TRIIS, custom);
  assert.equal(added.length, STARTER_PLAZA_TRIIS.length + 1);
  assert.equal(added[0].name, 'Zoya');

  const updated = upsertPlazaRoster(added, { ...custom, name: 'Zoya Updated' });
  assert.equal(updated.length, added.length);
  assert.equal(updated[0].name, 'Zoya Updated');

  const removed = removeFromPlazaRoster(updated, 'trii-custom-99');
  assert.equal(removed.length, STARTER_PLAZA_TRIIS.length);
});

test('serialization and deserialization clamp out-of-range fields safely', () => {
  const json = serializeTrii({ ...DEFAULT_NUSRAT, eyeScale: 99, earScale: 99, bodyHeight: -5 });
  const restored = deserializeTrii(json);
  assert.ok(restored !== null);
  assert.equal(restored.eyeScale, 1.28);
  assert.equal(restored.earScale, 1.35);
  assert.equal(restored.bodyHeight, 0.85);
  assert.equal(deserializeTrii('invalid-json'), null);
});

test('CarryTrii (.cti) binary encode/decode round-trips character, ear color, rig, and face paint with CRC-32 check', () => {
  const withPaint = {
    ...DEFAULT_NUSRAT,
    earStyle: 'pointed-elf' as const,
    earringsColor: '#E11D48',
    outfitStyle: 'shirt-and-skirt' as const,
    facePaintDataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJ',
    rig: clampBoneRig({ name: 'Test Pose', rightUpperArm: -90, leftThigh: -20 }),
  };
  const bin = encodeCarryTriiBinary(withPaint);
  const parsed = decodeCarryTriiBinary(bin);
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.character.name, 'Nusrat');
    assert.equal(parsed.character.earStyle, 'pointed-elf');
    assert.equal(parsed.character.earringsColor, '#E11D48');
    assert.equal(parsed.character.outfitStyle, 'shirt-and-skirt');
    assert.equal(parsed.character.facePaintDataUrl, withPaint.facePaintDataUrl);
    assert.equal(parsed.character.rig.rightUpperArm, -90);
  }

  const corrupted = new Uint8Array(bin);
  corrupted[corrupted.length - 1] ^= 0xff;
  const bad = decodeCarryTriiBinary(corrupted);
  assert.equal(bad.ok, false);
});

test('Trii Rig (.rig) custom format encode/decode validates header and clamps bone bounds', () => {
  const text = encodeTriiRigFile({ ...DEFAULT_NUSRAT.rig, name: 'Victory', rightUpperArm: -120, headTilt: 999 });
  const parsed = decodeTriiRigFile(text);
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.rig.name, 'Victory');
    assert.equal(parsed.rig.rightUpperArm, -120);
    assert.equal(parsed.rig.headTilt, 30);
  }
  assert.equal(decodeTriiRigFile('WRONG-HEADER').ok, false);
});

test('instructions text and reaction greeting work cleanly', () => {
  const text = generateMiiInstructionsText(DEFAULT_NUSRAT);
  assert.ok(text.includes('Nusrat'));
  assert.ok(text.includes('CarryTrii'));
  const emptyCatch = { ...DEFAULT_NUSRAT, catchphrase: '   ' };
  assert.equal(getReactionGreeting(emptyCatch), "Hi! I'm Nusrat from Bangladesh!");
});

test('bone drag angle normalization and delta clamping stay within joint limits', () => {
  assert.equal(normalizeAngleDelta(350), -10);
  assert.equal(normalizeAngleDelta(-350), 10);
  const next = applyBoneDragDelta(DEFAULT_NUSRAT.rig, 'rightUpperArm', -100, -90);
  assert.equal(next.rightUpperArm, -160);
  const head = applyBoneDragDelta(DEFAULT_NUSRAT.rig, 'headTilt', 10, 14);
  assert.equal(head.headTilt, 24);
});

test('linkMiiFriends creates mutual Plaza friendships and cleans up on delete', () => {
  const a = { ...DEFAULT_TANVIR, id: 'm1', name: 'Tanvir', friendIds: [] };
  const b = { ...DEFAULT_NUSRAT, id: 'm2', name: 'Nusrat', friendIds: [] };
  const res = linkMiiFriends([a, b], 'm1', 'm2');
  assert.equal(res.newlyFriended, true);
  assert.equal(areMiiFriends(res.roster[0], 'm2'), true);
  assert.equal(areMiiFriends(res.roster[1], 'm1'), true);

  const dup = linkMiiFriends(res.roster, 'm1', 'm2');
  assert.equal(dup.newlyFriended, false);

  const afterRemove = removeFromPlazaRoster(res.roster, 'm2');
  assert.equal(afterRemove.length, 1);
  assert.equal(areMiiFriends(afterRemove[0], 'm2'), false);
});

test('createRandomVoice generates varied parameters across pitch, speed, warmth, and vibrato', () => {
  const vMale = createRandomVoice('Male', () => 0.5);
  const vFem = createRandomVoice('Female', () => 0.5);
  assert.ok(vMale.pitch < vFem.pitch);
  assert.ok(vMale.speed >= 0.74 && vMale.speed <= 1.4);
  assert.ok(vMale.warmth >= 0.76 && vMale.warmth <= 1.28);
});

test('confessLove and marryMiis advance Tomodachi Life relationships and pair houses', () => {
  const tanvir = { ...DEFAULT_TANVIR, id: 't1', relationshipStatus: 'single' as const };
  const nusrat = { ...DEFAULT_NUSRAT, id: 'n1', relationshipStatus: 'single' as const };

  const romance = confessLove([tanvir, nusrat], 't1', 'n1');
  assert.equal(romance.success, true);
  assert.equal(romance.roster[0].relationshipStatus, 'dating');
  assert.equal(romance.roster[0].crushId, 'n1');
  assert.equal(romance.roster[1].relationshipStatus, 'dating');

  const wedding = marryMiis(romance.roster, 't1', 'n1');
  assert.equal(wedding.success, true);
  assert.equal(wedding.roster[0].relationshipStatus, 'married');
  assert.equal(wedding.roster[0].spouseId, 'n1');
  assert.equal(wedding.roster[1].relationshipStatus, 'married');
  assert.equal(wedding.roster[1].spouseId, 't1');
  assert.equal(wedding.roster[0].houseNumber, wedding.roster[1].houseNumber);
});

test('createBabyMii and dischargeBabyFromNicu manage Hospital NICU nursery state', () => {
  const dad = { ...DEFAULT_TANVIR, id: 't1', houseNumber: 3 };
  const mom = { ...DEFAULT_NUSRAT, id: 'n1', houseNumber: 3 };
  const baby = createBabyMii(dad, mom, 'Maya');

  assert.equal(baby.name, 'Maya');
  assert.equal(baby.isBaby, true);
  assert.equal(baby.inNicu, true);
  assert.equal(baby.bodyHeight, 0.85);
  assert.deepEqual(baby.parentIds, ['t1', 'n1']);
  assert.equal(baby.houseNumber, 3);

  const discharged = dischargeBabyFromNicu([baby], baby.id);
  assert.equal(discharged[0].inNicu, false);
});

test('assignPlazaHouses assigns unique house numbers and groups spouses/babies', () => {
  const a = { ...DEFAULT_TANVIR, id: '1', spouseId: '2', relationshipStatus: 'married' as const };
  const b = { ...DEFAULT_NUSRAT, id: '2', spouseId: '1', relationshipStatus: 'married' as const };
  const c = { ...DEFAULT_NUSRAT, id: '3', relationshipStatus: 'single' as const };
  const housed = assignPlazaHouses([a, b, c]);
  assert.equal(housed[0].houseNumber, housed[1].houseNumber);
  assert.notEqual(housed[0].houseNumber, housed[2].houseNumber);
});

test('getPlazaSpeechSpec uses the selected Plaza Mii voice rather than fallback studio voice', () => {
  const studioVoice = { pitch: 0.72, speed: 0.8, warmth: 0.85, vibrato: 0.1 };
  const selectedMii = {
    ...DEFAULT_NUSRAT,
    id: 'visitor-1',
    name: 'Mina',
    catchphrase: 'Hello Plaza!',
    voice: { pitch: 1.48, speed: 1.28, warmth: 1.16, vibrato: 0.62 },
  };

  const greetingSpec = getPlazaSpeechSpec(selectedMii, studioVoice);
  assert.equal(greetingSpec.text, 'Hello Plaza!');
  assert.deepEqual(greetingSpec.voice, selectedMii.voice);
  assert.notEqual(greetingSpec.voice.pitch, studioVoice.pitch);

  const acrophobiaSpec = getPlazaSpeechSpec(selectedMii, studioVoice, 'Eeeek! Acrophobia!');
  assert.equal(acrophobiaSpec.text, 'Eeeek! Acrophobia!');
  assert.deepEqual(acrophobiaSpec.voice, selectedMii.voice);
});

test('generateInfiniteCatchphrase produces rich, country-specific catchphrases for all regions', () => {
  const regions = ['BD', 'JP', 'US', 'GB', 'BR', 'FR', 'KR', 'IN', 'CA', 'DE', 'NG', 'AU'] as const;

  for (const r of regions) {
    const p1 = generateInfiniteCatchphrase(r, 42, 'Alex');
    const p2 = generateInfiniteCatchphrase(r, 42, 'Alex');
    assert.equal(p1, p2, `Determinism failed for region ${r}`);
    assert.ok(p1.length > 10, `Catchphrase too short for region ${r}`);
  }

  // Test variety across seeds for a single region (e.g. BD)
  const phrases = new Set<string>();
  for (let i = 1; i <= 25; i++) {
    phrases.add(generateInfiniteCatchphrase('BD', i * 1337, 'Tanvir'));
  }
  assert.ok(phrases.size >= 12, 'Expected variety in generated catchphrases');
});

test('removeFromPlazaRoster unbinds spouseId and crushId when deleting a Mii', () => {
  const m1 = {
    ...DEFAULT_TANVIR,
    id: 'm1',
    name: 'Tanvir',
    spouseId: 'm2',
    relationshipStatus: 'married' as const,
  };
  const m2 = {
    ...DEFAULT_NUSRAT,
    id: 'm2',
    name: 'Nusrat',
    spouseId: 'm1',
    relationshipStatus: 'married' as const,
  };
  const m3 = {
    ...DEFAULT_NUSRAT,
    id: 'm3',
    name: 'Zoya',
    crushId: 'm1',
    relationshipStatus: 'dating' as const,
  };

  const updated = removeFromPlazaRoster([m1, m2, m3], 'm1');
  assert.equal(updated.length, 2);
  const remainingNusrat = updated.find((m) => m.id === 'm2');
  const remainingZoya = updated.find((m) => m.id === 'm3');

  assert.equal(remainingNusrat?.spouseId, undefined);
  assert.equal(remainingNusrat?.relationshipStatus, 'single');
  assert.equal(remainingZoya?.crushId, undefined);
  assert.equal(remainingZoya?.relationshipStatus, 'single');
});
