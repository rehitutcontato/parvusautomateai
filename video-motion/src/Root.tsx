import React from 'react';
import { Composition } from 'remotion';
import { MainVideo } from './MainVideo';
import { TOTAL_DURATION_IN_FRAMES, VIDEO_FPS } from './types';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* 9:16 Vertical - Master Tier-1 Motion Reel / Shorts / TikTok */}
      <Composition
        id="ParvusIntelligenceReel"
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
