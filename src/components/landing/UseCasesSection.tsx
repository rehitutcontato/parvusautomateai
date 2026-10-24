import React from 'react';
import { 
  Factory, Code2, Compass, Layers, ArrowRight, Check, 
  Cpu, ShieldCheck, Database, HardDrive, Network
} from 'lucide-react';

interface UseCasesSectionProps {
  onSelectAudience: () => void;
}

export const UseCasesSection: React.FC<UseCasesSectionProps> = ({ onSelectAudience }) => {
  const audiences = [
    {
      icon: Factory,
      title: 'Indústrias & Operações Críticas 4.0',
      subtitle: 'Automação Fabril, Sensoriamento Distribuído & Retrofitting',
      desc: 'Elimine o gargalo de meses na estruturação de nós de telemetria e controle. Desenvolva coletores de chão de fábrica compatíveis com barramentos Modbus RS485, sensores 4-20mA e protocolos industriais com isolamento determinístico.',
      benefits: [
        'Firmware C++ auditado e otimizado com tarefas multithread no FreeRTOS',
        'Pontes de dados MQTT, barramento Modbus e diagnóstico local WebSerial',
        'Simulação virtual e validação elétrica antes da montagem no painel'
      ],
      badge: 'INDÚSTRIA 4.0',
      badgeColor: 'text-sky-400 bg-sky-400/10 border-sky-400/20'
    },
    {
      icon: Code2,
      title: 'Fábricas de Software & Consultorias Tech',
      subtitle: 'Expansão de Portfólio para Hardware & Verticais Ciberfísicas',
      desc: 'Entregue projetos de IoT corporativa para seus clientes finais sem precisar manter um laboratório físico permanente. Receba pacotes completos prontos para faturamento com esquemáticos, firmware PlatformIO e servidores Docker.',
      benefits: [
        'Documentação técnica e manuais 100% White-Label sem marca Parvus',
        'Redução comprovada do ciclo de engenharia de seis semanas para minutos',
        'Backends Node.js, brokers MQTT e esquemas SQL prontos para implantação'
      ],
      badge: 'SOFTWARE HOUSES',
      badgeColor: 'text-slate-300 bg-white/5 border-white/10'
    },
    {
      icon: Compass,
      title: 'Centros de Pesquisa & Desenvolvimento (P&D)',
      subtitle: 'Prototipagem Acelerada de Sistemas Ciberfísicos',
      desc: 'Acelere a comprovação de viabilidade e validação empírica de novas arquiteturas de hardware. Explore topologias de microcontroladores ESP32, sensores de alta resolução e atuadores com garantia de pinagem livre de conflitos.',
      benefits: [
        'Síntese ágil de arquiteturas eletrônicas e mecatrônicas complexas',
        'Eliminação de erros de pinagem de GPIO e colisões de barramento I2C/SPI',
        '100% de soberania e titularidade de propriedade intelectual garantida'
      ],
      badge: 'P&D AVANÇADO',
      badgeColor: 'text-sky-300 bg-sky-500/10 border-sky-500/20'
    },
    {
      icon: Layers,
      title: 'Integradores B2B de Alto Valor',
      subtitle: 'Soluções Turnkey de Automação, Sensoriamento & Telemetria',
      desc: 'Desenvolva soluções turnkey de campo com máxima robustez. Entregue firmware profissional em C++ com painéis locais operando diretamente no navegador via WebSerial API para calibração e diagnóstico físico sem necessidade de rede externa.',
      benefits: [
        'Painéis de calibração física em bancada e campo via WebSerial API',
        'Ambiente Wokwi integrado para demonstrações de viabilidade a clientes',
        'Exportação completa .ZIP sem vendor lock-in com lançadores 1-clique'
      ],
      badge: 'INTEGRADORES B2B',
      badgeColor: 'text-slate-200 bg-slate-800/40 border-slate-700/50'
    }
  ];

  return (
    <section id="casos-de-uso" className="py-28 bg-[#090D15] text-white relative border-t border-white/[0.07]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono font-bold bg-white/5 text-slate-300 border border-white/10 mb-4 backdrop-blur-xl">
            <Network size={14} className="text-sky-400" />
            VERTICAIS DE APLICAÇÃO CORPORATIVA
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-display text-white mb-4">
            Construído para Operações de Alta Complexidade
          </h2>
          <p className="text-base sm:text-lg text-slate-400 leading-relaxed font-sans">
            Projetado exclusivamente para atender indústrias, fábricas de software, centros de pesquisa e integradores que exigem precisão de engenharia e zero tolerância a falhas.
          </p>
        </div>

        {/* 4 Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch mb-14">
          {audiences.map((aud, index) => {
            const Icon = aud.icon;
            return (
              <div
                key={index}
                className="liquid-glass rounded-3xl p-7 sm:p-8 flex flex-col justify-between transition-all shadow-xl hover:-translate-y-1 hover:border-white/20 group"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white group-hover:text-sky-400 transition-colors">
                      <Icon size={22} />
                    </div>
                    <span className={`px-3 py-1 rounded-full text-[10px] font-mono font-bold border ${aud.badgeColor}`}>
                      {aud.badge}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold font-display text-white mb-1">
                    {aud.title}
                  </h3>
                  <div className="text-xs font-mono text-sky-400 mb-3">
                    {aud.subtitle}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-sans mb-6">
                    {aud.desc}
                  </p>

                  <div className="space-y-2.5 pt-4 border-t border-white/[0.06] mb-6">
                    {aud.benefits.map((benefit, bIdx) => (
                      <div key={bIdx} className="flex items-start gap-2.5 text-xs text-slate-300 font-sans">
                        <Check size={14} className="text-sky-400 shrink-0 mt-0.5" />
                        <span>{benefit}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">Esteira completa homologada</span>
                  <button
                    onClick={onSelectAudience}
                    className="text-white hover:text-sky-300 font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>Configurar Vertical</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Corporate Trust Banner */}
        <div className="p-6 rounded-2xl liquid-glass flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <ShieldCheck size={20} className="text-sky-400 shrink-0" />
            <div className="text-xs font-mono text-slate-300">
              <strong>CONFORMIDADE & SOBERANIA INDUSTRIAL:</strong> Todo código gerado é compilável com ferramentas de mercado (PlatformIO, GCC, Docker) sem dependência proprietária.
            </div>
          </div>
          <button
            onClick={onSelectAudience}
            className="px-5 py-2.5 rounded-xl bg-white hover:bg-slate-200 text-black font-mono text-xs font-bold transition-all cursor-pointer shrink-0"
          >
            Acessar Plataforma
          </button>
        </div>

      </div>
    </section>
  );
};
