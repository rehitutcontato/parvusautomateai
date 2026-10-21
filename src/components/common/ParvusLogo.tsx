import React from 'react';

interface ParvusLogoProps {
  size?: number;
  className?: string;
  glow?: boolean;
  variant?: 'badge' | 'glyph';
}

export const ParvusLogo: React.FC<ParvusLogoProps> = ({
  size = 32,
  className = '',
  glow = false,
  variant = 'badge'
}) => {
  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
      aria-label="Logo Parvus Intelligence"
    >
      {glow && (
        <div 
          className="absolute inset-0 rounded-2xl blur-md bg-amber-400/25 -z-10 animate-pulse pointer-events-none" 
        />
      )}
      <svg
        viewBox="0 0 512 512"
        className="w-full h-full transition-transform duration-300 hover:scale-105"
        xmlns="http://www.w3.org/2000/svg"
      >
        {variant === 'badge' ? (
          <>
            {/* Fundo Branco Puro para contraste absoluto */}
            <rect width="512" height="512" rx="96" fill="#FFFFFF" />
            
            {/* Símbolo Parvus: Singularidade Gravitacional Minimalista (Preto Puro #000000) */}
            <g fill="#000000">
              {/* Lâmina Orbital Superior Direita */}
              <path d="M 158 118 A 162 162 0 1 1 322 372 A 144 144 0 0 0 158 118 Z" />
              
              {/* Lâmina Orbital Inferior Esquerda */}
              <path d="M 354 394 A 162 162 0 1 1 190 140 A 144 144 0 0 0 354 394 Z" />
              
              {/* Núcleo Parvus Central */}
              <polygon points="256,210 302,256 256,302 210,256" />
            </g>
          </>
        ) : (
          <g fill="currentColor">
            <path d="M 158 118 A 162 162 0 1 1 322 372 A 144 144 0 0 0 158 118 Z" />
            <path d="M 354 394 A 162 162 0 1 1 190 140 A 144 144 0 0 0 354 394 Z" />
            <polygon points="256,210 302,256 256,302 210,256" />
          </g>
        )}
      </svg>
    </div>
  );
};
