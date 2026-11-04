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
  vx: number;
  vy: number;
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
    let baseCenterX = 0;
    let baseCenterY = 0;

    let currentCenterX = 0;
    let currentCenterY = 0;
    let targetCenterX = 0;
    let targetCenterY = 0;

    let mouseX = -9999;
    let mouseY = -9999;
    let targetTilt = -0.32;
    let currentTilt = -0.32;
    let isVisible = true;

    const isMobile = window.innerWidth < 768;
    const isReduced =
      typeof window !== 'undefined' &&
      !!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

    // Subtle pointer parallax: maximum 12px displacement
    const handlePointerMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;

      const maxOffset = 12;
      const rawDeltaX = (mouseX - baseCenterX) * 0.04;
      const rawDeltaY = (mouseY - baseCenterY) * 0.04;
      const clampedDeltaX = Math.max(-maxOffset, Math.min(maxOffset, rawDeltaX));
      const clampedDeltaY = Math.max(-maxOffset, Math.min(maxOffset, rawDeltaY));

      targetCenterX = baseCenterX + clampedDeltaX;
      targetCenterY = baseCenterY + clampedDeltaY;
      targetTilt = -0.32 + (mouseX / (width || 1) - 0.5) * 0.1;
    };

    const handlePointerLeave = () => {
      targetCenterX = baseCenterX;
      targetCenterY = baseCenterY;
      targetTilt = -0.32;
    };

    window.addEventListener('mousemove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);

    const resize = () => {
      // Mobile devicePixelRatio capped at 1.5
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      width = canvas.parentElement?.clientWidth || window.innerWidth;
      height = canvas.parentElement?.clientHeight || window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.scale(dpr, dpr);

      baseCenterX = width / 2;
      baseCenterY = height * 0.46;

      if (currentCenterX === 0) {
        currentCenterX = baseCenterX;
        currentCenterY = baseCenterY;
        targetCenterX = baseCenterX;
        targetCenterY = baseCenterY;
      }
    };

    resize();
    window.addEventListener('resize', resize);

    // Particle pool: 50% particle reduction on mobile (< 768px)
    const PARTICLE_COUNT = isMobile ? 220 : 440;

    // 100% Achromatic Monochromatic Palette (Pure Grayscale)
    const achromaticColors = [
      '#FFFFFF',
      '#F1F5F9',
      '#E2E8F0',
      '#CBD5E1',
      '#94A3B8',
      'rgba(255, 255, 255, 0.85)',
      'rgba(226, 232, 240, 0.75)',
      'rgba(148, 163, 184, 0.65)'
    ];

    const techTokens = ['C++', '0x', 'ESP32', 'RTOS', 'CAN', 'MODBUS', 'DMA', 'λ', 'I2C', 'SPI', 'PIO'];
    const particles: Particle[] = [];

    const createParticle = (randomRadius = false): Particle => {
      const maxDist = Math.max(width, height) * 0.78;
      const horizon = Math.min(width, height) * 0.115;
      const r = randomRadius
        ? horizon * 1.04 + Math.random() * (maxDist - horizon)
        : maxDist * (0.8 + Math.random() * 0.25);

      const isCode = Math.random() > 0.88;
      return {
        x: currentCenterX,
        y: currentCenterY,
        angle: Math.random() * Math.PI * 2,
        radius: r,
        speed: (0.005 + Math.random() * 0.012) * (Math.random() > 0.1 ? 1 : -1),
        radialSpeed: 0.3 + Math.random() * 0.85,
        size: Math.random() * 1.9 + 0.6,
        alpha: Math.random() * 0.75 + 0.25,
        color: achromaticColors[Math.floor(Math.random() * achromaticColors.length)],
        isCodeBit: isCode,
        char: techTokens[Math.floor(Math.random() * techTokens.length)],
        vx: 0,
        vy: 0
      };
    };

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push(createParticle(true));
    }

    // Visibility observer & document.hidden pause
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    const handleVisibilityChange = () => {
      isVisible = !document.hidden;
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    let time = 0;

    const render = () => {
      if (!isVisible && !isReduced) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }

      time += 0.014;

      // Ease 0.08 interpolation
      currentCenterX += (targetCenterX - currentCenterX) * 0.08;
      currentCenterY += (targetCenterY - currentCenterY) * 0.08;
      currentTilt += (targetTilt - currentTilt) * 0.08;

      const horizon = Math.min(width, height) * 0.112;
      const accretion = horizon * 2.75;

      // Obsidian deep background: #000000
      const bgGrad = ctx.createRadialGradient(
        currentCenterX, currentCenterY, horizon * 0.5,
        currentCenterX, currentCenterY, Math.max(width, height) * 0.85
      );
      bgGrad.addColorStop(0, '#000000');
      bgGrad.addColorStop(0.4, '#050505');
      bgGrad.addColorStop(0.85, '#0a0a0a');
      bgGrad.addColorStop(1, '#000000');

      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // 1. Relativistic Gravitational Lensing Halo (100% Achromatic)
      const lensGrad = ctx.createRadialGradient(
        currentCenterX, currentCenterY, horizon * 0.85,
        currentCenterX, currentCenterY, accretion * 1.6
      );
      lensGrad.addColorStop(0, 'rgba(0, 0, 0, 1)');
      lensGrad.addColorStop(0.25, 'rgba(255, 255, 255, 0.12)');
      lensGrad.addColorStop(0.45, 'rgba(230, 230, 230, 0.07)');
      lensGrad.addColorStop(0.7, 'rgba(150, 150, 150, 0.03)');
      lensGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.fillStyle = lensGrad;
      ctx.beginPath();
      ctx.arc(currentCenterX, currentCenterY, accretion * 1.6, 0, Math.PI * 2);
      ctx.fill();

      // 2. Monochromatic Accretion Disk (No blue/sky tint)
      ctx.save();
      ctx.translate(currentCenterX, currentCenterY);
      ctx.rotate(currentTilt);

      const diskGrad = ctx.createRadialGradient(
        0, 0, horizon * 1.01,
        0, 0, accretion
      );
      diskGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      diskGrad.addColorStop(0.15, 'rgba(241, 245, 249, 0.65)');
      diskGrad.addColorStop(0.4, 'rgba(203, 213, 225, 0.3)');
      diskGrad.addColorStop(0.7, 'rgba(148, 163, 184, 0.1)');
      diskGrad.addColorStop(0.9, 'rgba(100, 116, 139, 0.04)');
      diskGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.beginPath();
      ctx.ellipse(0, 0, accretion, accretion * 0.32, 0, 0, Math.PI * 2);
      ctx.fillStyle = diskGrad;
      ctx.fill();

      // Secondary Upper Lensing Arc
      ctx.beginPath();
      ctx.ellipse(0, -horizon * 0.48, accretion * 0.82, horizon * 0.62, 0, Math.PI, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 2.2;
      ctx.shadowColor = 'rgba(255, 255, 255, 0.8)';
      ctx.shadowBlur = 14;
      ctx.stroke();

      // Lower photon ring reflection (Achromatic)
      ctx.beginPath();
      ctx.ellipse(0, horizon * 0.45, accretion * 0.75, horizon * 0.4, 0, 0, Math.PI);
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.25)';
      ctx.lineWidth = 1.2;
      ctx.shadowBlur = 8;
      ctx.stroke();

      ctx.restore();

      // 3. Particles
      ctx.save();
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const proximity = Math.max(0.12, (p.radius - horizon) / accretion);
        const currentSpeed = p.speed / (proximity * 0.75 + 0.25);
        p.angle += currentSpeed;

        p.radius -= p.radialSpeed * (1 + 0.8 / (proximity * 1.8 + 0.2));

        let px = currentCenterX + Math.cos(p.angle) * p.radius;
        let py = currentCenterY + Math.sin(p.angle) * (p.radius * 0.42);

        if (p.radius <= horizon * 0.96) {
          particles[i] = createParticle(false);
          continue;
        }

        const normalizedAlpha = Math.min(1, p.alpha * (p.radius / (horizon * 1.6)));
        ctx.globalAlpha = Math.max(0.08, normalizedAlpha);
        ctx.fillStyle = p.color;

        if (p.isCodeBit && p.char) {
          ctx.font = '11px "Geist Mono", monospace';
          ctx.fillText(p.char, px, py);
        } else {
          ctx.beginPath();
          ctx.arc(px, py, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      // 4. Pure White Photon Ring
      ctx.save();
      ctx.beginPath();
      ctx.arc(currentCenterX, currentCenterY, horizon * 1.02, 0, Math.PI * 2);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.8;
      ctx.shadowColor = 'rgba(255, 255, 255, 0.9)';
      ctx.shadowBlur = 16;
      ctx.stroke();

      // Outer boundary line (Achromatic)
      ctx.beginPath();
      ctx.arc(currentCenterX, currentCenterY, horizon * 1.045, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.3)';
      ctx.lineWidth = 0.8;
      ctx.shadowBlur = 4;
      ctx.stroke();

      // 5. EVENT HORIZON: Absolute Black Singularity
      ctx.beginPath();
      ctx.arc(currentCenterX, currentCenterY, horizon, 0, Math.PI * 2);
      ctx.fillStyle = '#000000';
      ctx.shadowBlur = 0;
      ctx.fill();

      // Central focal node
      const corePulse = (Math.sin(time * 2.8) + 1) * 0.5;
      ctx.beginPath();
      ctx.arc(currentCenterX, currentCenterY, 2 + corePulse * 1.2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.fill();

      if (!isReduced) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('mousemove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 pointer-events-auto w-full h-full ${className}`}
      style={{ background: '#000000' }}
    />
  );
};
