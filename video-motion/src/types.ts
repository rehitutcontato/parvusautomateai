export const VIDEO_FPS = 60;
export const TOTAL_DURATION_IN_FRAMES = 3535; // 58.92 seconds @ 60fps

export const SCENE_DURATIONS = {
  scene1: 300,  // 00s – 05s (Frames 0 - 300)
  scene2: 480,  // 05s – 13s (Frames 300 - 780)
  scene3: 420,  // 13s – 20s (Frames 780 - 1200)
  scene4: 240,  // 20s – 24s (Frames 1200 - 1440)
  scene5: 480,  // 24s – 32s (Frames 1440 - 1920)
  scene6: 300,  // 32s – 37s (Frames 1920 - 2220)
  scene7: 340,  // 37s – 42.6s (Frames 2220 - 2560)
  scene8: 240,  // 42.6s – 46.6s (Frames 2560 - 2800)
  scene9: 735,  // 46.6s – 58.92s (Frames 2800 - 3535)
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
};
