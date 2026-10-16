import React from 'react';

interface RvusLogoProps {
  size?: number;
  className?: string;
  glow?: boolean;
}

export const RvusLogo: React.FC<RvusLogoProps> = ({
  size = 28,
  className = '',
  glow = true
}) => {
  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      {glow && (
        <div 
          className="absolute inset-0 rounded-full blur-md bg-gradient-to-r from-amber-500/30 via-orange-600/20 to-amber-400/25 -z-10 animate-pulse pointer-events-none" 
        />
      )}
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full transition-transform duration-500 hover:rotate-180"
      >
        <defs>
          <radialGradient id="rvusAura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#EA580C" stopOpacity="0.8" />
            <stop offset="60%" stopColor="#F59E0B" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="rvusAccretion" x1="10%" y1="10%" x2="90%" y2="90%">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="25%" stopColor="#F59E0B" />
            <stop offset="70%" stopColor="#EA580C" />
            <stop offset="100%" stopColor="#7C2D12" />
          </linearGradient>
          <linearGradient id="rvusLensing" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="100%" stopColor="#EA580C" stopOpacity="0.2" />
          </linearGradient>
        </defs>

        {/* Ambient glow field */}
        <circle cx="50" cy="50" r="48" fill="url(#rvusAura)" />

        {/* Outer warped accretion disk arc */}
        <path
          d="M 12 50 C 12 28, 88 18, 88 50 C 88 78, 16 72, 16 50"
          stroke="url(#rvusAccretion)"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray="6 3"
          className="opacity-70 animate-[spin_20s_linear_infinite]"
        />

        {/* Gravitational Lensing Warp (Einstein Ring) */}
        <ellipse
          cx="50"
          cy="50"
          rx="38"
          ry="15"
          transform="rotate(-25 50 50)"
          stroke="url(#rvusLensing)"
          strokeWidth="2.8"
          className="animate-[pulse_3s_ease-in-out_infinite]"
        />

        {/* Upper photon sphere arc */}
        <path
          d="M 22 46 C 26 28, 74 28, 78 46"
          stroke="#FDE68A"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.8"
        />

        {/* Event Horizon (Pure Absolute Black Void Core) */}
        <circle cx="50" cy="50" r="22" fill="#000000" stroke="#F59E0B" strokeWidth="1.2" />

        {/* Center singularity point */}
        <circle cx="50" cy="50" r="2" fill="#FFFFFF" opacity="0.9" />
      </svg>
    </div>
  );
};
