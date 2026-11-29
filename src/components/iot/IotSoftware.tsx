import React, { useState, useEffect } from 'react';
import { 
  Cloud, Cpu, Radio, Shield, Zap, Copy, Check, Terminal, Play, 
  Settings, ArrowRight, CheckCircle2, RefreshCw, Send, AlertTriangle, 
  ExternalLink, Layers, Database, Lock, Sliders, Webhook
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { detectDeviceCategory, formatSafeTimestamp, ensureSimulationContract } from '../../lib/iotRepairHelper';
import { DigitalTwinSimulator } from './DigitalTwinSimulator';

interface IotSoftwareProps {
  onNavigateToMonitor?: () => void;
  onNavigateToGenerator?: () => void;
  onDispatchTelemetry?: (packet: any) => void;
  currentHardwareProject?: any;
}

interface AutomationRule {
  id: string;
  name: string;
  conditionSensor: string;
  conditionOperator: '>' | '<' | '==';
  conditionValue: number;
  actionType: 'MQTT_COMMAND' | 'WEBHOOK_POST' | 'DATABASE_LOG';
  actionTarget: string;
  active: boolean;
  lastTriggered?: string;
}

export function IotSoftware({
  onNavigateToMonitor,
  onNavigateToGenerator,
  onDispatchTelemetry,
  currentHardwareProject
}: IotSoftwareProps) {
  const [activeTab, setActiveTab] = useState<'digital-twin' | 'wizard' | 'rules' | 'api' | 'telemetry-stream'>('digital-twin');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const contract = ensureSimulationContract(currentHardwareProject);
  const deviceSlug = contract.device_slug || 'esp32_device_01';

  // Wizard States
  const [wizardStep, setWizardStep] = useState(1);
  const [tenantName, setTenantName] = useState('local');
  const [deviceId, setDeviceId] = useState(() => deviceSlug);
  const [apiKey, setApiKey] = useState(() => 'parvus_local_key_' + Math.random().toString(36).substring(2, 10));
  const [authToken, setAuthToken] = useState(() => 'parvus_device_token');
  const [wifiSsid, setWifiSsid] = useState('MinhaRede_WiFi');
  const [wifiPassword, setWifiPassword] = useState('senha1234');
  const [brokerHost, setBrokerHost] = useState('127.0.0.1');
  const [brokerPort, setBrokerPort] = useState(1883);

  // Test Packet States adaptativo
  const [testPayload, setTestPayload] = useState<any>(() => {
    const payload: any = {
      rssi: -58,
      bateria_mv: 4120
    };
    if (contract?.virtual_sensors && contract.virtual_sensors.length > 0) {
      contract.virtual_sensors.forEach((s) => {
        payload[s.id] = s.default_value;
      });
    } else {
      payload.valor_analogico = 512;
    }
    return payload;
  });

  const [dispatchStatus, setDispatchStatus] = useState<string | null>(null);
  const [logs, setLogs] = useState<Array<{ time: string; msg: string; type: 'info' | 'success' | 'warn' }>>([
    { time: '14:20:01', msg: 'IoT Cloud Gateway inicializado em porta 8883 (MQTTS) e 443 (HTTPS).', type: 'info' },
    { time: '14:20:05', msg: 'Tópicos pub/sub registrados no tenant default.', type: 'info' }
  ]);

  // Automation Rules adaptativas ao projeto
  const [rules, setRules] = useState<AutomationRule[]>(() => {
    if (contract?.fsm_rules && contract.fsm_rules.length > 0) {
      return contract.fsm_rules.map((r, i) => ({
        id: r.id || `rule_${i + 1}`,
        name: r.name || `Regra de Automação ${i + 1}`,
        conditionSensor: r.sensor_id,
        conditionOperator: (r.operator === '>' || r.operator === '<' || r.operator === '==') ? r.operator : '>',
        conditionValue: r.threshold,
        actionType: 'MQTT_COMMAND' as const,
        actionTarget: `parvus/devices/${contract.device_slug || deviceSlug}/commands ${r.mqtt_command_payload || '{"alarme": true}'}`,
        active: true,
        lastTriggered: 'Nunca'
      }));
    }
    return [
      {
        id: 'rule_1',
        name: 'Alerta Operacional Crítico',
        conditionSensor: contract?.virtual_sensors?.[0]?.id || 'sensor_1',
        conditionOperator: '>' as const,
        conditionValue: contract?.virtual_sensors?.[0]?.nominal_max || 80,
        actionType: 'MQTT_COMMAND' as const,
        actionTarget: `parvus/devices/${deviceSlug}/commands {"alarme": true}`,
        active: true,
        lastTriggered: 'Nunca'
      }
    ];
  });

  // Atualiza payload e regras ao trocar projeto ativo
  useEffect(() => {
    const c = ensureSimulationContract(currentHardwareProject);
    if (c?.device_slug) {
      setDeviceId(c.device_slug);
    }
    const p: any = {
      rssi: -58,
      bateria_mv: 4120
    };
    if (c?.virtual_sensors && c.virtual_sensors.length > 0) {
      c.virtual_sensors.forEach((s) => {
        p[s.id] = s.default_value;
      });
    } else {
      p.valor_analogico = 512;
    }
    setTestPayload(p);

    if (c?.fsm_rules && c.fsm_rules.length > 0) {
      setRules(c.fsm_rules.map((r, i) => ({
        id: r.id || `rule_${i + 1}`,
        name: r.name || `Regra de Automação ${i + 1}`,
        conditionSensor: r.sensor_id,
        conditionOperator: (r.operator === '>' || r.operator === '<' || r.operator === '==') ? r.operator : '>',
        conditionValue: r.threshold,
        actionType: 'MQTT_COMMAND' as const,
        actionTarget: `${c.mqtt_topic_commands || ('parvus/devices/' + (c.device_slug || deviceId) + '/commands')} ${r.mqtt_command_payload || '{"alarme": true}'}`,
        active: true,
        lastTriggered: 'Nunca'
      })));
    }
  }, [currentHardwareProject?.titulo, currentHardwareProject?.id]);

  const copyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(id);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const topicTelemetry = contract.mqtt_topic_telemetry || `parvus/devices/${deviceId}/telemetry`;
  const topicCommands = contract.mqtt_topic_commands || `parvus/devices/${deviceId}/commands`;
  const endpointHttp = `http://localhost:3000/api/v1/telemetry`;

  // Dynamic Firmware Snippet generated for user
  const firmwareSnippet = `// ========================================================
// PARVUS INTELLIGENCE - CREDENCIAIS E CONFIGURAÇÃO CLOUD IOT
// Cole estas linhas no início do seu código C++ / Arduino
// ========================================================

const char* WIFI_SSID     = "${wifiSsid}";
const char* WIFI_PASSWORD = "${wifiPassword}";

// Configurações do Broker MQTT & Gateway Parvus
const char* MQTT_SERVER   = "${brokerHost}";
const int   MQTT_PORT     = ${brokerPort};
const char* DEVICE_ID     = "${deviceId}";
const char* TENANT_ID     = "${tenantName}";
const char* DEVICE_TOKEN  = "${authToken}";

// Tópicos Oficiais de Mensageria Bidirecional
const char* TOPIC_TELEMETRY = "${topicTelemetry}";
const char* TOPIC_COMMANDS  = "${topicCommands}";

// Exemplo de Envio no Loop com ArduinoJson:
/*
void enviarTelemetria() {
  StaticJsonDocument<256> doc;
  doc["device_id"] = DEVICE_ID;
${(contract?.virtual_sensors && contract.virtual_sensors.length > 0)
  ? contract.virtual_sensors.map(s => `  doc["${s.id}"] = ${s.default_value}; // ${s.label}`).join('\n')
  : '  doc["status"] = "OK";'}
  doc["timestamp"] = millis();
  
  char buffer[256];
  serializeJson(doc, buffer);
  client.publish(TOPIC_TELEMETRY, buffer);
  Serial.println("[MQTT] Telemetria despachada com sucesso!");
}
*/`;

  const handleSendTestTelemetry = () => {
    setDispatchStatus('enviando');
    const timeNow = formatSafeTimestamp();
    
    setTimeout(() => {
      const packet = {
        device_id: deviceId,
        tenant: tenantName,
        timestamp: new Date().toISOString(),
        data: testPayload,
        ...testPayload
      };

      // Ingestão no backend real HTTP
      let apiUrl = import.meta.env.VITE_API_URL || '';
      if (apiUrl.endsWith('/')) apiUrl = apiUrl.slice(0, -1);
      fetch(`${apiUrl}/api/iot/telemetry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(packet)
      }).catch(e => console.warn("Aviso envio HTTP:", e));

      // Dispara callback para alimentar o IoT Monitor
      if (onDispatchTelemetry) {
        onDispatchTelemetry(packet);
      }

      const summaryKeys = Object.keys(testPayload).filter(k => k !== 'rssi' && k !== 'bateria_mv').slice(0, 3);
      const summary = summaryKeys.map(k => `${k}: ${testPayload[k]}`).join(', ') || 'Telemetria OK';

      // Adiciona aos logs locais
      setLogs(prev => [
        { 
          time: timeNow, 
          msg: `[INGESTION] Pacote recebido de ${deviceId} em ${topicTelemetry} -> ${summary}`, 
          type: 'success' 
        },
        ...prev
      ]);

      // Verifica regras de automação
      if (contract?.fsm_rules && contract.fsm_rules.length > 0) {
        contract.fsm_rules.forEach(r => {
          const val = testPayload[r.sensor_id];
          if (typeof val === 'number') {
            const hit = (r.operator === '>' && val > r.threshold) ||
                        (r.operator === '>=' && val >= r.threshold) ||
                        (r.operator === '<' && val < r.threshold) ||
                        (r.operator === '<=' && val <= r.threshold) ||
                        (r.operator === '==' && val === r.threshold);
            if (hit) {
              setLogs(prev => [
                { time: timeNow, msg: `[TRIGGER] Regra "${r.name}" disparada! Comando enviado para ${topicCommands}`, type: 'warn' },
                ...prev
              ]);
            }
          }
        });
      }

      setDispatchStatus('sucesso');
      setTimeout(() => setDispatchStatus(null), 3000);
    }, 400);
  };

  return (
    <div className="flex-1 flex flex-col bg-[var(--pv-bg-app)] text-[var(--pv-text-main)] overflow-hidden font-sans transition-colors duration-300">
      {/* Top Banner & Header */}
      <div className="bg-[var(--pv-bg-surface)] border-b border-[var(--pv-border-subtle)] px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[var(--fg-1)] to-[var(--ok)] p-0.5 flex items-center justify-center ">
            <div className="w-full h-full bg-[var(--pv-bg-app)] rounded-[10px] flex items-center justify-center text-[var(--fg-1)]">
              <Cloud size={20} />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-extrabold text-[var(--pv-text-main)] text-base sm:text-lg tracking-tight font-display">
                Gêmeo Digital & <span className="text-[var(--fg-1)]">Simulador Comportamental</span>
              </h1>
              <span className="px-2 py-0.5 rounded-full text-xs font-mono font-bold bg-[var(--ok)]/15 text-[var(--ok)] border border-[var(--ok)]/30">
                ZERO LOCK-IN
              </span>
            </div>
            <p className="text-xs text-[var(--pv-text-muted)]">
              Espelho virtual do hardware para validar lógica, histerese e atuadores antes da montagem física na bancada.
            </p>
          </div>
        </div>

        {/* Quick Stats Pill */}
        <div className="flex items-center gap-3 bg-[var(--bg-2)] border border-[var(--pv-border-subtle)] px-3 py-1.5 rounded-xl font-mono text-xs">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-[var(--ok)] animate-pulse"></div>
            <span className="text-[var(--pv-text-muted)] text-[11px]">Broker Mosquitto:</span>
            <span className="text-[var(--pv-text-main)] font-bold">127.0.0.1:1883</span>
          </div>
          <div className="w-px h-4 bg-[var(--pv-border-subtle)]"></div>
          <div className="flex items-center gap-1.5">
            <span className="text-[var(--pv-text-muted)] text-[11px]">Infraestrutura:</span>
            <span className="text-[var(--fg-1)] font-bold">100% PRÓPRIA</span>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center border-b border-[var(--pv-border-subtle)] bg-[var(--pv-bg-app)] px-4 sm:px-6 shrink-0 overflow-x-auto no-scrollbar">
        {[
          { id: 'digital-twin', label: 'Gêmeo Digital & Simulador Físico', icon: Cpu },
          { id: 'rules', label: 'Motor de Regras de Automação & FSM', icon: Sliders },
          { id: 'wizard', label: 'Infraestrutura Própria & Assistente', icon: Zap },
          { id: 'api', label: 'Contrato de APIs REST & MQTT', icon: Webhook },
          { id: 'telemetry-stream', label: 'Console de Ingestão de Dados', icon: Terminal }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 py-3 px-4 text-xs font-bold  tracking-wider border-b-2 transition-all whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'border-[var(--fg-1)] text-[var(--fg-1)] bg-[var(--fg-1)]/5'
                  : 'border-transparent text-[var(--fg-2)] hover:text-[var(--fg-1)]'
              }`}
            >
              <Icon size={14} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[var(--code-bg)]">
        {/* TAB 0: DIGITAL TWIN INTERACTIVE SIMULATOR */}
        {activeTab === 'digital-twin' && (
          <div className="max-w-6xl mx-auto">
            <DigitalTwinSimulator 
              project={currentHardwareProject} 
              onDispatchTelemetry={onDispatchTelemetry} 
            />
          </div>
        )}

        {/* TAB 1: WIZARD ASSISTENTE */}
        {activeTab === 'wizard' && (
          <div className="max-w-5xl mx-auto space-y-6">
            {/* Wizard Stepper Header */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 bg-[var(--bg-1)] border border-[var(--line-1)] rounded-md p-2 font-mono text-xs">
              {[
                { step: 1, title: '1. Hardware & Placa' },
                { step: 2, title: '2. Credenciais & Segurança' },
                { step: 3, title: '3. Tópicos & Endpoints' },
                { step: 4, title: '4. Snippet & Validação' }
              ].map(s => (
                <button
                  key={s.step}
                  onClick={() => setWizardStep(s.step)}
                  className={`py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 font-bold transition-all ${
                    wizardStep === s.step
                      ? 'bg-[var(--inverse-bg)] text-[var(--inverse-fg)]'
                      : wizardStep > s.step
                      ? 'bg-[var(--ok)]/15 text-[var(--ok)] border border-[var(--ok)]/30'
                      : 'text-[var(--fg-3)] hover:text-[var(--fg-2)]'
                  }`}
                >
                  {wizardStep > s.step && <Check size={13} />}
                  {s.title}
                </button>
              ))}
            </div>

            {/* Step 1: Hardware & Device Identification */}
            {wizardStep === 1 && (
              <div className="bg-[var(--bg-1)] border border-[var(--line-1)] rounded-md p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-[var(--line-1)] pb-4">
                  <div>
                    <h2 className="text-[var(--fg-1)] font-bold text-base flex items-center gap-2">
                      <Cpu size={18} className="text-[var(--fg-1)]" />
                      Vincular Hardware Físico ao IoT Software
                    </h2>
                    <p className="text-xs text-[var(--fg-2)] mt-1">
                      Identifique o microcontrolador físico para provisionamento de segurança
                    </p>
                  </div>
                  {currentHardwareProject && (
                    <span className="px-3 py-1 rounded-full bg-[var(--ok)]/15 text-[var(--ok)] text-xs font-bold border border-[var(--ok)]/30">
                      Projeto Conectado: {currentHardwareProject.titulo || 'ESP32'}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[var(--fg-2)] mb-1.5  font-mono">
                      Host do Broker MQTT Local (Zero Lock-In)
                    </label>
                    <input
                      type="text"
                      value={brokerHost}
                      onChange={e => setBrokerHost(e.target.value)}
                      placeholder="127.0.0.1 ou IP local"
                      className="w-full bg-[var(--bg-2)] border border-[var(--line-2)] rounded-xl px-4 py-2.5 text-[var(--fg-1)] text-xs font-mono focus:border-[var(--fg-1)] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--fg-2)] mb-1.5  font-mono">
                      Device ID Exclusivo (Hardware GUID)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={deviceId}
                        onChange={e => setDeviceId(e.target.value)}
                        className="flex-1 bg-[var(--bg-2)] border border-[var(--line-2)] rounded-xl px-4 py-2.5 text-[var(--fg-1)] font-bold text-xs font-mono focus:border-[var(--fg-1)] outline-none"
                      />
                      <button
                        onClick={() => setDeviceId('esp32_' + Math.random().toString(36).substring(2, 7))}
                        className="px-3 bg-[var(--bg-2)] hover:bg-[var(--bg-3)] text-[var(--fg-2)] rounded-xl text-xs font-mono border border-[var(--line-1)]"
                        title="Gerar novo identificador"
                      >
                        <RefreshCw size={13} />
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--fg-2)] mb-1.5  font-mono">
                      SSID do Wi-Fi Local do Dispositivo
                    </label>
                    <input
                      type="text"
                      value={wifiSsid}
                      onChange={e => setWifiSsid(e.target.value)}
                      className="w-full bg-[var(--bg-2)] border border-[var(--line-2)] rounded-xl px-4 py-2.5 text-[var(--fg-1)] text-xs font-mono focus:border-[var(--fg-1)] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--fg-2)] mb-1.5  font-mono">
                      Senha do Wi-Fi
                    </label>
                    <input
                      type="password"
                      value={wifiPassword}
                      onChange={e => setWifiPassword(e.target.value)}
                      className="w-full bg-[var(--bg-2)] border border-[var(--line-2)] rounded-xl px-4 py-2.5 text-[var(--fg-1)] text-xs font-mono focus:border-[var(--fg-1)] outline-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-3">
                  <button
                    onClick={() => setWizardStep(2)}
                    className="px-6 py-2.5 bg-[var(--inverse-bg)] text-[var(--inverse-fg)] font-extrabold text-xs tracking-wider rounded-xl hover:opacity-90 flex items-center gap-2 transition-all"
                  >
                    Avançar para Credenciais <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Credenciais & Segurança */}
            {wizardStep === 2 && (
              <div className="bg-[var(--bg-1)] border border-[var(--line-1)] rounded-md p-6 space-y-5">
                <div className="border-b border-[var(--line-1)] pb-4">
                  <h2 className="text-[var(--fg-1)] font-bold text-base flex items-center gap-2">
                    <Shield size={18} className="text-[var(--ok)]" />
                    Chaves Criptográficas & Tokens de Comunicação
                  </h2>
                  <p className="text-xs text-[var(--fg-2)] mt-1">
                    Geração de credenciais seguras para autenticação em TLS e HMAC
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="bg-[var(--bg-2)] border border-[var(--line-1)] rounded-xl p-4">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-mono font-bold text-[var(--fg-2)]">API Key de Produção (X-API-Key)</span>
                      <button
                        onClick={() => copyText(apiKey, 'apikey')}
                        className="text-xs text-[var(--ok)] hover:underline flex items-center gap-1 font-mono"
                      >
                        {copiedKey === 'apikey' ? <Check size={11} /> : <Copy size={11} />}
                        {copiedKey === 'apikey' ? 'COPIADO' : 'COPIAR'}
                      </button>
                    </div>
                    <code className="text-[var(--ok)] font-mono text-xs break-all block bg-[var(--bg-2)] p-2.5 rounded-lg border border-[var(--line-1)]">
                      {apiKey}
                    </code>
                  </div>

                  <div className="bg-[var(--bg-2)] border border-[var(--line-1)] rounded-xl p-4">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-mono font-bold text-[var(--fg-2)]">JWT Device Bearer Token</span>
                      <button
                        onClick={() => copyText(authToken, 'jwt')}
                        className="text-xs text-[var(--fg-1)] hover:underline flex items-center gap-1 font-mono"
                      >
                        {copiedKey === 'jwt' ? <Check size={11} /> : <Copy size={11} />}
                        {copiedKey === 'jwt' ? 'COPIADO' : 'COPIAR'}
                      </button>
                    </div>
                    <code className="text-[var(--fg-1)] font-mono text-xs break-all block bg-[var(--bg-2)] p-2.5 rounded-lg border border-[var(--line-1)]">
                      {authToken}
                    </code>
                  </div>
                </div>

                <div className="flex justify-between pt-3">
                  <button
                    onClick={() => setWizardStep(1)}
                    className="px-5 py-2.5 bg-[var(--bg-2)] text-[var(--fg-2)] hover:text-[var(--fg-1)] font-bold text-xs  tracking-wider rounded-xl transition-all"
                  >
                    Voltar
                  </button>
                  <button
                    onClick={() => setWizardStep(3)}
                    className="px-6 py-2.5 bg-[var(--inverse-bg)] text-[var(--inverse-fg)] font-extrabold text-xs tracking-wider rounded-xl hover:opacity-90 flex items-center gap-2 transition-all"
                  >
                    Avançar para Tópicos <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Tópicos MQTT & Endpoints */}
            {wizardStep === 3 && (
              <div className="bg-[var(--bg-1)] border border-[var(--line-1)] rounded-md p-6 space-y-5">
                <div className="border-b border-[var(--line-1)] pb-4">
                  <h2 className="text-[var(--fg-1)] font-bold text-base flex items-center gap-2">
                    <Radio size={18} className="text-[var(--warn)]" />
                    Rotas Oficiais de Pub/Sub & Webhook HTTP
                  </h2>
                  <p className="text-xs text-[var(--fg-2)] mt-1">
                    Endpoints e canais de mensageria amarrados ao IoT Monitor
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="bg-[var(--bg-2)] border border-[var(--line-1)] rounded-xl p-4">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-mono font-bold text-[var(--fg-2)]">1. Tópico MQTT de Telemetria (Dispositivo → Nuvem)</span>
                      <button onClick={() => copyText(topicTelemetry, 'tt')} className="text-xs text-[var(--fg-1)] hover:underline flex items-center gap-1 font-mono">
                        {copiedKey === 'tt' ? 'COPIADO' : 'COPIAR'}
                      </button>
                    </div>
                    <code className="text-[var(--warn)] font-mono text-xs block bg-[var(--bg-2)] p-2.5 rounded-lg border border-[var(--line-1)]">
                      {topicTelemetry}
                    </code>
                  </div>

                  <div className="bg-[var(--bg-2)] border border-[var(--line-1)] rounded-xl p-4">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-mono font-bold text-[var(--fg-2)]">2. Tópico MQTT de Comandos/Atuadores (Nuvem → Dispositivo)</span>
                      <button onClick={() => copyText(topicCommands, 'tc')} className="text-xs text-[var(--fg-1)] hover:underline flex items-center gap-1 font-mono">
                        {copiedKey === 'tc' ? 'COPIADO' : 'COPIAR'}
                      </button>
                    </div>
                    <code className="text-[var(--ok)] font-mono text-xs block bg-[var(--bg-2)] p-2.5 rounded-lg border border-[var(--line-1)]">
                      {topicCommands}
                    </code>
                  </div>

                  <div className="bg-[var(--bg-2)] border border-[var(--line-1)] rounded-xl p-4">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-mono font-bold text-[var(--fg-2)]">3. Endpoint HTTP POST Fallback (REST / Webhook)</span>
                      <button onClick={() => copyText(endpointHttp, 'eh')} className="text-xs text-[var(--fg-1)] hover:underline flex items-center gap-1 font-mono">
                        {copiedKey === 'eh' ? 'COPIADO' : 'COPIAR'}
                      </button>
                    </div>
                    <code className="text-[var(--fg-1)] font-mono text-xs block bg-[var(--bg-2)] p-2.5 rounded-lg border border-[var(--line-1)]">
                      {endpointHttp}
                    </code>
                  </div>
                </div>

                <div className="flex justify-between pt-3">
                  <button
                    onClick={() => setWizardStep(2)}
                    className="px-5 py-2.5 bg-[var(--bg-2)] text-[var(--fg-2)] hover:text-[var(--fg-1)] font-bold text-xs  tracking-wider rounded-xl transition-all"
                  >
                    Voltar
                  </button>
                  <button
                    onClick={() => setWizardStep(4)}
                    className="px-6 py-2.5 bg-[var(--inverse-bg)] text-[var(--inverse-fg)] font-extrabold text-xs tracking-wider rounded-xl hover:opacity-90 flex items-center gap-2 transition-all"
                  >
                    Ver Snippet & Testar <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            )}

            {/* Step 4: Snippet Interativo & Teste de Disparo */}
            {wizardStep === 4 && (
              <div className="bg-[var(--bg-1)] border border-[var(--line-1)] rounded-md p-6 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--line-1)] pb-4">
                  <div>
                    <h2 className="text-[var(--fg-1)] font-bold text-base flex items-center gap-2">
                      <Zap size={18} className="text-[var(--ok)]" />
                      Snippet Interativo para Colar no Firmware
                    </h2>
                    <p className="text-xs text-[var(--fg-2)] mt-1">
                      Substituição automática realizada com suas credenciais prontas
                    </p>
                  </div>
                  <button
                    onClick={() => copyText(firmwareSnippet, 'snippet')}
                    className="px-4 py-2 bg-[var(--ok)] text-black font-extrabold text-xs  tracking-wider rounded-xl hover:opacity-90 flex items-center gap-1.5 transition-all  self-start sm:self-auto"
                  >
                    {copiedKey === 'snippet' ? <Check size={13} /> : <Copy size={13} />}
                    {copiedKey === 'snippet' ? 'SNIPPET COPIADO!' : 'COPIAR SNIPPET COMPLETO'}
                  </button>
                </div>

                {/* Code Box */}
                <div className="bg-[var(--bg-1)] border border-[var(--line-1)] rounded-xl p-4 overflow-x-auto text-[11px] font-mono text-[var(--fg-1)] leading-relaxed max-h-72 select-text">
                  <pre>{firmwareSnippet}</pre>
                </div>

                {/* Interactive Test Panel */}
                <div className="border border-[var(--fg-1)]/30 bg-[var(--fg-1)]/5 rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-[var(--fg-1)] font-bold text-sm flex items-center gap-2">
                        <Send size={15} className="text-[var(--fg-1)]" />
                        Simular Envio de Pacote do Dispositivo Físico
                      </h3>
                      <p className="text-xs text-[var(--fg-2)] mt-0.5">
                        Injeta telemetria instantaneamente no IoT Software e no IoT Monitor
                      </p>
                    </div>
                    {dispatchStatus === 'sucesso' && (
                      <span className="flex items-center gap-1 text-[var(--ok)] text-xs font-bold animate-in fade-in">
                        <CheckCircle2 size={14} /> Pacote Ingerido com Sucesso!
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
                    {contract.virtual_sensors.map((sensor) => (
                      <div key={sensor.id} className="bg-[var(--bg-1)] p-2.5 rounded-lg border border-[var(--line-1)] focus-within:border-[var(--line-2)]">
                        <span className="text-[var(--fg-2)] block text-xs truncate">{sensor.label}:</span>
                        <div className="flex items-center gap-1">
                          <input 
                            type="number"
                            step={sensor.step || 1}
                            value={testPayload[sensor.id] ?? sensor.default_value}
                            onChange={(e) => {
                              const val = parseFloat(e.target.value) || 0;
                              setTestPayload((prev: any) => ({ ...prev, [sensor.id]: val }));
                            }}
                            className="bg-transparent text-[var(--fg-1)] font-bold text-sm w-full outline-none"
                          />
                          <span className="text-[var(--fg-1)] text-xs">{sensor.unit}</span>
                        </div>
                      </div>
                    ))}

                    <div className="bg-[var(--bg-1)] p-2.5 rounded-lg border border-[var(--line-1)]">
                      <span className="text-[var(--fg-2)] block text-xs">RSSI Wi-Fi:</span>
                      <span className="text-[var(--fg-1)] font-bold text-sm block mt-1">{testPayload.rssi ?? -58} dBm</span>
                    </div>

                    <div className="bg-[var(--bg-1)] p-2.5 rounded-lg border border-[var(--line-1)]">
                      <span className="text-[var(--fg-2)] block text-xs">Tensão Nominal:</span>
                      <span className="text-[var(--fg-2)] font-bold text-sm block mt-1">{testPayload.bateria_mv ?? 3300} mV</span>
                    </div>
                  </div>

                  {/* Atuadores Virtuais */}
                  {contract.virtual_actuators && contract.virtual_actuators.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-mono">
                      <span className="text-[var(--fg-3)]">Atuadores Virtuais:</span>
                      {contract.virtual_actuators.map((act) => {
                        const currentState = testPayload[act.id] || act.default_state || (act.states && act.states[0]) || 'DESLIGADO';
                        const isAct = currentState !== 'DESLIGADO' && currentState !== 'DESLIGADA' && currentState !== 'SILENCIOSO' && currentState !== 'TRAVADA' && currentState !== 'FECHADA';
                        return (
                          <button
                            key={act.id}
                            type="button"
                            onClick={() => {
                              const states = act.states || ['DESLIGADO', 'LIGADO'];
                              const idx = states.indexOf(currentState);
                              const next = states[(idx + 1) % states.length];
                              setTestPayload((prev: any) => ({ ...prev, [act.id]: next }));
                            }}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                              isAct ? "bg-[var(--ok-bg)] text-[var(--ok)] border border-[var(--ok-line)]" : "bg-gray-800 text-[var(--fg-2)] border border-gray-700"
                            }`}
                          >
                            {act.label}: {currentState}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Valores Nominais Rápidos */}
                  {contract.virtual_sensors && contract.virtual_sensors.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-mono">
                      <span className="text-[var(--fg-3)]">Valores Nominais Rápidos:</span>
                      {contract.virtual_sensors.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setTestPayload((prev: any) => ({ ...prev, [s.id]: s.default_value }))}
                          className="px-2 py-0.5 rounded bg-[var(--bg-2)] hover:bg-[var(--bg-3)] text-[var(--fg-1)] border border-[var(--line-1)] cursor-pointer"
                        >
                          {s.label}: {s.default_value} {s.unit}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      onClick={handleSendTestTelemetry}
                      disabled={dispatchStatus === 'enviando'}
                      className="px-5 py-2.5 bg-gradient-to-r from-[var(--fg-1)] to-[var(--ok)] text-black font-extrabold text-xs  tracking-wider rounded-xl hover:opacity-95 transition-all  flex items-center gap-2 cursor-pointer"
                    >
                      {dispatchStatus === 'enviando' ? <RefreshCw size={13} className="animate-spin" /> : <Play size={13} />}
                      Disparar Pacote de Teste
                    </button>
                    {onNavigateToMonitor && (
                      <button
                        onClick={onNavigateToMonitor}
                        className="px-4 py-2.5 bg-[var(--bg-3)] hover:bg-white/15 text-[var(--fg-1)] font-bold text-xs  tracking-wider rounded-xl transition-all flex items-center gap-1.5"
                      >
                        Abrir IoT Monitor para Ver Gráficos <ExternalLink size={13} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: REGRAS DE AUTOMAÇÃO */}
        {activeTab === 'rules' && (
          <div className="max-w-5xl mx-auto space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-[var(--fg-1)] font-bold text-base flex items-center gap-2 font-display">
                  <Sliders size={18} className="text-[var(--fg-1)]" />
                  Motor de Regras & Automação de Nuvem
                </h2>
                <p className="text-xs text-[var(--fg-2)]">
                  Condições lógicas avaliadas em tempo real conforme as leituras do hardware chegam
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {rules.map((rule) => (
                <div
                  key={rule.id}
                  className="bg-[var(--bg-1)] border border-[var(--line-1)] rounded-md p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors hover:border-[var(--line-2)]"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[var(--fg-1)] text-sm">{rule.name}</span>
                      <span className={`px-2 py-0.5 rounded text-xs font-mono font-bold ${
                        rule.active ? 'bg-[var(--ok)]/15 text-[var(--ok)]' : 'bg-gray-800 text-[var(--fg-2)]'
                      }`}>
                        {rule.active ? 'ATIVA' : 'PAUSADA'}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--fg-2)]">
                      <span>SE <strong className="text-[var(--fg-1)]">{rule.conditionSensor}</strong> {rule.conditionOperator} <strong className="text-[var(--warn)]">{rule.conditionValue}</strong></span>
                      <span>→</span>
                      <span className="text-[var(--ok)]">{rule.actionType}: {rule.actionTarget}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-mono text-[var(--fg-3)]">Último disparo: {rule.lastTriggered}</span>
                    <button
                      onClick={() => {
                        setRules(prev => prev.map(r => r.id === rule.id ? { ...r, active: !r.active } : r));
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all ${
                        rule.active
                          ? 'bg-[var(--ok)]/15 text-[var(--ok)] border border-[var(--ok)]/30 hover:bg-[var(--ok)]/25'
                          : 'bg-[var(--bg-2)] text-[var(--fg-2)] border border-[var(--line-1)] hover:text-[var(--fg-1)]'
                      }`}
                    >
                      {rule.active ? 'Ligada' : 'Desligada'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: ENDPOINTS E API */}
        {activeTab === 'api' && (
          <div className="max-w-5xl mx-auto space-y-5">
            <div>
              <h2 className="text-[var(--fg-1)] font-bold text-base flex items-center gap-2 font-display">
                <Webhook size={18} className="text-[var(--fg-1)]" />
                Arquitetura de Endpoints & Protocolos Suportados
              </h2>
              <p className="text-xs text-[var(--fg-2)]">
                Padrões de integração RESTful e MQTT para conexão com firmware e servidores externos
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-[var(--bg-1)] border border-[var(--line-1)] rounded-md p-5 space-y-3">
                <div className="flex items-center gap-2 text-[var(--fg-1)] font-bold text-xs  font-mono">
                  <Radio size={14} /> Broker MQTT (Portas 1883 / 8883)
                </div>
                <p className="text-xs text-[var(--fg-2)]">
                  Comunicação bidirecional com QoS 0 e 1, ideal para microcontroladores ESP32, STM32 e Raspberry Pi Pico W.
                </p>
                <div className="space-y-2 text-xs font-mono">
                  <div className="p-2.5 rounded-lg bg-[var(--bg-2)] border border-[var(--line-1)]">
                    <span className="text-[var(--fg-2)] block text-xs">Pub Telemetria:</span>
                    <span className="text-[var(--warn)]">{topicTelemetry}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[var(--bg-2)] border border-[var(--line-1)]">
                    <span className="text-[var(--fg-2)] block text-xs">Sub Comandos:</span>
                    <span className="text-[var(--ok)]">{topicCommands}</span>
                  </div>
                </div>
              </div>

              <div className="bg-[var(--bg-1)] border border-[var(--line-1)] rounded-md p-5 space-y-3">
                <div className="flex items-center gap-2 text-[var(--ok)] font-bold text-xs  font-mono">
                  <Cloud size={14} /> Ingestão HTTP POST (Webhook REST)
                </div>
                <p className="text-xs text-[var(--fg-2)]">
                  Para dispositivos que utilizam HTTP client simples ou gateways GSM/GPRS.
                </p>
                <div className="space-y-2 text-xs font-mono">
                  <div className="p-2.5 rounded-lg bg-[var(--bg-2)] border border-[var(--line-1)]">
                    <span className="text-[var(--fg-2)] block text-xs">POST URL:</span>
                    <span className="text-[var(--fg-1)]">{endpointHttp}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[var(--bg-2)] border border-[var(--line-1)]">
                    <span className="text-[var(--fg-2)] block text-xs">Header de Auth:</span>
                    <span className="text-[var(--fg-1)]">X-Device-Token: {authToken.substring(0, 16)}...</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: CONSOLE DE INGESTÃO AO VIVO */}
        {activeTab === 'telemetry-stream' && (
          <div className="max-w-5xl mx-auto space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-[var(--fg-1)] font-bold text-base flex items-center gap-2 font-display">
                  <Terminal size={18} className="text-[var(--ok)]" />
                  Console de Ingestão em Nuvem (Live Packet Feed)
                </h2>
                <p className="text-xs text-[var(--fg-2)]">
                  Logs brutos de pacotes de dados processados pelo pipeline de backend
                </p>
              </div>
              <button
                onClick={() => setLogs([])}
                className="px-3 py-1.5 bg-[var(--bg-2)] hover:bg-[var(--bg-3)] text-[var(--fg-2)] text-xs rounded-xl font-mono"
              >
                Limpar Logs
              </button>
            </div>

            <div className="bg-[var(--code-bg)] border border-[var(--line-1)] rounded-md p-4 font-mono text-xs max-h-96 overflow-y-auto space-y-2">
              {logs.map((log, index) => (
                <div key={index} className="flex items-start gap-2.5 leading-relaxed">
                  <span className="text-[var(--fg-3)] shrink-0">[{log.time}]</span>
                  <span className={
                    log.type === 'success' ? 'text-[var(--ok)]' :
                    log.type === 'warn' ? 'text-[var(--warn)]' : 'text-[var(--fg-2)]'
                  }>
                    {log.msg}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
