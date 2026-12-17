import assert from 'node:assert/strict';
import test from 'node:test';
import {
  WORD_SEARCH_SIZE,
  WORD_SEARCH_THEMES,
  generateWordSearch,
  normalizeWord,
} from './word-search.js';

function seededRandom(seed = 7) {
  let state = seed % 2147483647;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

test('temas têm entre 5 e 6 palavras que cabem na grade de 8x8', () => {
  for (const theme of WORD_SEARCH_THEMES) {
    assert.ok(theme.words.length >= 5 && theme.words.length <= 6);
    for (const entry of theme.words) {
      const word = normalizeWord(entry.word);
      assert.ok(word.length > 1);
      assert.ok(word.length <= WORD_SEARCH_SIZE);
      assert.ok(entry.hint.length > 0);
      assert.equal(word, entry.word);
    }
  }
});

test('gera uma grade 8x8 com todas as palavras posicionadas corretamente', () => {
  for (const theme of WORD_SEARCH_THEMES) {
    const words = theme.words.map((entry) => entry.word);
    const { grid, placements } = generateWordSearch(words, WORD_SEARCH_SIZE, seededRandom(11));

    assert.equal(grid.length, WORD_SEARCH_SIZE);
    for (const row of grid) assert.equal(row.length, WORD_SEARCH_SIZE);

    assert.equal(placements.length, words.length);
    assert.deepEqual(
      new Set(placements.map((placement) => placement.word)),
      new Set(words.map(normalizeWord))
    );

    for (const placement of placements) {
      const placedText = placement.cells.map((cell) => grid[cell.row][cell.col]).join('');
      assert.equal(placedText, placement.word);
    }
  }
});

test('preenche todas as células com letras de A a Z', () => {
  const { grid } = generateWordSearch(
    ['GATO', 'CACHORRO', 'PASSARO'],
    WORD_SEARCH_SIZE,
    seededRandom(3)
  );

  for (const row of grid) {
    for (const letter of row) assert.match(letter, /^[A-Z]$/);
  }
});

test('é repetível quando recebe o mesmo gerador aleatório', () => {
  const words = ['GATO', 'PEIXE', 'CAVALO', 'COELHO'];
  const first = generateWordSearch(words, WORD_SEARCH_SIZE, seededRandom(42));
  const second = generateWordSearch(words, WORD_SEARCH_SIZE, seededRandom(42));

  assert.deepEqual(first, second);
});

test('rejeita palavra maior que a grade', () => {
  assert.throws(() => generateWordSearch(['COMPUTADOR'], 8), /não cabe na grade/);
});
