import React from 'react';
import { useCurrentFrame } from 'remotion';
import subtitlesData from '../subtitles_data.json';

interface Cue {
  startFrame: number;
  endFrame: number;
  text: string;
  words: string[];
  highlightWord: string | null;
}

export const KineticSubtitles: React.FC = () => {
  const frame = useCurrentFrame();

  const currentCue = (subtitlesData as Cue[]).find(
    (c) => frame >= c.startFrame && frame < c.endFrame
  );

  if (!currentCue) return null;

  return (
    <div
      style={{
        position: 'absolute',
        bottom: '80px',
        left: 0,
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        pointerEvents: 'none',
        zIndex: 50,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '10px',
          maxWidth: '85%',
          textAlign: 'center',
        }}
      >
        {currentCue.words.map((word, idx) => {
          const isHighlight =
            currentCue.highlightWord &&
            word.toLowerCase().includes(currentCue.highlightWord.toLowerCase());

          if (isHighlight) {
            return (
              <span
                key={idx}
                style={{
                  position: 'relative',
                  display: 'inline-block',
                  fontFamily: "'Instrument Serif', 'Playfair Display', Georgia, serif",
                  fontStyle: 'italic',
                  fontSize: '48px',
                  fontWeight: 400,
                  color: '#ffffff',
                  padding: '4px 14px',
                  border: '1.5px solid #38bdf8',
                  lineHeight: '1.1',
                  textShadow: '0 0 16px rgba(56, 189, 248, 0.5)',
                }}
              >
                {word}
                {/* 8 Vector Selection Handles (Figma / Illustrator Style) */}
                <span style={{ position: 'absolute', top: -4, left: -4, width: 7, height: 7, backgroundColor: '#ffffff', border: '1.5px solid #38bdf8' }} />
                <span style={{ position: 'absolute', top: -4, left: '50%', transform: 'translateX(-50%)', width: 7, height: 7, backgroundColor: '#ffffff', border: '1.5px solid #38bdf8' }} />
                <span style={{ position: 'absolute', top: -4, right: -4, width: 7, height: 7, backgroundColor: '#ffffff', border: '1.5px solid #38bdf8' }} />
                <span style={{ position: 'absolute', top: '50%', left: -4, transform: 'translateY(-50%)', width: 7, height: 7, backgroundColor: '#ffffff', border: '1.5px solid #38bdf8' }} />
                <span style={{ position: 'absolute', top: '50%', right: -4, transform: 'translateY(-50%)', width: 7, height: 7, backgroundColor: '#ffffff', border: '1.5px solid #38bdf8' }} />
                <span style={{ position: 'absolute', bottom: -4, left: -4, width: 7, height: 7, backgroundColor: '#ffffff', border: '1.5px solid #38bdf8' }} />
                <span style={{ position: 'absolute', bottom: -4, left: '50%', transform: 'translateX(-50%)', width: 7, height: 7, backgroundColor: '#ffffff', border: '1.5px solid #38bdf8' }} />
                <span style={{ position: 'absolute', bottom: -4, right: -4, width: 7, height: 7, backgroundColor: '#ffffff', border: '1.5px solid #38bdf8' }} />
              </span>
            );
          }

          return (
            <span
              key={idx}
              style={{
                fontFamily: "-apple-system, BlinkMacSystemFont, 'Inter', 'SF Pro Display', sans-serif",
                fontSize: '42px',
                fontWeight: 600,
                color: '#ffffff',
                textShadow: '0 4px 12px rgba(0, 0, 0, 0.8)',
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
    </div>
  );
};
