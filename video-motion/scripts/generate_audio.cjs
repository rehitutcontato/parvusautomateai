const fs = require('fs');
const path = require('path');

const sampleRate = 44100;
const durationSeconds = 60;
const totalSamples = sampleRate * durationSeconds;
const numChannels = 2;
const bytesPerSample = 2; // 16-bit PCM

const buffer = Buffer.alloc(44 + totalSamples * numChannels * bytesPerSample);

// Write WAV Header
function writeString(offset, string) {
  for (let i = 0; i < string.length; i++) {
    buffer.writeUInt8(string.charCodeAt(i), offset + i);
  }
}

writeString(0, 'RIFF');
buffer.writeUInt32LE(36 + totalSamples * numChannels * bytesPerSample, 4);
writeString(8, 'WAVE');
writeString(12, 'fmt ');
buffer.writeUInt32LE(16, 16); // Subchunk1Size (16 for PCM)
buffer.writeUInt16LE(1, 20); // AudioFormat (1 for PCM)
buffer.writeUInt16LE(numChannels, 22);
buffer.writeUInt32LE(sampleRate, 24);
buffer.writeUInt32LE(sampleRate * numChannels * bytesPerSample, 28); // ByteRate
buffer.writeUInt16LE(numChannels * bytesPerSample, 32); // BlockAlign
buffer.writeUInt16LE(bytesPerSample * 8, 34); // BitsPerSample
writeString(36, 'data');
buffer.writeUInt32LE(totalSamples * numChannels * bytesPerSample, 40);

console.log('Synthesizing 60s Industrial Cyber-Physical audio track...');

let offset = 44;
for (let i = 0; i < totalSamples; i++) {
  const t = i / sampleRate;

  // 1. Dark ambient drone (45Hz + 90Hz + LFO modulation)
  const lfo = 0.8 + 0.2 * Math.sin(2 * Math.PI * 0.2 * t);
  const drone = (Math.sin(2 * Math.PI * 45 * t) * 0.15 + Math.sin(2 * Math.PI * 90 * t) * 0.08) * lfo;

  // 2. 60 BPM hydraulic press beat (1 beat every 1.0 second)
  const beatTime = t % 1.0;
  let hydraulic = 0;
  if (t < 53 && beatTime < 0.35) {
    const env = Math.exp(-beatTime * 12);
    const subFreq = 55 - 20 * beatTime;
    hydraulic = Math.sin(2 * Math.PI * subFreq * t) * 0.25 * env;
    // Add muffled mechanical thud
    if (beatTime < 0.08) {
      hydraulic += (Math.random() * 2 - 1) * 0.06 * Math.exp(-beatTime * 40);
    }
  }

  // 3. Second 0: Circuit breaker click
  let foley0 = 0;
  if (t >= 0.05 && t < 0.2) {
    const dt = t - 0.05;
    foley0 = (Math.sin(2 * Math.PI * 850 * dt) + (Math.random() * 2 - 1) * 0.8) * Math.exp(-dt * 60) * 0.4;
  }

  // 4. Seconds 8 - 15.5: Mechanical typing clicks
  let typing = 0;
  if (t >= 8.0 && t <= 15.5) {
    const keyStep = (t - 8.0) % 0.14;
    if (keyStep < 0.03) {
      typing = ((Math.random() * 2 - 1) * 0.18 + Math.sin(2 * Math.PI * 1800 * keyStep) * 0.12) * Math.exp(-keyStep * 100);
    }
  }

  // 5. Second 16: Cyan Shockwave / Bass drop
  let shockwave = 0;
  if (t >= 16.0 && t < 19.0) {
    const st = t - 16.0;
    const sweepFreq = Math.max(30, 130 - st * 45);
    const sweepEnv = Math.exp(-st * 1.6);
    shockwave = Math.sin(2 * Math.PI * sweepFreq * st) * 0.35 * sweepEnv;
    shockwave += (Math.random() * 2 - 1) * 0.08 * Math.exp(-st * 3.0);
  }

  // 6. Second 25: Pneumatic air hiss / expansion
  let pneumatic = 0;
  if (t >= 25.0 && t < 26.0) {
    const pt = t - 25.0;
    pneumatic = (Math.random() * 2 - 1) * 0.12 * Math.exp(-pt * 3.5);
  }

  // 7. Second 35: Metallic Latch Locking (Emerald safety contract lock)
  let latch = 0;
  if (t >= 35.0 && t < 35.5) {
    const lt = t - 35.0;
    const metallicTone = Math.sin(2 * Math.PI * 1250 * lt) * 0.2 + Math.sin(2 * Math.PI * 340 * lt) * 0.25;
    latch = (metallicTone + (Math.random() * 2 - 1) * 0.25) * Math.exp(-lt * 25) * 0.5;
  }

  // 8. Second 53: Sub-bass Impactor when R$ 49 card lands
  let impactor = 0;
  if (t >= 53.0 && t < 56.5) {
    const it = t - 53.0;
    const impactFreq = Math.max(35, 75 - it * 20);
    impactor = Math.sin(2 * Math.PI * impactFreq * it) * 0.45 * Math.exp(-it * 1.5);
    if (it < 0.05) {
      impactor += (Math.random() * 2 - 1) * 0.35 * Math.exp(-it * 50);
    }
  }

  // Synth chord pad crescendo (starts after 16s, builds up)
  let pad = 0;
  if (t >= 16.0) {
    const pt = t - 16.0;
    const padVol = Math.min(0.12, pt * 0.004);
    // Industrial chord: D minor (D3=146.83, F3=174.61, A3=220)
    pad = (
      Math.sin(2 * Math.PI * 146.83 * t) * 0.05 +
      Math.sin(2 * Math.PI * 174.61 * t) * 0.04 +
      Math.sin(2 * Math.PI * 220.00 * t) * 0.03
    ) * padVol;
  }

  // Mix all channels
  let mixedLeft = drone + hydraulic + foley0 + typing + shockwave + pneumatic + latch + impactor + pad;
  let mixedRight = drone + hydraulic + foley0 + (typing * 0.9) + (shockwave * 1.1) + pneumatic + latch + impactor + pad;

  // Hard limiter & soft clipping
  mixedLeft = Math.max(-0.95, Math.min(0.95, mixedLeft));
  mixedRight = Math.max(-0.95, Math.min(0.95, mixedRight));

  // Write 16-bit PCM (signed integer -32768 to 32767)
  const sampleL = Math.floor(mixedLeft * 32767);
  const sampleR = Math.floor(mixedRight * 32767);

  buffer.writeInt16LE(sampleL, offset);
  buffer.writeInt16LE(sampleR, offset + 2);
  offset += 4;
}

const outDir = path.resolve(__dirname, '../public');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}
const outPath = path.join(outDir, 'industrial_audio.wav');
fs.writeFileSync(outPath, buffer);
console.log(`Generated audio: ${outPath} (${(buffer.length / 1024 / 1024).toFixed(2)} MB)`);
