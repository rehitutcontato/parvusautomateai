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
import { Button, Badge, StatusDot, Card, Callout } from '../ui';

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
      <div className="bg-[var(--bg-1)] border border-[var(--line-1)] rounded-lg p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-md bg-[var(--bg-2)] border border-[var(--line-1)] flex items-center justify-center text-[var(--fg-1)]">
            <Cpu size={20} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-[var(--fg-1)] font-semibold text-base tracking-tight font-sans">
                Gêmeo Digital Paramétrico
              </h2>
              <Badge variant={isFsmCritical ? "err" : isFsmWarning ? "warn" : "ok"}>
                <StatusDot variant={isFsmCritical ? "err" : isFsmWarning ? "warn" : "ok"} live={isFsmCritical} />
                {fsmState}
              </Badge>
            </div>
            <p className="text-xs text-[var(--fg-3)] font-mono mt-0.5">
              Microcontrolador: <span className="text-[var(--fg-2)] font-medium">{project?.placa || 'ESP32 WROOM-32'}</span> • Slug: <span className="text-[var(--fg-2)] font-medium">{contract.device_slug}</span>
            </p>
          </div>
        </div>

        {/* Controles de Topo */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={isNoiseActive ? "primary" : "secondary"}
            size="sm"
            onClick={() => toggleNoise()}
            icon={<Waves size={13} className={isNoiseActive ? 'text-black' : ''} />}
            title="Injeta oscilação analógica e ruído de transdutor em tempo real"
          >
            Ruído: {isNoiseActive ? 'LIGADO' : 'DESLIGADO'}
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={handleResetDefaults}
            icon={<RefreshCw size={13} />}
            title="Restaura os valores nominais padrão definidos pelo contrato"
          >
            Resetar Padrões
          </Button>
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
                <Callout
                  key={alm.ruleId}
                  tone={alm.severity === 'critical' ? 'err' : alm.severity === 'warning' ? 'warn' : 'info'}
                  title={`[${alm.severity.toUpperCase()}] Regra de transição FSM (${alm.ruleId})`}
                >
                  {alm.message}
                </Callout>
              ))}
            </div>
          )}

          {/* Seção 1: Cartões de Instrumentação dos Sensores Virtuais */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[var(--fg-1)] font-semibold text-xs tracking-tight flex items-center gap-2 font-sans">
                <Activity size={14} className="text-[var(--fg-3)]" />
                Sensores Virtuais & Instrumentação de Bancada
              </h3>
              <span className="text-[11px] font-mono text-[var(--fg-4)]">
                {contract.virtual_sensors.length} Sensores
              </span>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {contract.virtual_sensors.map((sensor: VirtualSensor) => {
                const currentVal = sensorValues[sensor.id] ?? sensor.default_value;
                const isOutOfNominal = currentVal < sensor.nominal_min || currentVal > sensor.nominal_max;
                const progressPct = Math.min(100, Math.max(0, ((currentVal - sensor.min) / (sensor.max - sensor.min)) * 100));

                return (
                  <div
                    key={sensor.id}
                    className={`bg-[var(--bg-1)] border rounded-lg p-4 transition-colors ${
                      isOutOfNominal
                        ? 'border-[var(--warn)]/40'
                        : 'border-[var(--line-1)]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <span
                        className="text-xs font-medium text-[var(--fg-2)] truncate font-sans"
                        title={sensor.label}
                      >
                        {sensor.label}
                      </span>
                      <button
                        onClick={() => setActiveTooltip(activeTooltip === sensor.id ? null : sensor.id)}
                        className="text-[var(--fg-4)] hover:text-[var(--fg-1)] transition-colors shrink-0 p-0.5 cursor-pointer"
                        title="Ver princípio físico"
                      >
                        <Info size={13} />
                      </button>
                    </div>

                    {/* Exibição Numérica Principal */}
                    <div className="flex items-baseline gap-1.5 my-1">
                      <span className="text-2xl font-semibold text-[var(--fg-1)] font-mono tabular-nums tracking-tight">
                        {typeof currentVal === 'number' ? (Number.isInteger(currentVal) ? currentVal : currentVal.toFixed(2)) : currentVal}
                      </span>
                      <span className="text-xs font-mono text-[var(--fg-3)] font-medium">
                        {sensor.unit}
                      </span>
                    </div>

                    {/* Barra de Faixa e Nominal */}
                    <div className="mt-3 space-y-1.5">
                      <div className="h-1 w-full bg-[var(--bg-2)] rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isOutOfNominal 
                              ? 'bg-[var(--warn)]' 
                              : 'bg-[var(--fg-1)]'
                          }`}
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[10px] font-mono text-[var(--fg-4)]">
                        <span>{sensor.min} {sensor.unit}</span>
                        <span className={isOutOfNominal ? 'text-[var(--warn)] font-medium' : 'text-[var(--fg-4)]'}>
                          Nom: {sensor.nominal_min} - {sensor.nominal_max}
                        </span>
                        <span>{sensor.max} {sensor.unit}</span>
                      </div>
                    </div>

                    {/* Hardware do Sensor */}
                    <div className="mt-3 pt-2 border-t border-[var(--line-1)] flex items-center justify-between gap-2 text-[10px] font-mono text-[var(--fg-3)]">
                      <span className="truncate" title={sensor.sensor_hardware}>
                        {sensor.sensor_hardware}
                      </span>
                      <Badge variant={isOutOfNominal ? "warn" : "ok"}>
                        {isOutOfNominal ? 'ATENÇÃO' : 'NOMINAL'}
                      </Badge>
                    </div>

                    {/* Tooltip de Princípio Físico */}
                    {activeTooltip === sensor.id && (
                      <div className="mt-2.5 p-2 bg-[var(--bg-2)] border border-[var(--line-1)] rounded text-[10px] font-sans text-[var(--fg-2)] animate-in">
                        <strong className="text-[var(--fg-1)]">Princípio Físico:</strong> {sensor.physical_principle}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Seção 2: Atuadores Interativos da FSM */}
          <div>
            <h3 className="text-[var(--fg-1)] font-semibold text-xs tracking-tight mb-3 flex items-center gap-2 font-sans">
              <Power size={14} className="text-[var(--fg-3)]" />
              Atuadores Virtuais & Comandos de Saída
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                    className="bg-[var(--bg-1)] border border-[var(--line-1)] rounded-lg p-4 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <span className="text-xs font-medium text-[var(--fg-1)] truncate font-sans" title={actuator.label}>
                          {actuator.label}
                        </span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--bg-2)] text-[var(--fg-3)] border border-[var(--line-1)] shrink-0" title={actuator.pin}>
                          {actuator.pin}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 my-2">
                        <StatusDot variant={isActivated ? "ok" : "neutral"} live={isActivated} />
                        <span className="text-xs font-mono font-medium text-[var(--fg-1)] uppercase tracking-wider">
                          {currentState}
                        </span>
                      </div>
                    </div>

                    <Button
                      variant={isActivated ? "primary" : "secondary"}
                      size="sm"
                      onClick={handleToggleActuator}
                      icon={<Power size={13} />}
                      className="mt-2 w-full justify-center"
                    >
                      {actuator.action_button_label || 'Alternar Estado'}
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* COLUNA DIREITA (5 colunas): Injeção Paramétrica (Sliders) & Pacote Live */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Injetores de Variáveis Físicas (Sliders Virtuais) */}
          <div className="bg-[var(--bg-1)] border border-[var(--line-1)] rounded-lg p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[var(--fg-1)] font-semibold text-xs tracking-tight flex items-center gap-2 font-sans">
                <Sliders size={14} className="text-[var(--fg-3)]" />
                Injeção de Parâmetros de Bancada
              </h3>
              <span className="text-[11px] font-mono text-[var(--fg-4)]">
                Sliders em Tempo Real
              </span>
            </div>

            <div className="space-y-3">
              {contract.virtual_sensors.map((sensor: VirtualSensor) => {
                const currentVal = sensorValues[sensor.id] ?? sensor.default_value;

                return (
                  <div key={sensor.id} className="space-y-2 bg-[var(--bg-2)] p-3 rounded-lg border border-[var(--line-1)]">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-[var(--fg-2)] font-sans font-medium text-xs">{sensor.label}</span>
                      <span className="text-[var(--fg-1)] font-semibold tabular-nums">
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
                      className="w-full accent-[var(--fg-1)] h-1 bg-[var(--bg-3)] rounded-lg cursor-pointer"
                    />

                    {/* Botões Rápidos de Ajuste */}
                    <div className="flex justify-between items-center pt-0.5">
                      <button
                        onClick={() => setSensorValue(sensor.id, sensor.min)}
                        className="text-[10px] font-mono text-[var(--fg-4)] hover:text-[var(--fg-2)] transition-colors cursor-pointer"
                      >
                        Mín: {sensor.min}
                      </button>
                      <button
                        onClick={() => setSensorValue(sensor.id, sensor.default_value)}
                        className="text-[10px] font-mono text-[var(--fg-2)] hover:underline cursor-pointer"
                      >
                        Nominal: {sensor.default_value}
                      </button>
                      <button
                        onClick={() => setSensorValue(sensor.id, sensor.max)}
                        className="text-[10px] font-mono text-[var(--fg-4)] hover:text-[var(--fg-2)] transition-colors cursor-pointer"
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
          <div className="bg-[var(--bg-1)] border border-[var(--line-1)] rounded-lg p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Terminal size={14} className="text-[var(--fg-3)]" />
                <h3 className="text-[var(--fg-1)] font-semibold text-xs tracking-tight font-sans">
                  Payload Contratual Emitido (1Hz)
                </h3>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={handleCopyJson}
                icon={copiedPayload ? <Check size={12} className="text-[var(--ok)]" /> : <Copy size={12} />}
              >
                {copiedPayload ? 'Copiado!' : 'Copiar JSON'}
              </Button>
            </div>

            <div className="bg-[var(--bg-0)] border border-[var(--line-1)] rounded-md p-3 font-mono text-xs text-[var(--fg-2)] overflow-x-auto max-h-60 custom-scrollbar">
              <pre>{JSON.stringify(latestPacket || { status: 'AGUARDANDO_PULSO_INICIAL' }, null, 2)}</pre>
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono text-[var(--fg-4)] pt-1">
              <span>Canal: parvus_simulation_bus_v4</span>
              <span className="text-[var(--fg-2)] flex items-center gap-1.5 font-medium">
                <StatusDot variant="ok" live />
                1Hz Ativo
              </span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
