import React, { useState, useMemo } from 'react';
import { Send, Building, DollarSign, MapPin, Clock, Calendar, MessageCircle, Copy, Check, Sparkles, Handshake } from 'lucide-react';

export const InvestorProposalTerminal: React.FC = () => {
  const [empresa, setEmpresa] = useState('');
  const [orcamento, setOrcamento] = useState('');
  const [regiao, setRegiao] = useState('');
  const [horario, setHorario] = useState('');
  const [dias, setDias] = useState('');
  const [copied, setCopied] = useState(false);

  // Formatted exact message required by the specification
  const formattedMessage = useMemo(() => {
    const safeEmpresa = empresa.trim() || '[Sua Empresa/Fundo]';
    const safeOrcamento = orcamento.trim() || '[Orçamento Estimado]';
    const safeRegiao = regiao.trim() || '[Sua Região]';
    const safeHorario = horario.trim() || '[Horário]';
    const safeDias = dias.trim() || '[Dias]';

    return `Olá! Sou da ${safeEmpresa} e me interessei pela Parvus Intelligence. Temos um orçamento corporativo estimado em ${safeOrcamento} para implantação de esteira IoT / firmware ou parceria estratégica. Estamos na região de ${safeRegiao}, podemos agendar uma reunião técnica? Nosso melhor horário é ${safeHorario} nos dias ${safeDias}.`;
  }, [empresa, orcamento, regiao, horario, dias]);

  const handleSendWhatsApp = () => {
    const encoded = encodeURIComponent(formattedMessage);
    const targetUrl = `https://wa.me/5519994656845?text=${encoded}`;
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
  };

  const handleCopyMessage = () => {
    navigator.clipboard.writeText(formattedMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <section className="py-24 bg-[#070A0F] text-white relative border-t border-white/[0.08] overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[800px] h-[450px] bg-gradient-to-r from-sky-500/10 via-slate-800/10 to-transparent blur-[180px] pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-bold bg-sky-400/10 text-sky-300 border border-sky-400/20 mb-4">
            <Handshake size={14} className="text-sky-400" />
            MESA INSTITUCIONAL // PARCERIAS ESTRATÉGICAS B2B &amp; INVESTIDORES
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-display text-white mb-4">
            Canal Direto de Parcerias &amp; Investimento
          </h2>
          <p className="text-base sm:text-lg text-slate-400 leading-relaxed font-sans">
            A Parvus Intelligence está aberta para <strong>rodadas estratégicas de investimento, pilotos industriais e parcerias corporativas</strong> de alto valor voltadas a sistemas ciberfísicos e firmware autônomo.
          </p>
        </div>

        {/* Interactive Proposal Builder Box */}
        <div className="max-w-4xl mx-auto bg-[#0E131D]/80 border border-white/[0.08] hover:border-sky-400/40 rounded-3xl p-6 sm:p-10 backdrop-blur-2xl shadow-[0_20px_70px_rgba(0,0,0,0.85)] transition-all">
          
          <div className="flex items-center justify-between pb-6 border-b border-white/[0.06] mb-8">
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-400 animate-ping" />
              <span className="text-xs font-mono font-bold tracking-wider text-sky-300 uppercase">
                CONSTRUTOR DE BRIEFING INSTITUCIONAL DIRETO AO FUNDADOR
              </span>
            </div>
            <span className="text-[11px] font-mono text-slate-400 hidden sm:inline">
              CANAL EXECUTIVO • WHATSAPP: +55 (19) 99465-6845
            </span>
          </div>

          {/* 5 Styled Inputs Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            
            {/* 1. Empresa / Fundo */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-mono text-slate-400 flex items-center gap-1.5">
                <Building size={13} className="text-sky-400" />
                Empresa / Organização:
              </label>
              <input
                type="text"
                value={empresa}
                onChange={(e) => setEmpresa(e.target.value)}
                placeholder="Ex: Sua Empresa, Software House, Indústria"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white font-mono text-xs focus:outline-none focus:border-sky-400 transition-colors"
              />
            </div>

            {/* 2. Tamanho do Orçamento */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-mono text-slate-400 flex items-center gap-1.5">
                <DollarSign size={13} className="text-emerald-400" />
                Orçamento Estimado:
              </label>
              <input
                type="text"
                value={orcamento}
                onChange={(e) => setOrcamento(e.target.value)}
                placeholder="Ex: R$ 50k, R$ 250k, A definir"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white font-mono text-xs focus:outline-none focus:border-emerald-400 transition-colors"
              />
            </div>

            {/* 3. Região */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-mono text-slate-400 flex items-center gap-1.5">
                <MapPin size={13} className="text-cyan-400" />
                Região / Localização:
              </label>
              <input
                type="text"
                value={regiao}
                onChange={(e) => setRegiao(e.target.value)}
                placeholder="Ex: São Paulo, Campinas, Sul, Remoto"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white font-mono text-xs focus:outline-none focus:border-cyan-400 transition-colors"
              />
            </div>

            {/* 4. Melhor Horário */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-mono text-slate-400 flex items-center gap-1.5">
                <Clock size={13} className="text-sky-400" />
                Melhor Horário:
              </label>
              <input
                type="text"
                value={horario}
                onChange={(e) => setHorario(e.target.value)}
                placeholder="Ex: 10:00, 14h30, 16h00"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white font-mono text-xs focus:outline-none focus:border-sky-400 transition-colors"
              />
            </div>

            {/* 5. Dias Disponíveis */}
            <div className="space-y-1.5 sm:col-span-2 lg:col-span-2">
              <label className="text-[11px] font-mono text-slate-400 flex items-center gap-1.5">
                <Calendar size={13} className="text-emerald-400" />
                Dias Disponíveis para Reunião:
              </label>
              <input
                type="text"
                value={dias}
                onChange={(e) => setDias(e.target.value)}
                placeholder="Ex: terça e quinta, ou datas específicas"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white font-mono text-xs focus:outline-none focus:border-emerald-400 transition-colors"
              />
            </div>

          </div>

          {/* Live Message Preview Box */}
          <div className="mb-8">
            <div className="flex items-center justify-between pb-2 mb-2">
              <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                PREVIEW AO VIVO DA MENSAGEM FORMULADA:
              </span>
              <button
                onClick={handleCopyMessage}
                className="text-xs font-mono text-sky-400 hover:text-sky-300 flex items-center gap-1 cursor-pointer transition-colors"
              >
                {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                {copied ? 'Copiado!' : 'Copiar Texto'}
              </button>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-black/60 border border-white/[0.08] font-mono text-xs sm:text-sm text-slate-200 leading-relaxed shadow-inner">
              <span className="text-sky-400 select-none">"</span>
              {formattedMessage}
              <span className="text-sky-400 select-none">"</span>
            </div>
          </div>

          {/* Imposing Action Button: Direct to Founder WhatsApp */}
          <button
            onClick={handleSendWhatsApp}
            className="w-full py-4 px-6 rounded-2xl bg-white hover:bg-slate-200 text-[#070A0F] font-extrabold text-xs sm:text-sm tracking-wider uppercase flex items-center justify-center gap-3 shadow-[0_0_35px_rgba(255,255,255,0.2)] hover:shadow-[0_0_45px_rgba(255,255,255,0.35)] transition-all cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <MessageCircle size={20} className="text-sky-600" />
            ENVIAR PROPOSTA DIRETO PARA O WHATSAPP DO FUNDADOR (19 99465-6845)
            <Send size={16} />
          </button>

          <p className="text-center text-[10px] font-mono text-slate-500 mt-3">
            Acordo de Confidencialidade (NDA) mútuo disponível antes de qualquer compartilhamento de métricas financeiras ou código proprietário.
          </p>

        </div>

      </div>
    </section>
  );
};
