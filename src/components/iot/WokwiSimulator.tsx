import React, { useState } from 'react';
import { Play, Download, Copy, ExternalLink, Cpu, Layers, Sparkles, Check, Code, Terminal, Info } from 'lucide-react';
import { generateWokwiDiagram } from '../../lib/wokwiHelper';
import { Button, Badge } from '../ui';

interface WokwiSimulatorProps {
  projeto: any;
}

export function WokwiSimulator({ projeto }: WokwiSimulatorProps) {
  const [copiedType, setCopiedType] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'visual' | 'diagram' | 'toml' | 'libraries' | 'instructions'>('visual');

  const { diagram, diagramJson, wokwiToml, librariesTxt } = generateWokwiDiagram(projeto);
  const code = projeto?.codigo?.codigo_completo || '';
  const placa = (projeto?.placa || 'ESP32').toUpperCase();

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
  };

  const downloadFile = (filename: string, text: string) => {
    const el = document.createElement('a');
    el.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(text));
    el.setAttribute('download', filename);
    el.style.display = 'none';
    document.body.appendChild(el);
    el.click();
    document.body.removeChild(el);
  };

  const openInWokwi = () => {
    let target = 'https://wokwi.com/projects/new/esp32';
    if (placa.includes('ARDUINO')) {
      target = 'https://wokwi.com/projects/new/arduino-uno';
    } else if (placa.includes('RASP') || placa.includes('PICO')) {
      target = 'https://wokwi.com/projects/new/pi-pico';
    }
    window.open(target, '_blank');
  };

  return (
    <div className="flex flex-col h-full bg-[var(--bg-0)] border border-[var(--line-1)] rounded-lg overflow-hidden font-mono text-xs">
      {/* Top Banner */}
      <div className="bg-[var(--bg-1)] border-b border-[var(--line-1)] p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded bg-[var(--bg-2)] text-[var(--fg-1)] border border-[var(--line-1)]">
            <Cpu size={18} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-[var(--fg-1)] text-sm tracking-tight font-sans">Simulador Wokwi IoT</span>
              <Badge variant="neutral">{placa}</Badge>
            </div>
            <p className="text-[11px] text-[var(--fg-3)] font-sans">
              Diagrama de conexões eletrônicas automatizado e compatível com o simulador Wokwi
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="primary"
            size="sm"
            onClick={openInWokwi}
            icon={<ExternalLink size={13} />}
          >
            Abrir no Wokwi Web
          </Button>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex overflow-x-auto no-scrollbar shrink-0 border-b border-[var(--line-1)] bg-[var(--bg-1)] px-2 sm:px-4">
        {[
          { id: 'visual', label: `Mapa de Conexões (${diagram.parts.length})`, icon: Layers },
          { id: 'diagram', label: 'diagram.json', icon: Code },
          { id: 'toml', label: 'wokwi.toml', icon: Terminal },
          ...(librariesTxt ? [{ id: 'libraries', label: 'libraries.txt', icon: Code }] : []),
          { id: 'instructions', label: 'Guia de Simulação', icon: Info },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 font-sans cursor-pointer ${
                isActive
                  ? 'text-[var(--fg-1)] border-[var(--fg-1)]'
                  : 'text-[var(--fg-4)] border-transparent hover:text-[var(--fg-2)]'
              }`}
            >
              <Icon size={13} /> {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Contents */}
      <div className="flex-1 p-6 overflow-y-auto custom-scrollbar">
        {activeTab === 'visual' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Placa Master */}
              <div className="border border-[var(--line-1)] bg-[var(--bg-1)] p-4 rounded-lg">
                <div className="text-[var(--fg-4)] text-[10px] uppercase tracking-wider font-sans mb-1">Microcontrolador Master</div>
                <div className="text-[var(--fg-1)] text-sm font-semibold mb-2 font-mono">{diagram.parts[0]?.type}</div>
                <div className="text-[var(--fg-3)] text-xs font-sans">
                  Porta lógica principal para execução do firmware C/C++.
                </div>
              </div>

              {/* Contagem de Periféricos */}
              <div className="border border-[var(--line-1)] bg-[var(--bg-1)] p-4 rounded-lg">
                <div className="text-[var(--fg-4)] text-[10px] uppercase tracking-wider font-sans mb-1">Periféricos Simulados</div>
                <div className="text-[var(--fg-1)] text-sm font-semibold mb-2 font-mono">{diagram.parts.length - 1} Módulos/Sensores</div>
                <div className="text-[var(--fg-3)] text-xs font-sans">
                  Mapeados automaticamente a partir do Bill of Materials.
                </div>
              </div>

              {/* Conexões VCC/GND/GPIO */}
              <div className="border border-[var(--line-1)] bg-[var(--bg-1)] p-4 rounded-lg">
                <div className="text-[var(--fg-4)] text-[10px] uppercase tracking-wider font-sans mb-1">Total de Barramentos</div>
                <div className="text-[var(--fg-1)] text-sm font-semibold mb-2 font-mono">{diagram.connections.length} Linhas de Sinal</div>
                <div className="text-[var(--fg-3)] text-xs font-sans">
                  Trilhas virtuais para barramentos I2C, SPI, PWM e digitais.
                </div>
              </div>
            </div>

            {/* Lista de Conexões Virtuais */}
            <div className="border border-[var(--line-1)] bg-[var(--bg-1)] rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-[var(--fg-1)] font-medium text-xs font-sans">
                  Trilhas de Ligação no Simulador
                </h4>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(diagramJson, 'diagram')}
                  icon={copiedType === 'diagram' ? <Check size={12} className="text-[var(--ok)]" /> : <Copy size={12} />}
                >
                  {copiedType === 'diagram' ? 'Copiado!' : 'Copiar Configuração JSON'}
                </Button>
              </div>

              <div className="space-y-2">
                {diagram.connections.length > 0 ? (
                  diagram.connections.map(([from, to, color], idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between bg-[var(--bg-2)] p-2.5 rounded border border-[var(--line-1)]"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: color || 'var(--fg-3)' }}
                        />
                        <span className="text-[var(--fg-1)] font-mono">{from}</span>
                        <span className="text-[var(--fg-4)] text-[11px]">─── ligar em ───&gt;</span>
                        <span className="text-[var(--fg-2)] font-mono">{to}</span>
                      </div>
                      <span className="text-[10px] text-[var(--fg-4)] uppercase">{color} wire</span>
                    </div>
                  ))
                ) : (
                  <p className="text-[var(--fg-4)] italic text-xs font-sans">Nenhuma trilha virtual direta configurada.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'diagram' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-[var(--fg-3)] text-xs font-sans">Arquivo de Layout do Wokwi:</span>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => copyToClipboard(diagramJson, 'json')}
                  icon={copiedType === 'json' ? <Check size={13} className="text-[var(--ok)]" /> : <Copy size={13} />}
                >
                  {copiedType === 'json' ? 'Copiado!' : 'Copiar'}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => downloadFile('diagram.json', diagramJson)}
                  icon={<Download size={13} />}
                >
                  Baixar diagram.json
                </Button>
              </div>
            </div>
            <pre className="p-4 bg-[var(--bg-0)] border border-[var(--line-1)] rounded overflow-auto max-h-[400px] text-[var(--fg-2)] font-mono text-xs custom-scrollbar">
              <code>{diagramJson}</code>
            </pre>
          </div>
        )}

        {activeTab === 'toml' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-[var(--fg-3)] text-xs font-sans">Configuração do Compilador Wokwi:</span>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => copyToClipboard(wokwiToml, 'toml')}
                  icon={copiedType === 'toml' ? <Check size={13} className="text-[var(--ok)]" /> : <Copy size={13} />}
                >
                  {copiedType === 'toml' ? 'Copiado!' : 'Copiar'}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => downloadFile('wokwi.toml', wokwiToml)}
                  icon={<Download size={13} />}
                >
                  Baixar wokwi.toml
                </Button>
              </div>
            </div>
            <pre className="p-4 bg-[var(--bg-0)] border border-[var(--line-1)] rounded overflow-auto max-h-[400px] text-[var(--fg-2)] font-mono text-xs custom-scrollbar">
              <code>{wokwiToml}</code>
            </pre>
          </div>
        )}

        {activeTab === 'libraries' && librariesTxt && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-[var(--fg-3)] text-xs font-sans">Bibliotecas Wokwi (libraries.txt):</span>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => copyToClipboard(librariesTxt, 'libraries')}
                  icon={copiedType === 'libraries' ? <Check size={13} className="text-[var(--ok)]" /> : <Copy size={13} />}
                >
                  {copiedType === 'libraries' ? 'Copiado!' : 'Copiar'}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => downloadFile('libraries.txt', librariesTxt)}
                  icon={<Download size={13} />}
                >
                  Baixar libraries.txt
                </Button>
              </div>
            </div>
            <pre className="p-4 bg-[var(--bg-0)] border border-[var(--line-1)] rounded overflow-auto max-h-[400px] text-[var(--fg-2)] font-mono text-xs custom-scrollbar">
              <code>{librariesTxt}</code>
            </pre>
          </div>
        )}

        {activeTab === 'instructions' && (
          <div className="space-y-6 font-sans text-xs text-[var(--fg-2)] max-w-3xl leading-relaxed">
            <div className="border-l-2 border-[var(--fg-1)] pl-3">
              <h3 className="text-[var(--fg-1)] font-semibold text-sm mb-0.5">Como rodar este projeto no Wokwi</h3>
              <p className="text-[var(--fg-3)] text-xs">
                Você pode simular o microcontrolador e todos os sensores sem precisar comprar o hardware físico primeiro.
              </p>
            </div>

            <div className="space-y-3">
              <div className="bg-[var(--bg-1)] border border-[var(--line-1)] p-4 rounded-lg flex gap-3.5 items-start">
                <span className="w-5 h-5 rounded-full bg-[var(--bg-2)] text-[var(--fg-2)] border border-[var(--line-1)] font-mono text-xs flex items-center justify-center shrink-0">1</span>
                <div>
                  <h4 className="text-[var(--fg-1)] font-medium text-xs mb-1">Opção A: No Navegador (Wokwi Web)</h4>
                  <p className="text-[var(--fg-3)] text-xs">
                    Clique no botão <strong>"Abrir no Wokwi Web"</strong> acima. Na aba do Wokwi, cole o código C/C++ do firmware na aba <code>sketch.ino</code> ou <code>main.cpp</code> e cole o conteúdo de <code>diagram.json</code> na aba <strong>Diagram</strong>.
                  </p>
                </div>
              </div>

              <div className="bg-[var(--bg-1)] border border-[var(--line-1)] p-4 rounded-lg flex gap-3.5 items-start">
                <span className="w-5 h-5 rounded-full bg-[var(--bg-2)] text-[var(--fg-2)] border border-[var(--line-1)] font-mono text-xs flex items-center justify-center shrink-0">2</span>
                <div>
                  <h4 className="text-[var(--fg-1)] font-medium text-xs mb-1">Opção B: No VS Code (Extensão Wokwi)</h4>
                  <p className="text-[var(--fg-3)] text-xs">
                    Baixe o ZIP completo do Projeto IoT. A exportação ZIP inclui o arquivo <code>libraries.txt</code> e metadados do Wokwi. Abra a pasta no VS Code, instale a extensão "Wokwi Simulator" e execute <code>F1 &gt; Wokwi: Start Simulator</code>.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
