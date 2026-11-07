import React from 'react';
import { GraduationCap, Cpu, Wrench, Building2, ArrowRight, Check, ShieldCheck, Network } from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

interface UseCasesSectionProps {
  onSelectAudience: () => void;
}

export const UseCasesSection: React.FC<UseCasesSectionProps> = ({ onSelectAudience }) => {
  const audiences = [
    {
      icon: GraduationCap,
      title: 'Estudantes de Engenharia, Robótica & TCCs',
      subtitle: 'Projetos Acadêmicos, Iniciação Científica & Bancada',
      desc: 'Pare de perder noites com código que não compila ou sensores queimados por ligar 5V em pino errado. Gere o circuito auditado, simule no Wokwi e exporte o projeto completo com memorial descritivo.',
      benefits: [
        'Proteção automática contra pinos de boot strapping (GPIO 0, 2, 12, 15)',
        'Simulação Wokwi pronta para apresentar antes de comprar peças',
        'Memorial técnico e lista de materiais (BOM) para anexar ao TCC'
      ],
      badge: 'Estudantes & TCC'
    },
    {
      icon: Cpu,
      title: 'Makers & Desenvolvedores Embarcados',
      subtitle: 'Prototipagem Rápida em ESP32 & Automação',
      desc: 'Pule as 4 horas chatas de configurar platformio.ini, mapear I2C/SPI, criar broker MQTT e estruturar FreeRTOS. Comece direto na regra de negócio do seu dispositivo.',
      benefits: [
        'Firmware C++ estruturado e compilável para PlatformIO',
        'Painel local no navegador via WebSerial API sem precisar de nuvem',
        'Zero conflito entre Wi-Fi, ADC2 e barramentos compartilhados'
      ],
      badge: 'Makers & Devs'
    },
    {
      icon: Wrench,
      title: 'Integradores Autônomos & Consultores IoT',
      subtitle: 'Provas de Conceito (PoCs) Rápidas para Clientes',
      desc: 'Precisa demonstrar uma solução funcionando na bancada para fechar um contrato amanhã? Gere o firmware, simule o hardware e suba o backend Docker em minutos.',
      benefits: [
        'Stack Docker pronta com broker MQTT e banco de dados SQL',
        'Calibração física em campo direto pelo navegador via USB',
        'Exportação .ZIP completa sem fidelidade ou vendor lock-in'
      ],
      badge: 'Integradores & PoCs'
    },
    {
      icon: Building2,
      title: 'Laboratórios, Universidades & Software Houses',
      subtitle: 'Equipes de P&D, SENAI e Entregas White-Label',
      desc: 'Padronize a criação de protótipos ciberfísicos na sua equipe ou laboratório. No plano Studio Lab, exporte toda a documentação PDF e o código com a sua própria marca.',
      benefits: [
        'Documentação técnica e esquemáticos em modo White-Label (Studio Lab)',
        'Até 3 assentos simultâneos para laboratórios e pequenas equipes',
        'Propriedade intelectual exclusiva de quem gerou, sem royalties'
      ],
      badge: 'Labs & Studios'
    }
  ];

  return (
    <section id="casos-de-uso" className="py-24 sm:py-32 bg-[var(--bg-0)] text-[var(--fg-1)] border-t border-[var(--line-1)]/40">
      <div className="max-w-[1080px] mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-xs font-medium tracking-widest uppercase text-[var(--fg-3)] mb-3">
            Para Quem É
          </p>
          <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[var(--fg-1)] mb-4">
            Criado para quem coloca a mão na massa.
          </h2>
          <p className="text-base sm:text-lg text-[var(--fg-2)] leading-relaxed">
            Da bancada da faculdade à validação de hardware no cliente: estudantes, makers e integradores.
          </p>
        </div>

        {/* 4 Cards: Distinct Apple Rounded Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {audiences.map((aud, index) => {
            const Icon = aud.icon;
            return (
              <div
                key={index}
                className="bg-[var(--bg-1)] border border-[var(--line-1)]/40 rounded-3xl p-8 flex flex-col justify-between shadow-xs"
              >
                <div>
                  <div className="w-10 h-10 rounded-full bg-[var(--bg-2)] flex items-center justify-center text-[var(--fg-1)] mb-6">
                    <Icon size={18} />
                  </div>

                  <h3 className="text-xl font-semibold text-[var(--fg-1)] mb-1">
                    {aud.title}
                  </h3>
                  <div className="text-xs font-mono text-[var(--fg-3)] mb-3">
                    {aud.subtitle}
                  </div>
                  <p className="text-sm text-[var(--fg-2)] leading-relaxed mb-6 font-sans">
                    {aud.desc}
                  </p>

                  <div className="space-y-2.5 pt-6 border-t border-[var(--line-1)]/40 mb-6">
                    {aud.benefits.map((benefit, bIdx) => (
                      <div key={bIdx} className="flex items-start gap-2.5 text-xs text-[var(--fg-2)]">
                        <Check size={13} className="text-[var(--ok)] shrink-0 mt-0.5" />
                        <span>{benefit}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-[var(--line-1)]/40 flex items-center justify-between text-xs">
                  <span className="text-[var(--fg-3)]">ESP32 • PlatformIO • Wokwi</span>
                  <button
                    onClick={onSelectAudience}
                    className="text-[var(--fg-1)] hover:underline font-medium inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Testar na bancada</span>
                    <ArrowRight size={12} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Trust Banner */}
        <div className="p-8 rounded-3xl bg-[var(--bg-1)] border border-[var(--line-1)]/40 flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left shadow-xs">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-[var(--bg-2)] flex items-center justify-center text-[var(--fg-1)] shrink-0">
              <ShieldCheck size={20} />
            </div>
            <div className="text-xs text-[var(--fg-2)] leading-relaxed">
              <strong className="text-[var(--fg-1)] block mb-0.5">Código aberto e seu:</strong>
              Todo projeto exportado compila no VS Code + PlatformIO padrão, sem bibliotecas proprietárias ocultas.
            </div>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={onSelectAudience}
            className="rounded-full px-6 py-2.5 text-xs font-medium shrink-0"
          >
            Testar 1ª geração grátis
          </Button>
        </div>
      </div>
    </section>
  );
};
