import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { storage } from '../lib/storage.js';
import {
  DEFAULT_LEVEL,
  LEVELS,
  LEVEL_ORDER,
  SUBJECTS,
  maxLevelForAge,
} from '../lib/constants.js';
import { useOnboarding } from './OnboardingContext.jsx';

const LevelsContext = createContext(null);

function savedAge(profile) {
  if (profile?.age === null || profile?.age === undefined || profile?.age === '') return null;
  const age = Number(profile.age);
  return Number.isInteger(age) ? age : null;
}

export function LevelsProvider({ children }) {
  const { profile } = useOnboarding();
  const [levels, setLevels] = useState(() => storage.loadLevels() || {});

  const maxLevel = useMemo(() => maxLevelForAge(savedAge(profile)), [profile]);

  const levelAllowed = useCallback(
    (level) => {
      const index = LEVEL_ORDER.indexOf(level);
      return index >= 0 && index <= LEVEL_ORDER.indexOf(maxLevel);
    },
    [maxLevel]
  );

  const levelOptions = useMemo(
    () => LEVELS.map((level) => ({ ...level, allowed: levelAllowed(level.id) })),
    [levelAllowed]
  );

  const level = useCallback(
    (subject) => {
      const current = Object.hasOwn(levels, subject) ? levels[subject] : DEFAULT_LEVEL;
      return levelAllowed(current) ? current : maxLevel;
    },
    [levels, levelAllowed, maxLevel]
  );

  const setLevel = useCallback(
    (subjectId, nextLevel) => {
      if (!Object.hasOwn(SUBJECTS, subjectId) || !levelAllowed(nextLevel)) return;
      setLevels((current) => {
        const updated = { ...current, [subjectId]: nextLevel };
        storage.saveLevels(updated);
        return updated;
      });
    },
    [levelAllowed]
  );

  const value = useMemo(
    () => ({ levels, maxLevel, levelOptions, level, levelAllowed, setLevel }),
    [levels, maxLevel, levelOptions, level, levelAllowed, setLevel]
  );

  return <LevelsContext.Provider value={value}>{children}</LevelsContext.Provider>;
}

export function useLevels() {
  const context = useContext(LevelsContext);
  if (!context) throw new Error('useLevels must be used inside LevelsProvider');
  return context;
}
