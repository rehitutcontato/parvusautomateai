import React from 'react';
import { Factory, Code2, Compass, Layers, ArrowRight, Check, ShieldCheck, Network } from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

interface UseCasesSectionProps {
  onSelectAudience: () => void;
}

export const UseCasesSection: React.FC<UseCasesSectionProps> = ({ onSelectAudience }) => {
  const audiences = [
    {
      icon: Factory,
      title: 'Indústrias & Operações Críticas 4.0',
      subtitle: 'Automação Fabril & Retrofitting',
      desc: 'Elimine meses na montagem de nós de telemetria. Coletores de chão de fábrica compatíveis com Modbus RS485, sensores 4-20mA e protocolos com isolamento determinístico.',
      benefits: [
        'Firmware C++ multithread no FreeRTOS',
        'Pontes MQTT, Modbus e diagnóstico local WebSerial',
        'Simulação virtual e validação elétrica pré-painel'
      ],
      badge: 'Indústria 4.0'
    },
    {
      icon: Code2,
      title: 'Fábricas de Software & Consultorias Tech',
      subtitle: 'Expansão de Portfólio para Hardware',
      desc: 'Entregue projetos de IoT corporativa para clientes sem precisar de laboratório físico permanente. Pacotes prontos com esquemáticos, firmware e contêineres.',
      benefits: [
        'Documentação técnica 100% white-label',
        'Ciclo reduzido de semanas para minutos',
        'Backends Node.js e brokers MQTT inclusos'
      ],
      badge: 'Software Houses'
    },
    {
      icon: Compass,
      title: 'Centros de Pesquisa & Desenvolvimento',
      subtitle: 'Prototipagem de Sistemas Ciberfísicos',
      desc: 'Comprovação rápida de viabilidade de novas arquiteturas de hardware. Topologias ESP32 com garantia de pinagem livre de conflitos de strapping.',
      benefits: [
        'Síntese ágil de arquiteturas eletrônicas',
        'Eliminação de colisões em GPIOs e barramentos I2C/SPI',
        '100% de titularidade de propriedade intelectual'
      ],
      badge: 'P&D Avançado'
    },
    {
      icon: Layers,
      title: 'Integradores B2B de Campo',
      subtitle: 'Soluções Turnkey de Automação',
      desc: 'Firmware em C++ com painéis locais no navegador via WebSerial API para calibração física sem necessidade de rede externa.',
      benefits: [
        'Painéis de calibração física via WebSerial API',
        'Wokwi integrado para demonstrações de viabilidade',
        'Exportação .ZIP completa sem lock-in'
      ],
      badge: 'Integradores B2B'
    }
  ];

  return (
    <section id="casos-de-uso" className="py-24 bg-[var(--bg-0)] text-[var(--fg-1)] border-t border-[var(--line-1)]">
      <div className="max-w-[1080px] mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <Badge variant="neutral" size="sm" className="mb-4">
            <Network size={13} className="mr-1" />
            Verticais de aplicação
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--fg-1)] mb-4">
            Construído para operações críticas
          </h2>
          <p className="text-base text-[var(--fg-2)] leading-relaxed">
            Projetado para indústrias, fábricas de software, centros de pesquisa e integradores que exigem rigor de engenharia.
          </p>
        </div>

        {/* 4 Cards: Shared-Border Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-[var(--line-1)] border border-[var(--line-1)] rounded-lg overflow-hidden mb-12">
          {audiences.map((aud, index) => {
            const Icon = aud.icon;
            return (
              <div
                key={index}
                className="bg-[var(--bg-0)] p-8 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-10 h-10 rounded-md bg-[var(--bg-2)] border border-[var(--line-1)] flex items-center justify-center text-[var(--fg-1)]">
                      <Icon size={18} />
                    </div>
                    <Badge variant="neutral" size="sm">
                      {aud.badge}
                    </Badge>
                  </div>

                  <h3 className="text-lg font-semibold text-[var(--fg-1)] mb-1">
                    {aud.title}
                  </h3>
                  <div className="text-xs font-mono text-[var(--fg-3)] mb-3">
                    {aud.subtitle}
                  </div>
                  <p className="text-sm text-[var(--fg-2)] leading-relaxed mb-6 font-sans">
                    {aud.desc}
                  </p>

                  <div className="space-y-2 pt-4 border-t border-[var(--line-1)] mb-6">
                    {aud.benefits.map((benefit, bIdx) => (
                      <div key={bIdx} className="flex items-start gap-2 text-xs text-[var(--fg-2)]">
                        <Check size={13} className="text-[var(--ok)] shrink-0 mt-0.5" />
                        <span>{benefit}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-[var(--line-1)] flex items-center justify-between text-xs">
                  <span className="text-[var(--fg-3)]">Pacote homologado</span>
                  <button
                    onClick={onSelectAudience}
                    className="text-[var(--fg-1)] hover:underline font-medium inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Configurar vertical</span>
                    <ArrowRight size={12} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Trust Banner */}
        <div className="p-6 rounded-lg bg-[var(--bg-1)] border border-[var(--line-1)] flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <ShieldCheck size={18} className="text-[var(--fg-2)] shrink-0" />
            <div className="text-xs text-[var(--fg-2)]">
              <strong>Soberania industrial:</strong> Todo código gerado compila com ferramentas padrão de mercado sem qualquer dependência proprietária.
            </div>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={onSelectAudience}
          >
            Acessar plataforma
          </Button>
        </div>
      </div>
    </section>
  );
};
