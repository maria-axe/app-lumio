import { useEffect, useRef } from 'react';
import { useOnboarding } from '../contexts/OnboardingContext.jsx';
import { usePlacement } from '../contexts/PlacementContext.jsx';
import { useNavigation } from '../contexts/NavigationContext.jsx';
import { usePlatform } from '../contexts/PlatformContext.jsx';
import BoardPage from './BoardPage.jsx';
import BottomNav from './BottomNav.jsx';
import GovernanceDrawer from './GovernanceDrawer.jsx';
import HomePage from './HomePage.jsx';
import InstallPrompt from './InstallPrompt.jsx';
import OnboardingOverlay from './OnboardingOverlay.jsx';
import PlacementGate from './PlacementGate.jsx';
import Topbar from './Topbar.jsx';

export default function AppShell() {
  const { route, closeBoard } = useNavigation();
  const onboarding = useOnboarding();
  const placement = usePlacement();
  const platform = usePlatform();
  const mainRef = useRef(null);
  const prevRouteRef = useRef(route);

  useEffect(() => {
    if (prevRouteRef.current === 'board' && route === 'home') {
      mainRef.current?.focus();
    }
    prevRouteRef.current = route;
  }, [route]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      if (platform.drawerOpen) {
        platform.closeDrawer();
        return;
      }
      if (onboarding.visible) return;
      if (placement.visible) return;
      if (route === 'board') closeBoard();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onboarding.visible, placement.visible, platform, route, closeBoard]);

  const isBoard = route === 'board';

  return (
    <div
      className={`${
        isBoard ? 'h-dvh overflow-hidden' : 'min-h-dvh'
      } flex flex-col bg-transparent text-duo-text dark:text-duo-text-dark transition-colors`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-white dark:focus:bg-duo-surface-dark focus:text-duo-text dark:focus:text-white focus:font-semibold focus:ring-2 focus:ring-duo-blue focus:border focus:border-duo-border"
      >
        Pular para o conteúdo principal
      </a>
      <Topbar className={isBoard ? 'hidden md:block' : ''} />
      <main
        ref={mainRef}
        id="main-content"
        tabIndex={-1}
        className={`flex flex-1 min-h-0 min-w-0 flex-col outline-none ${
          isBoard ? 'pb-20 md:pb-0' : 'pb-24 md:pb-0'
        }`}
      >
        <div
          key={isBoard ? 'board' : 'home'}
          className="view-fade flex flex-1 min-h-0 min-w-0 flex-col"
        >
          {isBoard ? <BoardPage /> : <HomePage />}
        </div>
      </main>
      <BottomNav />
      <PlacementGate />
      <OnboardingOverlay />
      <GovernanceDrawer />

      {platform.toast && (
        <div
          role="status"
          className={`fixed top-3 right-3 md:top-auto md:bottom-5 md:right-4 z-50 max-w-sm rounded-2xl border px-4 py-3 shadow-xl backdrop-blur-md transition-all ${
            platform.toast.tone === 'error'
              ? 'bg-red-950/90 border-red-500/50 text-red-100'
              : platform.toast.tone === 'success'
                ? 'bg-emerald-950/90 border-emerald-500/50 text-emerald-100'
                : 'bg-slate-900/90 border-sky-400/40 text-slate-100'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-extrabold tracking-wide">{platform.toast.title}</p>
              <p className="text-xs opacity-90 mt-0.5 leading-snug">{platform.toast.detail}</p>
            </div>
            <button
              type="button"
              onClick={platform.dismissToast}
              className="min-w-[44px] min-h-[44px] md:min-w-[32px] md:min-h-[32px] -mr-2 -mt-1 inline-flex items-center justify-center rounded-lg text-xs opacity-80 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              aria-label="Fechar notificação"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      <InstallPrompt enabled={!onboarding.visible && !placement.visible} />
    </div>
  );
}
