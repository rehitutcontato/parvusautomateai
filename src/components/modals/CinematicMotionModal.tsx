import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Download, 
  Maximize, 
  Minimize, 
  Sparkles, 
  Cpu, 
  Layers, 
  Radio, 
  Zap, 
  X, 
  ShieldCheck,
  Video,
  CheckCircle2
} from 'lucide-react';
import { PRICING_CONFIG } from '../../lib/pricing';

interface CinematicMotionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Scene {
  id: number;
  startTime: number;
  duration: number;
  tag: string;
  headline: string;
  subheadline: string;
  narration: string;
}

const SCENES: Scene[] = [
  {
    id: 1,
    startTime: 0,
    duration: 10,
    tag: "A REALIDADE DA ENGENHARIA TRADICIONAL",
    headline: "VOCÊ AINDA PERDE SEMANAS CODANDO DO ZERO?",
    subheadline: "Configurar boilerplate, queimar portas GPIO, debugar drivers e bibliotecas incompatíveis não é o futuro.",
    narration: "Você ainda passa semanas travado tentando construir sistemas do zero? Configurar servidores, soldar fios no escuro e lutar contra códigos que travam na bancada não é o futuro da tecnologia."
  },
  {
    id: 2,
    startTime: 10,
    duration: 12,
    tag: "PARVUS INTELLIGENCE // O NOVO PARADIGMA",
    headline: "DESCREVA EM UMA FRASE. NÓS CRIAMOS A REALIDADE.",
    subheadline: "A 1ª Plataforma Brasileira de IA Full-Stack que transforma linguagem natural em hardware, firmware C++ e IoT.",
    narration: "Conheça a Parvus Intelligence. A primeira plataforma brasileira de IA full-stack que transforma uma descrição técnica em projetos completos de hardware, firmware C++ e IoT."
  },
  {
    id: 3,
    startTime: 22,
    duration: 14,
    tag: "ENGENHARIA PROFUNDA DE CIRCUITO & FIRMWARE",
    headline: "ESQUEMÁTICOS SVG ORTOGONAIS // C++ NÃO-BLOQUEANTE",
    subheadline: "Circuitos traçados a 90 graus sem cruzar fios. Firmware compilável com FreeRTOS, MQTT e Wokwi integrados.",
    narration: "Em poucos minutos, geramos esquemas elétricos com roteamento ortogonal a noventa graus, firmware em C++ não bloqueante, lista de peças em reais e simulação Wokwi."
  },
  {
    id: 4,
    startTime: 36,
    duration: 12,
    tag: "DO NAVEGADOR PARA O MUNDO FÍSICO",
    headline: "CONEXÃO DIRETA USB WEBSERIAL & TELEMETRIA REAL",
    subheadline: "Plugue o ESP32 no computador. Leia a telemetria pelo cabo serial sem intermediários e sem lock-in.",
    narration: "Chega de códigos cenográficos. Você pluga sua placa via cabo USB, abre o terminal WebSerial e opera seus sensores na vida real, com telemetria na nuvem e servidores Docker prontos."
  },
  {
    id: 5,
    startTime: 48,
    duration: 14,
    tag: "O FUTURO COMEÇA AGORA // ESCALA IMEDIATA",
    headline: "O FUTURO DA PROGRAMAÇÃO NÃO É CODAR. É ORQUESTRAR.",
    subheadline: "De integradores de automação a fábricas de software e operações industriais de alto valor.",
    narration: "Do integrador independente ao centro de P&D corporativo. O futuro da engenharia ciberfísica não é programar manualmente. É orquestrar com precisão determinística. Acesse parvus.space e lidere o mercado."
  }
];

const TOTAL_DURATION = 62; // 62 seconds total

export function CinematicMotionModal({ isOpen, onClose }: CinematicMotionModalProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingProgress, setRecordingProgress] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const lastTimeRef = useRef<number>(0);
  const currentSceneRef = useRef<number>(0);

  // Background particles & stars
  const particlesRef = useRef<Array<{ x: number; y: number; size: number; speed: number; opacity: number }>>([]);

  useEffect(() => {
    // Initialize 120 cosmic dust particles
    const pts = [];
    for (let i = 0; i < 120; i++) {
      pts.push({
        x: Math.random() * 1920,
        y: Math.random() * 1080,
        size: Math.random() * 2.5 + 0.5,
        speed: Math.random() * 0.8 + 0.2,
        opacity: Math.random() * 0.7 + 0.3
      });
    }
    particlesRef.current = pts;
  }, []);

  // Web Audio Synth Engine (Hans Zimmer sub-bass + tech beeps + sci-fi drone)
  const initAudio = () => {
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        audioCtxRef.current = new AudioCtx();
      }
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
  };

  const playSynthImpact = (freq = 55, duration = 1.8) => {
    if (isMuted || !audioCtxRef.current) return;
    try {
      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(28, ctx.currentTime + duration);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(800, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(120, ctx.currentTime + duration);

      gain.gain.setValueAtTime(0.4, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // Audio fallback silencioso
    }
  };

  const playTechClick = () => {
    if (isMuted || !audioCtxRef.current) return;
    try {
      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1400, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } catch {
      // ignore
    }
  };

  // Narração via SpeechSynthesis sincronizada com as cenas
  const speakScene = (sceneIndex: number) => {
    if (isMuted || typeof window === 'undefined' || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const scene = SCENES[sceneIndex];
    if (!scene) return;

    const utterance = new SpeechSynthesisUtterance(scene.narration);
    utterance.lang = 'pt-BR';
    utterance.rate = 1.05; // ritmo cinematográfico
    utterance.pitch = 0.95; // voz firme e profunda

    // Procura voz em Português do Brasil com qualidade masculina ou neutra
    const voices = window.speechSynthesis.getVoices();
    const brVoice = voices.find(v => v.lang.includes('pt-BR') || v.lang.includes('pt_BR'));
    if (brVoice) {
      utterance.voice = brVoice;
    }

    window.speechSynthesis.speak(utterance);
  };

  // Find active scene
  const activeSceneIndex = SCENES.findIndex(s => currentTime >= s.startTime && currentTime < s.startTime + s.duration);
  const activeScene = SCENES[activeSceneIndex !== -1 ? activeSceneIndex : SCENES.length - 1];

  // Trigger audio on scene change
  useEffect(() => {
    if (isPlaying && activeSceneIndex !== -1 && activeSceneIndex !== currentSceneRef.current) {
      currentSceneRef.current = activeSceneIndex;
      playSynthImpact(activeSceneIndex === 1 ? 75 : 55, 2.2);
      speakScene(activeSceneIndex);
    }
  }, [activeSceneIndex, isPlaying]);

  // Main Animation / Render Loop
  useEffect(() => {
    if (!isOpen) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let localCurrentTime = currentTime;

    const renderFrame = (timestamp: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = timestamp;
      const delta = (timestamp - lastTimeRef.current) / 1000;
      lastTimeRef.current = timestamp;

      if (isPlaying) {
        localCurrentTime += delta;
        if (localCurrentTime >= TOTAL_DURATION) {
          localCurrentTime = TOTAL_DURATION;
          setIsPlaying(false);
          if (isRecording) stopRecording();
        }
        setCurrentTime(localCurrentTime);
      }

      // Canvas dimensions 1920x1080 (Cinema Full HD)
      const w = 1920;
      const h = 1080;

      // 1. Deep Space Gradient Background
      const bgGrad = ctx.createRadialGradient(w / 2, h / 2, 80, w / 2, h / 2, w * 0.7);
      bgGrad.addColorStop(0, '#0c101c');
      bgGrad.addColorStop(0.5, '#05070c');
      bgGrad.addColorStop(1, '#020305');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // 2. Event Horizon Grid floor in perspective
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.lineWidth = 1;
      const gridOffset = (localCurrentTime * 40) % 80;
      for (let x = 0; x < w; x += 80) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = gridOffset; y < h; y += 80) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      ctx.restore();

      // 3. Floating Dust & Starfield
      ctx.save();
      particlesRef.current.forEach(p => {
        p.y -= p.speed;
        if (p.y < 0) p.y = h;
        ctx.fillStyle = `rgba(62, 207, 142, ${p.opacity * 0.4})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      // 4. HUD Corner Framing
      ctx.save();
      ctx.strokeStyle = 'rgba(62, 207, 142, 0.25)';
      ctx.lineWidth = 2;
      const cornerSize = 40;
      // Top Left
      ctx.beginPath();
      ctx.moveTo(60, 60 + cornerSize);
      ctx.lineTo(60, 60);
      ctx.lineTo(60 + cornerSize, 60);
      ctx.stroke();
      // Top Right
      ctx.beginPath();
      ctx.moveTo(w - 60 - cornerSize, 60);
      ctx.lineTo(w - 60, 60);
      ctx.lineTo(w - 60, 60 + cornerSize);
      ctx.stroke();
      // Bottom Left
      ctx.beginPath();
      ctx.moveTo(60, h - 60 - cornerSize);
      ctx.lineTo(60, h - 60);
      ctx.lineTo(60 + cornerSize, h - 60);
      ctx.stroke();
      // Bottom Right
      ctx.beginPath();
      ctx.moveTo(w - 60 - cornerSize, h - 60);
      ctx.lineTo(w - 60, h - 60);
      ctx.lineTo(w - 60, h - 60 - cornerSize);
      ctx.stroke();

      // Top Header Tech Metadata
      ctx.font = '700 13px "Geist Mono", monospace';
      ctx.fillStyle = '#3ecf8e';
      ctx.fillText(`● REC [ONLINE] | FPS: 60 | TIMECODE: ${localCurrentTime.toFixed(2)}s / ${TOTAL_DURATION}s`, 80, 80);
      ctx.fillStyle = '#ededed';
      ctx.fillText('PARVUS INTELLIGENCE // AI ARCHITECTURE SUITE V4.0', w - 500, 80);
      ctx.restore();

      // 5. RENDER CURRENT SCENE GRAPHICS & CINEMATIC KINETICS
      const sceneIndex = SCENES.findIndex(s => localCurrentTime >= s.startTime && localCurrentTime < s.startTime + s.duration);
      const curScene = SCENES[sceneIndex !== -1 ? sceneIndex : SCENES.length - 1];
      const sceneProgress = (localCurrentTime - curScene.startTime) / curScene.duration;

      // Glow backdrop
      const glowGrad = ctx.createRadialGradient(w / 2, 450, 0, w / 2, 450, 500);
      glowGrad.addColorStop(0, 'rgba(91, 157, 255, 0.12)');
      glowGrad.addColorStop(0.5, 'rgba(62, 207, 142, 0.05)');
      glowGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = glowGrad;
      ctx.fillRect(0, 0, w, h);

      // SCENE 1: O Abismo da Engenharia Tradicional
      if (curScene.id === 1) {
        // Glitchy red grid & code terminal
        ctx.save();
        ctx.fillStyle = 'rgba(255, 68, 68, 0.15)';
        ctx.strokeStyle = 'rgba(255, 68, 68, 0.3)';
        ctx.lineWidth = 1;
        ctx.strokeRect(w / 2 - 400, 280, 800, 220);
        ctx.fillRect(w / 2 - 400, 280, 800, 220);

        ctx.font = '16px "JetBrains Mono", monospace';
        ctx.fillStyle = '#ff4444';
        ctx.fillText('❌ ERROR: compilation terminated. Missing library <ArduinoJson.h>', w / 2 - 370, 330);
        ctx.fillText('⚠️ WARNING: GPIO 34 strapping pin collision detected. ESP32 halted.', w / 2 - 370, 365);
        ctx.fillText('⏳ 14 DIAS GASTOS COM SETUP DE REDE, BROKER E SQL MOCKS...', w / 2 - 370, 400);
        ctx.fillText('>_ Stack Overflow: 48 abas abertas sem solução definitiva.', w / 2 - 370, 435);
        ctx.fillText('>_ DEADLINE CRÍTICO DE HOMOLOGAÇÃO: EXPIRANDO HOJE.', w / 2 - 370, 470);
        ctx.restore();
      }

      // SCENE 2: A Revelação da Parvus Intelligence
      else if (curScene.id === 2) {
        // Holographic AI Prompt Box
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.strokeStyle = '#ededed';
        ctx.lineWidth = 2;
        ctx.shadowColor = 'rgba(91, 157, 255, 0.45)';
        ctx.shadowBlur = 20;
        ctx.strokeRect(w / 2 - 500, 280, 1000, 220);
        ctx.fillRect(w / 2 - 500, 280, 1000, 220);
        ctx.shadowBlur = 0;

        const typedText = "Criar sistema de Estufa Inteligente com ESP32, sensor de umidade do solo, pH, turbidez da água, relé 5V para irrigação e telemetria na nuvem.";
        const charsToShow = Math.min(typedText.length, Math.floor(sceneProgress * typedText.length * 1.5));
        
        ctx.font = '22px "Geist Mono", monospace';
        ctx.fillStyle = '#3ecf8e';
        ctx.fillText('>_ LINGUAGEM NATURAL PROMPT:', w / 2 - 460, 330);

        ctx.font = '19px "Geist", sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(`"${typedText.substring(0, charsToShow)}${Math.sin(localCurrentTime * 8) > 0 ? '▌' : ''}"`, w / 2 - 460, 375);

        // Model tags
        ctx.font = '700 12px "Geist Mono", monospace';
        ctx.fillStyle = '#ededed';
        ctx.fillText('⚡ IA MULTI-MODELO // SÍNTESE FULL-STACK EM POUCOS MINUTOS', w / 2 - 460, 450);
        ctx.restore();
      }

      // SCENE 3: A Forja do Hardware & Firmware Real
      else if (curScene.id === 3) {
        // Interactive Microcontroller Pinout Animation
        ctx.save();
        const mcuX = w / 2;
        const mcuY = 400;

        // Central MCU Block (ESP32)
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#3ecf8e';
        ctx.lineWidth = 2;
        ctx.shadowColor = 'rgba(62, 207, 142, 0.45)';
        ctx.shadowBlur = 20;
        ctx.strokeRect(mcuX - 120, mcuY - 140, 240, 280);
        ctx.fillRect(mcuX - 120, mcuY - 140, 240, 280);
        ctx.shadowBlur = 0;

        ctx.font = '900 16px "Geist", sans-serif';
        ctx.fillStyle = '#3ecf8e';
        ctx.textAlign = 'center';
        ctx.fillText('ESP32 DEVKIT V1', mcuX, mcuY - 90);
        ctx.font = '10px "Geist Mono", monospace';
        ctx.fillStyle = '#888888';
        ctx.fillText('CORE PROCESSOR & EMBEDDED BUS', mcuX, mcuY - 70);

        // Orthogonal 90° wires radiating out
        const wirePulse = (Math.sin(localCurrentTime * 10) + 1) / 2;
        ctx.lineWidth = 2;

        // Wire 1: Left to Sensor pH (Amber)
        ctx.strokeStyle = '#f59e0b';
        ctx.beginPath();
        ctx.moveTo(mcuX - 120, mcuY - 20);
        ctx.lineTo(mcuX - 260, mcuY - 20);
        ctx.lineTo(mcuX - 260, mcuY - 80);
        ctx.lineTo(mcuX - 420, mcuY - 80);
        ctx.stroke();

        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(mcuX - 560, mcuY - 110, 140, 55);
        ctx.fillStyle = '#0a0a0a';
        ctx.font = '900 12px "Geist Mono", monospace';
        ctx.fillText('SENSOR pH (AOUT)', mcuX - 490, mcuY - 78);

        // Wire 2: Right to Relé 5V (Green)
        ctx.strokeStyle = '#3ecf8e';
        ctx.beginPath();
        ctx.moveTo(mcuX + 120, mcuY);
        ctx.lineTo(mcuX + 260, mcuY);
        ctx.lineTo(mcuX + 260, mcuY - 60);
        ctx.lineTo(mcuX + 420, mcuY - 60);
        ctx.stroke();

        ctx.fillStyle = '#3ecf8e';
        ctx.fillRect(mcuX + 420, mcuY - 90, 140, 55);
        ctx.fillStyle = '#0a0a0a';
        ctx.font = '900 12px "Geist Mono", monospace';
        ctx.fillText('RELÉ 5V IRRIG.', mcuX + 490, mcuY - 58);

        // Wire 3: Bottom to Turbidez (Info Blue)
        ctx.strokeStyle = '#5b9dff';
        ctx.beginPath();
        ctx.moveTo(mcuX, mcuY + 140);
        ctx.lineTo(mcuX, mcuY + 200);
        ctx.lineTo(mcuX - 300, mcuY + 200);
        ctx.stroke();

        ctx.fillStyle = '#ededed';
        ctx.fillRect(mcuX - 440, mcuY + 175, 140, 50);
        ctx.fillStyle = '#0a0a0a';
        ctx.font = '900 12px "Geist Mono", monospace';
        ctx.fillText('TURBIDEZ (ADC)', mcuX - 370, mcuY + 205);

        ctx.textAlign = 'left';
        ctx.restore();
      }

      // SCENE 4: Conexão Física Real (WebSerial USB & Telemetria)
      else if (curScene.id === 4) {
        // Dual View: Left Serial USB Console, Right Live Telemetry Card
        ctx.save();
        // Serial Console Box
        ctx.fillStyle = '#090b10';
        ctx.strokeStyle = 'rgba(91, 157, 255, 0.4)';
        ctx.strokeRect(w / 2 - 550, 280, 520, 240);
        ctx.fillRect(w / 2 - 550, 280, 520, 240);

        ctx.font = '700 13px "Geist Mono", monospace';
        ctx.fillStyle = '#ededed';
        ctx.fillText('>_ WEBSERIAL USB (115200 BAUD) // MONITOR SERIAL', w / 2 - 520, 315);
        ctx.fillStyle = '#888888';
        ctx.font = '12px "Geist Mono", monospace';
        ctx.fillText(`{"timestamp": "${new Date().toISOString()}"}`, w / 2 - 520, 345);
        ctx.fillText(`{"device": "esp32_greenhouse_01", "rssi": -57}`, w / 2 - 520, 375);
        ctx.fillText(`{"ph": 6.9, "temp": 23.3, "turbidez_ntu": 1.6}`, w / 2 - 520, 405);
        ctx.fillText(`{"umid_solo": 41.7, "rele_irrigacao": "LIGADO"}`, w / 2 - 520, 435);
        ctx.fillStyle = '#3ecf8e';
        ctx.fillText(`✓ BUFFER: 27 PACOTES RECEBIDOS EM TEMPO REAL`, w / 2 - 520, 475);

        // Right Telemetry KPI Cards
        ctx.fillStyle = '#0e1424';
        ctx.strokeStyle = '#3ecf8e';
        ctx.strokeRect(w / 2 + 30, 280, 520, 240);
        ctx.fillRect(w / 2 + 30, 280, 520, 240);

        ctx.font = '700 14px "Geist", sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.fillText('ECOSSISTEMA IOT // GÊMEO DIGITAL VIVO', w / 2 + 60, 315);

        // KPI mini boxes
        ctx.fillStyle = 'rgba(62, 207, 142, 0.12)';
        ctx.fillRect(w / 2 + 60, 340, 210, 60);
        ctx.fillStyle = '#3ecf8e';
        ctx.font = '900 24px "Geist Mono", monospace';
        ctx.fillText('6.9 pH', w / 2 + 80, 380);

        ctx.fillStyle = 'rgba(91, 157, 255, 0.12)';
        ctx.fillRect(w / 2 + 300, 340, 210, 60);
        ctx.fillStyle = '#ededed';
        ctx.font = '900 24px "Geist Mono", monospace';
        ctx.fillText('23.3 °C', w / 2 + 320, 380);

        ctx.fillStyle = '#ffffff';
        ctx.font = '12px "Geist Mono", monospace';
        ctx.fillText('FSM: ESTAVEL_PRONTO | ATUADOR: LIGADO', w / 2 + 60, 440);
        ctx.fillStyle = '#f59e0b';
        ctx.fillText('BILL OF MATERIALS: R$ 68,50 (MERCADO LIVRE / FILIPEFLOP)', w / 2 + 60, 475);

        ctx.restore();
      }

      // SCENE 5: Gran Finale & Call to Action
      else if (curScene.id === 5) {
        // Massive glowing Logo & Call to Action
        ctx.save();
        ctx.textAlign = 'center';

        // Glowing emblem
        ctx.shadowColor = '#3ecf8e';
        ctx.shadowBlur = 24;
        ctx.font = '900 52px "Geist", sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.fillText('PARVUS INTELLIGENCE', w / 2, 340);
        ctx.shadowBlur = 0;

        ctx.font = '700 20px "Geist Mono", monospace';
        ctx.fillStyle = '#3ecf8e';
        ctx.fillText('AUTONOMOUS AI CODE & HARDWARE SYNTHESIS', w / 2, 385);

        ctx.font = '16px "Geist", sans-serif';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(
          `STARTER R$ ${PRICING_CONFIG.starter.priceMonthly}/MÊS // PRO BUILDER R$ ${PRICING_CONFIG.pro.priceMonthly}/MÊS // STUDIO LAB R$ ${PRICING_CONFIG.studio.priceMonthly}/MÊS`,
          w / 2,
          440
        );

        // Big CTA Pill Button
        ctx.fillStyle = '#3ecf8e';
        ctx.shadowColor = 'rgba(62, 207, 142, 0.35)';
        ctx.shadowBlur = 20;
        ctx.fillRect(w / 2 - 240, 475, 480, 60);
        ctx.shadowBlur = 0;

        ctx.font = '900 20px "Geist", sans-serif';
        ctx.fillStyle = '#0a0a0a';
        ctx.fillText('CONSTRUA AGORA: PARVUSINTELLIGENCE.COM', w / 2, 513);

        ctx.textAlign = 'left';
        ctx.restore();
      }

      // 6. BOTTOM CINEMATIC TYPOGRAPHY (OVERLAY TEXT)
      ctx.save();
      ctx.textAlign = 'center';

      // Tag pill
      ctx.font = '800 12px "Geist Mono", monospace';
      ctx.fillStyle = '#3ecf8e';
      ctx.fillText(`[ ${curScene.tag} ]`, w / 2, 700);

      // Kinetic Headline
      ctx.font = '900 36px "Geist", sans-serif';
      ctx.shadowColor = 'rgba(91, 157, 255, 0.45)';
      ctx.shadowBlur = 16;
      ctx.fillStyle = '#ffffff';
      ctx.fillText(curScene.headline, w / 2, 760);
      ctx.shadowBlur = 0;

      // Subheadline
      ctx.font = '500 18px "Geist", sans-serif';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(curScene.subheadline, w / 2, 810);

      // Subtitles Bar (Live karaoke narration subtitle)
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(w / 2 - 600, 860, 1200, 60);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.strokeRect(w / 2 - 600, 860, 1200, 60);

      ctx.font = '500 15px "Geist Mono", monospace';
      ctx.fillStyle = '#3ecf8e';
      ctx.fillText(`🎙️ "${curScene.narration}"`, w / 2, 897);

      ctx.textAlign = 'left';
      ctx.restore();

      // 7. Timeline Progress Bar at very bottom
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.fillRect(60, h - 30, w - 120, 6);

      const progWidth = ((localCurrentTime / TOTAL_DURATION) * (w - 120));
      const progGrad = ctx.createLinearGradient(60, 0, 60 + progWidth, 0);
      progGrad.addColorStop(0, 'var(--ok)');
      progGrad.addColorStop(1, 'var(--fg-1)');
      ctx.fillStyle = progGrad;
      ctx.fillRect(60, h - 30, progWidth, 6);
      ctx.restore();

      animationFrameRef.current = requestAnimationFrame(renderFrame);
    };

    animationFrameRef.current = requestAnimationFrame(renderFrame);

    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [isOpen, isPlaying]);

  // Video Recording Engine (Native WebM/MP4 download)
  const startRecording = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    try {
      initAudio();
      recordedChunksRef.current = [];
      const stream = canvas.captureStream(30); // 30 FPS

      const options: MediaRecorderOptions = {
        mimeType: 'video/webm;codecs=vp9'
      };

      if (!MediaRecorder.isTypeSupported(options.mimeType!)) {
        options.mimeType = 'video/webm';
      }

      const recorder = new MediaRecorder(stream, options);
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          recordedChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `PARVUS_INTELLIGENCE_TEASER_CINEMATICO_${Date.now()}.webm`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setIsRecording(false);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);

      // Start video from 0
      setCurrentTime(0);
      setIsPlaying(true);
    } catch (err) {
      console.error("Falha ao iniciar gravador:", err);
      alert("Seu navegador não suporta a gravação de canvas direta. Tente no Google Chrome ou Edge.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  const togglePlay = () => {
    initAudio();
    if (!isPlaying && currentTime >= TOTAL_DURATION) {
      setCurrentTime(0);
    }
    setIsPlaying(!isPlaying);
  };

  const restartVideo = () => {
    initAudio();
    setCurrentTime(0);
    setIsPlaying(true);
    speakScene(0);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--overlay)] backdrop-blur-2xl p-2 sm:p-6 animate-in fade-in duration-300">
      <div className="relative w-full max-w-6xl bg-[var(--code-bg)] border border-[var(--fg-1)]/30 rounded-lg overflow-hidden  flex flex-col">
        
        {/* Top bar control */}
        <div className="h-14 border-b border-[var(--line-1)] bg-[var(--bg-2)] px-4 sm:px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-[var(--ok)] animate-pulse"></div>
            <span className="text-[var(--fg-1)] font-extrabold  tracking-wider text-xs sm:text-sm font-sans flex items-center gap-2">
              <Sparkles size={16} className="text-[var(--ok)]" />
              PARVUS CINEMA STUDIO // TEASER OFICIAL 4K
            </span>
            <span className="hidden md:inline text-xs bg-[var(--fg-1)]/10 text-[var(--fg-1)] border border-[var(--fg-1)]/30 px-2 py-0.5 rounded font-mono font-bold">
              60s ULTRA-CINEMÁTICO
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={isRecording ? stopRecording : startRecording}
              className={`px-3 sm:px-4 py-1.5 rounded-xl text-xs font-black  tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
                isRecording 
                  ? 'bg-red-500 text-white animate-pulse ' 
                  : 'bg-gradient-to-r from-[var(--ok)] to-[var(--fg-1)] text-black hover:brightness-110 '
              }`}
              title="Gravar vídeo e baixar em arquivo .webm / .mp4"
            >
              <Video size={14} />
              <span>{isRecording ? 'Parar & Baixar' : 'Gravar Vídeo'}</span>
            </button>

            <button 
              onClick={onClose}
              className="p-2 text-[var(--fg-2)] hover:text-[var(--fg-1)] hover:bg-[var(--bg-3)] rounded-xl transition-colors cursor-pointer"
              title="Fechar Studio"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Canvas Display Viewport (16:9 Aspect Ratio) */}
        <div className="relative w-full aspect-video bg-black flex items-center justify-center overflow-hidden">
          <canvas
            ref={canvasRef}
            width={1920}
            height={1080}
            className="w-full h-full object-contain"
          />

          {/* Overlay play button when paused */}
          {!isPlaying && currentTime === 0 && (
            <div className="absolute inset-0 bg-[var(--overlay)] backdrop-blur-sm flex flex-col items-center justify-center gap-4 cursor-pointer" onClick={togglePlay}>
              <div className="w-20 h-20 rounded-full bg-[var(--ok)] text-black flex items-center justify-center pl-1  hover:scale-110 transition-transform">
                <Play size={36} fill="black" />
              </div>
              <p className="text-[var(--fg-1)] font-black text-sm  tracking-normal font-sans">
                INICIAR APRESENTAÇÃO CINEMÁTICA COM ÁUDIO
              </p>
            </div>
          )}
        </div>

        {/* Bottom Playback & Timeline Controls */}
        <div className="p-4 bg-[var(--bg-2)] border-t border-[var(--line-1)] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={togglePlay}
              className="w-10 h-10 rounded-xl bg-[var(--bg-3)] hover:bg-[var(--ok)] hover:text-black text-white flex items-center justify-center transition-all cursor-pointer"
              title={isPlaying ? "Pausar" : "Reproduzir"}
            >
              {isPlaying ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}
            </button>

            <button
              onClick={restartVideo}
              className="w-10 h-10 rounded-xl bg-[var(--bg-2)] hover:bg-white/15 text-[var(--fg-2)] flex items-center justify-center transition-all cursor-pointer"
              title="Reiniciar Vídeo"
            >
              <RotateCcw size={16} />
            </button>

            <button
              onClick={() => {
                setIsMuted(!isMuted);
                if (window.speechSynthesis) window.speechSynthesis.cancel();
              }}
              className="w-10 h-10 rounded-xl bg-[var(--bg-2)] hover:bg-white/15 text-[var(--fg-2)] flex items-center justify-center transition-all cursor-pointer"
              title={isMuted ? "Ativar Áudio e Voz" : "Mutar Áudio"}
            >
              {isMuted ? <VolumeX size={16} className="text-[var(--err)]" /> : <Volume2 size={16} className="text-[var(--ok)]" />}
            </button>

            <div className="text-xs font-mono text-[var(--fg-2)]">
              <span className="text-[var(--ok)] font-bold">{Math.floor(currentTime)}s</span> / {TOTAL_DURATION}s
            </div>
          </div>

          {/* Current Scene Badge */}
          <div className="hidden sm:flex items-center gap-2 text-xs font-mono bg-[var(--bg-2)] px-3 py-1.5 rounded-xl border border-[var(--line-1)]">
            <span className="text-[var(--fg-3)]">CENA {activeScene.id}/5:</span>
            <span className="text-[var(--fg-1)] font-bold">{activeScene.tag}</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] text-[var(--fg-2)]">Pronto para Reels, TikTok, YouTube & Pitch</span>
          </div>
        </div>

      </div>
    </div>
  );
}
