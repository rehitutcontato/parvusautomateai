// ============================================================================
// PARVUS INTELLIGENCE V3.0 - UNIFIED IOT TELEMETRY MONITOR
// Monitor Reativo Multimétrica desacoplado de templates estáticos
// Alimentado por SimulationAndTelemetryContract + ParvusSimulationBus
// ============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Activity, Radio, Cpu, Cloud, Zap, RefreshCw, Send, AlertTriangle, 
  CheckCircle2, ArrowRight, ShieldAlert, Sparkles, Filter, Terminal,
  Clock, Server, Waves, BatteryCharging, Gauge, Check, Database, Copy
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, 
  XAxis, YAxis, Tooltip, CartesianGrid 
} from 'recharts';
import { ensureSimulationContract, formatSafeTimestamp, VirtualSensor, VirtualActuator } from '../../lib/iotRepairHelper';
import { useParvusSimulationBus } from '../../lib/simulationBus';
import { apiUrl } from '../../lib/apiConfig';
import { Button, IconButton, Badge, StatusDot, Card, Stat, Switch, Segmented } from '../ui';
import { ParvusLogo } from '../common/ParvusLogo';
import { feedback } from '../../lib/feedback';

export interface TelemetryPacket {
  id: string;
  device_id: string;
  tenant?: string;
  timestamp: string;
  status?: string;
  uptime_s?: number;
  rssi?: number;
  bateria_mv?: number;
  voltage_v?: number;
  [key: string]: any;
}

export interface IotTelemetryMonitorProps {
  activeProject?: any;
  latestPacket?: TelemetryPacket | null;
  telemetryHistory?: TelemetryPacket[];
  onNavigateToSoftware?: () => void;
  onNavigateToGenerator?: () => void;
  onDispatchTestPacket?: (packet: Partial<TelemetryPacket>) => void;
}

export function IotTelemetryMonitor({
  activeProject,
  latestPacket: externalPacket,
  telemetryHistory = [],
  onNavigateToSoftware,
  onNavigateToGenerator,
  onDispatchTestPacket
}: IotTelemetryMonitorProps) {
  const contract = useMemo(() => {
    return activeProject?.simulation_and_telemetry_contract || ensureSimulationContract(activeProject);
  }, [activeProject]);

  const {
    sensorValues,
    actuatorStates,
    setActuatorState,
    fsmState,
    activeAlarms,
    latestPacket: busPacket,
    history: busHistory,
    isNoiseActive,
    toggleNoise
  } = useParvusSimulationBus(activeProject);

  // Sensor selecionado para o gráfico
  const [selectedSensorId, setSelectedSensorId] = useState<string>(() => {
    return contract?.virtual_sensors?.[0]?.id || 'rssi';
  });

  // Atualiza métrica se o contrato mudar
  useEffect(() => {
    if (contract?.virtual_sensors?.length > 0) {
      const exists = contract.virtual_sensors.some(s => s.id === selectedSensorId);
      if (!exists && selectedSensorId !== 'rssi' && selectedSensorId !== 'bateria_mv' && selectedSensorId !== 'voltage_v') {
        setSelectedSensorId(contract.virtual_sensors[0].id);
      }
    }
  }, [contract, selectedSensorId]);

  // Histórico de pontos
  const [dataPoints, setDataPoints] = useState<TelemetryPacket[]>(() => {
    if (telemetryHistory && telemetryHistory.length > 0) {
      return telemetryHistory.map((p) => ({
        ...p,
        timestamp: formatSafeTimestamp(p.timestamp)
      }));
    }
    // Cria pontos sintéticos iniciais
    const initial: TelemetryPacket[] = [];
    const total = 10;
    const devId = contract?.device_slug || 'parvus_node_01';

    for (let i = 0; i < total; i++) {
      const t = new Date(Date.now() - (total - 1 - i) * 3000);
      const pkt: any = {
        id: `pkt_init_${i}`,
        device_id: devId,
        tenant: activeProject?.tenant || 'default',
        timestamp: formatSafeTimestamp(t),
        status: 'ESTAVEL_PRONTO',
        rssi: -58 + Math.round((Math.random() - 0.5) * 6),
        bateria_mv: 3300,
        voltage_v: 3.3
      };
      if (contract?.virtual_sensors) {
        contract.virtual_sensors.forEach((s) => {
          pkt[s.id] = s.default_value;
        });
      }
      initial.push(pkt);
    }
    return initial;
  });

  const [isSyncing, setIsSyncing] = useState(false);
  const [isSimulatedSource, setIsSimulatedSource] = useState<boolean>(() => !(telemetryHistory && telemetryHistory.length > 0));
  const [syncToast, setSyncToast] = useState<string | null>(null);
  const [copiedPayload, setCopiedPayload] = useState(false);

  // Sincroniza pacotes do SimulationBus
  useEffect(() => {
    if (busPacket) {
      setIsSimulatedSource(true);
      setDataPoints((prev) => {
        const next = [...prev, { ...busPacket, simulated: true } as any];
        if (next.length > 30) return next.slice(next.length - 30);
        return next;
      });
    }
  }, [busPacket]);

  // Sincroniza pacotes externos recebidos por props
  useEffect(() => {
    if (externalPacket) {
      setIsSimulatedSource(Boolean((externalPacket as any).simulated));
      setDataPoints((prev) => {
        const safePkt: TelemetryPacket = {
          ...externalPacket,
          timestamp: formatSafeTimestamp(externalPacket.timestamp)
        };
        const next = [...prev, safePkt];
        if (next.length > 30) return next.slice(next.length - 30);
        return next;
      });
    }
  }, [externalPacket]);

  const currentPkt: TelemetryPacket = useMemo(() => {
    if (dataPoints.length > 0) {
      return dataPoints[dataPoints.length - 1];
    }
    const defPkt: any = {
      id: 'pkt_live',
      device_id: contract.device_slug || 'parvus_node_01',
      timestamp: formatSafeTimestamp(new Date()),
      status: fsmState,
      simulated: true,
      rssi: -56,
      bateria_mv: 3300,
      voltage_v: 3.3,
      ...sensorValues,
      ...actuatorStates
    };
    return defPkt;
  }, [dataPoints, contract, fsmState, sensorValues, actuatorStates]);

  const handleSyncWithServer = async () => {
    setIsSyncing(true);
    try {
      const devId = contract.device_slug || 'esp32_device_01';
      let res = await fetch(apiUrl(`/api/iot/telemetry/${devId}`)).catch(() => null);
      let data = res && res.ok ? await res.json() : null;
      if (data && data.history && data.history.length > 0) {
        setIsSimulatedSource(false);
        setDataPoints(data.history.map((p: any) => ({
          ...p,
          timestamp: formatSafeTimestamp(p.timestamp)
        })));
        setSyncToast(`${data.history.length} pacotes reais sincronizados com o banco!`);
        setTimeout(() => setSyncToast(null), 3000);
      } else {
        setIsSimulatedSource(true);
        setSyncToast('Sem hardware físico online — exibindo telemetria SIMULADA do Gêmeo Digital.');
        setTimeout(() => setSyncToast(null), 3000);
      }
    } catch (err) {
      setIsSimulatedSource(true);
      setSyncToast('Modo SIMULADO ativo (sem conexão com hardware físico).');
      setTimeout(() => setSyncToast(null), 3000);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleToggleActuator = (actuatorId: string) => {
    const act = contract?.virtual_actuators?.find(a => a.id === actuatorId);
    if (!act) return;
    const currentState = actuatorStates[actuatorId] || currentPkt[actuatorId] || act.default_state || (act.states && act.states[0]) || 'DESLIGADO';
    const states = act.states && act.states.length > 0 ? act.states : ['DESLIGADO', 'LIGADO'];
    const currentIndex = states.indexOf(currentState);
    const nextIndex = (currentIndex + 1) % states.length;
    setActuatorState(actuatorId, states[nextIndex]);
  };

  const handleCopyLatestJson = () => {
    navigator.clipboard.writeText(JSON.stringify(currentPkt, null, 2)).then(() => {
      setCopiedPayload(true);
      setTimeout(() => setCopiedPayload(false), 2000);
    });
  };

  // Informações de dispositivo
  const deviceName = activeProject?.titulo || 'Central IoT Industrial';
  const boardName = activeProject?.placa || 'ESP32 WROOM-32';
  const topicName = contract.mqtt_topic_telemetry || `parvus/devices/${contract.device_slug}/telemetry`;

  // Métrica ativa no gráfico
  const selectedSensorMeta = useMemo(() => {
    return contract.virtual_sensors.find(s => s.id === selectedSensorId);
  }, [contract, selectedSensorId]);

  const chartUnit = selectedSensorMeta?.unit || (selectedSensorId === 'rssi' ? 'dBm' : selectedSensorId.includes('voltage') ? 'V' : 'mV');
  const chartLabel = selectedSensorMeta?.label || (selectedSensorId === 'rssi' ? 'Sinal Wi-Fi (RSSI)' : 'Tensão de Alimentação');

  return (
    <div className="flex-1 flex flex-col bg-[var(--pv-bg-app)] text-[var(--pv-text-main)] overflow-y-auto font-sans transition-colors duration-300">
      
      {/* Toast de Sincronização */}
      {syncToast && (
        <div className="bg-emerald-500/20 border-b border-emerald-500/40 px-4 py-2 text-xs font-mono text-emerald-400 flex items-center justify-between sticky top-0 z-50 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} />
            <span className="font-bold">{syncToast}</span>
          </div>
          <button onClick={() => setSyncToast(null)} className="text-[var(--pv-text-muted)] hover:text-[var(--pv-text-main)] font-bold cursor-pointer">✕</button>
        </div>
      )}

      {/* Top Banner & Telemetry Header */}
      <div className="bg-[var(--bg-0)] border-b border-[var(--line-1)] px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 shrink-0 select-none">
        <div className="flex items-center gap-3">
          <ParvusLogo variant="glyph" size={20} className="text-[var(--fg-1)] shrink-0" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[15px] sm:text-[16px] font-semibold text-[var(--fg-1)] tracking-[-0.02em]">
                Telemetria Industrial
              </h1>
              <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-sm border border-[var(--line-1)] bg-[var(--bg-1)] text-[11px] font-mono text-[var(--fg-2)]">
                <StatusDot
                  tone={isSimulatedSource ? 'warn' : 'ok'}
                  live={!isSimulatedSource}
                />
                <span>{isSimulatedSource ? 'Simulado (Gêmeo 1Hz)' : 'Dispositivo Online'}</span>
              </div>
            </div>
            <p className="text-[12px] text-[var(--fg-3)]">
              Monitoramento paramétrico de sensores, atuadores e integridade de barramento
            </p>
          </div>
        </div>

        {/* Quick Actions & Navigation */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={isNoiseActive ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => {
              feedback('toggle');
              toggleNoise();
            }}
            icon={<Waves size={13} />}
          >
            Ruído: {isNoiseActive ? 'ON' : 'OFF'}
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={handleSyncWithServer}
            loading={isSyncing}
            icon={<Database size={13} />}
          >
            Sincronizar
          </Button>

          {onNavigateToSoftware && (
            <Button
              variant="secondary"
              size="sm"
              onClick={onNavigateToSoftware}
              icon={<Cpu size={13} />}
            >
              Gêmeo Digital
            </Button>
          )}

          {onNavigateToGenerator && (
            <Button
              variant="secondary"
              size="sm"
              onClick={onNavigateToGenerator}
              icon={<Cpu size={13} />}
            >
              Gerador
            </Button>
          )}
        </div>
      </div>

      <div className="p-4 sm:p-6 space-y-5 max-w-7xl mx-auto w-full">
        
        {/* Device Active Bar */}
        <Card padding={false} className="p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3 text-[12px] font-mono text-[var(--fg-3)]">
            <div className="flex items-center gap-2">
              <span className="text-[var(--fg-1)] font-medium font-sans">{deviceName}</span>
              <Badge tone="neutral">{boardName}</Badge>
              <span>·</span>
              <span>Tópico: <strong className="text-[var(--fg-2)]">{topicName}</strong></span>
            </div>

            <div className="flex items-center gap-3">
              <span>Último: <strong className="text-[var(--fg-2)]">{formatSafeTimestamp(currentPkt.timestamp)}</strong></span>
              <span>·</span>
              <span>FSM: <strong className="text-[var(--fg-2)]">{currentPkt.status || fsmState}</strong></span>
              <span>·</span>
              <span>Buffer: <strong className="text-[var(--fg-2)]">{dataPoints.length}</strong></span>
            </div>
          </div>
        </Card>

        {/* Vital Signs Cards Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {contract.virtual_sensors.map((sensor: VirtualSensor) => {
            const rawVal = currentPkt[sensor.id] ?? sensorValues[sensor.id] ?? sensor.default_value;
            const valNum = typeof rawVal === 'number' ? rawVal : parseFloat(rawVal) || 0;
            const isOutOfNominal = valNum < sensor.nominal_min || valNum > sensor.nominal_max;
            const isSelected = selectedSensorId === sensor.id;

            return (
              <div
                key={sensor.id}
                onClick={() => {
                  feedback('tap');
                  setSelectedSensorId(sensor.id);
                }}
                className={`p-3.5 rounded-lg border transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[var(--line-3)] bg-[var(--bg-2)]'
                    : 'border-[var(--line-1)] bg-[var(--bg-1)] hover:border-[var(--line-2)]'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] font-medium text-[var(--fg-3)] truncate">
                    {sensor.label}
                  </span>
                  <Badge tone={isOutOfNominal ? 'warn' : 'neutral'}>
                    {isOutOfNominal ? 'Atenção' : 'Nominal'}
                  </Badge>
                </div>

                <div className="text-[22px] font-semibold text-[var(--fg-1)] tnum flex items-baseline gap-1 my-1">
                  {Number.isInteger(valNum) ? valNum : valNum.toFixed(1)}
                  <span className="text-[12px] font-normal text-[var(--fg-3)]">{sensor.unit}</span>
                </div>

                <div className="text-[11px] font-mono text-[var(--fg-4)] truncate">
                  {sensor.sensor_hardware}
                </div>
              </div>
            );
          })}

          {/* Card: Sinal Wi-Fi (RSSI) */}
          <div
            onClick={() => {
              feedback('tap');
              setSelectedSensorId('rssi');
            }}
            className={`p-3.5 rounded-lg border transition-colors cursor-pointer ${
              selectedSensorId === 'rssi'
                ? 'border-[var(--line-3)] bg-[var(--bg-2)]'
                : 'border-[var(--line-1)] bg-[var(--bg-1)] hover:border-[var(--line-2)]'
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-medium text-[var(--fg-3)]">Sinal Wi-Fi</span>
              <Badge tone="neutral">RF</Badge>
            </div>
            <div className="text-[22px] font-semibold text-[var(--fg-1)] tnum my-1">
              {currentPkt.rssi ?? -56} <span className="text-[12px] font-normal text-[var(--fg-3)]">dBm</span>
            </div>
            <div className="text-[11px] font-mono text-[var(--fg-4)]">
              {(currentPkt.rssi ?? -56) > -65 ? 'Excelente' : 'Regular'}
            </div>
          </div>

          {/* Card: Tensão Nominal */}
          <div
            onClick={() => {
              feedback('tap');
              setSelectedSensorId(currentPkt.voltage_v !== undefined ? 'voltage_v' : 'bateria_mv');
            }}
            className={`p-3.5 rounded-lg border transition-colors cursor-pointer ${
              selectedSensorId === 'bateria_mv' || selectedSensorId === 'voltage_v'
                ? 'border-[var(--line-3)] bg-[var(--bg-2)]'
                : 'border-[var(--line-1)] bg-[var(--bg-1)] hover:border-[var(--line-2)]'
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-medium text-[var(--fg-3)]">Tensão Nominal</span>
              <Badge tone="neutral">VDC</Badge>
            </div>
            <div className="text-[22px] font-semibold text-[var(--fg-1)] tnum my-1">
              {currentPkt.voltage_v ? `${currentPkt.voltage_v.toFixed(1)}V` : `${currentPkt.bateria_mv ?? 3300} mV`}
            </div>
            <div className="text-[11px] font-mono text-[var(--fg-4)]">
              Estabilizada
            </div>
          </div>
        </div>

        {/* Resumo de Atuadores Conectados com Switch */}
        {contract.virtual_actuators && contract.virtual_actuators.length > 0 && (
          <Card
            title="Atuadores Conectados"
            padding={false}
            className="p-3.5"
          >
            <div className="flex flex-wrap items-center gap-6">
              {contract.virtual_actuators.map((act) => {
                const state = actuatorStates[act.id] || currentPkt[act.id] || act.default_state || 'DESLIGADO';
                const isAct = state !== 'DESLIGADO' && state !== 'DESLIGADA' && state !== 'SILENCIOSO' && state !== 'TRAVADA';
                return (
                  <div key={act.id} className="flex items-center gap-2">
                    <Switch
                      checked={isAct}
                      onChange={() => handleToggleActuator(act.id)}
                      label={`${act.label} (${state})`}
                    />
                  </div>
                );
              })}
            </div>
          </Card>
        )}

        {/* Gráfico Recharts de Séries Temporais */}
        <Card
          title={`Telemetria em tempo real · ${chartLabel}`}
          action={
            <div className="flex items-center gap-1">
              {contract.virtual_sensors.slice(0, 4).map((sensor) => (
                <button
                  key={sensor.id}
                  onClick={() => {
                    feedback('tick');
                    setSelectedSensorId(sensor.id);
                  }}
                  className={`px-2.5 py-1 rounded-md text-[12px] font-medium transition-colors cursor-pointer ${
                    selectedSensorId === sensor.id
                      ? 'bg-[var(--bg-3)] text-[var(--fg-1)]'
                      : 'text-[var(--fg-3)] hover:text-[var(--fg-1)]'
                  }`}
                >
                  {sensor.label}
                </button>
              ))}
            </div>
          }
        >
          <div className="h-[260px] w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dataPoints} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--line-1)" vertical={false} />
                <XAxis 
                  dataKey="timestamp" 
                  stroke="var(--fg-4)" 
                  fontSize={11} 
                  fontFamily="var(--font-mono)" 
                  tickLine={false}
                />
                <YAxis 
                  stroke="var(--fg-4)" 
                  fontSize={11} 
                  fontFamily="var(--font-mono)" 
                  unit={` ${chartUnit}`}
                  tickLine={false}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'var(--bg-2)', 
                    borderColor: 'var(--line-2)', 
                    borderRadius: '8px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '12px',
                    color: 'var(--fg-1)'
                  }} 
                />
                <Area 
                  type="monotone" 
                  dataKey={selectedSensorId} 
                  stroke="var(--viz-2)" 
                  strokeWidth={1.5} 
                  fillOpacity={0.06} 
                  fill="var(--viz-2)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Painel Inferior: Terminal de Pacotes & Payload JSON */}
        <Card
          title="Payload JSON recebido"
          action={
            <Button
              variant="secondary"
              size="sm"
              onClick={handleCopyLatestJson}
              icon={copiedPayload ? <Check size={13} /> : <Copy size={13} />}
            >
              {copiedPayload ? 'Copiado!' : 'Copiar'}
            </Button>
          }
          padding={false}
        >
          <div className="bg-[var(--bg-0)] p-4 font-mono text-[12px] text-[var(--fg-2)] overflow-x-auto max-h-56 custom-scrollbar">
            <pre>{JSON.stringify(currentPkt, null, 2)}</pre>
          </div>
        </Card>

      </div>
    </div>
  );
}
