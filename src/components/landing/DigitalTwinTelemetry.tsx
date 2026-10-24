import React, { useState, useEffect, useMemo } from 'react';
import { Activity, Radio, AlertTriangle, ShieldCheck, Cpu, Sliders, Zap, Check, Lock, Sparkles } from 'lucide-react';

interface TelemetryPoint {
  time: string;
  weight: number;
  millivolts: number;
}

export const DigitalTwinTelemetry: React.FC<{ onUnlockPlan: () => void }> = ({ onUnlockPlan }) => {
  const [weight, setWeight] = useState(148);
  const [hasVibration, setHasVibration] = useState(true);
  const [history, setHistory] = useState<TelemetryPoint[]>(() => {
    return Array.from({ length: 14 }).map((_, i) => ({
      time: `${12 + i}:00`,
      weight: 148,
      millivolts: 3.7
    }));
  });

  // Calculate millivolts with optional physical vibration noise
  const calculatedMv = useMemo(() => {
    const baseMv = (weight / 500) * 12.5;
    const noise = hasVibration ? (Math.random() - 0.5) * 0.42 : 0;
    return Math.max(0, Number((baseMv + noise).toFixed(2)));
  }, [weight, hasVibration]);

  const isOverloaded = weight > 400;

  // Update telemetry history dynamically
  useEffect(() => {
    const now = new Date();
    const timeStr = `${now.getMinutes()}:${String(now.getSeconds()).padStart(2, '0')}`;
    setHistory(prev => {
      const next = [...prev.slice(-15), { time: timeStr, weight, millivolts: calculatedMv }];
      return next;
    });
  }, [weight, calculatedMv]);

  // Periodic subtle fluctuation when vibration is on
  useEffect(() => {
    if (!hasVibration) return;
    const interval = setInterval(() => {
      setHistory(prev => {
        const last = prev[prev.length - 1] || { weight, millivolts: calculatedMv };
        const jitter = (Math.random() - 0.5) * 1.5;
        const now = new Date();
        const timeStr = `${now.getMinutes()}:${String(now.getSeconds()).padStart(2, '0')}`;
        return [...prev.slice(-15), {
          time: timeStr,
          weight: Math.max(0, Math.min(500, Number((weight + jitter).toFixed(1)))),
          millivolts: Math.max(0, Number((calculatedMv + jitter * 0.025).toFixed(2)))
        }];
      });
    }, 1200);
    return () => clearInterval(interval);
  }, [hasVibration, weight, calculatedMv]);

  // SVG Chart path calculation
  const chartWidth = 520;
  const chartHeight = 180;
  const padding = 20;

  const pointsString = useMemo(() => {
    if (history.length === 0) return '';
    return history.map((pt, idx) => {
      const x = padding + (idx / (history.length - 1 || 1)) * (chartWidth - padding * 2);
      const y = chartHeight - padding - (pt.weight / 500) * (chartHeight - padding * 2);
      return `${x},${y}`;
    }).join(' ');
  }, [history]);

  return (
    <section id="gemeo-digital" className="py-24 bg-[#070A0F] text-white relative overflow-hidden border-t border-white/[0.08]">
      {/* Background glow ambiance */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-gradient-to-r from-sky-500/10 via-slate-800/10 to-transparent blur-[160px] pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-14">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-bold bg-sky-400/10 text-sky-300 border border-sky-400/20 mb-4">
              <Radio size={14} className="animate-pulse text-sky-400" />
              TELEMETRIA INDUSTRIAL EM TEMPO REAL // AMBIENTE DE SIMULAÇÃO
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-display text-white mb-4">
              Gêmeo Digital &amp; Monitor de Telemetria ao Vivo
            </h2>
            <p className="text-base sm:text-lg text-slate-400 leading-relaxed font-sans">
              Na Parvus Intelligence sua equipe valida e estressa o comportamento físico do circuito via simulação e WebSerial antes de enviar para a montagem de bancada. Ajuste a carga e observe os sensores responderem instantaneamente.
            </p>
          </div>

          <div className="mt-6 md:mt-0">
            <button
              onClick={onUnlockPlan}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-mono text-xs font-bold border border-white/20 transition-all cursor-pointer"
            >
              <Lock size={14} className="text-sky-400" />
              SOLICITAR ACESSO CORPORATIVO
            </button>
          </div>
        </div>

        {/* Interactive Dual Stage: Left Digital Twin / Right Telemetry Monitor */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* ================================================================= */}
          {/* LEFT: GÊMEO DIGITAL DA BALANÇA INDUSTRIAL                         */}
          {/* ================================================================= */}
          <div className="lg:col-span-5 bg-[#0E131D]/80 border border-white/[0.08] rounded-3xl p-6 sm:p-7 backdrop-blur-2xl flex flex-col justify-between shadow-2xl relative">
            <div>
              {/* Header */}
              <div className="flex items-center justify-between pb-4 border-b border-white/[0.06] mb-6">
                <div className="flex items-center gap-2.5">
                  <Cpu size={16} className="text-sky-400" />
                  <span className="text-xs font-mono font-bold tracking-wider text-white">
                    GÊMEO DIGITAL // CELULA DE CARGA &amp; PONTE DE TENSÃO
                  </span>
                </div>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  ESTADO: SINCRONIZADO
                </span>
              </div>

              {/* 3D Isometric-Style SVG Scale Hardware Representation */}
              <div className="relative w-full h-52 bg-black/40 rounded-2xl border border-white/[0.05] p-3 flex items-center justify-center mb-6 overflow-hidden">
                <svg viewBox="0 0 360 200" fill="none" className="w-full h-full select-none">
                  {/* Base Platform Stand */}
                  <rect x="50" y="140" width="260" height="25" rx="4" fill="#0A0E17" stroke="#334155" strokeWidth="1.5" />
                  <rect x="70" y="165" width="30" height="15" rx="2" fill="#070A0F" />
                  <rect x="260" y="165" width="30" height="15" rx="2" fill="#070A0F" />

                  {/* Strain Gauge Load Cell Bar (HX711 Bridge) */}
                  <rect x="130" y="115" width="100" height="25" rx="3" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.2" />
                  <circle cx="150" cy="127" r="4" fill="#38BDF8" />
                  <circle cx="210" cy="127" r="4" fill="#38BDF8" />
                  <text x="180" y="131" fill="#94A3B8" fontSize="8" fontWeight="bold" fontFamily="monospace" textAnchor="middle">HX711 BRIDGE</text>

                  {/* Weighing Tray Plate (Dynamically moves slightly down with load) */}
                  {(() => {
                    const displacement = (weight / 500) * 12;
                    return (
                      <g transform={`translate(0, ${displacement})`} className="transition-transform duration-100">
                        {/* Tray Plate */}
                        <polygon points="40,85 100,50 320,50 260,85" fill="#1E293B" stroke="#475569" strokeWidth="1.5" />
                        <rect x="40" y="85" width="220" height="12" rx="2" fill="#0F172A" stroke="#334155" strokeWidth="1" />
                        
                        {/* Material Box on scale with weight scale */}
                        <g transform="translate(130, 20)">
                          <rect x="0" y="0" width="80" height="45" rx="3" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.5" />
                          <text x="40" y="24" fill="#FFFFFF" fontSize="11" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
                            {weight} kg
                          </text>
                          <text x="40" y="36" fill="#38BDF8" fontSize="7" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
                            CARGA ATIVA
                          </text>
                        </g>
                      </g>
                    );
                  })()}

                  {/* Status Indicator on Scale Base */}
                  <circle 
                    cx="290" 
                    cy="152" 
                    r="5" 
                    fill={isOverloaded ? "#EF4444" : "#10B981"} 
                    className="animate-pulse"
                  />
                  <text x="278" y="155" fill="#94A3B8" fontSize="8" fontFamily="monospace" textAnchor="end">
                    {isOverloaded ? "OVERLOAD" : "NORMAL"}
                  </text>
                </svg>
              </div>

              {/* Interactive Controls */}
              <div className="space-y-4">
                {/* Weight Slider */}
                <div>
                  <div className="flex items-center justify-between text-xs font-mono mb-2">
                    <span className="text-slate-400">Pressão na Célula de Carga:</span>
                    <span className="text-white font-extrabold text-sm">{weight} kg</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="500"
                    step="1"
                    value={weight}
                    onChange={(e) => setWeight(parseInt(e.target.value, 10))}
                    className="w-full accent-sky-400 cursor-pointer h-2 bg-zinc-800 rounded-lg"
                  />
                  <div className="flex justify-between text-[10px] font-mono text-slate-500 mt-1">
                    <span>0 kg (Tara)</span>
                    <span>250 kg (Médio)</span>
                    <span className="text-rose-400 font-bold">500 kg (Máx)</span>
                  </div>
                </div>

                {/* Quick Presets */}
                <div className="flex flex-wrap gap-2 pt-1">
                  {[
                    { label: '0 kg (Tara)', val: 0 },
                    { label: '125 kg (Lote)', val: 125 },
                    { label: '350 kg (Alto)', val: 350 },
                    { label: '460 kg (Sobrecarga)', val: 460 }
                  ].map(preset => (
                    <button
                      key={preset.label}
                      onClick={() => setWeight(preset.val)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-mono transition-all cursor-pointer ${
                        weight === preset.val
                          ? 'bg-white text-black font-bold'
                          : 'bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                {/* Vibration Noise Toggle */}
                <div className="flex items-center justify-between pt-3 border-t border-white/[0.05]">
                  <div className="flex items-center gap-2">
                    <Sliders size={14} className="text-sky-400" />
                    <span className="text-xs font-mono text-slate-300">Ruído Mecânico / Vibração</span>
                  </div>
                  <button
                    onClick={() => setHasVibration(!hasVibration)}
                    className={`px-3 py-1 rounded-lg font-mono text-[11px] font-bold transition-all cursor-pointer ${
                      hasVibration
                        ? 'bg-sky-400/20 text-sky-300 border border-sky-400/30'
                        : 'bg-white/5 text-slate-500 border border-white/10'
                    }`}
                  >
                    {hasVibration ? 'ATIVO (JITTER ±0.4 mV)' : 'DESLIGADO'}
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Note */}
            <div className="mt-6 pt-4 border-t border-white/[0.05] text-[10px] font-mono text-slate-400">
              Célula de carga modelo CZL601 • Deformação calculada: {((weight / 500) * 0.85).toFixed(2)} mm
            </div>
          </div>

          {/* ================================================================= */}
          {/* RIGHT: PAINEL DE TELEMETRIA EM TEMPO REAL                         */}
          {/* ================================================================= */}
          <div className="lg:col-span-7 bg-[#0E131D]/80 border border-white/[0.08] rounded-3xl p-6 sm:p-7 backdrop-blur-2xl flex flex-col justify-between shadow-2xl relative">
            <div>
              {/* Telemetry Header */}
              <div className="flex items-center justify-between pb-4 border-b border-white/[0.06] mb-6">
                <div className="flex items-center gap-2.5">
                  <Activity size={16} className="text-emerald-400" />
                  <span className="text-xs font-mono font-bold tracking-wider text-white">
                    IOT TELEMETRY MONITOR // TEMPO REAL
                  </span>
                </div>
                <div className="flex items-center gap-2 font-mono text-[10px] text-slate-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <span>BROKER: parvus.mqtt.internal:1883</span>
                </div>
              </div>

              {/* Overload Alert Banner */}
              {isOverloaded ? (
                <div className="mb-6 p-3 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-300 flex items-center justify-between animate-pulse">
                  <div className="flex items-center gap-2.5 text-xs font-mono font-bold">
                    <AlertTriangle size={16} className="text-rose-400 shrink-0" />
                    <span>ALERTA: SOBRECARGA CRÍTICA ({weight} kg &gt; 400 kg) — RELÉ DISPARADO!</span>
                  </div>
                  <span className="text-[10px] font-mono bg-rose-500 text-black px-2 py-0.5 rounded font-extrabold">
                    INTERTRAVAMENTO
                  </span>
                </div>
              ) : (
                <div className="mb-6 p-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 flex items-center justify-between text-xs font-mono">
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={15} className="text-emerald-400" />
                    <span>SISTEMA NOMINAL // TELEMETRIA DENTRO DOS PARÂMETROS SEGUROS</span>
                  </div>
                  <span className="text-[10px] text-slate-400">TAXA: 10 HZ</span>
                </div>
              )}

              {/* Metric Cards Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                <div className="p-3.5 rounded-xl bg-black/40 border border-white/[0.05]">
                  <span className="text-[10px] font-mono text-slate-400 uppercase">Massa Ativa</span>
                  <div className="text-xl font-bold font-mono text-white mt-1">{weight} <span className="text-xs text-slate-400">kg</span></div>
                  <span className="text-[9px] font-mono text-slate-500">Precisão: ±0.05%</span>
                </div>
                <div className="p-3.5 rounded-xl bg-black/40 border border-white/[0.05]">
                  <span className="text-[10px] font-mono text-slate-400 uppercase">Ponte Wheatstone</span>
                  <div className="text-xl font-bold font-mono text-sky-400 mt-1">{calculatedMv} <span className="text-xs text-slate-400">mV</span></div>
                  <span className="text-[9px] font-mono text-slate-500">Amp: HX711 128x</span>
                </div>
                <div className="p-3.5 rounded-xl bg-black/40 border border-white/[0.05]">
                  <span className="text-[10px] font-mono text-slate-400 uppercase">Sinal RSSI</span>
                  <div className="text-xl font-bold font-mono text-emerald-400 mt-1">-56 <span className="text-xs text-slate-400">dBm</span></div>
                  <span className="text-[9px] font-mono text-emerald-500">Excelente</span>
                </div>
                <div className="p-3.5 rounded-xl bg-black/40 border border-white/[0.05]">
                  <span className="text-[10px] font-mono text-slate-400 uppercase">Estado Relé</span>
                  <div className={`text-xl font-bold font-mono mt-1 ${isOverloaded ? 'text-rose-400' : 'text-slate-400'}`}>
                    {isOverloaded ? 'ATIVADO' : 'DESLIGADO'}
                  </div>
                  <span className="text-[9px] font-mono text-slate-500">Carga 220V</span>
                </div>
              </div>

              {/* Live SVG Graph Waveform */}
              <div className="bg-black/50 border border-white/[0.06] rounded-2xl p-4">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pb-2 mb-2 border-b border-white/[0.04]">
                  <span>OSCILOSCÓPIO VIRTUAL (PESO vs TEMPO)</span>
                  <span className="text-sky-400">ATUALIZAÇÃO: INSTANTÂNEA</span>
                </div>

                <div className="w-full h-36">
                  <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-full overflow-visible">
                    {/* Horizontal Grid lines */}
                    <line x1={padding} y1={padding} x2={chartWidth - padding} y2={padding} stroke="rgba(255,255,255,0.05)" />
                    <line x1={padding} y1={chartHeight / 2} x2={chartWidth - padding} y2={chartHeight / 2} stroke="rgba(255,255,255,0.05)" />
                    <line x1={padding} y1={chartHeight - padding} x2={chartWidth - padding} y2={chartHeight - padding} stroke="rgba(255,255,255,0.08)" />

                    {/* Critical Threshold line (400kg) */}
                    {(() => {
                      const criticalY = chartHeight - padding - (400 / 500) * (chartHeight - padding * 2);
                      return (
                        <g>
                          <line x1={padding} y1={criticalY} x2={chartWidth - padding} y2={criticalY} stroke="#EF4444" strokeDasharray="4 3" strokeWidth="1" opacity="0.6" />
                          <text x={chartWidth - padding} y={criticalY - 4} fill="#EF4444" fontSize="8" fontFamily="monospace" textAnchor="end">LIMITE: 400 KG</text>
                        </g>
                      );
                    })()}

                    {/* Telemetry Polyline */}
                    <polyline
                      fill="none"
                      stroke={isOverloaded ? "#EF4444" : "#38BDF8"}
                      strokeWidth="2.5"
                      points={pointsString}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    {/* Current point highlight */}
                    {history.length > 0 && (() => {
                      const last = history[history.length - 1];
                      const cx = chartWidth - padding;
                      const cy = chartHeight - padding - (last.weight / 500) * (chartHeight - padding * 2);
                      return (
                        <circle
                          cx={cx}
                          cy={cy}
                          r="5"
                          fill={isOverloaded ? "#EF4444" : "#38BDF8"}
                          className="animate-ping"
                        />
                      );
                    })()}
                  </svg>
                </div>
              </div>
            </div>

            {/* Bottom Payload Preview */}
            <div className="mt-6 pt-3 border-t border-white/[0.05] flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span className="truncate">MQTT PAYLOAD: {`{"peso_kg": ${weight}, "tensao_mv": ${calculatedMv}, "rele": ${isOverloaded ? 1 : 0}}`}</span>
              <span className="text-emerald-400 shrink-0 ml-2">QoS: 1 (ACK)</span>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
