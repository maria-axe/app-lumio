import { useOnboarding } from '../contexts/OnboardingContext.jsx';
import { useProgress } from '../contexts/ProgressContext.jsx';
import { useNavigation } from '../contexts/NavigationContext.jsx';
import { usePreferences } from '../contexts/PreferencesContext.jsx';
import { boardClass, boardDescription, boardLabel } from '../lib/constants.js';
import { BoardIcon, BoltIcon, FlameIcon, MenuIcon, SoundOnIcon } from './Icons.jsx';

const STEPS = [
  {
    id: 'choose',
    title: 'Escolha um quadro no menu',
    description:
      'Chat, Quiz, Diálogos, Memória, Matérias ou Curiosidades: todos ficam no menu de navegação.',
    icon: MenuIcon,
    iconClass: 'bg-duo-blue/10 dark:bg-duo-blue/15 border-duo-blue/40 text-duo-blue',
  },
  {
    id: 'practice',
    title: 'Pratique no seu ritmo',
    description: 'Ouça o áudio, treine a pronúncia e receba feedback imediato a cada resposta.',
    icon: SoundOnIcon,
    iconClass: 'bg-duo-green/10 dark:bg-duo-green/15 border-duo-green/40 text-duo-green',
  },
  {
    id: 'progress',
    title: 'Ganhe XP e suba de nível',
    description:
      'Acompanhe seu XP, sua sequência de estudos e a meta diária enquanto avança nos desafios.',
    icon: BoltIcon,
    iconClass: 'bg-duo-yellow/15 dark:bg-duo-yellow/10 border-duo-yellow/50 text-duo-yellow',
  },
];

const ACTIVITY_GUIDE = {
  chat: 'Converse com a IA, tire dúvidas e receba correções enquanto pratica frases do dia a dia.',
  quiz: 'Responda desafios rápidos de idiomas e fixe vocabulário e gramática.',
  dialogos: 'Ouça diálogos com áudio, acompanhe a conversa e responda perguntas sobre ela.',
  memoria: 'Combine palavras e significados em um jogo de memória para treinar o vocabulário.',
  materias: 'Resolva exercícios escolares de acordo com a sua idade e escolaridade.',
  curiosidades: 'Descubra fatos do mundo em quizzes leves e surpreendentes.',
};

export default function HomePage() {
  const onboarding = useOnboarding();
  const ui = useNavigation();
  const progress = useProgress();
  const preferences = usePreferences();

  const name = onboarding.profile.name || 'estudante';
  const streakLabel = progress.streak === 1 ? '1 dia' : `${progress.streak} dias`;

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col gap-4 p-3 sm:p-4 pb-6 lg:pb-4">
      <section className="rounded-3xl border-2 border-duo-border dark:border-duo-border-dark bg-gradient-to-br from-sky-50 via-blue-50 to-cyan-50 dark:from-[#14304A] dark:via-[#153A56] dark:to-[#12324A] p-3.5 sm:p-5 shadow-[0_16px_40px_-20px_rgba(28,176,246,0.55)]">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
          <img
            src={onboarding.mascot}
            alt=""
            width="64"
            height="64"
            className="w-14 h-14 sm:w-16 sm:h-16 shrink-0 mascot"
          />
          <div className="min-w-0 flex-1">
            <h1 className="font-extrabold text-lg sm:text-2xl leading-snug break-words">
              Oi, {name}! Vamos praticar?
            </h1>
            <p className="mt-1 text-xs sm:text-sm font-semibold text-duo-text/60 dark:text-duo-text-dark/60 leading-snug">
              Seus quadros de estudo ficam no menu: no celular, toque no menu no topo; no
              computador, use a barra lateral. Escolha um e pratique no seu ritmo.
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={() => ui.openBoard(ui.continueBoard)}
            className="btn-action w-full sm:w-auto shrink-0 whitespace-nowrap bg-duo-blue text-white font-extrabold uppercase tracking-wide text-xs sm:text-sm rounded-2xl border-b-4 border-duo-blue-dark px-5 sm:px-6 py-2.5 sm:py-3 hover:brightness-105 active:border-b-0 active:translate-y-1 transition"
          >
            Continuar de onde parou
          </button>
          <button
            type="button"
            onClick={preferences.openMobileMenu}
            aria-controls="mobile-menu"
            aria-expanded={preferences.mobileMenuOpen}
            className="btn-3d lg:hidden w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-duo-border dark:border-duo-border-dark bg-white/80 dark:bg-white/5 px-4 py-2.5 text-xs sm:text-sm font-extrabold uppercase tracking-wide text-duo-text/70 dark:text-duo-text-dark/70 hover:border-duo-blue hover:text-duo-blue transition-colors"
          >
            <MenuIcon className="w-4 h-4" />
            Abrir menu de quadros
          </button>
        </div>

        <div className="mt-4 rounded-2xl border-2 border-duo-border dark:border-duo-border-dark bg-white/70 dark:bg-white/5 px-3 py-2.5 sm:px-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-extrabold uppercase tracking-wide text-duo-text/50 dark:text-duo-text-dark/50">
              Meta de hoje
            </p>
            <p className="text-xs font-extrabold whitespace-nowrap">
              {progress.todayXp}/{progress.dailyGoal} XP
            </p>
          </div>
          <div
            className="mt-2 h-3 rounded-full bg-duo-bg dark:bg-duo-bg-dark border-2 border-duo-border dark:border-duo-border-dark overflow-hidden"
            role="progressbar"
            aria-label="Meta diária de XP"
            aria-valuemin={0}
            aria-valuemax={progress.dailyGoal}
            aria-valuenow={Math.min(progress.todayXp, progress.dailyGoal)}
            aria-valuetext={`${progress.todayXp} de ${progress.dailyGoal} XP`}
          >
            <div
              className="h-full rounded-full bg-duo-green transition-[width] duration-500"
              style={{ width: `${progress.goalProgress}%` }}
            />
          </div>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-extrabold text-duo-text/60 dark:text-duo-text-dark/60">
            <span className="inline-flex items-center gap-1.5">
              <BoltIcon className="w-3.5 h-3.5 text-duo-blue" />
              <span className="sr-only">XP total: </span>
              {progress.xp} XP
            </span>
            <span className="inline-flex items-center gap-1.5">
              <FlameIcon className="w-3.5 h-3.5 text-duo-blue" />
              <span className="sr-only">Sequência de estudos: </span>
              {streakLabel}
            </span>
            {progress.goalReached && (
              <span className="text-duo-green">Meta batida! Muito bem!</span>
            )}
          </div>
        </div>
      </section>

      <section aria-labelledby="how-it-works">
        <div className="mb-3">
          <h2 id="how-it-works" className="font-extrabold text-lg sm:text-xl">
            Como funciona
          </h2>
          <p className="text-xs sm:text-sm font-semibold text-duo-text/60 dark:text-duo-text-dark/60">
            Três passos simples para começar a aprender.
          </p>
        </div>
        <ol className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <li
                key={step.id}
                className="rounded-2xl border-2 border-duo-border dark:border-duo-border-dark bg-white dark:bg-duo-surface-dark p-4 shadow-[0_10px_30px_-20px_rgba(0,0,0,0.35)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`w-10 h-10 rounded-xl border-2 flex items-center justify-center ${step.iconClass}`}
                    aria-hidden="true"
                  >
                    <Icon className="w-5 h-5" />
                  </span>
                  <span
                    className="text-xs font-extrabold uppercase tracking-wide text-duo-text/40 dark:text-duo-text-dark/40"
                    aria-hidden="true"
                  >
                    Passo {index + 1}
                  </span>
                </div>
                <h3 className="mt-3 font-extrabold text-sm sm:text-base leading-snug">
                  {step.title}
                </h3>
                <p className="mt-1 text-xs sm:text-sm font-semibold text-duo-text/60 dark:text-duo-text-dark/60 leading-snug">
                  {step.description}
                </p>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="activity-guide">
        <div className="mb-3">
          <h2 id="activity-guide" className="font-extrabold text-lg sm:text-xl">
            Guia rápido das atividades
          </h2>
          <p className="text-xs sm:text-sm font-semibold text-duo-text/60 dark:text-duo-text-dark/60">
            Um resumo do que você encontra em cada quadro. Para começar, abra o menu.
          </p>
        </div>
        <ul className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {ui.boards.map((board) => (
            <li
              key={board.id}
              className={`relative rounded-2xl border-2 border-duo-border dark:border-duo-border-dark bg-white dark:bg-duo-surface-dark p-4 overflow-hidden ${boardClass(board.kind)}`}
            >
              <div className="absolute inset-x-0 top-0 h-1 board-strip" aria-hidden="true" />
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-9 h-9 shrink-0 rounded-xl border-2 flex items-center justify-center board-icon"
                  aria-hidden="true"
                >
                  <BoardIcon kind={board.kind} className="w-4 h-4" />
                </span>
                <h3 className="font-extrabold text-sm sm:text-base leading-tight truncate board-accent">
                  {boardLabel(board.kind)}
                </h3>
              </div>
              <p className="mt-2 text-xs sm:text-sm font-semibold text-duo-text/60 dark:text-duo-text-dark/60 leading-snug">
                {ACTIVITY_GUIDE[board.kind] || boardDescription(board.kind)}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
