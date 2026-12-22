import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigation } from '../contexts/NavigationContext.jsx';
import { useOnboarding } from '../contexts/OnboardingContext.jsx';
import { XP_PER_CORRECT, XP_ROUND_BONUS, useProgress } from '../contexts/ProgressContext.jsx';
import { usePreferences } from '../contexts/PreferencesContext.jsx';
import { generateWordSearch, getWordSearchThemes } from '../lib/word-search.js';
import { playCorrect, playWin } from '../lib/sound.js';
import { Announce, RoundProgress, RoundResult } from './BoardUi.jsx';

const FOUND_COLORS = [
  'border-emerald-500 bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-b-emerald-500',
  'border-sky-500 bg-sky-500/20 text-sky-700 dark:text-sky-300 border-b-sky-500',
  'border-violet-500 bg-violet-500/20 text-violet-700 dark:text-violet-300 border-b-violet-500',
  'border-orange-500 bg-orange-500/20 text-orange-700 dark:text-orange-300 border-b-orange-500',
  'border-red-500 bg-red-500/20 text-red-700 dark:text-red-300 border-b-red-500',
  'border-pink-500 bg-pink-500/20 text-pink-700 dark:text-pink-300 border-b-pink-500',
  'border-amber-500 bg-amber-500/20 text-amber-700 dark:text-amber-300 border-b-amber-500',
];

function cellKey(row, col) {
  return `${row}:${col}`;
}

function randomThemeIndex(total) {
  return Math.floor(Math.random() * total);
}

function nextThemeIndex(current, total) {
  if (total <= 1) return 0;
  return (current + 1 + Math.floor(Math.random() * (total - 1))) % total;
}

function buildPuzzle(theme) {
  return generateWordSearch(theme.words.map((entry) => entry.word));
}

function lineBetween(start, end) {
  const rowDiff = end.row - start.row;
  const colDiff = end.col - start.col;
  const absRow = Math.abs(rowDiff);
  const absCol = Math.abs(colDiff);

  if (absRow === 0 && absCol === 0) return [start];
  if (absRow !== 0 && absCol !== 0 && absRow !== absCol) return null;

  const stepRow = Math.sign(rowDiff);
  const stepCol = Math.sign(colDiff);
  const length = Math.max(absRow, absCol) + 1;

  return Array.from({ length }, (_, index) => ({
    row: start.row + stepRow * index,
    col: start.col + stepCol * index,
  }));
}

function sameCells(first, second) {
  if (first.length !== second.length) return false;

  const sameOrder = first.every(
    (cell, index) => cell.row === second[index].row && cell.col === second[index].col
  );
  if (sameOrder) return true;

  return first.every((cell, index) => {
    const reverse = second[second.length - 1 - index];
    return cell.row === reverse.row && cell.col === reverse.col;
  });
}

function cellFromElement(element) {
  const button = element?.closest?.('[data-cell]');
  if (!button) return null;

  const row = Number(button.dataset.row);
  const col = Number(button.dataset.col);
  return Number.isInteger(row) && Number.isInteger(col) ? { row, col } : null;
}

function cellFromPoint(x, y) {
  if (typeof document === 'undefined') return null;
  return cellFromElement(document.elementFromPoint(x, y));
}

export default function CacaPalavrasBoard({ subject = 'english', clearSignal = 0 }) {
  const ui = useNavigation();
  const onboarding = useOnboarding();
  const progress = useProgress();
  const preferences = usePreferences();

  const themes = useMemo(() => getWordSearchThemes(subject), [subject]);
  const [themeIndex, setThemeIndex] = useState(() => randomThemeIndex(themes.length));
  const themeIndexRef = useRef(themeIndex);
  const [puzzle, setPuzzle] = useState(() => buildPuzzle(themes[themeIndex]));
  const [found, setFound] = useState([]);
  const foundRef = useRef([]);
  const [start, setStart] = useState(null);
  const [dragCells, setDragCells] = useState([]);
  const captureElementRef = useRef(null);
  const dragAnchorRef = useRef(null);
  const dragCellsRef = useRef([]);
  const dragMovedRef = useRef(false);
  const suppressClickRef = useRef(false);
  const [finished, setFinished] = useState(false);
  const [roundXp, setRoundXp] = useState(0);
  const [announcement, setAnnouncement] = useState('');
  const awardedRef = useRef(false);
  const mountedRef = useRef(false);

  const theme = themes[themeIndex] || themes[0];
  const words = theme.words;
  const total = words.length;

  const startNewRound = useCallback(() => {
    const next = nextThemeIndex(themeIndexRef.current, themes.length);
    const nextTheme = themes[next] || themes[0];

    themeIndexRef.current = next;
    foundRef.current = [];
    awardedRef.current = false;

    setThemeIndex(next);
    setPuzzle(buildPuzzle(nextTheme));
    setFound([]);
    setStart(null);
    setDragCells([]);
    dragAnchorRef.current = null;
    dragCellsRef.current = [];
    dragMovedRef.current = false;
    setFinished(false);
    setRoundXp(0);
    setAnnouncement('');
  }, [themes]);

  useEffect(() => {
    if (!mountedRef.current && clearSignal === 0) {
      mountedRef.current = true;
      return;
    }
    mountedRef.current = true;
    startNewRound();
  }, [clearSignal, startNewRound]);

  const foundCellColors = useMemo(() => {
    const cells = new Map();
    for (const placement of puzzle.placements) {
      const foundIndex = found.indexOf(placement.word);
      if (foundIndex === -1) continue;
      const colorClass = FOUND_COLORS[foundIndex % FOUND_COLORS.length];
      for (const cell of placement.cells) {
        cells.set(cellKey(cell.row, cell.col), colorClass);
      }
    }
    return cells;
  }, [found, puzzle.placements]);

  const dragCellSet = useMemo(
    () => new Set(dragCells.map((cell) => cellKey(cell.row, cell.col))),
    [dragCells]
  );

  const finishGame = useCallback(() => {
    if (awardedRef.current) return;
    awardedRef.current = true;

    const xp = XP_PER_CORRECT * total + XP_ROUND_BONUS;
    setRoundXp(xp);
    setFinished(true);
    progress.addXp(subject, xp);
    progress.registerPractice(subject);
    playWin(preferences.sound);
  }, [preferences.sound, progress, subject, total]);

  const applySelection = useCallback(
    (cells) => {
      const match = puzzle.placements.find(
        (placement) =>
          !foundRef.current.includes(placement.word) && sameCells(placement.cells, cells)
      );

      if (!match) return false;

      const nextFound = [...foundRef.current, match.word];
      foundRef.current = nextFound;
      setFound(nextFound);
      setAnnouncement(`${match.word} encontrada! ${nextFound.length} de ${total} palavras.`);
      playCorrect(preferences.sound);

      if (nextFound.length === total) finishGame();
      return true;
    },
    [finishGame, preferences.sound, puzzle.placements, total]
  );

  const handleCellTap = useCallback(
    (row, col) => {
      if (finished) return;

      if (!start) {
        setStart({ row, col });
        setAnnouncement('');
        return;
      }

      if (start.row === row && start.col === col) {
        setStart(null);
        return;
      }

      const cells = lineBetween(start, { row, col });
      if (!cells) {
        setStart({ row, col });
        setAnnouncement('Seleção inválida. Escolha a primeira e a última letra em linha reta.');
        return;
      }

      if (!applySelection(cells)) {
        setStart({ row, col });
        setAnnouncement('Nenhuma palavra encontrada. Comece de novo pela primeira letra.');
        return;
      }

      setStart(null);
    },
    [applySelection, finished, start]
  );

  const handleCellClick = useCallback(
    (row, col) => {
      if (suppressClickRef.current) {
        suppressClickRef.current = false;
        return;
      }
      handleCellTap(row, col);
    },
    [handleCellTap]
  );

  const handlePointerDown = useCallback(
    (event) => {
      if (finished) return;
      if (event.pointerType === 'mouse' && event.button !== 0) return;

      const cell = cellFromElement(event.target);
      if (!cell) return;

      suppressClickRef.current = false;
      dragAnchorRef.current = cell;
      dragCellsRef.current = [cell];
      dragMovedRef.current = false;
      setDragCells([cell]);
      setAnnouncement('');
      captureElementRef.current = event.target;
      event.target.setPointerCapture?.(event.pointerId);
    },
    [finished]
  );

  const handlePointerMove = useCallback((event) => {
    const anchor = dragAnchorRef.current;
    if (!anchor) return;

    const cell = cellFromPoint(event.clientX, event.clientY);
    if (!cell) return;

    if (cell.row !== anchor.row || cell.col !== anchor.col) {
      dragMovedRef.current = true;
    }

    const cells = lineBetween(anchor, cell);
    if (!cells) {
      dragCellsRef.current = [anchor];
      setDragCells([anchor]);
      return;
    }

    dragCellsRef.current = cells;
    setDragCells(cells);
  }, []);

  const finishDrag = useCallback(
    (pointerId) => {
      const captureElement = captureElementRef.current;
      if (captureElement?.hasPointerCapture?.(pointerId)) {
        captureElement.releasePointerCapture(pointerId);
      }
      captureElementRef.current = null;

      const moved = dragMovedRef.current;
      const cells = dragCellsRef.current;

      dragAnchorRef.current = null;
      dragCellsRef.current = [];
      dragMovedRef.current = false;
      setDragCells([]);

      if (!moved) return;

      setStart(null);
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 0);

      if (cells.length > 1) {
        if (!applySelection(cells)) {
          setAnnouncement('Nenhuma palavra encontrada. Arraste em linha reta.');
        }
        return;
      }

      setAnnouncement('Arraste em linha reta para selecionar uma palavra.');
    },
    [applySelection]
  );

  const handlePointerUp = useCallback(
    (event) => {
      const anchor = dragAnchorRef.current;
      if (!anchor) return;

      const cell = cellFromPoint(event.clientX, event.clientY);
      if (cell && (cell.row !== anchor.row || cell.col !== anchor.col)) {
        dragMovedRef.current = true;
        dragCellsRef.current = lineBetween(anchor, cell) ?? [anchor];
      }

      finishDrag(event.pointerId);
    },
    [finishDrag]
  );

  const handlePointerCancel = useCallback((event) => {
    const captureElement = captureElementRef.current;
    if (captureElement?.hasPointerCapture?.(event.pointerId)) {
      captureElement.releasePointerCapture(event.pointerId);
    }
    captureElementRef.current = null;

    dragAnchorRef.current = null;
    dragCellsRef.current = [];
    dragMovedRef.current = false;
    setDragCells([]);
  }, []);

  return (
    <div className="flex flex-col min-h-0 flex-1">
      <Announce message={announcement} />

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-3 sm:px-5 py-2 sm:py-3 border-b-2 border-duo-border dark:border-duo-border-dark">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl border-2 flex items-center justify-center overflow-hidden shrink-0 board-icon">
            <img src={onboarding.mascot} alt="" width="36" height="36" className="w-7 h-7 mascot" />
          </div>
          <div className="min-w-0">
            <p className="font-extrabold leading-tight truncate">Caça-Palavras · {theme.label}</p>
            <p className="text-xs font-semibold text-duo-text/75 dark:text-duo-text-dark/65">
              {found.length} de {total} palavras encontradas
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <div className="flex items-center gap-1 p-1 rounded-xl border-2 border-duo-border dark:border-duo-border-dark bg-white/60 dark:bg-duo-surface-dark/60">
            {ui.subjects.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => ui.setBoardSubject(ui.activeBoard, item.id)}
                title={item.label}
                aria-label={item.label}
                aria-pressed={subject === item.id}
                disabled={item.type === 'general'}
                className={`min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 flex items-center justify-center gap-1 px-2 py-1.5 sm:px-1.5 sm:py-1 rounded-lg border border-transparent hover:border-duo-blue/40 transition disabled:opacity-40 ${
                  subject === item.id ? 'bg-duo-blue/15 border-duo-blue/50' : ''
                }`}
              >
                <span>{item.flag || ''}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={startNewRound}
            className="btn-3d min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-duo-border dark:border-duo-border-dark bg-white dark:bg-duo-surface-dark px-3 py-1.5 text-xs font-extrabold uppercase tracking-wide text-duo-text/70 dark:text-duo-text-dark/70 hover:border-duo-blue hover:text-duo-blue transition-colors"
          >
          <svg
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
            <path d="M3 3v5h5" />
          </svg>
          Novo tema
        </button>
        </div>
      </div>

      <RoundProgress
        subject={subject}
        current={found.length}
        answered={found.length}
        total={total}
        label="Caça-Palavras"
        compact
      />

      <div className="flex-1 min-h-0 scroll-area overflow-y-auto px-3 sm:px-5 py-3 bg-[#FCFCFC] dark:bg-duo-bg-dark transition-colors">
        <div className="mx-auto w-full max-w-4xl">
          {finished ? (
            <RoundResult
              score={found.length}
              total={total}
              roundXp={roundXp}
              subject={subject}
              title="Todas as palavras encontradas!"
              accuracy={100}
              onRestart={startNewRound}
              restartLabel="Jogar com outro tema"
              showConfetti
            />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_18rem] gap-4 items-start">
              <section aria-label="Grade de caça-palavras">
                <p
                  id="caca-instructions"
                  className="mb-2 text-center text-xs font-bold text-duo-text/75 dark:text-duo-text-dark/65"
                >
                  Arraste da primeira até a última letra de uma palavra em linha reta. No teclado,
                  selecione a primeira e depois a última.
                </p>
                <div
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerCancel}
                  className="mx-auto grid w-full max-w-md grid-cols-8 gap-1 sm:gap-1.5 touch-none select-none"
                  role="group"
                  aria-label="Grade de caça-palavras"
                  aria-describedby="caca-instructions"
                >
                  {puzzle.grid.map((rowLetters, row) =>
                    rowLetters.map((letter, col) => {
                      const isStart = start?.row === row && start?.col === col;
                      const isDragging = dragCellSet.has(cellKey(row, col));
                      const foundColor = foundCellColors.get(cellKey(row, col));
                      const isFound = Boolean(foundColor);
                      const stateClass = foundColor
                        ? foundColor
                        : isStart || isDragging
                          ? 'border-duo-blue bg-duo-blue/15 text-duo-blue border-b-duo-blue ring-2 ring-duo-blue/30 dark:border-duo-blue-dark dark:bg-duo-blue-dark/20 dark:text-duo-blue-dark dark:border-b-duo-blue-dark dark:ring-duo-blue-dark/30'
                          : 'border-duo-border dark:border-duo-border-dark border-b-duo-border dark:border-b-duo-border-dark bg-white dark:bg-duo-surface-dark text-duo-text dark:text-duo-text-dark hover:border-duo-blue hover:text-duo-blue dark:hover:border-duo-blue-dark dark:hover:text-duo-blue-dark';

                      return (
                        <button
                          key={cellKey(row, col)}
                          type="button"
                          onClick={() => handleCellClick(row, col)}
                          aria-label={`Letra ${letter}, linha ${row + 1}, coluna ${col + 1}${isFound ? ', já encontrada' : ''}`}
                          aria-pressed={isStart}
                          data-cell
                          data-row={row}
                          data-col={col}
                          data-found={isFound || undefined}
                          className={`btn-3d aspect-square w-full min-w-0 rounded-lg sm:rounded-xl border-2 border-b-4 flex items-center justify-center text-sm sm:text-base font-black uppercase touch-manipulation select-none transition ${stateClass}`}
                        >
                          {letter}
                        </button>
                      );
                    })
                  )}
                </div>
              </section>

              <section aria-labelledby="caca-word-list" className="min-w-0">
                <h2
                  id="caca-word-list"
                  className="mb-2 text-xs font-extrabold uppercase tracking-wide text-duo-text/70 dark:text-duo-text-dark/55"
                >
                  Palavras
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                  {words.map((entry) => {
                    const isFound = found.includes(entry.word);
                    return (
                      <li
                        key={entry.word}
                        className={`rounded-xl border-2 px-3 py-2 transition ${
                          isFound
                            ? 'border-duo-green/40 bg-duo-green/10'
                            : 'border-duo-border dark:border-duo-border-dark bg-white/70 dark:bg-duo-surface-dark/70'
                        }`}
                      >
                        <p
                          className={`text-sm font-extrabold uppercase tracking-wide ${
                            isFound ? 'text-duo-green dark:text-emerald-400 line-through' : ''
                          }`}
                        >
                          {entry.word}
                        </p>
                        <p className="mt-0.5 text-xs font-semibold leading-snug text-duo-text/75 dark:text-duo-text-dark/65">
                          {entry.hint}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
