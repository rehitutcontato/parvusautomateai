// ============================================================================
// PARVUS INTELLIGENCE V3.0 - UNIFIED REACTIVE SIMULATION BUS (ParvusSimulationBus)
// Barramento de Telemetria e Gêmeo Digital em Tempo Real
// Zero-Lock-In: BroadcastChannel + In-Memory Reactive State + Web Audio Synth
// ============================================================================

import { useEffect, useState, useSyncExternalStore } from 'react';
import { 
  SimulationAndTelemetryContract, 
  ensureSimulationContract, 
  detectDeviceCategory,
  formatSafeTimestamp
} from './iotRepairHelper';

export interface SimulationBusState {
  project: any | null;
  contract: SimulationAndTelemetryContract | null;
  sensorValues: Record<string, number>;
  actuatorStates: Record<string, string>;
  fsmState: string;
  activeAlarms: Array<{ ruleId: string; message: string; severity: 'info' | 'warning' | 'critical' }>;
  latestPacket: any | null;
  history: any[];
  isNoiseActive: boolean;
  uptimeSeconds: number;
}

type SimulationBusListener = (state: SimulationBusState, packet?: any) => void;

class SimulationBusManager {
  private state: SimulationBusState;
  private listeners: Set<SimulationBusListener> = new Set();
  private broadcastChannel: BroadcastChannel | null = null;
  private timer: any = null;
  private lastFormattedSecond: string = '';
  private secondSubIndex: number = 0;
  private phaseAngle: number = 0;

  constructor() {
    this.state = {
      project: null,
      contract: null,
      sensorValues: {},
      actuatorStates: {},
      fsmState: 'ESTAVEL_PRONTO',
      activeAlarms: [],
      latestPacket: null,
      history: [],
      isNoiseActive: false,
      uptimeSeconds: 0
    };

    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      try {
        this.broadcastChannel = new BroadcastChannel('parvus_simulation_bus_v3');
        this.broadcastChannel.onmessage = (event) => {
          if (event.data?.type === 'SYNC_STATE' && event.data.payload) {
            this.handleRemoteStateSync(event.data.payload);
          } else if (event.data?.type === 'PACKET' && event.data.packet) {
            this.handleRemotePacket(event.data.packet);
          }
        };
      } catch (err) {
        console.warn('[SimulationBus] BroadcastChannel não disponível, operando em modo in-memory:', err);
      }
    }

    this.startHeartbeat();
  }

  public setProject(project: any) {
    if (!project) return;
    const contract = project.simulation_and_telemetry_contract || ensureSimulationContract(project);

    // Inicializa valores padrão a partir dos sensores virtuais do projeto ativo (evita vazamento de métricas antigas)
    const isSameProject = this.state.project?.id && project?.id && this.state.project.id === project.id;
    const currentValues = isSameProject ? this.state.sensorValues : {};
    const sensorValues: Record<string, number> = {};
    contract.virtual_sensors.forEach((s) => {
      sensorValues[s.id] = currentValues[s.id] !== undefined ? currentValues[s.id] : s.default_value;
    });

    // Inicializa estados dos atuadores
    const currentActuators = isSameProject ? this.state.actuatorStates : {};
    const actuatorStates: Record<string, string> = {};
    contract.virtual_actuators.forEach((a) => {
      actuatorStates[a.id] = currentActuators[a.id] !== undefined ? currentActuators[a.id] : (a.default_state || (a.states && a.states[0]) || 'DESLIGADO');
    });

    this.state = {
      ...this.state,
      project,
      contract,
      sensorValues,
      actuatorStates,
      fsmState: 'ESTAVEL_PRONTO',
      activeAlarms: []
    };

    this.evaluateRulesAndEmit(false);
    this.broadcastState();
  }

  public setSensorValue(sensorId: string, value: number) {
    this.state.sensorValues = {
      ...this.state.sensorValues,
      [sensorId]: value
    };
    this.evaluateRulesAndEmit(true);
    this.broadcastState();
  }

  public setSensorValues(values: Record<string, number>) {
    this.state.sensorValues = {
      ...this.state.sensorValues,
      ...values
    };
    this.evaluateRulesAndEmit(true);
    this.broadcastState();
  }

  public setActuatorState(actuatorId: string, state: string, manual: boolean = true) {
    this.state.actuatorStates = {
      ...this.state.actuatorStates,
      [actuatorId]: state
    };
    this.notify();
    this.broadcastState();
  }

  public setNoiseActive(active: boolean) {
    this.state.isNoiseActive = active;
    this.notify();
  }

  public toggleNoise() {
    this.state.isNoiseActive = !this.state.isNoiseActive;
    this.notify();
    return this.state.isNoiseActive;
  }

  public getState(): SimulationBusState {
    return this.state;
  }

  public getLatestPacket(): any {
    return this.state.latestPacket;
  }

  public subscribe(listener: SimulationBusListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private startHeartbeat() {
    if (this.timer) clearInterval(this.timer);
    this.timer = setInterval(() => {
      this.tick();
    }, 1000);
  }

  private tick() {
    this.state.uptimeSeconds += 1;
    this.phaseAngle = (this.phaseAngle + 0.25) % (Math.PI * 2);

    // Se o modo ruído realista estiver ativo, aplica variações senoidais e randômicas
    if (this.state.isNoiseActive && this.state.contract) {
      const updatedValues: Record<string, number> = { ...this.state.sensorValues };
      this.state.contract.virtual_sensors.forEach((s) => {
        const span = Math.max(1, s.max - s.min);
        const naturalNoise = (Math.sin(this.phaseAngle) * (span * 0.015)) + ((Math.random() - 0.5) * (span * 0.01));
        const current = updatedValues[s.id] ?? s.default_value;
        const nextVal = Math.round((current + naturalNoise) * 100) / 100;
        updatedValues[s.id] = Math.max(s.min, Math.min(s.max, nextVal));
      });
      this.state.sensorValues = updatedValues;
    }

    this.evaluateRulesAndEmit(false);
  }

  /**
   * Avalia as regras de automação FSM e gera pacote contratual de telemetria
   */
  private evaluateRulesAndEmit(isManualSliderEvent: boolean) {
    const contract = this.state.contract;
    if (!contract) return;

    let highestSeverity: 'info' | 'warning' | 'critical' | null = null;
    const triggeredAlarms: Array<{ ruleId: string; message: string; severity: 'info' | 'warning' | 'critical' }> = [];

    // Avaliação do array fsm_rules
    if (Array.isArray(contract.fsm_rules)) {
      contract.fsm_rules.forEach((rule) => {
        const val = this.state.sensorValues[rule.sensor_id];
        if (val === undefined) return;

        let triggered = false;
        switch (rule.operator) {
          case '>':
            triggered = val > rule.threshold;
            break;
          case '>=':
            triggered = val >= rule.threshold;
            break;
          case '<':
            triggered = val < rule.threshold;
            break;
          case '<=':
            triggered = val <= rule.threshold;
            break;
          case '==':
            triggered = val === rule.threshold;
            break;
          case '!=':
            triggered = val !== rule.threshold;
            break;
        }

        if (triggered) {
          triggeredAlarms.push({
            ruleId: rule.id,
            message: rule.alert_message,
            severity: rule.severity
          });

          if (rule.severity === 'critical') highestSeverity = 'critical';
          else if (rule.severity === 'warning' && highestSeverity !== 'critical') highestSeverity = 'warning';
          else if (!highestSeverity) highestSeverity = 'info';

          // Disparo de atuador vinculado pela FSM (ex: trigger_actuator_state)
          if (rule.trigger_actuator_id && rule.trigger_actuator_state) {
            this.state.actuatorStates[rule.trigger_actuator_id] = rule.trigger_actuator_state;
          }
        }
      });
    }

    this.state.activeAlarms = triggeredAlarms;

    // Atualização de estado da FSM
    if (highestSeverity === 'critical') {
      this.state.fsmState = 'ALARME_CRITICO_ATIVO';
      if (isManualSliderEvent) {
        playSynthBeep(1200, 0.25);
      }
    } else if (highestSeverity === 'warning') {
      this.state.fsmState = 'ALERTA_OPERACIONAL';
      if (isManualSliderEvent) {
        playSynthBeep(880, 0.15);
      }
    } else {
      this.state.fsmState = 'ESTAVEL_PRONTO';
    }

    // Tensão nominal compatível com a placa
    const placaLower = (this.state.project?.placa || '').toLowerCase();
    let voltageMv = 3300;
    let voltageV = 3.3;
    if (placaLower.includes('raspberry') || placaLower.includes('rpi') || placaLower.includes('pi 4') || placaLower.includes('pi 5')) {
      voltageMv = 5100;
      voltageV = 5.1;
    } else if (placaLower.includes('arduino') || placaLower.includes('uno') || placaLower.includes('mega')) {
      voltageMv = 5000;
      voltageV = 5.0;
    }

    // Timestamp sem repetição de segundos
    const now = new Date();
    const secStr = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    let safeTs = secStr;
    if (secStr === this.lastFormattedSecond) {
      this.secondSubIndex += 1;
      safeTs = `${secStr}.${this.secondSubIndex}`;
    } else {
      this.lastFormattedSecond = secStr;
      this.secondSubIndex = 0;
    }

    // Pacote de Telemetria Contratual emitido a cada pulso
    const packet: any = {
      id: 'pkt_' + Math.random().toString(36).substring(2, 8),
      device_id: contract.device_slug || 'parvus_node_01',
      timestamp: safeTs,
      status: this.state.fsmState,
      uptime_s: this.state.uptimeSeconds,
      rssi: -58 + Math.round((Math.random() - 0.5) * 4),
      bateria_mv: voltageMv,
      voltage_v: voltageV,
      ...this.state.sensorValues,
      ...this.state.actuatorStates
    };

    this.state.latestPacket = packet;
    this.state.history.push(packet);
    if (this.state.history.length > 50) {
      this.state.history.shift();
    }

    this.notify(packet);

    if (this.broadcastChannel) {
      try {
        this.broadcastChannel.postMessage({ type: 'PACKET', packet });
      } catch (e) {
        // BroadcastChannel postMessage safe
      }
    }
  }

  private broadcastState() {
    if (this.broadcastChannel) {
      try {
        this.broadcastChannel.postMessage({
          type: 'SYNC_STATE',
          payload: {
            sensorValues: this.state.sensorValues,
            actuatorStates: this.state.actuatorStates,
            fsmState: this.state.fsmState,
            activeAlarms: this.state.activeAlarms
          }
        });
      } catch (e) {
        // BroadcastChannel safe
      }
    }
  }

  private handleRemoteStateSync(payload: any) {
    if (!payload) return;
    this.state.sensorValues = { ...this.state.sensorValues, ...(payload.sensorValues || {}) };
    this.state.actuatorStates = { ...this.state.actuatorStates, ...(payload.actuatorStates || {}) };
    if (payload.fsmState) this.state.fsmState = payload.fsmState;
    if (payload.activeAlarms) this.state.activeAlarms = payload.activeAlarms;
    this.notify();
  }

  private handleRemotePacket(packet: any) {
    if (!packet) return;
    this.state.latestPacket = packet;
    this.state.history.push(packet);
    if (this.state.history.length > 50) this.state.history.shift();
    this.notify(packet);
  }

  private notify(packet?: any) {
    for (const listener of this.listeners) {
      try {
        listener(this.state, packet);
      } catch (err) {
        console.error('[SimulationBus] Erro em listener:', err);
      }
    }
  }
}

// Singleton global do Barramento de Simulação
export const ParvusSimulationBus = new SimulationBusManager();

/**
 * Web Audio API Synth Beep para alertas sonoros reais de bancada
 */
function playSynthBeep(frequencyHz: number = 880, durationSeconds: number = 0.2) {
  if (typeof window === 'undefined') return;
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(frequencyHz, ctx.currentTime);

    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationSeconds);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + durationSeconds);
  } catch (err) {
    // Silencia se navegador bloquear autoplay sem interação
  }
}

/**
 * Hook do React para sincronização instantânea de componentes com o ParvusSimulationBus
 */
export function useParvusSimulationBus(initialProject?: any) {
  const [busState, setBusState] = useState<SimulationBusState>(() => ParvusSimulationBus.getState());

  useEffect(() => {
    if (initialProject) {
      ParvusSimulationBus.setProject(initialProject);
    }

    const unsubscribe = ParvusSimulationBus.subscribe((newState) => {
      setBusState({ ...newState });
    });

    return unsubscribe;
  }, [initialProject?.id, initialProject?.titulo]);

  return {
    state: busState,
    contract: busState.contract,
    sensorValues: busState.sensorValues,
    actuatorStates: busState.actuatorStates,
    fsmState: busState.fsmState,
    activeAlarms: busState.activeAlarms,
    latestPacket: busState.latestPacket,
    history: busState.history,
    isNoiseActive: busState.isNoiseActive,
    setSensorValue: (id: string, val: number) => ParvusSimulationBus.setSensorValue(id, val),
    setSensorValues: (vals: Record<string, number>) => ParvusSimulationBus.setSensorValues(vals),
    setActuatorState: (id: string, state: string) => ParvusSimulationBus.setActuatorState(id, state),
    toggleNoise: () => ParvusSimulationBus.toggleNoise(),
    setNoiseActive: (active: boolean) => ParvusSimulationBus.setNoiseActive(active)
  };
}
