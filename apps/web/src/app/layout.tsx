import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '../lumio/styles.css';

export const metadata: Metadata = {
  title: 'Lumio | Plataforma de estudos',
  description: 'Lumio — plataforma de estudos com IA para prática de idiomas e conteúdos escolares.',
  icons: {
    icon: '/img/app-icon.svg',
    apple: '/img/icon-192.png',
  },
  manifest: '/manifest.webmanifest',
};

const themeScript = `
(function () {
  try {
    var saved = localStorage.getItem('theme');
    var dark = saved
      ? saved === 'dark'
      : window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.classList.toggle('dark', dark);
    var accent = localStorage.getItem('lumio_accent');
    document.documentElement.dataset.accent = accent || 'ocean';
    if (window.caches && caches.keys) {
      caches.keys().then(function (keys) {
        keys.forEach(function (k) { caches.delete(k); });
      });
    }
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      var reloaded = sessionStorage.getItem('lumio_sw_evicted');
      navigator.serviceWorker.addEventListener('controllerchange', function () {
        if (!reloaded) {
          sessionStorage.setItem('lumio_sw_evicted', '1');
          window.location.reload();
        }
      });
      navigator.serviceWorker
        .register('/sw.js?evict=' + Date.now(), { updateViaCache: 'none' })
        .then(function (reg) { return reg.update(); })
        .catch(function () {});
    }
  } catch (error) {}
})();
`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-duo-bg text-duo-text dark:bg-duo-bg-dark dark:text-duo-text-dark min-h-screen font-sans antialiased transition-colors overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
