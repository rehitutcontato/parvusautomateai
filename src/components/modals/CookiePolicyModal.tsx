import React, { useState, useEffect } from 'react';
import { 
  Cookie, ShieldCheck, Lock, CheckCircle2, X, Sliders, 
  Database, AlertCircle, Sparkles, Check, RefreshCw, BarChart3, Settings
} from 'lucide-react';
import { 
  getCookieConsent, 
  saveCookieConsent, 
  acceptAllCookies, 
  acceptOnlyEssentialCookies, 
  CookieConsentPreferences 
} from '../../lib/cookieConsent';
import { Switch } from '../ui/Switch';
import { feedback } from '../../lib/feedback';

interface CookiePolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'visao_geral' | 'tabela' | 'gerenciador';
  onSaved?: () => void;
}

export function CookiePolicyModal({
  isOpen,
  onClose,
  initialTab = 'visao_geral',
  onSaved
}: CookiePolicyModalProps) {
  const [activeTab, setActiveTab] = useState<'visao_geral' | 'tabela' | 'gerenciador'>(initialTab);
  
  // Consent toggles state
  const [functional, setFunctional] = useState(true);
  const [analytics, setAnalytics] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      const consent = getCookieConsent();
      if (consent) {
        setFunctional(consent.functional);
        setAnalytics(consent.analytics);
      }
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const handleSavePreferences = () => {
    saveCookieConsent({
      essential: true,
      functional,
      analytics
    });
    feedback('success');
    setJustSaved(true);
    setTimeout(() => {
      setJustSaved(false);
      if (onSaved) onSaved();
      onClose();
    }, 900);
  };

  const handleAcceptAll = () => {
    acceptAllCookies();
    setFunctional(true);
    setAnalytics(true);
    feedback('success');
    setJustSaved(true);
    setTimeout(() => {
      setJustSaved(false);
      if (onSaved) onSaved();
      onClose();
    }, 900);
  };

  const handleRejectNonEssential = () => {
    acceptOnlyEssentialCookies();
    setFunctional(false);
    setAnalytics(false);
    feedback('tap');
    setJustSaved(true);
    setTimeout(() => {
      setJustSaved(false);
      if (onSaved) onSaved();
      onClose();
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--overlay)] backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl max-h-[90vh] liquid-glass-elevated border border-[var(--line-1)] rounded-lg flex flex-col shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="p-6 border-b border-[var(--line-1)] bg-[var(--bg-2)] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-md bg-[var(--bg-2)] border border-[var(--line-1)] flex items-center justify-center text-[var(--ok)] shadow-sm">
              <Cookie size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-[var(--fg-1)] font-display tracking-tight">
                  Política de Cookies &amp; Armazenamento Local
                </h2>
                <span className="hidden sm:inline-block text-xs font-mono font-medium px-2 py-0.5 rounded-full bg-[var(--ok)]/10 text-[var(--ok)] border border-[var(--ok)]/20">
                  TRANSPARÊNCIA TOTAL
                </span>
              </div>
              <p className="text-xs text-[var(--fg-2)] font-mono mt-0.5">
                Parvus Intelligence • Cookies HTTP, LocalStorage e SessionStorage Explicados
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-[var(--fg-2)] hover:text-[var(--fg-1)] p-2 rounded-xl bg-[var(--bg-2)] hover:bg-[var(--bg-3)] transition-colors cursor-pointer"
            title="Fechar"
            aria-label="Fechar Política de Cookies"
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
            <Cookie size={14} /> 1. O que são Cookies?
          </button>
          <button
            onClick={() => setActiveTab('tabela')}
            className={`py-3 px-4 text-xs font-bold font-mono tracking-wider border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'tabela'
                ? 'border-[var(--ok)] text-[var(--ok)] bg-[var(--ok)]/5'
                : 'border-transparent text-[var(--fg-2)] hover:text-[var(--fg-1)]'
            }`}
          >
            <Database size={14} /> 2. Tabela Detalhada
          </button>
          <button
            onClick={() => setActiveTab('gerenciador')}
            className={`py-3 px-4 text-xs font-bold font-mono tracking-wider border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'gerenciador'
                ? 'border-[var(--ok)] text-[var(--ok)] bg-[var(--ok)]/5'
                : 'border-transparent text-[var(--fg-2)] hover:text-[var(--fg-1)]'
            }`}
          >
            <Sliders size={14} /> 3. Gerenciar Consentimento
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-6 text-xs sm:text-sm text-[var(--fg-2)] leading-relaxed font-sans max-h-[60vh]">
          
          {/* TAB 1: O QUE SÃO COOKIES */}
          {activeTab === 'visao_geral' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div className="p-4 rounded-md bg-[var(--ok)]/5 border border-[var(--ok)]/20 flex items-start gap-3">
                <ShieldCheck size={20} className="text-[var(--ok)] shrink-0 mt-0.5" />
                <div className="text-xs">
                  <strong className="text-[var(--fg-1)] block mb-1">Tecnologias de Armazenamento no Navegador:</strong>
                  A <span className="text-[var(--ok)] font-semibold">Parvus Intelligence</span> utiliza cookies HTTP, <code>localStorage</code> e <code>sessionStorage</code> para que a bancada virtual funcione com velocidade, segurança e retenção confiável das suas configurações de engenharia.
                </div>
              </div>

              <div>
                <h3 className="text-base font-bold text-[var(--fg-1)] tracking-tight font-display mb-2 flex items-center gap-2">
                  <Cookie size={16} className="text-[var(--ok)]" /> 1.1 DEFINIÇÃO DAS TECNOLOGIAS UTILIZADAS
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-4 bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md space-y-2">
                    <strong className="text-[var(--fg-1)] block text-sm">Cookies HTTP:</strong>
                    <p className="text-[var(--fg-3)]">
                      Pequenos arquivos de texto enviados pelo servidor ou bibliotecas de segurança ao navegador. São enviados automaticamente em requisições para autenticar sessões seguras.
                    </p>
                  </div>
                  <div className="p-4 bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md space-y-2">
                    <strong className="text-[var(--fg-1)] block text-sm">LocalStorage:</strong>
                    <p className="text-[var(--fg-3)]">
                      Armazenamento local persistente no seu dispositivo. Guarda suas preferências visuais (tema Dark OLED / Paper), retorno tátil e modelos offline sem expirar no fechamento da aba.
                    </p>
                  </div>
                  <div className="p-4 bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md space-y-2">
                    <strong className="text-[var(--fg-1)] block text-sm">SessionStorage:</strong>
                    <p className="text-[var(--fg-3)]">
                      Memória temporária descartada assim que a aba do navegador é fechada. Usada para dados ultrassensíveis efêmeros, como chaves de API próprias (BYOK).
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-base font-bold text-[var(--fg-1)] tracking-tight font-display mb-2 flex items-center gap-2">
                  <Sliders size={16} className="text-[var(--ok)]" /> 1.2 CATEGORIAS DE COOKIES NO SISTEMA
                </h3>
                <ul className="space-y-3 text-xs">
                  <li className="p-3 bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md">
                    <div className="flex items-center justify-between mb-1">
                      <strong className="text-[var(--fg-1)]">1. Cookies Estritamente Necessários (Essenciais):</strong>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--ok)]/10 text-[var(--ok)] border border-[var(--ok)]/20">OBRIGATÓRIO</span>
                    </div>
                    <p className="text-[var(--fg-3)]">
                      Indispensáveis para autenticação com o Supabase, proteção anti-bot via hCaptcha, integridade de rotas protegidas e salvaguarda do cofre de consentimentos. Sem eles, o sistema não opera.
                    </p>
                  </li>
                  <li className="p-3 bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md">
                    <div className="flex items-center justify-between mb-1">
                      <strong className="text-[var(--fg-1)]">2. Funcionais &amp; Preferências do Usuário:</strong>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--bg-3)] text-[var(--fg-2)] border border-[var(--line-2)]">OPCIONAL (RECOMENDADO)</span>
                    </div>
                    <p className="text-[var(--fg-3)]">
                      Preservam sua escolha de tema (Dark OLED vs. Mineral Light), intensidade de feedback sonoro/háptico e rascunhos de esquemáticos salvos localmente para que seu fluxo de trabalho não seja interrompido.
                    </p>
                  </li>
                  <li className="p-3 bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md">
                    <div className="flex items-center justify-between mb-1">
                      <strong className="text-[var(--fg-1)]">3. Analíticos &amp; Performance de Conversão:</strong>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--bg-3)] text-[var(--fg-2)] border border-[var(--line-2)]">OPCIONAL COM CONSENTIMENTO</span>
                    </div>
                    <p className="text-[var(--fg-3)]">
                      Coleta anônima de estatísticas de conversão e eficácia de campanhas via Meta Pixel. Você pode ativar ou desativar esta categoria a qualquer momento na aba Gerenciador.
                    </p>
                  </li>
                </ul>
              </div>
            </div>
          )}

          {/* TAB 2: TABELA DETALHADA */}
          {activeTab === 'tabela' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div>
                <h3 className="text-base font-bold text-[var(--fg-1)] tracking-tight font-display mb-2 flex items-center gap-2">
                  <Database size={16} className="text-[var(--ok)]" /> 2.1 MAPEAMENTO EXAUSTIVO DE COOKIES &amp; STORAGE
                </h3>
                <p className="mb-4">
                  Abaixo listamos todas as chaves e cookies que a plataforma pode ler ou gravar em seu navegador:
                </p>

                <div className="overflow-x-auto border border-[var(--line-1)] rounded-md">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[var(--bg-3)] border-b border-[var(--line-1)] text-[var(--fg-1)] font-mono">
                        <th className="p-3">Identificador / Chave</th>
                        <th className="p-3">Categoria</th>
                        <th className="p-3">Finalidade Técnica</th>
                        <th className="p-3">Duração</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--line-1)] font-sans">
                      <tr className="hover:bg-[var(--bg-2)]/60">
                        <td className="p-3 font-mono font-medium text-[var(--ok)]">sb-*-auth-token</td>
                        <td className="p-3"><span className="px-1.5 py-0.5 rounded bg-[var(--ok)]/10 text-[var(--ok)] text-[10px] font-mono">Essencial</span></td>
                        <td className="p-3 text-[var(--fg-2)]">Sessão autenticada e token JWT seguro com Supabase.</td>
                        <td className="p-3 font-mono text-[11px] text-[var(--fg-3)]">Até 30 dias</td>
                      </tr>
                      <tr className="hover:bg-[var(--bg-2)]/60">
                        <td className="p-3 font-mono font-medium text-[var(--ok)]">parvus_cookie_consent</td>
                        <td className="p-3"><span className="px-1.5 py-0.5 rounded bg-[var(--ok)]/10 text-[var(--ok)] text-[10px] font-mono">Essencial</span></td>
                        <td className="p-3 text-[var(--fg-2)]">Registro das escolhas de consentimento e LGPD do usuário.</td>
                        <td className="p-3 font-mono text-[11px] text-[var(--fg-3)]">1 ano</td>
                      </tr>
                      <tr className="hover:bg-[var(--bg-2)]/60">
                        <td className="p-3 font-mono font-medium text-[var(--ok)]">parvus_local_auth_user</td>
                        <td className="p-3"><span className="px-1.5 py-0.5 rounded bg-[var(--ok)]/10 text-[var(--ok)] text-[10px] font-mono">Essencial</span></td>
                        <td className="p-3 text-[var(--fg-2)]">Perfil de sessão offline de contingência em caso de oscilação de rede.</td>
                        <td className="p-3 font-mono text-[11px] text-[var(--fg-3)]">Persistente</td>
                      </tr>
                      <tr className="hover:bg-[var(--bg-2)]/60">
                        <td className="p-3 font-mono font-medium text-[var(--ok)]">hCaptcha</td>
                        <td className="p-3"><span className="px-1.5 py-0.5 rounded bg-[var(--ok)]/10 text-[var(--ok)] text-[10px] font-mono">Essencial</span></td>
                        <td className="p-3 text-[var(--fg-2)]">Validação de humanidade e proteção contra bots maliciosos no login.</td>
                        <td className="p-3 font-mono text-[11px] text-[var(--fg-3)]">Sessão</td>
                      </tr>
                      <tr className="hover:bg-[var(--bg-2)]/60">
                        <td className="p-3 font-mono font-medium text-[var(--fg-1)]">parvus_theme_mode</td>
                        <td className="p-3"><span className="px-1.5 py-0.5 rounded bg-[var(--bg-3)] text-[var(--fg-2)] text-[10px] font-mono">Funcional</span></td>
                        <td className="p-3 text-[var(--fg-2)]">Armazena o tema selecionado (Dark OLED ou Paper Light).</td>
                        <td className="p-3 font-mono text-[11px] text-[var(--fg-3)]">1 ano</td>
                      </tr>
                      <tr className="hover:bg-[var(--bg-2)]/60">
                        <td className="p-3 font-mono font-medium text-[var(--fg-1)]">parvus_seed_hue</td>
                        <td className="p-3"><span className="px-1.5 py-0.5 rounded bg-[var(--bg-3)] text-[var(--fg-2)] text-[10px] font-mono">Funcional</span></td>
                        <td className="p-3 text-[var(--fg-2)]">Matiz cromática personalizada do design system Parvus.</td>
                        <td className="p-3 font-mono text-[11px] text-[var(--fg-3)]">1 ano</td>
                      </tr>
                      <tr className="hover:bg-[var(--bg-2)]/60">
                        <td className="p-3 font-mono font-medium text-[var(--fg-1)]">pv_snd_pref / pv_hpt_pref</td>
                        <td className="p-3"><span className="px-1.5 py-0.5 rounded bg-[var(--bg-3)] text-[var(--fg-2)] text-[10px] font-mono">Funcional</span></td>
                        <td className="p-3 text-[var(--fg-2)]">Preferências sensoriais de áudio de clique e vibração háptica nos botões.</td>
                        <td className="p-3 font-mono text-[11px] text-[var(--fg-3)]">1 ano</td>
                      </tr>
                      <tr className="hover:bg-[var(--bg-2)]/60">
                        <td className="p-3 font-mono font-medium text-[var(--fg-1)]">parvus_custom_templates</td>
                        <td className="p-3"><span className="px-1.5 py-0.5 rounded bg-[var(--bg-3)] text-[var(--fg-2)] text-[10px] font-mono">Funcional</span></td>
                        <td className="p-3 text-[var(--fg-2)]">Projetos customizados salvos pelo próprio usuário como modelos.</td>
                        <td className="p-3 font-mono text-[11px] text-[var(--fg-3)]">Persistente</td>
                      </tr>
                      <tr className="hover:bg-[var(--bg-2)]/60">
                        <td className="p-3 font-mono font-medium text-[var(--fg-1)]">_fbp / _fbc (Meta Pixel)</td>
                        <td className="p-3"><span className="px-1.5 py-0.5 rounded bg-[var(--bg-3)] text-[var(--fg-2)] text-[10px] font-mono">Analítico</span></td>
                        <td className="p-3 text-[var(--fg-2)]">Métricas anônimas de conversão para melhoria da landing page.</td>
                        <td className="p-3 font-mono text-[11px] text-[var(--fg-3)]">Até 90 dias</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: GERENCIADOR DE CONSENTIMENTO */}
          {activeTab === 'gerenciador' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div>
                <h3 className="text-base font-bold text-[var(--fg-1)] tracking-tight font-display mb-2 flex items-center gap-2">
                  <Sliders size={16} className="text-[var(--ok)]" /> 3.1 CENTRO DE PREFERÊNCIAS DE PRIVACIDADE
                </h3>
                <p className="mb-4">
                  Ajuste abaixo o consentimento para cada categoria de dados. As alterações têm efeito imediato nesta sessão e em acessos futuros.
                </p>

                <div className="space-y-4">
                  {/* Category: Essential */}
                  <div className="p-4 bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <strong className="text-[var(--fg-1)] text-sm">Cookies Estritamente Necessários</strong>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--ok)]/10 text-[var(--ok)] border border-[var(--ok)]/20">
                          SEMPRE ATIVO
                        </span>
                      </div>
                      <p className="text-xs text-[var(--fg-3)] leading-relaxed">
                        Essenciais para manter você logado com segurança, proteger contra ataques e manter suas cotas sincronizadas. Não podem ser desativados.
                      </p>
                    </div>
                    <Switch
                      checked={true}
                      disabled={true}
                      onChange={() => {}}
                      aria-label="Cookies Essenciais sempre ativos"
                    />
                  </div>

                  {/* Category: Functional */}
                  <div className="p-4 bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <strong className="text-[var(--fg-1)] text-sm">Preferências de Interface &amp; Funcionais</strong>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--bg-3)] text-[var(--fg-2)] border border-[var(--line-2)]">
                          RECOMENDADO
                        </span>
                      </div>
                      <p className="text-xs text-[var(--fg-3)] leading-relaxed">
                        Salvam seu tema visual (Dark OLED / Light), som dos relés da bancada virtual e rascunhos de esquemáticos eletrônicos salvos no navegador.
                      </p>
                    </div>
                    <Switch
                      checked={functional}
                      onChange={setFunctional}
                      aria-label="Ativar cookies funcionais"
                    />
                  </div>

                  {/* Category: Analytics */}
                  <div className="p-4 bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <strong className="text-[var(--fg-1)] text-sm">Métricas Analíticas &amp; Desempenho</strong>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--bg-3)] text-[var(--fg-2)] border border-[var(--line-2)]">
                          OPCIONAL
                        </span>
                      </div>
                      <p className="text-xs text-[var(--fg-3)] leading-relaxed">
                        Permite a aferição do volume de acessos e eficácia dos anúncios da Parvus Intelligence via Meta Pixel, sem rastreamento invasivo de dados pessoais.
                      </p>
                    </div>
                    <Switch
                      checked={analytics}
                      onChange={setAnalytics}
                      aria-label="Ativar métricas analíticas"
                    />
                  </div>
                </div>

                {justSaved && (
                  <div className="p-3 bg-[var(--ok)]/10 border border-[var(--ok)]/30 rounded-md text-xs text-[var(--ok)] flex items-center gap-2 animate-in fade-in duration-200">
                    <CheckCircle2 size={16} />
                    <span>Suas preferências de privacidade foram salvas com sucesso!</span>
                  </div>
                )}
              </div>
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="p-5 border-t border-[var(--line-1)] bg-[var(--bg-2)] flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
          <div className="text-[11px] text-[var(--fg-3)] font-mono text-center sm:text-left">
            Configuração de Privacidade • Válido por 12 meses.
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-end">
            <button
              onClick={handleRejectNonEssential}
              className="px-4 py-2.5 rounded-xl border border-[var(--line-1)] text-xs font-semibold text-[var(--fg-2)] hover:text-[var(--fg-1)] hover:bg-[var(--bg-3)] transition-all cursor-pointer"
            >
              Apenas Essenciais
            </button>
            <button
              onClick={handleAcceptAll}
              className="px-4 py-2.5 rounded-xl border border-[var(--ok)]/30 bg-[var(--ok)]/10 text-xs font-semibold text-[var(--ok)] hover:bg-[var(--ok)]/20 transition-all cursor-pointer"
            >
              Aceitar Todos
            </button>
            <button
              onClick={handleSavePreferences}
              className="px-5 py-2.5 rounded-xl bg-[var(--inverse-bg)] text-[var(--inverse-fg)] text-xs font-semibold tracking-wider hover:opacity-90 shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
            >
              <Check size={14} />
              Salvar Preferências
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
