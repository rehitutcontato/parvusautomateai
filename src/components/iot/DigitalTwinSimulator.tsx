// ============================================================================
// PARVUS INTELLIGENCE V4.0 - PRECISION DIGITAL TWIN SIMULATOR
// Simulador Paramétrico e Reativo Orientado a Contrato (SimulationAndTelemetryContract)
// Padrão Visual: Apple Human Interface Guidelines + Liquid Glass + Precision Engineering
// ============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Sliders, Activity, Zap, Cpu, Radio, Shield, 
  Gauge, CheckCircle2, AlertTriangle, ShieldAlert,
  Send, Terminal, Layers, ArrowRight, Volume2, Sparkles, 
  RefreshCw, Info, Power, Check, Clock, Waves, Copy, ChevronDown, ChevronUp
} from 'lucide-react';
import { ensureSimulationContract, VirtualSensor, VirtualActuator, FsmRule } from '../../lib/iotRepairHelper';
import { useParvusSimulationBus, ParvusSimulationBus } from '../../lib/simulationBus';

export interface DigitalTwinSimulatorProps {
  project?: any;
  onDispatchTelemetry?: (packet: any) => void;
  className?: string;
}

export function DigitalTwinSimulator({ 
  project, 
  onDispatchTelemetry, 
  className = '' 
}: DigitalTwinSimulatorProps) {
  const contract = useMemo(() => {
    return ensureSimulationContract(project);
  }, [project]);

  const {
    state: busState,
    sensorValues,
    actuatorStates,
    fsmState,
    activeAlarms,
    latestPacket,
    isNoiseActive,
    setSensorValue,
    setSensorValues,
    setActuatorState,
    toggleNoise
  } = useParvusSimulationBus(project);

  const [copiedPayload, setCopiedPayload] = useState(false);
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);

  // Propaga pacotes para handlers externos se fornecido
  useEffect(() => {
    if (latestPacket && onDispatchTelemetry) {
      onDispatchTelemetry(latestPacket);
    }
  }, [latestPacket, onDispatchTelemetry]);

  // Handler para resetar todos os sensores para os valores default do contrato
  const handleResetDefaults = () => {
    if (!contract) return;
    const defaults: Record<string, number> = {};
    contract.virtual_sensors.forEach((s) => {
      defaults[s.id] = s.default_value;
    });
    setSensorValues(defaults);

    contract.virtual_actuators.forEach((a) => {
      setActuatorState(a.id, a.default_state || (a.states && a.states[0]) || 'DESLIGADO');
    });
  };

  const handleCopyJson = () => {
    if (!latestPacket) return;
    navigator.clipboard.writeText(JSON.stringify(latestPacket, null, 2)).then(() => {
      setCopiedPayload(true);
      setTimeout(() => setCopiedPayload(false), 2000);
    });
  };

  const isFsmCritical = activeAlarms.some(a => a.severity === 'critical');
  const isFsmWarning = !isFsmCritical && activeAlarms.some(a => a.severity === 'warning');

  return (
    <div className={`flex flex-col space-y-6 ${className}`}>
      
      {/* Top Banner do Gêmeo Digital - Liquid Glass */}
      <div className="liquid-glass-elevated rounded-3xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500/20 via-emerald-500/20 to-cyan-500/10 p-0.5 border border-cyan-500/30 flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.15)]">
            <Cpu size={24} className="text-cyan-400" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-white font-extrabold text-base tracking-tight font-display">
                Gêmeo Digital Paramétrico // Espelho Comportamental
              </h2>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold flex items-center gap-1.5 ${
                isFsmCritical 
                  ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30 animate-pulse' 
                  : isFsmWarning 
                  ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30' 
                  : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${isFsmCritical ? 'bg-rose-400' : isFsmWarning ? 'bg-amber-400' : 'bg-emerald-400'}`} />
                {fsmState}
              </span>
            </div>
            <p className="text-xs text-gray-400 font-mono mt-0.5">
              Microcontrolador: <span className="text-cyan-300 font-semibold">{project?.placa || 'ESP32 WROOM-32'}</span> • Slug: <span className="text-emerald-300 font-semibold">{contract.device_slug}</span>
            </p>
          </div>
        </div>

        {/* Controles de Topo */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Botão de Toggle Ruído Realista de Bancada */}
          <button
            onClick={() => toggleNoise()}
            className={`px-3.5 py-2 rounded-xl font-mono text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer ${
              isNoiseActive
                ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40 shadow-sm'
                : 'glass-btn-secondary'
            }`}
            title="Injeta oscilação analógica e ruído de transdutor em tempo real"
          >
            <Waves size={14} className={isNoiseActive ? 'animate-pulse text-cyan-400' : ''} />
            Ruído de Bancada: {isNoiseActive ? 'LIGADO' : 'DESLIGADO'}
          </button>

          {/* Resetar Sensores */}
          <button
            onClick={handleResetDefaults}
            className="glass-btn-secondary px-3.5 py-2 rounded-xl text-xs font-mono font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
            title="Restaura os valores nominais padrão definidos pelo contrato"
          >
            <RefreshCw size={13} />
            Resetar Padrões
          </button>
        </div>
      </div>

      {/* Grid Principal: 2 Colunas no Desktop / Linear no Mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* COLUNA ESQUERDA (7 colunas): Sensores Virtuais e Atuadores */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Alertas Ativos da FSM (se houver) */}
          {activeAlarms.length > 0 && (
            <div className="space-y-2">
              {activeAlarms.map((alm) => (
                <div
                  key={alm.ruleId}
                  className={`p-4 rounded-2xl border flex items-start gap-3 backdrop-blur-md ${
                    alm.severity === 'critical'
                      ? 'bg-rose-500/10 border-rose-500/30 text-rose-300 shadow-[0_0_20px_rgba(244,63,94,0.15)] animate-pulse'
                      : alm.severity === 'warning'
                      ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                      : 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300'
                  }`}
                >
                  <ShieldAlert size={18} className="shrink-0 mt-0.5" />
                  <div className="flex-1 text-xs">
                    <div className="font-bold font-mono uppercase tracking-wider mb-0.5">
                      [{alm.severity.toUpperCase()}] REGRA DE TRANSIÇÃO FSM ({alm.ruleId})
                    </div>
                    <div className="font-sans text-gray-300">{alm.message}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Seção 1: Cartões de Instrumentação dos Sensores Virtuais */}
          <div>
            <div className="flex items-center justify-between mb-3.5">
              <h3 className="text-cyan-400 font-bold text-xs uppercase tracking-wider flex items-center gap-2 font-mono">
                <Activity size={14} />
                Sensores Virtuais & Instrumentação de Bancada
              </h3>
              <span className="text-[10px] font-mono text-gray-400">
                {contract.virtual_sensors.length} Sensores Ativos
              </span>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {contract.virtual_sensors.map((sensor: VirtualSensor) => {
                const currentVal = sensorValues[sensor.id] ?? sensor.default_value;
                const isOutOfNominal = currentVal < sensor.nominal_min || currentVal > sensor.nominal_max;
                const progressPct = Math.min(100, Math.max(0, ((currentVal - sensor.min) / (sensor.max - sensor.min)) * 100));

                return (
                  <div
                    key={sensor.id}
                    className={`liquid-glass rounded-2xl p-4 transition-all duration-200 relative overflow-hidden group ${
                      isOutOfNominal
                        ? 'border-amber-500/40 shadow-[0_0_20px_rgba(245,158,11,0.08)]'
                        : 'hover:border-cyan-500/30'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <span
                        className="text-[11px] font-mono font-semibold text-gray-200 line-clamp-1 leading-snug"
                        title={sensor.label}
                      >
                        {sensor.label}
                      </span>
                      <button
                        onClick={() => setActiveTooltip(activeTooltip === sensor.id ? null : sensor.id)}
                        className="text-gray-500 hover:text-cyan-400 transition-colors shrink-0 p-0.5"
                        title="Ver princípio físico"
                      >
                        <Info size={13} />
                      </button>
                    </div>

                    {/* Exibição Numérica Principal */}
                    <div className="flex items-baseline gap-1.5 my-1">
                      <span className="text-3xl font-black text-white font-mono tracking-tight">
                        {typeof currentVal === 'number' ? (Number.isInteger(currentVal) ? currentVal : currentVal.toFixed(2)) : currentVal}
                      </span>
                      <span className="text-xs font-mono font-bold text-cyan-400">
                        {sensor.unit}
                      </span>
                    </div>

                    {/* Barra de Faixa e Nominal com Indicador Suave */}
                    <div className="mt-3 space-y-1.5">
                      <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden p-0.5 border border-white/5">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isOutOfNominal 
                              ? 'bg-gradient-to-r from-amber-400 to-rose-400' 
                              : 'bg-gradient-to-r from-cyan-400 to-emerald-400'
                          }`}
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[9px] font-mono text-gray-400">
                        <span>{sensor.min} {sensor.unit}</span>
                        <span className={isOutOfNominal ? 'text-amber-400 font-bold' : 'text-gray-400'}>
                          Nominal: {sensor.nominal_min} - {sensor.nominal_max}
                        </span>
                        <span>{sensor.max} {sensor.unit}</span>
                      </div>
                    </div>

                    {/* Hardware do Sensor */}
                    <div className="mt-3 pt-2.5 border-t border-white/5 flex items-center justify-between gap-2 text-[10px] font-mono text-gray-400">
                      <span className="truncate" title={sensor.sensor_hardware}>
                        {sensor.sensor_hardware}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] shrink-0 ${
                        isOutOfNominal ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30' : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                      }`}>
                        {isOutOfNominal ? 'ATENÇÃO' : 'NOMINAL'}
                      </span>
                    </div>

                    {/* Tooltip de Princípio Físico */}
                    {activeTooltip === sensor.id && (
                      <div className="mt-2.5 p-2.5 bg-black/80 border border-cyan-500/30 rounded-xl text-[10px] font-mono text-cyan-300 animate-in fade-in">
                        <strong>Princípio Físico:</strong> {sensor.physical_principle}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Seção 2: Atuadores Interativos da FSM */}
          <div>
            <h3 className="text-emerald-400 font-bold text-xs uppercase tracking-wider mb-3.5 flex items-center gap-2 font-mono">
              <Power size={14} />
              Atuadores Virtuais & Comandos de Saída
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {contract.virtual_actuators.map((actuator: VirtualActuator) => {
                const currentState = actuatorStates[actuator.id] || actuator.default_state || (actuator.states && actuator.states[0]) || 'DESLIGADO';
                const isActivated = currentState !== 'DESLIGADO' && currentState !== 'DESLIGADA' && currentState !== 'SILENCIOSO' && currentState !== 'TRAVADA' && currentState !== 'FECHADA' && currentState !== 'PRONTO';

                const handleToggleActuator = () => {
                  const states = actuator.states && actuator.states.length > 0 ? actuator.states : ['DESLIGADO', 'LIGADO'];
                  const currentIndex = states.indexOf(currentState);
                  const nextIndex = (currentIndex + 1) % states.length;
                  setActuatorState(actuator.id, states[nextIndex]);
                };

                return (
                  <div
                    key={actuator.id}
                    className="liquid-glass rounded-2xl p-4 flex flex-col justify-between hover:border-emerald-500/30 transition-all duration-200"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <span className="text-xs font-mono font-bold text-white line-clamp-1 leading-snug" title={actuator.label}>
                          {actuator.label}
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/5 text-gray-400 border border-white/10 shrink-0" title={actuator.pin}>
                          {actuator.pin}
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5 my-2.5">
                        <span className={`w-2.5 h-2.5 rounded-full ${
                          isActivated ? 'bg-emerald-400 shadow-[0_0_12px_#34d399]' : 'bg-gray-600'
                        }`} />
                        <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                          {currentState}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={handleToggleActuator}
                      className={`mt-2 w-full py-2.5 px-3 rounded-xl font-mono text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                        isActivated
                          ? 'glass-btn-primary !text-black'
                          : 'glass-btn-secondary'
                      }`}
                    >
                      <Power size={13} />
                      {actuator.action_button_label || 'Alternar Estado'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* COLUNA DIREITA (5 colunas): Injeção Paramétrica (Sliders) & Pacote Live */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Injetores de Variáveis Físicas (Sliders Virtuais) */}
          <div className="liquid-glass rounded-3xl p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-cyan-400 font-bold text-xs uppercase tracking-wider flex items-center gap-2 font-mono">
                <Sliders size={14} />
                Injeção de Parâmetros de Bancada
              </h3>
              <span className="text-[10px] font-mono text-gray-400">
                Sliders em Tempo Real
              </span>
            </div>

            <div className="space-y-4">
              {contract.virtual_sensors.map((sensor: VirtualSensor) => {
                const currentVal = sensorValues[sensor.id] ?? sensor.default_value;

                return (
                  <div key={sensor.id} className="space-y-2 bg-black/40 p-3.5 rounded-2xl border border-white/5">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-gray-200 font-semibold">{sensor.label}</span>
                      <span className="text-cyan-400 font-bold">
                        {currentVal} {sensor.unit}
                      </span>
                    </div>

                    <input
                      type="range"
                      min={sensor.min}
                      max={sensor.max}
                      step={sensor.step}
                      value={currentVal}
                      onChange={(e) => setSensorValue(sensor.id, parseFloat(e.target.value))}
                      className="w-full accent-cyan-400 h-1.5 bg-gray-700/60 rounded-lg cursor-pointer"
                    />

                    {/* Botões Rápidos de Ajuste */}
                    <div className="flex justify-between items-center pt-1">
                      <button
                        onClick={() => setSensorValue(sensor.id, sensor.min)}
                        className="text-[9px] font-mono text-gray-400 hover:text-cyan-400 transition-colors cursor-pointer"
                      >
                        Mín: {sensor.min}
                      </button>
                      <button
                        onClick={() => setSensorValue(sensor.id, sensor.default_value)}
                        className="text-[9px] font-mono text-emerald-400 hover:underline cursor-pointer"
                      >
                        Nominal: {sensor.default_value}
                      </button>
                      <button
                        onClick={() => setSensorValue(sensor.id, sensor.max)}
                        className="text-[9px] font-mono text-gray-400 hover:text-cyan-400 transition-colors cursor-pointer"
                      >
                        Máx: {sensor.max}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Emissão Contratual Live (JSON Telemetry Payload) */}
          <div className="liquid-glass rounded-3xl p-5 sm:p-6 space-y-3.5 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Terminal size={14} className="text-emerald-400" />
                <h3 className="text-white font-bold text-xs uppercase tracking-wider font-mono">
                  Payload Contratual Emitido (1Hz)
                </h3>
              </div>
              <button
                onClick={handleCopyJson}
                className="glass-btn-secondary px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer"
              >
                {copiedPayload ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                {copiedPayload ? 'Copiado!' : 'Copiar JSON'}
              </button>
            </div>

            <div className="bg-black/60 border border-white/5 rounded-2xl p-3.5 font-mono text-xs text-cyan-300 overflow-x-auto max-h-60 no-scrollbar">
              <pre>{JSON.stringify(latestPacket || { status: 'AGUARDANDO_PULSO_INICIAL' }, null, 2)}</pre>
            </div>

            <div className="flex items-center justify-between text-[10px] font-mono text-gray-400 pt-1">
              <span>Canal: parvus_simulation_bus_v4</span>
              <span className="text-emerald-400 flex items-center gap-1.5 font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                EMITINDO 1Hz
              </span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
