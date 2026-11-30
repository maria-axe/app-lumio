import { useEffect, useMemo } from 'react';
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
  const preferences = usePreferences();
  const navigation = useNavigation();
  const ui = useMemo(() => ({ ...preferences, ...navigation }), [preferences, navigation]);
  const onboarding = useOnboarding();
  const placement = usePlacement();

  useEffect(() => {
    ui.closeMobileMenu();
  }, [ui.route, ui.closeMobileMenu]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      if (onboarding.visible) return;
      if (placement.visible) return;
      if (ui.mobileMenuOpen) {
        ui.closeMobileMenu();
        return;
      }
      if (ui.route === 'board') ui.closeBoard();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onboarding.visible, placement.visible, ui.mobileMenuOpen, ui.route, ui.closeMobileMenu, ui.closeBoard]);

  return (
    <div
      className={`${
        ui.route === 'board' ? 'h-dvh overflow-hidden' : 'min-h-screen'
      } flex bg-duo-bg dark:bg-duo-bg-dark transition-colors`}
    >
      <Sidebar />
      <div className="flex flex-1 min-w-0 flex-col">
        <Topbar />
        <main className="flex flex-1 min-h-0 min-w-0 flex-col">
          {ui.route === 'board' ? <BoardPage /> : <HomePage />}
        </main>
        {ui.route !== 'board' && <Footer />}
      </div>
      <MobileMenu />
      <PlacementGate />
      <OnboardingOverlay />
      <InstallPrompt enabled={!onboarding.visible && !placement.visible && !ui.mobileMenuOpen} />
    </div>
  );
}
