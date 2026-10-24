import React, { useState } from 'react';
import { ChevronDown, HelpCircle, Sparkles, MessageCircle, ShieldCheck } from 'lucide-react';

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_DATA: FaqItem[] = [
  {
    question: 'O que é a Parvus Intelligence e qual o seu foco de mercado?',
    answer: 'A Parvus Intelligence é a infraestrutura autônoma de engenharia de firmware e sistemas ciberfísicos voltada exclusivamente a indústrias, fábricas de software, centros de pesquisa e integradores B2B de alto valor. Nosso motor reduz o ciclo de desenvolvimento de firmware e eletrônica de seis semanas para minutos, gerando código C++ compilável em PlatformIO, esquemáticos elétricos livres de conflitos e contêineres Docker prontos para esteira de produção.'
  },
  {
    question: 'Como funciona a garantia de compatibilidade elétrica e auditabilidade?',
    answer: 'O motor RVUS 4.0 executa validação determinística de cada pino contra colisões físicas: verifica tensões nominais (3.3V vs 5V), barramentos compartilhados (I2C, SPI, UART, Modbus RS-485, CAN bus), limites de corrente por porta e proteção de GPIOs de boot strapping do ESP32. Nenhum código ou esquemático é liberado sem passar por essa camada de verificação mecatrônica.'
  },
  {
    question: 'Quais entregáveis estão inclusos em cada pacote gerado?',
    answer: 'Cada pacote exportado é uma solução ponta a ponta pronta para implantação: código C++ limpo e modularizado para PlatformIO, esquemático elétrico diagramado sem conflitos, arquitetura de simulação Wokwi, painel local de telemetria via WebSerial API no navegador, ponte de telemetria MQTT/HTTP e contêiner Docker para o servidor de dados.'
  },
  {
    question: 'Como funcionam os planos Studio Integrador, Corporate Squad e Industrial Enterprise?',
    answer: 'O Studio Integrador (R$ 1.290/mês) atende consultorias e engenheiros individuais com até 25 gerações/revisões mensais e esteira completa de código e simulação. O Corporate Squad (R$ 2.890/mês, o mais escolhido) foi desenhado para software houses e equipes de engenharia com até 80 gerações/mês, 5 assentos, exportação White-Label e protocolos industriais. O Industrial Enterprise (R$ 6.900/mês) oferece 250 gerações/mês, assentos ilimitados para equipes de P&D, biblioteca de componentes homologados da indústria, SLA dedicado de 1h e governança corporativa.'
  },
  {
    question: 'O plano Corporate Squad permite exportação White-Label para entrega a clientes finais?',
    answer: 'Sim. Os planos Corporate Squad e Industrial Enterprise contam com a esteira White-Label completa: manuais de instalação, especificações de pinagem, diagramas e documentação técnica são gerados em PDF sem qualquer menção à marca Parvus, permitindo que sua empresa entregue os relatórios com a sua própria marca corporativa diretamente aos seus clientes.'
  },
  {
    question: 'A plataforma oferece suporte a barramentos e protocolos industriais avançados?',
    answer: 'Sim. O motor da Parvus Intelligence suporta barramentos e protocolos críticos de chão de fábrica, incluindo Modbus RTU/TCP sobre RS-485, barramento automotivo CAN Bus (ISO 11898), interfaces I2C/SPI isoladas, além de telemetria industrial em tempo real via WebSerial API direto pelo navegador.'
  },
  {
    question: 'A quem pertencem os direitos de propriedade intelectual dos circuitos e códigos?',
    answer: '100% da propriedade intelectual de todos os esquemáticos, códigos C++ e arquivos de arquitetura pertence exclusivamente à sua empresa contratante. A Parvus Intelligence não impõe vendor lock-in, não cobra royalties e garante soberania total para você patentear, comercializar ou fabricar em larga escala.'
  },
  {
    question: 'A Parvus Intelligence emite Nota Fiscal corporativa (NF-e) e contrato com NDA?',
    answer: 'Sim. Todas as assinaturas corporativas são formalizadas com emissão de Nota Fiscal eletrônica (NF-e) para pessoas jurídicas (CNPJ), termos de conformidade e acordos de confidencialidade (NDA) bilaterais para resguardo irrestrito do segredo industrial do seu projeto.'
  }
];

export const FaqSection: React.FC<{ onStartProject: () => void }> = ({ onStartProject }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (idx: number) => {
    setOpenIndex(prev => (prev === idx ? null : idx));
  };

  return (
    <section id="faq" className="py-24 bg-[#070A0F] text-white relative border-t border-white/[0.08]">
      <div className="max-w-4xl mx-auto px-4 sm:px-8">
        
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-bold bg-sky-400/10 text-sky-300 border border-sky-400/20 mb-4">
            <HelpCircle size={14} className="text-sky-400" />
            GOVERNANÇA & ESCLARECIMENTOS TÉCNICOS
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-display text-white mb-4">
            Perguntas Frequentes
          </h2>
          <p className="text-base sm:text-lg text-slate-400 leading-relaxed font-sans">
            Esclarecimentos sobre arquitetura, homologação, esteira White-Label, propriedade intelectual e contratação corporativa.
          </p>
        </div>

        {/* Accordion List */}
        <div className="space-y-3.5 mb-14">
          {FAQ_DATA.map((item, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={index}
                className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                  isOpen
                    ? 'bg-[#0E131D] border-sky-400/40 shadow-lg shadow-sky-500/5'
                    : 'bg-[#0E131D]/50 border-white/[0.06] hover:border-white/15'
                }`}
              >
                <button
                  onClick={() => toggle(index)}
                  className="w-full text-left p-5 sm:p-6 flex items-center justify-between gap-4 cursor-pointer focus:outline-none"
                  aria-expanded={isOpen}
                >
                  <span className={`text-base sm:text-lg font-bold font-display leading-snug ${
                    isOpen ? 'text-white' : 'text-slate-300'
                  }`}>
                    {item.question}
                  </span>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border transition-transform duration-200 ${
                    isOpen
                      ? 'bg-sky-400/15 border-sky-400/30 text-sky-300 rotate-180'
                      : 'bg-white/5 border-white/10 text-slate-400'
                  }`}>
                    <ChevronDown size={18} />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-5 sm:px-6 pb-6 pt-1 text-sm sm:text-base text-slate-400 leading-relaxed font-sans border-t border-white/[0.04] animate-in fade-in duration-200">
                    <p>{item.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom Help / Corporate Desk Banner */}
        <div className="p-6 rounded-2xl bg-[#0E131D]/80 border border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left backdrop-blur-xl">
          <div>
            <div className="text-sm font-bold text-white mb-0.5">
              Necessita de homologação específica ou contrato Enterprise com SLA?
            </div>
            <div className="text-xs text-slate-400">
              Converse diretamente com nossos arquitetos de sistemas embarcados.
            </div>
          </div>

          <a
            href="https://wa.me/5519994656845?text=Ol%C3%A1!%20Gostaria%20de%20conversar%20sobre%20a%20implanta%C3%A7%C3%A3o%20corporativa%20da%20Parvus%20Intelligence."
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-mono text-xs font-bold inline-flex items-center gap-2 transition-all shrink-0 cursor-pointer"
          >
            <MessageCircle size={15} className="text-sky-400" />
            <span>Falar com Engenharia de Vendas</span>
          </a>
        </div>

      </div>
    </section>
  );
};
