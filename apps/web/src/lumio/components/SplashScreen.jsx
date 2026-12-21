import { useEffect, useState } from 'react';

const MESSAGES = [
  'Carregando ambiente...',
  'Preparando módulos...',
  'Quase pronto...',
];

export default function SplashScreen({ onDone }) {
  const [step, setStep] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    let alive = true;
    let delayTimer;
    let leaveTimer;

    const messageTimer = window.setInterval(() => {
      setStep((current) => Math.min(current + 1, MESSAGES.length - 1));
    }, 380);

    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    const minDelay = new Promise((resolve) => {
      delayTimer = window.setTimeout(resolve, 950);
    });

    Promise.all([fontsReady, minDelay]).then(() => {
      if (!alive) return;
      setLeaving(true);
      leaveTimer = window.setTimeout(onDone, 380);
    });

    return () => {
      alive = false;
      window.clearInterval(messageTimer);
      window.clearTimeout(delayTimer);
      window.clearTimeout(leaveTimer);
    };
  }, [onDone]);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Carregando Lumio"
      className={`fixed inset-0 z-[100] overflow-hidden bg-duo-bg dark:bg-duo-bg-dark transition-opacity duration-300 ${
        leaving ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="relative flex h-full w-full flex-col items-center justify-center px-6 text-center">
        <img
          src="/img/app-icon.svg"
          alt=""
          width="112"
          height="112"
          className="splash-pop h-24 w-24 sm:h-28 sm:w-28 rounded-3xl object-contain shadow-lg"
        />

        <h1
          className="splash-pop mt-5 text-3xl sm:text-4xl font-black tracking-tight text-duo-text dark:text-duo-text-dark"
          style={{ animationDelay: '100ms' }}
        >
          Lumio
        </h1>

        <p
          className="splash-pop mt-1.5 text-sm font-semibold text-duo-text/75 dark:text-duo-text-dark/75"
          style={{ animationDelay: '160ms' }}
        >
          Aprenda se divertindo, um quadro por vez.
        </p>

        <div className="mt-7 w-full max-w-[240px]">
          <div className="h-2 overflow-hidden rounded-full bg-duo-border/60 dark:bg-white/10">
            <div
              className="splash-bar relative h-full w-full rounded-full"
              style={{ backgroundColor: 'var(--lumio-accent, #085F8C)' }}
            >
              <span className="splash-shine absolute inset-y-0 w-1/3 bg-white/45 blur-xs" />
            </div>
          </div>
          <p className="mt-3 text-xs font-bold tracking-wide text-duo-text/70 dark:text-duo-text-dark/70">
            {MESSAGES[step]}
          </p>
        </div>
      </div>
    </div>
  );
}
