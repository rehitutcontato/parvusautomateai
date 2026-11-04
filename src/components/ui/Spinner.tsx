import React from 'react';

export const Spinner: React.FC<{ size?: number; className?: string }> = ({ size = 16, className = '' }) => {
  return (
    <svg
      viewBox="0 0 512 512"
      style={{ width: size, height: size }}
      className={`shrink-0 animate-spin [animation-duration:1.1s] text-current ${className}`}
      xmlns="http://www.w3.org/2000/svg"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M 158 118 A 162 162 0 1 1 322 372 A 144 144 0 0 0 158 118 Z" />
      <path d="M 354 394 A 162 162 0 1 1 190 140 A 144 144 0 0 0 354 394 Z" opacity={0.65} />
    </svg>
  );
};
