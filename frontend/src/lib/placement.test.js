import assert from 'node:assert/strict';
import test from 'node:test';

import {
  PLACEMENT_VERSION,
  isLanguageBoard,
  isPlacementDone,
  placementMaxLevel,
} from './placement.js';

test('isLanguageBoard reconhece apenas boards de idioma', () => {
  for (const id of ['chat', 'quiz', 'dialogos', 'memoria']) {
    assert.equal(isLanguageBoard(id), true, id);
  }

  for (const id of ['materias', 'curiosidades', 'inexistente']) {
    assert.equal(isLanguageBoard(id), false, id);
  }
});

test('placementMaxLevel aplica o teto por idade', () => {
  const cases = [
    [4, 'A1'],
    [10, 'A2'],
    [14, 'B1'],
    [17, 'B2'],
    [18, 'C2'],
    [null, 'C2'],
    [undefined, 'C2'],
    ['', 'C2'],
  ];

  for (const [age, expected] of cases) {
    assert.equal(placementMaxLevel({ age }), expected, `age=${age}`);
  }
});

test('isPlacementDone exige registro, versão, teto e nível', () => {
  const profile = { age: 8 };
  const valid = {
    english: {
      level: 'A2',
      version: PLACEMENT_VERSION,
      maxLevel: 'A2',
    },
  };

  assert.equal(isPlacementDone(valid, 'english', profile), true);
  assert.equal(isPlacementDone(valid, 'spanish', profile), false);
  assert.equal(isPlacementDone(null, 'english', profile), false);
  assert.equal(isPlacementDone({}, 'english', profile), false);

  assert.equal(
    isPlacementDone(
      { english: { ...valid.english, version: PLACEMENT_VERSION - 1 } },
      'english',
      profile
    ),
    false
  );

  assert.equal(
    isPlacementDone(
      { english: { ...valid.english, maxLevel: 'C2' } },
      'english',
      profile
    ),
    false
  );

  assert.equal(
    isPlacementDone(
      { english: { ...valid.english, level: null } },
      'english',
      profile
    ),
    false
  );
});
