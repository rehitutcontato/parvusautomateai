import React, { useState } from 'react';
import { ChevronDown, HelpCircle, Sparkles, MessageCircle } from 'lucide-react';

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_DATA: FaqItem[] = [
  {
    question: 'O que é a Parvus Intelligence e como ela se relaciona com o RVUS 4.0?',
    answer: 'A Parvus Intelligence é o ecossistema tecnológico e de inteligência aplicada desenvolvido pela Parvus Space. O RVUS 4.0 é a plataforma e o motor de inteligência artificial especializado na estruturação técnica de projetos IoT e software mecatrônico, transformando ideias e requisitos em firmware C++, esquemas elétricos e backends de telemetria.'
  },
  {
    question: 'O RVUS substitui testes físicos e a validação de engenharia?',
    answer: 'Não. O RVUS atua como um acelerador de desenvolvimento, gerando uma base técnica estruturada para o seu MVP. Ele elimina o trabalho repetitivo de configuração inicial de bibliotecas, pinagem e boilerplate de código, mas não substitui a validação física de bancada, testes de bancada em hardware real, calibração de sensores e procedimentos de segurança elétrica.'
  },
  {
    question: 'Que tipos de projetos podem ser estruturados?',
    answer: 'A plataforma é voltada principalmente para projetos baseados em microcontroladores ESP32 (e Arduino), incluindo estações de monitoramento ambiental, balanças com células de carga, sistemas de irrigação automatizada, telemetria de sensores industriais, controle de cargas por relé e automação mecatrônica em geral, além de sistemas de software complementares em Node.js.'
  },
  {
    question: 'Quais arquivos eu recebo ao gerar um projeto?',
    answer: 'Ao exportar o projeto, você recebe um arquivo .ZIP estruturado contendo o firmware C++ nativo (firmware.cpp compatível com PlatformIO e Arduino IDE), o esquema elétrico de conexões em JSON compatível com o simulador Wokwi (wokwi.json), o backend Node.js com broker MQTT (server.js), o modelo de banco de dados relacional (schema.sql), scripts de inicialização rápida (INICIAR_SISTEMA.bat / .sh) e a documentação técnica.'
  },
  {
    question: 'Existe uma modalidade gratuita para experimentar?',
    answer: 'Sim! Oferecemos o Free Trial, que permite criar sua conta e gerar 1 projeto de teste sem necessidade de cadastrar cartão de crédito. Você pode explorar a interface, visualizar os primeiros trechos de código e entender o fluxo completo antes de optar por uma cota avulsa ou assinatura.'
  },
  {
    question: 'Como funcionam o Passe Projeto Avulso e as assinaturas?',
    answer: 'O Passe Projeto Avulso custa R$ 97 em pagamento único (sem mensalidade) e permite o download completo e desbloqueado de 1 projeto gerado, incluindo todos os arquivos .ZIP e direito de uso comercial vitalício. Para desenvolvedores e laboratórios com fluxo contínuo, oferecemos planos mensais como o Pro Maker (R$ 297/mês, com 25 gerações/mês, Gêmeo Digital e simulador integrado) e Business/B2B (R$ 897/mês para equipes).'
  },
  {
    question: 'É necessário ter experiência avançada em programação?',
    answer: 'Não é obrigatório ser um programador sênior. Se você é estudante ou entusiasta maker, o RVUS cuida da estruturação do código e explica a pinagem recomendada. Ter noções básicas de lógica de programação ou de eletrônica ajudará você a personalizar os parâmetros e adaptar o projeto aos seus componentes específicos.'
  },
  {
    question: 'A quem pertencem os direitos do código gerado?',
    answer: '100% dos direitos de propriedade intelectual e do código-fonte gerado pertencem exclusivamente a você, o usuário. A Parvus Intelligence não impõe vendor lock-in nem exige pagamento de royalties: você pode usar, modificar, compilar e comercializar seus projetos livremente.'
  },
  {
    question: 'Como posso começar meu primeiro projeto agora?',
    answer: 'Basta clicar no botão "Gerar meu primeiro projeto" ou "Experimentar Gratuitamente" no topo da página. O sistema abrirá a interface guiada onde você pode descrever seu projeto em linguagem natural ou escolher componentes a partir de nossos templates estruturados.'
  }
];

export const FaqSection: React.FC<{ onStartProject: () => void }> = ({ onStartProject }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (idx: number) => {
    setOpenIndex(prev => (prev === idx ? null : idx));
  };

  return (
    <section id="faq" className="py-24 bg-[#030305] text-white relative border-t border-white/[0.08]">
      <div className="max-w-4xl mx-auto px-4 sm:px-8">
        
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 mb-4">
            <HelpCircle size={14} />
            DÚVIDAS FREQUENTES
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-display text-white mb-4">
            Perguntas Frequentes
          </h2>
          <p className="text-base sm:text-lg text-zinc-300 leading-relaxed font-sans">
            Tudo o que você precisa saber sobre a Parvus Intelligence, o motor RVUS 4.0, entregáveis e planos.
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
                    ? 'bg-[#0C0D14] border-amber-500/40 shadow-lg shadow-amber-500/5'
                    : 'bg-[#08090E]/80 border-white/[0.06] hover:border-white/15'
                }`}
              >
                <button
                  onClick={() => toggle(index)}
                  className="w-full text-left p-5 sm:p-6 flex items-center justify-between gap-4 cursor-pointer focus:outline-none"
                  aria-expanded={isOpen}
                >
                  <span className={`text-base sm:text-lg font-bold font-display leading-snug ${
                    isOpen ? 'text-amber-300' : 'text-zinc-200'
                  }`}>
                    {item.question}
                  </span>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border transition-transform duration-200 ${
                    isOpen
                      ? 'bg-amber-500/10 border-amber-500/30 text-amber-400 rotate-180'
                      : 'bg-white/5 border-white/10 text-zinc-400'
                  }`}>
                    <ChevronDown size={18} />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-5 sm:px-6 pb-6 pt-1 text-sm sm:text-base text-zinc-300 leading-relaxed font-sans border-t border-white/[0.04] animate-in fade-in duration-200">
                    <p>{item.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom Help / WhatsApp Banner */}
        <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div>
            <div className="text-sm font-bold text-white mb-0.5">
              Ainda ficou com alguma dúvida técnica?
            </div>
            <div className="text-xs text-zinc-400">
              Fale diretamente com nossa equipe de desenvolvimento no WhatsApp.
            </div>
          </div>

          <a
            href="https://wa.me/5519994656845?text=Ol%C3%A1!%20Li%20o%20FAQ%20e%20gostaria%20de%20tirar%20uma%20d%C3%BAvida%20sobre%20a%20Parvus%20Intelligence."
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 font-mono text-xs font-bold inline-flex items-center gap-2 transition-all shrink-0 cursor-pointer"
          >
            <MessageCircle size={15} />
            <span>Conversar no WhatsApp</span>
          </a>
        </div>

      </div>
    </section>
  );
};
