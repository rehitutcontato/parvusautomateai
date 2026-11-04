import React, { useState } from 'react';
import { 
  Cpu, Zap, ShieldCheck, Activity, DollarSign, Database, Copy, Check, 
  CheckCircle2
} from 'lucide-react';
import { 
  EstudoViabilidadeIndustrial, 
  generateIndustrialFeasibilityStudyMd 
} from '../../lib/industrialSizingEngine';

interface IndustrialStudyViewerProps {
  study: EstudoViabilidadeIndustrial;
}

export function IndustrialStudyViewer({ study }: IndustrialStudyViewerProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyMarkdown = async () => {
    const md = generateIndustrialFeasibilityStudyMd(study);
    try {
      await navigator.clipboard.writeText(md);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (e) {
      console.error('Falha ao copiar markdown:', e);
    }
  };

  const {
    controladora_eleita,
    estagio_sensores,
    estagio_potencia,
    dimensionamento_eletrico,
    perfil_memoria_firmware,
    tabela_custos_bom
  } = study;

  return (
    <div className="animate-in fade-in duration-300 space-y-6 max-w-6xl pb-12 font-sans text-[var(--fg-1)]">
      {/* Header Banner */}
      <div className="p-6 rounded-md bg-[var(--bg-1)] border border-[var(--line-1)] relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[var(--bg-2)] blur-[120px] rounded-full pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-1 rounded-md text-xs font-mono font-bold  tracking-wider bg-[var(--bg-3)] text-[var(--fg-1)] border border-[var(--line-2)]">
                Parvus Industrial Engine v2.0
              </span>
              <span className="px-2.5 py-1 rounded-md text-xs font-mono font-bold  tracking-wider bg-[var(--ok-bg)] text-[var(--ok)] border border-[var(--ok-line)] flex items-center gap-1">
                <CheckCircle2 size={12} /> Viabilidade 100% Auditada
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-[var(--fg-1)]  tracking-tight font-display">
              Estudo de Viabilidade e Dimensionamento Industrial
            </h2>
            <p className="text-xs text-[var(--fg-2)] mt-1 max-w-2xl leading-relaxed">
              Análise matemática de requisitos, seleção determinística de silício, dimensionamento térmico/elétrico com margem ≥ 35% e custo de produção unitária vs. escala industrial.
            </p>
          </div>

          <button
            onClick={handleCopyMarkdown}
            className="px-4 py-2.5 rounded-xl border border-[var(--line-2)] bg-[var(--bg-2)] hover:bg-[var(--bg-3)] text-[var(--fg-1)] text-xs font-semibold  tracking-wider flex items-center gap-2 transition-all cursor-pointer shrink-0 self-start md:self-center active:scale-95 shadow-sm"
          >
            {copied ? (
              <>
                <Check size={14} className="text-[var(--ok)]" />
                <span className="text-[var(--ok)]">Estudo Copiado!</span>
              </>
            ) : (
              <>
                <Copy size={14} />
                <span>Copiar Estudo (Markdown)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Grid de 6 Seções de Engenharia */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        
        {/* CARD 1: ELEIÇÃO MATEMÁTICA DO CONTROLADOR */}
        <div className="p-5 rounded-md bg-[var(--bg-1)] border border-[var(--line-1)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-[var(--line-1)] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[var(--bg-2)] border border-[var(--line-2)] flex items-center justify-center text-[var(--fg-1)]">
                  <Cpu size={16} />
                </div>
                <div>
                  <h3 className="text-xs font-bold  tracking-wider text-[var(--fg-1)]">
                    1. Eleição do Microcontrolador
                  </h3>
                  <span className="text-xs text-[var(--fg-2)]">Avaliação algorítmica de adequação</span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs text-[var(--fg-3)]  font-mono block">Score de Adequação</span>
                <span className="text-base font-black font-mono text-[var(--fg-1)]">
                  {controladora_eleita.score_decisao_ponderado} / 100
                </span>
              </div>
            </div>

            {/* Placa Eleita */}
            <div className="p-3.5 rounded-xl bg-[var(--bg-2)] border border-[var(--line-1)] mb-4">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-bold text-[var(--fg-1)]">
                  {controladora_eleita.modelo}
                </span>
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-[var(--bg-2)] text-[var(--fg-1)] border border-[var(--line-2)]">
                  {controladora_eleita.arquitetura_nucleo}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 mt-2 pt-2 border-t border-[var(--line-1)] text-[11px] font-mono text-[var(--fg-2)]">
                <div>
                  <span className="text-xs  text-[var(--fg-3)] block">Tensão Lógica</span>
                  <span className="text-[var(--fg-1)] font-bold">{controladora_eleita.tensao_operacao_v}V</span>
                </div>
                <div>
                  <span className="text-xs  text-[var(--fg-3)] block">Clock</span>
                  <span className="text-[var(--fg-1)] font-bold">{controladora_eleita.frequencia_clock_mhz} MHz</span>
                </div>
                <div>
                  <span className="text-xs  text-[var(--fg-3)] block">Tolerância Max</span>
                  <span className="text-[var(--fg-1)] font-bold">
                    {controladora_eleita.tensao_tolerada_max_v}V
                  </span>
                </div>
              </div>
            </div>

            {/* Justificativa */}
            <div className="space-y-1.5 mb-3">
              <span className="text-xs font-bold  tracking-wider text-[var(--fg-2)]">Justificativa Técnica:</span>
              <p className="text-xs text-[var(--fg-2)] leading-relaxed font-light">
                {controladora_eleita.justificativa_escolha.imunidade_eletromagnetica_emc}
              </p>
            </div>

            {/* Critérios */}
            <div className="space-y-1.5">
              <span className="text-xs font-bold  tracking-wider text-[var(--fg-2)]">Critérios Auditados:</span>
              <ul className="space-y-1 text-xs text-[var(--fg-2)]">
                <li className="flex items-start gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--bg-3)] mt-1.5 shrink-0"></span>
                  <span><strong>Conectividade:</strong> {controladora_eleita.justificativa_escolha.conectividade_e_barramentos}</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--bg-3)] mt-1.5 shrink-0"></span>
                  <span><strong>Adequação I/O:</strong> {controladora_eleita.justificativa_escolha.densidade_e_adequacao_io}</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--bg-3)] mt-1.5 shrink-0"></span>
                  <span><strong>Processamento:</strong> {controladora_eleita.justificativa_escolha.capacidade_computacional_mips}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* CARD 2: SENSORES INDUSTRIAIS E CONDICIONAMENTO */}
        <div className="p-5 rounded-md bg-[var(--bg-1)] border border-[var(--line-1)] flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-4 border-b border-[var(--line-1)] pb-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--ok-bg)] border border-emerald-500/25 flex items-center justify-center text-[var(--ok)]">
                <Activity size={16} />
              </div>
              <div>
                <h3 className="text-xs font-bold  tracking-wider text-[var(--fg-1)]">
                  2. Sensores &amp; Condicionamento de Sinal
                </h3>
                <span className="text-xs text-[var(--fg-2)]">Padrões industriais recomendados</span>
              </div>
            </div>

            <div className="space-y-3 mb-4">
              {estagio_sensores.sensores_selecionados.map((s, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-[var(--bg-2)] border border-[var(--line-1)]">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-[var(--fg-1)]">{s.grandeza}</span>
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-[var(--ok-bg)] text-[var(--ok)] border border-[var(--ok-line)]">
                      {s.tipo_sinal} • {s.grau_protecao_ip}
                    </span>
                  </div>
                  <div className="text-[11px] text-[var(--fg-2)] mb-1">
                    <strong className="text-[var(--fg-1)]">Modelo:</strong> {s.modelo_recomendado}
                  </div>
                  <div className="text-xs text-[var(--fg-2)] leading-relaxed">
                    <span className="text-[var(--fg-3)]">Condicionamento:</span> {s.circuito_condicionamento}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3 rounded-xl bg-[var(--ok-bg)] border border-[var(--ok-line)] text-xs text-[var(--ok)]">
              <strong className="block text-xs  font-bold text-[var(--ok)] mb-0.5">Imunidade a Ruído &amp; Cabeamento:</strong>
              {estagio_sensores.imunidade_ruido_cabeamento}
            </div>
          </div>
        </div>

        {/* CARD 3: ESTÁGIO DE POTÊNCIA & ISOLAMENTO */}
        <div className="p-5 rounded-md bg-[var(--bg-1)] border border-[var(--line-1)] flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-4 border-b border-[var(--line-1)] pb-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--warn-bg)] border border-[var(--warn-line)] flex items-center justify-center text-[var(--warn)]">
                <ShieldCheck size={16} />
              </div>
              <div>
                <h3 className="text-xs font-bold  tracking-wider text-[var(--fg-1)]">
                  3. Estágio de Potência &amp; Acionamento
                </h3>
                <span className="text-xs text-[var(--fg-2)]">Isolamento galvânico e proteção contra arco</span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[var(--bg-2)] border border-[var(--line-1)] mb-4">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-[var(--fg-1)]">Tipo de Acionamento</span>
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-[var(--warn-bg)] text-[var(--warn)] border border-[var(--warn-line)]">
                  {estagio_potencia.tipo_acionamento}
                </span>
              </div>
              <p className="text-xs text-[var(--fg-2)] leading-relaxed font-light">
                {estagio_potencia.descricao}
              </p>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-start gap-2 text-[var(--fg-2)]">
                <span className="text-[var(--warn)] font-bold">⚡</span>
                <div>
                  <strong className="text-[var(--fg-1)]">Proteções Ativas:</strong> {estagio_potencia.protecoes_obrigatorias.especificacao_componente_protecao}
                </div>
              </div>
              <div className="flex items-start gap-2 text-[var(--fg-2)]">
                <span className="text-[var(--warn)] font-bold">🔒</span>
                <div>
                  <strong className="text-[var(--fg-1)]">Isolamento Óptico:</strong> {estagio_potencia.protecoes_obrigatorias.isolamento_galvanico_optocoupler ? 'Optoacoplador PC817 Implementado' : 'Não requerido'}
                </div>
              </div>
              <div className="flex items-start gap-2 text-[var(--fg-2)]">
                <span className="text-[var(--ok)] font-bold">🛡</span>
                <div>
                  <strong className="text-[var(--fg-1)]">Segurança Operacional:</strong> {estagio_potencia.justificativa_seguranca}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CARD 4: DIMENSIONAMENTO ELÉTRICO & FONTE CHAVEADA */}
        <div className="p-5 rounded-md bg-[var(--bg-1)] border border-[var(--line-1)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-[var(--line-1)] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[var(--warn-bg)] border border-yellow-500/25 flex items-center justify-center text-[var(--warn)]">
                  <Zap size={16} />
                </div>
                <div>
                  <h3 className="text-xs font-bold  tracking-wider text-[var(--fg-1)]">
                    4. Dimensionamento Elétrico &amp; Fonte
                  </h3>
                  <span className="text-xs text-[var(--fg-2)]">Cálculo de malha com margem ≥ 35%</span>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded text-xs font-mono bg-[var(--warn-bg)] text-yellow-300 border border-[var(--warn-line)]">
                Margem: {dimensionamento_eletrico.margem_seguranca_industrial_pct}%
              </span>
            </div>

            {/* Tabela de Consumo */}
            <div className="rounded-xl border border-[var(--line-1)] overflow-hidden mb-4 bg-[var(--bg-2)]">
              <table className="w-full text-left text-[11px]">
                <thead className="bg-[var(--bg-2)] text-[var(--fg-2)] text-xs  font-mono">
                  <tr>
                    <th className="p-2.5">Subsistema</th>
                    <th className="p-2.5 text-right">Pico de Corrente</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-[var(--fg-2)] font-mono">
                  <tr>
                    <td className="p-2.5">Microcontrolador (TX/Processamento)</td>
                    <td className="p-2.5 text-right font-bold text-[var(--fg-1)]">{dimensionamento_eletrico.consumo_mcu_pico_ma} mA</td>
                  </tr>
                  <tr>
                    <td className="p-2.5">Sensores &amp; Condicionamento</td>
                    <td className="p-2.5 text-right font-bold text-[var(--fg-1)]">{dimensionamento_eletrico.consumo_sensores_total_ma} mA</td>
                  </tr>
                  <tr>
                    <td className="p-2.5">Estágio de Potência / Bobinas</td>
                    <td className="p-2.5 text-right font-bold text-[var(--fg-1)]">{dimensionamento_eletrico.consumo_estagio_potencia_ma} mA</td>
                  </tr>
                  <tr className="bg-white/[0.04]">
                    <td className="p-2.5 font-bold text-[var(--fg-1)]">Total com Margem Segura</td>
                    <td className="p-2.5 text-right font-bold text-[var(--warn)]">
                      {dimensionamento_eletrico.corrente_especificada_fonte_a} A ({dimensionamento_eletrico.potencia_minima_fonte_w} W)
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Recomendação de Fonte */}
            <div className="p-3 rounded-xl bg-yellow-950/20 border border-[var(--warn-line)] text-xs text-yellow-200">
              <strong className="block text-xs  font-bold text-[var(--warn)] mb-0.5">Fonte Recomendada:</strong>
              {dimensionamento_eletrico.especificacao_fonte_chaveada} ({dimensionamento_eletrico.tensao_fonte_chaveada_v}V / {dimensionamento_eletrico.corrente_especificada_fonte_a}A)
            </div>
          </div>
        </div>

        {/* CARD 5: PERFILAMENTO DE MEMÓRIA & PROTEÇÃO */}
        <div className="p-5 rounded-md bg-[var(--bg-1)] border border-[var(--line-1)] flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-4 border-b border-[var(--line-1)] pb-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/25 flex items-center justify-center text-indigo-400">
                <Database size={16} />
              </div>
              <div>
                <h3 className="text-xs font-bold  tracking-wider text-[var(--fg-1)]">
                  5. Perfilamento de Memória &amp; Failsafe
                </h3>
                <span className="text-xs text-[var(--fg-2)]">Proteção anti-estouro e anti-fragmentação</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="p-3 rounded-xl bg-[var(--bg-2)] border border-[var(--line-1)]">
                <span className="text-xs text-[var(--fg-2)]  font-mono block">Ocupação SRAM</span>
                <span className="text-base font-bold text-[var(--fg-1)] font-mono">
                  {perfil_memoria_firmware.sram_estimada_estatica_kb} KB / {perfil_memoria_firmware.sram_total_kb} KB
                </span>
                <div className="w-full bg-[var(--bg-3)] h-1.5 rounded-full mt-2 overflow-hidden">
                  <div 
                    className="bg-indigo-400 h-full rounded-full" 
                    style={{ width: `${Math.min(100, perfil_memoria_firmware.sram_ocupacao_pct)}%` }}
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[var(--bg-2)] border border-[var(--line-1)]">
                <span className="text-xs text-[var(--fg-2)]  font-mono block">Ocupação Flash</span>
                <span className="text-base font-bold text-[var(--fg-1)] font-mono">
                  {perfil_memoria_firmware.flash_estimada_kb} KB / {perfil_memoria_firmware.flash_total_kb} KB
                </span>
                <div className="w-full bg-[var(--bg-3)] h-1.5 rounded-full mt-2 overflow-hidden">
                  <div 
                    className="bg-indigo-400 h-full rounded-full" 
                    style={{ width: `${Math.min(100, perfil_memoria_firmware.flash_ocupacao_pct)}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-lg bg-[var(--bg-2)] border border-[var(--line-1)] flex items-center justify-between text-[var(--fg-2)]">
                <span>Risco de Estouro de Memória:</span>
                <strong className="font-mono text-[var(--ok)]">{perfil_memoria_firmware.avaliacao_risco_estouro}</strong>
              </div>
              <div className="p-2.5 rounded-lg bg-[var(--ok-bg)] border border-[var(--ok-line)] text-[var(--ok)]">
                <strong className="block text-xs  font-bold text-[var(--ok)] mb-0.5">Medidas Anti-Fragmentação:</strong>
                <ul className="list-disc list-inside space-y-0.5">
                  {perfil_memoria_firmware.medidas_anti_fragmentacao.map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* CARD 6: LISTA DE MATERIAIS (BOM) & ESTIMATIVA DE CUSTOS */}
        <div className="p-5 rounded-md bg-[var(--bg-1)] border border-[var(--line-1)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-[var(--line-1)] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[var(--ok-bg)] border border-emerald-500/25 flex items-center justify-center text-[var(--ok)]">
                  <DollarSign size={16} />
                </div>
                <div>
                  <h3 className="text-xs font-bold  tracking-wider text-[var(--fg-1)]">
                    6. Lista de Materiais (BOM) &amp; Custos
                  </h3>
                  <span className="text-xs text-[var(--fg-2)]">Unitário vs. Escala Industrial (1.000 unidades)</span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs text-[var(--fg-3)]  font-mono block">Custo Unitário</span>
                <span className="text-sm font-black font-mono text-[var(--ok)]">
                  R$ {tabela_custos_bom.custo_total_prototipo.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Tabela BOM */}
            <div className="rounded-xl border border-[var(--line-1)] overflow-hidden mb-4 bg-[var(--bg-2)]">
              <table className="w-full text-left text-[11px]">
                <thead className="bg-[var(--bg-2)] text-[var(--fg-2)] text-xs  font-mono">
                  <tr>
                    <th className="p-2">Item</th>
                    <th className="p-2">Modelo / Part Number</th>
                    <th className="p-2 text-right">Unitário</th>
                    <th className="p-2 text-right">Escala (1k)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-[var(--fg-2)] font-mono">
                  {tabela_custos_bom.itens.map((item, idx) => (
                    <tr key={idx} className="hover:bg-[var(--bg-2)]">
                      <td className="p-2 font-medium text-[var(--fg-1)]">{item.item}</td>
                      <td className="p-2 text-[var(--fg-2)] text-xs">{item.designador_ou_modelo}</td>
                      <td className="p-2 text-right text-[var(--fg-1)]">R$ {item.preco_unitario_prototipo.toFixed(2)}</td>
                      <td className="p-2 text-right text-[var(--ok)]">R$ {item.preco_unitario_escala_1k.toFixed(2)}</td>
                    </tr>
                  ))}
                  <tr className="bg-white/[0.04] font-bold">
                    <td className="p-2 text-[var(--fg-1)]" colSpan={2}>Total Estimado (BOM)</td>
                    <td className="p-2 text-right text-[var(--fg-1)]">R$ {tabela_custos_bom.custo_total_prototipo.toFixed(2)}</td>
                    <td className="p-2 text-right text-[var(--ok)]">R$ {tabela_custos_bom.custo_total_escala_1k.toFixed(2)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between text-xs text-[var(--fg-2)]">
              <span>* Economia de escala estimada: <strong className="text-[var(--ok)]">{tabela_custos_bom.economia_escala_pct}%</strong></span>
              <span className="text-[var(--fg-3)] italic">Fornecedores homologados BR/Global</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
