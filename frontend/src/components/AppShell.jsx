import { useEffect } from 'react';
import { useOnboarding } from '../contexts/OnboardingContext.jsx';
import { usePlacement } from '../contexts/PlacementContext.jsx';
import { useNavigation } from '../contexts/NavigationContext.jsx';
import BoardPage from './BoardPage.jsx';
import BottomNav from './BottomNav.jsx';
import HomePage from './HomePage.jsx';
import InstallPrompt from './InstallPrompt.jsx';
import OnboardingOverlay from './OnboardingOverlay.jsx';
import PlacementGate from './PlacementGate.jsx';
import Topbar from './Topbar.jsx';

export default function AppShell() {
  const { route, closeBoard } = useNavigation();
  const onboarding = useOnboarding();
  const placement = usePlacement();

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      if (onboarding.visible) return;
      if (placement.visible) return;
      if (route === 'board') closeBoard();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onboarding.visible, placement.visible, route, closeBoard]);

  const isBoard = route === 'board';

  return (
    <div
      className={`${
        isBoard ? 'h-dvh overflow-hidden' : 'min-h-dvh'
      } flex flex-col bg-duo-bg dark:bg-duo-bg-dark text-duo-text dark:text-duo-text-dark transition-colors`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-white dark:focus:bg-duo-surface-dark focus:text-duo-text dark:focus:text-white focus:font-semibold focus:ring-2 focus:ring-duo-blue focus:border focus:border-duo-border"
      >
        Pular para o conteúdo principal
      </a>
      <Topbar />
      <main
        id="main-content"
        tabIndex={-1}
        className={`flex flex-1 min-h-0 min-w-0 flex-col outline-none ${isBoard ? 'pb-20 md:pb-0' : 'pb-24 md:pb-0'}`}
      >
        <div key={isBoard ? 'board' : 'home'} className="view-fade flex flex-1 min-h-0 min-w-0 flex-col">
          {isBoard ? <BoardPage /> : <HomePage />}
        </div>
      </main>
      <BottomNav />
      <PlacementGate />
      <OnboardingOverlay />
      <InstallPrompt enabled={!onboarding.visible && !placement.visible} />
    </div>
  );
}
