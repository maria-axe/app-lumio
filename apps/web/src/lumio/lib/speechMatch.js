export const SPEECH_PASS_THRESHOLD = 0.8;

function normalizeWord(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}]/gu, '');
}

function tokenize(value) {
  if (typeof value !== 'string') return [];

  return value
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((text) => ({ text, normalized: normalizeWord(text) }))
    .filter((word) => word.normalized);
}

/**
 * Compares a spoken transcript with the expected phrase word by word.
 * Matching is ordered and each heard word can match only once, so repeated
 * words and out-of-order speech do not inflate the score.
 */
export function matchSpeech(transcript, target) {
  const expected = tokenize(target);
  const heard = tokenize(transcript).map((word) => word.normalized);

  let heardIndex = 0;
  let matchedCount = 0;

  const words = expected.map((word) => {
    let matched = false;

    for (let index = heardIndex; index < heard.length; index += 1) {
      if (heard[index] === word.normalized) {
        matched = true;
        matchedCount += 1;
        heardIndex = index + 1;
        break;
      }
    }

    return { text: word.text, matched };
  });

  const totalWords = words.length;
  const score = totalWords === 0 ? 0 : matchedCount / totalWords;

  return {
    words,
    score,
    passed: score >= SPEECH_PASS_THRESHOLD,
  };
}
