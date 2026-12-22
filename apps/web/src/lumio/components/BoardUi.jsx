import { useEffect, useRef, useState } from 'react';
import { useOnboarding } from '../contexts/OnboardingContext.jsx';
import { useProgress } from '../contexts/ProgressContext.jsx';
import LumiAvatar from './LumiAvatar.jsx';

const CONFETTI = Array.from({ length: 28 }, (_, index) => ({
  left: (index * 37) % 100,
  delay: (index % 7) * 90,
  duration: 1200 + (index % 5) * 250,
  rotate: (index * 47) % 360,
  color: ['#1CB0F6', '#7DD3FC', '#0B6FA8', '#BAE6FD', '#38BDF8'][index % 5],
}));

const OPTION_ACCENTS = {
  blue: {
    selected: 'border-duo-blue bg-duo-blue/10 dark:border-duo-blue-dark dark:bg-duo-blue-dark/15',
    badge: 'border-duo-blue bg-duo-blue text-white dark:border-duo-blue-dark dark:bg-duo-blue-dark dark:text-slate-950',
    hover: 'hover:border-duo-blue/60 dark:hover:border-duo-blue-dark/60',
  },
  teal: {
    selected: 'border-duo-blue bg-duo-blue/10 dark:border-duo-blue-dark dark:bg-duo-blue-dark/15',
    badge: 'border-duo-blue bg-duo-blue text-white dark:border-duo-blue-dark dark:bg-duo-blue-dark dark:text-slate-950',
    hover: 'hover:border-duo-blue/60 dark:hover:border-duo-blue-dark/60',
  },
};

export const primaryButton =
  'action-primary w-full font-semibold tracking-wide text-sm px-5 py-3 transition disabled:opacity-40 disabled:cursor-not-allowed';

export const tealButton = primaryButton;

export function LoadingState({ title, hint }) {
  const onboarding = useOnboarding();
  return (
    <div
      className="py-16 flex flex-col items-center justify-center gap-3 text-center"
      role="status"
    >
      <LumiAvatar
        avatar={onboarding.profile.avatar}
        alt=""
        className="w-14 h-14 rounded-2xl mascot mascot-loading"
      />
      <p className="font-extrabold">{title}</p>
      {hint && (
        <p className="text-sm text-duo-text/75 dark:text-duo-text-dark/65">{hint}</p>
      )}
    </div>
  );
}

export function SkeletonLines({ rows = 3, className = '' }) {
  return (
    <div className={`space-y-2 ${className}`} aria-hidden="true">
      {Array.from({ length: rows }, (_, index) => (
        <div
          key={index}
          className={`skeleton-line h-3 rounded-full ${index === rows - 1 ? 'w-2/3' : index % 2 ? 'w-4/5' : 'w-full'}`}
        />
      ))}
    </div>
  );
}

export function ErrorState({ error, onRetry, teal = false }) {
  return (
    <div className="py-16 flex flex-col items-center justify-center gap-3 text-center">
      <div
        className="bg-duo-red/10 border border-duo-red/40 text-duo-red dark:text-red-400 rounded-xl px-4 py-3 text-sm font-semibold max-w-sm"
        role="alert"
      >
        {error}
      </div>
      <button
        type="button"
        onClick={onRetry}
        data-action="retry"
        className={teal ? tealButton : primaryButton}
      >
        Tentar novamente
      </button>
    </div>
  );
}

// Região existe antes da mudança de estado: o texto entra depois via effect,
// o que garante o anúncio em leitores de tela (NVDA/VoiceOver).
export function Announce({ message = '' }) {
  const [text, setText] = useState('');

  useEffect(() => {
    const id = window.setTimeout(() => setText(message), 0);
    return () => window.clearTimeout(id);
  }, [message]);

  return (
    <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
      {text}
    </p>
  );
}

export function MascotBubble({ children }) {
  const onboarding = useOnboarding();
  return (
    <div className="flex items-start gap-2">
      <div className="shrink-0" aria-hidden="true">
        <LumiAvatar
          avatar={onboarding.profile.avatar}
          alt=""
          className="w-9 h-9 rounded-lg mascot"
        />
      </div>
      <div className="bg-white/70 dark:bg-white/[0.03] border border-duo-border dark:border-duo-border-dark rounded-xl rounded-bl-sm px-4 py-3 text-sm leading-relaxed text-duo-text dark:text-duo-text-dark">
        {children}
      </div>
    </div>
  );
}

export function RoundProgress({
  subject,
  answered = 0,
  total,
  label,
  barClass = 'bg-duo-blue',
  compact = false,
}) {
  const progress = useProgress();
  const barRef = useRef(null);
  const goalReached = progress.subjectGoalReached(subject);
  const state = progress.state(subject);
  const done = Math.min(answered, total);

  useEffect(() => {
    const element = barRef.current;
    if (!element) return;
    element.classList.remove('bar-pop');
    void element.offsetWidth;
    element.classList.add('bar-pop');
  }, [done]);

  return (
    <div
      className={`px-4 sm:px-5 border-b border-duo-border dark:border-duo-border-dark transition-colors ${compact ? 'py-1.5 sm:py-2.5' : 'py-2.5'}`}
    >
      <div
        className={`flex items-center justify-between text-xs font-medium uppercase tracking-[0.12em] text-duo-text/75 dark:text-duo-text-dark/60 ${compact ? 'mb-1 sm:mb-1.5' : 'mb-1.5'}`}
      >
        <span className={goalReached ? 'text-duo-blue dark:text-duo-blue-dark' : ''} title={`Meta diária de ${label}`}>
          Meta {state.todayXp}/{state.dailyGoal} XP
        </span>
        <span>
          {done} / {total}
        </span>
      </div>
      <div
        className={`${compact ? 'h-2 sm:h-2.5' : 'h-2.5'} rounded-full bg-duo-border/80 dark:bg-duo-border-dark overflow-hidden ${goalReached ? 'bar-goal-glow' : ''}`}
        role="progressbar"
        aria-label={`Progresso de ${label}`}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
      >
        <div
          ref={barRef}
          className={`bar-fill h-full rounded-full transition-[width,background-color] duration-500 ease-out ${done > 0 || goalReached ? 'bg-duo-blue dark:bg-duo-blue-dark' : barClass}`}
          style={{ width: `${(done / total) * 100}%` }}
        />
      </div>
    </div>
  );
}

export function Options({ options, selected, checked, correctIndex, onChoose, accent = 'blue' }) {
  const styles = OPTION_ACCENTS[accent] ?? OPTION_ACCENTS.blue;

  const optionClass = (index) => {
    if (checked) {
      if (index === correctIndex) return 'border-duo-green/60 bg-duo-green/10 text-duo-green dark:text-emerald-400 dark:border-emerald-500/60';
      if (index === selected) return 'border-duo-red/60 bg-duo-red/10 text-duo-red dark:text-red-400 dark:border-red-500/60';
      return 'border-duo-border dark:border-duo-border-dark bg-white/40 dark:bg-white/[0.02] opacity-60';
    }
    if (index === selected) return `border ${styles.selected}`;
    return `border border-duo-border dark:border-duo-border-dark bg-white/60 dark:bg-white/[0.02] ${styles.hover}`;
  };

  const badgeClass = (index) => {
    if (checked && index === correctIndex) return 'border-duo-green bg-duo-green text-white';
    if (checked && index === selected) return 'border-duo-red bg-duo-red text-white';
    if (index === selected) return `border ${styles.badge}`;
    return 'border-duo-border dark:border-duo-border-dark text-duo-text/75 dark:text-duo-text-dark/65';
  };

  return (
    <div className="space-y-2.5">
      {options.map((option, index) => (
        <button
          key={index}
          type="button"
          onClick={() => onChoose(index)}
          disabled={checked}
          data-option
          className={`w-full flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition disabled:cursor-default ${optionClass(index)}`}
        >
          <span
            className={`w-7 h-7 rounded-md border border-duo-border dark:border-duo-border-dark flex items-center justify-center text-xs font-semibold shrink-0 transition-colors ${badgeClass(index)}`}
          >
            {index + 1}
          </span>
          <span>{option}</span>
        </button>
      ))}
    </div>
  );
}

export function Feedback({
  checked,
  isCorrect,
  explanation,
  noteLabel = '',
  note = '',
  xpGain = 0,
  onCheck,
  checkDisabled = false,
  onNext,
  nextLabel,
  buttonClass = primaryButton,
  noteBlock = false,
}) {
  const announcement = checked
    ? `${isCorrect ? 'Correto!' : 'Quase!'}${isCorrect && xpGain > 0 ? ` +${xpGain} XP.` : ''}`
    : '';

  return (
    <div
      className={`px-4 sm:px-5 py-3 border-t transition-colors ${
        checked
          ? isCorrect
            ? 'bg-duo-green/[0.07] border-duo-green/30'
            : 'bg-duo-red/[0.07] border-duo-red/30'
          : 'bg-white/60 dark:bg-duo-surface-dark/60 border-duo-border dark:border-duo-border-dark'
      }`}
    >
      <Announce message={announcement} />
      <div className="mx-auto w-full max-w-3xl space-y-2">
        {!checked ? (
          <button
            type="button"
            onClick={onCheck}
            disabled={checkDisabled}
            data-action="check"
            className={buttonClass}
          >
            Verificar
          </button>
        ) : (
          <>
            <div
              className={`flex items-center gap-2 font-semibold ${isCorrect ? 'text-duo-green dark:text-emerald-400' : 'text-duo-red dark:text-red-400'}`}
            >
              <FeedbackIcon correct={isCorrect} />
              <span>{isCorrect ? 'Correto' : 'Quase'}</span>
            </div>
            {isCorrect && xpGain > 0 && (
              <span className="inline-block text-xs font-semibold text-duo-green dark:text-emerald-400 bg-duo-green/10 border border-duo-green/30 dark:border-emerald-500/40 rounded-md px-2 py-0.5 xp-pop">
                +{xpGain} XP
              </span>
            )}
            {noteBlock ? (
              <div className="rounded-xl bg-white/60 dark:bg-white/[0.03] border border-duo-border dark:border-duo-border-dark px-4 py-3">
                {noteLabel && (
                  <p className="text-xs font-semibold uppercase tracking-wide text-duo-text/70 dark:text-duo-text-dark/55 mb-1">
                    {noteLabel}
                  </p>
                )}
                <p className="text-sm font-semibold leading-relaxed">{explanation}</p>
              </div>
            ) : (
              <>
                <p className="text-sm font-semibold">{explanation}</p>
                {note && (
                  <p className="text-sm text-duo-text/75 dark:text-duo-text-dark/65">
                    {noteLabel}: {note}
                  </p>
                )}
              </>
            )}
            <button
              type="button"
              onClick={onNext}
              data-action="next"
              className={`${buttonClass} mt-1`}
            >
              {nextLabel}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export function Confetti() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      {CONFETTI.map((piece, index) => (
        <span
          key={index}
          className="confetti-piece"
          style={{
            left: `${piece.left}%`,
            background: piece.color,
            animationDelay: `${piece.delay}ms`,
            animationDuration: `${piece.duration}ms`,
            transform: `rotate(${piece.rotate}deg)`,
          }}
        />
      ))}
    </div>
  );
}

export function RoundResult({
  score,
  total,
  roundXp,
  subject,
  title = 'Rodada concluída!',
  accuracy,
  variant = 'xp',
  onRestart,
  restartLabel = 'Jogar de novo',
  buttonClass = primaryButton,
  showConfetti = false,
}) {
  const progress = useProgress();
  const state = progress.state(subject);
  const goalReached = progress.subjectGoalReached(subject);
  const announcement = `Rodada concluída! Você acertou ${score} de ${total}. +${roundXp} XP.`;

  return (
    <div className="relative py-10 flex flex-col items-center justify-center gap-4 text-center">
      <Announce message={announcement} />
      {showConfetti && <Confetti />}
      <TrophyIcon />
      <div>
        <p className="font-extrabold text-xl">{title}</p>
        <p className="font-bold text-duo-text/75 dark:text-duo-text-dark/65">
          {variant === 'xp' ? (
            <>
              Você acertou <span className="text-duo-green dark:text-emerald-400">{score}</span> de {total}
              <span className="opacity-40"> · </span>
              <span>{accuracy}%</span>
            </>
          ) : (
            <>
              Você acertou {score} de {total} perguntas
            </>
          )}
        </p>
      </div>
      <div className="grid grid-cols-3 gap-2 w-full max-w-sm">
        {variant === 'xp' ? (
          <>
            <Stat label="XP" value={`+${roundXp}`} valueClass="text-duo-green dark:text-emerald-400" />
            <Stat
              label="Sequência"
              value={state.streak}
              valueClass="flex items-center justify-center gap-1"
              withFlame
            />
            <Stat
              label="Meta"
              value={goalReached ? 'Feita' : `${state.todayXp}/${state.dailyGoal}`}
              valueClass={goalReached ? 'text-duo-green dark:text-emerald-400' : 'text-duo-blue dark:text-duo-blue-dark'}
            />
          </>
        ) : (
          <>
            <Stat label="Acertos" value={score} valueClass="text-duo-green dark:text-emerald-400" />
            <Stat label="Erros" value={total - score} valueClass="text-duo-red dark:text-red-400" />
            <Stat label="Aproveitamento" value={`${accuracy}%`} valueClass="text-duo-text/90 dark:text-duo-text-dark/80" />
          </>
        )}
      </div>
      <p className="text-xs font-semibold text-duo-blue dark:text-duo-blue-dark">+{roundXp} XP nesta rodada</p>
      <button
        type="button"
        onClick={onRestart}
        data-action="restart"
        className={`${buttonClass} max-w-xs`}
      >
        {restartLabel}
      </button>
    </div>
  );
}

function FeedbackIcon({ correct }) {
  return (
    <svg
      className="w-5 h-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {correct ? <path d="M20 6 9 17l-5-5" /> : <path d="M18 6 6 18M6 6l12 12" />}
    </svg>
  );
}

function TrophyIcon() {
  return (
    <svg
      className="w-16 h-16 text-duo-blue dark:text-duo-blue-dark animate-bounce"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
      <path d="M6 3h12v6a6 6 0 0 1-12 0V3Z" />
      <path d="M9 15.5a4 4 0 0 1-1 3.5h8a4 4 0 0 1-1-3.5M7 21h10" />
    </svg>
  );
}

function Stat({ label, value, valueClass = '', withFlame = false }) {
  return (
    <div className="min-w-0 rounded-2xl border-2 border-duo-border dark:border-duo-border-dark bg-duo-bg dark:bg-duo-bg-dark px-2 py-2">
      <p className="text-xs font-semibold uppercase leading-tight tracking-wide text-duo-text/70 dark:text-duo-text-dark/55 break-words">
        {label}
      </p>
      <p className={`font-extrabold ${valueClass}`}>
        {withFlame && (
          <svg
            className="w-4 h-4 text-duo-blue dark:text-duo-blue-dark"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 2s4 4 4 8a4 4 0 0 1-8 0c0-1 .5-2 .5-2S7 10 7 13a5 5 0 0 0 10 0c0-4-5-11-5-11Z" />
          </svg>
        )}
        {value}
      </p>
    </div>
  );
}
