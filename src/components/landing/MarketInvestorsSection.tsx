import React from 'react';
import { TrendingUp, DollarSign, Clock, ShieldCheck, CheckCircle2, XCircle } from 'lucide-react';

export const MarketInvestorsSection: React.FC = () => {
  return (
    <section id="mercado-investidores" className="py-24 sm:py-32 bg-[var(--bg-0)] text-[var(--fg-1)] border-t border-[var(--line-1)]/40">
      <div className="max-w-[1080px] mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="max-w-2xl mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[var(--bg-1)] border border-[var(--line-1)]/40 text-xs text-[var(--fg-2)] mb-6">
            <TrendingUp size={13} className="text-[var(--ok)]" />
            <span className="font-medium">Mesa de Investidores</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[var(--fg-1)] mb-4">
            Tese de mercado e eficiência operacional.
          </h2>
          <p className="text-base sm:text-lg text-[var(--fg-2)] leading-relaxed font-sans">
            Dimensionamento bottom-up focado em estudantes de engenharia, makers, integradores IoT e laboratórios de P&amp;D no Brasil e América Latina.
          </p>
        </div>

        {/* 4 Big Numbers KPI Strip: 4 Distinct Apple Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <div className="bg-[var(--bg-1)] border border-[var(--line-1)]/40 rounded-3xl p-6 shadow-xs flex flex-col justify-between">
            <div className="text-xs font-mono text-[var(--fg-3)] mb-3 flex items-center justify-between">
              <span>SAM Brasil/LatAm</span>
              <DollarSign size={13} className="text-[var(--fg-3)]" />
            </div>
            <div className="text-3xl font-semibold text-[var(--fg-1)] tabular-nums mb-2">
              R$ 240M/ano
            </div>
            <p className="text-xs text-[var(--fg-3)] leading-relaxed font-sans">
              Base bottom-up de estudantes de engenharia, integradores e labs de prototipagem.
            </p>
          </div>

          <div className="bg-[var(--bg-1)] border border-[var(--line-1)]/40 rounded-3xl p-6 shadow-xs flex flex-col justify-between">
            <div className="text-xs font-mono text-[var(--fg-3)] mb-3 flex items-center justify-between">
              <span>Redução de ciclo</span>
              <Clock size={13} className="text-[var(--ok)]" />
            </div>
            <div className="text-3xl font-semibold text-[var(--ok)] tabular-nums mb-2">
              semanas ➔ min
            </div>
            <p className="text-xs text-[var(--fg-3)] leading-relaxed font-sans">
              De semanas de configuração manual para protótipo compilável em poucos minutos.
            </p>
          </div>

          <div className="bg-[var(--bg-1)] border border-[var(--line-1)]/40 rounded-3xl p-6 shadow-xs flex flex-col justify-between">
            <div className="text-xs font-mono text-[var(--fg-3)] mb-3 flex items-center justify-between">
              <span>Soberania intelectual</span>
              <ShieldCheck size={13} className="text-[var(--fg-1)]" />
            </div>
            <div className="text-3xl font-semibold text-[var(--fg-1)] tabular-nums mb-2">
              Total
            </div>
            <p className="text-xs text-[var(--fg-3)] leading-relaxed font-sans">
              Direitos patrimoniais exclusivos de quem gerou o projeto.
            </p>
          </div>

          <div className="bg-[var(--bg-1)] border border-[var(--line-1)]/40 rounded-3xl p-6 shadow-xs flex flex-col justify-between">
            <div className="text-xs font-mono text-[var(--fg-3)] mb-3 flex items-center justify-between">
              <span>Auditoria de pinagem</span>
              <ShieldCheck size={13} className="text-[var(--ok)]" />
            </div>
            <div className="text-3xl font-semibold text-[var(--ok)] tabular-nums mb-2">
              SSOT
            </div>
            <p className="text-xs text-[var(--fg-3)] leading-relaxed font-sans">
              Validação determinística pino a pino contra strapping e conflitos ADC2/Wi-Fi.
            </p>
          </div>
        </div>

        {/* Comparison: Tradicional vs Parvus - 2 Distinct Rounded Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[var(--bg-1)] border border-[var(--line-1)]/40 rounded-3xl p-8 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-mono text-[var(--err)] mb-4">
              <XCircle size={15} />
              <span className="font-medium">Desenvolvimento Tradicional</span>
            </div>
            <ul className="space-y-3 text-xs text-[var(--fg-2)] leading-relaxed">
              <li className="flex items-start gap-2">
                <span className="text-[var(--err)]">•</span>
                <span>4 a 8 semanas por protótipo inicial</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[var(--err)]">•</span>
                <span>Colisões elétricas e retrabalho frequente em bancada</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[var(--err)]">•</span>
                <span>Custo de engenharia elevado por iteração de teste</span>
              </li>
            </ul>
          </div>

          <div className="bg-[var(--bg-1)] border border-[var(--line-2)] rounded-3xl p-8 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-mono text-[var(--ok)] mb-4">
              <CheckCircle2 size={15} />
              <span className="font-medium">Esteira Parvus Intelligence</span>
            </div>
            <ul className="space-y-3 text-xs text-[var(--fg-1)] leading-relaxed">
              <li className="flex items-start gap-2">
                <span className="text-[var(--ok)]">•</span>
                <span>Pacote compilado entregue em menos de 4 minutos</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[var(--ok)]">•</span>
                <span>Verificação de strapping e níveis de tensão garantida</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[var(--ok)]">•</span>
                <span>Simulador Wokwi e telemetria WebSerial inclusos no pacote</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};
