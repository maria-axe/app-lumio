import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useProgress } from '../contexts/ProgressContext.jsx';
import { useNavigation } from '../contexts/NavigationContext.jsx';
import { boardDescription, boardLabel } from '../lib/constants.js';
import ClearBoardButton from './ClearBoardButton.jsx';
import ErrorBoundary from './ErrorBoundary.jsx';
import { BoltIcon, BoardIcon, FlameIcon } from './Icons.jsx';

const ChatBoard = lazy(() => import('./ChatBoard.jsx'));
const QuizBoard = lazy(() => import('./QuizBoard.jsx'));
const MateriasBoard = lazy(() => import('./MateriasBoard.jsx'));
const CuriosidadesBoard = lazy(() => import('./CuriosidadesBoard.jsx'));
const DialogosBoard = lazy(() => import('./DialogosBoard.jsx'));
const MemoriaBoard = lazy(() => import('./MemoriaBoard.jsx'));
const CacaPalavrasBoard = lazy(() => import('./CacaPalavrasBoard.jsx'));

function BoardLoading() {
  return (
    <div className="flex flex-1 items-center justify-center p-6 text-sm text-duo-text/75 dark:text-duo-text-dark/65">
      Carregando...
    </div>
  );
}

function renderBoard(board, clearSignal) {
  switch (board.kind) {
    case 'chat':
      return <ChatBoard subject={board.subject} clearSignal={clearSignal} />;
    case 'quiz':
      return <QuizBoard subject={board.subject} clearSignal={clearSignal} />;
    case 'materias':
      return <MateriasBoard subject={board.subject} clearSignal={clearSignal} />;
    case 'curiosidades':
      return <CuriosidadesBoard clearSignal={clearSignal} />;
    case 'dialogos':
      return <DialogosBoard subject={board.subject} clearSignal={clearSignal} />;
    case 'memoria':
      return <MemoriaBoard subject={board.subject} clearSignal={clearSignal} />;
    case 'caca-palavras':
      return <CacaPalavrasBoard subject={board.subject} clearSignal={clearSignal} />;
    default:
      return null;
  }
}

export default function BoardPage() {
  const ui = useNavigation();
  const progress = useProgress();
  const panelRef = useRef(null);
  const [clearSignal, setClearSignal] = useState(0);
  const board = ui.activeBoard;

  useEffect(() => {
    panelRef.current?.focus();
  }, [board?.id]);

  if (!board) return null;

  const state = progress.state(board.subject);
  const currentSubject = ui.subject(board.subject);
  const subtitle =
    board.kind === 'materias'
      ? ui.materia(board.subject).label
      : board.kind === 'curiosidades'
        ? 'Mundo'
        : board.kind === 'caca-palavras'
          ? 'Vocabulário'
          : currentSubject.label;

  return (
    <section
      ref={panelRef}
      tabIndex={-1}
      className="w-full flex-1 min-h-0 flex flex-col"
      role="region"
      aria-label={boardLabel(board.kind)}
    >
      <div className="w-full flex-1 min-h-0 flex flex-col overflow-hidden bg-duo-bg dark:bg-duo-bg-dark">
        <div className="px-3 sm:px-6 py-2 sm:py-3 border-b border-duo-border dark:border-duo-border-dark bg-white/90 dark:bg-duo-surface-dark/60 backdrop-blur flex items-center justify-between gap-2 sm:gap-3 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={ui.closeBoard}
              title="Voltar"
              aria-label="Voltar para atividades"
              className="inline-flex w-10 h-10 md:w-9 md:h-9 shrink-0 items-center justify-center rounded-lg border border-duo-border dark:border-duo-border-dark text-duo-text/80 dark:text-duo-text-dark/70 hover:text-duo-blue hover:border-duo-blue/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-duo-blue transition-colors"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            </button>
            <span className="hidden sm:flex w-9 h-9 shrink-0 rounded-lg border border-duo-blue/30 dark:border-duo-blue-dark/35 bg-duo-blue/[0.08] dark:bg-duo-blue-dark/15 text-duo-blue dark:text-duo-blue-dark items-center justify-center">
              <BoardIcon kind={board.kind} className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h1 className="font-semibold text-sm sm:text-base leading-tight truncate text-duo-text dark:text-duo-text-dark">
                {boardLabel(board.kind)}
              </h1>
              <p className="hidden sm:block text-xs font-medium uppercase tracking-[0.14em] text-duo-text/70 dark:text-duo-text-dark/55 truncate">
                {subtitle} · {boardDescription(board.kind)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {board.kind !== 'materias' && board.kind !== 'curiosidades' && (
              <div className="flex items-center gap-3 text-xs font-medium text-duo-text/75 dark:text-duo-text-dark/65">
                <span className="inline-flex items-center gap-1.5" title="Sequência">
                  <FlameIcon className="w-3.5 h-3.5 text-duo-blue dark:text-duo-blue-dark" />
                  {state.streak}
                </span>
                <span className="inline-flex items-center gap-1.5" title="XP">
                  <BoltIcon className="w-3.5 h-3.5 text-duo-blue dark:text-duo-blue-dark" />
                  {state.xp}
                </span>
              </div>
            )}
            <ClearBoardButton onClear={() => setClearSignal((value) => value + 1)} />
          </div>
        </div>

        <ErrorBoundary key={board.id} onReset={() => setClearSignal((value) => value + 1)}>
          <Suspense fallback={<BoardLoading />}>
            <div className="flex flex-col min-h-0 flex-1">{renderBoard(board, clearSignal)}</div>
          </Suspense>
        </ErrorBoundary>
      </div>
    </section>
  );
}
