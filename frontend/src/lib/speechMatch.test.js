import assert from 'node:assert/strict';
import test from 'node:test';

import { matchSpeech } from './speechMatch.js';

test('matchSpeech passa com pelo menos 80% das palavras', () => {
  const result = matchSpeech('one two three four', 'one two three four five');

  assert.equal(result.passed, true);
  assert.equal(result.score, 0.8);
  assert.deepEqual(
    result.words.map((word) => word.matched),
    [true, true, true, true, false]
  );
});

test('matchSpeech reprova com 79% das palavras', () => {
  const targetWords = Array.from({ length: 100 }, (_, index) => `word${index + 1}`);
  const result = matchSpeech(targetWords.slice(0, 79).join(' '), targetWords.join(' '));

  assert.equal(result.score, 0.79);
  assert.equal(result.passed, false);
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
