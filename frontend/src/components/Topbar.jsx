import { useOnboarding } from '../contexts/OnboardingContext.jsx';
import { useProgress } from '../contexts/ProgressContext.jsx';
import { useNavigation } from '../contexts/NavigationContext.jsx';
import { usePreferences } from '../contexts/PreferencesContext.jsx';
import {
  BoltIcon,
  FlameIcon,
  MoonIcon,
  ProfileIcon,
  SoundOffIcon,
  SoundOnIcon,
  SunIcon,
} from './Icons.jsx';

function IconButton({ onClick, title, label, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={label}
      className="w-11 h-11 md:w-9 md:h-9 inline-flex items-center justify-center rounded-lg border border-duo-border dark:border-duo-border-dark bg-white/70 dark:bg-white/[0.03] text-duo-text/80 dark:text-duo-text-dark/70 hover:text-duo-blue hover:border-duo-blue/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-duo-blue transition-colors"
    >
      {children}
    </button>
  );
}

export default function Topbar() {
  const ui = usePreferences();
  const onboarding = useOnboarding();
  const progress = useProgress();
  const navigation = useNavigation();
  const name = onboarding.profile.name || 'Estudante';

  return (
    <header className="sticky top-0 z-50 w-full shrink-0 border-b border-duo-border dark:border-duo-border-dark bg-duo-bg/90 dark:bg-duo-bg-dark/90 backdrop-blur">
      <div className="h-14 w-full max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={navigation.goHome}
          className="flex items-center gap-3 min-w-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-duo-blue"
          aria-label="Ir para o início"
          title="Início"
        >
          <span className="w-8 h-8 rounded-lg border border-duo-blue/40 bg-duo-blue/10 text-duo-blue flex items-center justify-center shrink-0">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M12 3 4.5 9v9h5v-5h5v5h5V9L12 3Z" strokeLinejoin="round" />
            </svg>
          </span>
          <span className="min-w-0 text-left">
            <span className="block text-xs font-semibold uppercase tracking-[0.18em] text-duo-text/70 dark:text-duo-text-dark/55">
              Lumio
            </span>
            <span className="block text-sm font-semibold truncate text-duo-text dark:text-duo-text-dark">
              {name}
            </span>
          </span>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <div
            className="hidden md:flex items-center gap-3 rounded-lg border border-duo-border dark:border-duo-border-dark bg-white/50 dark:bg-white/[0.03] px-3 py-1.5"
            title="Progresso de hoje"
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-duo-text/80 dark:text-duo-text-dark/70">
              <FlameIcon className="w-3.5 h-3.5 text-duo-blue" />
              {progress.streak}d
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-duo-text/80 dark:text-duo-text-dark/70">
              <BoltIcon className="w-3.5 h-3.5 text-duo-blue" />
              {progress.xp} XP
            </span>
            <span className="w-16 h-1.5 rounded-full bg-duo-border dark:bg-duo-border-dark overflow-hidden" aria-hidden="true">
              <span className="block h-full rounded-full bg-duo-blue" style={{ width: `${progress.goalProgress}%` }} />
            </span>
          </div>

          <IconButton onClick={onboarding.open} title="Editar perfil" label="Editar perfil">
            <ProfileIcon className="w-4 h-4" />
          </IconButton>
          <IconButton
            onClick={ui.toggleSound}
            title={ui.sound ? 'Desativar som' : 'Ativar som'}
            label={ui.sound ? 'Desativar som' : 'Ativar som'}
          >
            {ui.sound ? <SoundOnIcon /> : <SoundOffIcon />}
          </IconButton>
          <IconButton
            onClick={ui.toggleTheme}
            title={ui.theme === 'dark' ? 'Modo claro' : 'Modo escuro'}
            label={ui.theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
          >
            {ui.theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </IconButton>
        </div>
      </div>
    </header>
  );
}
