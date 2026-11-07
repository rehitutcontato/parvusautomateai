import React, { useState, useEffect, useMemo } from 'react';
import { Activity, AlertTriangle, ShieldCheck, Radio, Sparkles, Zap, ArrowRight, CheckCircle2, RefreshCw, Play } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { StatusDot } from '../ui/StatusDot';
import { feedback } from '../../lib/feedback';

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

  // One-click scenario injection
  const injectScenario = (targetWeight: number, vibration: boolean, label: string) => {
    feedback('tap');
    setWeight(targetWeight);
    setHasVibration(vibration);
  };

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
    <section className="py-24 sm:py-32 bg-[var(--bg-0)] text-[var(--fg-1)] border-t border-[var(--line-1)]/40 transition-colors">
      <div className="max-w-[1140px] mx-auto px-4 sm:px-6">
        
        {/* Header com Proposta de Valor Inconfundível */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <p className="text-xs font-medium tracking-widest uppercase text-[var(--fg-3)] mb-3">
            Simulação Pré-Fabricação
          </p>
          <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[var(--fg-1)] mb-4">
            Valide seu projeto antes de construir.
          </h2>
          <p className="text-base sm:text-lg text-[var(--fg-2)] leading-relaxed max-w-2xl mx-auto">
            Com a simulação da Parvus, você valida o circuito elétrico, executa o firmware C++ no loop e audita intertravamentos de segurança antes de comprar componentes.
          </p>
        </div>

        {/* 3 Pilares em Colunas Abertas (Apple Typography - Sem Cards Boxy Dentro de Cards) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-12 mb-16 py-2">
          <div>
            <span className="text-xs font-mono text-[var(--fg-4)]">01</span>
            <h4 className="font-semibold text-base text-[var(--fg-1)] mt-2 mb-2">
              Circuito Virtual
            </h4>
            <p className="text-sm text-[var(--fg-2)] leading-relaxed font-sans">
              Injete tensões, teste sinais analógicos de sensores e verifique a pinagem sem gastar com peças físicas ou risco de queima.
            </p>
          </div>

          <div>
            <span className="text-xs font-mono text-[var(--fg-4)]">02</span>
            <h4 className="font-semibold text-base text-[var(--fg-1)] mt-2 mb-2">
              Firmware C++ em Loop Real
            </h4>
            <p className="text-sm text-[var(--fg-2)] leading-relaxed font-sans">
              O exato mesmo código compilável para ESP32 processa dados, executa filtros e reage a sobrecargas em milissegundos.
            </p>
          </div>

          <div>
            <span className="text-xs font-mono text-[var(--fg-4)]">03</span>
            <h4 className="font-semibold text-base text-[var(--fg-1)] mt-2 mb-2">
              Intertravamento Seguro
            </h4>
            <p className="text-sm text-[var(--fg-2)] leading-relaxed font-sans">
              Comprove que o relé de corte dispara antes do limite crítico e que a telemetria chega ao broker MQTT de forma confiável.
            </p>
          </div>
        </div>

        {/* 2 Colunas Interativas: Painel de Injeção de Falhas + Telemetria ao Vivo */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* Col 5: Controles do Gêmeo Digital */}
          <div className="lg:col-span-5 p-8 rounded-3xl bg-[var(--bg-1)] border border-[var(--line-1)]/40 flex flex-col justify-between shadow-sm">
            <div>
              <div className="pb-3 border-b border-[var(--line-1)]/40 mb-6">
                <span className="text-xs font-mono uppercase tracking-wider text-[var(--fg-3)] flex items-center gap-1.5">
                  <Zap size={14} className="text-[var(--ok)]" /> Simulador de Carga
                </span>
              </div>

              {/* Botões Rápidos de Cenários de Teste */}
              <div className="mb-6">
                <div className="text-xs text-[var(--fg-3)] mb-3">Injetar Cenários de Teste:</div>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => injectScenario(148, false, 'Nominal')}
                    className={`p-3 rounded-2xl text-left text-xs transition-all cursor-pointer border ${
                      weight === 148 && !hasVibration
                        ? 'bg-[var(--fg-1)] text-[var(--bg-0)] font-semibold border-transparent shadow-xs'
                        : 'bg-[var(--bg-2)]/60 text-[var(--fg-2)] border-[var(--line-1)]/40 hover:text-[var(--fg-1)] hover:bg-[var(--bg-2)]'
                    }`}
                  >
                    <div className="font-medium">1. Carga Segura</div>
                    <div className="text-[10px] opacity-75 font-mono mt-0.5">148 kg · Estável</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => injectScenario(455, true, 'Sobrecarga')}
                    className={`p-3 rounded-2xl text-left text-xs transition-all cursor-pointer border ${
                      weight > 400
                        ? 'bg-[var(--err)] text-white font-semibold border-transparent shadow-xs'
                        : 'bg-[var(--bg-2)]/60 text-[var(--fg-2)] border-[var(--line-1)]/40 hover:text-[var(--fg-1)] hover:bg-[var(--bg-2)]'
                    }`}
                  >
                    <div className="font-medium">2. Sobrecarga</div>
                    <div className="text-[10px] opacity-75 font-mono mt-0.5">455 kg · Relé Corte</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => injectScenario(220, true, 'Vibração')}
                    className={`p-3 rounded-2xl text-left text-xs transition-all cursor-pointer border ${
                      weight === 220 && hasVibration
                        ? 'bg-[var(--fg-1)] text-[var(--bg-0)] font-semibold border-transparent shadow-xs'
                        : 'bg-[var(--bg-2)]/60 text-[var(--fg-2)] border-[var(--line-1)]/40 hover:text-[var(--fg-1)] hover:bg-[var(--bg-2)]'
                    }`}
                  >
                    <div className="font-medium">3. Ruído Mecânico</div>
                    <div className="text-[10px] opacity-75 font-mono mt-0.5">220 kg + Jitter</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => injectScenario(0, false, 'Tara')}
                    className={`p-3 rounded-2xl text-left text-xs transition-all cursor-pointer border ${
                      weight === 0
                        ? 'bg-[var(--fg-1)] text-[var(--bg-0)] font-semibold border-transparent shadow-xs'
                        : 'bg-[var(--bg-2)]/60 text-[var(--fg-2)] border-[var(--line-1)]/40 hover:text-[var(--fg-1)] hover:bg-[var(--bg-2)]'
                    }`}
                  >
                    <div className="font-medium">4. Tara / Zero</div>
                    <div className="text-[10px] opacity-75 font-mono mt-0.5">0 kg · Calibração</div>
                  </button>
                </div>
              </div>

              {/* Slider de Precisão Manual - Open Typography */}
              <div className="mb-6">
                <div className="flex justify-between text-xs font-mono mb-2">
                  <span className="text-[var(--fg-3)]">Ajuste de Massa</span>
                  <span className="font-semibold text-[var(--fg-1)] tabular-nums">{weight} kg</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="500"
                  value={weight}
                  onChange={(e) => setWeight(Number(e.target.value))}
                  className="w-full h-1.5 bg-[var(--bg-2)] rounded-full appearance-none cursor-pointer accent-[var(--fg-1)]"
                />
                <div className="flex justify-between text-[11px] font-mono text-[var(--fg-4)] mt-1.5">
                  <span>0 kg</span>
                  <span className="text-[var(--err)] font-medium">400 kg (limiar de corte)</span>
                  <span>500 kg</span>
                </div>
              </div>

              {/* Vibration Toggle - Open Row */}
              <label className="flex items-center justify-between py-2 text-xs cursor-pointer select-none mb-4">
                <div>
                  <div className="font-medium text-[var(--fg-1)]">Vibração mecânica de piso</div>
                  <div className="text-[11px] text-[var(--fg-3)]">Emula perturbações em bancada</div>
                </div>
                <input
                  type="checkbox"
                  checked={hasVibration}
                  onChange={(e) => setHasVibration(e.target.checked)}
                  className="accent-[var(--fg-1)] cursor-pointer w-4 h-4 rounded"
                />
              </label>
            </div>

            <div className="text-xs text-[var(--fg-3)] font-mono leading-relaxed pt-4 border-t border-[var(--line-1)]/40">
              Mapeamento de Pinos: DT ➔ GPIO 21 · SCK ➔ GPIO 22 · Relé ➔ GPIO 19
            </div>
          </div>

          {/* Col 7: Telemetria ao Vivo e Resposta do Circuito */}
          <div className="lg:col-span-7 p-8 rounded-3xl bg-[var(--bg-1)] border border-[var(--line-1)]/40 flex flex-col justify-between shadow-sm">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-[var(--line-1)]/40 mb-5">
                <div className="flex items-center gap-2">
                  <Activity size={14} className="text-[var(--fg-1)]" />
                  <span className="text-xs font-mono font-medium text-[var(--fg-1)]">
                    Telemetria em Tempo Real
                  </span>
                </div>
                <div className="flex items-center gap-1.5 font-mono text-xs">
                  <StatusDot status={isOverloaded ? 'err' : 'ok'} />
                  <span className={isOverloaded ? 'text-[var(--err)] font-semibold' : 'text-[var(--ok)] font-semibold'}>
                    {isOverloaded ? 'Sobrecarga Ativa' : 'Operação Normal'}
                  </span>
                </div>
              </div>

              {/* Banner Dinâmico de Segurança */}
              {isOverloaded ? (
                <div className="mb-6 p-4 rounded-2xl bg-[var(--err-bg)] border border-[var(--err-line)] text-[var(--err)] flex items-center justify-between text-xs font-mono">
                  <div className="flex items-center gap-2.5">
                    <AlertTriangle size={16} className="shrink-0" />
                    <span>
                      <strong>CORTE DE EMERGÊNCIA:</strong> Massa ({weight} kg &gt; 400 kg) acionou a abertura do relé GPIO 19 antes de danos à estrutura.
                    </span>
                  </div>
                </div>
              ) : (
                <div className="mb-6 p-4 rounded-2xl bg-[var(--ok-bg)] border border-[var(--ok-line)] text-[var(--ok)] flex items-center justify-between text-xs font-mono">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck size={16} className="shrink-0" />
                    <span>
                      <strong>CIRCUITO SEGURO:</strong> Relé energizado, telemetria a 10 Hz sem saturação de ADC.
                    </span>
                  </div>
                </div>
              )}

              {/* Métricas de Engenharia - Tipografia Aberta (Sem Caixas Dentro de Caixas) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6 font-mono">
                <div>
                  <div className="text-[11px] text-[var(--fg-3)] uppercase tracking-wider">Massa</div>
                  <div className="text-2xl font-semibold text-[var(--fg-1)] tabular-nums mt-1">{weight} kg</div>
                </div>
                <div>
                  <div className="text-[11px] text-[var(--fg-3)] uppercase tracking-wider">Tensão ADC</div>
                  <div className="text-2xl font-semibold text-[var(--fg-1)] tabular-nums mt-1">{calculatedMv} mV</div>
                </div>
                <div>
                  <div className="text-[11px] text-[var(--fg-3)] uppercase tracking-wider">Wi-Fi RSSI</div>
                  <div className="text-2xl font-semibold text-[var(--fg-1)] tabular-nums mt-1">-54 dBm</div>
                </div>
                <div>
                  <div className="text-[11px] text-[var(--fg-3)] uppercase tracking-wider">Relé</div>
                  <div className={`text-2xl font-semibold tabular-nums mt-1 ${isOverloaded ? 'text-[var(--err)]' : 'text-[var(--ok)]'}`}>
                    {isOverloaded ? 'Aberto' : 'Fechado'}
                  </div>
                </div>
              </div>

              {/* Gráfico do Sinal com Limiar Crítico */}
              <div className="border border-[var(--line-1)]/30 rounded-2xl p-4 mb-4">
                <div className="flex items-center justify-between text-[11px] font-mono text-[var(--fg-3)] mb-2">
                  <span>Curva de Tensão do Sensor (mV) vs. Tempo</span>
                  <span className="text-[var(--err)]">Limiar 400 kg</span>
                </div>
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
                          <line x1={padding} y1={criticalY} x2={chartWidth - padding} y2={criticalY} stroke="var(--err)" strokeDasharray="3 3" strokeWidth="1.5" opacity="0.8" />
                          <text x={chartWidth - padding} y={criticalY - 3} fill="var(--err)" fontSize="10" fontFamily="SF Mono, Geist Mono, monospace" textAnchor="end">400 kg</text>
                        </g>
                      );
                    })()}

                    <polyline
                      fill="none"
                      stroke={isOverloaded ? 'var(--err)' : 'var(--fg-1)'}
                      strokeWidth="2"
                      points={pointsString}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-3 border-t border-[var(--line-1)]/40 text-xs font-mono text-[var(--fg-3)]">
              <span className="truncate">MQTT: {`payload: {"peso_kg": ${weight}, "tensao_mv": ${calculatedMv}}`}</span>
              <span className="text-[var(--ok)] shrink-0 font-medium">Broker Parvus Online</span>
            </div>
          </div>

        </div>

        {/* Call to Action: Teste Seu Próprio Sistema no Gêmeo Digital */}
        <div className="mt-12 p-8 rounded-3xl bg-[var(--bg-1)] border border-[var(--line-1)]/40 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm">
          <div className="flex items-center gap-4 text-left">
            <div className="w-10 h-10 rounded-full bg-[var(--bg-2)] flex items-center justify-center text-[var(--ok)] shrink-0">
              <Zap size={20} />
            </div>
            <div>
              <h4 className="font-semibold text-base text-[var(--fg-1)]">
                Quer testar sua própria arquitetura antes de comprar peças?
              </h4>
              <p className="text-xs text-[var(--fg-2)] mt-0.5">
                Validação de GPIOs, firmware C++ e simulação Wokwi na 1ª geração gratuita.
              </p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
            <a
              href="#reel-bancada-maker"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-[var(--line-1)] hover:border-[var(--line-2)] bg-[var(--bg-2)]/60 text-xs font-mono text-[var(--fg-2)] hover:text-[var(--fg-1)] transition-all"
            >
              <Play size={12} fill="currentColor" className="text-[var(--fg-1)]" />
              <span>Ver criativo: Bancada Real (0:08)</span>
            </a>
            <Button
              variant="primary"
              size="lg"
              onClick={onUnlockPlan}
              icon={<ArrowRight size={14} />}
              className="shrink-0 font-semibold cursor-pointer shadow-sm rounded-full px-7"
            >
              Iniciar Projeto Grátis
            </Button>
          </div>
        </div>

      </div>
    </section>
  );
};

export default DigitalTwinTelemetry;
