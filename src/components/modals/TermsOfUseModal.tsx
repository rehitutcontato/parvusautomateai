import React, { useState } from 'react';
import { 
  ShieldCheck, AlertTriangle, Lock, FileText, CheckCircle2, 
  X, Scale, Copy, Check, ChevronRight, Eye, ShieldAlert, Cpu
} from 'lucide-react';

interface TermsOfUseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAccept?: () => void;
  showAcceptButton?: boolean;
}

export function TermsOfUseModal({
  isOpen,
  onClose,
  onAccept,
  showAcceptButton = false
}: TermsOfUseModalProps) {
  const [copiedHash, setCopiedHash] = useState(false);
  const [activeTab, setActiveTab] = useState<'termos' | 'penalidades' | 'inpi'>('termos');

  if (!isOpen) return null;

  const inpiHash = "8511E9075837740110EF34D6B0C4F43C8C7F64777CB8EA82A3C3604E831FEA012065D42D548BBFA36306AABBD54AF612CEA4DF8E377142D2AC3AF1F81E64838C";

  const handleCopyHash = () => {
    navigator.clipboard.writeText(inpiHash);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-[#0c0e14] border border-[#00ff88]/30 rounded-3xl flex flex-col shadow-[0_0_60px_rgba(0,255,136,0.15)] overflow-hidden">
        
        {/* Header */}
        <div className="p-6 border-b border-white/10 bg-gradient-to-r from-[#0d121c] via-[#090d15] to-[#0d121c] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#00ff88]/10 border border-[#00ff88]/30 flex items-center justify-center text-[#00ff88] shadow-[0_0_20px_rgba(0,255,136,0.2)]">
              <Scale size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-black text-white font-display tracking-tight uppercase">
                  Termos de Uso & Proteção de Propriedade Intelectual
                </h2>
                <span className="hidden sm:inline-block text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#00ff88]/15 text-[#00ff88] border border-[#00ff88]/30">
                  INPI REGISTRADO
                </span>
              </div>
              <p className="text-xs text-gray-400 font-mono mt-0.5">
                Parvus InTelligence • Lei de Software nº 9.609/98 & Lei nº 9.279/96 • Blindagem Anti-Plágio
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white p-2 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
            title="Fechar"
          >
            <X size={20} />
          </button>
        </div>

        {/* Sub-Tabs Selector */}
        <div className="flex border-b border-white/10 bg-[#08090e] px-6 gap-2 shrink-0">
          <button
            onClick={() => setActiveTab('termos')}
            className={`py-3 px-4 text-xs font-bold font-mono uppercase tracking-wider border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'termos'
                ? 'border-[#00ff88] text-[#00ff88] bg-[#00ff88]/5'
                : 'border-transparent text-gray-400 hover:text-gray-200'
            }`}
          >
            <FileText size={14} /> 1. Termos & Anti-Engenharia Reversa
          </button>
          <button
            onClick={() => setActiveTab('penalidades')}
            className={`py-3 px-4 text-xs font-bold font-mono uppercase tracking-wider border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'penalidades'
                ? 'border-red-500 text-red-400 bg-red-500/5'
                : 'border-transparent text-gray-400 hover:text-gray-200'
            }`}
          >
            <ShieldAlert size={14} /> 2. Penalidades Civis & Criminais
          </button>
          <button
            onClick={() => setActiveTab('inpi')}
            className={`py-3 px-4 text-xs font-bold font-mono uppercase tracking-wider border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'inpi'
                ? 'border-[#00d4ff] text-[#00d4ff] bg-[#00d4ff]/5'
                : 'border-transparent text-gray-400 hover:text-gray-200'
            }`}
          >
            <Lock size={14} /> 3. Certidão INPI & Hash SHA-512
          </button>
        </div>

        {/* Content Body (Scrollable) */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-6 text-xs sm:text-sm text-gray-300 leading-relaxed font-sans max-h-[60vh]">
          
          {activeTab === 'termos' && (
            <div className="space-y-6">
              <div className="p-4 rounded-2xl bg-[#00ff88]/5 border border-[#00ff88]/20 flex items-start gap-3">
                <ShieldCheck size={20} className="text-[#00ff88] shrink-0 mt-0.5" />
                <div className="text-xs">
                  <strong className="text-white block mb-1">Aviso Formal de Titularidade e Proteção Integral:</strong>
                  A plataforma <span className="text-[#00ff88] font-bold">Parvus InTelligence</span>, seus motores de compilação, algoritmos de orquestração de Inteligência Artificial, barramento de telemetria, sintetizadores de firmware C++ e esquemáticos SVG constituem propriedade intelectual exclusiva de seu fundador, devidamente protegidos nos termos da <strong>Lei nº 9.609/1998 (Lei do Software)</strong>, <strong>Lei nº 9.279/1996 (Lei da Propriedade Industrial)</strong> e <strong>Convenção de Berna</strong> (com abrangência em mais de 180 países).
                </div>
              </div>

              <div>
                <h3 className="text-base font-bold text-white uppercase tracking-tight font-display mb-2 flex items-center gap-2">
                  <Lock size={16} className="text-[#00ff88]" /> 1. CLÁUSULA ANTI-VIBECODER & VEDAÇÃO DE ENGENHARIA REVERSA
                </h3>
                <p className="mb-2">
                  É terminantemente vedado a qualquer usuário, desenvolvedor, concorrente ou terceiro, sob qualquer pretexto:
                </p>
                <ul className="list-disc pl-5 space-y-2 text-gray-300 text-xs font-mono">
                  <li>Realizar engenharia reversa, descompilação, disassembly ou inspeção de código-fonte dos servidores e scripts da plataforma;</li>
                  <li>Realizar web scraping, interceptação de rede ou extração sistemática de prompts de sistema, diretrizes de IA ou heurísticas de síntese;</li>
                  <li>Utilizar saídas, arquiteturas, fluxos ou lógicas da Parvus InTelligence com o objetivo de construir, treinar ou subsidiar plataformas concorrentes diretas ou indiretas ("prática predatória de vibecoding/plágio");</li>
                  <li>Sublicenciar, revender o acesso ao núcleo da engine ou compartilhar credenciais de forma não autorizada;</li>
                  <li>Tentar burlar limites de geração, paywalls ou mecanismos de autenticação de tokens.</li>
                </ul>
              </div>

              <div>
                <h3 className="text-base font-bold text-white uppercase tracking-tight font-display mb-2 flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-[#00ff88]" /> 2. PROPRIEDADE DO CÓDIGO GERADO PELO CLIENTE
                </h3>
                <p>
                  Os projetos (sistemas web, Single Page Applications, microsserviços Node.js e firmware C++) gerados pela plataforma <strong>pertencem integralmente ao usuário contratante</strong>, mediante quitação do plano ou projeto avulso. O usuário detém liberdade irrestrita para comercializar, hospedar e customizar seus projetos gerados. No entanto, o <em>motor gerador</em>, a <em>arquitetura do compilador</em> e os <em>modelos de nó</em> permanecem de titularidade vitalícia da Parvus InTelligence.
                </p>
              </div>

              <div>
                <h3 className="text-base font-bold text-white uppercase tracking-tight font-display mb-2 flex items-center gap-2">
                  <Cpu size={16} className="text-[#00ff88]" /> 3. AUDITORIA ELETRÔNICA DE CONSENTIMENTO
                </h3>
                <p>
                  Ao cadastrar uma conta ou autenticar-se, o usuário anui expressamente que seu <strong>endereço IP</strong>, <strong>User-Agent</strong>, <strong>data/hora com carimbo de tempo</strong> e <strong>identificador de conta</strong> serão gravados de forma indelével na trilha de auditoria eletrônica da Parvus InTelligence, servindo como documento com presunção legal de veracidade em caso de litígio judicial (Art. 422 do Código Civil e Art. 10 da Medida Provisória nº 2.200-2/2001).
                </p>
              </div>
            </div>
          )}

          {activeTab === 'penalidades' && (
            <div className="space-y-6">
              <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-start gap-3">
                <AlertTriangle size={22} className="text-red-400 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <strong className="text-red-400 block mb-1">Penalidades Contratuais, Cíveis e Criminais com Execução Imediata:</strong>
                  Qualquer tentativa de plágio, clonagem de arquitetura, apropriação indevida de segredo de negócio ou engenharia reversa ensejará a imediata deflagração das medidas judiciais de urgência com busca e apreensão, bloqueio de bens e responsabilização criminal dos envolvidos.
                </div>
              </div>

              <div className="bg-[#10121a] p-5 rounded-2xl border border-white/10 space-y-3 font-mono text-xs">
                <div className="text-red-400 font-bold uppercase tracking-wider flex items-center gap-2">
                  <Scale size={16} /> Art. 12 da Lei nº 9.609/1998 (Violação de Direito Autoral de Software)
                </div>
                <p className="text-gray-300">
                  <em>"Violar direitos de autor de programa de computador: Pena — Detenção de seis meses a dois anos ou multa."</em><br />
                  <em>"§ 1º Se a violação consistir na reprodução, por qualquer meio, de programa de computador, no todo ou em parte, para fins de comércio: Pena — Reclusão de um a quatro anos e multa."</em>
                </p>
              </div>

              <div className="bg-[#10121a] p-5 rounded-2xl border border-white/10 space-y-3 font-mono text-xs">
                <div className="text-red-400 font-bold uppercase tracking-wider flex items-center gap-2">
                  <Scale size={16} /> Art. 195 da Lei nº 9.279/1996 (Crime de Concorrência Desleal)
                </div>
                <p className="text-gray-300">
                  <em>"Comete crime de concorrência desleal quem: XI — divulga, explora ou utiliza, sem autorização, conhecimentos, informações ou dados confidenciais, utilizáveis na indústria, comércio ou prestação de serviços [...] Pena — detenção de 3 meses a 1 ano, ou multa."</em>
                </p>
              </div>

              <div className="bg-[#10121a] p-5 rounded-2xl border border-red-500/30 space-y-2">
                <h4 className="font-bold text-white text-sm">Cláusula Penal Compensatória:</h4>
                <p className="text-gray-300 text-xs">
                  Fica estipulada multa compensatória imediata no valor de <strong>R$ 100.000,00 (cem mil reais)</strong> por ocorrência de violação dos direitos autorais ou cláusula anti-engenharia reversa, sem prejuízo da apuração de perdas e danos adicionais, lucros cessantes e honorários advocatícios sucumbenciais.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'inpi' && (
            <div className="space-y-6">
              <div className="p-4 rounded-2xl bg-[#00d4ff]/10 border border-[#00d4ff]/30 flex items-start gap-3">
                <Lock size={20} className="text-[#00d4ff] shrink-0 mt-0.5" />
                <div className="text-xs">
                  <strong className="text-[#00d4ff] block mb-1">Registro Criptográfico Oficial no INPI (Lei nº 9.609/1998):</strong>
                  O código-fonte integral da Parvus InTelligence foi compilado em pacote inviolável e submetido ao INPI com hash de dispersão unidirecional SHA-512, garantindo fé pública, presunção de anterioridade e validade internacional de 50 anos em mais de 180 países.
                </div>
              </div>

              <div className="bg-[#090b10] border border-white/10 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono text-gray-400 uppercase tracking-wider">
                    Chave Criptográfica SHA-512 de Autoria Oficial:
                  </span>
                  <button
                    onClick={handleCopyHash}
                    className="flex items-center gap-1.5 text-xs text-[#00ff88] hover:text-white bg-[#00ff88]/10 hover:bg-[#00ff88]/20 px-3 py-1 rounded-lg transition-all"
                  >
                    {copiedHash ? <Check size={13} /> : <Copy size={13} />}
                    {copiedHash ? 'Copiado!' : 'Copiar Hash'}
                  </button>
                </div>

                <div className="p-3 bg-black/60 rounded-xl border border-white/5 font-mono text-[11px] text-[#00ff88] break-all select-all">
                  {inpiHash}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-center text-xs font-mono">
                  <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                    <span className="text-gray-400 block text-[10px]">Validade</span>
                    <strong className="text-white">50 Anos</strong>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                    <span className="text-gray-400 block text-[10px]">Abrangência</span>
                    <strong className="text-white">181 Países (Berna)</strong>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                    <span className="text-gray-400 block text-[10px]">Algoritmo</span>
                    <strong className="text-white">SHA-512</strong>
                  </div>
                </div>
              </div>

              <div className="text-xs text-gray-400 leading-relaxed">
                Qualquer reprodução não autorizada do repositório pode ser comprovada pericialmente a qualquer tempo através do confronto deste hash em juízo.
              </div>
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="p-5 border-t border-white/10 bg-[#08090e] flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
          <div className="text-[11px] text-gray-500 font-mono text-center sm:text-left">
            Versão v1.0-INPI • Atualizado e auditado em Outubro de 2026.
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <button
              onClick={onClose}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-white/10 text-xs font-bold text-gray-300 hover:text-white hover:bg-white/5 transition-all uppercase tracking-wider"
            >
              Fechar
            </button>
            {showAcceptButton && onAccept && (
              <button
                onClick={() => {
                  onAccept();
                  onClose();
                }}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#00ff88] text-black text-xs font-black uppercase tracking-wider hover:brightness-110 shadow-[0_0_20px_rgba(0,255,136,0.3)] transition-all flex items-center justify-center gap-2"
              >
                <CheckCircle2 size={16} />
                Li e Concordo com os Termos
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
