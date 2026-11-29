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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--overlay)] backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl max-h-[90vh] liquid-glass-elevated border border-[var(--line-1)] rounded-lg flex flex-col shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="p-6 border-b border-[var(--line-1)] bg-[var(--bg-2)] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-md bg-[var(--bg-2)] border border-[var(--line-1)] flex items-center justify-center text-[var(--fg-1)] shadow-sm">
              <Scale size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-[var(--fg-1)] font-display tracking-tight">
                  Termos de Uso & Proteção de Propriedade Intelectual
                </h2>
                <span className="hidden sm:inline-block text-xs font-mono font-medium px-2 py-0.5 rounded-full bg-[var(--bg-3)] text-[var(--fg-2)] border border-[var(--line-2)]">
                  INPI REGISTRADO
                </span>
              </div>
              <p className="text-xs text-[var(--fg-2)] font-mono mt-0.5">
                Parvus InTelligence • Lei de Software nº 9.609/98 & Lei nº 9.279/96 • Blindagem Anti-Plágio
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-[var(--fg-2)] hover:text-[var(--fg-1)] p-2 rounded-xl bg-[var(--bg-2)] hover:bg-[var(--bg-3)] transition-colors"
            title="Fechar"
          >
            <X size={20} />
          </button>
        </div>

        {/* Sub-Tabs Selector */}
        <div className="flex border-b border-[var(--line-1)] bg-[var(--bg-2)] px-6 gap-2 shrink-0">
          <button
            onClick={() => setActiveTab('termos')}
            className={`py-3 px-4 text-xs font-bold font-mono  tracking-wider border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'termos'
                ? 'border-[var(--ok)] text-[var(--ok)] bg-[var(--ok)]/5'
                : 'border-transparent text-[var(--fg-2)] hover:text-[var(--fg-1)]'
            }`}
          >
            <FileText size={14} /> 1. Termos & Anti-Engenharia Reversa
          </button>
          <button
            onClick={() => setActiveTab('penalidades')}
            className={`py-3 px-4 text-xs font-bold font-mono  tracking-wider border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'penalidades'
                ? 'border-red-500 text-[var(--err)] bg-red-500/5'
                : 'border-transparent text-[var(--fg-2)] hover:text-[var(--fg-1)]'
            }`}
          >
            <ShieldAlert size={14} /> 2. Penalidades Civis & Criminais
          </button>
          <button
            onClick={() => setActiveTab('inpi')}
            className={`py-3 px-4 text-xs font-bold font-mono  tracking-wider border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'inpi'
                ? 'border-[var(--fg-1)] text-[var(--fg-1)] bg-[var(--fg-1)]/5'
                : 'border-transparent text-[var(--fg-2)] hover:text-[var(--fg-1)]'
            }`}
          >
            <Lock size={14} /> 3. Certidão INPI & Hash SHA-512
          </button>
        </div>

        {/* Content Body (Scrollable) */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-6 text-xs sm:text-sm text-[var(--fg-2)] leading-relaxed font-sans max-h-[60vh]">
          
          {activeTab === 'termos' && (
            <div className="space-y-6">
              <div className="p-4 rounded-md bg-[var(--ok)]/5 border border-[var(--ok)]/20 flex items-start gap-3">
                <ShieldCheck size={20} className="text-[var(--ok)] shrink-0 mt-0.5" />
                <div className="text-xs">
                  <strong className="text-[var(--fg-1)] block mb-1">Aviso Formal de Titularidade e Proteção Integral:</strong>
                  A plataforma <span className="text-[var(--ok)] font-bold">Parvus InTelligence</span>, seus motores de compilação, algoritmos de orquestração de Inteligência Artificial, barramento de telemetria, sintetizadores de firmware C++ e esquemáticos SVG constituem propriedade intelectual exclusiva de seu fundador, devidamente protegidos nos termos da <strong>Lei nº 9.609/1998 (Lei do Software)</strong>, <strong>Lei nº 9.279/1996 (Lei da Propriedade Industrial)</strong> e <strong>Convenção de Berna</strong> (com abrangência em mais de 180 países).
                </div>
              </div>

              <div>
                <h3 className="text-base font-bold text-[var(--fg-1)]  tracking-tight font-display mb-2 flex items-center gap-2">
                  <Lock size={16} className="text-[var(--ok)]" /> 1. CLÁUSULA ANTI-VIBECODER & VEDAÇÃO DE ENGENHARIA REVERSA
                </h3>
                <p className="mb-2">
                  É terminantemente vedado a qualquer usuário, desenvolvedor, concorrente ou terceiro, sob qualquer pretexto:
                </p>
                <ul className="list-disc pl-5 space-y-2 text-[var(--fg-2)] text-xs font-mono">
                  <li>Realizar engenharia reversa, descompilação, disassembly ou inspeção de código-fonte dos servidores e scripts da plataforma;</li>
                  <li>Realizar web scraping, interceptação de rede ou extração sistemática de prompts de sistema, diretrizes de IA ou heurísticas de síntese;</li>
                  <li>Utilizar saídas, arquiteturas, fluxos ou lógicas da Parvus InTelligence com o objetivo de construir, treinar ou subsidiar plataformas concorrentes diretas ou indiretas ("prática predatória de vibecoding/plágio");</li>
                  <li>Sublicenciar, revender o acesso ao núcleo da engine ou compartilhar credenciais de forma não autorizada;</li>
                  <li>Tentar burlar limites de geração, paywalls ou mecanismos de autenticação de tokens.</li>
                </ul>
              </div>

              <div>
                <h3 className="text-base font-bold text-[var(--fg-1)]  tracking-tight font-display mb-2 flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-[var(--ok)]" /> 2. PROPRIEDADE DO CÓDIGO GERADO PELO CLIENTE
                </h3>
                <p>
                  Os projetos (sistemas web, Single Page Applications, microsserviços Node.js e firmware C++) gerados pela plataforma <strong>pertencem integralmente ao usuário contratante</strong>, mediante quitação do plano ou projeto avulso. O usuário detém liberdade irrestrita para comercializar, hospedar e customizar seus projetos gerados. No entanto, o <em>motor gerador</em>, a <em>arquitetura do compilador</em> e os <em>modelos de nó</em> permanecem de titularidade vitalícia da Parvus InTelligence.
                </p>
              </div>

              <div>
                <h3 className="text-base font-bold text-[var(--fg-1)]  tracking-tight font-display mb-2 flex items-center gap-2">
                  <Cpu size={16} className="text-[var(--ok)]" /> 3. AUDITORIA ELETRÔNICA DE CONSENTIMENTO
                </h3>
                <p>
                  Ao cadastrar uma conta ou autenticar-se, o usuário anui expressamente que seu <strong>endereço IP</strong>, <strong>User-Agent</strong>, <strong>data/hora com carimbo de tempo</strong> e <strong>identificador de conta</strong> serão gravados de forma indelével na trilha de auditoria eletrônica da Parvus InTelligence, servindo como documento com presunção legal de veracidade em caso de litígio judicial (Art. 422 do Código Civil e Art. 10 da Medida Provisória nº 2.200-2/2001).
                </p>
              </div>
            </div>
          )}

          {activeTab === 'penalidades' && (
            <div className="space-y-6">
              <div className="p-4 rounded-md bg-[var(--err-bg)] border border-[var(--err-line)] flex items-start gap-3">
                <AlertTriangle size={22} className="text-[var(--err)] shrink-0 mt-0.5" />
                <div className="text-xs">
                  <strong className="text-[var(--err)] block mb-1">Penalidades Contratuais, Cíveis e Criminais com Execução Imediata:</strong>
                  Qualquer tentativa de plágio, clonagem de arquitetura, apropriação indevida de segredo de negócio ou engenharia reversa ensejará a imediata deflagração das medidas judiciais de urgência com busca e apreensão, bloqueio de bens e responsabilização criminal dos envolvidos.
                </div>
              </div>

              <div className="bg-[var(--bg-2)] p-5 rounded-md border border-[var(--line-1)] space-y-3 font-mono text-xs">
                <div className="text-[var(--err)] font-bold  tracking-wider flex items-center gap-2">
                  <Scale size={16} /> Art. 12 da Lei nº 9.609/1998 (Violação de Direito Autoral de Software)
                </div>
                <p className="text-[var(--fg-2)]">
                  <em>"Violar direitos de autor de programa de computador: Pena — Detenção de seis meses a dois anos ou multa."</em><br />
                  <em>"§ 1º Se a violação consistir na reprodução, por qualquer meio, de programa de computador, no todo ou em parte, para fins de comércio: Pena — Reclusão de um a quatro anos e multa."</em>
                </p>
              </div>

              <div className="bg-[var(--bg-2)] p-5 rounded-md border border-[var(--line-1)] space-y-3 font-mono text-xs">
                <div className="text-[var(--err)] font-bold  tracking-wider flex items-center gap-2">
                  <Scale size={16} /> Art. 195 da Lei nº 9.279/1996 (Crime de Concorrência Desleal)
                </div>
                <p className="text-[var(--fg-2)]">
                  <em>"Comete crime de concorrência desleal quem: XI — divulga, explora ou utiliza, sem autorização, conhecimentos, informações ou dados confidenciais, utilizáveis na indústria, comércio ou prestação de serviços [...] Pena — detenção de 3 meses a 1 ano, ou multa."</em>
                </p>
              </div>

              <div className="bg-[var(--bg-2)] p-5 rounded-md border border-[var(--err-line)] space-y-2">
                <h4 className="font-bold text-[var(--fg-1)] text-sm">Cláusula Penal Compensatória:</h4>
                <p className="text-[var(--fg-2)] text-xs">
                  Fica estipulada multa compensatória imediata no valor de <strong>R$ 100.000,00 (cem mil reais)</strong> por ocorrência de violação dos direitos autorais ou cláusula anti-engenharia reversa, sem prejuízo da apuração de perdas e danos adicionais, lucros cessantes e honorários advocatícios sucumbenciais.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'inpi' && (
            <div className="space-y-6">
              <div className="p-4 rounded-md bg-[var(--fg-1)]/10 border border-[var(--fg-1)]/30 flex items-start gap-3">
                <Lock size={20} className="text-[var(--fg-1)] shrink-0 mt-0.5" />
                <div className="text-xs">
                  <strong className="text-[var(--fg-1)] block mb-1">Registro Criptográfico Oficial no INPI (Lei nº 9.609/1998):</strong>
                  O código-fonte integral da Parvus InTelligence foi compilado em pacote inviolável e submetido ao INPI com hash de dispersão unidirecional SHA-512, garantindo fé pública, presunção de anterioridade e validade internacional de 50 anos em mais de 180 países.
                </div>
              </div>

              <div className="bg-[var(--code-bg)] border border-[var(--line-1)] rounded-md p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono text-[var(--fg-2)]  tracking-wider">
                    Chave Criptográfica SHA-512 de Autoria Oficial:
                  </span>
                  <button
                    onClick={handleCopyHash}
                    className="flex items-center gap-1.5 text-xs text-[var(--ok)] hover:text-[var(--fg-1)] bg-[var(--ok-bg)] hover:bg-[var(--ok-line)] border border-[var(--ok-line)] px-3 py-1 rounded-lg transition-all"
                  >
                    {copiedHash ? <Check size={13} /> : <Copy size={13} />}
                    {copiedHash ? 'Copiado!' : 'Copiar Hash'}
                  </button>
                </div>

                <div className="p-3 bg-[var(--overlay)] rounded-xl border border-[var(--line-1)] font-mono text-[11px] text-[var(--ok)] break-all select-all">
                  {inpiHash}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-center text-xs font-mono">
                  <div className="p-3 rounded-xl bg-[var(--bg-2)] border border-[var(--line-1)]">
                    <span className="text-[var(--fg-2)] block text-xs">Validade</span>
                    <strong className="text-[var(--fg-1)]">50 Anos</strong>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--bg-2)] border border-[var(--line-1)]">
                    <span className="text-[var(--fg-2)] block text-xs">Abrangência</span>
                    <strong className="text-[var(--fg-1)]">181 Países (Berna)</strong>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--bg-2)] border border-[var(--line-1)]">
                    <span className="text-[var(--fg-2)] block text-xs">Algoritmo</span>
                    <strong className="text-[var(--fg-1)]">SHA-512</strong>
                  </div>
                </div>
              </div>

              <div className="text-xs text-[var(--fg-2)] leading-relaxed">
                Qualquer reprodução não autorizada do repositório pode ser comprovada pericialmente a qualquer tempo através do confronto deste hash em juízo.
              </div>
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="p-5 border-t border-[var(--line-1)] bg-[var(--bg-2)] flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
          <div className="text-[11px] text-[var(--fg-3)] font-mono text-center sm:text-left">
            Versão v1.0-INPI • Atualizado e auditado em Outubro de 2026.
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <button
              onClick={onClose}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-[var(--line-1)] text-xs font-bold text-[var(--fg-2)] hover:text-[var(--fg-1)] hover:bg-[var(--bg-2)] transition-all  tracking-wider"
            >
              Fechar
            </button>
            {showAcceptButton && onAccept && (
              <button
                onClick={() => {
                  onAccept();
                  onClose();
                }}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[var(--inverse-bg)] text-[var(--inverse-fg)] text-xs font-semibold tracking-wider hover:opacity-90 shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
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
