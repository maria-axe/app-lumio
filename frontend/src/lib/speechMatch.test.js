import assert from 'node:assert/strict';
import test from 'node:test';

import { matchSpeech } from './speechMatch.js';

test('matchSpeech passa com pelo menos 60% das palavras', () => {
  const result = matchSpeech('one two three', 'one two three four five');

  assert.equal(result.passed, true);
  assert.equal(result.score, 0.6);
  assert.deepEqual(
    result.words.map((word) => word.matched),
    [true, true, true, false, false]
  );
});

test('matchSpeech reprova abaixo de 60% das palavras', () => {
  const result = matchSpeech('one two', 'one two three four five');

  assert.equal(result.passed, false);
  assert.equal(result.score, 0.4);
});

test('matchSpeech ignora maiúsculas e pontuação e preserva o texto original', () => {
  const result = matchSpeech('hello world how are you', 'Hello, world! How are you?');

  assert.equal(result.score, 1);
  assert.equal(result.passed, true);
  assert.deepEqual(
    result.words.map((word) => word.text),
    ['Hello,', 'world!', 'How', 'are', 'you?']
  );
});

test('matchSpeech normaliza acentos e respeita frequência de palavras repetidas', () => {
  const accent = matchSpeech('cafe', 'café');
  assert.equal(accent.score, 1);

  const repeated = matchSpeech('go go', 'go go go');
  assert.equal(repeated.score, 2 / 3);
  assert.deepEqual(
    repeated.words.map((word) => word.matched),
    [true, true, false]
  );
});
