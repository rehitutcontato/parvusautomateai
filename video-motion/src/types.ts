export const VIDEO_FPS = 60;
export const TOTAL_DURATION_IN_FRAMES = 3600; // 60 seconds @ 60fps

export const SCENE_DURATIONS = {
  scene1: 480,  // 00s – 08s (480 frames)
  scene2: 480,  // 08s – 16s (480 frames)
  scene3: 540,  // 16s – 25s (540 frames)
  scene4: 600,  // 25s – 35s (600 frames)
  scene5: 600,  // 35s – 45s (600 frames)
  scene6: 480,  // 45s – 53s (480 frames)
  scene7: 420,  // 53s – 60s (420 frames)
} as const;

export const PALETTE = {
  abyssBlack: '#050505',
  deepGraphite: '#0A0A0A',
  titaniumBorder: 'rgba(255, 255, 255, 0.12)',
  titaniumBorderStrong: 'rgba(255, 255, 255, 0.25)',
  cyan: '#00F0FF',
  amber: '#F59E0B',
  emerald: '#10B981',
  crimson: '#EF4444',
  textPrimary: '#F4F4F5',
  textSecondary: '#A1A1AA',
  textMuted: '#52525B',
} as const;
