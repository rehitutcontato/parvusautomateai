import React from 'react';
import { HelpCircle, Plus } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { PRICING_CONFIG } from '../../lib/pricing';

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_DATA: FaqItem[] = [
  {
    question: 'Existe alguma IA na internet que crie projetos de hardware e IoT?',
    answer: 'Sim! A Parvus Intelligence é a 1ª Plataforma Brasileira de IA Full-Stack para Hardware, Firmware C++ e IoT. Enquanto IAs comuns geram apenas textos ou códigos genéricos, a Parvus sintetiza esquemáticos elétricos auditados, código C++ para ESP32 e arquitetura IoT completa em poucos minutos.'
  },
  {
    question: 'Como funciona a 1ª geração gratuita de teste?',
    answer: `Ao criar sua conta gratuita, você recebe 1 geração completa para testar o motor na prática: você digita seu prompt e visualiza na tela o código C++ gerado, a tabela de pinagem sem conflitos e a simulação Wokwi. A exportação do pacote .ZIP completo (para abrir no VS Code/PlatformIO e rodar o Docker) é liberada imediatamente ao assinar qualquer um dos planos pagos (a partir do Starter de R$ ${PRICING_CONFIG.starter.priceMonthly}/mês).`
  },
  {
    question: 'A Parvus Intelligence integra com o simulador Wokwi e softwares CAD / EDA?',
    answer: 'Sim! Cada projeto gerado inclui o arquivo diagram.json pronto para ser aberto diretamente no simulador Wokwi (wokwi.com), permitindo testar o firmware virtualmente antes de ligar o ferro de solda. Além disso, exportamos a Lista de Materiais (BOM) e a tabela de pinagem CSV, compatíveis como entrada para desenho de circuitos no KiCad, EasyEDA e AutoCAD Electrical.'
  },
  {
    question: 'Qual a diferença da Parvus para usar o ChatGPT ou Claude puro?',
    answer: 'IAs genéricas de chat frequentemente alucinam pinos de strapping do ESP32 (como GPIO 0, 2, 12 e 15), misturam canais ADC2 com Wi-Fi ativo (causando travamento) e entregam trechos desconexos de código. A Parvus valida eletricamente a matriz de pinos antes de gerar o código e já entrega o pacote sincronizado: firmware.cpp + platformio.ini + diagram.json do Wokwi + painel WebSerial + docker-compose.yml.'
  },
  {
    question: `Como funcionam os planos Starter (R$ ${PRICING_CONFIG.starter.priceMonthly}), Pro Builder (R$ ${PRICING_CONFIG.pro.priceMonthly}) e Studio Lab (R$ ${PRICING_CONFIG.studio.priceMonthly})?`,
    answer: `Todos os planos funcionam em ciclos mensais de 30 dias (ou anuais com 2 meses de desconto, com contador de dias em tempo real nas suas Configurações): o Plano Starter (R$ ${PRICING_CONFIG.starter.priceMonthly}/mês) inclui ${PRICING_CONFIG.starter.totalGenerationsPool} gerações mensais e desbloqueia o download .ZIP (ideal para estudantes de TCC e makers); o Plano Pro Builder (R$ ${PRICING_CONFIG.pro.priceMonthly}/mês, o mais recomendado) inclui ${PRICING_CONFIG.pro.totalGenerationsPool} gerações mensais e exportações ilimitadas; e o Plano Studio Lab (R$ ${PRICING_CONFIG.studio.priceMonthly}/mês) inclui ${PRICING_CONFIG.studio.totalGenerationsPool} gerações mensais, até ${PRICING_CONFIG.studio.seats} assentos e exportação White-Label.`
  },
  {
    question: 'O que acontece quando meu ciclo de 30 dias vence?',
    answer: 'Na aba Configurações do sistema, você acompanha exatamente quantos dias faltam para a próxima fatura (sincronizado direto com nosso banco de dados). Se você não renovar após os 30 dias, sua conta volta automaticamente para o status Free (sem cobranças surpresa no seu PIX) e os projetos gerados durante o ciclo pago permanecem disponíveis para download .ZIP na sua conta.'
  },
  {
    question: 'Quais arquivos vêm dentro do pacote .ZIP exportado?',
    answer: 'O pacote .ZIP vem pronto para compilar e rodar: código-fonte C++ (/src/main.cpp), configuração de dependências (platformio.ini), arquivo de simulação interativa (diagram.json + wokwi.toml), interface de monitoramento USB (WebSerial), infraestrutura backend (docker-compose.yml com MQTT + banco SQL) e memorial descritivo com lista de componentes (BOM).'
  },
  {
    question: 'Posso usar os projetos gerados no meu TCC, portfólio ou para vender a clientes?',
    answer: `Sim! Toda a propriedade intelectual dos códigos, esquemáticos e arquiteturas geradas pertence exclusivamente a você. Não há fidelidade nem vendor lock-in. Se você presta consultoria ou tem uma software house, o plano Studio Lab (R$ ${PRICING_CONFIG.studio.priceMonthly}/mês) ainda permite exportar os PDFs técnicos em modo White-Label (sem a marca Parvus).`
  }
];

export const FaqSection: React.FC<{ onStartProject: () => void }> = ({ onStartProject }) => {
  return (
    <section id="faq" className="py-24 sm:py-32 bg-[var(--bg-0)] text-[var(--fg-1)] border-t border-[var(--line-1)]/40">
      <div className="max-w-[760px] mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center mb-16">
          <p className="text-xs font-medium tracking-widest uppercase text-[var(--fg-3)] mb-3">
            Dúvidas Frequentes
          </p>
          <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[var(--fg-1)] mb-4">
            Perguntas frequentes.
          </h2>
          <p className="text-base sm:text-lg text-[var(--fg-2)] leading-relaxed">
            Respostas diretas sobre geração gratuita, funcionamento dos planos e arquivos entregues.
          </p>
        </div>

        {/* Native Styled Details Accordion */}
        <div className="border-t border-[var(--line-1)]/40 divide-y divide-[var(--line-1)]/40">
          {FAQ_DATA.map((item, idx) => (
            <details
              key={idx}
              className="group py-6 transition-colors cursor-pointer"
            >
              <summary className="flex items-center justify-between font-medium text-base text-[var(--fg-1)] list-none outline-none group-hover:text-[var(--fg-2)]">
                <span>{item.question}</span>
                <span className="ml-4 shrink-0 p-1 rounded-full text-[var(--fg-3)] transition-transform duration-160 group-open:rotate-45">
                  <Plus size={16} />
                </span>
              </summary>
              <p className="pt-3 text-sm text-[var(--fg-2)] leading-relaxed font-sans pr-6">
                {item.answer}
              </p>
            </details>
          ))}
        </div>

        {/* CTA below FAQ */}
        <div className="mt-14 pt-8 border-t border-[var(--line-1)]/40 text-center">
          <p className="text-sm text-[var(--fg-2)] mb-4">
            Ficou com alguma dúvida sobre seu projeto de ESP32 ou quer falar direto com o fundador?
          </p>
          <Button
            variant="secondary"
            size="md"
            onClick={() => window.open('https://wa.me/5519994656845', '_blank')}
            className="rounded-full px-6 py-2.5 text-xs font-medium"
          >
            Chamar no WhatsApp
          </Button>
        </div>
      </div>
    </section>
  );
};
