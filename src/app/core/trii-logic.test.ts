import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampNumber,
  createHistoryState,
  createRandomTrii,
  deserializeTrii,
  getCategorySliders,
  getReactionGreeting,
  pushHistory,
  redoHistory,
  removeFromPlazaRoster,
  serializeTrii,
  undoHistory,
  upsertPlazaRoster,
} from './trii-logic';
import { DEFAULT_NUSRAT, STARTER_PLAZA_TRIIS } from './trii-presets';

test('DEFAULT_NUSRAT matches reference profile details', () => {
  assert.equal(DEFAULT_NUSRAT.name, 'Nusrat');
  assert.equal(DEFAULT_NUSRAT.gender, 'Female');
  assert.equal(DEFAULT_NUSRAT.creator, 'BD_Gamer_01');
  assert.equal(DEFAULT_NUSRAT.regionCode, 'BD');
  assert.equal(DEFAULT_NUSRAT.favoriteColorId, 'green');
  assert.equal(DEFAULT_NUSRAT.hairStyle, 'side-braid');
});

test('clampNumber respects bounds and handles non-finite inputs', () => {
  assert.equal(clampNumber(1.5, 0.8, 1.2), 1.2);
  assert.equal(clampNumber(0.2, 0.8, 1.2), 0.8);
  assert.equal(clampNumber(1.0, 0.8, 1.2), 1.0);
  assert.equal(clampNumber(Number.NaN, 0.8, 1.2), 0.8);
});

test('createRandomTrii produces deterministic output for a given seed and valid ranges', () => {
  const a = createRandomTrii(42);
  const b = createRandomTrii(42);
  assert.deepEqual(a, b);
  assert.ok(a.eyeScale >= 0.78 && a.eyeScale <= 1.28);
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
  const json = serializeTrii({ ...DEFAULT_NUSRAT, eyeScale: 99, bodyHeight: -5 });
  const restored = deserializeTrii(json);
  assert.ok(restored !== null);
  assert.equal(restored.eyeScale, 1.28);
  assert.equal(restored.bodyHeight, 0.85);
  assert.equal(deserializeTrii('invalid-json'), null);
});

test('getCategorySliders returns 3 sliders for every category', () => {
  const sliders = getCategorySliders('eyes', DEFAULT_NUSRAT);
  assert.equal(sliders.length, 3);
  assert.equal(sliders[0].id, 'eyeScale');
});

test('getReactionGreeting falls back to region name when catchphrase is empty', () => {
  const emptyCatch = { ...DEFAULT_NUSRAT, catchphrase: '   ' };
  assert.equal(getReactionGreeting(emptyCatch), "Hi! I'm Nusrat from Bangladesh!");
});
