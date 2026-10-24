import React from 'react';
import { TrendingUp, DollarSign, Clock, ShieldCheck, Zap, BarChart3, CheckCircle2, XCircle, ArrowUpRight, Cpu } from 'lucide-react';

export const MarketInvestorsSection: React.FC = () => {
  return (
    <section id="mercado-investidores" className="py-24 bg-[#070A0F] text-white relative border-t border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* Executive Header */}
        <div className="max-w-3xl mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-bold bg-sky-400/10 text-sky-300 border border-sky-400/20 mb-4">
            <TrendingUp size={14} className="text-sky-400" />
            PAINEL EXECUTIVO // CTOs, DIRETORES DE P&amp;D &amp; OPERAÇÕES B2B
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-display text-white mb-4">
            Tese de Mercado, Retenção &amp; Eficiência Operacional
          </h2>
          <p className="text-base sm:text-lg text-slate-400 leading-relaxed font-sans">
            A convergência entre síntese de firmware determinístico, automação industrial e sistemas ciberfísicos IoT movimenta um mercado endereçável que ultrapassa centenas de bilhões de dólares globalmente — projetado para romper a barreira de <strong>US$ 1.2 Trilhão</strong> até 2035.
          </p>
        </div>

        {/* 4 Big Numbers KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-16">
          <div className="p-6 rounded-2xl bg-[#0E131D]/80 border border-white/[0.08] backdrop-blur-xl">
            <div className="text-xs font-mono text-slate-400 uppercase tracking-wider mb-2 flex items-center justify-between">
              <span>Mercado Endereçável</span>
              <DollarSign size={14} className="text-sky-400" />
            </div>
            <div className="text-3xl sm:text-4xl font-extrabold font-mono text-white mb-1">
              $1.2T+
            </div>
            <p className="text-xs text-slate-400 font-sans">
              Projeção combinada de IA Generativa Industrial e IoT Embarcado até 2035.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[#0E131D]/80 border border-white/[0.08] backdrop-blur-xl">
            <div className="text-xs font-mono text-slate-400 uppercase tracking-wider mb-2 flex items-center justify-between">
              <span>Redução de Ciclo</span>
              <Clock size={14} className="text-emerald-400" />
            </div>
            <div className="text-3xl sm:text-4xl font-extrabold font-mono text-emerald-400 mb-1">
              6 sem ➔ min
            </div>
            <p className="text-xs text-slate-400 font-sans">
              De semanas de programação e colisões para síntese determinística imediata.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[#0E131D]/80 border border-white/[0.08] backdrop-blur-xl">
            <div className="text-xs font-mono text-slate-400 uppercase tracking-wider mb-2 flex items-center justify-between">
              <span>Soberania Intelectual</span>
              <ShieldCheck size={14} className="text-cyan-400" />
            </div>
            <div className="text-3xl sm:text-4xl font-extrabold font-mono text-cyan-400 mb-1">
              100%
            </div>
            <p className="text-xs text-slate-400 font-sans">
              Direitos patrimoniais exclusivos do cliente. Zero royalties ou lock-in.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[#0E131D]/80 border border-white/[0.08] backdrop-blur-xl">
            <div className="text-xs font-mono text-slate-400 uppercase tracking-wider mb-2 flex items-center justify-between">
              <span>Adoção Corporativa</span>
              <Zap size={14} className="text-sky-400" />
            </div>
            <div className="text-3xl sm:text-4xl font-extrabold font-mono text-white mb-1">
              5.2x
            </div>
            <p className="text-xs text-slate-400 font-sans">
              Aceleração de entrega frente à contratação tradicional de novas células de hardware.
            </p>
          </div>
        </div>

        {/* Comparative Analysis: Traditional vs AI Slop vs Parvus */}
        <div className="bg-[#0E131D]/80 border border-white/[0.08] rounded-3xl p-6 sm:p-10 backdrop-blur-2xl mb-16 shadow-2xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-white/[0.06] mb-8">
            <div>
              <span className="text-xs font-mono text-sky-400 uppercase tracking-wider font-bold">
                BENCHMARK COMPARATIVO DE ENGENHARIA
              </span>
              <h3 className="text-xl sm:text-2xl font-bold font-display text-white mt-1">
                Como a Parvus Intelligence Transforma a Esteira de Hardware
              </h3>
            </div>
            <span className="text-xs font-mono text-slate-400 mt-2 md:mt-0">
              Métricas auditadas em operações industriais e fábricas de software
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* 1. Tradicional */}
            <div className="p-6 rounded-2xl bg-black/40 border border-white/[0.05] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-mono font-bold text-slate-400">DESENVOLVIMENTO TRADICIONAL</span>
                  <XCircle size={18} className="text-rose-500/80" />
                </div>
                <div className="text-2xl font-extrabold font-mono text-slate-300 mb-1">2 a 6 Meses</div>
                <div className="text-xs font-mono text-rose-400 mb-4">Custo: R$ 80k a R$ 250k</div>
                <ul className="space-y-2 text-xs text-slate-400 font-sans">
                  <li>• Escassez crítica de engenheiros sêniores de firmware C++</li>
                  <li>• Dias perdidos configurando bibliotecas, drivers e pinos conflitantes</li>
                  <li>• Risco de queima de componentes por níveis de tensão incompatíveis</li>
                  <li>• Alto custo e lentidão para prototipar alternativas de arquitetura</li>
                </ul>
              </div>
              <div className="mt-6 pt-4 border-t border-white/[0.04] text-[10px] font-mono text-slate-500">
                RESULTADO: Gargalo de inovação e lançamento tardio de produtos.
              </div>
            </div>

            {/* 2. Geradores Genéricos de IA */}
            <div className="p-6 rounded-2xl bg-black/40 border border-white/[0.05] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-mono font-bold text-slate-400">MODELOS GENÉRICOS DE IA</span>
                  <XCircle size={18} className="text-slate-500" />
                </div>
                <div className="text-2xl font-extrabold font-mono text-slate-300 mb-1">Minutos</div>
                <div className="text-xs font-mono text-slate-400 mb-4">Custo: Baixo // Valor Industrial: Zero</div>
                <ul className="space-y-2 text-xs text-slate-400 font-sans">
                  <li>• Códigos com comentários fictícios de implementação vazia</li>
                  <li>• Falta de consciência física de tensões nominais e GPIOs reservados</li>
                  <li>• Ausência de contêineres Docker, simulador Wokwi e telemetria WebSerial</li>
                  <li>• Inviável para aplicação corporativa ou normas de segurança</li>
                </ul>
              </div>
              <div className="mt-6 pt-4 border-t border-white/[0.04] text-[10px] font-mono text-slate-500">
                RESULTADO: Alucinações descartáveis sem viabilidade técnica.
              </div>
            </div>

            {/* 3. PARVUS ENTERPRISE */}
            <div className="p-6 rounded-2xl bg-[#0E131D] border-2 border-sky-400/50 flex flex-col justify-between shadow-[0_0_40px_rgba(56,189,248,0.12)] relative">
              <div className="absolute -top-3 right-6 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-extrabold bg-white text-[#070A0F]">
                PADRÃO CORPORATIVO
              </div>
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-mono font-bold text-sky-400">PARVUS INTELLIGENCE</span>
                  <CheckCircle2 size={18} className="text-sky-400" />
                </div>
                <div className="text-2xl font-extrabold font-mono text-white mb-1">Minutos</div>
                <div className="text-xs font-mono text-sky-300 mb-4">Custo: Previsível // Valor: Produção</div>
                <ul className="space-y-2 text-xs text-slate-200 font-sans">
                  <li>• <strong>Firmware C++ auditado</strong> para PlatformIO pronto para gravação</li>
                  <li>• <strong>Esquemático Wokwi</strong> com verificação de barramentos e tensões</li>
                  <li>• <strong>Diagnóstico local WebSerial</strong> + contêineres Docker</li>
                  <li>• <strong>Manuais técnicos White-Label</strong> para clientes finais</li>
                </ul>
              </div>
              <div className="mt-6 pt-4 border-t border-white/10 text-[10px] font-mono text-sky-400 font-bold">
                RESULTADO: Esteira de produção fabril acelerada e auditada.
              </div>
            </div>

          </div>
        </div>

        {/* Retenção & Governança Corporativa */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center bg-[#0E131D]/80 border border-white/[0.08] rounded-3xl p-8 backdrop-blur-xl">
          <div>
            <span className="text-xs font-mono text-sky-400 uppercase tracking-wider font-bold">
              GOVERNANÇA &amp; RETENÇÃO B2B
            </span>
            <h3 className="text-2xl font-bold font-display text-white mt-1 mb-3">
              Por que a Parvus Intelligence se Torna a Infraestrutura Central de P&amp;D?
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed font-sans mb-4">
              Diferente de ferramentas descartáveis de geração de texto, a Parvus Intelligence atua como o laboratório permanente de engenharia de software e hardware de fábricas, consultorias e centros de pesquisa.
            </p>
            <p className="text-sm text-slate-400 leading-relaxed font-sans">
              Com planos corporativos estruturados, cotas mensais recorrentes de síntese e esteira White-Label, equipes corporativas escalam sua capacidade de entrega sem aumentar o headcount fixo de engenharia.
            </p>
          </div>

          <div className="space-y-3 font-mono text-xs">
            <div className="p-4 rounded-xl bg-black/40 border border-white/[0.05] flex items-start gap-3">
              <CheckCircle2 size={16} className="text-sky-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-white block font-sans">Soberania Total do Código &amp; Sem Royalties</strong>
                <span className="text-slate-400">Exportação aberta em C++ e esquemáticos. Zero lock-in garantindo independência institucional.</span>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-black/40 border border-white/[0.05] flex items-start gap-3">
              <CheckCircle2 size={16} className="text-sky-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-white block font-sans">Esteira White-Label de Documentação</strong>
                <span className="text-slate-400">PDFs e manuais gerados sem marca Parvus para integradores e software houses entregarem diretamente a clientes finais.</span>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-black/40 border border-white/[0.05] flex items-start gap-3">
              <CheckCircle2 size={16} className="text-sky-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-white block font-sans">Conformidade com Protocolos Industriais</strong>
                <span className="text-slate-400">Suporte nativo a Modbus RTU/TCP, CAN bus, WebSerial e microsserviços MQTT em contêineres Docker.</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
