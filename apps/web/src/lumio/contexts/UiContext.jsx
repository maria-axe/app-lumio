import { useMemo } from 'react';
import { useLevels } from './LevelsContext.jsx';
import { useNavigation } from './NavigationContext.jsx';
import { usePreferences } from './PreferencesContext.jsx';

export function useUi() {
  const preferences = usePreferences();
  const navigation = useNavigation();
  const levels = useLevels();

  return useMemo(
    () => ({
      ...preferences,
      ...navigation,
      ...levels,

      get continueBoard() {
        return (
          navigation.boards.find((board) => board.id === navigation.lastBoardId) ||
          navigation.boards[0]
        );
      },
    }),
    [preferences, navigation, levels]
  );
}
