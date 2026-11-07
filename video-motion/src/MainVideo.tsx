import React from 'react';
import { Audio, staticFile, useCurrentFrame } from 'remotion';
import { GridFloor } from './components/GridFloor';
import { KineticSubtitles } from './components/KineticSubtitles';
import { Scene01HookDesk } from './scenes/Scene01HookDesk';
import { Scene02DualBrain } from './scenes/Scene02DualBrain';
import { Scene03Features3Cards } from './scenes/Scene03Features3Cards';
import { Scene04PixelArtPain } from './scenes/Scene04PixelArtPain';
import { Scene05MultiAgent4x } from './scenes/Scene05MultiAgent4x';
import { Scene06IndustrialSeal } from './scenes/Scene06IndustrialSeal';
import { Scene07TornPaper } from './scenes/Scene07TornPaper';
import { Scene08OneClickCommand } from './scenes/Scene08OneClickCommand';
import { Scene09CtaOrbit } from './scenes/Scene09CtaOrbit';

export const MainVideo: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        backgroundColor: '#07090e',
        overflow: 'hidden',
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Inter', 'SF Pro Display', sans-serif",
      }}
    >
      {/* Precision Master Soundtrack (Voiceover + Tech Beat + Drone + Foley SFX) */}
      <Audio src={staticFile('parvus_full_soundtrack.mp3')} />

      {/* 3D Wireframe Perspective Grid Floor & Ambient Dust Particles */}
      <GridFloor />

      {/* Active Scene Routing */}
      {frame >= 0 && frame < 300 && <Scene01HookDesk />}
      {frame >= 300 && frame < 780 && <Scene02DualBrain />}
      {frame >= 780 && frame < 1200 && <Scene03Features3Cards />}
      {frame >= 1200 && frame < 1440 && <Scene04PixelArtPain />}
      {frame >= 1440 && frame < 1920 && <Scene05MultiAgent4x />}
      {frame >= 1920 && frame < 2220 && <Scene06IndustrialSeal />}
      {frame >= 2220 && frame < 2560 && <Scene07TornPaper />}
      {frame >= 2560 && frame < 2800 && <Scene08OneClickCommand />}
      {frame >= 2800 && <Scene09CtaOrbit />}

      {/* Kinetic Subtitles System (Dual-Font & Figma Selection Bounding Box) */}
      <KineticSubtitles />
    </div>
  );
};
