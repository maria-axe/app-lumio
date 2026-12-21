import { useMemo } from 'react';
import { avatarSvg } from '../lib/avatar.js';

export default function LumiAvatar({
  avatar,
  alt = 'Lumi, mascote do Lumio',
  className = 'w-28 h-28 rounded-2xl',
  imgClassName = '',
  framed = true,
}) {
  const src = useMemo(() => {
    const svg = avatarSvg({ avatar });
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }, [avatar]);

  if (!framed) {
    return (
      <div className={`relative select-none flex items-center justify-center ${className}`}>
        <img
          src={src}
          alt={alt}
          className={`w-full h-full object-contain transition-transform duration-200 ${imgClassName}`}
        />
      </div>
    );
  }

  return (
    <div
      style={{ backgroundColor: 'rgb(var(--lumio-accent-bright-rgb) / 0.14)' }}
      className={`relative overflow-hidden select-none border border-duo-blue/25 dark:border-duo-blue-dark/30 flex items-center justify-center p-1 transition-colors duration-300 ${className}`}
    >
      <img
        src={src}
        alt={alt}
        className={`w-full h-full object-contain transition-transform duration-200 ${imgClassName}`}
      />
    </div>
  );
}
