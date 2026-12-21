import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { storage } from '../lib/storage.js';

const ACCENT_STORAGE_KEY = 'lumio_accent';

export const ACCENT_THEMES = [
  { id: 'red', label: 'Vermelho', swatch: '#DC2626' },
  { id: 'orange', label: 'Laranja', swatch: '#EA580C' },
  { id: 'amber', label: 'Amarelo', swatch: '#D97706' },
  { id: 'emerald', label: 'Verde', swatch: '#10B981' },
  { id: 'ocean', label: 'Azul', swatch: '#0EA5E9' },
  { id: 'indigo', label: 'Anil', swatch: '#4F46E5' },
  { id: 'violet', label: 'Violeta', swatch: '#8B5CF6' },
  { id: 'rose', label: 'Rosa', swatch: '#F43F5E' },
  { id: 'mono', label: 'Preto', swatch: '#18181B' },
];

const ACCENT_IDS = new Set(ACCENT_THEMES.map((item) => item.id));

function loadSavedAccent() {
  try {
    const saved = window.localStorage.getItem(ACCENT_STORAGE_KEY);
    return saved && ACCENT_IDS.has(saved) ? saved : 'ocean';
  } catch {
    return 'ocean';
  }
}

const PreferencesContext = createContext(null);

export function PreferencesProvider({ children }) {
  const [theme, setTheme] = useState(
    () =>
      storage.loadTheme() ||
      (document.documentElement.classList.contains('dark') ? 'dark' : 'light')
  );
  const [accent, setAccentState] = useState(() => loadSavedAccent());
  const [sound, setSound] = useState(() => storage.loadSound());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(() => storage.loadSidebarOpen());

  const toggleTheme = useCallback(() => {
    setTheme((current) => {
      const next = current === 'dark' ? 'light' : 'dark';
      storage.saveTheme(next);
      return next;
    });
  }, []);

  const setAccent = useCallback((nextAccent) => {
    if (!ACCENT_IDS.has(nextAccent)) return;
    setAccentState(nextAccent);
    try {
      window.localStorage.setItem(ACCENT_STORAGE_KEY, nextAccent);
    } catch {
      // ignore storage quota/private mode errors
    }
  }, []);

  const toggleSound = useCallback(() => {
    setSound((current) => {
      const next = !current;
      storage.saveSound(next);
      return next;
    });
  }, []);

  const closeMobileMenu = useCallback(() => setMobileMenuOpen(false), []);
  const openMobileMenu = useCallback(() => setMobileMenuOpen(true), []);
  const toggleMobileMenu = useCallback(() => setMobileMenuOpen((open) => !open), []);
  const openSidebar = useCallback(() => setSidebarOpen(true), []);
  const closeSidebar = useCallback(() => setSidebarOpen(false), []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.accent = accent;
    const active = ACCENT_THEMES.find((item) => item.id === accent);
    const metaColor = theme === 'dark' ? '#0B1120' : active?.swatch || '#0EA5E9';
    let meta = document.querySelector('meta[name="theme-color"]:not([media])');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'theme-color');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', metaColor);
  }, [accent, theme]);

  useEffect(() => {
    storage.saveSidebarOpen(sidebarOpen);
  }, [sidebarOpen]);

  const value = useMemo(
    () => ({
      theme,
      accent,
      sound,
      mobileMenuOpen,
      sidebarOpen,
      toggleTheme,
      setAccent,
      toggleSound,
      closeMobileMenu,
      openMobileMenu,
      toggleMobileMenu,
      openSidebar,
      closeSidebar,
    }),
    [
      theme,
      accent,
      sound,
      mobileMenuOpen,
      sidebarOpen,
      toggleTheme,
      setAccent,
      toggleSound,
      closeMobileMenu,
      openMobileMenu,
      toggleMobileMenu,
      openSidebar,
      closeSidebar,
    ]
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences() {
  const context = useContext(PreferencesContext);
  if (!context) throw new Error('usePreferences must be used inside PreferencesProvider');
  return context;
}
