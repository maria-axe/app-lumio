import { useEffect, useState } from 'react';
import { useOnboarding } from '../contexts/OnboardingContext.jsx';
import { useNavigation } from '../contexts/NavigationContext.jsx';
import { usePreferences } from '../contexts/PreferencesContext.jsx';
import { useProgress } from '../contexts/ProgressContext.jsx';
import { boardDescription, boardLabel } from '../lib/constants.js';
import { playWin } from '../lib/sound.js';
import { Announce } from './BoardUi.jsx';
import { BoardIcon, BoltIcon, FlameIcon } from './Icons.jsx';
import LumiAvatar from './LumiAvatar.jsx';

const BOARD_META = {
  chat: {
    badge: 'Conversação',
    category: 'idiomas',
    tone: 'bg-sky-500/10 text-sky-700 dark:text-sky-300',
  },
  quiz: {
    badge: 'Exercícios',
    category: 'idiomas',
    tone: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300',
  },
  materias: {
    badge: 'Matérias',
    category: 'escolar',
    tone: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  },
  curiosidades: {
    badge: 'Descobertas',
    category: 'escolar',
    tone: 'bg-amber-500/10 text-amber-800 dark:text-amber-300',
  },
  dialogos: {
    badge: 'Diálogos',
    category: 'idiomas',
    tone: 'bg-purple-500/10 text-purple-700 dark:text-purple-300',
  },
  memoria: {
    badge: 'Memória',
    category: 'jogos',
    tone: 'bg-teal-500/10 text-teal-700 dark:text-teal-300',
  },
  'caca-palavras': {
    badge: 'Vocabulário',
    category: 'jogos',
    tone: 'bg-rose-500/10 text-rose-700 dark:text-rose-300',
  },
};

const BOARD_FILTERS = [
  { id: 'all', label: 'Todos' },
  { id: 'idiomas', label: 'Idiomas' },
  { id: 'escolar', label: 'Escolar' },
  { id: 'jogos', label: 'Jogos' },
];

const SKY_STARS = [
  { top: '14%', left: '8%', size: 'w-1.5 h-1.5', delay: '0s' },
  { top: '24%', left: '42%', size: 'w-1 h-1', delay: '1.1s' },
  { top: '18%', right: '18%', size: 'w-1.5 h-1.5', delay: '0.5s' },
  { top: '64%', left: '16%', size: 'w-1 h-1', delay: '2.2s' },
  { top: '76%', right: '26%', size: 'w-1.5 h-1.5', delay: '1.6s' },
  { top: '42%', right: '8%', size: 'w-1 h-1', delay: '2.7s' },
  { top: '82%', left: '54%', size: 'w-1 h-1', delay: '0.9s' },
];

function TwinkleStars({ stars }) {
  return (
    <div className="hidden sm:block pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {stars.map((star, idx) => (
        <span
          key={idx}
          className={`firefly-mote absolute rounded-full bg-duo-blue/45 dark:bg-amber-300/85 shadow-[0_0_8px_1px_rgba(56,189,248,0.35)] dark:shadow-[0_0_10px_2px_rgba(251,191,36,0.6)] ${star.size}`}
          style={{
            top: star.top,
            left: star.left,
            right: star.right,
            animationDelay: star.delay,
          }}
        />
      ))}
    </div>
  );
}

function formatTimer(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function HomePage() {
  const onboarding = useOnboarding();
  const ui = useNavigation();
  const prefs = usePreferences();
  const progress = useProgress();

  const [activeFilter, setActiveFilter] = useState('all');

  // Interactive Pomodoro / Study Focus Timer (progressive disclosure)
  const [focusOpen, setFocusOpen] = useState(false);
  const [focusMode, setFocusMode] = useState('focus'); // 'focus' | 'break'
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerNotice, setTimerNotice] = useState('');

  useEffect(() => {
    if (!timerRunning) return undefined;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          const nextMode = focusMode === 'focus' ? 'break' : 'focus';
          setFocusMode(nextMode);
          setTimerNotice(
            focusMode === 'focus'
              ? 'Sessão de foco concluída! Hora de fazer uma pausa de 5 min.'
              : 'Pausa concluída! Pronto para mais 25 min de foco.'
          );
          playWin(prefs.sound);
          return nextMode === 'focus' ? 25 * 60 : 5 * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, focusMode, prefs.sound]);

  function switchFocusMode(nextMode) {
    setTimerRunning(false);
    setTimerNotice('');
    setFocusMode(nextMode);
    setSecondsLeft(nextMode === 'focus' ? 25 * 60 : 5 * 60);
  }

  const continueBoard = ui.continueBoard;
  const name = onboarding.profile.name?.trim() || 'estudante';
  const goalReached = progress.todayXp >= progress.dailyGoal;

  const filteredBoards =
    activeFilter === 'all'
      ? ui.boards
      : ui.boards.filter((board) => BOARD_META[board.kind]?.category === activeFilter);

  return (
    <div className="w-full max-w-6xl mx-auto px-3.5 sm:px-6 py-3.5 sm:py-6">
      <Announce message={timerNotice} />
      <div className="flex flex-col gap-4 sm:gap-5">
        {/* Compact Study Header: Greeting + Daily Goal + Collapsible Focus Timer */}
        <section
          aria-label="Resumo do espaço de estudos"
          style={{
            backgroundImage:
              'linear-gradient(135deg, rgb(var(--lumio-accent-bright-rgb) / 0.14), rgb(var(--lumio-accent-rgb) / 0.04) 55%, transparent)',
          }}
          className="relative overflow-hidden rounded-2xl border border-duo-border/90 dark:border-duo-border-dark bg-white/95 dark:bg-duo-surface-dark/95 p-3.5 sm:p-5 shadow-xs transition-colors"
        >
          <TwinkleStars stars={SKY_STARS} />

          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            {/* Left: Greeting + Daily Goal + Collapsible Pomodoro */}
            <div className="lg:col-span-9 min-w-0 space-y-3">
              <div className="min-w-0">
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-duo-text dark:text-duo-text-dark">
                  Olá, {name}
                </h1>
                <p className="text-xs sm:text-sm text-duo-text/70 dark:text-duo-text-dark/70 mt-0.5">
                  {timerRunning
                    ? 'Sessão de foco em andamento. Bom estudo.'
                    : goalReached
                      ? 'Meta diária concluída. Continue praticando no seu ritmo.'
                      : 'Escolha uma atividade abaixo para começar.'}
                </p>
              </div>

              {/* Daily Goal + Pomodoro (side by side on desktop; Pomodoro collapsible on mobile) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-stretch">
                {/* Daily Progress Card */}
                <div className="rounded-xl border border-duo-border/80 dark:border-duo-border-dark bg-duo-bg/55 dark:bg-duo-bg-dark/55 px-3.5 py-2.5 md:p-3.5 flex flex-col justify-between gap-2">
                  <div className="flex items-center justify-between gap-2 text-xs font-bold">
                    <span className="text-duo-text/80 dark:text-duo-text-dark/80">
                      Meta diária
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
                        <FlameIcon className="w-3.5 h-3.5" />
                        {progress.streak}d
                      </span>
                      <span className="inline-flex items-center gap-1 text-duo-blue dark:text-duo-blue-dark">
                        <BoltIcon className="w-3.5 h-3.5" />
                        {progress.todayXp}/{progress.dailyGoal} XP
                      </span>
                    </div>
                  </div>
                  <div
                    className="h-2 md:h-2.5 w-full rounded-full bg-duo-border/60 dark:bg-white/10 overflow-hidden"
                    role="progressbar"
                    aria-label="Progresso da meta diária de estudo"
                    aria-valuenow={Math.round(progress.goalProgress)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      style={{
                        width: `${Math.min(100, Math.max(6, progress.goalProgress))}%`,
                        backgroundColor: 'var(--lumio-accent, #085F8C)',
                      }}
                      className="h-full rounded-full transition-all duration-500"
                    />
                  </div>
                  <p className="hidden md:block text-xs text-duo-text/75 dark:text-duo-text-dark/70 font-medium">
                    {goalReached
                      ? `Meta batida · ${progress.xp} XP acumulados`
                      : `Faltam ${Math.max(0, progress.dailyGoal - progress.todayXp)} XP hoje · ${progress.xp} XP no total`}
                  </p>
                </div>

                {/* Pomodoro Focus Timer (collapsible on mobile, always open on desktop) */}
                <div className="rounded-xl border border-duo-border/80 dark:border-duo-border-dark bg-duo-bg/55 dark:bg-duo-bg-dark/55 overflow-hidden flex flex-col justify-center">
                  <button
                    type="button"
                    onClick={() => setFocusOpen((open) => !open)}
                    aria-expanded={focusOpen}
                    aria-controls="pomodoro-panel"
                    className="md:hidden w-full min-h-[44px] px-3.5 py-2 flex items-center justify-between gap-3 text-left hover:bg-white/40 dark:hover:bg-white/[0.03] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-duo-blue"
                  >
                    <span className="flex items-center gap-2 min-w-0 text-xs font-bold text-duo-text dark:text-duo-text-dark">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          timerRunning
                            ? 'bg-emerald-500 animate-pulse'
                            : 'bg-duo-text/40 dark:bg-duo-text-dark/40'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate">
                        {timerRunning
                          ? `${focusMode === 'focus' ? 'Foco ativo' : 'Pausa ativa'} · ${formatTimer(secondsLeft)}`
                          : `Modo foco (${focusMode === 'focus' ? '25m' : '5m'})`}
                      </span>
                    </span>
                    <span className="shrink-0 text-xs font-extrabold text-duo-blue dark:text-duo-blue-dark">
                      {focusOpen ? 'Ocultar ▲' : `${formatTimer(secondsLeft)} ▾`}
                    </span>
                  </button>

                  <div
                    id="pomodoro-panel"
                    className={`${
                      focusOpen ? 'flex' : 'hidden'
                    } md:flex border-t md:border-t-0 border-duo-border/70 dark:border-duo-border-dark p-3.5 flex-col gap-3`}
                  >
                    {timerNotice && (
                      <div
                        role="status"
                        className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-bold text-duo-green dark:text-emerald-300"
                      >
                        {timerNotice}
                      </div>
                    )}
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                      <div>
                        <div className="grid grid-cols-2 md:flex md:items-center gap-1 md:gap-1.5 rounded-xl md:rounded-none border md:border-0 border-duo-border/70 dark:border-duo-border-dark bg-white/60 md:bg-transparent dark:bg-white/[0.04] md:dark:bg-transparent p-1 md:p-0 md:mb-1">
                          <button
                            type="button"
                            onClick={() => switchFocusMode('focus')}
                            aria-pressed={focusMode === 'focus'}
                            style={
                              focusMode === 'focus'
                                ? { backgroundColor: 'var(--lumio-accent, #085F8C)' }
                                : undefined
                            }
                            className={`min-h-[44px] md:min-h-[32px] px-3 md:px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-duo-blue ${
                              focusMode === 'focus'
                                ? 'text-white shadow-xs md:shadow-none'
                                : 'md:bg-white/70 md:dark:bg-white/[0.06] text-duo-text/75 dark:text-duo-text-dark/70 hover:text-duo-text'
                            }`}
                          >
                            Foco 25m
                          </button>
                          <button
                            type="button"
                            onClick={() => switchFocusMode('break')}
                            aria-pressed={focusMode === 'break'}
                            style={
                              focusMode === 'break'
                                ? { backgroundColor: 'var(--lumio-accent, #085F8C)' }
                                : undefined
                            }
                            className={`min-h-[44px] md:min-h-[32px] px-3 md:px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-duo-blue ${
                              focusMode === 'break'
                                ? 'text-white shadow-xs md:shadow-none'
                                : 'md:bg-white/70 md:dark:bg-white/[0.06] text-duo-text/75 dark:text-duo-text-dark/70 hover:text-duo-text'
                            }`}
                          >
                            Pausa 5m
                          </button>
                        </div>

                        <div
                          className="mt-2.5 md:mt-0 text-3xl md:text-2xl font-extrabold tracking-tight font-mono tabular-nums text-center md:text-left text-duo-text dark:text-duo-text-dark"
                          aria-live="off"
                          aria-label={`Tempo restante: ${formatTimer(secondsLeft)}`}
                        >
                          {formatTimer(secondsLeft)}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setTimerNotice('');
                            setTimerRunning((v) => !v);
                          }}
                          style={{ backgroundColor: 'var(--lumio-accent, #085F8C)' }}
                          className="flex-1 md:flex-none min-h-[44px] md:min-h-[40px] px-4 rounded-xl text-white text-xs font-bold whitespace-nowrap hover:opacity-90 active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-duo-blue"
                        >
                          {timerRunning ? 'Pausar' : 'Iniciar'}
                        </button>
                        <button
                          type="button"
                          onClick={() => switchFocusMode(focusMode)}
                          title="Reiniciar cronômetro"
                          aria-label="Reiniciar cronômetro"
                          className="min-w-[44px] min-h-[44px] md:min-w-[40px] md:min-h-[40px] shrink-0 inline-flex items-center justify-center rounded-xl border border-duo-border dark:border-duo-border-dark bg-white dark:bg-white/[0.05] text-duo-text/80 dark:text-duo-text-dark/80 text-sm font-bold hover:border-duo-blue active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-duo-blue"
                        >
                          ↺
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Free-floating Companion Avatar */}
            <div className="hidden lg:flex lg:col-span-3 flex-col items-center justify-center">
              <div className="w-full flex flex-col items-center text-center">
                <LumiAvatar
                  avatar={onboarding.profile.avatar}
                  alt="Lumi, seu companheiro de estudos"
                  framed={false}
                  className="w-40 h-40"
                  imgClassName="lumi-float"
                />
                <p className="mt-1.5 text-xs font-semibold text-duo-text/75 dark:text-duo-text-dark/70">
                  {timerRunning ? 'Foco ativo' : 'Seu mentor de estudos'}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Continue Spotlight */}
        {continueBoard && (
          <button
            type="button"
            onClick={() => ui.openBoard(continueBoard)}
            className="study-card group w-full min-h-[56px] flex items-center justify-between gap-3 rounded-2xl border border-duo-blue/40 dark:border-duo-blue-dark/40 bg-gradient-to-r from-duo-blue/15 via-duo-blue/5 to-white/85 dark:from-duo-blue-dark/20 dark:via-duo-blue-dark/10 dark:to-duo-surface-dark/85 px-3.5 py-3 sm:px-5 sm:py-3.5 text-left hover:border-duo-blue dark:hover:border-duo-blue-dark hover:-translate-y-0.5 active:scale-[0.99] shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-duo-blue"
          >
            <div className="flex items-center gap-3 sm:gap-3.5 min-w-0">
              <span className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-xl bg-duo-blue dark:bg-duo-blue-dark text-white dark:text-slate-950 shadow-sm flex items-center justify-center group-hover:scale-105 transition-transform">
                <BoardIcon kind={continueBoard.kind} className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold tracking-wide text-duo-blue dark:text-duo-blue-dark truncate">
                  Continuar de onde parou
                </p>
                <p className="text-sm sm:text-base font-extrabold text-duo-text dark:text-duo-text-dark truncate">
                  {boardLabel(continueBoard.kind)}
                </p>
              </div>
            </div>
            <span
              className="shrink-0 inline-flex items-center justify-center gap-1 rounded-xl bg-duo-blue dark:bg-duo-blue-dark text-white dark:text-slate-950 w-11 h-11 sm:w-auto sm:h-auto sm:px-4 sm:py-2.5 text-xs font-extrabold group-hover:translate-x-0.5 transition-transform"
              aria-hidden="true"
            >
              <span className="hidden sm:inline">Continuar</span> →
            </span>
          </button>
        )}

        {/* Study Boards Grid + Mobile Category Filter */}
        <section aria-labelledby="activities-title">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <div>
              <h2
                id="activities-title"
                className="text-lg font-extrabold text-duo-text dark:text-duo-text-dark"
              >
                Quadros de Estudo
              </h2>
              <p className="text-xs text-duo-text/70 dark:text-duo-text-dark/65">
                Módulos práticos de idiomas, matérias escolares e raciocínio
              </p>
            </div>

            <div
              role="group"
              aria-label="Filtrar quadros por categoria"
              className="flex flex-wrap items-center gap-1.5"
            >
              {BOARD_FILTERS.map((filter) => {
                const selected = activeFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setActiveFilter(filter.id)}
                    style={
                      selected
                        ? {
                            backgroundColor: 'var(--lumio-accent, #085F8C)',
                            borderColor: 'var(--lumio-accent, #085F8C)',
                          }
                        : undefined
                    }
                    className={`min-h-[44px] sm:min-h-[40px] shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-extrabold border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-duo-blue ${
                      selected
                        ? 'text-white shadow-sm'
                        : 'border-duo-border dark:border-duo-border-dark bg-white/80 dark:bg-white/[0.04] text-duo-text/80 dark:text-duo-text-dark/75 hover:border-duo-blue/50'
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5 sm:gap-4">
            {filteredBoards.map((board, index) => {
              const meta = BOARD_META[board.kind];
              const label = boardLabel(board.kind);
              const desc = boardDescription(board.kind);
              return (
                <li
                  key={board.id}
                  className="card-enter"
                  style={{ animationDelay: `${index * 45}ms` }}
                >
                  <button
                    type="button"
                    onClick={() => ui.openBoard(board)}
                    aria-label={`${label}: ${desc}`}
                    className="study-card group w-full h-full flex flex-col justify-between gap-4 rounded-2xl border border-duo-border/85 dark:border-duo-border-dark bg-white/95 dark:bg-duo-surface-dark/95 p-4 sm:p-5 text-left shadow-2xs hover:-translate-y-1 hover:shadow-lg hover:border-duo-blue/60 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-duo-blue"
                  >
                    <span
                      className="absolute inset-x-0 top-0 h-1 bg-slate-900 dark:bg-white opacity-85 group-hover:opacity-100 transition-opacity"
                      aria-hidden="true"
                    />
                    <div className="w-full pt-1">
                      <div className="flex w-full items-center justify-between gap-3 mb-3">
                        <span className="w-11 h-11 shrink-0 rounded-xl border border-duo-border/80 dark:border-duo-border-dark bg-duo-bg/80 dark:bg-white/[0.04] text-duo-blue dark:text-duo-blue-dark group-hover:bg-duo-blue group-hover:text-white group-hover:border-duo-blue flex items-center justify-center transition-colors">
                          <BoardIcon kind={board.kind} className="w-5 h-5" />
                        </span>
                        {meta && (
                          <span className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full ${meta.tone}`}>
                            {meta.badge}
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-extrabold text-duo-text dark:text-duo-text-dark group-hover:text-duo-blue dark:group-hover:text-duo-blue-dark transition-colors">
                        {label}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-duo-text/80 dark:text-duo-text-dark/75">
                        {desc}
                      </p>
                    </div>
                    <div className="flex items-center justify-between w-full pt-2.5 border-t border-duo-border/40 dark:border-duo-border-dark/60 text-xs font-bold text-duo-blue dark:text-duo-blue-dark">
                      <span>Iniciar prática</span>
                      <span className="group-hover:translate-x-1 transition-transform">→</span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
