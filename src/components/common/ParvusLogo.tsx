import React from 'react';

interface ParvusLogoProps {
  size?: number;
  className?: string;
  glow?: boolean;
}

export const ParvusLogo: React.FC<ParvusLogoProps> = ({
  size = 32,
  className = '',
  glow = false
}) => {
  const gradientId = React.useId();

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
      aria-label="Logo Parvus Intelligence"
    >
      {glow && (
        <div 
          className="absolute inset-0 rounded-2xl blur-lg bg-gradient-to-tr from-amber-500/30 via-orange-500/20 to-cyan-500/20 -z-10 animate-pulse pointer-events-none" 
        />
      )}
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full transition-transform duration-300 hover:scale-105"
      >
        <defs>
          <linearGradient id={`${gradientId}-amber`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="40%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
          <linearGradient id={`${gradientId}-cyan`} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#06B6D4" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>
          <linearGradient id={`${gradientId}-dark`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1E1B18" />
            <stop offset="100%" stopColor="#0B0C10" />
          </linearGradient>
          <radialGradient id={`${gradientId}-glow`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Fundo sutil com chanfro hexagonal mecatrônico */}
        <polygon
          points="50,6 90,28 90,72 50,94 10,72 10,28"
          fill={`url(#${gradientId}-dark)`}
          stroke={`url(#${gradientId}-amber)`}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Aura interna do núcleo */}
        <circle cx="50" cy="50" r="28" fill={`url(#${gradientId}-glow)`} />

        {/* Trilhas de circuito integradas (Hardware & IoT) */}
        <path
          d="M 50 14 L 50 26 M 82 32 L 72 38 M 82 68 L 72 62 M 50 86 L 50 74 M 18 68 L 28 62 M 18 32 L 28 38"
          stroke={`url(#${gradientId}-cyan)`}
          strokeWidth="1.8"
          strokeLinecap="round"
          opacity="0.8"
        />

        {/* Monograma "P" estilizado e mecatrônico */}
        <path
          d="M 36 28 L 54 28 C 64 28 70 34 70 43 C 70 52 64 58 54 58 L 46 58 L 46 72 L 36 72 Z"
          fill={`url(#${gradientId}-amber)`}
          fillRule="evenodd"
        />

        {/* Recorte interno do P para proporção harmônica */}
        <path
          d="M 46 38 L 53 38 C 57 38 60 40 60 43 C 60 46 57 48 53 48 L 46 48 Z"
          fill="#0B0C10"
        />

        {/* Ponto neural cuántico de iluminação no topo */}
        <circle cx="54" cy="43" r="2.5" fill="#FFFFFF" />
        <circle cx="50" cy="94" r="2" fill="#38BDF8" />
        <circle cx="50" cy="6" r="2" fill="#FDE68A" />
      </svg>
    </div>
  );
};
