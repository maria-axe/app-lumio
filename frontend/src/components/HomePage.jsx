import { useOnboarding } from '../contexts/OnboardingContext.jsx';
import { useNavigation } from '../contexts/NavigationContext.jsx';
import { useProgress } from '../contexts/ProgressContext.jsx';
import { boardDescription, boardLabel } from '../lib/constants.js';
import { BoardIcon, BoltIcon, FlameIcon } from './Icons.jsx';

export default function HomePage() {
  const onboarding = useOnboarding();
  const ui = useNavigation();
  const progress = useProgress();
  const continueBoard = ui.continueBoard;
  const name = onboarding.profile.name?.trim() || 'estudante';

  return (
    <div className="w-full max-w-6xl mx-auto px-5 sm:px-6 py-7 sm:py-8">
      <div className="flex flex-col gap-7 sm:gap-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-duo-blue">
              Espaço de estudo
            </p>
            <h1 className="mt-2 text-[1.65rem] sm:text-3xl font-semibold tracking-tight text-duo-text dark:text-duo-text-dark">
              Olá, {name}.
            </h1>
            <p className="mt-2 text-sm text-duo-text/80 dark:text-duo-text-dark/70 max-w-xl leading-relaxed">
              Escolha uma atividade para começar.
            </p>
          </div>

          <div className="flex items-center gap-2.5 text-xs font-semibold text-duo-text/85 dark:text-duo-text-dark/75">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-duo-border dark:border-duo-border-dark bg-duo-blue/[0.05] dark:bg-white/[0.03] px-3 py-2">
              <FlameIcon className="w-3.5 h-3.5 text-duo-blue" />
              {progress.streak} dia{progress.streak === 1 ? '' : 's'}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-duo-border dark:border-duo-border-dark bg-duo-blue/[0.05] dark:bg-white/[0.03] px-3 py-2">
              <BoltIcon className="w-3.5 h-3.5 text-duo-blue" />
              {progress.todayXp}/{progress.dailyGoal} XP
            </span>
          </div>
        </div>

        {continueBoard && (
          <button
            type="button"
            onClick={() => ui.openBoard(continueBoard)}
            className="group w-full flex items-center justify-between gap-4 rounded-xl border border-duo-blue/40 bg-duo-blue/[0.07] dark:bg-duo-blue/[0.10] px-5 py-5 sm:py-4 text-left hover:border-duo-blue hover:bg-duo-blue/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-duo-blue transition-colors"
          >
            <div className="flex items-center gap-4 min-w-0">
              <span className="w-10 h-10 shrink-0 rounded-lg border border-duo-blue/40 bg-duo-bg-dark/5 dark:bg-white/[0.04] text-duo-blue flex items-center justify-center">
                <BoardIcon kind={continueBoard.kind} className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-duo-blue">
                  Continuar
                </p>
                <p className="mt-1 text-base font-semibold text-duo-text dark:text-duo-text-dark truncate">
                  {boardLabel(continueBoard.kind)}
                </p>
              </div>
            </div>
            <span className="shrink-0 text-sm font-medium text-duo-blue group-hover:translate-x-0.5 transition-transform" aria-hidden="true">
              Abrir →
            </span>
          </button>
        )}

        <section aria-labelledby="activities-title">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 id="activities-title" className="text-base font-semibold text-duo-text dark:text-duo-text-dark">
              Atividades
            </h2>
            <span className="text-xs font-semibold text-duo-text/75 dark:text-duo-text-dark/65">{ui.boards.length} módulos</span>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {ui.boards.map((board, index) => (
              <li
                key={board.id}
                className="card-enter"
                style={{ animationDelay: `${index * 45}ms` }}
              >
                <button
                  type="button"
                  onClick={() => ui.openBoard(board)}
                  className="group w-full h-full flex flex-col items-start gap-4 rounded-xl border border-duo-border dark:border-duo-border-dark bg-white/60 dark:bg-duo-surface-dark/70 p-5 text-left hover:border-duo-blue/50 hover:bg-duo-blue/[0.04] dark:hover:bg-duo-blue/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-duo-blue transition-colors"
                >
                  <div className="flex w-full items-start justify-between gap-3">
                    <span className="w-10 h-10 shrink-0 rounded-lg border border-duo-border dark:border-duo-border-dark bg-duo-bg dark:bg-white/[0.03] text-duo-text/80 dark:text-duo-text-dark/70 group-hover:text-duo-blue group-hover:border-duo-blue/40 flex items-center justify-center transition-colors">
                      <BoardIcon kind={board.kind} className="w-5 h-5" />
                    </span>
                    <span className="text-duo-text/55 dark:text-duo-text-dark/45 group-hover:text-duo-blue transition-colors" aria-hidden="true">
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M7 17 17 7M7 7h10v10" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold text-duo-text dark:text-duo-text-dark">
                      {boardLabel(board.kind)}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-duo-text/80 dark:text-duo-text-dark/70">
                      {boardDescription(board.kind)}
                    </p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
