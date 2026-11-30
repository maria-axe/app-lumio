import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { storage } from '../lib/storage.js';
import {
  DEFAULT_MATERIA,
  DEFAULT_SUBJECT,
  MATERIAS,
  SUBJECTS,
  boardIdFromLocation,
  boardPath,
  boardSnapshot,
  materiaOptions,
  normalizeBoards,
  subjectOptions,
} from '../lib/constants.js';

const NavigationContext = createContext(null);
const SUBJECT_OPTIONS = subjectOptions();
const MATERIA_OPTIONS = materiaOptions();

export function NavigationProvider({ children }) {
  const [boards, setBoards] = useState(() => {
    const normalized = normalizeBoards(storage.loadBoards?.(), storage.loadLanguages?.());
    storage.saveBoards?.(normalized);
    return normalized;
  });
  const [lastBoardId, setLastBoardId] = useState(() => storage.loadLastBoard?.() ?? null);

  const [initialBoard] = useState(() => {
    const id = boardIdFromLocation(window.location.pathname);
    if (id && !boards.some((board) => board.id === id)) {
      window.history.replaceState({}, '', '/');
      return null;
    }
    return boards.find((board) => board.id === id) ?? null;
  });

  const [activeBoard, setActiveBoard] = useState(() =>
    initialBoard ? boardSnapshot(initialBoard) : null
  );
  const [route, setRoute] = useState(initialBoard ? 'board' : 'home');

  const subject = useCallback(
    (id) => (Object.hasOwn(SUBJECTS, id) ? SUBJECTS[id] : SUBJECTS[DEFAULT_SUBJECT]),
    []
  );

  const materia = useCallback(
    (id) => (Object.hasOwn(MATERIAS, id) ? MATERIAS[id] : MATERIAS[DEFAULT_MATERIA]),
    []
  );

  const setBoardSubject = useCallback(
    (boardOrId, subjectId) => {
      const id = typeof boardOrId === 'string' ? boardOrId : boardOrId?.id;
      const board = boards.find((item) => item.id === id);
      if (!board) return;

      const registry = board.kind === 'materias' ? MATERIAS : SUBJECTS;
      if (!Object.hasOwn(registry, subjectId)) return;

      const updated = boards.map((item) =>
        item.id === id ? { ...item, subject: subjectId } : item
      );
      setBoards(updated);
      storage.saveBoards?.(updated);
      setActiveBoard((current) =>
        current?.id === id ? { ...current, subject: subjectId } : current
      );
    },
    [boards]
  );

  const syncFromLocation = useCallback(() => {
    const id = boardIdFromLocation(window.location.pathname);
    const board = id ? boards.find((item) => item.id === id) : null;
    if (id && !board) window.history.replaceState({}, '', '/');

    setRoute(board ? 'board' : 'home');
    setActiveBoard(board ? boardSnapshot(board) : null);
    window.scrollTo(0, 0);
  }, [boards]);

  const openBoard = useCallback(
    (boardOrId) => {
      const id = typeof boardOrId === 'string' ? boardOrId : boardOrId?.id;
      const board = boards.find((item) => item.id === id);
      if (!board) return;

      if (boardIdFromLocation(window.location.pathname) !== board.id) {
        window.history.pushState({}, '', boardPath(board.id));
      }
      setLastBoardId(board.id);
      storage.saveLastBoard?.(board.id);
      syncFromLocation();
    },
    [boards, syncFromLocation]
  );

  const goHome = useCallback(() => {
    if (window.location.pathname !== '/') window.history.replaceState({}, '', '/');
    syncFromLocation();
  }, [syncFromLocation]);

  const closeBoard = goHome;

  useEffect(() => {
    const onPopState = () => syncFromLocation();
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [syncFromLocation]);

  const value = useMemo(
    () => ({
      subjects: SUBJECT_OPTIONS,
      materias: MATERIA_OPTIONS,
      boards,
      activeBoard,
      route,
      lastBoardId,

      get continueBoard() {
        return boards.find((board) => board.id === lastBoardId) || boards[0];
      },

      subject,
      materia,
      setBoardSubject,
      syncFromLocation,
      openBoard,
      goHome,
      closeBoard,
    }),
    [
      boards,
      activeBoard,
      route,
      lastBoardId,
      subject,
      materia,
      setBoardSubject,
      syncFromLocation,
      openBoard,
      goHome,
      closeBoard,
    ]
  );

  return <NavigationContext.Provider value={value}>{children}</NavigationContext.Provider>;
}

export function useNavigation() {
  const context = useContext(NavigationContext);
  if (!context) throw new Error('useNavigation must be used inside NavigationProvider');
  return context;
}
