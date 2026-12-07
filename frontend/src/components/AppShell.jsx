import { useEffect } from 'react';
import { useOnboarding } from '../contexts/OnboardingContext.jsx';
import { usePlacement } from '../contexts/PlacementContext.jsx';
import { useNavigation } from '../contexts/NavigationContext.jsx';
import { usePreferences } from '../contexts/PreferencesContext.jsx';
import BoardPage from './BoardPage.jsx';
import Footer from './Footer.jsx';
import HomePage from './HomePage.jsx';
import InstallPrompt from './InstallPrompt.jsx';
import MobileMenu from './MobileMenu.jsx';
import OnboardingOverlay from './OnboardingOverlay.jsx';
import PlacementGate from './PlacementGate.jsx';
import Sidebar from './Sidebar.jsx';
import Topbar from './Topbar.jsx';

export default function AppShell() {
  const { route, closeBoard } = useNavigation();
  const { mobileMenuOpen, closeMobileMenu } = usePreferences();
  const onboarding = useOnboarding();
  const placement = usePlacement();

  useEffect(() => {
    closeMobileMenu();
  }, [route, closeMobileMenu]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      if (onboarding.visible) return;
      if (placement.visible) return;
      if (mobileMenuOpen) {
        closeMobileMenu();
        return;
      }
      if (route === 'board') closeBoard();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onboarding.visible, placement.visible, mobileMenuOpen, route, closeMobileMenu, closeBoard]);

  return (
    <div
      className={`${
        route === 'board' ? 'h-dvh overflow-hidden' : 'min-h-screen'
      } flex bg-duo-bg dark:bg-duo-bg-dark transition-colors`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-xl focus:bg-white dark:focus:bg-duo-card-dark focus:font-bold focus:shadow-lg"
      >
        Pular para o conteúdo principal
      </a>
      <Sidebar />
      <div className="flex flex-1 min-w-0 flex-col">
        <Topbar />
        <main
          id="main-content"
          tabIndex={-1}
          className="flex flex-1 min-h-0 min-w-0 flex-col outline-none"
        >
          {route === 'board' ? <BoardPage /> : <HomePage />}
        </main>
        {route !== 'board' && <Footer />}
      </div>
      <MobileMenu />
      <PlacementGate />
      <OnboardingOverlay />
      <InstallPrompt enabled={!onboarding.visible && !placement.visible && !mobileMenuOpen} />
    </div>
  );
}
