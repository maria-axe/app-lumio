import { useEffect, useRef, useState } from 'react';
import { useOnboarding } from '../contexts/OnboardingContext.jsx';
import { useProgress } from '../contexts/ProgressContext.jsx';
import { useNavigation } from '../contexts/NavigationContext.jsx';
import { ACCENT_THEMES, usePreferences } from '../contexts/PreferencesContext.jsx';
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

function IconButton({ onClick, title, label, className = '', children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={label}
      className={`min-w-[44px] min-h-[44px] md:min-w-0 md:min-h-0 w-11 h-11 md:w-9 md:h-9 inline-flex items-center justify-center rounded-xl border border-duo-border/80 dark:border-duo-border-dark bg-white/85 dark:bg-white/[0.05] text-duo-text/85 dark:text-duo-text-dark/80 hover:text-duo-blue hover:border-duo-blue/60 active:scale-95 shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-duo-blue transition-all ${className}`}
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
  const [paletteOpen, setPaletteOpen] = useState(false);
  const paletteRef = useRef(null);
  const currentAccent = ACCENT_THEMES.find((t) => t.id === ui.accent) || ACCENT_THEMES[0];

  useEffect(() => {
    if (!paletteOpen) return undefined;
    const onPointerDown = (e) => {
      if (paletteRef.current && !paletteRef.current.contains(e.target)) {
        setPaletteOpen(false);
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, [paletteOpen]);

  return (
    <header
      style={{ backgroundColor: 'rgb(var(--lumio-accent-bright-rgb) / 0.12)' }}
      className="sticky top-0 z-40 w-full shrink-0 border-b border-duo-blue/20 dark:border-duo-blue-dark/25 backdrop-blur-md transition-colors duration-300"
    >
      <div className="h-16 w-full max-w-6xl mx-auto px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-3">
        <button
          type="button"
          onClick={navigation.goHome}
          className="flex items-center gap-2.5 sm:gap-3 min-w-0 min-h-[44px] pr-1 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-duo-blue group"
          aria-label="Ir para o início"
          title="Início"
        >
          <LumiAvatar
            avatar={onboarding.profile.avatar}
            alt=""
            className="w-10 h-10 rounded-xl shrink-0 group-hover:scale-105 transition-transform bg-[#0B2545]"
          />
          <span className="min-w-0 text-left">
            <span className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.18em] text-duo-blue dark:text-duo-blue-dark">
              Lumio
              <span
                className={`w-2 h-2 rounded-full ${
                  platform.socketConnected ? 'bg-emerald-500' : 'bg-amber-400'
                }`}
                title={platform.socketConnected ? 'Socket.IO conectado' : 'Socket.IO reconectando'}
                aria-label={platform.socketConnected ? 'Conectado em tempo real' : 'Reconectando'}
              />
            </span>
            <span className="block text-sm font-extrabold truncate max-w-[110px] sm:max-w-[180px] text-duo-text dark:text-duo-text-dark">
              {name}
            </span>
          </span>
        </button>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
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
              role="progressbar"
              aria-label="Meta diária"
              aria-valuenow={Math.round(progress.goalProgress)}
              aria-valuemin={0}
              aria-valuemax={100}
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
            aria-label={`Central Enterprise: ${platform.credits ?? 0} créditos, perfil ${platform.role} ${platform.plan}`}
            className="inline-flex items-center gap-1.5 sm:gap-2 min-h-[44px] md:min-h-0 h-11 md:h-9 px-3 rounded-xl border border-duo-blue/35 bg-duo-blue/10 dark:bg-duo-blue-dark/15 text-duo-blue dark:text-duo-blue-dark text-xs font-extrabold hover:bg-duo-blue/20 active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-duo-blue"
          >
            <span>{platform.credits ?? '--'} cr</span>
            <span className="hidden sm:inline opacity-50">•</span>
            <span className="hidden sm:inline">
              {platform.role}/{platform.plan}
            </span>
            {platform.notifications.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-duo-blue text-white text-[10px] leading-none">
                {platform.notifications.length}
              </span>
            )}
          </button>

          <a
            href="/lab"
            title="Abrir Lab SDD (/lab)"
            className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-duo-border/80 dark:border-duo-border-dark bg-white/80 dark:bg-white/[0.04] text-duo-text dark:text-duo-text-dark text-xs font-bold hover:border-duo-blue transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-duo-blue"
          >
            Lab SDD
          </a>

          <IconButton onClick={onboarding.open} title="Editar perfil" label="Editar perfil">
            <ProfileIcon className="w-4 h-4" />
          </IconButton>

          <div ref={paletteRef} className="relative">
            <IconButton
              onClick={() => setPaletteOpen((open) => !open)}
              title="Cor do tema da página"
              label="Escolher cor do tema da página"
            >
              <span
                className="w-4 h-4 rounded-full ring-2 ring-white dark:ring-slate-800 shadow-sm"
                style={{ backgroundColor: currentAccent.swatch }}
                aria-hidden="true"
              />
            </IconButton>

            {paletteOpen && (
              <div
                role="dialog"
                aria-label="Cores do tema da página"
                className="absolute right-0 mt-2 w-48 rounded-2xl border border-duo-border dark:border-duo-border-dark bg-white dark:bg-[#19262E] p-2.5 shadow-xl z-50"
              >
                <p className="px-1.5 pb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-duo-text/65 dark:text-duo-text-dark/60">
                  Cor da página
                </p>
                <div className="flex flex-col gap-1">
                  {ACCENT_THEMES.map((item) => {
                    const selected = ui.accent === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          ui.setAccent(item.id);
                          setPaletteOpen(false);
                        }}
                        className={`min-h-[40px] flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-duo-blue ${
                          selected
                            ? 'bg-duo-blue/12 text-duo-blue dark:text-duo-blue-dark'
                            : 'hover:bg-slate-100 dark:hover:bg-white/[0.06] text-duo-text dark:text-duo-text-dark'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span
                            className="w-3.5 h-3.5 rounded-full shrink-0"
                            style={{ backgroundColor: item.swatch }}
                            aria-hidden="true"
                          />
                          {item.label}
                        </span>
                        {selected && <span aria-hidden="true">✓</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
          <IconButton
            onClick={ui.toggleSound}
            title={ui.sound ? 'Desativar som' : 'Ativar som'}
            label={ui.sound ? 'Desativar som' : 'Ativar som'}
            className="hidden sm:inline-flex"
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
