import React, { useState, useMemo } from 'react';
import { Send, Building, DollarSign, MapPin, Clock, Calendar, MessageCircle, Copy, Check, Handshake } from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

export const InvestorProposalTerminal: React.FC = () => {
  const [empresa, setEmpresa] = useState('');
  const [orcamento, setOrcamento] = useState('');
  const [regiao, setRegiao] = useState('');
  const [horario, setHorario] = useState('');
  const [dias, setDias] = useState('');
  const [copied, setCopied] = useState(false);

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
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <section className="py-24 bg-[var(--bg-0)] text-[var(--fg-1)] border-t border-[var(--line-1)]">
      <div className="max-w-[880px] mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <Badge variant="neutral" size="sm" className="mb-4">
            <Handshake size={13} className="mr-1" />
            Parcerias estratégicas
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--fg-1)] mb-4">
            Canal direto de parcerias e investimento
          </h2>
          <p className="text-base text-[var(--fg-2)] leading-relaxed font-sans">
            A Parvus Intelligence está aberta para rodadas estratégicas de investimento, pilotos industriais e parcerias corporativas.
          </p>
        </div>

        {/* Builder Box */}
        <div className="border border-[var(--line-1)] rounded-lg bg-[var(--bg-1)] p-6 sm:p-8">
          <div className="flex items-center justify-between pb-4 border-b border-[var(--line-1)] mb-6">
            <span className="text-xs font-mono font-medium text-[var(--fg-2)]">
              Gerador de proposta técnica executiva
            </span>
            <Badge variant="ok" size="sm">Direto ao fundador</Badge>
          </div>

          {/* Inputs Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 text-xs">
            <div>
              <label className="text-xs text-[var(--fg-3)] block mb-1.5 flex items-center gap-1.5">
                <Building size={13} />
                Empresa ou fundo
              </label>
              <input
                type="text"
                value={empresa}
                onChange={(e) => setEmpresa(e.target.value)}
                placeholder="Ex: Venture Capital / Indústria Metalúrgica"
                className="w-full px-3 py-2 rounded-md bg-[var(--bg-0)] border border-[var(--line-1)] focus:border-[var(--line-3)] text-[var(--fg-1)] outline-none font-sans"
              />
            </div>

            <div>
              <label className="text-xs text-[var(--fg-3)] block mb-1.5 flex items-center gap-1.5">
                <DollarSign size={13} />
                Orçamento ou porte
              </label>
              <input
                type="text"
                value={orcamento}
                onChange={(e) => setOrcamento(e.target.value)}
                placeholder="Ex: R$ 50.000 a R$ 250.000 / equity"
                className="w-full px-3 py-2 rounded-md bg-[var(--bg-0)] border border-[var(--line-1)] focus:border-[var(--line-3)] text-[var(--fg-1)] outline-none font-sans"
              />
            </div>

            <div>
              <label className="text-xs text-[var(--fg-3)] block mb-1.5 flex items-center gap-1.5">
                <MapPin size={13} />
                Região / Cidade
              </label>
              <input
                type="text"
                value={regiao}
                onChange={(e) => setRegiao(e.target.value)}
                placeholder="Ex: São Paulo - SP / Joinville - SC"
                className="w-full px-3 py-2 rounded-md bg-[var(--bg-0)] border border-[var(--line-1)] focus:border-[var(--line-3)] text-[var(--fg-1)] outline-none font-sans"
              />
            </div>

            <div>
              <label className="text-xs text-[var(--fg-3)] block mb-1.5 flex items-center gap-1.5">
                <Clock size={13} />
                Melhor horário e dias
              </label>
              <input
                type="text"
                value={horario}
                onChange={(e) => setHorario(e.target.value)}
                placeholder="Ex: 14h às 17h, Terças ou Quintas"
                className="w-full px-3 py-2 rounded-md bg-[var(--bg-0)] border border-[var(--line-1)] focus:border-[var(--line-3)] text-[var(--fg-1)] outline-none font-sans"
              />
            </div>
          </div>

          {/* Formatted Message Preview */}
          <div className="mb-6">
            <div className="flex items-center justify-between pb-2 mb-2 text-xs text-[var(--fg-3)] font-mono">
              <span>Mensagem estruturada:</span>
              <button
                onClick={handleCopyMessage}
                className="hover:text-[var(--fg-1)] flex items-center gap-1 cursor-pointer"
              >
                {copied ? <Check size={12} className="text-[var(--ok)]" /> : <Copy size={12} />}
                <span>{copied ? 'Copiado!' : 'Copiar'}</span>
              </button>
            </div>
            <div className="p-3.5 rounded-md bg-[var(--bg-0)] border border-[var(--line-1)] text-xs text-[var(--fg-2)] leading-relaxed font-sans">
              {formattedMessage}
            </div>
          </div>

          {/* Action */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-[var(--line-1)]">
            <span className="text-xs text-[var(--fg-3)]">
              Contato direto no WhatsApp com Pablo Pereira (Fundador).
            </span>
            <Button
              variant="primary"
              size="md"
              onClick={handleSendWhatsApp}
              icon={<MessageCircle size={14} />}
            >
              Enviar proposta no WhatsApp
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};
