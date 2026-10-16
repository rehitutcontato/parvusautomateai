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
      <div className="bg-[var(--pv-bg-surface)] border-b border-[var(--pv-border-subtle)] px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-emerald-500 p-0.5 flex items-center justify-center shadow-[0_0_20px_rgba(0,212,255,0.25)]">
            <div className="w-full h-full bg-[var(--pv-bg-app)] rounded-[10px] flex items-center justify-center text-cyan-400">
              <Activity size={20} className="animate-pulse" />
            </div>
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-extrabold text-[var(--pv-text-main)] text-base sm:text-lg tracking-tight font-display">
                IoT Monitor <span className="text-cyan-400">// Telemetria Industrial Unificada</span>
              </h1>
              {isSimulatedSource ? (
                <span
                  className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/15 text-amber-300 border border-amber-500/40 flex items-center gap-1"
                  title="Dados sintéticos gerados pelo Gêmeo Digital local (nenhum hardware físico conectado)"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                  SIMULADO • GÊMEO DIGITAL 1Hz
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  HARDWARE REAL • ONLINE
                </span>
              )}
            </div>
            <p className="text-xs text-gray-400 font-mono">
              Monitoramento paramétrico de sensores, atuadores e integridade de barramento
            </p>
          </div>
        </div>

        {/* Quick Actions & Navigation */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => toggleNoise()}
            className={`px-3 py-1.5 rounded-xl font-mono text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              isNoiseActive
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50'
                : 'bg-white/5 hover:bg-white/10 text-gray-400 border border-white/10'
            }`}
            title="Injeta oscilação senoidal e ruído de transdutor analógico"
          >
            <Waves size={13} className={isNoiseActive ? 'animate-spin' : ''} />
            Ruído: {isNoiseActive ? 'ON' : 'OFF'}
          </button>

          <button
            onClick={handleSyncWithServer}
            disabled={isSyncing}
            className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            title="Sincronizar telemetria persistida no backend"
          >
            <Database size={13} className={isSyncing ? 'animate-spin text-cyan-400' : 'text-gray-400'} />
            {isSyncing ? 'Sincronizando...' : 'Sincronizar Banco'}
          </button>

          {onNavigateToSoftware && (
            <button
              onClick={onNavigateToSoftware}
              className="px-3 py-1.5 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Cpu size={14} />
              Gêmeo Digital (Digital Twin)
            </button>
          )}

          {onNavigateToGenerator && (
            <button
              onClick={onNavigateToGenerator}
              className="px-3 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Cpu size={14} />
              Gerador de Hardware
            </button>
          )}
        </div>
      </div>

      <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto w-full">
        
        {/* Device Active Bar */}
        <div className="bg-[#0e1017] border border-white/10 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-cyan-400">
              <Cpu size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-white font-extrabold text-sm font-display">{deviceName}</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-gray-400 border border-white/10">{boardName}</span>
              </div>
              <span className="text-xs text-gray-400 font-mono">
                Tópico Ingestão: <span className="text-cyan-300 font-bold">{topicName}</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono">
            <div className="bg-black/40 px-3 py-1.5 rounded-xl border border-white/5">
              <span className="text-gray-500 block text-[9px] uppercase">Último Timestamp:</span>
              <span className="text-emerald-400 font-bold">{formatSafeTimestamp(currentPkt.timestamp)}</span>
            </div>
            <div className="bg-black/40 px-3 py-1.5 rounded-xl border border-white/5">
              <span className="text-gray-500 block text-[9px] uppercase">Estado da FSM:</span>
              <span className="text-cyan-300 font-bold">{currentPkt.status || fsmState}</span>
            </div>
            <div className="bg-black/40 px-3 py-1.5 rounded-xl border border-white/5">
              <span className="text-gray-500 block text-[9px] uppercase">Amostras em Buffer:</span>
              <span className="text-amber-300 font-bold">{dataPoints.length} pacotes</span>
            </div>
          </div>
        </div>

        {/* Vital Signs Cards Grid - Totalmente Dinâmica via Contrato de Sensores Virtuais */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          
          {contract.virtual_sensors.map((sensor: VirtualSensor) => {
            const rawVal = currentPkt[sensor.id] ?? sensorValues[sensor.id] ?? sensor.default_value;
            const valNum = typeof rawVal === 'number' ? rawVal : parseFloat(rawVal) || 0;
            const isOutOfNominal = valNum < sensor.nominal_min || valNum > sensor.nominal_max;
            const isSelected = selectedSensorId === sensor.id;

            return (
              <div
                key={sensor.id}
                onClick={() => setSelectedSensorId(sensor.id)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden ${
                  isSelected
                    ? 'bg-cyan-500/10 border-cyan-500/60 shadow-[0_0_20px_rgba(0,212,255,0.2)]'
                    : 'bg-[#0c0e17] border-white/10 hover:border-white/20'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono uppercase font-bold text-gray-400 truncate max-w-[130px]">
                    {sensor.label}
                  </span>
                  <Gauge size={14} className={isSelected ? 'text-cyan-400' : 'text-gray-500'} />
                </div>

                <div className="text-2xl sm:text-3xl font-black text-white font-mono tracking-tight flex items-baseline gap-1.5">
                  {Number.isInteger(valNum) ? valNum : valNum.toFixed(1)}
                  <span className="text-sm font-normal text-cyan-400">{sensor.unit}</span>
                </div>

                <div className="mt-2 text-[10px] font-mono flex items-center justify-between">
                  <span className="text-gray-500 truncate max-w-[90px]">{sensor.sensor_hardware}</span>
                  <span className={`px-1.5 py-0.5 rounded font-bold ${
                    isOutOfNominal
                      ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                  }`}>
                    {isOutOfNominal ? 'ATENÇÃO' : 'NOMINAL'}
                  </span>
                </div>
              </div>
            );
          })}

          {/* Card: Sinal Wi-Fi (RSSI) */}
          <div
            onClick={() => setSelectedSensorId('rssi')}
            className={`p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden ${
              selectedSensorId === 'rssi'
                ? 'bg-cyan-500/10 border-cyan-500/60 shadow-[0_0_20px_rgba(0,212,255,0.2)]'
                : 'bg-[#0c0e17] border-white/10 hover:border-white/20'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono uppercase font-bold text-gray-400">Sinal Wi-Fi (RSSI)</span>
              <Radio size={16} className="text-cyan-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-white font-mono tracking-tight">
              {currentPkt.rssi ?? -56} <span className="text-sm font-normal text-cyan-400">dBm</span>
            </div>
            <div className="mt-2 text-[10px] font-mono text-gray-400 flex items-center justify-between">
              <span>Link RF:</span>
              <span className="text-emerald-400 font-bold">
                {(currentPkt.rssi ?? -56) > -65 ? 'EXCELENTE' : (currentPkt.rssi ?? -56) > -75 ? 'BOM' : 'REGULAR'}
              </span>
            </div>
          </div>

          {/* Card: Tensão / Bateria */}
          <div
            onClick={() => setSelectedSensorId(currentPkt.voltage_v !== undefined ? 'voltage_v' : 'bateria_mv')}
            className={`p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden ${
              selectedSensorId === 'bateria_mv' || selectedSensorId === 'voltage_v'
                ? 'bg-purple-500/10 border-purple-500/60 shadow-[0_0_20px_rgba(168,85,247,0.2)]'
                : 'bg-[#0c0e17] border-white/10 hover:border-white/20'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono uppercase font-bold text-gray-400">Tensão Nominal</span>
              <BatteryCharging size={16} className="text-purple-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-white font-mono tracking-tight">
              {currentPkt.voltage_v ? `${currentPkt.voltage_v.toFixed(1)}V` : `${currentPkt.bateria_mv ?? 3300} mV`}
            </div>
            <div className="mt-2 text-[10px] font-mono text-gray-400 flex items-center justify-between">
              <span>Alimentação:</span>
              <span className="text-purple-300 font-bold">ESTABILIZADA</span>
            </div>
          </div>

        </div>

        {/* Resumo de Atuadores Conectados */}
        {contract.virtual_actuators && contract.virtual_actuators.length > 0 && (
          <div className="bg-[#0b0f19] border border-white/10 rounded-2xl p-4 flex flex-wrap items-center gap-4">
            <span className="text-xs font-mono font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
              <Zap size={14} className="text-emerald-400" />
              Estado Atual dos Atuadores:
            </span>
            <div className="flex flex-wrap items-center gap-3">
              {contract.virtual_actuators.map((act) => {
                const state = actuatorStates[act.id] || currentPkt[act.id] || act.default_state || 'DESLIGADO';
                const isAct = state !== 'DESLIGADO' && state !== 'DESLIGADA' && state !== 'SILENCIOSO' && state !== 'TRAVADA';
                return (
                  <div key={act.id} className="flex items-center gap-2 px-3 py-1 rounded-xl bg-[#07090e] border border-white/5 text-xs font-mono">
                    <span className={`w-2 h-2 rounded-full ${isAct ? 'bg-emerald-400 shadow-[0_0_8px_#10b981]' : 'bg-gray-600'}`} />
                    <span className="text-gray-300 font-bold">{act.label}:</span>
                    <span className={isAct ? 'text-emerald-400 font-bold' : 'text-gray-400'}>{state}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Gráfico Recharts de Séries Temporais com Seletor Dinâmico de Métrica */}
        <div className="bg-[#0e1017] border border-white/10 rounded-2xl p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-white font-extrabold text-sm sm:text-base tracking-tight font-display flex items-center gap-2">
                <Activity size={16} className="text-cyan-400" />
                Telemetria em Séries Temporais // {chartLabel}
              </h2>
              <p className="text-xs text-gray-400 font-mono">
                Amostragem em tempo real emitida pelo nó microcontrolado
              </p>
            </div>

            {/* Abas Dinâmicas de Métricas */}
            <div className="flex flex-wrap items-center gap-1.5 bg-black/40 p-1 rounded-xl border border-white/5">
              {contract.virtual_sensors.map((sensor) => (
                <button
                  key={sensor.id}
                  onClick={() => setSelectedSensorId(sensor.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-colors ${
                    selectedSensorId === sensor.id
                      ? 'bg-cyan-500 text-black shadow-[0_0_10px_rgba(0,212,255,0.4)]'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {sensor.label}
                </button>
              ))}

              <button
                onClick={() => setSelectedSensorId('rssi')}
                className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-colors ${
                  selectedSensorId === 'rssi'
                    ? 'bg-cyan-500 text-black shadow-[0_0_10px_rgba(0,212,255,0.4)]'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                RSSI
              </button>

              <button
                onClick={() => setSelectedSensorId(currentPkt.voltage_v !== undefined ? 'voltage_v' : 'bateria_mv')}
                className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-colors ${
                  selectedSensorId === 'bateria_mv' || selectedSensorId === 'voltage_v'
                    ? 'bg-purple-500 text-white shadow-[0_0_10px_rgba(168,85,247,0.4)]'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                Tensão
              </button>
            </div>
          </div>

          {/* Gráfico Recharts */}
          <div className="h-[280px] w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dataPoints} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="metricGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00d4ff" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#00d4ff" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis 
                  dataKey="timestamp" 
                  stroke="#64748b" 
                  fontSize={10} 
                  fontFamily="'JetBrains Mono', monospace" 
                />
                <YAxis 
                  stroke="#64748b" 
                  fontSize={10} 
                  fontFamily="'JetBrains Mono', monospace" 
                  unit={` ${chartUnit}`}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#0c0e17', 
                    borderColor: 'rgba(0,212,255,0.3)', 
                    borderRadius: '12px',
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: '11px',
                    color: '#fff'
                  }} 
                />
                <Area 
                  type="monotone" 
                  dataKey={selectedSensorId} 
                  stroke="#00d4ff" 
                  strokeWidth={2} 
                  fillOpacity={1} 
                  fill="url(#metricGradient)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Painel Inferior: Terminal de Pacotes & Payload JSON */}
        <div className="bg-[#0e1017] border border-white/10 rounded-2xl p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Terminal size={16} className="text-emerald-400" />
              <h3 className="text-white font-extrabold text-sm tracking-wide font-display">
                Terminal de Ingestão & Payload JSON Bruto
              </h3>
            </div>
            <button
              onClick={handleCopyLatestJson}
              className="px-3 py-1 bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 transition-all"
            >
              {copiedPayload ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
              {copiedPayload ? 'Copiado!' : 'Copiar Payload'}
            </button>
          </div>

          <div className="bg-[#05070c] border border-white/5 rounded-xl p-4 font-mono text-xs text-cyan-300 overflow-x-auto max-h-56 custom-scrollbar">
            <pre>{JSON.stringify(currentPkt, null, 2)}</pre>
          </div>
        </div>

      </div>
    </div>
  );
}
