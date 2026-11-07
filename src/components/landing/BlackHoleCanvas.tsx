import React from 'react';
import { ShaderMetal } from '../ui/shader-metal';

export interface BlackHoleCanvasProps {
  className?: string;
  metal?: 'chrome' | 'graphite' | 'gold' | 'copper';
  ribbons?: number;
  speed?: number;
  iridescence?: number;
}

/**
 * BlackHoleCanvas (WebGL 3D Liquid Metal Accretion & Singularity)
 * Fuses the 21st.dev liquid metallic ribbons engine (ShaderMetal) with
 * relativistic gravitational lensing, event horizon void, photon ring,
 * and studio specular reflections.
 *
 * Full theme reactivity:
 * - Dark OLED: Deep obsidian void, graphite/chrome liquid ribbons, incandescent platinum photon ring.
 * - Mineral Light: Crisp mineral background, mirror-polished liquid chrome ribbons, luminous platinum core with high-contrast event horizon.
 */
export const BlackHoleCanvas: React.FC<BlackHoleCanvasProps> = ({
  className = '',
  metal = 'chrome',
  ribbons = 4,
  speed = 0.28,
  iridescence = 0.22,
}) => {
  return (
    <ShaderMetal
      className={className}
      metal={metal}
      ribbons={ribbons}
      speed={speed}
      iridescence={iridescence}
      blackHole={true}
      blackHoleRadius={0.125}
      interactive={true}
    />
  );
};

export default BlackHoleCanvas;
