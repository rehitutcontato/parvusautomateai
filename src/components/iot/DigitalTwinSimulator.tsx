// ============================================================================
// PARVUS AUTOMATE - DIGITAL TWIN & INTERACTIVE REFERENCE SIMULATOR
// Espelho Virtual e Simulador Comportamental de Hardware em Tempo Real
// Zero-Lock-In: Validação comportamental antes da montagem física na bancada
// ============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Sliders, Play, Pause, RotateCcw, Activity, Zap, Cpu, Radio, Shield, 
  Thermometer, Wind, Droplets, Weight, Gauge, CheckCircle2, AlertTriangle, 
  Send, Terminal, Layers, ArrowRight, Volume2, Sparkles, RefreshCw, Info,
  Power, Check, Clock
} from 'lucide-react';
import { detectDeviceCategory } from '../../lib/iotRepairHelper';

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
  const category = detectDeviceCategory(project);
  const placa = project?.placa || 'ESP32 WROOM-32';
  const titulo = project?.titulo || 'Protótipo de Automação IoT';

  // --- MODOS DE SIMULAÇÃO ---
  const [isAutoSimulating, setIsAutoSimulating] = useState<boolean>(true);
  const [simulationSpeed, setSimulationSpeed] = useState<number>(1); // 1x, 2x, 5x
  const [syncStatus, setSyncStatus] = useState<string | null>(null);

  // --- VARIÁVEIS FÍSICAS SIMULADAS (SLIDERS) ---
  // Clima / Termostato
  const [simTemperature, setSimTemperature] = useState<number>(26.5);
  const [simHumidity, setSimHumidity] = useState<number>(62.0);
  const [targetTemp, setTargetTemp] = useState<number>(24.0);
  const [hysteresisDelta, setHysteresisDelta] = useState<number>(1.5);

  // Balança / Peso
  const [simWeight, setSimWeight] = useState<number>(1250.0);
  const [simTareOffset, setSimTareOffset] = useState<number>(0.0);
  const [isStable, setIsStable] = useState<boolean>(true);

  // Nível / Tanque
  const [simLevelPct, setSimLevelPct] = useState<number>(45.0);

  // Energia / Corrente
  const [simCurrentAmps, setSimCurrentAmps] = useState<number>(4.8);

  // Genérico
  const [simAnalogVal, setSimAnalogVal] = useState<number>(512);
  const [simDigitalButton, setSimDigitalButton] = useState<boolean>(false);

  // --- ESTADOS DOS ATUADORES DA FSM ---
  const [relayState, setRelayState] = useState<boolean>(false);
  const [coolerFanActive, setCoolerFanActive] = useState<boolean>(false);
  const [alarmActive, setAlarmActive] = useState<boolean>(false);
  const [statusLed, setStatusLed] = useState<boolean>(false);
  const [fsmStateName, setFsmStateName] = useState<string>('IDLE');
  const [uptimeSeconds, setUptimeSeconds] = useState<number>(45);

  // --- FSM COGNITIVA EM TEMPO REAL (GÊMEO DIGITAL) ---
  useEffect(() => {
    if (category === 'weather') {
      const highCutoff = targetTemp + hysteresisDelta;
      const lowCutoff = targetTemp - hysteresisDelta;

      if (simTemperature >= 38.0) {
        setFsmStateName('ALERTA_SOBRETEMPERATURA');
        setRelayState(true);
        setCoolerFanActive(true);
        setAlarmActive(true);
        setStatusLed(true);
      } else if (simTemperature > highCutoff) {
        setFsmStateName('RESFRIANDO (COOLING)');
        setRelayState(true);
        setCoolerFanActive(true);
        setAlarmActive(false);
        setStatusLed(true);
      } else if (simTemperature < lowCutoff) {
        setFsmStateName('REPOUSO (IDLE - BANDA MORTA)');
        setRelayState(false);
        setCoolerFanActive(false);
        setAlarmActive(false);
        setStatusLed(false);
      } else {
        setFsmStateName(relayState ? 'RESFRIANDO (HISTERESE ATIVA)' : 'ESTÁVEL (ZONA DE CONFORTO)');
      }
    } else if (category === 'scale') {
      const netWeight = Math.max(0, simWeight - simTareOffset);
      if (netWeight > 5000.0) {
        setFsmStateName('SOBRECARGA_CRITICA');
        setAlarmActive(true);
        setStatusLed(false);
      } else {
        setFsmStateName(isStable ? 'ESTAVEL_PRONTO' : 'PESANDO_AMOSTRANDO');
        setAlarmActive(false);
        setStatusLed(isStable);
      }
    } else if (category === 'tank') {
      if (simLevelPct < 20.0) {
        setFsmStateName('BOMBA_LIGADA (NIVEL_BAIXO)');
        setRelayState(true);
        setAlarmActive(simLevelPct < 10.0);
      } else if (simLevelPct >= 85.0) {
        setFsmStateName('BOMBA_DESLIGADA (RESERVATORIO_CHEIO)');
        setRelayState(false);
        setAlarmActive(false);
      } else {
        setFsmStateName(relayState ? 'ENCHENDO (HISTERESE)' : 'OPERACAO_NORMAL');
      }
    } else if (category === 'energy') {
      if (simCurrentAmps > 15.0) {
        setFsmStateName('DISJUNTOR_DESARMADO (SOBRECORRENTE)');
        setRelayState(false);
        setAlarmActive(true);
      } else {
        setFsmStateName('CORRENTE_NOMINAL_SEGURA');
        setRelayState(true);
        setAlarmActive(false);
      }
    } else {
      setFsmStateName(relayState ? 'ATUADOR_ENERGIZADO' : 'SISTEMA_STANDBY');
    }
  }, [category, simTemperature, targetTemp, hysteresisDelta, simWeight, simTareOffset, isStable, simLevelPct, simCurrentAmps, relayState]);

  // --- MOTOR DE FÍSICA AUTO-SIMULADA (DINÂMICA AMBIENTAL CONTÍNUA) ---
  useEffect(() => {
    if (!isAutoSimulating) return;

    const interval = setInterval(() => {
      setUptimeSeconds(prev => prev + 1);

      if (category === 'weather') {
        setSimTemperature(prev => {
          // Se cooler estiver ligado, temperatura cai gradualmente; se desligado, sobe com calor ambiente
          const delta = coolerFanActive ? -0.25 * simulationSpeed : +0.15 * simulationSpeed;
          const noise = (Math.random() - 0.5) * 0.05;
          return Math.round((prev + delta + noise) * 10) / 10;
        });
      } else if (category === 'scale') {
        // Leves flutuações de ruído no ADC
        setIsStable(Math.random() > 0.15);
      } else if (category === 'tank') {
        setSimLevelPct(prev => {
          const delta = relayState ? +1.2 * simulationSpeed : -0.6 * simulationSpeed;
          return Math.max(0, Math.min(100, Math.round((prev + delta) * 10) / 10));
        });
      }
    }, 1000 / simulationSpeed);

    return () => clearInterval(interval);
  }, [isAutoSimulating, simulationSpeed, category, coolerFanActive, relayState]);

  // --- TELEMETRIA CONTRATUAL EM TEMPO REAL (MATCH EXATO DO FIRMWARE C++) ---
  const contractPayload = useMemo(() => {
    if (category === 'scale') {
      const netWeight = Math.max(0, simWeight - simTareOffset);
      return {
        device_id: 'esp32_scale_01',
        hardware: placa,
        tipo: 'BALANCA_HX711',
        peso: Math.round(netWeight * 10) / 10,
        unidade: 'g',
        tara: simTareOffset,
        estavel: isStable,
        adc_raw: Math.round(840000 + (netWeight * 2280)),
        rssi: -58,
        uptime_s: uptimeSeconds,
        status: fsmStateName
      };
    }
    if (category === 'tank') {
      return {
        device_id: 'esp32_tank_01',
        hardware: placa,
        tipo: 'RESERVATORIO_NIVEL',
        nivel_pct: simLevelPct,
        distancia_cm: Math.round((100 - simLevelPct) * 10) / 10,
        bomba_ativa: relayState,
        uptime_s: uptimeSeconds,
        status: fsmStateName
      };
    }
    if (category === 'energy') {
      return {
        device_id: 'esp32_energy_01',
        hardware: placa,
        tipo: 'MONITOR_ENERGIA',
        corrente_a: simCurrentAmps,
        tensao_v: 127.0,
        potencia_w: Math.round(simCurrentAmps * 127.0 * 10) / 10,
        rele_ativo: relayState,
        sobrecarga: alarmActive,
        uptime_s: uptimeSeconds,
        status: fsmStateName
      };
    }
    // Weather / Termostato default
    return {
      device_id: 'esp32_clima_01',
      hardware: placa,
      tipo: 'CLIMATIZACAO_DHT22',
      temperatura: simTemperature,
      umidade: simHumidity,
      target_temp: targetTemp,
      rele_1: relayState,
      cooler_ativo: coolerFanActive,
      cooler_rpm: coolerFanActive ? 2800 : 0,
      alarme_critico: alarmActive,
      uptime_s: uptimeSeconds,
      status: fsmStateName
    };
  }, [category, placa, simWeight, simTareOffset, isStable, simLevelPct, relayState, simCurrentAmps, alarmActive, simTemperature, simHumidity, targetTemp, coolerFanActive, uptimeSeconds, fsmStateName]);

  const handleSyncToMonitor = () => {
    if (onDispatchTelemetry) {
      onDispatchTelemetry(contractPayload);
      setSyncStatus('Telemetria sincronizada com o Monitor e Webhooks!');
      setTimeout(() => setSyncStatus(null), 3000);
    }
  };

  const handleManualTare = () => {
    setSimTareOffset(simWeight);
    setIsStable(true);
  };

  return (
    <div className={`flex flex-col gap-6 text-gray-200 ${className}`}>
      {/* HEADER DE REPOSICIONAMENTO ESTRATÉGICO */}
      <div className="bg-[#0b0f19] border border-[#00d4ff]/30 rounded-xl p-5 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#00d4ff]/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-lg bg-[#00d4ff]/15 text-[#00d4ff] border border-[#00d4ff]/30">
                <Cpu size={20} />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-white tracking-wide uppercase">
                    Gêmeo Digital & Simulador Comportamental (Digital Twin)
                  </h2>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-[#00ff88]/15 text-[#00ff88] border border-[#00ff88]/30">
                    Zero Lock-In
                  </span>
                </div>
                <p className="text-xs text-gray-400 mt-0.5">
                  Simulação em tempo real da lógica do microcontrolador ({placa}) antes de ligar o ferro de solda.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center flex-wrap gap-2.5">
            <button
              onClick={() => setIsAutoSimulating(!isAutoSimulating)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer border ${
                isAutoSimulating 
                  ? 'bg-[#00ff88]/15 text-[#00ff88] border-[#00ff88]/40 shadow-sm shadow-[#00ff88]/20'
                  : 'bg-white/5 text-gray-400 border-white/10 hover:text-white'
              }`}
            >
              {isAutoSimulating ? <Pause size={13} /> : <Play size={13} />}
              {isAutoSimulating ? 'Dinâmica Física: Ativa' : 'Pausado (Manual)'}
            </button>

            <button
              onClick={handleSyncToMonitor}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#00d4ff]/20 text-[#00d4ff] border border-[#00d4ff]/40 hover:bg-[#00d4ff]/30 transition-all cursor-pointer shadow-sm shadow-[#00d4ff]/20"
            >
              <Send size={13} /> Despachar para Monitor
            </button>
          </div>
        </div>

        {syncStatus && (
          <div className="mt-3 text-xs text-[#00ff88] flex items-center gap-1.5 bg-[#00ff88]/10 px-3 py-1.5 rounded border border-[#00ff88]/30 animate-pulse">
            <CheckCircle2 size={13} /> {syncStatus}
          </div>
        )}
      </div>

      {/* GRADE PRINCIPAL: CENÁRIO FÍSICO INTERATIVO + PAINEL DE CONTROLE DE VARIÁVEIS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* COLUNA ESQUERDA: CENA DOS COMPONENTES E ATUADORES FÍSICOS (7 COLS) */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          <div className="bg-[#090d16] border border-white/10 rounded-xl p-5 flex flex-col h-full shadow-lg">
            <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
              <div className="flex items-center gap-2 text-xs font-bold text-gray-300 uppercase tracking-wider">
                <Activity size={14} className="text-[#00d4ff]" />
                Cena Visual do Hardware & Atuadores Físicos
              </div>
              <div className="flex items-center gap-2 text-[11px] font-mono text-gray-400">
                <span>FSM:</span>
                <span className="font-bold text-[#00ff88] px-2 py-0.5 rounded bg-[#00ff88]/10 border border-[#00ff88]/20">
                  {fsmStateName}
                </span>
              </div>
            </div>

            {/* RENDERIZAÇÃO ESPECÍFICA DA CENA POR CATEGORIA */}
            {category === 'weather' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-auto">
                {/* 1. Módulo Relé de Climatização */}
                <div className={`p-4 rounded-xl border transition-all ${
                  relayState 
                    ? 'bg-[#00ff88]/10 border-[#00ff88]/50 shadow-lg shadow-[#00ff88]/15' 
                    : 'bg-black/30 border-white/10 opacity-70'
                }`}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-gray-300 flex items-center gap-1.5">
                      <Zap size={14} className={relayState ? 'text-[#00ff88]' : 'text-gray-500'} />
                      Relé de Potência (GPIO 16)
                    </span>
                    <span className={`w-2.5 h-2.5 rounded-full ${relayState ? 'bg-[#00ff88] animate-ping' : 'bg-gray-600'}`} />
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-black font-mono text-white">
                        {relayState ? 'ENERGIZADO' : 'ABERTO'}
                      </div>
                      <div className="text-[11px] text-gray-400 mt-0.5">
                        {relayState ? 'Bobina ativada (10A 250V)' : 'Circuito desativado'}
                      </div>
                    </div>
                    <button
                      onClick={() => setRelayState(!relayState)}
                      className="px-2.5 py-1 text-[11px] font-bold rounded bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                    >
                      Forçar
                    </button>
                  </div>
                </div>

                {/* 2. Cooler / Ventilador com Rotação CSS */}
                <div className={`p-4 rounded-xl border transition-all ${
                  coolerFanActive 
                    ? 'bg-[#00d4ff]/10 border-[#00d4ff]/50 shadow-lg shadow-[#00d4ff]/15' 
                    : 'bg-black/30 border-white/10 opacity-70'
                }`}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-gray-300 flex items-center gap-1.5">
                      <Wind size={14} className={coolerFanActive ? 'text-[#00d4ff]' : 'text-gray-500'} />
                      Cooler de Exaustão (GPIO 17)
                    </span>
                    <span className="text-[11px] font-mono font-bold text-[#00d4ff]">
                      {coolerFanActive ? '2800 RPM' : '0 RPM'}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-black/40 border border-white/10">
                      <Wind 
                        size={32} 
                        className={`text-[#00d4ff] transition-all ${coolerFanActive ? 'animate-spin' : ''}`}
                        style={{ animationDuration: coolerFanActive ? '0.6s' : '0s' }}
                      />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">
                        {coolerFanActive ? 'Exaustão Forçada Ativa' : 'Em Repouso'}
                      </div>
                      <div className="text-[11px] text-gray-400">
                        Fluxo de ar dissipando calor
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. Display LCD/OLED Virtual de Bancada */}
                <div className="sm:col-span-2 p-4 rounded-xl bg-[#03060c] border border-[#00d4ff]/30 font-mono">
                  <div className="flex items-center justify-between border-b border-[#00d4ff]/20 pb-1.5 mb-2 text-[10px] text-[#00d4ff] uppercase tracking-wider">
                    <span>Display I2C Virtual (SSD1306 128x64)</span>
                    <span>Uptime: {uptimeSeconds}s</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 py-1">
                    <div>
                      <div className="text-[11px] text-gray-400">SENSOR DHT22:</div>
                      <div className="text-xl font-bold text-white tracking-wider">
                        {simTemperature.toFixed(1)}°C <span className="text-xs text-gray-400 font-normal">/ {simHumidity.toFixed(1)}%</span>
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-gray-400">ALVO & HISTERESE:</div>
                      <div className="text-xl font-bold text-[#00ff88] tracking-wider">
                        {targetTemp.toFixed(1)}°C <span className="text-xs text-gray-400 font-normal">(±{hysteresisDelta}°C)</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : category === 'scale' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-auto">
                {/* 1. Indicador Digital de Peso */}
                <div className="sm:col-span-2 p-5 rounded-xl bg-[#03060c] border border-[#00ff88]/30 font-mono flex items-center justify-between">
                  <div>
                    <div className="text-xs text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Weight size={14} className="text-[#00ff88]" />
                      Display de Peso Líquido (HX711 24-bit)
                    </div>
                    <div className="text-4xl font-black text-white mt-2 tracking-wider">
                      {Math.max(0, simWeight - simTareOffset).toFixed(1)} <span className="text-lg font-bold text-[#00ff88]">g</span>
                    </div>
                    <div className="text-[11px] text-gray-400 mt-1">
                      Tara ativa: {simTareOffset.toFixed(1)}g | ADC: {Math.round(840000 + (simWeight * 2280))} counts
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 items-end">
                    <button
                      onClick={handleManualTare}
                      className="px-4 py-2 bg-[#00ff88]/20 hover:bg-[#00ff88]/30 border border-[#00ff88]/40 text-[#00ff88] font-bold text-xs rounded-lg transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <RotateCcw size={13} /> Executar Tara Físico
                    </button>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                      isStable ? 'bg-[#00ff88]/15 text-[#00ff88] border-[#00ff88]/30' : 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30'
                    }`}>
                      {isStable ? 'ESTÁVEL (STABLE)' : 'OSCILANDO...'}
                    </span>
                  </div>
                </div>

                {/* 2. Célula de Carga Strain Gauge */}
                <div className="p-4 rounded-xl bg-black/30 border border-white/10">
                  <div className="text-xs font-bold text-gray-300 uppercase">Ponte de Wheatstone</div>
                  <div className="text-sm text-gray-400 mt-1">Deformação mecânica com compensação térmica</div>
                  <div className="mt-3 w-full bg-white/10 h-2 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all ${simWeight > 5000 ? 'bg-red-500' : 'bg-[#00d4ff]'}`}
                      style={{ width: `${Math.min(100, (simWeight / 5000) * 100)}%` }}
                    />
                  </div>
                </div>

                {/* 3. Alarme de Sobrecarga */}
                <div className={`p-4 rounded-xl border transition-all ${
                  simWeight > 5000 ? 'bg-red-500/15 border-red-500/50 text-red-300' : 'bg-black/30 border-white/10 text-gray-400'
                }`}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase">Buzzer Sobrecarga (&gt;5000g)</span>
                    <Volume2 size={16} className={simWeight > 5000 ? 'text-red-400 animate-bounce' : 'text-gray-600'} />
                  </div>
                  <div className="text-sm font-bold mt-2">
                    {simWeight > 5000 ? 'CRÍTICO: SOBRECARGA ATIVA!' : 'Normal (Dentro da faixa nominal)'}
                  </div>
                </div>
              </div>
            ) : category === 'tank' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-auto">
                <div className="p-4 rounded-xl bg-black/30 border border-white/10 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-300 uppercase flex items-center gap-1.5">
                      <Droplets size={14} className="text-cyan-400" />
                      Reservatório de Água (HC-SR04)
                    </span>
                    <span className="text-xs font-mono font-bold text-cyan-400">{simLevelPct.toFixed(1)}%</span>
                  </div>
                  <div className="my-3 w-full bg-white/10 h-24 rounded-lg overflow-hidden flex flex-col justify-end p-1 border border-white/10 relative">
                    <div 
                      className="w-full bg-gradient-to-t from-cyan-600 to-cyan-400 rounded transition-all duration-300 flex items-center justify-center text-[10px] font-bold text-black font-mono shadow-inner"
                      style={{ height: `${Math.max(8, simLevelPct)}%` }}
                    >
                      {simLevelPct > 15 ? `${simLevelPct.toFixed(0)}%` : ''}
                    </div>
                  </div>
                  <div className="text-[11px] text-gray-400">
                    Distância do eco: {(100 - simLevelPct).toFixed(1)} cm
                  </div>
                </div>

                <div className={`p-4 rounded-xl border flex flex-col justify-between transition-all ${
                  relayState ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-300' : 'bg-black/30 border-white/10 text-gray-400'
                }`}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase">Bomba Hidráulica (Relé 16)</span>
                    <span className={`w-2.5 h-2.5 rounded-full ${relayState ? 'bg-cyan-400 animate-ping' : 'bg-gray-600'}`} />
                  </div>
                  <div className="text-2xl font-black font-mono text-white mt-2">
                    {relayState ? 'BOMBEANDO ÁGUA' : 'STANDBY'}
                  </div>
                  <div className="text-[11px] text-gray-400 mt-1">
                    {relayState ? 'Alimentando reservatório (< 20%)' : 'Desligada (Nível >= 85%)'}
                  </div>
                </div>
              </div>
            ) : category === 'energy' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-auto">
                <div className="p-4 rounded-xl bg-black/30 border border-white/10">
                  <div className="text-xs font-bold text-gray-300 uppercase flex items-center gap-1.5">
                    <Zap size={14} className="text-amber-400" />
                    Medição de Corrente (ACS712)
                  </div>
                  <div className="text-3xl font-black font-mono text-white mt-2">
                    {simCurrentAmps.toFixed(2)} <span className="text-lg font-bold text-amber-400">A</span>
                  </div>
                  <div className="text-[11px] text-gray-400 mt-1">
                    Potência Ativa: {(simCurrentAmps * 127).toFixed(1)} W @ 127V RMS
                  </div>
                </div>

                <div className={`p-4 rounded-xl border transition-all ${
                  alarmActive ? 'bg-rose-500/15 border-rose-500/50 text-rose-300' : 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
                }`}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase">Disjuntor / Relé Cutoff</span>
                    <Shield size={16} className={alarmActive ? 'text-rose-400 animate-bounce' : 'text-emerald-400'} />
                  </div>
                  <div className="text-2xl font-black font-mono text-white mt-2">
                    {alarmActive ? 'DESARMADO (CORTE)' : 'CIRCUITO FECHADO'}
                  </div>
                  <div className="text-[11px] text-gray-400 mt-1">
                    {alarmActive ? 'Proteção contra curto/sobrecarga ativada' : 'Operação nominal segura'}
                  </div>
                </div>
              </div>
            ) : (
              /* Fallback Genérico */
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-auto">
                <div className="p-4 rounded-xl bg-black/30 border border-white/10">
                  <div className="text-xs font-bold text-gray-300 uppercase">Atuador Principal (Relé)</div>
                  <div className="text-2xl font-bold font-mono text-white mt-2">
                    {relayState ? 'LIGADO (ON)' : 'DESLIGADO (OFF)'}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-black/30 border border-white/10">
                  <div className="text-xs font-bold text-gray-300 uppercase">Alarme do Sistema</div>
                  <div className="text-2xl font-bold font-mono text-white mt-2">
                    {alarmActive ? 'DISPARADO' : 'SILENCIOSO'}
                  </div>
                </div>
              </div>
            )}

            {/* TABELA VERDADE INTERATIVA DA FSM (DINÂMICA POR CATEGORIA) */}
            <div className="mt-5 border-t border-white/10 pt-4">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gray-300 mb-2.5">
                <Layers size={13} className="text-[#00d4ff]" />
                Tabela Verdade & Regras Comportamentais da FSM ({category.toUpperCase()})
              </div>
              <div className="overflow-x-auto">
                {category === 'weather' ? (
                  <table className="w-full text-left text-xs font-mono">
                    <thead>
                      <tr className="text-gray-400 border-b border-white/10 text-[11px]">
                        <th className="py-1 px-2">Entrada Física</th>
                        <th className="py-1 px-2">Condição</th>
                        <th className="py-1 px-2">Relé</th>
                        <th className="py-1 px-2">Cooler</th>
                        <th className="py-1 px-2">Ação do Sistema</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className={`border-b border-white/5 ${fsmStateName.includes('RESFRIANDO') ? 'bg-[#00ff88]/15 text-[#00ff88] font-bold' : 'text-gray-400'}`}>
                        <td className="py-1.5 px-2">Temp &gt; Alvo + Δ</td>
                        <td className="py-1.5 px-2">&gt; {(targetTemp + hysteresisDelta).toFixed(1)}°C</td>
                        <td className="py-1.5 px-2 text-white">LIGADO</td>
                        <td className="py-1.5 px-2 text-white">2800 RPM</td>
                        <td className="py-1.5 px-2">Aciona resfriamento forçado</td>
                      </tr>
                      <tr className={`border-b border-white/5 ${fsmStateName.includes('REPOUSO') ? 'bg-[#00d4ff]/15 text-[#00d4ff] font-bold' : 'text-gray-400'}`}>
                        <td className="py-1.5 px-2">Temp &lt; Alvo - Δ</td>
                        <td className="py-1.5 px-2">&lt; {(targetTemp - hysteresisDelta).toFixed(1)}°C</td>
                        <td className="py-1.5 px-2">DESLIGADO</td>
                        <td className="py-1.5 px-2">0 RPM</td>
                        <td className="py-1.5 px-2">Corta refrigeração (economia)</td>
                      </tr>
                      <tr className={`${fsmStateName.includes('ALERTA') ? 'bg-red-500/20 text-red-300 font-bold' : 'text-gray-400'}`}>
                        <td className="py-1.5 px-2">Temp &gt; 38°C</td>
                        <td className="py-1.5 px-2">&gt; 38.0°C</td>
                        <td className="py-1.5 px-2 text-red-400">EMERGÊNCIA</td>
                        <td className="py-1.5 px-2 text-red-400">MAX</td>
                        <td className="py-1.5 px-2 text-red-400">Dispara buzzer e alerta térmico</td>
                      </tr>
                    </tbody>
                  </table>
                ) : category === 'scale' ? (
                  <table className="w-full text-left text-xs font-mono">
                    <thead>
                      <tr className="text-gray-400 border-b border-white/10 text-[11px]">
                        <th className="py-1 px-2">Carga Física</th>
                        <th className="py-1 px-2">Condição HX711</th>
                        <th className="py-1 px-2">LED Status</th>
                        <th className="py-1 px-2">Buzzer</th>
                        <th className="py-1 px-2">Ação Metrológica</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className={`border-b border-white/5 ${isStable && simWeight <= 5000 ? 'bg-[#00ff88]/15 text-[#00ff88] font-bold' : 'text-gray-400'}`}>
                        <td className="py-1.5 px-2">Peso Estabilizado</td>
                        <td className="py-1.5 px-2">Delta &lt; 1.5g (3 ciclos)</td>
                        <td className="py-1.5 px-2 text-white">LIGADO (Verde)</td>
                        <td className="py-1.5 px-2">SILENCIOSO</td>
                        <td className="py-1.5 px-2">Peso validado pronto para envio</td>
                      </tr>
                      <tr className={`border-b border-white/5 ${!isStable && simWeight <= 5000 ? 'bg-yellow-500/15 text-yellow-300 font-bold' : 'text-gray-400'}`}>
                        <td className="py-1.5 px-2">Carga Oscilando</td>
                        <td className="py-1.5 px-2">Delta &gt;= 1.5g</td>
                        <td className="py-1.5 px-2">DESLIGADO</td>
                        <td className="py-1.5 px-2">SILENCIOSO</td>
                        <td className="py-1.5 px-2">Filtro digital IIR amostrando</td>
                      </tr>
                      <tr className={`${simWeight > 5000 ? 'bg-red-500/20 text-red-300 font-bold' : 'text-gray-400'}`}>
                        <td className="py-1.5 px-2">Sobrecarga (&gt;5kg)</td>
                        <td className="py-1.5 px-2">&gt; 5000.0g</td>
                        <td className="py-1.5 px-2 text-red-400">PISCANDO</td>
                        <td className="py-1.5 px-2 text-red-400">ATIVO</td>
                        <td className="py-1.5 px-2 text-red-400">Alarme sonoro de sobrecarga</td>
                      </tr>
                    </tbody>
                  </table>
                ) : category === 'tank' ? (
                  <table className="w-full text-left text-xs font-mono">
                    <thead>
                      <tr className="text-gray-400 border-b border-white/10 text-[11px]">
                        <th className="py-1 px-2">Nível Tanque</th>
                        <th className="py-1 px-2">Faixa Sensor</th>
                        <th className="py-1 px-2">Relé Bomba</th>
                        <th className="py-1 px-2">Buzzer</th>
                        <th className="py-1 px-2">Ação Hidráulica</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className={`border-b border-white/5 ${simLevelPct < 20 ? 'bg-cyan-500/15 text-cyan-300 font-bold' : 'text-gray-400'}`}>
                        <td className="py-1.5 px-2">Nível Baixo</td>
                        <td className="py-1.5 px-2">&lt; 20%</td>
                        <td className="py-1.5 px-2 text-white">LIGADO</td>
                        <td className="py-1.5 px-2">{simLevelPct < 10 ? 'ATIVO' : 'SILENCIOSO'}</td>
                        <td className="py-1.5 px-2">Liga bomba para encher reservatório</td>
                      </tr>
                      <tr className={`border-b border-white/5 ${simLevelPct >= 20 && simLevelPct < 85 ? 'bg-blue-500/15 text-blue-300 font-bold' : 'text-gray-400'}`}>
                        <td className="py-1.5 px-2">Zona de Histerese</td>
                        <td className="py-1.5 px-2">20% a 85%</td>
                        <td className="py-1.5 px-2">{relayState ? 'LIGADO' : 'DESLIGADO'}</td>
                        <td className="py-1.5 px-2">SILENCIOSO</td>
                        <td className="py-1.5 px-2">Mantém estado prévio (evita liga/desliga)</td>
                      </tr>
                      <tr className={`${simLevelPct >= 85 ? 'bg-emerald-500/15 text-emerald-300 font-bold' : 'text-gray-400'}`}>
                        <td className="py-1.5 px-2">Reservatório Cheio</td>
                        <td className="py-1.5 px-2">&gt;= 85%</td>
                        <td className="py-1.5 px-2 text-emerald-400">DESLIGADO</td>
                        <td className="py-1.5 px-2">SILENCIOSO</td>
                        <td className="py-1.5 px-2">Desliga bomba para evitar transbordo</td>
                      </tr>
                    </tbody>
                  </table>
                ) : category === 'energy' ? (
                  <table className="w-full text-left text-xs font-mono">
                    <thead>
                      <tr className="text-gray-400 border-b border-white/10 text-[11px]">
                        <th className="py-1 px-2">Corrente AC</th>
                        <th className="py-1 px-2">Faixa Sensor</th>
                        <th className="py-1 px-2">Relé Carga</th>
                        <th className="py-1 px-2">Alarme</th>
                        <th className="py-1 px-2">Ação Elétrica</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className={`border-b border-white/5 ${simCurrentAmps <= 15 ? 'bg-emerald-500/15 text-emerald-300 font-bold' : 'text-gray-400'}`}>
                        <td className="py-1.5 px-2">Regime Seguro</td>
                        <td className="py-1.5 px-2">&lt;= 15.0A</td>
                        <td className="py-1.5 px-2 text-white">FECHADO (ON)</td>
                        <td className="py-1.5 px-2">SILENCIOSO</td>
                        <td className="py-1.5 px-2">Carga alimentada continuamente</td>
                      </tr>
                      <tr className={`${simCurrentAmps > 15 ? 'bg-rose-500/20 text-rose-300 font-bold' : 'text-gray-400'}`}>
                        <td className="py-1.5 px-2">Sobrecorrente</td>
                        <td className="py-1.5 px-2">&gt; 15.0A</td>
                        <td className="py-1.5 px-2 text-rose-400">ABERTO (CORTE)</td>
                        <td className="py-1.5 px-2 text-rose-400">DISPARADO</td>
                        <td className="py-1.5 px-2 text-rose-400">Desarme automático do disjuntor</td>
                      </tr>
                    </tbody>
                  </table>
                ) : (
                  <table className="w-full text-left text-xs font-mono">
                    <thead>
                      <tr className="text-gray-400 border-b border-white/10 text-[11px]">
                        <th className="py-1 px-2">Entrada Digital/Analógica</th>
                        <th className="py-1 px-2">Condição</th>
                        <th className="py-1 px-2">Relé</th>
                        <th className="py-1 px-2">LED Status</th>
                        <th className="py-1 px-2">Ação do Sistema</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className={`border-b border-white/5 ${simDigitalButton ? 'bg-[#00ff88]/15 text-[#00ff88] font-bold' : 'text-gray-400'}`}>
                        <td className="py-1.5 px-2">Botão Físico Pressionado</td>
                        <td className="py-1.5 px-2">Pino 4 == LOW</td>
                        <td className="py-1.5 px-2 text-white">TOGGLE</td>
                        <td className="py-1.5 px-2 text-white">LIGADO</td>
                        <td className="py-1.5 px-2">Alterna estado do atuador principal</td>
                      </tr>
                      <tr className={`border-b border-white/5 ${simAnalogVal > 512 ? 'bg-[#00d4ff]/15 text-[#00d4ff] font-bold' : 'text-gray-400'}`}>
                        <td className="py-1.5 px-2">Entrada Analógica &gt; 50%</td>
                        <td className="py-1.5 px-2">ADC &gt; 512</td>
                        <td className="py-1.5 px-2">{relayState ? 'ATIVO' : 'IDLE'}</td>
                        <td className="py-1.5 px-2">ATIVO</td>
                        <td className="py-1.5 px-2">Dispara gatilho por leitura analógica</td>
                      </tr>
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* COLUNA DIREITA: SLIDERS AMBIENTAIS E CONTRATO DE PAYLOAD (5 COLS) */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          {/* SLIDERS DE VARIÁVEIS FÍSICAS */}
          <div className="bg-[#090d16] border border-white/10 rounded-xl p-5 shadow-lg">
            <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
              <span className="text-xs font-bold text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                <Sliders size={14} className="text-[#00ff88]" />
                Injeção de Variáveis Físicas
              </span>
              <span className="text-[10px] text-gray-400">Arraste para testar a FSM</span>
            </div>

            {category === 'weather' ? (
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-300 flex items-center gap-1">
                      <Thermometer size={13} className="text-red-400" /> Temperatura Simulada
                    </span>
                    <span className="font-bold text-white font-mono">{simTemperature.toFixed(1)}°C</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={45}
                    step={0.5}
                    value={simTemperature}
                    onChange={(e) => {
                      setIsAutoSimulating(false);
                      setSimTemperature(parseFloat(e.target.value));
                    }}
                    className="w-full accent-[#00d4ff] bg-white/10 h-2 rounded cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-gray-500 font-mono mt-1">
                    <span>10°C (Frio)</span>
                    <span>24°C (Alvo)</span>
                    <span>45°C (Crítico)</span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-300 flex items-center gap-1">
                      <Droplets size={13} className="text-blue-400" /> Umidade Relativa
                    </span>
                    <span className="font-bold text-white font-mono">{simHumidity.toFixed(1)}%</span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={95}
                    step={1}
                    value={simHumidity}
                    onChange={(e) => setSimHumidity(parseFloat(e.target.value))}
                    className="w-full accent-[#00ff88] bg-white/10 h-2 rounded cursor-pointer"
                  />
                </div>

                <div className="border-t border-white/10 pt-3">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-400">Setpoint / Alvo Desejado</span>
                    <span className="font-bold text-[#00ff88] font-mono">{targetTemp.toFixed(1)}°C</span>
                  </div>
                  <input
                    type="range"
                    min={18}
                    max={30}
                    step={0.5}
                    value={targetTemp}
                    onChange={(e) => setTargetTemp(parseFloat(e.target.value))}
                    className="w-full accent-[#00ff88] bg-white/10 h-2 rounded cursor-pointer"
                  />
                </div>
              </div>
            ) : category === 'scale' ? (
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-300 flex items-center gap-1">
                      <Weight size={13} className="text-[#00ff88]" /> Carga na Célula (Grama)
                    </span>
                    <span className="font-bold text-white font-mono">{simWeight.toFixed(1)}g</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={6000}
                    step={10}
                    value={simWeight}
                    onChange={(e) => {
                      setIsAutoSimulating(false);
                      setSimWeight(parseFloat(e.target.value));
                    }}
                    className="w-full accent-[#00ff88] bg-white/10 h-2 rounded cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-gray-500 font-mono mt-1">
                    <span>0g (Zero)</span>
                    <span>2500g</span>
                    <span>5000g (Cap. Máx)</span>
                  </div>
                </div>
                <div className="pt-1">
                  <button
                    onClick={handleManualTare}
                    className="w-full py-2 bg-[#00ff88]/15 hover:bg-[#00ff88]/25 border border-[#00ff88]/40 text-[#00ff88] font-bold text-xs rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw size={13} /> Zerar / Executar Tara
                  </button>
                </div>
              </div>
            ) : category === 'tank' ? (
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-300 flex items-center gap-1">
                      <Droplets size={13} className="text-cyan-400" /> Nível do Reservatório
                    </span>
                    <span className="font-bold text-white font-mono">{simLevelPct.toFixed(1)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={simLevelPct}
                    onChange={(e) => {
                      setIsAutoSimulating(false);
                      setSimLevelPct(parseFloat(e.target.value));
                    }}
                    className="w-full accent-cyan-400 bg-white/10 h-2 rounded cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-gray-500 font-mono mt-1">
                    <span>0% (Vazio)</span>
                    <span className="text-cyan-400 font-bold">20% (Liga)</span>
                    <span className="text-emerald-400 font-bold">85% (Corte)</span>
                    <span>100% (Cheio)</span>
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-black/40 border border-white/5 text-[11px] font-mono flex justify-between">
                  <span className="text-gray-400">Distância HC-SR04:</span>
                  <span className="text-cyan-300 font-bold">{(100 - simLevelPct).toFixed(1)} cm</span>
                </div>
              </div>
            ) : category === 'energy' ? (
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-300 flex items-center gap-1">
                      <Zap size={13} className="text-amber-400" /> Corrente AC Simulada (ACS712)
                    </span>
                    <span className="font-bold text-white font-mono">{simCurrentAmps.toFixed(2)} A</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={25}
                    step={0.1}
                    value={simCurrentAmps}
                    onChange={(e) => {
                      setIsAutoSimulating(false);
                      setSimCurrentAmps(parseFloat(e.target.value));
                    }}
                    className="w-full accent-amber-400 bg-white/10 h-2 rounded cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-gray-500 font-mono mt-1">
                    <span>0.0A (Sem Carga)</span>
                    <span className="text-amber-400 font-bold">15.0A (Limite Máx)</span>
                    <span className="text-rose-400 font-bold">25.0A (Curto)</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                  <div className="p-2.5 rounded bg-black/40 border border-white/5">
                    <div className="text-gray-400">Potência (127V):</div>
                    <div className="text-amber-300 font-bold text-sm">{(simCurrentAmps * 127).toFixed(1)} W</div>
                  </div>
                  <div className="p-2.5 rounded bg-black/40 border border-white/5">
                    <div className="text-gray-400">Disjuntor:</div>
                    <div className={`font-bold text-sm ${simCurrentAmps > 15 ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {simCurrentAmps > 15 ? 'DESARMADO' : 'NORMAL'}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-300">Entrada Analógica (ADC)</span>
                    <span className="font-bold text-white font-mono">{simAnalogVal} / 1023</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1023}
                    step={1}
                    value={simAnalogVal}
                    onChange={(e) => {
                      setIsAutoSimulating(false);
                      setSimAnalogVal(parseInt(e.target.value, 10));
                    }}
                    className="w-full accent-[#00d4ff] bg-white/10 h-2 rounded cursor-pointer"
                  />
                </div>
                <div className="pt-2">
                  <button
                    onClick={() => setSimDigitalButton(!simDigitalButton)}
                    className={`w-full py-2.5 rounded-lg font-bold text-xs uppercase tracking-wider border transition-all cursor-pointer ${
                      simDigitalButton 
                        ? 'bg-[#00ff88]/20 border-[#00ff88]/50 text-[#00ff88]' 
                        : 'bg-white/5 border-white/10 text-gray-300 hover:text-white'
                    }`}
                  >
                    Botão Digital (Pino 4): {simDigitalButton ? 'PRESSIONADO (LOW)' : 'SOLTO (HIGH - PULLUP)'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* CONTRATO DE PAYLOAD EM TEMPO REAL (SERIAL USB & MQTT) */}
          <div className="bg-[#090d16] border border-white/10 rounded-xl p-5 shadow-lg flex-1 flex flex-col font-mono">
            <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-3">
              <span className="text-xs font-bold text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                <Terminal size={14} className="text-[#00d4ff]" />
                Contrato de Payload (JSON Emitido)
              </span>
              <span className="text-[10px] text-gray-400">Porta 115200 / MQTT</span>
            </div>

            <pre className="bg-[#04060a] border border-white/10 rounded-lg p-3 text-[11px] text-[#00ff88] leading-relaxed overflow-x-auto flex-1 select-all">
              {JSON.stringify(contractPayload, null, 2)}
            </pre>

            <div className="mt-3 flex items-center justify-between text-[11px] text-gray-400">
              <span>Taxa: 1 pacote a cada 1.5s</span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(JSON.stringify(contractPayload, null, 2));
                  alert('Contrato JSON copiado!');
                }}
                className="text-[#00d4ff] hover:underline cursor-pointer"
              >
                Copiar JSON
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
