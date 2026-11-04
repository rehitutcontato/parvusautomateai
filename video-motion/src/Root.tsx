import React from 'react';
import { Composition } from 'remotion';
import { MainVideo } from './MainVideo';
import { TOTAL_DURATION_IN_FRAMES, VIDEO_FPS } from './types';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* 16:9 Landscape - Master 4K/1080p for Web, YouTube, Keynotes */}
      <Composition
        id="ParvusIndustrialPromo"
        component={MainVideo}
        durationInFrames={TOTAL_DURATION_IN_FRAMES}
        fps={VIDEO_FPS}
        width={1920}
        height={1080}
        defaultProps={{}}
      />

      {/* 9:16 Vertical - Optimized for Reels / Shorts / TikTok */}
      <Composition
        id="ParvusIndustrialPromoVertical"
        component={MainVideo}
        durationInFrames={TOTAL_DURATION_IN_FRAMES}
        fps={VIDEO_FPS}
        width={1080}
        height={1920}
        defaultProps={{}}
      />
    </>
  );
};
