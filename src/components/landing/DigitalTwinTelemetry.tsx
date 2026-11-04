import React, { useState, useEffect, useMemo } from 'react';
import { Activity, AlertTriangle, ShieldCheck, Radio } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { StatusDot } from '../ui/StatusDot';

interface TelemetryPoint {
  time: string;
  weight: number;
  millivolts: number;
}

export const DigitalTwinTelemetry: React.FC<{ onUnlockPlan: () => void }> = () => {
  const [weight, setWeight] = useState(148);
  const [hasVibration, setHasVibration] = useState(true);
  const [history, setHistory] = useState<TelemetryPoint[]>(() => {
    return Array.from({ length: 14 }).map((_, i) => ({
      time: `${12 + i}:00`,
      weight: 148,
      millivolts: 3.7
    }));
  });

  const calculatedMv = useMemo(() => {
    const baseMv = (weight / 500) * 12.5;
    const noise = hasVibration ? (Math.random() - 0.5) * 0.42 : 0;
    return Math.max(0, Number((baseMv + noise).toFixed(2)));
  }, [weight, hasVibration]);

  const isOverloaded = weight > 400;

  useEffect(() => {
    const now = new Date();
    const timeStr = `${now.getMinutes()}:${String(now.getSeconds()).padStart(2, '0')}`;
    setHistory(prev => {
      return [...prev.slice(-15), { time: timeStr, weight, millivolts: calculatedMv }];
    });
  }, [weight, calculatedMv]);

  useEffect(() => {
    if (!hasVibration) return;
    const interval = setInterval(() => {
      setHistory(prev => {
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

  const chartWidth = 520;
  const chartHeight = 130;
  const padding = 16;

  const pointsString = useMemo(() => {
    if (history.length === 0) return '';
    const minVal = 0;
    const maxVal = 500;
    const effectiveWidth = chartWidth - padding * 2;
    const effectiveHeight = chartHeight - padding * 2;

    return history.map((pt, idx) => {
      const x = padding + (idx / Math.max(1, history.length - 1)) * effectiveWidth;
      const normalizedY = (pt.weight - minVal) / (maxVal - minVal);
      const y = chartHeight - padding - normalizedY * effectiveHeight;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
  }, [history]);

  return (
    <section className="py-24 bg-[var(--bg-0)] text-[var(--fg-1)] border-t border-[var(--line-1)]">
      <div className="max-w-[1080px] mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <Badge variant="neutral" size="sm" className="mb-4">
            <Radio size={13} className="mr-1" />
            Gêmeo digital e telemetria
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--fg-1)] mb-4">
            Validação de telemetria em tempo real
          </h2>
          <p className="text-base text-[var(--fg-2)] leading-relaxed">
            Interaja com a célula de carga virtual abaixo e observe a reação do firmware, cálculo de tensão e intertravamento de segurança.
          </p>
        </div>

        {/* 2 Columns: Controls + Live Telemetry */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Controls */}
          <div className="lg:col-span-5 p-6 rounded-lg bg-[var(--bg-1)] border border-[var(--line-1)] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-[var(--line-1)] mb-6">
                <span className="text-xs font-mono font-medium text-[var(--fg-2)]">
                  Célula de carga virtual
                </span>
                <span className="text-xs font-mono text-[var(--fg-3)]">
                  HX711 · 24-bit ADC
                </span>
              </div>

              {/* Slider */}
              <div className="mb-6">
                <div className="flex justify-between text-xs font-mono mb-2">
                  <span className="text-[var(--fg-3)]">Massa simulada</span>
                  <span className="font-semibold text-[var(--fg-1)] tabular-nums">{weight} kg</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="500"
                  value={weight}
                  onChange={(e) => setWeight(Number(e.target.value))}
                  className="w-full h-1.5 bg-[var(--bg-3)] rounded-lg appearance-none cursor-pointer accent-[var(--fg-1)]"
                />
                <div className="flex justify-between text-xs font-mono text-[var(--fg-4)] mt-1.5">
                  <span>0 kg</span>
                  <span className="text-[var(--err)]">400 kg (limiar)</span>
                  <span>500 kg</span>
                </div>
              </div>

              {/* Vibration Toggle */}
              <div className="flex items-center justify-between p-3 rounded-md bg-[var(--bg-2)] border border-[var(--line-1)] mb-4">
                <span className="text-xs text-[var(--fg-2)]">Simular vibração mecânica de piso</span>
                <input
                  type="checkbox"
                  checked={hasVibration}
                  onChange={(e) => setHasVibration(e.target.checked)}
                  className="accent-[var(--fg-1)] cursor-pointer"
                />
              </div>
            </div>

            <div className="text-xs text-[var(--fg-3)] leading-relaxed pt-4 border-t border-[var(--line-1)]">
              Mapeamento de hardware: HX711 conectada aos pinos GPIO 19 (DT) e GPIO 21 (SCK).
            </div>
          </div>

          {/* Telemetry Display */}
          <div className="lg:col-span-7 p-6 rounded-lg bg-[var(--bg-1)] border border-[var(--line-1)] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-[var(--line-1)] mb-5">
                <div className="flex items-center gap-2">
                  <Activity size={14} className="text-[var(--fg-2)]" />
                  <span className="text-xs font-mono font-medium text-[var(--fg-1)]">
                    Telemetria IoT em tempo real
                  </span>
                </div>
                <div className="flex items-center gap-1.5 font-mono text-xs text-[var(--fg-3)]">
                  <StatusDot status={isOverloaded ? 'err' : 'ok'} />
                  <span>{isOverloaded ? 'Sobrecarga' : 'Nominal'}</span>
                </div>
              </div>

              {/* Banner */}
              {isOverloaded ? (
                <div className="mb-5 p-3 rounded-md bg-[var(--err-bg)] border border-[var(--err-line)] text-[var(--err)] flex items-center justify-between text-xs font-mono">
                  <div className="flex items-center gap-2">
                    <AlertTriangle size={14} className="shrink-0" />
                    <span>Sobrecarga crítica ({weight} kg &gt; 400 kg) — relé disparado</span>
                  </div>
                  <Badge variant="err" size="sm">Corte ativo</Badge>
                </div>
              ) : (
                <div className="mb-5 p-3 rounded-md bg-[var(--bg-2)] border border-[var(--line-1)] text-[var(--fg-2)] flex items-center justify-between text-xs font-mono">
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={14} className="text-[var(--ok)]" />
                    <span>Operação segura · Dentro dos limites de projeto</span>
                  </div>
                  <span className="text-[var(--fg-3)]">10 Hz</span>
                </div>
              )}

              {/* Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-5 font-mono">
                <div className="p-3 rounded-md bg-[var(--bg-2)] border border-[var(--line-1)]">
                  <div className="text-xs text-[var(--fg-3)]">Massa</div>
                  <div className="text-lg font-semibold text-[var(--fg-1)] tabular-nums">{weight} kg</div>
                </div>
                <div className="p-3 rounded-md bg-[var(--bg-2)] border border-[var(--line-1)]">
                  <div className="text-xs text-[var(--fg-3)]">Tensão ADC</div>
                  <div className="text-lg font-semibold text-[var(--fg-1)] tabular-nums">{calculatedMv} mV</div>
                </div>
                <div className="p-3 rounded-md bg-[var(--bg-2)] border border-[var(--line-1)]">
                  <div className="text-xs text-[var(--fg-3)]">Sinal RSSI</div>
                  <div className="text-lg font-semibold text-[var(--fg-1)] tabular-nums">-56 dBm</div>
                </div>
                <div className="p-3 rounded-md bg-[var(--bg-2)] border border-[var(--line-1)]">
                  <div className="text-xs text-[var(--fg-3)]">Relé corte</div>
                  <div className={`text-lg font-semibold tabular-nums ${isOverloaded ? 'text-[var(--err)]' : 'text-[var(--fg-3)]'}`}>
                    {isOverloaded ? 'Aberto' : 'Fechado'}
                  </div>
                </div>
              </div>

              {/* Clean Waveform */}
              <div className="bg-[var(--bg-0)] border border-[var(--line-1)] rounded-md p-3">
                <div className="w-full h-28">
                  <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-full overflow-visible">
                    <line x1={padding} y1={padding} x2={chartWidth - padding} y2={padding} stroke="var(--line-1)" />
                    <line x1={padding} y1={chartHeight / 2} x2={chartWidth - padding} y2={chartHeight / 2} stroke="var(--line-1)" />
                    <line x1={padding} y1={chartHeight - padding} x2={chartWidth - padding} y2={chartHeight - padding} stroke="var(--line-1)" />

                    {/* Limit threshold line (400kg) */}
                    {(() => {
                      const criticalY = chartHeight - padding - (400 / 500) * (chartHeight - padding * 2);
                      return (
                        <g>
                          <line x1={padding} y1={criticalY} x2={chartWidth - padding} y2={criticalY} stroke="var(--err)" strokeDasharray="3 3" strokeWidth="1" opacity="0.6" />
                          <text x={chartWidth - padding} y={criticalY - 3} fill="var(--err)" fontSize="11" fontFamily="Geist Mono, monospace" textAnchor="end">400 kg</text>
                        </g>
                      );
                    })()}

                    <polyline
                      fill="none"
                      stroke={isOverloaded ? 'var(--err)' : 'var(--fg-1)'}
                      strokeWidth="1.5"
                      points={pointsString}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[var(--line-1)] flex items-center justify-between text-xs font-mono text-[var(--fg-3)]">
              <span className="truncate">Payload MQTT: {`{"peso_kg": ${weight}, "tensao_mv": ${calculatedMv}}`}</span>
              <span className="text-[var(--fg-2)] shrink-0 ml-2">QoS 1</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
