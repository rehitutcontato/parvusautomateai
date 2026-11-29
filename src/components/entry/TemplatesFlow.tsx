import React, { useState, useEffect } from 'react';
import { DEFAULT_TEMPLATES } from '../../lib/templatesData';
import { getCustomTemplates, deleteCustomTemplate, CustomTemplate } from '../../lib/customTemplatesService';
import { ArrowLeft, CheckCircle2, Play, ChevronRight, Zap, Bookmark, Trash2, FolderPlus } from 'lucide-react';
import { motion } from 'motion/react';

interface TemplatesFlowProps {
  onBack: () => void;
  onGenerate: (template: any, answers: any) => void;
  onGoToAI: () => void;
  onLoadDirectly?: (template: CustomTemplate) => void;
}

export function TemplatesFlow({ onBack, onGenerate, onGoToAI, onLoadDirectly }: TemplatesFlowProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<any | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [templateSourceTab, setTemplateSourceTab] = useState<'official' | 'custom'>('official');
  const [customTemplates, setCustomTemplates] = useState<CustomTemplate[]>(() => getCustomTemplates());

  useEffect(() => {
    setCustomTemplates(getCustomTemplates());
  }, [templateSourceTab]);

  const handleSelectTemplate = (tpl: any) => {
    setSelectedTemplate(tpl);
    setAnswers({});
  };

  const handleAnswerChange = (field: string, value: string) => {
    setAnswers(prev => ({ ...prev, [field]: value }));
  };

  const handleGenerate = () => {
    if (selectedTemplate) {
      onGenerate(selectedTemplate, answers);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } }
  };

  if (selectedTemplate) {
    const totalQuestions = selectedTemplate.perguntas_customizacao.length;
    const answeredCount = Object.keys(answers).filter(k => answers[k] && answers[k].trim() !== '').length;
    const progress = (answeredCount / totalQuestions) * 100;

    return (
      <div className="flex-1 w-full h-full min-h-0 overflow-y-auto flex flex-col p-4 sm:p-8 bg-[var(--bg-1)] text-[var(--fg-1)] font-sans relative">
        <div className="absolute top-0 right-0 w-full max-w-lg h-96 bg-[var(--bg-2)] blur-[140px] rounded-full pointer-events-none"></div>
        <div className="absolute inset-0 pointer-events-none opacity-20 bg-[radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:28px_28px]" />
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="max-w-6xl w-full mx-auto relative z-10 flex gap-8 flex-col lg:flex-row"
        >
          
          <div className="flex-1">
            <button onClick={() => setSelectedTemplate(null)} className="flex items-center gap-2 text-[var(--fg-2)] hover:text-[var(--fg-1)] mb-8  tracking-normal text-xs font-bold transition-colors">
              <ArrowLeft size={14} /> Voltar para templates
            </button>
            
            <h1 className="text-3xl md:text-4xl font-display font-black mb-2 tracking-tighter text-[var(--fg-1)] flex items-center gap-4">
              <span className="text-4xl">{selectedTemplate.icone}</span> {selectedTemplate.nome}
            </h1>
            <p className="text-[var(--fg-2)] mb-8 font-light">Customize as variáveis abaixo para gerar sua automação.</p>
            
            <div className="mb-8">
              <div className="flex items-center justify-between text-xs text-[var(--fg-2)]  tracking-normal font-bold mb-3">
                <span>Progresso de Configuração</span>
                <span className={progress === 100 ? "text-[var(--ok)]" : ""}>{answeredCount} de {totalQuestions} respondidas</span>
              </div>
              <div className="h-2 w-full bg-[var(--bg-2)] rounded-full overflow-hidden">
                <div className={`h-full transition-all duration-500 ease-out ${progress === 100 ? 'bg-[var(--ok)]' : 'bg-[var(--info)]'}`} style={{ width: `${progress}%` }}></div>
              </div>
            </div>

            <div className="space-y-6 bg-[var(--bg-2)]/80 backdrop-blur-md rounded-md border border-[var(--line-1)] p-6 md:p-8 shadow-2xl">
              {selectedTemplate.perguntas_customizacao.map((q: any, i: number) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  key={q.id} 
                  className="space-y-3"
                >
                  <label className="text-sm text-[var(--fg-1)] font-medium block">
                    {q.pergunta}
                  </label>
                  {q.tipo === 'select' ? (
                    <select
                      className="w-full bg-[var(--bg-2)] border border-[var(--line-1)] rounded-xl p-4 text-sm text-[var(--fg-1)] outline-none focus:border-[var(--info)] focus:ring-1 focus:ring-[var(--info)] transition-all"
                      value={answers[q.campo_template] || ''}
                      onChange={(e) => handleAnswerChange(q.campo_template, e.target.value)}
                    >
                      <option value="" disabled>Selecione uma opção...</option>
                      {q.opcoes?.map((opt: any) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  ) : q.tipo === 'textarea' ? (
                    <textarea
                      className="w-full bg-[var(--bg-2)] border border-[var(--line-1)] rounded-xl p-4 text-sm text-[var(--fg-1)] outline-none focus:border-[var(--info)] focus:ring-1 focus:ring-[var(--info)] transition-all min-h-[120px] resize-y"
                      placeholder={q.placeholder}
                      value={answers[q.campo_template] || ''}
                      onChange={(e) => handleAnswerChange(q.campo_template, e.target.value)}
                    />
                  ) : (
                    <input
                      type={q.tipo === 'number' ? 'number' : 'text'}
                      className="w-full bg-[var(--bg-2)] border border-[var(--line-1)] rounded-xl p-4 text-sm text-[var(--fg-1)] outline-none focus:border-[var(--info)] focus:ring-1 focus:ring-[var(--info)] transition-all"
                      placeholder={q.placeholder}
                      value={answers[q.campo_template] || ''}
                      onChange={(e) => handleAnswerChange(q.campo_template, e.target.value)}
                    />
                  )}
                </motion.div>
              ))}

              <div className="pt-8 mt-8 border-t border-[var(--line-1)] flex flex-wrap items-center justify-between gap-4">
                {selectedTemplate.isCustom && onLoadDirectly && (
                  <button
                    type="button"
                    onClick={() => onLoadDirectly(selectedTemplate)}
                    className="px-6 py-4 rounded-xl border border-[var(--ok)]/50 bg-[var(--ok)]/10 text-[var(--ok)] hover:bg-[var(--ok)] hover:text-black font-extrabold text-xs tracking-normal  transition-all flex items-center gap-2"
                  >
                    ⚡ Carregar Versão Salva Sem IA
                  </button>
                )}
                <button
                  onClick={handleGenerate}
                  disabled={answeredCount < totalQuestions}
                  className="px-8 py-4 bg-[var(--inverse-bg)] rounded-xl text-[var(--inverse-fg)] font-black text-sm tracking-normal hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 ml-auto transition-all"
                >
                  <Play size={16} fill="currentColor" />
                  Gerar Automação
                </button>
              </div>
            </div>
          </div>
          
          <div className="w-full lg:w-[380px] shrink-0 lg:pt-20">
             <div className="rounded-md border border-[var(--info-line)] bg-gradient-to-b from-[var(--info-bg)] to-transparent p-6 md:p-8 sticky top-8">
                <h3 className="text-xs font-bold  tracking-normal text-[var(--info)] mb-6 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-[var(--info)] animate-pulse"></div>
                  Metadados do Template
                </h3>
                
                <div className="space-y-6">
                  <div>
                    <div className="text-xs text-[var(--fg-2)]  tracking-normal mb-1">Tipo de Solução</div>
                    <div className="text-[var(--fg-1)] font-medium flex items-center gap-2">
                      <div className="px-2 py-1 bg-[var(--bg-3)] rounded text-xs">{selectedTemplate.tipo}</div>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[var(--fg-2)]  tracking-normal mb-1">Complexidade Backend</div>
                    <div className="text-[var(--fg-1)] font-medium">
                      <div className="px-2 py-1 bg-[var(--bg-3)] rounded text-xs inline-block">{selectedTemplate.complexidade}</div>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[var(--fg-2)]  tracking-normal mb-2">Tech Stack Sugerida</div>
                    <div className="text-[var(--fg-1)] font-medium flex flex-wrap gap-2">
                      {selectedTemplate.tecnologias.map((tech: string) => (
                        <span key={tech} className="bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md px-2.5 py-1 pt-1.5 text-xs  font-bold tracking-wider">{tech}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[var(--fg-2)]  tracking-normal mb-1">Tempo de Setup Estimado</div>
                    <div className="text-[var(--fg-1)] font-medium flex items-baseline gap-1">
                      <span className="text-2xl font-light">{selectedTemplate.tempo_minutos}</span> 
                      <span className="text-sm text-[var(--fg-2)]">min</span>
                    </div>
                  </div>
                </div>
                
                <div className="mt-8 pt-6 border-t border-[var(--info-line)]">
                  <p className="text-[var(--fg-2)] text-xs leading-relaxed flex items-start gap-2">
                    <CheckCircle2 size={14} className="text-[var(--info)] shrink-0 mt-0.5" />
                    As variáveis informadas serão integradas diretamente no framework final.
                  </p>
                </div>
             </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex-1 w-full h-full min-h-0 overflow-y-auto flex flex-col items-center justify-start p-4 sm:p-8 bg-[var(--bg-1)] text-[var(--fg-1)] font-sans relative">
      <div className="absolute top-0 right-0 w-full max-w-3xl h-96 bg-[var(--bg-2)] blur-[140px] rounded-full pointer-events-none"></div>
      <div className="absolute inset-0 pointer-events-none opacity-20 bg-[radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:28px_28px]" />
      
      <motion.div 
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="max-w-6xl w-full relative z-10"
      >
        <motion.button variants={itemVariants} onClick={onBack} className="flex items-center gap-2 text-[var(--fg-2)] hover:text-[var(--fg-1)] mb-8 text-xs font-medium transition-colors cursor-pointer">
          <ArrowLeft size={14} /> Voltar
        </motion.button>
        
        <motion.div variants={itemVariants} className="mb-8">
          <h1 className="text-2xl sm:text-4xl font-display font-bold mb-3 tracking-tight text-[var(--fg-1)]">
            Templates Estruturados
          </h1>
          <p className="text-[var(--fg-2)] text-sm sm:text-base max-w-2xl font-light mb-6">
            Soluções validadas prontas para implantação. Selecione um padrão e injete suas regras de negócio.
          </p>

          {/* Tab Selector */}
          <div className="inline-flex p-1 bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md mb-4">
            <button
              onClick={() => setTemplateSourceTab('official')}
              className={`px-4 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                templateSourceTab === 'official'
                  ? 'bg-[var(--inverse-bg)] text-[var(--inverse-fg)] font-semibold shadow-sm'
                  : 'text-[var(--fg-2)] hover:text-[var(--fg-1)]'
              }`}
            >
              Templates Oficiais ({DEFAULT_TEMPLATES.length})
            </button>
            <button
              onClick={() => setTemplateSourceTab('custom')}
              className={`px-4 py-2 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                templateSourceTab === 'custom'
                  ? 'bg-[var(--inverse-bg)] text-[var(--inverse-fg)] font-semibold shadow-sm'
                  : 'text-[var(--fg-2)] hover:text-[var(--fg-1)]'
              }`}
            >
              <Bookmark size={13} />
              Meus Modelos Salvos ({customTemplates.length})
            </button>
          </div>
        </motion.div>
        
        {templateSourceTab === 'official' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
            {DEFAULT_TEMPLATES.map((tpl) => (
              <motion.div 
                key={tpl.id} 
                variants={itemVariants} 
                whileHover={{ y: -4 }}
                onClick={() => handleSelectTemplate(tpl)}
                className="liquid-glass-elevated border border-[var(--line-1)] hover:border-[var(--line-2)] rounded-lg p-6 flex flex-col transition-all cursor-pointer group shadow-xl"
              >
                <div className="w-12 h-12 rounded-md bg-[var(--bg-2)] border border-[var(--line-1)] flex items-center justify-center text-2xl mb-6 shadow-inner group-hover:scale-105 transition-all">
                  {tpl.icone}
                </div>
                <h2 className="text-lg font-bold text-[var(--fg-1)] mb-2 leading-tight tracking-tight font-display">
                  {tpl.nome}
                </h2>
                <div className="flex gap-2 mb-4">
                  <span className="text-xs font-mono text-[var(--fg-2)] bg-[var(--bg-2)] border border-[var(--line-1)] px-2.5 py-0.5 rounded-full">{tpl.tipo}</span>
                  <span className="text-xs font-mono text-[var(--fg-2)] bg-[var(--bg-2)] border border-[var(--line-1)] px-2.5 py-0.5 rounded-full">{tpl.complexidade}</span>
                </div>
                <p className="text-xs text-[var(--fg-2)] leading-relaxed mb-6 flex-1 font-light">
                  {tpl.descricao}
                </p>
                <div className="flex items-center justify-between pt-4 border-t border-[var(--line-1)]">
                  <span className="text-xs text-[var(--fg-3)] font-medium flex items-center gap-1.5">
                    <Play size={10} className="text-[var(--fg-2)]" /> {tpl.tempo_minutos} min deploy
                  </span>
                  <span className="text-xs font-semibold text-[var(--fg-1)] group-hover:text-[var(--fg-1)] transition-colors flex items-center gap-1">
                    Customizar <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="mb-16">
            {customTemplates.length === 0 ? (
              <div className="p-12 liquid-glass border border-dashed border-[var(--line-2)] rounded-lg text-center">
                <FolderPlus size={36} className="mx-auto text-[var(--fg-3)] mb-4" />
                <h3 className="text-base font-bold text-[var(--fg-1)] mb-1.5 font-display">Nenhum template salvo ainda</h3>
                <p className="text-xs text-[var(--fg-2)] max-w-md mx-auto mb-6 font-light leading-relaxed">
                  Ao gerar qualquer sistema via Parvus Intelligence, você pode salvar seu projeto como um modelo corporativo reutilizável aqui.
                </p>
                <button
                  onClick={onGoToAI}
                  className="px-6 py-2.5 rounded-xl bg-[var(--inverse-bg)] text-[var(--inverse-fg)] font-semibold text-xs tracking-wider hover:opacity-90 transition-all shadow-sm cursor-pointer"
                >
                  Criar Primeiro Sistema com IA
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {customTemplates.map((tpl) => (
                  <motion.div 
                    key={tpl.id} 
                    variants={itemVariants} 
                    whileHover={{ y: -4 }}
                    onClick={() => handleSelectTemplate(tpl)}
                    className="border border-[var(--ok)]/30 rounded-md bg-[var(--bg-1)] backdrop-blur-sm p-6 flex flex-col hover:border-[var(--ok)] hover:shadow-lg transition-all cursor-pointer group relative"
                  >
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteCustomTemplate(tpl.id);
                        setCustomTemplates(getCustomTemplates());
                      }}
                      className="absolute top-5 right-5 text-[var(--fg-3)] hover:text-[var(--err)] p-1.5 rounded-lg hover:bg-[var(--bg-2)] transition-colors"
                      title="Excluir Template Salvo"
                    >
                      <Trash2 size={15} />
                    </button>

                    <div className="w-12 h-12 rounded-xl bg-[var(--ok)]/10 border border-[var(--ok)]/20 flex items-center justify-center text-2xl mb-6 shadow-inner group-hover:scale-110 transition-all">
                      {tpl.icone || '⚡'}
                    </div>
                    <h2 className="text-xl font-black text-[var(--fg-1)] mb-2 leading-tight tracking-tight">
                      {tpl.nome}
                    </h2>
                    <div className="flex gap-2 mb-4">
                      <span className="text-xs font-bold  tracking-normal text-[var(--ok)] bg-[var(--ok)]/10 px-2 py-1 rounded">{tpl.tipo}</span>
                      <span className="text-xs font-bold  tracking-normal text-[var(--ok)] bg-[var(--ok-bg)] px-2 py-1 rounded">CUSTOMIZADO</span>
                    </div>
                    <p className="text-sm text-[var(--fg-2)] leading-relaxed mb-6 flex-1 line-clamp-3">
                      {tpl.descricao}
                    </p>
                    <div className="flex items-center justify-between pt-4 border-t border-[var(--line-1)] gap-2">
                      {onLoadDirectly && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onLoadDirectly(tpl);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[var(--ok)]/15 border border-[var(--ok)]/50 text-[var(--ok)] hover:bg-[var(--ok)] hover:text-black font-extrabold text-xs  tracking-wider transition-all"
                          title="Carregar o código gerado salvo instantaneamente sem gastar IA"
                        >
                          ⚡ Carregar
                        </button>
                      )}
                      <span className="text-xs font-black  tracking-normal text-[var(--fg-1)] group-hover:text-[var(--ok)] transition-colors flex items-center ml-auto">
                        Customizar <ChevronRight size={14} className="ml-1 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}
        
        <motion.div variants={itemVariants} className="text-center p-8 rounded-md border border-dashed border-[var(--line-2)] bg-[var(--bg-2)] flex flex-col sm:flex-row items-center justify-center gap-6">
          <span className="text-[var(--fg-2)]">Sua regra de negócio não se encaixa nos moldes?</span>
          <button 
            onClick={onGoToAI}
            className="text-sm font-black  tracking-normal text-[var(--ok)] hover:text-black transition-all border border-[var(--ok)]/30 bg-[var(--ok)]/10 hover:bg-[var(--ok)] px-6 py-3 rounded-xl flex items-center gap-2 shrink-0"
          >
            Gerar com IA Absoluta <Zap size={16} />
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
}
