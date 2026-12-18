import { LevelsProvider } from './LevelsContext.jsx';
import { NavigationProvider } from './NavigationContext.jsx';
import { OnboardingProvider } from './OnboardingContext.jsx';
import { PlacementProvider } from './PlacementContext.jsx';
import { PlatformProvider } from './PlatformContext.jsx';
import { PreferencesProvider } from './PreferencesContext.jsx';
import { ProgressProvider } from './ProgressContext.jsx';

export default function AppProviders({ children }) {
  return (
    <OnboardingProvider>
      <PreferencesProvider>
        <LevelsProvider>
          <NavigationProvider>
            <PlacementProvider>
              <ProgressProvider>
                <PlatformProvider>{children}</PlatformProvider>
              </ProgressProvider>
            </PlacementProvider>
          </NavigationProvider>
        </LevelsProvider>
      </PreferencesProvider>
    </OnboardingProvider>
  );
}
