import React from 'react';
import { TrendingUp, DollarSign, Clock, ShieldCheck, Zap, BarChart3, CheckCircle2, XCircle, ArrowUpRight } from 'lucide-react';

export const MarketInvestorsSection: React.FC = () => {
  return (
    <section id="mercado-investidores" className="py-24 bg-[#030305] text-white relative border-t border-white/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* Executive Header */}
        <div className="max-w-3xl mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 mb-4">
            <TrendingUp size={14} />
            PAINEL EXECUTIVO // CTOs & VENTURE CAPITAL
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-display text-white mb-4">
            Tese de Mercado, Churn Zero & Impacto Bilionário
          </h2>
          <p className="text-base sm:text-lg text-zinc-300 leading-relaxed font-sans">
            A convergência entre Engenharia de Software assistida por IA, Automação Industrial e Internet das Coisas (IoT) movimenta um mercado endereçável que ultrapassa centenas de bilhões de dólares globalmente — projetado para romper a barreira de <strong>US$ 1.2 Trilhão</strong> na próxima década.
          </p>
        </div>

        {/* 4 Big Numbers KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-16">
          <div className="p-6 rounded-2xl bg-[#0C0D14]/80 border border-white/[0.08] backdrop-blur-xl">
            <div className="text-xs font-mono text-zinc-400 uppercase tracking-wider mb-2 flex items-center justify-between">
              <span>Mercado Endereçável</span>
              <DollarSign size={14} className="text-amber-400" />
            </div>
            <div className="text-3xl sm:text-4xl font-extrabold font-mono text-white mb-1">
              $1.2T+
            </div>
            <p className="text-xs text-zinc-400 font-sans">
              Projeção combinada de IA Generativa de Código & IoT Industrial até 2035.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[#0C0D14]/80 border border-white/[0.08] backdrop-blur-xl">
            <div className="text-xs font-mono text-zinc-400 uppercase tracking-wider mb-2 flex items-center justify-between">
              <span>Time-to-Market</span>
              <Clock size={14} className="text-emerald-400" />
            </div>
            <div className="text-3xl sm:text-4xl font-extrabold font-mono text-emerald-400 mb-1">
              &lt; 2 min
            </div>
            <p className="text-xs text-zinc-400 font-sans">
              De semanas de setup de firmware e backend para compilação instantânea.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[#0C0D14]/80 border border-white/[0.08] backdrop-blur-xl">
            <div className="text-xs font-mono text-zinc-400 uppercase tracking-wider mb-2 flex items-center justify-between">
              <span>Soberania de Código</span>
              <ShieldCheck size={14} className="text-cyan-400" />
            </div>
            <div className="text-3xl sm:text-4xl font-extrabold font-mono text-cyan-400 mb-1">
              100%
            </div>
            <p className="text-xs text-zinc-400 font-sans">
              Propriedade intelectual irrestrita. Zero lock-in de nuvem ou licença.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[#0C0D14]/80 border border-white/[0.08] backdrop-blur-xl">
            <div className="text-xs font-mono text-zinc-400 uppercase tracking-wider mb-2 flex items-center justify-between">
              <span>Retenção & LTV</span>
              <Zap size={14} className="text-amber-400" />
            </div>
            <div className="text-3xl sm:text-4xl font-extrabold font-mono text-amber-400 mb-1">
              4.8x
            </div>
            <p className="text-xs text-zinc-400 font-sans">
              Maior retenção que geradores de texto por entregar arquitetura executável.
            </p>
          </div>
        </div>

        {/* Comparative Analysis: Traditional vs AI Slop vs Rvus */}
        <div className="bg-[#0C0D14]/90 border border-white/[0.08] rounded-3xl p-6 sm:p-10 backdrop-blur-2xl mb-16 shadow-2xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-white/[0.06] mb-8">
            <div>
              <span className="text-xs font-mono text-amber-400 uppercase tracking-wider font-bold">
                BENCHMARK COMPARATIVO DE ENGENHARIA
              </span>
              <h3 className="text-xl sm:text-2xl font-bold font-display text-white mt-1">
                Como o Rvus Destrói o Ciclo de Construção de um MVP
              </h3>
            </div>
            <span className="text-xs font-mono text-zinc-400 mt-2 md:mt-0">
              Métricas reais baseadas em projetos corporativos de software & IoT
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* 1. Tradicional */}
            <div className="p-6 rounded-2xl bg-black/40 border border-white/[0.05] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-mono font-bold text-zinc-400">DESENVOLVIMENTO TRADICIONAL</span>
                  <XCircle size={18} className="text-rose-500/80" />
                </div>
                <div className="text-2xl font-extrabold font-mono text-zinc-300 mb-1">3 a 6 Meses</div>
                <div className="text-xs font-mono text-rose-400 mb-4">Custo: R$ 60k a R$ 180k</div>
                <ul className="space-y-2 text-xs text-zinc-400 font-sans">
                  <li>• Contratação de dev backend, frontend e engenheiro de firmware</li>
                  <li>• Dias perdidos configurando bibliotecas de sensores e jumpers</li>
                  <li>• Falhas recorrentes de comunicação e concorrência no MQTT</li>
                  <li>• Alto atrito para testar alterações simples de hardware</li>
                </ul>
              </div>
              <div className="mt-6 pt-4 border-t border-white/[0.04] text-[10px] font-mono text-zinc-500">
                RESULTADO: Lentidão burocrática e queima precoce de caixa.
              </div>
            </div>

            {/* 2. Geradores Genéricos de IA */}
            <div className="p-6 rounded-2xl bg-black/40 border border-white/[0.05] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-mono font-bold text-zinc-400">GERADORES GENÉRICOS ("AI SLOP")</span>
                  <XCircle size={18} className="text-amber-500/80" />
                </div>
                <div className="text-2xl font-extrabold font-mono text-zinc-300 mb-1">2 Minutos</div>
                <div className="text-xs font-mono text-amber-400 mb-4">Custo: Baixo // Valor: Zero</div>
                <ul className="space-y-2 text-xs text-zinc-400 font-sans">
                  <li>• Prompt raso que cospe tela estática sem persistência</li>
                  <li>• Código fictício com comentários do tipo "// adicione a lógica aqui"</li>
                  <li>• Nenhuma integração física ou compreensão de pinagem de microcontrolador</li>
                  <li>• Churn brutal: o usuário abandona no primeiro dia por ser inútil</li>
                </ul>
              </div>
              <div className="mt-6 pt-4 border-t border-white/[0.04] text-[10px] font-mono text-zinc-500">
                RESULTADO: Frustração e brinquedos descartáveis.
              </div>
            </div>

            {/* 3. RVUS DEEP TECH */}
            <div className="p-6 rounded-2xl bg-gradient-to-b from-amber-500/10 via-[#0C0D14] to-emerald-500/10 border-2 border-amber-500/50 flex flex-col justify-between shadow-[0_0_40px_rgba(245,158,11,0.15)] relative">
              <div className="absolute -top-3 right-6 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-extrabold bg-amber-400 text-black">
                PADRÃO INDUSTRIAL
              </div>
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-mono font-bold text-amber-400">RVUS (PARVUS SPACE)</span>
                  <CheckCircle2 size={18} className="text-emerald-400" />
                </div>
                <div className="text-2xl font-extrabold font-mono text-emerald-400 mb-1">&lt; 2 Minutos</div>
                <div className="text-xs font-mono text-amber-400 mb-4">Custo: Fracionário // Valor: Produção</div>
                <ul className="space-y-2 text-xs text-zinc-200 font-sans">
                  <li>• <strong>SPA Reativa</strong> + microsserviço Node.js com banco integrado</li>
                  <li>• <strong>Firmware C++ auditado</strong> para ESP32 pronto para gravar na placa</li>
                  <li>• <strong>Gêmeo Digital & Telemetria</strong> validados antes da compra de peças</li>
                  <li>• <strong>Instalador .bat 1-clique</strong> que executa o servidor local na hora</li>
                </ul>
              </div>
              <div className="mt-6 pt-4 border-t border-amber-500/20 text-[10px] font-mono text-emerald-400 font-bold">
                RESULTADO: MVP pronto para faturamento ou rodada de investimento.
              </div>
            </div>

          </div>
        </div>

        {/* Retenção & Churn Zero Architecture Description */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center bg-[#0C0D14]/80 border border-white/[0.08] rounded-3xl p-8 backdrop-blur-xl">
          <div>
            <span className="text-xs font-mono text-cyan-400 uppercase tracking-wider font-bold">
              ARQUITETURA DE RETENÇÃO
            </span>
            <h3 className="text-2xl font-bold font-display text-white mt-1 mb-3">
              Por que o Rvus Elimina o Churn que Destrói Outras Ferramentas de IA?
            </h3>
            <p className="text-sm text-zinc-300 leading-relaxed font-sans mb-4">
              A maioria dos geradores de inteligência artificial sofre com churn astronômico porque entregam ilusões incompletas que não resolvem o problema real de um engenheiro ou de uma empresa.
            </p>
            <p className="text-sm text-zinc-300 leading-relaxed font-sans">
              O Rvus cria um ciclo contínuo de valor operacional: os clientes utilizam a ferramenta como seu <strong>laboratório permanente de prototipagem</strong>. Com a renovação mensal de cotas e alocação dedicada de GPU nos clusters NVIDIA e Gemini, cada novo projeto corporativo ou demanda de hardware é resolvida dentro do Rvus.
            </p>
          </div>

          <div className="space-y-3 font-mono text-xs">
            <div className="p-4 rounded-xl bg-black/40 border border-white/[0.05] flex items-start gap-3">
              <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-white block font-sans">Soberania Total do Código</strong>
                <span className="text-zinc-400">O cliente pode exportar o arquivo .ZIP com código 100% aberto e rodar onde quiser. Zero lock-in cria confiança institucional.</span>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-black/40 border border-white/[0.05] flex items-start gap-3">
              <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-white block font-sans">Ciclos Mensais Dedicados de P&D</strong>
                <span className="text-zinc-400">Cotas mensais de geração mantêm os times de inovação prototipando continuamente sem necessidade de orçamentos extras de contratação.</span>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-black/40 border border-white/[0.05] flex items-start gap-3">
              <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-white block font-sans">Ecossistema Completo (Software + Hardware)</strong>
                <span className="text-zinc-400">Nenhuma outra plataforma no mercado sintetiza a cadeia completa da UI web até a pinagem física de circuitos e telemetria MQTT.</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
