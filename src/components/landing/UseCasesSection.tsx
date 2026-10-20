import React from 'react';
import { 
  GraduationCap, Wrench, Code2, Factory, ArrowRight, Check, 
  Lightbulb, Cpu, Layers, ShieldCheck
} from 'lucide-react';

interface UseCasesSectionProps {
  onSelectAudience: () => void;
}

export const UseCasesSection: React.FC<UseCasesSectionProps> = ({ onSelectAudience }) => {
  const audiences = [
    {
      icon: GraduationCap,
      title: 'Estudantes e Acadêmicos',
      subtitle: 'TCC, Iniciação Científica e Projetos Universitários',
      desc: 'Supere o bloqueio inicial de configuração. Obtenha rapidamente a estrutura base de código para microcontroladores, bibliotecas compatíveis e esquema de pinagem para focar na pesquisa e na tese.',
      benefits: [
        'Estruturação rápida para apresentação de TCC',
        'Código C++ bem comentado para estudo e documentação',
        'Economia de semanas de configuração de bibliotecas'
      ],
      badge: 'ACADÊMICO',
      badgeColor: 'text-amber-400 bg-amber-500/10 border-amber-500/20'
    },
    {
      icon: Wrench,
      title: 'Makers e Hobbistas',
      subtitle: 'Prototipagem Ágil de Bancada',
      desc: 'Tire ideias do papel sem travar em diagramas complexos de pinout ou problemas de comunicação serial. Crie protótipos de automação residencial, estações meteorológicas e robôs em tempo recorde.',
      benefits: [
        'Mapeamento seguro de GPIO sem risco de curto',
        'Simulação visual no Wokwi antes de plugar na bancada',
        'Integração simples com sensores comuns do mercado'
      ],
      badge: 'PROTOTIPAGEM',
      badgeColor: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20'
    },
    {
      icon: Code2,
      title: 'Desenvolvedores de Software',
      subtitle: 'Convergência Web, Mobile e Hardware',
      desc: 'Domine o ecossistema IoT mesmo sem experiência prévia em mecatrônica. O RVUS entrega o backend Node.js, broker MQTT e schemas SQL já integrados com o firmware do dispositivo.',
      benefits: [
        'Backend Express + MQTT pronto para rodar',
        'APIs REST padronizadas para dashboards e apps',
        'Exportação ZIP com lançador local 1-clique'
      ],
      badge: 'FULL-STACK IOT',
      badgeColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
    },
    {
      icon: Factory,
      title: 'Pequenas Equipes & Startups',
      subtitle: 'Validação de MVPs e Estimativa de Custos',
      desc: 'Acelere o ciclo de lançamento do seu produto conectado. Apresente uma prova de conceito funcional para clientes e investidores antes de investir pesado em fabricação de placas dedicadas.',
      benefits: [
        'Redução drástica do tempo inicial de estruturação',
        'Lista de materiais (BOM) preliminar para precificação',
        '100% de soberania do código para uso comercial'
      ],
      badge: 'STARTUPS & MVPS',
      badgeColor: 'text-purple-400 bg-purple-500/10 border-purple-500/20'
    }
  ];

  return (
    <section id="casos-de-uso" className="py-24 bg-[#05060A] text-white relative border-t border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 mb-4">
            <Lightbulb size={14} />
            CASOS DE USO REAIS
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-display text-white mb-4">
            Projetado para quem precisa construir
          </h2>
          <p className="text-base sm:text-lg text-zinc-300 leading-relaxed font-sans">
            Seja para validar um MVP comercial ou entregar um protótipo acadêmico, a Parvus Intelligence elimina o atrito de começar do zero.
          </p>
        </div>

        {/* 4 Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch mb-14">
          {audiences.map((aud, index) => {
            const Icon = aud.icon;
            return (
              <div
                key={index}
                className="bg-[#0C0D14]/90 border border-white/[0.08] hover:border-amber-500/30 rounded-3xl p-7 sm:p-8 flex flex-col justify-between backdrop-blur-xl transition-all shadow-xl hover:-translate-y-1"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-amber-400">
                      <Icon size={24} />
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border ${aud.badgeColor}`}>
                      {aud.badge}
                    </span>
                  </div>

                  <h3 className="text-2xl font-bold font-display text-white mb-1">
                    {aud.title}
                  </h3>
                  <div className="text-xs font-mono text-zinc-400 mb-4">
                    {aud.subtitle}
                  </div>
                  <p className="text-sm text-zinc-300 leading-relaxed font-sans mb-6">
                    {aud.desc}
                  </p>

                  <ul className="space-y-2.5 text-xs text-zinc-300 font-sans mb-6">
                    {aud.benefits.map((b, bIdx) => (
                      <li key={bIdx} className="flex items-start gap-2">
                        <Check size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between">
                  <span className="text-[11px] font-mono text-zinc-400">
                    Disponível no Free Trial e Planos
                  </span>
                  <button
                    onClick={onSelectAudience}
                    className="text-xs font-mono font-bold text-amber-400 hover:text-amber-300 inline-flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <span>Começar</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
