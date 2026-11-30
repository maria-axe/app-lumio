import { LevelsProvider } from './LevelsContext.jsx';
import { NavigationProvider } from './NavigationContext.jsx';
import { OnboardingProvider } from './OnboardingContext.jsx';
import { PlacementProvider } from './PlacementContext.jsx';
import { PreferencesProvider } from './PreferencesContext.jsx';
import { ProgressProvider } from './ProgressContext.jsx';

export default function AppProviders({ children }) {
  return (
    <OnboardingProvider>
      <PreferencesProvider>
        <LevelsProvider>
          <NavigationProvider>
            <PlacementProvider>
              <ProgressProvider>{children}</ProgressProvider>
            </PlacementProvider>
          </NavigationProvider>
        </LevelsProvider>
      </PreferencesProvider>
    </OnboardingProvider>
  );
}
