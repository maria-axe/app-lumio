import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { storage } from '../lib/storage.js';

const PreferencesContext = createContext(null);

export function PreferencesProvider({ children }) {
  const [theme, setTheme] = useState(
    () =>
      storage.loadTheme() ||
      (document.documentElement.classList.contains('dark') ? 'dark' : 'light')
  );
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
    storage.saveSidebarOpen(sidebarOpen);
  }, [sidebarOpen]);

  const value = useMemo(
    () => ({
      theme,
      sound,
      mobileMenuOpen,
      sidebarOpen,
      toggleTheme,
      toggleSound,
      closeMobileMenu,
      openMobileMenu,
      toggleMobileMenu,
      openSidebar,
      closeSidebar,
    }),
    [
      theme,
      sound,
      mobileMenuOpen,
      sidebarOpen,
      toggleTheme,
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
