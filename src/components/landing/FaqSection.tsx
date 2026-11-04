import React from 'react';
import { HelpCircle, Plus } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_DATA: FaqItem[] = [
  {
    question: 'O que é a Parvus Intelligence e qual o seu foco de mercado?',
    answer: 'A Parvus Intelligence é a IDE autônoma de engenharia de firmware e sistemas ciberfísicos voltada a indústrias, fábricas de software, centros de pesquisa e integradores B2B. Reduz o ciclo de desenvolvimento de seis semanas para minutos, sintetizando código C++ compilável em PlatformIO, esquemáticos elétricos auditados e contêineres Docker prontos.'
  },
  {
    question: 'Como funciona a garantia de compatibilidade elétrica e auditabilidade?',
    answer: 'O motor determinístico valida cada pino contra colisões físicas: tensões nominais (3.3V vs 5V), barramentos compartilhados (I2C, SPI, UART, Modbus RS-485, CAN bus), limites de corrente por porta e proteção dos GPIOs de strapping do ESP32. Nenhum código é liberado com colisões de hardware.'
  },
  {
    question: 'Quais entregáveis estão inclusos em cada pacote gerado?',
    answer: 'Cada pacote exportado é uma solução ponta a ponta: código C++ para PlatformIO, esquemático diagramado sem conflitos, topologia Wokwi JSON, painel de telemetria local via WebSerial API no navegador, ponte MQTT e contêiner Docker pronto para deploy.'
  },
  {
    question: 'Como funcionam os planos Studio Integrador, Corporate Squad e Industrial Enterprise?',
    answer: 'O Maker Pro (R$ 249/mês) oferece 15 gerações mensais no galão unificado. O Studio Integrador (R$ 549/mês, o mais recomendado) oferece 40 gerações mensais para engenheiros e integradores independentes. O Corporate Squad (R$ 1.290/mês) inclui 120 gerações/mês, 5 assentos de engenharia, exportação 100% white-label e protocolos industriais avançados (Modbus/CAN/WebSerial). O Industrial Enterprise (a partir de R$ 3.490/mês) oferece 350 gerações/mês, assentos ilimitados e SLA dedicado de 1h.'
  },
  {
    question: 'O plano Corporate Squad permite exportação White-Label para entrega a clientes?',
    answer: 'Sim. Os planos Corporate Squad e Industrial Enterprise contam com esteira white-label completa: manuais de instalação, especificações de pinagem e diagramas técnicos são gerados em PDF sem menção à marca Parvus, permitindo entrega com a sua identidade corporativa.'
  },
  {
    question: 'A quem pertencem os direitos de propriedade intelectual dos circuitos e códigos?',
    answer: '100% da propriedade intelectual de todos os esquemáticos, códigos C++ e arquiteturas geradas pertence exclusivamente à sua empresa contratante. Não impomos vendor lock-in nem cobrança de royalties.'
  },
  {
    question: 'A Parvus Intelligence emite Nota Fiscal corporativa (NFS-e) e contrato com NDA?',
    answer: 'Sim. Todas as assinaturas corporativas são formalizadas com emissão de NFS-e para pessoas jurídicas (CNPJ), termos de conformidade e acordos de confidencialidade (NDA) bilaterais.'
  }
];

export const FaqSection: React.FC<{ onStartProject: () => void }> = ({ onStartProject }) => {
  return (
    <section id="faq" className="py-24 bg-[var(--bg-0)] text-[var(--fg-1)] border-t border-[var(--line-1)]">
      <div className="max-w-[760px] mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center mb-16">
          <Badge variant="neutral" size="sm" className="mb-4">
            <HelpCircle size={13} className="mr-1" />
            Perguntas frequentes
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--fg-1)] mb-4">
            Dúvidas frequentes de engenharia
          </h2>
          <p className="text-base text-[var(--fg-2)] leading-relaxed">
            Respostas diretas sobre governança, propriedade intelectual, esteiras de código e suporte.
          </p>
        </div>

        {/* Native Styled Details Accordion */}
        <div className="border-t border-[var(--line-1)] divide-y divide-[var(--line-1)]">
          {FAQ_DATA.map((item, idx) => (
            <details
              key={idx}
              className="group py-5 transition-colors cursor-pointer"
            >
              <summary className="flex items-center justify-between font-medium text-base text-[var(--fg-1)] list-none outline-none group-hover:text-[var(--fg-2)]">
                <span>{item.question}</span>
                <span className="ml-4 shrink-0 p-1 rounded text-[var(--fg-3)] transition-transform duration-160 group-open:rotate-45">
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
        <div className="mt-14 pt-8 border-t border-[var(--line-1)] text-center">
          <p className="text-sm text-[var(--fg-2)] mb-4">
            Tem alguma exigência técnica específica ou precisa de homologação de componentes?
          </p>
          <Button
            variant="secondary"
            size="md"
            onClick={() => window.open('https://wa.me/5519994656845', '_blank')}
          >
            Falar com a engenharia da Parvus
          </Button>
        </div>
      </div>
    </section>
  );
};
