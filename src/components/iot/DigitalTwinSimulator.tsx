// ============================================================================
// PARVUS INTELLIGENCE V3.0 - PARAMETRIC DIGITAL TWIN SIMULATOR
// Simulador Paramétrico e Reativo Orientado a Contrato (SimulationAndTelemetryContract)
// Zero-Lock-In: 100% orientado aos arrays virtuais de sensores, atuadores e FSM
// ============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Sliders, Activity, Zap, Cpu, Radio, Shield, 
  Gauge, CheckCircle2, AlertTriangle, ShieldAlert,
  Send, Terminal, Layers, ArrowRight, Volume2, Sparkles, 
  RefreshCw, Info, Power, Check, Clock, Waves, Copy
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
      {/* Top Banner do Gêmeo Digital */}
      <div className="bg-[#0b0f19] border border-cyan-500/20 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 shadow-[0_0_30px_rgba(0,212,255,0.06)]">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-cyan-500 to-emerald-500 p-0.5 flex items-center justify-center shadow-[0_0_20px_rgba(0,212,255,0.25)]">
            <div className="w-full h-full bg-[#07090e] rounded-[10px] flex items-center justify-center text-cyan-400">
              <Cpu size={22} className={isNoiseActive ? 'animate-pulse' : ''} />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-white font-extrabold text-base tracking-tight font-display">
                Gêmeo Digital Paramétrico // Espelho Comportamental
              </h2>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold flex items-center gap-1 ${
                isFsmCritical 
                  ? 'bg-red-500/20 text-red-400 border border-red-500/40 animate-pulse' 
                  : isFsmWarning 
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40' 
                  : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${isFsmCritical ? 'bg-red-400' : isFsmWarning ? 'bg-amber-400' : 'bg-emerald-400'}`} />
                {fsmState}
              </span>
            </div>
            <p className="text-xs text-gray-400 font-mono">
              Processador: <span className="text-cyan-300 font-bold">{project?.placa || 'ESP32'}</span> • Slug: <span className="text-emerald-300 font-bold">{contract.device_slug}</span>
            </p>
          </div>
        </div>

        {/* Controles de Topo */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Botão de Toggle Ruído Realista de Bancada */}
          <button
            onClick={() => toggleNoise()}
            className={`px-3.5 py-1.5 rounded-xl font-mono text-xs font-bold transition-all flex items-center gap-2 shadow-lg cursor-pointer ${
              isNoiseActive
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 shadow-[0_0_15px_rgba(0,212,255,0.25)]'
                : 'bg-white/5 hover:bg-white/10 text-gray-400 border border-white/10'
            }`}
            title="Injeta oscilação senoidal e ruído de transdutor analógico"
          >
            <Waves size={14} className={isNoiseActive ? 'animate-spin' : ''} />
            Ruído de Bancada: {isNoiseActive ? 'LIGADO' : 'DESLIGADO'}
          </button>

          {/* Resetar Sensores */}
          <button
            onClick={handleResetDefaults}
            className="px-3.5 py-1.5 bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer"
            title="Restaura os valores nominais padrão definidos pelo contrato"
          >
            <RefreshCw size={13} />
            Resetar Padrões
          </button>
        </div>
      </div>

      {/* Grid Principal: 2 Colunas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* COLUNA ESQUERDA (7 colunas): Instrumentação Cyberpunk & Atuadores */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Alertas Ativos da FSM (se houver) */}
          {activeAlarms.length > 0 && (
            <div className="space-y-2">
              {activeAlarms.map((alm) => (
                <div
                  key={alm.ruleId}
                  className={`p-4 rounded-2xl border flex items-start gap-3 backdrop-blur-md ${
                    alm.severity === 'critical'
                      ? 'bg-red-500/10 border-red-500/40 text-red-300 shadow-[0_0_20px_rgba(239,68,68,0.2)] animate-pulse'
                      : alm.severity === 'warning'
                      ? 'bg-amber-500/10 border-amber-500/40 text-amber-300'
                      : 'bg-cyan-500/10 border-cyan-500/40 text-cyan-300'
                  }`}
                >
                  <ShieldAlert size={20} className="shrink-0 mt-0.5" />
                  <div className="flex-1 text-xs">
                    <div className="font-bold font-mono uppercase tracking-wider mb-0.5">
                      [{alm.severity.toUpperCase()}] REGRA DE FSM DISPARADA ({alm.ruleId})
                    </div>
                    <div>{alm.message}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Seção 1: Cartões de Instrumentação dos Sensores Virtuais */}
          <div>
            <h3 className="text-cyan-400 font-bold text-xs uppercase tracking-widest mb-3 flex items-center gap-2">
              <Activity size={14} />
              Sensores Virtuais & Instrumentação de Bancada
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {contract.virtual_sensors.map((sensor: VirtualSensor) => {
                const currentVal = sensorValues[sensor.id] ?? sensor.default_value;
                const isOutOfNominal = currentVal < sensor.nominal_min || currentVal > sensor.nominal_max;
                const progressPct = Math.min(100, Math.max(0, ((currentVal - sensor.min) / (sensor.max - sensor.min)) * 100));

                return (
                  <div
                    key={sensor.id}
                    className={`bg-[#0c0f17] border rounded-2xl p-4 transition-all relative overflow-hidden group ${
                      isOutOfNominal
                        ? 'border-amber-500/40 shadow-[0_0_15px_rgba(245,158,11,0.1)]'
                        : 'border-white/10 hover:border-cyan-500/40'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <span
                        className="text-[11px] font-mono font-bold text-gray-300 line-clamp-2 leading-snug"
                        title={sensor.label}
                      >
                        {sensor.label}
                      </span>
                      <button
                        onClick={() => setActiveTooltip(activeTooltip === sensor.id ? null : sensor.id)}
                        className="text-gray-500 hover:text-cyan-400 transition-colors shrink-0"
                        title={`Princípio Físico: ${sensor.physical_principle || sensor.label}`}
                      >
                        <Info size={13} />
                      </button>
                    </div>

                    {/* Exibição Numérica Principal */}
                    <div className="flex items-baseline gap-1.5 my-1">
                      <span className="text-3xl font-black text-white font-mono tracking-tight">
                        {typeof currentVal === 'number' ? (Number.isInteger(currentVal) ? currentVal : currentVal.toFixed(2)) : currentVal}
                      </span>
                      <span className="text-sm font-mono font-bold text-cyan-400">
                        {sensor.unit}
                      </span>
                    </div>

                    {/* Barra de Faixa e Nominal */}
                    <div className="mt-3 space-y-1">
                      <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${
                            isOutOfNominal ? 'bg-amber-400' : 'bg-cyan-400'
                          }`}
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[9px] font-mono text-gray-500">
                        <span>{sensor.min} {sensor.unit}</span>
                        <span className={isOutOfNominal ? 'text-amber-400 font-bold' : 'text-gray-400'}>
                          Nominal: {sensor.nominal_min} - {sensor.nominal_max}
                        </span>
                        <span>{sensor.max} {sensor.unit}</span>
                      </div>
                    </div>

                    {/* Hardware do Sensor */}
                    <div className="mt-2.5 pt-2 border-t border-white/5 flex items-center justify-between gap-2 text-[10px] font-mono text-gray-400">
                      <span className="line-clamp-2 leading-tight" title={sensor.sensor_hardware}>
                        {sensor.sensor_hardware}
                      </span>
                      <span className={`px-1.5 py-0.5 rounded font-bold text-[9px] shrink-0 ${
                        isOutOfNominal ? 'bg-amber-500/15 text-amber-400' : 'bg-emerald-500/15 text-emerald-400'
                      }`}>
                        {isOutOfNominal ? 'ATENÇÃO' : 'NOMINAL'}
                      </span>
                    </div>

                    {/* Tooltip de Princípio Físico */}
                    {activeTooltip === sensor.id && (
                      <div className="mt-2 p-2.5 bg-[#05070c] border border-cyan-500/30 rounded-xl text-[10px] font-mono text-cyan-300 animate-in fade-in">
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
            <h3 className="text-emerald-400 font-bold text-xs uppercase tracking-widest mb-3 flex items-center gap-2">
              <Power size={14} />
              Atuadores Virtuais & Comandos de Saída
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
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
                    className="bg-[#0c0f17] border border-white/10 rounded-2xl p-4 flex flex-col justify-between hover:border-emerald-500/30 transition-all"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <span className="text-xs font-mono font-bold text-white line-clamp-2 leading-snug" title={actuator.label}>
                          {actuator.label}
                        </span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/5 text-gray-400 border border-white/10 shrink-0" title={actuator.pin}>
                          {actuator.pin}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 my-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${
                          isActivated ? 'bg-emerald-400 shadow-[0_0_10px_#10b981]' : 'bg-gray-600'
                        }`} />
                        <span className="text-sm font-mono font-bold text-white">
                          {currentState}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={handleToggleActuator}
                      className={`mt-2 w-full py-2 px-3 rounded-xl font-mono text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                        isActivated
                          ? 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 shadow-[0_0_15px_rgba(16,185,129,0.15)]'
                          : 'bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10'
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
          <div className="bg-[#0b0f19] border border-white/10 rounded-2xl p-5 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-cyan-400 font-bold text-xs uppercase tracking-widest flex items-center gap-2">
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
                  <div key={sensor.id} className="space-y-2 bg-[#07090e] p-3.5 rounded-xl border border-white/5">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-gray-300 font-bold">{sensor.label}</span>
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
                      className="w-full accent-cyan-400 h-1.5 bg-gray-800 rounded-lg cursor-pointer"
                    />

                    {/* Botões Rápidos de Ajuste */}
                    <div className="flex justify-between items-center pt-1">
                      <button
                        onClick={() => setSensorValue(sensor.id, sensor.min)}
                        className="text-[9px] font-mono text-gray-500 hover:text-cyan-400 transition-colors"
                      >
                        Mín: {sensor.min}
                      </button>
                      <button
                        onClick={() => setSensorValue(sensor.id, sensor.default_value)}
                        className="text-[9px] font-mono text-emerald-400 hover:underline"
                      >
                        Nominal: {sensor.default_value}
                      </button>
                      <button
                        onClick={() => setSensorValue(sensor.id, sensor.max)}
                        className="text-[9px] font-mono text-gray-500 hover:text-cyan-400 transition-colors"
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
          <div className="bg-[#0b0f19] border border-cyan-500/20 rounded-2xl p-5 space-y-3 shadow-[0_0_20px_rgba(0,212,255,0.04)]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Terminal size={14} className="text-emerald-400" />
                <h3 className="text-white font-bold text-xs uppercase tracking-wider font-mono">
                  Payload Contratual Emitido (1Hz)
                </h3>
              </div>
              <button
                onClick={handleCopyJson}
                className="px-2.5 py-1 bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 transition-all"
              >
                {copiedPayload ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                {copiedPayload ? 'Copiado!' : 'Copiar JSON'}
              </button>
            </div>

            <div className="bg-[#05070c] border border-white/5 rounded-xl p-3.5 font-mono text-xs text-cyan-300 overflow-x-auto max-h-64 custom-scrollbar">
              <pre>{JSON.stringify(latestPacket || { status: 'AGUARDANDO_PULSO_INICIAL' }, null, 2)}</pre>
            </div>

            <div className="flex items-center justify-between text-[10px] font-mono text-gray-400 pt-1">
              <span>Canal: parvus_simulation_bus_v3</span>
              <span className="text-emerald-400 flex items-center gap-1">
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
