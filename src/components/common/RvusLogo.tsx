import React from 'react';
import { ParvusLogo } from './ParvusLogo';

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
  return <ParvusLogo size={size} className={className} glow={glow} />;
};
