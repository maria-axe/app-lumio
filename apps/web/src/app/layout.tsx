import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '../lumio/styles.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F8FBFF' },
    { media: '(prefers-color-scheme: dark)', color: '#0B1120' },
  ],
};

export const metadata: Metadata = {
  title: 'Lumio | Plataforma de estudos',
  description: 'Lumio — plataforma de estudos com IA para prática de idiomas e conteúdos escolares.',
  applicationName: 'Lumio',
  icons: {
    icon: '/img/app-icon.svg?v=2',
    apple: '/img/icon-192.png?v=2',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Lumio',
  },
  manifest: '/manifest.webmanifest',
};

const isProd = process.env.NODE_ENV === 'production';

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
    if ('serviceWorker' in navigator) {
      if (${isProd ? 'true' : 'false'}) {
        window.addEventListener('load', function () {
          navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(function () {});
        });
      } else {
        navigator.serviceWorker.getRegistrations().then(function (regs) {
          regs.forEach(function (reg) { reg.unregister(); });
        });
      }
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
