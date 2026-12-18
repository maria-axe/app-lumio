import { avatarFilterFor } from '../lib/avatar.js';

const RING_BY_BODY = {
  blue: 'ring-sky-300/55 shadow-[0_0_24px_rgba(56,189,248,0.28)]',
  green: 'ring-emerald-300/55 shadow-[0_0_24px_rgba(52,211,153,0.28)]',
  purple: 'ring-purple-300/55 shadow-[0_0_24px_rgba(192,132,252,0.28)]',
  pink: 'ring-pink-300/55 shadow-[0_0_24px_rgba(244,114,182,0.28)]',
  orange: 'ring-amber-300/60 shadow-[0_0_24px_rgba(251,191,36,0.32)]',
};

export default function LumiAvatar({
  avatar,
  alt = 'Lumi, mascote do Lumio',
  className = 'w-28 h-28 rounded-2xl',
  imgClassName = '',
}) {
  const body = avatar?.body || 'blue';
  const outfit = avatar?.outfit || 'none';
  const accessory = avatar?.accessory || 'none';
  const ringTone = RING_BY_BODY[body] || RING_BY_BODY.blue;

  return (
    <div className={`relative overflow-hidden select-none ring-2 ${ringTone} ${className}`}>
      <img
        src="/img/mascot-3d.jpg"
        alt={alt}
        style={{ filter: avatarFilterFor(avatar) }}
        className={`w-full h-full object-cover transition-all duration-300 ${imgClassName}`}
      />

      {/* Camada vetorial sincronizada (viewBox 0..100 mapeado para mascot-3d.jpg) */}
      <svg
        viewBox="0 0 100 100"
        className="pointer-events-none absolute inset-0 w-full h-full"
        aria-hidden="true"
      >
        <defs>
          {/* Recorte para a roupa ficar SEMPRE atrás do livro verde aberto */}
          <clipPath id="lumi-above-book">
            <path d="M0 0 H100 V64 L57 64 L49 58 L38 61 L25 58 L0 64 Z" />
          </clipPath>
        </defs>

        {/* Roupas posicionadas apenas na gola/ombros, atrás do livro */}
        <g clipPath="url(#lumi-above-book)">
          {outfit === 'shirt' && (
            <g>
              <path
                d="M31 54 Q46 60 61 54 L65 62 Q46 67 27 62 Z"
                fill="#F59E0B"
                stroke="#B45309"
                strokeWidth="1.2"
                opacity="0.95"
              />
              <path d="M39 55 L46 60 L53 55" fill="#FEF3C7" stroke="#D97706" strokeWidth="1" />
            </g>
          )}

          {outfit === 'hoodie' && (
            <g>
              <path
                d="M27 52 C34 59 58 59 64 52 L67 62 C58 66 34 66 25 62 Z"
                fill="#8B5CF6"
                stroke="#5B21B6"
                strokeWidth="1.2"
                opacity="0.96"
              />
              <path d="M40 56 V63 M51 56 V63" stroke="#EDE9FE" strokeWidth="1.4" strokeLinecap="round" />
            </g>
          )}

          {outfit === 'blazer' && (
            <g>
              <path
                d="M27 53 L46 61 L63 53 L66 64 L46 66 L25 64 Z"
                fill="#1E293B"
                stroke="#0F172A"
                strokeWidth="1.2"
                opacity="0.96"
              />
              <path d="M37 54 L46 60 L55 54" fill="#F8FAFC" />
              <path d="M44.5 56 L46 62 L47.5 56 Z" fill="#F59E0B" />
            </g>
          )}
        </g>

        {/* Acessórios */}
        {accessory === 'glasses' && (
          <g>
            {/* Lentes escuras alinhadas exatamente dentro dos óculos existentes */}
            <circle cx="35.8" cy="45.8" r="7.5" fill="rgba(15,23,42,0.62)" />
            <circle cx="52.6" cy="45.5" r="7.8" fill="rgba(15,23,42,0.62)" />
            <path d="M32 42 L38 48" stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M49 41.5 L55 47.5" stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        )}

        {accessory === 'headphones' && (
          <g>
            <path
              d="M26 45 C26 24 37 19 47 19 C57 19 68 24 68 45"
              fill="none"
              stroke="#A855F7"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <rect x="22" y="39" width="6" height="12" rx="3" fill="#A855F7" stroke="#6B21A8" strokeWidth="1" />
            <rect x="65" y="39" width="6" height="12" rx="3" fill="#A855F7" stroke="#6B21A8" strokeWidth="1" />
            <rect x="23.5" y="41" width="2.8" height="8" rx="1.4" fill="#F3E8FF" />
            <rect x="66.5" y="41" width="2.8" height="8" rx="1.4" fill="#F3E8FF" />
          </g>
        )}

        {accessory === 'cap' && (
          <g>
            <path
              d="M28 32 C30 20 62 20 65 32 Z"
              fill="#EF4444"
              stroke="#991B1B"
              strokeWidth="1.3"
            />
            <path
              d="M25 32 Q46 28 70 33 Q52 36 25 34 Z"
              fill="#F87171"
              stroke="#991B1B"
              strokeWidth="1.2"
            />
            <circle cx="46.5" cy="22.5" r="1.7" fill="#FCA5A5" stroke="#991B1B" strokeWidth="1" />
          </g>
        )}
      </svg>
    </div>
  );
}
