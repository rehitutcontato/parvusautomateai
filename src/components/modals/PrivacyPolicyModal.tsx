import React, { useState } from 'react';
import { 
  ShieldCheck, Lock, FileText, CheckCircle2, X, Scale, 
  Copy, Check, UserCheck, Server, AlertCircle, Database, 
  Cpu, Mail, MessageCircle, ExternalLink, Download
} from 'lucide-react';

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'visao_geral' | 'coleta' | 'seguranca' | 'direitos';
}

export function PrivacyPolicyModal({
  isOpen,
  onClose,
  initialTab = 'visao_geral'
}: PrivacyPolicyModalProps) {
  const [activeTab, setActiveTab] = useState<'visao_geral' | 'coleta' | 'seguranca' | 'direitos'>(initialTab);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  if (!isOpen) return null;

  const dpoEmail = "privacidade@parvusintelligence.com";

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(dpoEmail);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--overlay)] backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl max-h-[90vh] liquid-glass-elevated border border-[var(--line-1)] rounded-lg flex flex-col shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="p-6 border-b border-[var(--line-1)] bg-[var(--bg-2)] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-md bg-[var(--bg-2)] border border-[var(--line-1)] flex items-center justify-center text-[var(--ok)] shadow-sm">
              <ShieldCheck size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-[var(--fg-1)] font-display tracking-tight">
                  Política de Privacidade &amp; Proteção de Dados
                </h2>
                <span className="hidden sm:inline-block text-xs font-mono font-medium px-2 py-0.5 rounded-full bg-[var(--ok)]/10 text-[var(--ok)] border border-[var(--ok)]/20">
                  LGPD CONFORME (LEI 13.709/18)
                </span>
              </div>
              <p className="text-xs text-[var(--fg-2)] font-mono mt-0.5">
                Parvus Intelligence • Marco Civil da Internet (Lei 12.965/14) • Transparência e Soberania Total
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-[var(--fg-2)] hover:text-[var(--fg-1)] p-2 rounded-xl bg-[var(--bg-2)] hover:bg-[var(--bg-3)] transition-colors cursor-pointer"
            title="Fechar"
            aria-label="Fechar Política de Privacidade"
          >
            <X size={20} />
          </button>
        </div>

        {/* Sub-Tabs Selector */}
        <div className="flex flex-wrap border-b border-[var(--line-1)] bg-[var(--bg-2)] px-6 gap-2 shrink-0">
          <button
            onClick={() => setActiveTab('visao_geral')}
            className={`py-3 px-4 text-xs font-bold font-mono tracking-wider border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'visao_geral'
                ? 'border-[var(--ok)] text-[var(--ok)] bg-[var(--ok)]/5'
                : 'border-transparent text-[var(--fg-2)] hover:text-[var(--fg-1)]'
            }`}
          >
            <Scale size={14} /> 1. Visão Geral &amp; LGPD
          </button>
          <button
            onClick={() => setActiveTab('coleta')}
            className={`py-3 px-4 text-xs font-bold font-mono tracking-wider border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'coleta'
                ? 'border-[var(--ok)] text-[var(--ok)] bg-[var(--ok)]/5'
                : 'border-transparent text-[var(--fg-2)] hover:text-[var(--fg-1)]'
            }`}
          >
            <Database size={14} /> 2. Coleta &amp; Finalidades
          </button>
          <button
            onClick={() => setActiveTab('seguranca')}
            className={`py-3 px-4 text-xs font-bold font-mono tracking-wider border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'seguranca'
                ? 'border-[var(--ok)] text-[var(--ok)] bg-[var(--ok)]/5'
                : 'border-transparent text-[var(--fg-2)] hover:text-[var(--fg-1)]'
            }`}
          >
            <Server size={14} /> 3. Segurança &amp; Compartilhamento
          </button>
          <button
            onClick={() => setActiveTab('direitos')}
            className={`py-3 px-4 text-xs font-bold font-mono tracking-wider border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'direitos'
                ? 'border-[var(--ok)] text-[var(--ok)] bg-[var(--ok)]/5'
                : 'border-transparent text-[var(--fg-2)] hover:text-[var(--fg-1)]'
            }`}
          >
            <UserCheck size={14} /> 4. Direitos &amp; Canal DPO
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-6 text-xs sm:text-sm text-[var(--fg-2)] leading-relaxed font-sans max-h-[60vh]">
          
          {/* TAB 1: VISÃO GERAL */}
          {activeTab === 'visao_geral' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div className="p-4 rounded-md bg-[var(--ok)]/5 border border-[var(--ok)]/20 flex items-start gap-3">
                <ShieldCheck size={20} className="text-[var(--ok)] shrink-0 mt-0.5" />
                <div className="text-xs">
                  <strong className="text-[var(--fg-1)] block mb-1">Compromisso Fundamental com sua Privacidade:</strong>
                  A <span className="text-[var(--ok)] font-semibold">Parvus Intelligence</span> trata a privacidade como um pilar de engenharia. Esta Política estabelece com total transparência como coletamos, usamos, armazenamos e protegemos seus dados pessoais de acordo com a <strong>Lei Geral de Proteção de Dados (LGPD - Lei nº 13.709/2018)</strong> e o <strong>Marco Civil da Internet (Lei nº 12.965/2014)</strong>.
                </div>
              </div>

              <div>
                <h3 className="text-base font-bold text-[var(--fg-1)] tracking-tight font-display mb-2 flex items-center gap-2">
                  <Scale size={16} className="text-[var(--ok)]" /> 1.1 IDENTIFICAÇÃO DO CONTROLADOR
                </h3>
                <p className="mb-2">
                  A controladora responsável pelas decisões referentes ao tratamento de dados pessoais no âmbito da plataforma Parvus Intelligence é:
                </p>
                <div className="bg-[var(--bg-2)] p-4 rounded-md border border-[var(--line-1)] text-xs font-mono space-y-1">
                  <div><strong className="text-[var(--fg-1)]">Denominação:</strong> Parvus Intelligence (Operada por Pablo Pereira)</div>
                  <div><strong className="text-[var(--fg-1)]">Contato Institucional:</strong> contato@parvusintelligence.com</div>
                  <div><strong className="text-[var(--fg-1)]">Canal do Encarregado (DPO):</strong> privacidade@parvusintelligence.com</div>
                  <div><strong className="text-[var(--fg-1)]">Atendimento WhatsApp:</strong> +55 (19) 99465-6845</div>
                  <div><strong className="text-[var(--fg-1)]">Sede e Foro:</strong> Campinas / Sumaré — Estado de São Paulo, Brasil</div>
                </div>
              </div>

              <div>
                <h3 className="text-base font-bold text-[var(--fg-1)] tracking-tight font-display mb-2 flex items-center gap-2">
                  <Cpu size={16} className="text-[var(--ok)]" /> 1.2 SOBERANIA DO CÓDIGO E HARDWARE GERADO
                </h3>
                <p>
                  Reafirmamos nossa premissa central: <strong>todo firmware C++, esquemático elétrico, diagramas de simulação Wokwi e projetos compilados pertencem 100% ao usuário</strong>. A Parvus Intelligence <em>não reivindica royalties</em>, <em>não comercializa seus esquemáticos</em> e <em>não utiliza os seus prompts ou códigos proprietários para treinar modelos abertos</em> sem seu consentimento explícito.
                </p>
              </div>

              <div>
                <h3 className="text-base font-bold text-[var(--fg-1)] tracking-tight font-display mb-2 flex items-center gap-2">
                  <Lock size={16} className="text-[var(--ok)]" /> 1.3 PRINCÍPIOS DA LGPD APLICADOS
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <li className="p-3 bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md">
                    <strong className="text-[var(--fg-1)] block mb-0.5">Finalidade &amp; Adequação:</strong>
                    Coletamos apenas dados estritamente compatíveis com a execução da plataforma e síntese de circuitos.
                  </li>
                  <li className="p-3 bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md">
                    <strong className="text-[var(--fg-1)] block mb-0.5">Necessidade (Minimização):</strong>
                    Limitamos a coleta ao mínimo indispensável para login, cobrança e geração de código.
                  </li>
                  <li className="p-3 bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md">
                    <strong className="text-[var(--fg-1)] block mb-0.5">Segurança &amp; Prevenção:</strong>
                    Utilizamos criptografia ponta a ponta, Row Level Security (RLS) e hashing unidirecional.
                  </li>
                  <li className="p-3 bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md">
                    <strong className="text-[var(--fg-1)] block mb-0.5">Transparência &amp; Livre Acesso:</strong>
                    Acesso facilitado para você visualizar, exportar ou solicitar exclusão dos seus dados a qualquer momento.
                  </li>
                </ul>
              </div>
            </div>
          )}

          {/* TAB 2: COLETA & FINALIDADES */}
          {activeTab === 'coleta' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div>
                <h3 className="text-base font-bold text-[var(--fg-1)] tracking-tight font-display mb-2 flex items-center gap-2">
                  <Database size={16} className="text-[var(--ok)]" /> 2.1 CATEGORIAS DE DADOS COLETADOS
                </h3>
                <p className="mb-4">
                  Tratamos as seguintes categorias de dados estritamente necessárias para a prestação do serviço:
                </p>

                <div className="space-y-3">
                  <div className="p-4 bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md">
                    <div className="font-bold text-[var(--fg-1)] mb-1">A. Dados Cadastrais e de Identificação</div>
                    <p className="text-xs text-[var(--fg-2)] mb-2">
                      Nome completo, endereço de e-mail, número de telefone WhatsApp (para notificações de ativação e suporte de bancada), e empresa ou instituição de ensino (opcional).
                    </p>
                    <div className="text-[11px] font-mono text-[var(--fg-3)]">
                      Base Legal: Execução de contrato (Art. 7º, V da LGPD).
                    </div>
                  </div>

                  <div className="p-4 bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md">
                    <div className="font-bold text-[var(--fg-1)] mb-1">B. Dados de Acesso, Conexão e Auditoria</div>
                    <p className="text-xs text-[var(--fg-2)] mb-2">
                      Endereço IP de conexão, porta lógica, carimbos de data/hora (timestamps UTC), cabeçalho User-Agent do navegador, identificadores de sessão criptográfica e registros de auditoria legal no cofre de consentimentos.
                    </p>
                    <div className="text-[11px] font-mono text-[var(--fg-3)]">
                      Base Legal: Cumprimento de obrigação legal (Art. 7º, II da LGPD c/c Art. 15 da Lei nº 12.965/2014 - Marco Civil da Internet).
                    </div>
                  </div>

                  <div className="p-4 bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md">
                    <div className="font-bold text-[var(--fg-1)] mb-1">C. Dados de Engenharia, Briefing e Telemetria IoT</div>
                    <p className="text-xs text-[var(--fg-2)] mb-2">
                      Descrições de circuitos, pinout selecionado para ESP32/microcontroladores, parâmetros de sensores (DHT22, HX711, etc.), logs de depuração do terminal WebSerial e configurações de simulação Wokwi.
                    </p>
                    <div className="text-[11px] font-mono text-[var(--fg-3)]">
                      Base Legal: Execução dos serviços contratados (Art. 7º, V da LGPD).
                    </div>
                  </div>

                  <div className="p-4 bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md">
                    <div className="font-bold text-[var(--fg-1)] mb-1">D. Dados Financeiros e de Faturamento</div>
                    <p className="text-xs text-[var(--fg-2)] mb-2">
                      Identificador de transação (Payment ID), status de pagamento PIX e Mercado Pago. <strong>Não armazenamos números de cartão de crédito</strong> ou códigos CVV em nossos servidores. Todas as transações com cartão ocorrem em ambiente certificado PCI-DSS das adquirentes oficiais.
                    </p>
                    <div className="text-[11px] font-mono text-[var(--fg-3)]">
                      Base Legal: Execução de contrato e cumprimento de obrigações tributárias.
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-base font-bold text-[var(--fg-1)] tracking-tight font-display mb-2 flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-[var(--ok)]" /> 2.2 FINALIDADES ESPECÍFICAS DO TRATAMENTO
                </h3>
                <ul className="list-disc pl-5 space-y-1 text-xs">
                  <li>Autenticar o usuário e liberar cotas contratadas de geração e exportação de pacotes .ZIP;</li>
                  <li>Executar a orquestração de IA para compilar esquemáticos elétricos, código C++ e simulações;</li>
                  <li>Prestar suporte técnico proativo via WhatsApp ou e-mail durante a montagem em bancada;</li>
                  <li>Prevenir fraudes, mitigar ataques de negação de serviço (DDoS) e assegurar a integridade do sistema;</li>
                  <li>Preservar registros de conexão em conformidade estrita com o Art. 15 do Marco Civil da Internet por 6 meses.</li>
                </ul>
              </div>
            </div>
          )}

          {/* TAB 3: SEGURANÇA & COMPARTILHAMENTO */}
          {activeTab === 'seguranca' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div className="p-4 rounded-md bg-[var(--bg-2)] border border-[var(--line-1)] flex items-start gap-3">
                <Lock size={20} className="text-[var(--ok)] shrink-0 mt-0.5" />
                <div className="text-xs">
                  <strong className="text-[var(--fg-1)] block mb-1">Arquitetura de Segurança Defensiva:</strong>
                  Adotamos o princípio de <em>Security by Design &amp; Default</em>. Seus dados e projetos são isolados por políticas estritas de Row Level Security (RLS) no PostgreSQL, inviabilizando qualquer acesso não autorizado entre contas (mitigação contra BOLA/IDOR).
                </div>
              </div>

              <div>
                <h3 className="text-base font-bold text-[var(--fg-1)] tracking-tight font-display mb-2 flex items-center gap-2">
                  <Server size={16} className="text-[var(--ok)]" /> 3.1 OPERADORES E SUBPROCESSADORES DE DADOS
                </h3>
                <p className="mb-3">
                  Para viabilizar a infraestrutura industrial de alta disponibilidade, compartilhamos dados estritamente com os seguintes parceiros certificados:
                </p>

                <div className="space-y-2 text-xs">
                  <div className="p-3 bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md flex justify-between items-center">
                    <div>
                      <strong className="text-[var(--fg-1)]">Supabase Inc.</strong>
                      <div className="text-[11px] text-[var(--fg-3)]">Banco de dados relacional (PostgreSQL), autenticação e storage criptografado em repouso (AES-256).</div>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--bg-3)] border border-[var(--line-2)] text-[var(--fg-2)]">SOC2 / ISO 27001</span>
                  </div>

                  <div className="p-3 bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md flex justify-between items-center">
                    <div>
                      <strong className="text-[var(--fg-1)]">Provedores de Inteligência Artificial (Google Gemini API / NVIDIA NIM)</strong>
                      <div className="text-[11px] text-[var(--fg-3)]">Inferência sob contratos empresariais de confidencialidade onde os dados de entrada não são retidos nem usados para retreinamento de modelos gerais.</div>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--bg-3)] border border-[var(--line-2)] text-[var(--fg-2)]">Enterprise API</span>
                  </div>

                  <div className="p-3 bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md flex justify-between items-center">
                    <div>
                      <strong className="text-[var(--fg-1)]">Mercado Pago / Banco Central (PIX)</strong>
                      <div className="text-[11px] text-[var(--fg-3)]">Processamento de liquidação bancária, emissão de QR Codes PIX dinâmicos e confirmação de webhook segura.</div>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--bg-3)] border border-[var(--line-2)] text-[var(--fg-2)]">PCI-DSS</span>
                  </div>

                  <div className="p-3 bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md flex justify-between items-center">
                    <div>
                      <strong className="text-[var(--fg-1)]">hCaptcha (Intuition Machines Inc.)</strong>
                      <div className="text-[11px] text-[var(--fg-3)]">Verificação anti-automação contra credenciais forjadas e ataques de força bruta.</div>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--bg-3)] border border-[var(--line-2)] text-[var(--fg-2)]">Privacy-First</span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-base font-bold text-[var(--fg-1)] tracking-tight font-display mb-2 flex items-center gap-2">
                  <Lock size={16} className="text-[var(--ok)]" /> 3.2 TRANSFERÊNCIA INTERNACIONAL DE DADOS
                </h3>
                <p>
                  Os servidores de infraestrutura em nuvem podem estar sediados no Brasil e nos Estados Unidos da América. Todas as transferências internacionais atendem ao disposto no Art. 33 da LGPD, mediante cláusulas-padrão contratuais de confidencialidade e salvaguardas técnicas adequadas.
                </p>
              </div>
            </div>
          )}

          {/* TAB 4: DIREITOS & CANAL DPO */}
          {activeTab === 'direitos' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div>
                <h3 className="text-base font-bold text-[var(--fg-1)] tracking-tight font-display mb-2 flex items-center gap-2">
                  <UserCheck size={16} className="text-[var(--ok)]" /> 4.1 SEUS DIREITOS COMO TITULAR DE DADOS (ART. 18 LGPD)
                </h3>
                <p className="mb-3">
                  Você possui controle pleno sobre seus dados. A qualquer momento, mediante requisição direta e gratuita, você tem direito a:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md">
                    <strong className="text-[var(--fg-1)] block mb-1">1. Confirmação &amp; Acesso:</strong>
                    Confirmar a existência do tratamento e obter cópia clara dos seus dados cadastrais e projetos.
                  </div>
                  <div className="p-3 bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md">
                    <strong className="text-[var(--fg-1)] block mb-1">2. Correção de Incompletos:</strong>
                    Solicitar a retificação imediata de e-mails, telefones ou nomes desatualizados nas Configurações.
                  </div>
                  <div className="p-3 bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md">
                    <strong className="text-[var(--fg-1)] block mb-1">3. Portabilidade dos Dados:</strong>
                    Exportar seus projetos e perfis em formato interoperável aberto (JSON e ZIP).
                  </div>
                  <div className="p-3 bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md">
                    <strong className="text-[var(--fg-1)] block mb-1">4. Eliminação &amp; Esquecimento:</strong>
                    Solicitar a exclusão definitiva dos seus dados cadastrais, ressalvada a guarda obrigatória do Marco Civil.
                  </div>
                  <div className="p-3 bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md">
                    <strong className="text-[var(--fg-1)] block mb-1">5. Revogação de Consentimento:</strong>
                    Revogar a qualquer momento o consentimento para cookies opcionais ou comunicações diretas.
                  </div>
                  <div className="p-3 bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md">
                    <strong className="text-[var(--fg-1)] block mb-1">6. Informação de Compartilhamento:</strong>
                    Obter detalhes sobre com quais entidades públicas ou privadas compartilhamos seus dados.
                  </div>
                </div>
              </div>

              {/* DPO CARD */}
              <div className="bg-[var(--bg-2)] border border-[var(--ok)]/30 rounded-md p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-mono text-[var(--ok)] font-semibold uppercase tracking-wider block">
                      Encarregado de Proteção de Dados (DPO Oficial)
                    </span>
                    <strong className="text-sm text-[var(--fg-1)]">
                      Pablo Pereira (Fundador &amp; Gestor de Segurança)
                    </strong>
                  </div>

                  <button
                    onClick={handleCopyEmail}
                    className="flex items-center gap-1.5 text-xs text-[var(--ok)] hover:text-[var(--fg-1)] bg-[var(--ok)]/10 hover:bg-[var(--ok)]/20 border border-[var(--ok)]/30 px-3 py-1.5 rounded-lg transition-all self-start sm:self-center cursor-pointer"
                  >
                    {copiedEmail ? <Check size={14} /> : <Copy size={14} />}
                    {copiedEmail ? 'E-mail copiado!' : 'Copiar E-mail DPO'}
                  </button>
                </div>

                <div className="p-3 bg-[var(--bg-0)] rounded border border-[var(--line-1)] font-mono text-xs text-[var(--fg-1)] flex items-center justify-between">
                  <span>{dpoEmail}</span>
                  <a 
                    href={`mailto:${dpoEmail}?subject=LGPD%20-%20Solicita%C3%A7%C3%A3o%20de%20Titular`}
                    className="text-[var(--ok)] hover:underline inline-flex items-center gap-1"
                  >
                    Abrir e-mail <ExternalLink size={12} />
                  </a>
                </div>

                <p className="text-xs text-[var(--fg-3)]">
                  Prazo de Resposta: As requisições de titulares serão respondidas com presteza em até <strong>15 dias corridos</strong>, contados da data do requerimento formal, na forma do Art. 19, II da LGPD.
                </p>
              </div>
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="p-5 border-t border-[var(--line-1)] bg-[var(--bg-2)] flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
          <div className="text-[11px] text-[var(--fg-3)] font-mono text-center sm:text-left">
            Versão 2.4-LGPD • Em vigor e auditada em Novembro de 2026.
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <button
              onClick={onClose}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[var(--inverse-bg)] text-[var(--inverse-fg)] text-xs font-semibold tracking-wider hover:opacity-90 shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
            >
              Entendido e Fechar
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
