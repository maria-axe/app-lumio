import { avatarFilterFor } from '../lib/avatar.js';

const RING_BY_BODY = {
  blue: 'ring-sky-300/55 shadow-[0_0_24px_rgba(56,189,248,0.28)]',
  green: 'ring-emerald-300/55 shadow-[0_0_24px_rgba(52,211,153,0.28)]',
  purple: 'ring-purple-300/55 shadow-[0_0_24px_rgba(192,132,252,0.28)]',
  pink: 'ring-pink-300/55 shadow-[0_0_24px_rgba(244,114,182,0.28)]',
  orange: 'ring-amber-300/60 shadow-[0_0_24px_rgba(251,191,36,0.32)]',
};

const IMAGE_BY_OUTFIT = {
  none: '/img/mascot-3d.jpg',
  shirt: '/img/mascot-3d-shirt.jpg',
  hoodie: '/img/mascot-3d-hoodie.jpg',
  blazer: '/img/mascot-3d-blazer.jpg',
};

const HEAD_POS = { lx: 35.8, ly: 45.2, rx: 52.6, ry: 44.2, cx: 45.5, capY: 29, earL: 25.5, earR: 63.5 };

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
  const src = IMAGE_BY_OUTFIT[outfit] || IMAGE_BY_OUTFIT.none;
  const pos = HEAD_POS;

  return (
    <div className={`relative overflow-hidden select-none ring-2 bg-[#0B2545] ${ringTone} ${className}`}>
      {/* Fundo original preservado sem alteração de cor */}
      <img
        src={src}
        alt={alt}
        className={`w-full h-full object-cover transition-all duration-300 ${imgClassName}`}
      />
      {/* Camada de cor aplicada apenas sobre o Lumi no centro, preservando o fundo azul-marinho */}
      {body !== 'blue' && (
        <img
          src={src}
          alt=""
          aria-hidden="true"
          style={{
            filter: avatarFilterFor(avatar),
            WebkitMaskImage:
              'radial-gradient(ellipse 34% 40% at 48% 55%, #000 58%, transparent 94%)',
            maskImage:
              'radial-gradient(ellipse 34% 40% at 48% 55%, #000 58%, transparent 94%)',
          }}
          className={`pointer-events-none absolute inset-0 w-full h-full object-cover transition-all duration-300 ${imgClassName}`}
        />
      )}

      {accessory !== 'none' && (
        <svg
          viewBox="0 0 100 100"
          className="pointer-events-none absolute inset-0 w-full h-full"
          aria-hidden="true"
        >
          {accessory === 'glasses' && (
            <g>
              <circle cx={pos.lx} cy={pos.ly} r="7.4" fill="rgba(15,23,42,0.62)" />
              <circle cx={pos.rx} cy={pos.ry} r="7.4" fill="rgba(15,23,42,0.62)" />
              <path
                d={`M${pos.lx - 3.5} ${pos.ly - 3.5} L${pos.lx + 2.5} ${pos.ly + 2.5}`}
                stroke="rgba(255,255,255,0.45)"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <path
                d={`M${pos.rx - 3.5} ${pos.ry - 3.5} L${pos.rx + 2.5} ${pos.ry + 2.5}`}
                stroke="rgba(255,255,255,0.45)"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </g>
          )}

          {accessory === 'headphones' && (
            <g style={{ filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.45))' }}>
              <path
                d={`M${pos.earL + 1} ${pos.ly - 1} C${pos.earL + 1} 28 ${pos.cx - 12} 24.5 ${pos.cx} 24.5 C${pos.cx + 12} 24.5 ${pos.earR - 1} 28 ${pos.earR - 1} ${pos.ry - 1}`}
                fill="none"
                stroke="#9333EA"
                strokeWidth="3.6"
                strokeLinecap="round"
              />
              <path
                d={`M${pos.earL + 1} ${pos.ly - 1} C${pos.earL + 1} 28 ${pos.cx - 12} 24.5 ${pos.cx} 24.5 C${pos.cx + 12} 24.5 ${pos.earR - 1} 28 ${pos.earR - 1} ${pos.ry - 1}`}
                fill="none"
                stroke="#D8B4FE"
                strokeWidth="1.2"
                strokeLinecap="round"
                opacity="0.7"
              />
              <rect x={pos.earL - 3} y={pos.ly - 7} width="6.5" height="14" rx="3.2" fill="#9333EA" stroke="#581C87" strokeWidth="1" />
              <rect x={pos.earR - 3.5} y={pos.ry - 7} width="6.5" height="14" rx="3.2" fill="#9333EA" stroke="#581C87" strokeWidth="1" />
              <rect x={pos.earL - 1.2} y={pos.ly - 4.5} width="2.8" height="9" rx="1.4" fill="#F3E8FF" />
              <rect x={pos.earR - 1.8} y={pos.ry - 4.5} width="2.8" height="9" rx="1.4" fill="#F3E8FF" />
            </g>
          )}

          {accessory === 'cap' && (
            <g>
              <path
                d={`M${pos.cx - 18} ${pos.capY} C${pos.cx - 16} ${pos.capY - 12} ${pos.cx + 15} ${pos.capY - 12} ${pos.cx + 18} ${pos.capY} Z`}
                fill="#EF4444"
                stroke="#991B1B"
                strokeWidth="1.3"
              />
              <path
                d={`M${pos.cx - 21} ${pos.capY} Q${pos.cx} ${pos.capY - 4} ${pos.cx + 23} ${pos.capY + 1} Q${pos.cx + 6} ${pos.capY + 4} ${pos.cx - 21} ${pos.capY + 2} Z`}
                fill="#F87171"
                stroke="#991B1B"
                strokeWidth="1.2"
              />
              <circle cx={pos.cx} cy={pos.capY - 9.5} r="1.7" fill="#FCA5A5" stroke="#991B1B" strokeWidth="1" />
            </g>
          )}
        </svg>
      )}
    </div>
  );
}
