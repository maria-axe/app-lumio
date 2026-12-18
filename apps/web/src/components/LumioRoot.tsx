'use client';

import { useCallback, useEffect, useState } from 'react';
import AppProviders from '../lumio/contexts/AppProviders.jsx';
import AppShell from '../lumio/components/AppShell.jsx';
import SplashScreen from '../lumio/components/SplashScreen.jsx';

export function LumioRoot() {
  const [mounted, setMounted] = useState(false);
  const [splashVisible, setSplashVisible] = useState(true);
  const hideSplash = useCallback(() => setSplashVisible(false), []);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-duo-bg dark:bg-duo-bg-dark text-duo-text dark:text-duo-text-dark">
        <span className="text-sm font-semibold opacity-70">Carregando Lumio...</span>
      </div>
    );
  }

  return (
    <>
      <AppProviders>
        <AppShell />
      </AppProviders>
      {splashVisible && <SplashScreen onDone={hideSplash} />}
    </>
  );
}
