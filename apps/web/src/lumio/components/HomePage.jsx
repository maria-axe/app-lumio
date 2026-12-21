import { useEffect, useState } from 'react';
import { useOnboarding } from '../contexts/OnboardingContext.jsx';
import { useNavigation } from '../contexts/NavigationContext.jsx';
import { useProgress } from '../contexts/ProgressContext.jsx';
import { usePlatform } from '../contexts/PlatformContext.jsx';
import { boardDescription, boardLabel } from '../lib/constants.js';
import { BoardIcon, BoltIcon, FlameIcon } from './Icons.jsx';
import LumiAvatar from './LumiAvatar.jsx';

const BOARD_META = {
  chat: {
    badge: 'SSE Streaming',
    category: 'idiomas',
    tone: 'bg-sky-500/15 text-sky-800 dark:text-sky-200',
    accent: 'from-sky-400 to-cyan-500',
  },
  quiz: {
    badge: 'IA + FinOps',
    category: 'idiomas',
    tone: 'bg-indigo-500/15 text-indigo-800 dark:text-indigo-200',
    accent: 'from-indigo-400 to-blue-500',
  },
  materias: {
    badge: 'IA Escolar',
    category: 'escolar',
    tone: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200',
    accent: 'from-emerald-400 to-teal-500',
  },
  curiosidades: {
    badge: 'IA + Cache',
    category: 'escolar',
    tone: 'bg-amber-500/15 text-amber-900 dark:text-amber-200',
    accent: 'from-amber-400 to-orange-500',
  },
  dialogos: {
    badge: 'CASL PRO',
    category: 'idiomas',
    tone: 'bg-purple-500/15 text-purple-800 dark:text-purple-200',
    accent: 'from-purple-400 to-fuchsia-500',
  },
  memoria: {
    badge: 'Interativo',
    category: 'jogos',
    tone: 'bg-teal-500/15 text-teal-800 dark:text-teal-200',
    accent: 'from-teal-400 to-emerald-500',
  },
  'caca-palavras': {
    badge: 'Vocabulário',
    category: 'jogos',
    tone: 'bg-rose-500/15 text-rose-800 dark:text-rose-200',
    accent: 'from-rose-400 to-pink-500',
  },
};

const BOARD_FILTERS = [
  { id: 'all', label: 'Todos' },
  { id: 'idiomas', label: 'Idiomas' },
  { id: 'escolar', label: 'Escolar' },
  { id: 'jogos', label: 'Jogos' },
];

const FIREFLY_MOTES = [
  { top: '12%', left: '6%', size: 'w-2 h-2', delay: '0s' },
  { top: '28%', left: '44%', size: 'w-1.5 h-1.5', delay: '1.2s' },
  { top: '72%', left: '18%', size: 'w-2.5 h-2.5', delay: '2.1s' },
  { top: '16%', right: '10%', size: 'w-2 h-2', delay: '0.7s' },
  { top: '78%', right: '22%', size: 'w-2 h-2', delay: '2.8s' },
  { top: '48%', right: '34%', size: 'w-1.5 h-1.5', delay: '1.8s' },
];

function formatTimer(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function HomePage() {
  const onboarding = useOnboarding();
  const ui = useNavigation();
  const progress = useProgress();
  const platform = usePlatform();

  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [solvedIds, setSolvedIds] = useState({});
  const [genTopic, setGenTopic] = useState('Present Perfect vs Past Simple');
  const [activeFilter, setActiveFilter] = useState('all');

  // Interactive Pomodoro / Study Focus Timer
  const [focusMode, setFocusMode] = useState('focus'); // 'focus' | 'break'
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning) return undefined;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return focusMode === 'focus' ? 5 * 60 : 25 * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, focusMode]);

  function switchFocusMode(nextMode) {
    setTimerRunning(false);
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

  function handleAnswerApproved(item, optionIdx) {
    if (solvedIds[item.id]) return;
    setSelectedAnswers((prev) => ({ ...prev, [item.id]: optionIdx }));
    const correctIdx = item.draftJson?.correctIndex ?? 0;
    if (optionIdx === correctIdx) {
      setSolvedIds((prev) => ({ ...prev, [item.id]: true }));
      progress.addXp('english', 15);
      progress.registerPractice('english');
    }
  }

  return (
    <div className="w-full max-w-6xl mx-auto px-3.5 sm:px-6 py-4 sm:py-8">
      <div className="flex flex-col gap-5 sm:gap-7">
        {/* Bold Mobile-First Study Workspace Hero */}
        <section
          aria-label="Resumo do espaço de estudos"
          style={{
            backgroundImage:
              'linear-gradient(135deg, var(--lumio-hero-from, #0B2545), var(--lumio-hero-via, #133C68), var(--lumio-hero-to, #0E5A8A))',
          }}
          className="relative overflow-hidden rounded-3xl border border-white/20 text-white p-4 sm:p-8 shadow-xl transition-all duration-300"
        >
          {/* Subtle academic dot-grid + glowing firefly motes */}
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage: 'radial-gradient(rgba(255,255,255,0.45) 1px, transparent 1px)',
              backgroundSize: '22px 22px',
            }}
            aria-hidden="true"
          />
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            <div className="hero-aura absolute -right-12 -top-12 h-72 w-72 rounded-full bg-amber-300/25 blur-3xl" />
            <div className="hero-aura absolute -left-16 -bottom-16 h-72 w-72 rounded-full bg-sky-400/25 blur-3xl" />
            {FIREFLY_MOTES.map((mote, i) => (
              <span
                key={i}
                className={`firefly-mote absolute rounded-full bg-amber-300 shadow-[0_0_14px_4px_rgba(251,191,36,0.85)] ${mote.size}`}
                style={{
                  top: mote.top,
                  left: mote.left,
                  right: mote.right,
                  animationDelay: mote.delay,
                }}
              />
            ))}
          </div>

          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-center">
            {/* Compact Mobile Mascot + Greeting Header (visible on < lg, hidden on lg) */}
            <div className="flex lg:hidden items-center gap-3.5">
              <LumiAvatar
                avatar={onboarding.profile.avatar}
                alt="Lumi, seu mentor vaga-lume de estudos"
                className="w-20 h-20 shrink-0 rounded-2xl shadow-lg"
              />
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20 text-[10px] font-extrabold uppercase tracking-[0.14em] text-amber-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-300 animate-pulse" />
                  <span>{platform.role} ({platform.plan})</span>
                </div>
                <h1 className="mt-1.5 text-xl font-black tracking-tight text-white leading-snug">
                  Olá, {name}!
                </h1>
                <p className="text-xs text-sky-100/85 leading-snug mt-0.5">
                  {timerRunning
                    ? 'Modo Foco ativo — bons estudos!'
                    : 'Escolha um quadro ou inicie seu Pomodoro.'}
                </p>
              </div>
            </div>

            {/* Left: Desktop Greeting + Study Goal + Pomodoro Study Timer */}
            <div className="lg:col-span-8 min-w-0 space-y-4 sm:space-y-5">
              <div className="hidden lg:block">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm text-[11px] font-extrabold uppercase tracking-[0.16em] text-amber-200">
                  <span className="w-2 h-2 rounded-full bg-amber-300 animate-pulse" />
                  <span>Área de Estudos • {platform.role} ({platform.plan})</span>
                </div>
                <h1 className="mt-3 text-3xl lg:text-[2.15rem] font-black tracking-tight text-white">
                  Olá, {name}! Hora de focar e evoluir.
                </h1>
                <p className="mt-1.5 text-sm text-sky-100/85 max-w-2xl leading-relaxed">
                  Seu ambiente de estudos com IA em tempo real, cronômetro Pomodoro integrado e trilhas guiadas pelo Lumi.
                </p>
              </div>

              {/* Study Goal + Pomodoro Focus Widget Side by Side */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {/* Daily XP Bar */}
                <div className="rounded-2xl border border-white/15 bg-white/10 backdrop-blur-md p-4 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-xs font-extrabold mb-2">
                    <span className="flex items-center gap-1.5 text-sky-100">
                      <span>Meta diária de estudo</span>
                      {goalReached && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200 text-[10px]">
                          Concluída!
                        </span>
                      )}
                    </span>
                    <span className="text-amber-300">
                      {progress.todayXp} / {progress.dailyGoal} XP
                    </span>
                  </div>
                  <div
                    className="h-3 w-full rounded-full bg-black/25 overflow-hidden"
                    role="progressbar"
                    aria-label="Progresso da meta diária de estudo"
                    aria-valuenow={Math.round(progress.goalProgress)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className={`bar-fill h-full rounded-full bg-gradient-to-r from-amber-300 via-sky-300 to-emerald-400 transition-all duration-500 ${
                        goalReached ? 'bar-goal-glow' : ''
                      }`}
                      style={{ width: `${Math.min(100, Math.max(8, progress.goalProgress))}%` }}
                    />
                  </div>
                  <p className="mt-2.5 text-[11px] text-sky-100/80 font-semibold">
                    {goalReached
                      ? 'Excelente ritmo! Continue praticando para manter a ofensiva.'
                      : `Faltam ${Math.max(0, progress.dailyGoal - progress.todayXp)} XP para bater sua meta hoje.`}
                  </p>
                </div>

                {/* Pomodoro Focus Timer */}
                <div className="rounded-2xl border border-white/15 bg-white/10 backdrop-blur-md p-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <button
                        type="button"
                        onClick={() => switchFocusMode('focus')}
                        aria-pressed={focusMode === 'focus'}
                        className={`min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] font-extrabold uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                          focusMode === 'focus'
                            ? 'bg-amber-300 text-slate-950'
                            : 'bg-white/10 text-sky-100 hover:bg-white/20'
                        }`}
                      >
                        Foco 25m
                      </button>
                      <button
                        type="button"
                        onClick={() => switchFocusMode('break')}
                        aria-pressed={focusMode === 'break'}
                        className={`min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] font-extrabold uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 ${
                          focusMode === 'break'
                            ? 'bg-emerald-300 text-slate-950'
                            : 'bg-white/10 text-sky-100 hover:bg-white/20'
                        }`}
                      >
                        Pausa 5m
                      </button>
                    </div>
                    <div
                      className="text-2xl font-black tracking-tight font-mono text-white"
                      aria-live="off"
                      aria-label={`Tempo restante: ${formatTimer(secondsLeft)}`}
                    >
                      {formatTimer(secondsLeft)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setTimerRunning((v) => !v)}
                      className="min-h-[44px] px-4 rounded-xl bg-amber-300 text-slate-950 text-xs font-black hover:bg-amber-200 active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      {timerRunning ? 'Pausar' : 'Iniciar'}
                    </button>
                    <button
                      type="button"
                      onClick={() => switchFocusMode(focusMode)}
                      title="Reiniciar cronômetro"
                      aria-label="Reiniciar cronômetro"
                      className="min-w-[44px] min-h-[44px] rounded-xl border border-white/25 bg-white/10 text-white text-sm font-bold hover:bg-white/20 active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      ↺
                    </button>
                  </div>
                </div>
              </div>

              {/* 4 Compact Study KPIs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                <div className="rounded-xl border border-white/15 bg-white/10 backdrop-blur-sm p-3">
                  <span className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-sky-200">
                    <FlameIcon className="w-3.5 h-3.5 text-amber-300" />
                    Ofensiva
                  </span>
                  <strong className="mt-1 block text-base font-black text-white">
                    {progress.streak} {progress.streak === 1 ? 'dia' : 'dias'}
                  </strong>
                </div>

                <div className="rounded-xl border border-white/15 bg-white/10 backdrop-blur-sm p-3">
                  <span className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-sky-200">
                    <BoltIcon className="w-3.5 h-3.5 text-sky-300" />
                    XP Total
                  </span>
                  <strong className="mt-1 block text-base font-black text-white">{progress.xp} XP</strong>
                </div>

                <button
                  type="button"
                  onClick={platform.openDrawer}
                  className="min-h-[44px] text-left rounded-xl border border-white/15 bg-white/10 backdrop-blur-sm hover:bg-white/15 active:scale-[0.98] p-3 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                >
                  <span className="block text-[10px] font-extrabold uppercase tracking-wider text-sky-200">
                    Créditos IA
                  </span>
                  <strong className="mt-1 block text-base font-black text-amber-300">
                    {platform.credits ?? '--'} cr
                  </strong>
                </button>

                <button
                  type="button"
                  onClick={platform.openDrawer}
                  className="min-h-[44px] text-left rounded-xl border border-white/15 bg-white/10 backdrop-blur-sm hover:bg-white/15 active:scale-[0.98] p-3 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                >
                  <span className="block text-[10px] font-extrabold uppercase tracking-wider text-sky-200">
                    FinOps USD
                  </span>
                  <strong className="mt-1 block text-sm font-black truncate text-white">
                    ${platform.finops.totalCostUsd.toFixed(5)}
                  </strong>
                </button>
              </div>
            </div>

            {/* Right: Desktop 3D Firefly Companion Stage */}
            <div className="hidden lg:flex lg:col-span-4 flex-col items-center justify-center">
              <div className="mascot-stage relative w-full max-w-[270px] rounded-2xl border border-amber-300/30 bg-[#0B2545]/75 backdrop-blur-md p-4 flex flex-col items-center text-center shadow-xl">
                <LumiAvatar
                  avatar={onboarding.profile.avatar}
                  alt="Lumi, seu mentor vaga-lume de estudos em 3D"
                  className="w-44 h-44 sm:w-48 sm:h-48 rounded-2xl"
                  imgClassName="hover:scale-105"
                />
                <div className="mt-3 rounded-xl bg-slate-950/65 border border-white/15 px-3.5 py-2 text-xs font-bold text-amber-100">
                  {timerRunning
                    ? 'Modo Foco ligado! Estou estudando com você.'
                    : goalReached
                      ? 'Meta batida! Que tal um desafio avançado?'
                      : 'Lumi está pronto! Escolha um quadro abaixo.'}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Continue Spotlight */}
        {continueBoard && (
          <button
            type="button"
            onClick={() => ui.openBoard(continueBoard)}
            className="study-card group w-full min-h-[60px] flex items-center justify-between gap-4 rounded-2xl border border-duo-blue/40 dark:border-duo-blue-dark/40 bg-gradient-to-r from-duo-blue/15 via-duo-blue/5 to-white/85 dark:from-duo-blue-dark/20 dark:via-duo-blue-dark/10 dark:to-duo-surface-dark/85 px-4 sm:px-5 py-3.5 text-left hover:border-duo-blue dark:hover:border-duo-blue-dark hover:-translate-y-0.5 active:scale-[0.99] shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-duo-blue"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="w-11 h-11 shrink-0 rounded-xl bg-duo-blue dark:bg-duo-blue-dark text-white dark:text-slate-950 shadow-sm flex items-center justify-center group-hover:scale-105 transition-transform">
                <BoardIcon kind={continueBoard.kind} className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-duo-blue dark:text-duo-blue-dark">
                  Continuar de onde parou
                </p>
                <p className="mt-0.5 text-base font-extrabold text-duo-text dark:text-duo-text-dark truncate">
                  {boardLabel(continueBoard.kind)}
                </p>
              </div>
            </div>
            <span
              className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-duo-blue dark:bg-duo-blue-dark text-white dark:text-slate-950 px-4 py-2.5 text-xs font-extrabold group-hover:translate-x-0.5 transition-transform"
              aria-hidden="true"
            >
              Continuar →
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
              role="tablist"
              aria-label="Filtrar quadros por categoria"
              className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0"
            >
              {BOARD_FILTERS.map((filter) => {
                const selected = activeFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveFilter(filter.id)}
                    style={
                      selected
                        ? {
                            backgroundColor: 'var(--lumio-accent, #085F8C)',
                            borderColor: 'var(--lumio-accent, #085F8C)',
                          }
                        : undefined
                    }
                    className={`min-h-[40px] shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-extrabold border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-duo-blue ${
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
                          <span className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full ${meta.tone}`}>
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

        {/* Governed Genkit + Grounding + HITL Section directly inside Lumio */}
        <section
          aria-labelledby="hitl-section-title"
          className="rounded-3xl border border-duo-border/85 dark:border-duo-border-dark bg-white/95 dark:bg-duo-surface-dark/95 p-4 sm:p-6 space-y-4 shadow-2xs"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-duo-blue dark:text-duo-blue-dark">
                Trilha Curada • Genkit + Grounding + HITL + SAP Sync
              </span>
              <h2
                id="hitl-section-title"
                className="text-lg font-extrabold text-duo-text dark:text-duo-text-dark mt-0.5"
              >
                Desafios Curados pela Coordenação
              </h2>
              <p className="text-xs text-duo-text/75 dark:text-duo-text-dark/70">
                Gere desafios ancorados na base oficial; aprove como <strong>TEACHER/ADMIN</strong> e responda para ganhar <strong>+15 XP</strong>.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <select
                value={genTopic}
                onChange={(e) => setGenTopic(e.target.value)}
                aria-label="Selecionar tópico do desafio"
                className="min-h-[44px] sm:min-h-[38px] rounded-xl border border-duo-border dark:border-duo-border-dark bg-duo-bg dark:bg-duo-bg-dark px-3 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-duo-blue"
              >
                <option value="Present Perfect vs Past Simple">Inglês: Present Perfect</option>
                <option value="Conditionals (First & Second)">Inglês: Conditionals</option>
                <option value="Uso da Crase">Português: Uso da Crase</option>
                <option value="Resiliência em Sistemas Distribuídos">Arquitetura: Resiliência</option>
              </select>
              <button
                type="button"
                disabled={platform.busyAction}
                onClick={() => platform.generateHitlChallenge(genTopic)}
                style={{ backgroundColor: 'var(--lumio-accent, #085F8C)' }}
                className="min-h-[44px] sm:min-h-[38px] px-4 rounded-xl text-white text-xs font-extrabold hover:opacity-90 active:scale-[0.98] disabled:opacity-50 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-duo-blue focus-visible:ring-offset-2"
              >
                + Gerar Desafio (Genkit)
              </button>
            </div>
          </div>

          {platform.approvals.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-duo-border dark:border-duo-border-dark p-6 text-center text-xs text-duo-text/75 dark:text-duo-text-dark/70">
              Nenhum desafio curado ainda. Clique em <strong>+ Gerar Desafio (Genkit)</strong> acima para criar o primeiro!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {platform.approvals.slice(0, 4).map((item) => {
                const draft = item.draftJson || {};
                const picked = selectedAnswers[item.id];
                const solved = Boolean(solvedIds[item.id]);
                const isApproved = item.status === 'APPROVED';
                const isPending = item.status === 'PENDING_APPROVAL';

                return (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-duo-border/80 dark:border-duo-border-dark bg-duo-bg/50 dark:bg-duo-bg-dark/55 p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                            isApproved
                              ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                              : isPending
                                ? 'bg-amber-500/15 text-amber-900 dark:text-amber-200'
                                : 'bg-red-500/15 text-red-800 dark:text-red-200'
                          }`}
                        >
                          {item.status}
                        </span>
                        <span className="text-[11px] font-mono opacity-75">
                          Fontes: {(item.sourceIds || []).join(', ')}
                        </span>
                      </div>

                      <p className="text-sm font-extrabold leading-snug">{draft.question}</p>

                      {isApproved && Array.isArray(draft.options) && (
                        <div className="space-y-2 pt-1">
                          {draft.options.map((opt, idx) => {
                            const isPicked = picked === idx;
                            const isCorrect = idx === draft.correctIndex;
                            let btnStyle =
                              'bg-white dark:bg-duo-surface-dark border-duo-border dark:border-duo-border-dark hover:border-duo-blue';
                            if (isPicked) {
                              btnStyle = isCorrect
                                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-950 dark:text-emerald-100'
                                : 'bg-red-500/20 border-red-500 text-red-950 dark:text-red-100';
                            }
                            return (
                              <button
                                key={`${item.id}-opt-${idx}`}
                                type="button"
                                onClick={() => handleAnswerApproved(item, idx)}
                                className={`w-full min-h-[44px] text-left text-xs font-semibold p-3 rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-duo-blue ${btnStyle}`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                          {solved && (
                            <p
                              role="status"
                              className="text-xs font-bold text-emerald-700 dark:text-emerald-300 pt-1"
                            >
                              ✓ Correto! +15 XP creditados e sincronizados via SAP/PubSub.
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    {isPending && (
                      <div className="flex items-center gap-2 pt-2 border-t border-duo-border/50 dark:border-duo-border-dark">
                        <button
                          type="button"
                          disabled={platform.busyAction}
                          onClick={() => platform.decideHitlChallenge(item.id, 'APPROVED')}
                          className="flex-1 min-h-[44px] sm:min-h-[36px] py-2 px-3 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 active:scale-[0.98] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                        >
                          Aprovar e Publicar (HITL)
                        </button>
                        <button
                          type="button"
                          disabled={platform.busyAction}
                          onClick={() => platform.decideHitlChallenge(item.id, 'REJECTED')}
                          className="min-h-[44px] sm:min-h-[36px] py-2 px-3 rounded-xl border border-duo-border dark:border-duo-border-dark text-xs font-bold hover:border-red-400 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                        >
                          Rejeitar
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
