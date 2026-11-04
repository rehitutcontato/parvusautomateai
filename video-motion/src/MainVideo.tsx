import React from 'react';
import { Audio, staticFile, useCurrentFrame } from 'remotion';
import { IndustrialBackground } from './components/IndustrialBackground';
import { HudOverlay } from './components/HudOverlay';
import { Scene01Abyss } from './scenes/Scene01Abyss';
import { Scene02CognitivePrompt } from './scenes/Scene02CognitivePrompt';
import { Scene03DualCloudGraph } from './scenes/Scene03DualCloudGraph';
import { Scene04CyberHardware } from './scenes/Scene04CyberHardware';
import { Scene05DigitalTwin } from './scenes/Scene05DigitalTwin';
import { Scene06EdgeOffline } from './scenes/Scene06EdgeOffline';
import { Scene07CommercialPackshot } from './scenes/Scene07CommercialPackshot';
import { SCENE_DURATIONS } from './types';

export const MainVideo: React.FC = () => {
  const frame = useCurrentFrame();

  // Determine current active scene
  let currentScene = 1;
  let sceneTitle = 'O Abismo da Automação Tradicional';

  const t1 = SCENE_DURATIONS.scene1; // 480
  const t2 = t1 + SCENE_DURATIONS.scene2; // 960
  const t3 = t2 + SCENE_DURATIONS.scene3; // 1500
  const t4 = t3 + SCENE_DURATIONS.scene4; // 2100
  const t5 = t4 + SCENE_DURATIONS.scene5; // 2700
  const t6 = t5 + SCENE_DURATIONS.scene6; // 3180

  if (frame < t1) {
    currentScene = 1;
    sceneTitle = 'O Abismo da Automação Tradicional';
  } else if (frame < t2) {
    currentScene = 2;
    sceneTitle = 'Gatilho Cognitivo de Fábrica';
  } else if (frame < t3) {
    currentScene = 3;
    sceneTitle = 'Dual-Cloud & Grafo de Automação';
  } else if (frame < t4) {
    currentScene = 4;
    sceneTitle = 'Síntese Ciberfísica & Hardware';
  } else if (frame < t5) {
    currentScene = 5;
    sceneTitle = 'Gêmeo Digital & Contrato Sem Alucinação';
  } else if (frame < t6) {
    currentScene = 6;
    sceneTitle = 'Edge Computing & Modo Offline';
  } else {
    currentScene = 7;
    sceneTitle = 'Packshot Comercial & Acesso';
  }

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        backgroundColor: '#050505',
        overflow: 'hidden',
        fontFamily:
          "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
      }}
    >
      {/* Precision Audio Soundtrack & Sound Design */}
      <Audio src={staticFile('industrial_audio.wav')} />

      {/* Cyber-Physical Industrial Grid Background */}
      <IndustrialBackground />

      {/* Active Scene Switcher */}
      {frame >= 0 && frame < t1 && <Scene01Abyss />}
      {frame >= t1 && frame < t2 && <Scene02CognitivePrompt />}
      {frame >= t2 && frame < t3 && <Scene03DualCloudGraph />}
      {frame >= t3 && frame < t4 && <Scene04CyberHardware />}
      {frame >= t4 && frame < t5 && <Scene05DigitalTwin />}
      {frame >= t5 && frame < t6 && <Scene06EdgeOffline />}
      {frame >= t6 && <Scene07CommercialPackshot />}

      {/* Persistent HUD & Telemetry Overlays */}
      <HudOverlay currentScene={currentScene} sceneTitle={sceneTitle} />
    </div>
  );
};
