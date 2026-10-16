import React, { useEffect, useRef } from 'react';

interface BlackHoleCanvasProps {
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  angle: number;
  radius: number;
  speed: number;
  radialSpeed: number;
  size: number;
  alpha: number;
  color: string;
  isCodeBit?: boolean;
  char?: string;
}

export const BlackHoleCanvas: React.FC<BlackHoleCanvasProps> = ({ className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let animationFrameId: number;
    let width = 0;
    let height = 0;
    let centerX = 0;
    let centerY = 0;

    // Mouse gravity interaction
    let mouseX = -9999;
    let mouseY = -9999;
    let isMouseActive = false;

    const handlePointerMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;
      isMouseActive = true;
    };

    const handlePointerLeave = () => {
      isMouseActive = false;
    };

    window.addEventListener('mousemove', handlePointerMove);
    document.addEventListener('mouseleave', handlePointerLeave);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.parentElement?.clientWidth || window.innerWidth;
      height = canvas.parentElement?.clientHeight || window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.scale(dpr, dpr);
      centerX = width / 2;
      centerY = height * 0.48; // Centered slightly above midline for optimal typography breathing room
    };

    resize();
    window.addEventListener('resize', resize);

    // Particle pool setup
    const PARTICLE_COUNT = 380;
    const EVENT_HORIZON_RADIUS = Math.min(width, height) * 0.12;
    const ACCRETION_RADIUS = EVENT_HORIZON_RADIUS * 2.8;

    const colors = [
      '#F59E0B', // Amber
      '#EA580C', // Orange
      '#FEF3C7', // Warm White
      '#F97316', // Photonic Orange
      '#FDE047', // Light Gold
      '#06B6D4', // Cyan Laser (rare data bit)
      '#10B981', // Emerald Telemetry
    ];

    const codeChars = ['0', '1', 'ESP', 'C++', 'AI', 'λ', '0x', '⚡', 'SYS'];

    const particles: Particle[] = [];

    const createParticle = (randomRadius = false): Particle => {
      const maxDist = Math.max(width, height) * 0.75;
      const r = randomRadius
        ? EVENT_HORIZON_RADIUS * 1.05 + Math.random() * (maxDist - EVENT_HORIZON_RADIUS)
        : maxDist * (0.8 + Math.random() * 0.25);

      const isCode = Math.random() > 0.82;
      return {
        x: 0,
        y: 0,
        angle: Math.random() * Math.PI * 2,
        radius: r,
        speed: (0.006 + Math.random() * 0.014) * (Math.random() > 0.1 ? 1 : -1),
        radialSpeed: 0.35 + Math.random() * 0.95,
        size: Math.random() * 2.2 + 0.8,
        alpha: Math.random() * 0.8 + 0.2,
        color: colors[Math.floor(Math.random() * colors.length)],
        isCodeBit: isCode,
        char: codeChars[Math.floor(Math.random() * codeChars.length)]
      };
    };

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push(createParticle(true));
    }

    let time = 0;

    const render = () => {
      time += 0.015;

      // Dark OLED Space Background with subtle trail persistence
      ctx.fillStyle = '#030305';
      ctx.fillRect(0, 0, width, height);

      const dynamicHorizon = Math.min(width, height) * 0.11;
      const dynamicAccretion = dynamicHorizon * 2.6;

      // 1. Draw gravitational lensing warped background field
      const lensGrad = ctx.createRadialGradient(
        centerX, centerY, dynamicHorizon * 0.9,
        centerX, centerY, dynamicAccretion * 1.5
      );
      lensGrad.addColorStop(0, 'rgba(0, 0, 0, 1)');
      lensGrad.addColorStop(0.35, 'rgba(234, 88, 12, 0.22)');
      lensGrad.addColorStop(0.55, 'rgba(245, 158, 11, 0.15)');
      lensGrad.addColorStop(0.8, 'rgba(245, 158, 11, 0.05)');
      lensGrad.addColorStop(1, 'rgba(3, 3, 5, 0)');

      ctx.fillStyle = lensGrad;
      ctx.beginPath();
      ctx.arc(centerX, centerY, dynamicAccretion * 1.5, 0, Math.PI * 2);
      ctx.fill();

      // 2. Relativistic Accretion Ring (Photonic plasma disk with Doppler beaming)
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(-0.35); // Realistic black hole tilt

      // Elliptical warped plasma disk
      const diskGrad = ctx.createRadialGradient(
        0, 0, dynamicHorizon * 1.02,
        0, 0, dynamicAccretion
      );
      diskGrad.addColorStop(0, '#FFFFFF');
      diskGrad.addColorStop(0.18, '#FDE68A');
      diskGrad.addColorStop(0.42, '#F59E0B');
      diskGrad.addColorStop(0.75, 'rgba(234, 88, 12, 0.45)');
      diskGrad.addColorStop(1, 'rgba(234, 88, 12, 0)');

      ctx.beginPath();
      ctx.ellipse(0, 0, dynamicAccretion, dynamicAccretion * 0.36, 0, 0, Math.PI * 2);
      ctx.fillStyle = diskGrad;
      ctx.fill();

      // Secondary Upper Lensing Arc (Light bent over the black hole)
      ctx.beginPath();
      ctx.ellipse(0, -dynamicHorizon * 0.5, dynamicAccretion * 0.85, dynamicHorizon * 0.65, 0, Math.PI, Math.PI * 2);
      ctx.strokeStyle = 'rgba(253, 230, 138, 0.55)';
      ctx.lineWidth = 3.5;
      ctx.shadowColor = '#F59E0B';
      ctx.shadowBlur = 18;
      ctx.stroke();

      ctx.restore();

      // 3. Update & Render Infalling Particles
      ctx.save();
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Angular acceleration as particles get closer to Schwarzschild radius
        const proximity = Math.max(0.15, (p.radius - dynamicHorizon) / dynamicAccretion);
        const currentSpeed = p.speed / (proximity * 0.8 + 0.2);

        p.angle += currentSpeed;

        // Inward radial pull (spiral into abyss)
        p.radius -= p.radialSpeed * (1 + 1 / (proximity * 1.5 + 0.2));

        // Coordinate calculation
        let px = centerX + Math.cos(p.angle) * p.radius;
        let py = centerY + Math.sin(p.angle) * (p.radius * 0.45); // Elliptical projection

        // Mouse gravity deflection
        if (isMouseActive) {
          const mdx = px - mouseX;
          const mdy = py - mouseY;
          const mdist = Math.sqrt(mdx * mdx + mdy * mdy);
          if (mdist < 220 && mdist > 10) {
            const pullForce = (1 - mdist / 220) * 1.8;
            px -= (mdx / mdist) * pullForce * 4;
            py -= (mdy / mdist) * pullForce * 4;
          }
        }

        p.x = px;
        p.y = py;

        // If particle crosses event horizon, respawn on the outer rim
        if (p.radius <= dynamicHorizon * 0.98) {
          particles[i] = createParticle(false);
          continue;
        }

        // Draw particle
        ctx.globalAlpha = Math.min(1, p.alpha * (p.radius / (dynamicHorizon * 2)));
        ctx.fillStyle = p.color;

        if (p.isCodeBit && p.char) {
          ctx.font = '9px monospace';
          ctx.fillText(p.char, px, py);
        } else {
          ctx.beginPath();
          ctx.arc(px, py, p.size, 0, Math.PI * 2);
          ctx.fill();

          // Particle micro-glow
          if (p.size > 2) {
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 8;
            ctx.fill();
            ctx.shadowBlur = 0;
          }
        }
      }
      ctx.restore();

      // 4. Photonic Edge Ring (Extreme Brightness boundary before darkness)
      ctx.save();
      ctx.beginPath();
      ctx.arc(centerX, centerY, dynamicHorizon * 1.03, 0, Math.PI * 2);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.2;
      ctx.shadowColor = '#F59E0B';
      ctx.shadowBlur = 24;
      ctx.stroke();

      // 5. EVENT HORIZON: Absolute Black Void Core (No light escapes)
      ctx.beginPath();
      ctx.arc(centerX, centerY, dynamicHorizon, 0, Math.PI * 2);
      ctx.fillStyle = '#000000';
      ctx.shadowBlur = 0;
      ctx.fill();

      // Subtle singularity point pulse
      const corePulse = (Math.sin(time * 3) + 1) * 0.5;
      ctx.beginPath();
      ctx.arc(centerX, centerY, 2.5 + corePulse * 1.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.fill();

      ctx.restore();

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 pointer-events-auto w-full h-full ${className}`}
      style={{ background: '#030305' }}
    />
  );
};
