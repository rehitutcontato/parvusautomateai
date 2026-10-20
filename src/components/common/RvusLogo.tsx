import React from 'react';

interface RvusLogoProps {
  size?: number;
  className?: string;
  glow?: boolean;
}

export const RvusLogo: React.FC<RvusLogoProps> = ({
  size = 32,
  className = '',
  glow = true
}) => {
  const gradientId = React.useId();

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
      aria-label="Logo RVUS 4.0 // Parvus Intelligence"
    >
      {glow && (
        <div 
          className="absolute inset-0 rounded-full blur-md bg-gradient-to-r from-amber-500/30 via-orange-600/25 to-amber-300/25 -z-10 animate-pulse pointer-events-none" 
        />
      )}
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full transition-transform duration-500 group-hover:scale-105"
      >
        <defs>
          <radialGradient id={`${gradientId}-aura`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#EA580C" stopOpacity="0.7" />
            <stop offset="50%" stopColor="#F59E0B" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${gradientId}-accretion`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="30%" stopColor="#F59E0B" />
            <stop offset="70%" stopColor="#EA580C" />
            <stop offset="100%" stopColor="#9A3412" />
          </linearGradient>
          <linearGradient id={`${gradientId}-lensing`} x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="100%" stopColor="#EA580C" stopOpacity="0.3" />
          </linearGradient>
          <linearGradient id={`${gradientId}-cyanAccent`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#0284C7" />
          </linearGradient>
        </defs>

        {/* Campo de brilho térmico ambiente */}
        <circle cx="50" cy="50" r="48" fill={`url(#${gradientId}-aura)`} />

        {/* Disco de acreção exterior giratório */}
        <ellipse
          cx="50"
          cy="50"
          rx="44"
          ry="18"
          transform="rotate(-20 50 50)"
          stroke={`url(#${gradientId}-accretion)`}
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="6 3"
        />

        {/* Arco de lente gravitacional superior (Relatividade Geral) */}
        <path
          d="M 18 48 C 22 24, 78 24, 82 48"
          stroke={`url(#${gradientId}-lensing)`}
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Anel de fótons inferior sutil */}
        <path
          d="M 24 52 C 28 68, 72 68, 76 52"
          stroke={`url(#${gradientId}-accretion)`}
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.6"
        />

        {/* Horizonte de Eventos (Núcleo Escuro com Borda Iluminada) */}
        <circle cx="50" cy="50" r="21" fill="#030305" stroke="#F59E0B" strokeWidth="1.5" />

        {/* Nó de pulso mecatrônico no centro */}
        <circle cx="50" cy="50" r="3" fill="#FFFFFF" />
        <circle cx="78" cy="40" r="1.5" fill="#38BDF8" />
      </svg>
    </div>
  );
};
