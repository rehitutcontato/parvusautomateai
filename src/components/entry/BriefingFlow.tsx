import React, { useState } from 'react';
import { ArrowLeft, Play, LayoutGrid, Database, Cpu, Globe, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface BriefingFlowProps {
  onBack: () => void;
  onSubmit: (briefing: any) => void;
}

export function BriefingFlow({ onBack, onSubmit }: BriefingFlowProps) {
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState<any>({
    tipo_problema: '',
    entrada: [],
    processamento: [],
    saida: [],
    setor: '',
    volume: '',
    frequencia: '',
    descricao: ''
  });

  const toggleArrayOption = (field: string, option: string) => {
    setAnswers((prev: any) => {
      const arr = prev[field] || [];
      if (arr.includes(option)) {
        return { ...prev, [field]: arr.filter((i: string) => i !== option) };
      } else {
        return { ...prev, [field]: [...arr, option] };
      }
    });
  };

  const handleNext = () => setStep(s => Math.min(s + 1, 5));
  const handlePrev = () => setStep(s => Math.max(s - 1, 1));

  const isStepValid = () => {
    if (step === 1) return !!answers.tipo_problema;
    if (step === 2) return answers.entrada.length > 0;
    if (step === 3) return answers.processamento.length > 0;
    if (step === 4) return answers.saida.length > 0;
    if (step === 5) return !!answers.setor && !!answers.volume && !!answers.frequencia;
    return true;
  };

  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 50 : -50,
      opacity: 0
    }),
    center: {
      x: 0,
      opacity: 1
    },
    exit: (direction: number) => ({
      x: direction < 0 ? 50 : -50,
      opacity: 0
    })
  };

  const [direction, setDirection] = useState(1);

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <motion.div 
            key="step1"
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 rounded-xl bg-[var(--warn-bg)] flex items-center justify-center border border-[var(--warn-line)]">
                <LayoutGrid size={24} className="text-[var(--warn)]" />
              </div>
              <div>
                <h2 className="text-2xl font-black text-[var(--fg-1)]  tracking-tight">O que você quer automatizar?</h2>
                <p className="text-[var(--fg-2)] font-light mt-1">Defina o objetivo principal do seu sistema.</p>
              </div>
            </div>
            
            <div className="grid gap-3">
            {[
              'Processar dados / registros',
              'Enviar notificações / alertas',
              'Monitorar sensores / hardware',
              'Integrar sistemas diferentes',
              'Gerar relatórios automaticamente',
              'Classificar informações',
              'Executar ações em tempo real'
            ].map(opt => (
              <label 
                key={opt} 
                className={`flex items-center gap-4 p-5 rounded-xl border-2 cursor-pointer transition-all ${
                  answers.tipo_problema === opt 
                    ? 'border-[var(--fg-1)] bg-[var(--bg-3)] shadow-sm' 
                    : 'border-[var(--line-1)] bg-[var(--bg-2)] hover:border-[var(--line-2)] hover:bg-[var(--bg-3)]'
                }`}
              >
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                  answers.tipo_problema === opt ? 'border-[var(--fg-1)]' : 'border-[var(--line-2)]'
                }`}>
                  {answers.tipo_problema === opt && <motion.div layoutId="radioObj" className="w-2.5 h-2.5 rounded-full bg-[var(--fg-1)]"></motion.div>}
                </div>
                <input 
                  type="radio" 
                  name="tipo_problema" 
                  checked={answers.tipo_problema === opt}
                  onChange={() => setAnswers({ ...answers, tipo_problema: opt })}
                  className="hidden" 
                />
                <span className={`text-base font-medium transition-colors ${answers.tipo_problema === opt ? 'text-[var(--warn)]' : 'text-[var(--fg-1)]'}`}>
                  {opt}
                </span>
              </label>
            ))}
            </div>
          </motion.div>
        );
      case 2:
        return (
          <motion.div 
            key="step2"
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 rounded-xl bg-[var(--warn-bg)] flex items-center justify-center border border-[var(--warn-line)]">
                <Database size={24} className="text-[var(--warn)]" />
              </div>
              <div>
                <h2 className="text-2xl font-black text-[var(--fg-1)]  tracking-tight">De onde vêm os dados?</h2>
                <p className="text-[var(--fg-2)] font-light mt-1">Selecione todas as fontes aplicáveis.</p>
              </div>
            </div>
            
            <div className="grid sm:grid-cols-2 gap-3">
            {[
              'Formulários da web', 'E-mails', 'API/Webhooks de terceiros', 
              'Sensores / Hardware', 'Banco de dados', 'Arquivo (CSV, Excel)', 'Redes sociais / APIs'
            ].map(opt => (
              <label 
                key={opt} 
                className={`flex items-start gap-4 p-5 rounded-xl border-2 cursor-pointer transition-all ${
                  answers.entrada.includes(opt) 
                    ? 'border-[var(--fg-1)] bg-[var(--bg-3)] shadow-sm' 
                    : 'border-[var(--line-1)] bg-[var(--bg-2)] hover:border-[var(--line-2)] hover:bg-[var(--bg-3)]'
                }`}
              >
                <div className={`w-5 h-5 rounded-[4px] border-2 mt-0.5 flex items-center justify-center transition-colors shrink-0 ${
                  answers.entrada.includes(opt) ? 'border-[var(--fg-1)] bg-[var(--fg-1)]' : 'border-[var(--line-2)]'
                }`}>
                   {answers.entrada.includes(opt) && <Check size={14} className="text-[var(--inverse-fg)] stroke-[3]" />}
                </div>
                <input 
                  type="checkbox" 
                  checked={answers.entrada.includes(opt)}
                  onChange={() => toggleArrayOption('entrada', opt)}
                  className="hidden" 
                />
                <span className={`text-sm font-medium transition-colors ${answers.entrada.includes(opt) ? 'text-[var(--fg-1)]' : 'text-[var(--fg-2)]'}`}>
                  {opt}
                </span>
              </label>
            ))}
            </div>
          </motion.div>
        );
      case 3:
        return (
          <motion.div 
            key="step3"
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 rounded-xl bg-[var(--warn-bg)] flex items-center justify-center border border-[var(--warn-line)]">
                <Cpu size={24} className="text-[var(--warn)]" />
              </div>
              <div>
                <h2 className="text-2xl font-black text-[var(--fg-1)]  tracking-tight">O que precisa acontecer?</h2>
                <p className="text-[var(--fg-2)] font-light mt-1">Como devemos processar estes dados?</p>
              </div>
            </div>
            
            <div className="grid sm:grid-cols-2 gap-3">
            {[
              'Validar / limpar dados', 'Transformar / reformatar', 'Classificar / categorizar', 
              'Buscar em banco de dados', 'Calcular / agregar', 'Usar IA/ML para análise', 'Gerar arquivo de saída'
            ].map(opt => (
              <label 
                key={opt} 
                className={`flex items-start gap-4 p-5 rounded-xl border-2 cursor-pointer transition-all ${
                  answers.processamento.includes(opt) 
                    ? 'border-[var(--fg-1)] bg-[var(--bg-3)] shadow-sm' 
                    : 'border-[var(--line-1)] bg-[var(--bg-2)] hover:border-[var(--line-2)] hover:bg-[var(--bg-3)]'
                }`}
              >
                <div className={`w-5 h-5 rounded-[4px] border-2 mt-0.5 flex items-center justify-center transition-colors shrink-0 ${
                  answers.processamento.includes(opt) ? 'border-[var(--fg-1)] bg-[var(--fg-1)]' : 'border-[var(--line-2)]'
                }`}>
                   {answers.processamento.includes(opt) && <Check size={14} className="text-[var(--inverse-fg)] stroke-[3]" />}
                </div>
                <input 
                  type="checkbox" 
                  checked={answers.processamento.includes(opt)}
                  onChange={() => toggleArrayOption('processamento', opt)}
                  className="hidden" 
                />
                <span className={`text-sm font-medium transition-colors ${answers.processamento.includes(opt) ? 'text-[var(--fg-1)]' : 'text-[var(--fg-2)]'}`}>
                  {opt}
                </span>
              </label>
            ))}
            </div>
          </motion.div>
        );
      case 4:
        return (
          <motion.div 
            key="step4"
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 rounded-xl bg-[var(--warn-bg)] flex items-center justify-center border border-[var(--warn-line)]">
                <Globe size={24} className="text-[var(--warn)]" />
              </div>
              <div>
                <h2 className="text-2xl font-black text-[var(--fg-1)]  tracking-tight">O que fazer com o resultado?</h2>
                <p className="text-[var(--fg-2)] font-light mt-1">Qual o destino ou ação final recomendada?</p>
              </div>
            </div>
            
            <div className="grid sm:grid-cols-2 gap-3">
            {[
              'Enviar e-mail', 'Enviar SMS / WhatsApp', 'Criar registro no banco', 
              'Integrar com outra ferramenta', 'Gerar dashboard / relatório', 
              'Executar ação em hardware', 'Webhook para outro sistema'
            ].map(opt => (
              <label 
                key={opt} 
                className={`flex items-start gap-4 p-5 rounded-xl border-2 cursor-pointer transition-all ${
                  answers.saida.includes(opt) 
                    ? 'border-[var(--fg-1)] bg-[var(--bg-3)] shadow-sm' 
                    : 'border-[var(--line-1)] bg-[var(--bg-2)] hover:border-[var(--line-2)] hover:bg-[var(--bg-3)]'
                }`}
              >
                <div className={`w-5 h-5 rounded-[4px] border-2 mt-0.5 flex items-center justify-center transition-colors shrink-0 ${
                  answers.saida.includes(opt) ? 'border-[var(--fg-1)] bg-[var(--fg-1)]' : 'border-[var(--line-2)]'
                }`}>
                   {answers.saida.includes(opt) && <Check size={14} className="text-[var(--inverse-fg)] stroke-[3]" />}
                </div>
                <input 
                  type="checkbox" 
                  checked={answers.saida.includes(opt)}
                  onChange={() => toggleArrayOption('saida', opt)}
                  className="hidden" 
                />
                <span className={`text-sm font-medium transition-colors ${answers.saida.includes(opt) ? 'text-[var(--fg-1)]' : 'text-[var(--fg-2)]'}`}>
                  {opt}
                </span>
              </label>
            ))}
            </div>
          </motion.div>
        );
      case 5:
        return (
          <motion.div 
            key="step5"
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 rounded-xl bg-[var(--warn-bg)] flex items-center justify-center border border-[var(--warn-line)]">
                <LayoutGrid size={24} className="text-[var(--warn)]" />
              </div>
              <div>
                <h2 className="text-2xl font-black text-[var(--fg-1)]  tracking-tight">Conte mais sobre seu negócio</h2>
                <p className="text-[var(--fg-2)] font-light mt-1">Isso ajuda a dimensionar a arquitetura.</p>
              </div>
            </div>
            
            <div className="grid gap-6">
              <div className="space-y-3">
                <label className="text-xs font-bold  tracking-normal text-[var(--fg-2)] ml-1">Setor/Indústria</label>
                <input 
                  type="text" 
                  className="w-full bg-[var(--bg-2)] border border-[var(--line-1)] rounded-xl p-4 text-sm text-[var(--fg-1)] focus:border-[var(--line-3)] focus:ring-1 focus:ring-[var(--fg-1)]/20 outline-none transition-all"
                  placeholder="Ex: E-commerce, Saúde, Logística..."
                  value={answers.setor}
                  onChange={e => setAnswers({ ...answers, setor: e.target.value })}
                />
              </div>
              
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="text-xs font-bold  tracking-normal text-[var(--fg-2)] ml-1">Volume (por dia)</label>
                  <select 
                    className="w-full bg-[var(--bg-2)] border border-[var(--line-1)] rounded-xl p-4 text-sm text-[var(--fg-1)] focus:border-[var(--line-3)] focus:ring-1 focus:ring-[var(--fg-1)]/20 outline-none transition-all"
                    value={answers.volume}
                    onChange={e => setAnswers({ ...answers, volume: e.target.value })}
                  >
                    <option value="" disabled>Selecione</option>
                    <option value="Baixo (< 100)">Baixo (&lt; 100)</option>
                    <option value="Médio (100-1000)">Médio (100-1000)</option>
                    <option value="Alto (1000-100k)">Alto (1000-100k)</option>
                    <option value="Muito alto (> 100k)">Muito alto (&gt; 100k)</option>
                  </select>
                </div>
                
                <div className="space-y-3">
                  <label className="text-xs font-bold  tracking-normal text-[var(--fg-2)] ml-1">Frequência</label>
                  <select 
                    className="w-full bg-[var(--bg-2)] border border-[var(--line-1)] rounded-xl p-4 text-sm text-[var(--fg-1)] focus:border-[var(--line-3)] focus:ring-1 focus:ring-[var(--fg-1)]/20 outline-none transition-all"
                    value={answers.frequencia}
                    onChange={e => setAnswers({ ...answers, frequencia: e.target.value })}
                  >
                    <option value="" disabled>Selecione</option>
                    <option value="Uma vez (one-off)">Uma vez (one-off)</option>
                    <option value="Diário">Diário</option>
                    <option value="Horário">Horário</option>
                    <option value="Tempo real / contínuo">Tempo real / contínuo</option>
                  </select>
                </div>
              </div>
              
              <div className="space-y-3">
                <label className="text-xs font-bold  tracking-normal text-[var(--fg-2)] ml-1">Descrição livre (opcional)</label>
                <textarea 
                  className="w-full bg-[var(--bg-2)] border border-[var(--line-1)] rounded-xl p-4 text-sm text-[var(--fg-1)] focus:border-[var(--line-3)] focus:ring-1 focus:ring-[var(--fg-1)]/20 outline-none min-h-[120px] resize-y transition-all"
                  placeholder="Detalhes adicionais ou requisitos únicos..."
                  value={answers.descricao}
                  onChange={e => setAnswers({ ...answers, descricao: e.target.value })}
                />
              </div>
            </div>
          </motion.div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex-1 w-full h-full min-h-0 overflow-y-auto flex flex-col p-4 sm:p-8 bg-[var(--bg-1)] text-[var(--fg-1)] font-sans relative">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-2xl h-96 bg-[var(--bg-2)] blur-[140px] rounded-full pointer-events-none"></div>
      <div className="absolute inset-0 pointer-events-none opacity-20 bg-[radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:28px_28px]" />

      <div className="max-w-3xl w-full mx-auto relative z-10 flex flex-col h-full">
        <button onClick={onBack} className="self-start flex items-center gap-2 text-[var(--fg-2)] hover:text-[var(--fg-1)] mb-8 text-xs font-medium transition-colors cursor-pointer">
          <ArrowLeft size={14} /> Cancelar Briefing
        </button>
        
        <div className="mb-10">
           <div className="flex justify-between items-end mb-4">
               <div>
                  <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-[var(--fg-1)]">
                    Briefing Estruturado
                  </h1>
                  <p className="text-xs text-[var(--fg-2)] font-light mt-1">Configure os requisitos essenciais para a sintetização da arquitetura.</p>
               </div>
               <div className="bg-[var(--bg-2)] border border-[var(--line-1)] px-3.5 py-1.5 rounded-full text-xs font-mono text-[var(--fg-2)]">
                 Etapa <span className="text-[var(--fg-1)] font-semibold">{step}</span> de 5
               </div>
           </div>
          
           <div className="flex gap-2">
            {[1,2,3,4,5].map(i => (
              <div key={i} className="h-1.5 flex-1 rounded-full overflow-hidden bg-[var(--bg-3)]">
                <motion.div 
                  className="h-full bg-[var(--fg-1)]"
                  initial={{ width: 0 }}
                  animate={{ width: step >= i ? '100%' : '0%' }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            ))}
          </div>
        </div>
        
        <div className="liquid-glass-elevated border border-[var(--line-1)] rounded-lg p-6 md:p-10 shadow-2xl flex-1 flex flex-col">
          <div className="flex-1 min-h-[420px] overflow-x-hidden p-1">
             <AnimatePresence mode="wait" custom={direction}>
                {renderStep()}
             </AnimatePresence>
          </div>
          
          <div className="flex justify-between items-center mt-10 pt-8 border-t border-[var(--line-1)]">
            <button 
              onClick={() => { setDirection(-1); handlePrev(); }} 
              disabled={step === 1}
              className="px-6 py-2.5 rounded-xl border border-[var(--line-1)] text-[var(--fg-2)] hover:text-[var(--fg-1)] font-medium text-xs  tracking-wider hover:bg-[var(--bg-2)] disabled:opacity-30 disabled:hover:bg-transparent transition-all cursor-pointer"
            >
              Voltar
            </button>
            
            {step < 5 ? (
              <button 
                onClick={() => { setDirection(1); handleNext(); }} 
                disabled={!isStepValid()}
                className="px-8 py-2.5 rounded-xl bg-[var(--inverse-bg)] text-[var(--inverse-fg)] font-semibold text-xs  tracking-wider hover:opacity-90 disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer shadow-sm"
              >
                Próxima Etapa &rarr;
              </button>
            ) : (
              <button 
                onClick={() => onSubmit(answers)} 
                disabled={!isStepValid()}
                className="px-8 py-3 rounded-xl bg-[var(--inverse-bg)] text-[var(--inverse-fg)] font-semibold flex items-center gap-2 text-xs  tracking-wider hover:opacity-90 disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer shadow-sm"
              >
                <Play size={14} fill="currentColor" /> Gerar Solução
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
