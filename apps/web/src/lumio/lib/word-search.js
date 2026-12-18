export const WORD_SEARCH_SIZE = 8;

export const WORD_SEARCH_THEMES_BY_LANGUAGE = {
  english: [
    {
      id: 'animals',
      label: 'Animais',
      words: [
        { word: 'CAT', hint: 'Gato.' },
        { word: 'DOG', hint: 'Cachorro.' },
        { word: 'BIRD', hint: 'Pássaro.' },
        { word: 'FISH', hint: 'Peixe.' },
        { word: 'RABBIT', hint: 'Coelho.' },
        { word: 'HORSE', hint: 'Cavalo.' },
      ],
    },
    {
      id: 'verbs',
      label: 'Verbos',
      words: [
        { word: 'RUN', hint: 'Correr.' },
        { word: 'JUMP', hint: 'Pular.' },
        { word: 'READ', hint: 'Ler.' },
        { word: 'WRITE', hint: 'Escrever.' },
        { word: 'LISTEN', hint: 'Ouvir.' },
        { word: 'LEARN', hint: 'Aprender.' },
      ],
    },
    {
      id: 'science',
      label: 'Ciências',
      words: [
        { word: 'CELL', hint: 'Célula.' },
        { word: 'ENERGY', hint: 'Energia.' },
        { word: 'PLANET', hint: 'Planeta.' },
        { word: 'BONE', hint: 'Osso.' },
        { word: 'WATER', hint: 'Água.' },
        { word: 'ATOM', hint: 'Átomo.' },
      ],
    },
    {
      id: 'tech',
      label: 'Tecnologia e cotidiano',
      words: [
        { word: 'SCREEN', hint: 'Tela.' },
        { word: 'MOUSE', hint: 'Mouse.' },
        { word: 'NETWORK', hint: 'Rede.' },
        { word: 'CODE', hint: 'Código.' },
        { word: 'EMAIL', hint: 'E-mail.' },
        { word: 'CLOUD', hint: 'Nuvem.' },
      ],
    },
  ],
  spanish: [
    {
      id: 'animales',
      label: 'Animais',
      words: [
        { word: 'GATO', hint: 'Gato.' },
        { word: 'PERRO', hint: 'Cachorro.' },
        { word: 'PAJARO', hint: 'Pássaro.' },
        { word: 'PEZ', hint: 'Peixe.' },
        { word: 'CONEJO', hint: 'Coelho.' },
        { word: 'CABALLO', hint: 'Cavalo.' },
      ],
    },
    {
      id: 'verbos',
      label: 'Verbos',
      words: [
        { word: 'CORRER', hint: 'Correr.' },
        { word: 'SALTAR', hint: 'Pular.' },
        { word: 'LEER', hint: 'Ler.' },
        { word: 'ESCRIBIR', hint: 'Escrever.' },
        { word: 'OIR', hint: 'Ouvir.' },
        { word: 'APRENDER', hint: 'Aprender.' },
      ],
    },
    {
      id: 'ciencias',
      label: 'Ciências',
      words: [
        { word: 'CELULA', hint: 'Célula.' },
        { word: 'ENERGIA', hint: 'Energia.' },
        { word: 'PLANETA', hint: 'Planeta.' },
        { word: 'HUESO', hint: 'Osso.' },
        { word: 'AGUA', hint: 'Água.' },
        { word: 'ATOMO', hint: 'Átomo.' },
      ],
    },
    {
      id: 'tecnologia',
      label: 'Tecnologia e cotidiano',
      words: [
        { word: 'TECLADO', hint: 'Teclado.' },
        { word: 'PANTALLA', hint: 'Tela.' },
        { word: 'RATON', hint: 'Mouse.' },
        { word: 'RED', hint: 'Rede.' },
        { word: 'CODIGO', hint: 'Código.' },
        { word: 'NUBE', hint: 'Nuvem.' },
      ],
    },
  ],
  french: [
    {
      id: 'animaux',
      label: 'Animais',
      words: [
        { word: 'CHAT', hint: 'Gato.' },
        { word: 'CHIEN', hint: 'Cachorro.' },
        { word: 'OISEAU', hint: 'Pássaro.' },
        { word: 'POISSON', hint: 'Peixe.' },
        { word: 'LAPIN', hint: 'Coelho.' },
        { word: 'CHEVAL', hint: 'Cavalo.' },
      ],
    },
    {
      id: 'verbes',
      label: 'Verbos',
      words: [
        { word: 'COURIR', hint: 'Correr.' },
        { word: 'SAUTER', hint: 'Pular.' },
        { word: 'LIRE', hint: 'Ler.' },
        { word: 'ECRIRE', hint: 'Escrever.' },
        { word: 'ECOUTER', hint: 'Ouvir.' },
        { word: 'PARLER', hint: 'Falar.' },
      ],
    },
    {
      id: 'sciences',
      label: 'Ciências',
      words: [
        { word: 'CELLULE', hint: 'Célula.' },
        { word: 'ENERGIE', hint: 'Energia.' },
        { word: 'PLANETE', hint: 'Planeta.' },
        { word: 'OS', hint: 'Osso.' },
        { word: 'EAU', hint: 'Água.' },
        { word: 'ATOME', hint: 'Átomo.' },
      ],
    },
    {
      id: 'technologie',
      label: 'Tecnologia e cotidiano',
      words: [
        { word: 'CLAVIER', hint: 'Teclado.' },
        { word: 'ECRAN', hint: 'Tela.' },
        { word: 'SOURIS', hint: 'Mouse.' },
        { word: 'RESEAU', hint: 'Rede.' },
        { word: 'CODE', hint: 'Código.' },
        { word: 'NUAGE', hint: 'Nuvem.' },
      ],
    },
  ],
};

export const WORD_SEARCH_THEMES = WORD_SEARCH_THEMES_BY_LANGUAGE.english;

export function getWordSearchThemes(language = 'english') {
  return WORD_SEARCH_THEMES_BY_LANGUAGE[language] || WORD_SEARCH_THEMES_BY_LANGUAGE.english;
}

const DIRECTIONS = [
  { id: 'right', row: 0, col: 1 },
  { id: 'down', row: 1, col: 0 },
  { id: 'down-right', row: 1, col: 1 },
  { id: 'down-left', row: 1, col: -1 },
];

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function normalizeWord(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toUpperCase()
    .replace(/[^A-Z]/g, '');
}

function randomInt(rng, max) {
  return Math.floor(rng() * max);
}

function fits(grid, size, word, row, col, direction) {
  const endRow = row + direction.row * (word.length - 1);
  const endCol = col + direction.col * (word.length - 1);
  if (endRow < 0 || endRow >= size || endCol < 0 || endCol >= size) return false;

  return [...word].every((letter, index) => {
    const current = grid[row + direction.row * index][col + direction.col * index];
    return !current || current === letter;
  });
}

function findPlacement(grid, size, word, rng) {
  const candidates = [];

  for (const direction of DIRECTIONS) {
    for (let row = 0; row < size; row += 1) {
      for (let col = 0; col < size; col += 1) {
        if (fits(grid, size, word, row, col, direction)) {
          candidates.push({ row, col, direction });
        }
      }
    }
  }

  if (!candidates.length) return null;
  return candidates[randomInt(rng, candidates.length)];
}

function placeWord(grid, word, placement) {
  const cells = [];
  const { row, col, direction } = placement;

  [...word].forEach((letter, index) => {
    const cell = {
      row: row + direction.row * index,
      col: col + direction.col * index,
    };
    grid[cell.row][cell.col] = letter;
    cells.push(cell);
  });

  return {
    word,
    row,
    col,
    direction: direction.id,
    cells,
  };
}

function emptyGrid(size) {
  return Array.from({ length: size }, () => Array(size).fill(null));
}

function fillGrid(grid, rng) {
  return grid.map((row) =>
    row.map((letter) => letter ?? ALPHABET[randomInt(rng, ALPHABET.length)])
  );
}

function fallbackGeneration(words, size, rng) {
  if (words.length > size) {
    throw new Error('Não foi possível encaixar todas as palavras na grade.');
  }

  const grid = emptyGrid(size);
  const placements = words.map((word, index) => {
    const row = index;
    const col = randomInt(rng, size - word.length + 1);
    return placeWord(grid, word, { row, col, direction: DIRECTIONS[0] });
  });

  return { grid: fillGrid(grid, rng), placements };
}

/**
 * Gera uma grade de caça-palavras. O rng é injetável para testes determinísticos.
 */
export function generateWordSearch(words, size = WORD_SEARCH_SIZE, rng = Math.random) {
  if (!Number.isInteger(size) || size < 2) {
    throw new Error('O tamanho da grade deve ser um inteiro maior que 1.');
  }

  const normalized = [
    ...new Set((Array.isArray(words) ? words : []).map(normalizeWord).filter(Boolean)),
  ];

  if (!normalized.length) {
    throw new Error('Informe pelo menos uma palavra para gerar a grade.');
  }

  const tooLong = normalized.find((word) => word.length > size);
  if (tooLong) {
    throw new Error(`A palavra "${tooLong}" não cabe na grade de ${size}x${size}.`);
  }

  const ordered = [...normalized].sort((first, second) => second.length - first.length);

  for (let attempt = 0; attempt < 300; attempt += 1) {
    const grid = emptyGrid(size);
    const placements = [];
    let failed = false;

    for (const word of ordered) {
      const placement = findPlacement(grid, size, word, rng);
      if (!placement) {
        failed = true;
        break;
      }
      placements.push(placeWord(grid, word, placement));
    }

    if (!failed) return { grid: fillGrid(grid, rng), placements };
  }

  return fallbackGeneration(ordered, size, rng);
}
