import { useOnboarding } from '../contexts/OnboardingContext.jsx';
import { useProgress } from '../contexts/ProgressContext.jsx';
import { useNavigation } from '../contexts/NavigationContext.jsx';
import { usePreferences } from '../contexts/PreferencesContext.jsx';
import { usePlatform } from '../contexts/PlatformContext.jsx';
import LumiAvatar from './LumiAvatar.jsx';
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
      className="w-10 h-10 md:w-9 md:h-9 inline-flex items-center justify-center rounded-xl border border-duo-border/80 dark:border-duo-border-dark bg-white/80 dark:bg-white/[0.04] text-duo-text/80 dark:text-duo-text-dark/75 hover:text-duo-blue hover:border-duo-blue/60 shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-duo-blue transition-all"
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
  const platform = usePlatform();
  const name = onboarding.profile.name || 'Estudante';

  return (
    <header className="sticky top-0 z-40 w-full shrink-0 border-b border-duo-border/75 dark:border-duo-border-dark/90 bg-white/80 dark:bg-[#131F24]/85 backdrop-blur-md">
      <div className="h-16 w-full max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={navigation.goHome}
          className="flex items-center gap-3 min-w-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-duo-blue group"
          aria-label="Ir para o início"
          title="Início"
        >
          <LumiAvatar
            avatar={onboarding.profile.avatar}
            alt=""
            className="w-10 h-10 rounded-xl shrink-0 group-hover:scale-105 transition-transform bg-[#0B2545]"
          />
          <span className="min-w-0 text-left">
            <span className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.2em] text-duo-blue dark:text-duo-blue-dark">
              Lumio
              <span
                className={`w-2 h-2 rounded-full ${
                  platform.socketConnected ? 'bg-emerald-500' : 'bg-amber-400'
                }`}
                title={platform.socketConnected ? 'Socket.IO conectado' : 'Socket.IO reconectando'}
              />
            </span>
            <span className="block text-sm font-extrabold truncate text-duo-text dark:text-duo-text-dark">
              {name}
            </span>
          </span>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <div
            className="hidden lg:flex items-center gap-3 rounded-xl border border-duo-border/80 dark:border-duo-border-dark bg-duo-bg/70 dark:bg-white/[0.03] px-3.5 py-1.5"
            title="Progresso diário"
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-duo-text/85 dark:text-duo-text-dark/80">
              <FlameIcon className="w-3.5 h-3.5 text-amber-500" />
              {progress.streak}d
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-duo-text/85 dark:text-duo-text-dark/80">
              <BoltIcon className="w-3.5 h-3.5 text-duo-blue dark:text-duo-blue-dark" />
              {progress.xp} XP
            </span>
            <span
              className="w-16 h-1.5 rounded-full bg-duo-border/70 dark:bg-duo-border-dark overflow-hidden"
              aria-hidden="true"
            >
              <span
                className="block h-full rounded-full bg-gradient-to-r from-[#1899D6] to-emerald-500 transition-all"
                style={{ width: `${progress.goalProgress}%` }}
              />
            </span>
          </div>

          <button
            type="button"
            onClick={platform.openDrawer}
            title="Abrir Central Enterprise (CASL, Quota Postgres, HITL, FinOps, Socket.IO)"
            className="inline-flex items-center gap-2 h-9 px-3 rounded-xl border border-duo-blue/35 bg-duo-blue/10 dark:bg-duo-blue-dark/15 text-duo-blue dark:text-duo-blue-dark text-xs font-extrabold hover:bg-duo-blue/20 transition-colors"
          >
            <span>{platform.credits ?? '--'} cr</span>
            <span className="hidden sm:inline opacity-50">•</span>
            <span className="hidden sm:inline">
              {platform.role}/{platform.plan}
            </span>
            {platform.notifications.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-duo-blue text-white text-[10px]">
                {platform.notifications.length}
              </span>
            )}
          </button>

          <a
            href="/lab"
            title="Abrir Lab SDD (/lab)"
            className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-duo-border/80 dark:border-duo-border-dark bg-white/80 dark:bg-white/[0.04] text-duo-text dark:text-duo-text-dark text-xs font-bold hover:border-duo-blue transition-colors"
          >
            Lab SDD
          </a>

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
            title={ui.dark ? 'Modo claro' : 'Modo escuro'}
            label={ui.dark ? 'Ativar modo claro' : 'Ativar modo escuro'}
          >
            {ui.dark ? <SunIcon /> : <MoonIcon />}
          </IconButton>
        </div>
      </div>
    </header>
  );
}
