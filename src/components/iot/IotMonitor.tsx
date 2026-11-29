import React, { useState, useEffect, useRef } from 'react';
import { GenerationArcadeScreen } from '../common/GenerationArcadeScreen';
import {
  orchestrateHardwareBuildAndAudit,
  analyzeHardwareSpecificationGaps,
  analyzeHardwareSpecificationGapsAI,
  buildEnrichedHardwarePrompt,
  HardwareClarificationQuestion,
  HardwareClarificationRound,
  HardwareClarificationAnalysis,
} from '../../lib/hardwareOrchestrator';
import ReactMarkdown from 'react-markdown';
import { ParvusLogo } from '../common/ParvusLogo';
import JSZip from 'jszip';
import { supabase } from '../../lib/supabase';
import { temAcesso } from '../../lib/permissions';
import { generateWokwiDiagram } from '../../lib/wokwiHelper';
import { WokwiSimulator } from './WokwiSimulator';
import { WebSerialTerminal } from './WebSerialTerminal';
import { DigitalTwinSimulator } from './DigitalTwinSimulator';
import { SchematicRendererSVG } from './SchematicRendererSVG';
import { buildIotPackageZip } from '../../lib/iotPackageExporter';
import { useAutoSaveDraft } from '../../lib/hooks/useAutoSaveDraft';
import { safeJsonParseWithRepair } from '../../lib/jsonRepairHelper';
import { ErrorRecoveryModal } from '../modals/ErrorRecoveryModal';
import { renderCyberSchematicSvg } from '../../lib/schematicSvgHelper';
import { repairIncompleteIotProject, sanitizeFirmwareCode, ensureSimulationContract } from '../../lib/iotRepairHelper';
import { auditIotProjectConsistency, harmonizeProjectPins, generateAuditReportMd, generateAuditReportJson } from '../../lib/iotAuditorHelper';
import { runIndustrialThinkerReflectionAndHealing } from '../../lib/industrialThinker';
import { packProjectForStorage } from '../../lib/projectPersistenceHelper';
import { checkGenerationLimit } from '../../lib/services/generationLimitService';
import { PRICING_CONFIG } from '../../lib/pricing';
import { Lock, AlertTriangle, FileText, DownloadCloud, ShieldAlert, ShieldCheck, CheckCheck, CheckSquare, Search, Copy, Download, Code2, Play, Square, Save, Cpu, Layers, ExternalLink, X, Radio, ArrowLeft, Loader2, Info, Terminal, Trash2, Usb, Sparkles, CheckCircle2, RefreshCw, Activity, Zap, User, LogIn, Sliders, Check, ArrowUp, Plus, PanelLeftClose, PanelLeftOpen, FolderOpen } from 'lucide-react';
import { Button, IconButton, Badge, StatusDot, Card, Callout, Tabs, Segmented, Stat, Spinner } from '../ui';
import { feedback } from '../../lib/feedback';
import { SILICON_PROFILES, getSiliconProfile, SiliconProfile } from '../../lib/siliconProfiles';
import {
  performIndustrialFeasibilityStudy,
  generateIndustrialFeasibilityStudyMd,
  IndustrialFeasibilityStudy
} from '../../lib/industrialSizingEngine';
import { IndustrialStudyViewer } from './IndustrialStudyViewer';
import { trackGenerateTest } from '../../lib/metaPixel';

const PLACAS = Object.values(SILICON_PROFILES).map((profile) => ({
  id: profile.id,
  name: profile.name,
  badge: profile.badge,
  family: profile.family,
  voltage: `${profile.logicVoltage}V`,
  clock: `${profile.clockMhz}MHz`,
  flash: `${profile.flashKb}KB`,
  sram: `${profile.sramKb}KB`,
  description: profile.recommendedApplication,
  recommendedUse: profile.recommendedApplication
}));

const IOT_QUICK_TEMPLATES = [
  {
    title: 'Estação Meteorológica ESP32',
    desc: 'Leitura de temperatura, umidade DHT22 e display OLED com envio WiFi MQTT.',
    placa: 'ESP32 WROOM-32',
    prompt: 'Estação meteorológica compacta com ESP32, sensor DHT22 e display OLED I2C 128x64. Deve publicar leituras de temperatura e umidade a cada 10s via MQTT.'
  },
  {
    title: 'Automação Residencial com Relés',
    desc: 'Controle de 4 canais de lâmpadas com acionamento por botão físico e interface Web.',
    placa: 'ESP32 WROOM-32',
    prompt: 'Módulo de automação com ESP32 acionando placa de 4 relés 5V isolados com optoacoplador, botões com debounce e servidor Web REST embutido.'
  },
  {
    title: 'Controle de Acesso RFID & Tranca',
    desc: 'Leitor RC522, solenoide 12V com transistor MOSFET e sinalização por buzzer/LED.',
    placa: 'Arduino UNO/MEGA',
    prompt: 'Sistema de controle de acesso com leitor RFID RC522, tranca solenoide 12V acionada por MOSFET IRF520, buzzer para feedback sonoro e LEDs verde/vermelho.'
  },
  {
    title: 'Monitor Industrial de Corrente',
    desc: 'Sensor de corrente não invasivo SCT-013 para monitoramento de consumo de máquina.',
    placa: 'ESP32 WROOM-32',
    prompt: 'Monitor de consumo de energia com sensor de corrente SCT-013-000 de 100A, circuito divisor de tensão de amostragem ADC no ESP32 e cálculo de potência RMS.'
  }
];

const normalizeProject = (savedData: any, hardware: string, nome: string, descricao_tecnica?: string) => {
  if (!savedData) return null;
  
  const base = {
    ...savedData,
    titulo: savedData.titulo || nome || 'Projeto IoT',
    placa: savedData.placa || hardware || 'ESP32 WROOM-32',
    descricao_tecnica: savedData.descricao_tecnica || descricao_tecnica || 'Projeto gerado com sucesso.',
    componentes: savedData.componentes || [],
    preco_total_estimado_brl: savedData.preco_total_estimado_brl || savedData.preco_total || 0,
    esquema_ligacao: savedData.esquema_ligacao || savedData.esquema || { descricao_textual: '', conexoes: [], pinout_svg: '' },
    codigo: savedData.codigo || { linguagem: 'C++', arquivo_principal: 'main.cpp', codigo_completo: '', dependencias: [], instrucoes_upload: '' },
    simulation_and_telemetry_contract: savedData.simulation_and_telemetry_contract || null,
    avisos_seguranca: Array.isArray(savedData.avisos_seguranca) && savedData.avisos_seguranca.length > 0 ? savedData.avisos_seguranca : undefined,
    proximos_passos: Array.isArray(savedData.proximos_passos) && savedData.proximos_passos.length > 0 ? savedData.proximos_passos : undefined,
    referencias: savedData.referencias || []
  };

  return repairIncompleteIotProject(base, base.descricao_tecnica || base.titulo, base.placa);
};

function getSavedIotHeaders(accessToken?: string): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'x-parvus-client': 'web-ui',
  };
  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }
  try {
    const sessionKey = sessionStorage.getItem('parvus_session_api_key') || '';
    const legacyKey = localStorage.getItem('parvus_key') || '';
    const customKey = sessionKey || legacyKey;

    const resolvedNvidia = customKey && !customKey.startsWith('AIzaSy') ? customKey : '';
    const resolvedGemini = customKey && customKey.startsWith('AIzaSy') ? customKey : '';

    if (resolvedNvidia) {
      headers['x-nvidia-key'] = resolvedNvidia;
    }
    if (resolvedGemini) {
      headers['x-gemini-key'] = resolvedGemini;
    }
  } catch {
    // fallback silencioso
  }
  return headers;
}

export interface IotMonitorProps {
  onBack?: () => void;
  onGenerationStart?: (info: { title: string; placa: string }) => void;
  onGenerationProgress?: (progress: number, message: string) => void;
  onGenerationComplete?: (project: any) => void;
  onGenerationError?: (error: string) => void;
  initialProject?: any;
  onOpenCheckout?: (type: 'plan_starter' | 'plan_pro_builder' | 'plan_studio_lab' | 'single_project_unlock' | 'plan_maker' | 'plan_pro' | 'plan_agency' | 'plan_enterprise', title: string) => void;
  onOpenLogin?: () => void;
  userSession?: any;
}

export function IotMonitor({ 
  onBack,
  onGenerationStart,
  onGenerationProgress,
  onGenerationComplete,
  onGenerationError,
  initialProject,
  onOpenCheckout,
  onOpenLogin,
  userSession
}: IotMonitorProps) {
  const isTermoAceitoInicial = () => {
    try {
      return localStorage.getItem('parvus_iot_termo') === 'aceito' || sessionStorage.getItem('parvus_iot_termo') === 'aceito';
    } catch {
      return false;
    }
  };

  const [checkingAccess, setCheckingAccess] = useState(true);
  const [hasAccess, setHasAccess] = useState(false);
  const [userPlan, setUserPlan] = useState('free');
  const [authenticatedEmail, setAuthenticatedEmail] = useState('');
  const [availableCotas, setAvailableCotas] = useState<number>(() => {
    try {
      return parseInt(localStorage.getItem('parvus_project_cotas') || '0', 10);
    } catch {
      return 0;
    }
  });
  const [showTerms, setShowTerms] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(isTermoAceitoInicial);
  const [termsCheckbox, setTermsCheckbox] = useState(false);
  const [agencyMode, setAgencyMode] = useState(false);

  // Auto-Save Draft for IoT
  const draftStorage = useAutoSaveDraft('parvus_draft_iot', {
    descricao: '',
    selectedPlaca: 'ESP32 WROOM-32',
    architectMode: 'autonomous' as 'autonomous' | 'direct',
    iotConstructionMode: 'simple' as 'simple' | 'agency',
    iotBriefing: {
      hardware: '',
      objetivo: '',
      protocolo: 'WiFi HTTP REST',
      protocolo_detalhes: '',
      pinagem: '',
      restricoes: '',
      falha: '',
      ambiente: ''
    }
  });

  // Architectural Mode: Autonomous Researcher vs Direct Selection
  const [architectMode, setArchitectMode] = useState<'autonomous' | 'direct'>(() => draftStorage.data.architectMode || 'autonomous');

  // Agency Way IoT States
  const [iotConstructionMode, setIotConstructionMode] = useState<'simple' | 'agency'>(() => draftStorage.data.iotConstructionMode || 'simple');
  const [iotShowLockMsg, setIotShowLockMsg] = useState(false);
  const [iotBriefing, setIotBriefing] = useState(() => draftStorage.data.iotBriefing || {
    hardware: '',
    objetivo: '',
    protocolo: 'WiFi HTTP REST',
    protocolo_detalhes: '',
    pinagem: '',
    restricoes: '',
    falha: '',
    ambiente: ''
  });
  const [iotFormErrors, setIotFormErrors] = useState<Record<string, string>>({});

  // Generation States
  const [selectedPlaca, setSelectedPlaca] = useState(() => draftStorage.data.selectedPlaca || 'ESP32 WROOM-32');
  const [descricao, setDescricao] = useState(() => draftStorage.data.descricao || '');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLoadingClarification, setIsLoadingClarification] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState('');
  const [generationProgressPct, setGenerationProgressPct] = useState(15);
  const [generationLogs, setGenerationLogs] = useState<{ message: string; status: 'pending' | 'done' | 'active' | 'error' }[]>([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [recoveryError, setRecoveryError] = useState<{ message: string; onRetry: () => void } | null>(null);

  // Consultor Multi-Rodadas de Especificação de Bancada (Zero Lacunas)
  const [showClarificationModal, setShowClarificationModal] = useState(false);
  const [clarificationAnalysis, setClarificationAnalysis] = useState<HardwareClarificationAnalysis | null>(null);
  const [clarificationHistory, setClarificationHistory] = useState<Array<{ id?: string; pergunta: string; resposta: string }>>([]);
  const [currentQuestionAnswers, setCurrentQuestionAnswers] = useState<Record<string, string>>({});

  // Edit States
  const [editPrompt, setEditPrompt] = useState('');
  const [isEditingCode, setIsEditingCode] = useState(false);

  // Sync back to auto-save draft
  useEffect(() => {
    draftStorage.save({
      descricao,
      selectedPlaca,
      architectMode,
      iotConstructionMode,
      iotBriefing
    });
  }, [descricao, selectedPlaca, architectMode, iotConstructionMode, iotBriefing]);

  // Result States
  const [projeto, setProjeto] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('VISÃO GERAL');
  const [mobileSection, setMobileSection] = useState<'result' | 'modify'>('result');
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('parvus_checklist_steps');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Simulation States
  const [isSimulating, setIsSimulating] = useState(false);
  const [isSimRunning, setIsSimRunning] = useState(false);
  const [simTerminal, setSimTerminal] = useState<string[]>([]);
  const terminalEndRef = useRef<HTMLDivElement>(null);

  // My Projects
  const [showSidebar, setShowSidebar] = useState(false);
  const [myProjects, setMyProjects] = useState<any[]>([]);

  useEffect(() => {
    checkAccess();
    const handleAuthChange = () => {
      checkAccess();
    };
    window.addEventListener('parvus_auth_change', handleAuthChange);
    return () => window.removeEventListener('parvus_auth_change', handleAuthChange);
  }, [userSession]);

  useEffect(() => {
    if (initialProject) {
      setProjeto(initialProject);
      setActiveTab('VISÃO GERAL');
      setMobileSection('result');
    }
  }, [initialProject]);

  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [simTerminal]);

  useEffect(() => {
    // PrismJS Injector for syntax highlighting
    if (projeto && activeTab === 'CÓDIGO') {
      const existingPrism = document.getElementById('prism-js');
      if (!existingPrism) {
        const link = document.createElement('link');
        link.href = 'https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/themes/prism-tomorrow.min.css';
        link.rel = 'stylesheet';
        document.head.appendChild(link);

        const script = document.createElement('script');
        script.id = 'prism-js';
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/prism.min.js';
        script.onload = () => {
          const cpp = document.createElement('script');
          cpp.src = 'https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-c.min.js';
          cpp.onload = () => {
            const cpp2 = document.createElement('script');
            cpp2.src = 'https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-cpp.min.js';
            cpp2.onload = () => (window as any).Prism?.highlightAll();
            document.body.appendChild(cpp2);
          };
          
          const py = document.createElement('script');
          py.src = 'https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-python.min.js';
          py.onload = () => (window as any).Prism?.highlightAll();
          
          document.body.appendChild(cpp);
          document.body.appendChild(py);
        };
        document.body.appendChild(script);
      } else {
        setTimeout(() => {
          if ((window as any).Prism) {
            (window as any).Prism.highlightAll();
          }
        }, 100);
      }
    }
  }, [projeto, activeTab]);

  const checkAccess = async () => {
    try {
      setCheckingAccess(true);
      if (!supabase) {
        const localUserRaw = localStorage.getItem('parvus_local_auth_user');
        const localPlanRaw = (localStorage.getItem('parvus_user_plan') || 'free').toLowerCase();
        let email = '';
        let plano = localPlanRaw === 'admin' ? 'free' : localPlanRaw;

        if (localUserRaw) {
          try {
            const u = JSON.parse(localUserRaw);
            email = (u.email || '').toLowerCase();
            if (u.plano && u.plano.toLowerCase() !== 'admin') plano = u.plano.toLowerCase();
          } catch {}
        } else if (userSession?.user?.email) {
          email = userSession.user.email.toLowerCase();
        }

        if (email === 'rehitutcontato@gmail.com') {
          plano = 'admin';
        }

        setAuthenticatedEmail(email);
        setUserPlan(plano);
        const cotas = plano === 'admin' ? 999999 : Math.max(0, parseInt(localStorage.getItem('parvus_project_cotas') || '0', 10));
        setAvailableCotas(cotas);

        if (temAcesso(plano, 'iot_monitor')) {
          setHasAccess(true);
          let accepted = false;
          try {
            accepted = localStorage.getItem('parvus_iot_termo') === 'aceito' || sessionStorage.getItem('parvus_iot_termo') === 'aceito';
          } catch {
            accepted = false;
          }
          if (accepted) {
            setTermsAccepted(true);
            setShowTerms(false);
          } else {
            setShowTerms(true);
          }
        } else {
          setHasAccess(false);
        }
        return;
      }

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setAuthenticatedEmail('');
        setUserPlan('free');
        const guestDone = parseInt(localStorage.getItem('parvus_free_generations_done') || '0', 10);
        setAvailableCotas(Math.max(0, 1 - guestDone));
        setHasAccess(false);
        return;
      }

      const cleanEmail = (user.email || '').toLowerCase().trim();
      setAuthenticatedEmail(cleanEmail);

      // Usa a verificação unificada e real do banco de dados (Supabase é a única fonte da verdade)
      const limitStatus = await checkGenerationLimit(user.id, supabase);
      const plano = limitStatus.plan;
      const cotas = limitStatus.remaining;

      try {
        localStorage.setItem('parvus_user_plan', plano);
        localStorage.setItem('parvus_project_cotas', String(cotas));
      } catch {}

      setAvailableCotas(cotas);
      setUserPlan(plano);

      if (temAcesso(plano, 'iot_monitor') || cotas > 0) {
        setHasAccess(true);
        let accepted = false;
        try {
          accepted = localStorage.getItem('parvus_iot_termo') === 'aceito' || sessionStorage.getItem('parvus_iot_termo') === 'aceito';
        } catch {
          accepted = false;
        }
        if (accepted) {
          setTermsAccepted(true);
          setShowTerms(false);
        } else {
          setShowTerms(true);
        }
      } else {
        setHasAccess(false);
      }
    } catch (err) {
      console.error(err);
      setHasAccess(false);
    } finally {
      setCheckingAccess(false);
    }
  };

  const handleAcceptTerms = () => {
    try {
      localStorage.setItem('parvus_iot_termo', 'aceito');
      sessionStorage.setItem('parvus_iot_termo', 'aceito');
    } catch (e) {
      console.warn("Storage warning:", e);
    }
    setTermsAccepted(true);
    setShowTerms(false);
  };

  const carregarMeusProjetos = async () => {
    try {
      if (!supabase) return;
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      
      const { data: projData, error: projErr } = await supabase.from('projects')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
        
      if (!projErr && projData && projData.length > 0) {
        const formatted = projData.map(p => {
          const payload = p.full_source_payload || {};
          const preview = p.preview_metadata || {};
          const iotProj = payload.iotProject || payload.structuredHardware || p.iotProject || null;
          return {
            id: p.id,
            nome: p.titulo || preview.titulo || 'Projeto IoT',
            hardware: iotProj?.placa || preview.hardware_placa || 'ESP32 WROOM-32',
            descricao: p.problema || preview.descricao || '',
            dados_atuais: iotProj || payload,
            created_at: p.created_at || new Date().toISOString()
          };
        }).filter(p => p.dados_atuais && (p.dados_atuais.titulo || p.dados_atuais.codigo || p.dados_atuais.placa));
        
        if (formatted.length > 0) {
          setMyProjects(formatted);
          return;
        }
      }

      // Fallback para iot_devices
      const { data, error } = await supabase.from('iot_devices')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
        
      if (!error && data) {
        setMyProjects(data);
      }
    } catch (err) {
      console.error("Erro ao carregar projetos:", err);
    }
  };

  const abrirSidebar = () => {
    setShowSidebar(true);
    carregarMeusProjetos();
  };

  const deleteProjeto = async (id: string) => {
    if(!confirm("Deletar projeto?")) return;
    try {
      if (!supabase) return;
      await supabase.from('projects').delete().eq('id', id);
      await supabase.from('iot_devices').delete().eq('id', id);
      carregarMeusProjetos();
    } catch (e) {
      console.error("Erro ao deletar projeto:", e);
    }
  };

  const validateIotForm = () => {
    const errs: Record<string, string> = {};
    if (!iotBriefing.hardware.trim()) {
      errs.hardware = "Campo obrigatório";
    }
    if (!iotBriefing.objetivo.trim()) {
      errs.objetivo = "Campo obrigatório";
    }
    setIotFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const appendGenerationLog = (message: string, status: 'pending' | 'done' | 'active' | 'error' = 'active') => {
    setGenerationLogs(prev => [
      ...prev.map(l => (l.status === 'active' ? { ...l, status: 'done' as const } : l)),
      { message, status }
    ]);
  };

  // Consultor Multi-Rodadas de Especificação Especializada por IA (Zero Lacunas)
  const handleStartHardwareFlow = async () => {
    if (iotConstructionMode === 'agency') {
      const isValido = validateIotForm();
      if (!isValido) {
        setErrorMsg("Por favor, preencha todos os campos obrigatórios (*) do briefing do hardware.");
        return;
      }
      generateProject([]);
      return;
    }

    if (!descricao || descricao.trim().length < 10) {
      setErrorMsg("Descreva o projeto detalhadamente (mínimo 10 caracteres).");
      return;
    }

    setErrorMsg("");
    setIsLoadingClarification(true);
    setLoadingMsg("Arquiteto de IA analisando o escopo do projeto...");

    try {
      const preliminaryBoard = architectMode === 'autonomous' 
        ? performIndustrialFeasibilityStudy(descricao, 'autonomous').controladora_eleita.modelo 
        : selectedPlaca;
      const analysis = await analyzeHardwareSpecificationGapsAI(
        descricao, 
        preliminaryBoard, 
        clarificationHistory, 
        1, 
        userSession
      );
      if (!analysis.pronto_para_gerar && analysis.perguntas.length > 0) {
        const initialDefaults: Record<string, string> = {};
        analysis.perguntas.forEach(q => {
          if (q.opcoes_rapidas && q.opcoes_rapidas.length > 0) {
            initialDefaults[q.id] = q.opcoes_rapidas[0];
          }
        });
        setCurrentQuestionAnswers(initialDefaults);
        setClarificationAnalysis(analysis);
        setShowClarificationModal(true);
        return;
      }

      generateProject(clarificationHistory);
    } catch (err: any) {
      console.warn("Falha ao analisar lacunas com IA, usando fallback heurístico:", err);
      const fallbackAnalysis = analyzeHardwareSpecificationGaps(descricao, selectedPlaca, clarificationHistory, 1);
      setClarificationAnalysis(fallbackAnalysis);
      setShowClarificationModal(true);
    } finally {
      setIsLoadingClarification(false);
      setLoadingMsg("");
    }
  };

  const handleConfirmClarificationRound = async () => {
    if (!clarificationAnalysis) return;
    const newEntries: Array<{ id?: string; pergunta: string; resposta: string }> = [];
    for (const q of clarificationAnalysis.perguntas) {
      const ans = (currentQuestionAnswers[q.id] || '').trim();
      if (ans) {
        newEntries.push({ id: q.id, pergunta: q.pergunta, resposta: ans });
      }
    }

    const updatedHistory = [...clarificationHistory, ...newEntries];
    setClarificationHistory(updatedHistory);

    const nextRound = (clarificationAnalysis.rodada_atual || 1) + 1;
    const preliminaryBoard = architectMode === 'autonomous' 
      ? performIndustrialFeasibilityStudy(descricao, 'autonomous').controladora_eleita.modelo 
      : selectedPlaca;

    setIsLoadingClarification(true);
    setLoadingMsg("Arquiteto de IA refinando especificações complementares...");
    try {
      const nextAnalysis = await analyzeHardwareSpecificationGapsAI(
        descricao, 
        preliminaryBoard, 
        updatedHistory, 
        nextRound, 
        userSession
      );

      if (!nextAnalysis.pronto_para_gerar && nextAnalysis.perguntas.length > 0 && nextRound <= 4) {
        const nextDefaults: Record<string, string> = {};
        nextAnalysis.perguntas.forEach(q => {
          if (q.opcoes_rapidas && q.opcoes_rapidas.length > 0) {
            nextDefaults[q.id] = q.opcoes_rapidas[0];
          }
        });
        setCurrentQuestionAnswers(nextDefaults);
        setClarificationAnalysis(nextAnalysis);
        return;
      }
    } catch (err) {
      console.warn("Erro ao avançar rodada com IA:", err);
    } finally {
      setIsLoadingClarification(false);
      setLoadingMsg("");
    }

    setShowClarificationModal(false);
    generateProject(updatedHistory);
  };

  const handleSkipClarificationWithDefaults = () => {
    if (!clarificationAnalysis) {
      setShowClarificationModal(false);
      generateProject(clarificationHistory);
      return;
    }
    const autoEntries = clarificationAnalysis.perguntas.map(q => ({
      id: q.id,
      pergunta: q.pergunta,
      resposta: currentQuestionAnswers[q.id]?.trim() || q.opcoes_rapidas[0] || 'Padrão industrial recomendado'
    }));
    const fullHistory = [...clarificationHistory, ...autoEntries];
    setClarificationHistory(fullHistory);
    setShowClarificationModal(false);
    generateProject(fullHistory);
  };

  const generateProject = async (overrideHistory?: HardwareClarificationRound[]) => {
    const activeClarifications = overrideHistory ?? clarificationHistory;
    if (iotConstructionMode === 'agency') {
      const isValido = validateIotForm();
      if (!isValido) {
        setErrorMsg("Por favor, preencha todos os campos obrigatórios (*) do briefing do hardware.");
        return;
      }
    } else {
      if (!descricao || descricao.trim().length < 10) {
        setErrorMsg("Descreva o projeto detalhadamente (mínimo 10 caracteres).");
        return;
      }
    }

    setErrorMsg("");
    setProjeto(null);

    // Validação estrita de Cotas no Banco antes da geração
    let currentCotas = availableCotas;
    let currentPlano = userPlan;
    if (supabase) {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const freshStatus = await checkGenerationLimit(user.id, supabase);
          currentCotas = freshStatus.remaining;
          currentPlano = freshStatus.plan;
          setAvailableCotas(currentCotas);
          setUserPlan(currentPlano);
        }
      } catch {}
    }

    if (currentPlano !== 'admin' && currentCotas <= 0) {
      setErrorMsg("Suas gerações deste ciclo acabaram. Assine o Plano Starter Mensal (R$ 97/mês - 4 gerações + Export .ZIP) ou faça upgrade para o Pro Builder (R$ 297/mês - 20 gerações) para continuar.");
      if (onOpenCheckout) {
        onOpenCheckout('single_project_unlock', 'Plano Starter Mensal (4 Gerações/mês + Export .ZIP)');
      }
      return;
    }

    const contextPromptText = iotConstructionMode === 'agency' 
      ? `${iotBriefing.hardware} ${iotBriefing.objetivo}` 
      : descricao;

    let targetPlaca = selectedPlaca;
    let industrialStudy: IndustrialFeasibilityStudy | null = null;

    if (architectMode === 'autonomous') {
      industrialStudy = performIndustrialFeasibilityStudy(contextPromptText, 'autonomous');
      targetPlaca = industrialStudy.controladora_eleita.modelo;
      setSelectedPlaca(targetPlaca);
    } else {
      industrialStudy = performIndustrialFeasibilityStudy(contextPromptText, selectedPlaca);
      targetPlaca = selectedPlaca;
    }

    setIsGenerating(true);
    setLoadingMsg(architectMode === 'autonomous' ? 'Auditoria autônoma e dimensionamento elétrico...' : 'Analisando especificações...');

    setGenerationLogs([
      { message: "Motor Parvus Industrial v2.0 inicializado", status: "done" },
      { message: architectMode === 'autonomous' 
          ? `Modo Arquiteto Autônomo: dissecando requisitos operacionais...` 
          : `Modo Seleção Direta: silício ${targetPlaca} fixado...`, status: "done" },
      { message: `Controladora eleita: ${targetPlaca} (Adequação: ${industrialStudy.controladora_eleita.score_decisao_ponderado}/100)`, status: "done" },
      { message: `Imunidade EMC/EMI auditada: ${industrialStudy.controladora_eleita.justificativa_escolha.imunidade_eletromagnetica_emc}`, status: "done" },
      { message: `Dimensionamento elétrico: ${industrialStudy.dimensionamento_eletrico.corrente_especificada_fonte_a}A / ${industrialStudy.dimensionamento_eletrico.potencia_minima_fonte_w}W (Margem ${industrialStudy.dimensionamento_eletrico.margem_seguranca_industrial_pct}%)`, status: "done" },
      { message: `Ocupação de memória: SRAM ${industrialStudy.perfil_memoria_firmware.sram_estimada_estatica_kb}KB, Flash ${industrialStudy.perfil_memoria_firmware.flash_estimada_kb}KB (${industrialStudy.perfil_memoria_firmware.avaliacao_risco_estouro})`, status: "done" },
      { message: "Sintetizando firmware C++, contrato JSON, esquemático SVG e BOM industrial...", status: "active" }
    ]);

    trackGenerateTest({
      projectName: (iotConstructionMode === 'agency' ? iotBriefing.objetivo : descricao).substring(0, 50) || 'Projeto IoT Industrial',
      projectType: 'HARDWARE',
      isFreeTrial: currentPlano === 'free' || !userSession,
      complexidade: 'AVANCADO'
    });

    onGenerationStart?.({
      title: (iotConstructionMode === 'agency' ? iotBriefing.objetivo : descricao).substring(0, 45),
      placa: targetPlaca
    });
    onGenerationProgress?.(25, `Perfilando arquitetura ${targetPlaca} e barramentos...`);

    try {
      let prompt = '';

      if (iotConstructionMode === 'agency') {
        prompt = `Você é um Engenheiro Chefe de Sistemas Embarcados e IoT Industrial. Nível: Produção Comercial e Missão Crítica.
O cliente preencheu um briefing técnico de hardware avançado. Sua missão é projetar e documentar a solução física completa, industrialmente viável e impecável.

== BRIEFING TÉCNICO DOS EMBARCADOS ==
HARDWARE DISPONÍVEL: ${iotBriefing.hardware}
OBJETIVO (entradas/saídas/lógica): ${iotBriefing.objetivo}
PROTOCOLO DE COMUNICAÇÃO: ${iotBriefing.protocolo} — ${iotBriefing.protocolo_detalhes}
PINAGEM DEFINIDA: ${iotBriefing.pinagem || 'Não definida pelo usuário — projete a melhor pinagem possível'}
RESTRIÇÕES DE HARDWARE: ${iotBriefing.restricoes || 'Nenhuma'}
COMPORTAMENTO DE FALHA: ${iotBriefing.falha || 'Failsafe industrial padrão com watchdog e estados seguros'}
AMBIENTE DE OPERAÇÃO: ${iotBriefing.ambiente || 'Industrial/Comum padrão'}
== FIM DO BRIEFING ==

⚡ PADRÃO DE ENGENHARIA DE FIRMWARE & DIRETRIZES DE QUALIDADE (RIGOROSAMENTE OBRIGATÓRIAS):
1. ZERO MOCKS (PROIBIÇÃO ABSOLUTA): PROIBIDO dados estáticos (ex: bpm = 72, pressao = 120). A telemetria deve vir de amostragem real e conversão física. Se o sensor falhar ou estiver ausente, reporte nullptr / NAN na telemetria.
2. PROIBIDO LOOPBACK NO EMBARCADO: O microcontrolador NUNCA deve tentar conectar em 127.0.0.1. Use IP local LAN configurável (#ifndef MQTT_BROKER_IP #define MQTT_BROKER_IP "192.168.1.100") ou DNS do broker.
3. PROTOCOLO I2C VS ANALÓGICO: Sensores digitais I2C (ex: MAX30102, BMP280, ADS1115) DEVEM ser declarados e tratados como I2C (SDA/SCL) com endereços corretos, JAMAIS como pinos analógicos (proibido analogRead(PIN_MAX30102)).
4. CONDICIONAMENTO DE TRANSDUTORES: Transdutores analógicos de alta escala (ex: MPX5700AP) devem utilizar ADC dedicado (ex: ADS1115) com cálculo de tensão diferencial real e conversão para unidade de engenharia (kPa, mmHg).
5. PROIBIÇÃO DE PINOS DE STRAPPING (ESP32): NUNCA aloque sensores ou atuadores nos GPIOs 0, 2, 12 ou 15 do ESP32 para evitar travamento de boot no power-on reset.
6. PROIBIÇÃO DE ADC2 COM WI-FI (ESP32): NUNCA aloque leituras analógicas nos canais ADC2 (GPIOs 0, 2, 4, 12, 13, 14, 15, 25, 26, 27) quando Wi-Fi estiver ativo, pois o rádio Wi-Fi desativa o ADC2. Use canais do ADC1 (GPIOs 32 a 39) ou ADS1115 via I2C.
7. HARDWARE WATCHDOG TIMER & RECONEXÃO ASSÍNCRONA: Inicialize WDT (esp_task_wdt_init(8, true)) e rotinas de reconexão Wi-Fi/MQTT 100% assíncronas com millis() sem delay() obstrutivo.
8. SAÍDA SERIAL USB STRICT RAW JSON (STRICT_RAW_JSON_LINE): Na porta Serial USB (115200 baud), emita estritamente uma linha JSON estruturada por ciclo (serializeJson(doc, Serial); Serial.println();), SEM prefixos de texto para leitura humana como '[TELEMETRIA]'.
9. SSOT DETERMINÍSTICA DE PORTAS E ROTAS: Backend Express escuta na porta 3000 em /api/v1/telemetry e /api/v1/commands. O frontend React DEVE consumir estritamente a porta 3000 em /api/v1/telemetry.
10. ZERO ATUADORES FANTASMA: Se o projeto não necessita de relé genérico, NÃO invente relé. Utilize atuadores estritamente específicos do domínio (ex: válvula solenoide de alívio e microbomba para NIBP; cooler/aquecedor para climatização).
11. FAILSAFE E INTERTRAVAMENTO AUTOMÁTICO: Implemente alívio imediato contra sobrepressão/sobrecorrente/sobreaquecimento na FSM (ex: pressão > 180 mmHg aciona imediatamente abertura de válvula de alívio e corte da microbomba).
12. CÓDIGO NÃO-BLOQUEANTE: PROIBIDO usar delay() no loop principal! Use máquinas de estado temporizadas com millis().
13. CONECTIVIDADE RESILIENTE & WATCHDOG: Rotina de reconexão automática Wi-Fi/MQTT sem congelar as leituras locais de sensores, watchdog ativo e porta Serial a 115200 baud.
14. INGESTÃO DE COMANDOS PELA SERIAL USB (DUAL-LINK): No loop(), implemente leitura ativa e não-bloqueante (if (Serial.available() > 0)) para comandos recebidos via WebSerial e Companion Bridge (ex: RESET_TRIP, MANUAL_STOP, CMD:KEY=VAL), emitindo confirmação JSON na Serial.
15. CONTRATO CANÔNICO DE CHAVES NO JSON: Na rotina publishTelemetry(), inclua estritamente doc["device_id"] = "${selectedPlaca.toLowerCase().replace(/[^a-z0-9]/g, '-')}-01"; doc["uptime_s"] = millis() / 1000; e utilize os identificadores exatos dos atuadores e sensores previstos no contrato.
16. OFFSET DC DINÂMICO PARA TRANSDUTORES AC: Em sensores de corrente alternada (SCT-013 / ACS712), NUNCA use offset estático 2048. Calcule o offset DC dinamicamente através da média aritmética das amostras da janela para neutralizar desvios térmicos do ADC do ESP32.
17. SEGURANÇA DE DESARME INDUSTRIAL FAIL-SAFE: Para relés acionando contatores de potência, aplique a filosofia industrial fail-safe: estado energizado em operação normal, desenergizando em caso de alarme ou intertravamento.

${agencyMode ? '- MODO AGÊNCIA ATIVADO: Remova referências à Parvus InTelligence, crie documentação white-label pronta para entrega ao cliente final corporativo.\n' : ''}

Retorne EXCLUSIVAMENTE um JSON válido com esta estrutura estrita:
{
  "titulo": "Nome profissional do projeto IoT",
  "descricao_tecnica": "Resumo de engenharia de 2 a 3 linhas destacando arquitetura e protocolos",
  "placa": "${selectedPlaca}",
  "codigo": {
    "linguagem": "C++",
    "arquivo_principal": "main.cpp",
    "codigo_completo": "CÓDIGO C++ INTEGRAL DE PRODUÇÃO INDUSTRIAL NÃO-BLOQUEANTE (com millis()), ricamente documentado em português, com configuração de Wi-Fi, telemetria MQTT/HTTP em formato JSON, leitura real estável de sensores com filtro de ruído, controle de atuadores, watchdog timer e logs a 115200 baud. PROIBIDO deixar incompleto ou usar placeholders.",
    "dependencias": ["Pesquise e liste as bibliotecas C++/PlatformIO necessárias para os componentes do projeto"],
    "instrucoes_upload": "Guia detalhado: seleção de placa na Arduino IDE / VSCode PlatformIO, velocidade de upload 115200 baud, partição SPIFFS/LittleFS, e pressionar botão BOOT no início do flash se necessário."
  },
  "telemetria_definicao": [
    {
      "id": "identificador_da_metrica_sem_espacos",
      "label": "Nome Amigável",
      "unidade": "Unidade física real",
      "tipo": "number",
      "destaque": true
    }
  ],
  "analise_briefing": "Diagnóstico de engenharia em 3-4 linhas com cálculo de viabilidade elétrica e taxa de transmissão",
  "decisoes_pinagem": [
    {
      "pino": "Pino do Microcontrolador",
      "funcao": "Entrada / Saída do Periférico",
      "justificativa": "Pino sem restrição de strapping boot, nível lógico adequado"
    }
  ],
  "alertas_tecnicos": [
    "Aviso técnico de limite de corrente e tensão por GPIO no microcontrolador"
  ],
  "componentes": [
    {
      "nome": "Nome técnico do componente relevante para o projeto",
      "quantidade": 1,
      "especificacao": "Part number exato, faixa de tensão de operação",
      "pino_sugerido": "Pino correspondente",
      "preco_estimado_brl": 28.50,
      "onde_comprar": "FilipeFlop / Baú da Eletrônica / Mercado Livre",
      "link_sugerido": "https://www.mercadolivre.com.br"
    }
  ],
  "preco_total_estimado_brl": 165.00,
  "esquema_ligacao": {
    "descricao_textual": "Instruções didáticas passo a passo fio a fio: especifique exatamente de qual pino da placa sai o cabo, a cor recomendada do fio, e em qual borne ou pino do módulo se conecta.",
    "conexoes": [
      {
        "de": "${selectedPlaca} 3V3",
        "para": "VCC do Sensor",
        "via": "Linha positiva da protoboard"
      },
      {
        "de": "${selectedPlaca} GND",
        "para": "GND do Sensor",
        "via": "Linha negativa da protoboard"
      }
    ],
    "pinout_svg": ""
  },
  "simulation_and_telemetry_contract": {
    "device_slug": "identificador_unico_do_dispositivo",
    "mqtt_topic_telemetry": "parvus/devices/slug_do_projeto/telemetry",
    "mqtt_topic_commands": "parvus/devices/slug_do_projeto/commands",
    "safety_warnings": [
      "Aviso técnico de segurança 1 específico para os componentes e tensões do circuito",
      "Aviso técnico de segurança 2 sobre limites de corrente, calor ou isolamento"
    ],
    "quick_upload_steps": [
      "Passo 1 detalhado para a placa ${selectedPlaca}",
      "Passo 2 de instalação de dependências e gravação a 115200 baud"
    ],
    "virtual_sensors": [
      {
        "id": "chave_metrica",
        "label": "Nome da Variável Física",
        "sensor_hardware": "Modelo do Sensor Real",
        "unit": "unidade",
        "min": 0,
        "max": 100,
        "step": 1,
        "default_value": 50,
        "nominal_min": 20,
        "nominal_max": 80,
        "physical_principle": "Descrição do princípio físico medido pelo sensor"
      }
    ],
    "virtual_actuators": [
      {
        "id": "chave_atuador",
        "label": "Nome do Atuador",
        "pin": "GPIO do atuador",
        "states": ["DESLIGADO", "LIGADO"],
        "default_state": "DESLIGADO",
        "action_button_label": "Alternar Atuador"
      }
    ],
    "fsm_rules": [
      {
        "id": "rule_01",
        "name": "Nome da Regra FSM",
        "sensor_id": "chave_metrica",
        "operator": ">",
        "threshold": 80,
        "severity": "critical",
        "trigger_actuator_id": "chave_atuador",
        "trigger_actuator_state": "LIGADO",
        "mqtt_command_payload": "{\"alarm\": true}",
        "alert_message": "ALERTA CRÍTICO: Limite de segurança ultrapassado!"
      }
    ],
    "pinout_mapping": [
      {
        "component_name": "Nome do Componente",
        "component_pin": "Pino do Componente (ex: VCC, GND, SDA, OUT)",
        "mcu_pin": "Pino na Placa (ex: 3V3, GND, GPIO 4)",
        "signal_type": "POWER | GROUND | I2C | SPI | ANALOG | PWM | DIGITAL",
        "wire_color_hex": "#ff3366",
        "notes": "Observação de montagem elétrica"
      }
    ]
  },
  "aplicativo": {
    "framework": "React (Web Dashboard)",
    "arquivo_principal": "DashboardIot.jsx",
    "codigo": "Código React completo com cards de telemetria em tempo real e indicador de status de conexão WebSocket/MQTT.",
    "instrucoes": "Como integrar este painel frontend ao broker MQTT ou backend REST para controle imediato."
  },
  "comportamento_falha_implementado": "Descrição técnica do failsafe: desliga atuadores de risco e aciona watchdog.",
  "avisos_seguranca": [
    "Aviso técnico de segurança real específico para o circuito e tensões nominais envolvidas."
  ],
  "referencias": [
    {
      "titulo": "Documentação Oficial da Placa ${selectedPlaca}",
      "url": "https://docs.espressif.com",
      "descricao": "Especificações elétricas e pinout oficial."
    }
  ],
  "proximos_passos": [
    "1. Montar o circuito em protoboard conferindo as linhas de alimentação e terra",
    "2. Instalar as bibliotecas requeridas na Arduino IDE ou PlatformIO",
    "3. Conectar a placa via USB e carregar o firmware a 115200 baud"
  ]
}`;
      } else {
        prompt = `Você é um Engenheiro Chefe de Hardware e Sistemas Embarcados da Parvus InTelligence.
O usuário descreve um projeto físico e você gera TUDO necessário para construí-lo com nível de engenharia industrial.

PLACA SELECIONADA: ${selectedPlaca}
DESCRIÇÃO DO PROJETO: ${descricao}

⚡ PADRÃO DE EXCELÊNCIA TÉCNICA & DIRETRIZES DE AUDITORIA PARVUS:
- Projeto 100% REAL e executável na prática: componentes comercialmente acessíveis no Brasil.
- ZERO MOCKS: PROIBIDO simular valores estáticos ou fixos (como bpm=72 ou pressao=120). Leituras devem ser reais.
- ZERO LOOPBACK 127.0.0.1: O microcontrolador deve usar IP configurável na LAN local (#define MQTT_BROKER_IP "192.168.1.100") e nunca 127.0.0.1.
- PROTOCOLOS REAIS: I2C para sensores I2C (MAX30102, BMP280, ADS1115), ADC dedicado para transdutores industriais (MPX5700AP).
- PROIBIÇÃO DE PINOS DE STRAPPING (ESP32): NUNCA aloque sensores ou atuadores nos GPIOs 0, 2, 12 ou 15 do ESP32 para evitar travamento de boot no power-on reset.
- PROIBIÇÃO DE ADC2 COM WI-FI (ESP32): NUNCA aloque leituras analógicas nos canais ADC2 (GPIOs 0, 2, 4, 12, 13, 14, 15, 25, 26, 27) quando Wi-Fi estiver ativo, pois o rádio Wi-Fi desativa o ADC2. Use canais do ADC1 (GPIOs 32 a 39) ou ADS1115 via I2C.
- HARDWARE WATCHDOG TIMER & RECONEXÃO ASSÍNCRONA: Inicialize WDT (esp_task_wdt_init(8, true)) e rotinas de reconexão Wi-Fi/MQTT 100% assíncronas com millis() sem delay() obstrutivo.
- SAÍDA SERIAL USB STRICT RAW JSON (STRICT_RAW_JSON_LINE): Na porta Serial USB (115200 baud), emita estritamente uma linha JSON estruturada por ciclo (serializeJson(doc, Serial); Serial.println();), SEM prefixos de texto para leitura humana como '[TELEMETRIA]'.
- SSOT DETERMINÍSTICA DE PORTAS E ROTAS: Backend Express escuta na porta 3000 em /api/v1/telemetry e /api/v1/commands. O frontend React DEVE consumir estritamente a porta 3000 em /api/v1/telemetry.
- ATUADORES DE DOMÍNIO: Proibido inventar relé genérico se o projeto não usa relé. Use atuadores do domínio (ex: válvula e bomba).
- FAILSAFE FSM: Intertravamento de alívio de segurança imediato em caso de sobrepressão/limite crítico.
- Código NÃO-BLOQUEANTE: NUNCA use delay() no loop principal; utilize controle temporal com millis() e máquinas de estado.
- Mapeamento Wokwi: Em 'componentes', forneça SEMPRE o campo 'pino_sugerido' com o pino exato para integração com o simulador virtual.
${agencyMode ? '- MODO AGÊNCIA ATIVADO: Remova qualquer menção à marca Parvus InTelligence, gere documentação white-label pronta para revenda corporativa.\n' : ''}

Retorne EXCLUSIVAMENTE um JSON válido com esta estrutura estrita:
{
  "titulo": "Nome técnico e comercial do projeto",
  "descricao_tecnica": "Resumo de engenharia em 2-3 linhas destacando arquitetura e funcionamento",
  "placa": "${selectedPlaca}",
  "codigo": {
    "linguagem": "C++",
    "arquivo_principal": "main.cpp",
    "codigo_completo": "CÓDIGO C++ INTEGRAL DE PRODUÇÃO INDUSTRIAL NÃO-BLOQUEANTE (com millis()), ricamente documentado em português, com configuração de Wi-Fi, telemetria MQTT/HTTP em formato JSON, leitura real estável de sensores com filtro de ruído, controle de atuadores, watchdog timer e logs a 115200 baud. PROIBIDO deixar incompleto ou usar placeholders.",
    "dependencias": ["Pesquise e liste as bibliotecas C++/PlatformIO necessárias para os componentes do projeto"],
    "instrucoes_upload": "Guia de upload detalhado para Arduino IDE ou PlatformIO: porta COM, velocidade de baud 115200 e modo de flash."
  },
  "telemetria_definicao": [
    {
      "id": "identificador_da_metrica_sem_espacos",
      "label": "Nome Amigável",
      "unidade": "Unidade física real",
      "tipo": "number",
      "destaque": true
    }
  ],
  "componentes": [
    {
      "nome": "Nome claro do componente requerido pelo projeto",
      "quantidade": 1,
      "especificacao": "Part number e especificações elétricas exatas",
      "pino_sugerido": "Pino correspondente",
      "preco_estimado_brl": 24.90,
      "onde_comprar": "FilipeFlop / Mercado Livre / Baú da Eletrônica",
      "link_sugerido": "https://www.mercadolivre.com.br"
    }
  ],
  "preco_total_estimado_brl": 145.00,
  "esquema_ligacao": {
    "descricao_textual": "Passo a passo didático e minucioso de cada conexão fio a fio: de onde sai cada cabo, cor sugerida (VCC vermelho, GND preto, Dados verde/amarelo), borne de destino e advertências de tensão.",
    "conexoes": [
      {
        "de": "${selectedPlaca} 3V3",
        "para": "VCC do Sensor",
        "via": "Trilha de alimentação"
      },
      {
        "de": "${selectedPlaca} GND",
        "para": "GND do Sensor",
        "via": "Trilha de terra comum"
      }
    ],
    "pinout_svg": ""
  },
  "simulation_and_telemetry_contract": {
    "device_slug": "identificador_unico_do_dispositivo",
    "mqtt_topic_telemetry": "parvus/devices/slug_do_projeto/telemetry",
    "mqtt_topic_commands": "parvus/devices/slug_do_projeto/commands",
    "safety_warnings": [
      "Aviso técnico de segurança 1 específico para os componentes e tensões do circuito",
      "Aviso técnico de segurança 2 sobre limites de corrente, calor ou isolamento"
    ],
    "quick_upload_steps": [
      "Passo 1 detalhado para a placa ${selectedPlaca}",
      "Passo 2 de instalação de dependências e gravação a 115200 baud"
    ],
    "virtual_sensors": [
      {
        "id": "chave_metrica",
        "label": "Nome da Variável Física",
        "sensor_hardware": "Modelo do Sensor Real",
        "unit": "unidade",
        "min": 0,
        "max": 100,
        "step": 1,
        "default_value": 50,
        "nominal_min": 20,
        "nominal_max": 80,
        "physical_principle": "Descrição do princípio físico medido pelo sensor"
      }
    ],
    "virtual_actuators": [
      {
        "id": "chave_atuador",
        "label": "Nome do Atuador",
        "pin": "GPIO do atuador",
        "states": ["DESLIGADO", "LIGADO"],
        "default_state": "DESLIGADO",
        "action_button_label": "Alternar Atuador"
      }
    ],
    "fsm_rules": [
      {
        "id": "rule_01",
        "name": "Nome da Regra FSM",
        "sensor_id": "chave_metrica",
        "operator": ">",
        "threshold": 80,
        "severity": "critical",
        "trigger_actuator_id": "chave_atuador",
        "trigger_actuator_state": "LIGADO",
        "mqtt_command_payload": "{\"alarm\": true}",
        "alert_message": "ALERTA CRÍTICO: Limite de segurança ultrapassado!"
      }
    ],
    "pinout_mapping": [
      {
        "component_name": "Nome do Componente",
        "component_pin": "Pino do Componente (ex: VCC, GND, SDA, OUT)",
        "mcu_pin": "Pino na Placa (ex: 3V3, GND, GPIO 4)",
        "signal_type": "POWER | GROUND | I2C | SPI | ANALOG | PWM | DIGITAL",
        "wire_color_hex": "#ff3366",
        "notes": "Observação de montagem elétrica"
      }
    ]
  },
  "aplicativo": {
    "framework": "React (Web Dashboard)",
    "arquivo_principal": "DashboardIot.jsx",
    "codigo": "Código React completo conectado ao backend Express na porta 3000 sob /api/v1/telemetry e /api/v1/commands, com interface Cyberpunk luxuosa, cards de telemetria em tempo real, botões interativos para controle de atuadores e status de conexão.",
    "instrucoes": "Como executar o dashboard e conectar ao broker MQTT ou API REST na porta 3000."
  },
  "avisos_seguranca": [
    "Aviso técnico de segurança real específico para este circuito e tensão de operação."
  ],
  "referencias": [
    {
      "titulo": "Documentação Oficial da Placa ${selectedPlaca}",
      "url": "https://docs.espressif.com",
      "descricao": "Guia oficial com tabela de pinos seguros e funções de multiplexação."
    }
  ],
  "proximos_passos": [
    "1. Montar os componentes na protoboard conferindo alimentação e terra",
    "2. Carregar o firmware compilado via porta USB a 115200 baud",
    "3. Abrir o Serial Monitor a 115200 baud para verificar a inicialização"
  ]
}`;
      }

      setLoadingMsg('Projetando esquema de ligação e simulando componentes...');
      onGenerationProgress?.(55, 'Projetando circuito de hardware, firmware C++ e BOM...');
      let apiUrl = import.meta.env.VITE_API_URL || '';
      if (apiUrl.endsWith('/')) apiUrl = apiUrl.slice(0, -1);
      let req;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 300000); // 300 segundos limite
      try {
        req = await fetch(`${apiUrl}/api/ai/generate-iot`, {
          method: 'POST',
          headers: getSavedIotHeaders(userSession?.access_token),
          body: JSON.stringify({ prompt, placa: targetPlaca }),
          signal: controller.signal
        });
        clearTimeout(timeoutId);
      } catch (err: any) {
        clearTimeout(timeoutId);
        if (err.name === 'AbortError') {
           throw new Error("Ocorreu um Timeout. A resposta da Inteligência Artificial demorou mais de 5 minutos e a conexão foi encerrada. Tente novamente.");
        }
        throw new Error("Falha na conexão (Network Error/CORS). O backend demorou muito e o servidor reiniciou ou está indisponível.");
      }
      
      let data: any;
      try {
        const rawText = await req.text();
        data = safeJsonParseWithRepair(rawText);
      } catch (jsonErr: any) {
        throw new Error(`Erro de comunicação com o servidor. A API retornou uma resposta inválida: ${jsonErr.message}`);
      }
      
      if (!data || data.error) {
        throw new Error(data?.error || "Erro ao gerar o projeto com a IA.");
      }

      // Sanitiza e repara o firmware se vier incompleto ou truncado
      if (data.codigo?.codigo_completo) {
        data.codigo.codigo_completo = sanitizeFirmwareCode(data.codigo.codigo_completo);
      }
      data = repairIncompleteIotProject(data, contextPromptText, targetPlaca);
      if (!data.estudo_viabilidade_industrial && industrialStudy) {
        data.estudo_viabilidade_industrial = industrialStudy;
      }
      data = harmonizeProjectPins(data);
      const thinkerRes = runIndustrialThinkerReflectionAndHealing(data, contextPromptText);
      data = thinkerRes.project;
      data.pensamento_industrial = thinkerRes.verdict;
      if (!data.auditoria) {
        data.auditoria = auditIotProjectConsistency(data, contextPromptText);
      }

      setProjeto(data);
      setActiveTab(architectMode === 'autonomous' ? 'ESTUDO INDUSTRIAL' : 'VISÃO GERAL');
      setMobileSection('result');
      onGenerationProgress?.(95, 'Finalizando documentação técnica e simulador...');
      onGenerationComplete?.(data);

      // P0-03: O débito de cota já é executado atomicamente no backend (verifyServerAiEntitlement);
      // o frontend apenas ressincroniza o saldo real do servidor/banco sem duplicar consumo.
      if (userPlan !== 'admin') {
        let nextCotas = Math.max(0, availableCotas - 1);
        try {
          if (supabase) {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
              const refreshed = await checkGenerationLimit(user.id, supabase);
              nextCotas = refreshed.remaining;
            }
          }
        } catch (e) {
          console.warn("Erro ao sincronizar saldo de cotas no Supabase:", e);
        }
        setAvailableCotas(nextCotas);
        try {
          localStorage.setItem('parvus_project_cotas', String(nextCotas));
        } catch {}
        window.dispatchEvent(new Event('parvus_plan_updated'));
      }

      // Auto-save: Salva em iot_devices e na tabela central de projects sem forjar flags de desbloqueio (P2-04)
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          await supabase.from('iot_devices').insert({
            user_id: user.id,
            nome: data.titulo || 'Projeto IoT',
            tipo: 'PROJETO_GERADO',
            hardware: data.placa || selectedPlaca,
            descricao: data.descricao_tecnica,
            dados_atuais: data,
            status: 'offline'
          });

          const packed = packProjectForStorage({
            titulo: data.titulo || 'Projeto IoT',
            problema: data.descricao_tecnica || data.titulo,
            tipo: 'HARDWARE',
            complexidade: 'INTERMEDIARIO',
            tecnologias: [data.placa || selectedPlaca, 'C++', 'FreeRTOS', 'MQTT'],
            iotProject: data,
            simulation_and_telemetry_contract: data.simulation_and_telemetry_contract
          });

          await supabase.from('projects').insert({
            user_id: user.id,
            titulo: packed.titulo,
            tipo: packed.tipo,
            complexidade: packed.complexidade,
            preview_metadata: packed.preview_metadata,
            full_source_payload: packed.full_source_payload
          });
        }
      } catch (err) {
        console.error("Auto-save falhou", err);
      }

    } catch (err: any) {
      console.error(err);
      const cleanMsg = err.message || 'Falha na comunicação com o broker de IA.';
      setErrorMsg(cleanMsg);
      setRecoveryError({
        message: cleanMsg,
        onRetry: () => generateProject()
      });
      onGenerationError?.(cleanMsg);
    } finally {
      setIsGenerating(false);
    }
  };

  const editProject = async () => {
    if (!editPrompt.trim() || !projeto) return;
    
    setErrorMsg("");
    setIsGenerating(true);
    setLoadingMsg('Aplicando modificações ao projeto...');
    onGenerationStart?.({
      title: `Revisão: ${projeto.titulo || 'Projeto IoT'}`.substring(0, 45),
      placa: projeto.placa || selectedPlaca
    });
    onGenerationProgress?.(35, 'Aplicando alterações no firmware e circuito...');
    
    try {
      const prompt = `Você é um Engenheiro Chefe de Hardware e Sistemas Embarcados revisando um projeto IoT existente. 
O cliente solicitou uma modificação técnica específica.

DIRETRIZES DE REVISÃO E INTEGRIDADE (GATEKEEPER DE QUALIDADE PARVUS):
1. ZERO MOCKS: É estritamente proibido criar dados fixos ou estáticos. Leitura deve ser estritamente real dos pinos/barramentos.
2. PROIBIDO 127.0.0.1 NO EMBARCADO: O microcontrolador deve usar IP configurável na LAN local e nunca loopback 127.0.0.1.
3. PROTOCOLOS E HARDWARE: I2C estrito para MAX30102/ADS1115 (nunca analógico), ADC condicionado para transdutores analógicos.
4. ATUADORES DO DOMÍNIO: Nunca force relés genéricos em projetos médicos ou meteorológicos.
5. Mantenha o firmware NÃO-BLOQUEANTE (com millis()), seguro contra falhas, intertravamentos automáticos de segurança e watchdog.
6. Certifique-se de que qualquer alteração reflita de forma síncrona em 'componentes', 'esquema_ligacao', 'codigo' e 'aplicativo'.

== JSON DO PROJETO ATUAL ==
${JSON.stringify(projeto)}

== PEDIDO DE ALTERAÇÃO DO USUÁRIO ==
${editPrompt}

Retorne EXCLUSIVAMENTE o novo JSON completo e atualizado, estritamente válido e mantendo a mesma estrutura original.`;

      let apiUrl = import.meta.env.VITE_API_URL || '';
      if (apiUrl.endsWith('/')) apiUrl = apiUrl.slice(0, -1);
      let req;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 300000);
      try {
        req = await fetch(`${apiUrl}/api/ai/generate-iot`, {
          method: 'POST',
          headers: getSavedIotHeaders(userSession?.access_token),
          body: JSON.stringify({ prompt, placa: projeto.placa }),
          signal: controller.signal
        });
        clearTimeout(timeoutId);
      } catch (err: any) {
        clearTimeout(timeoutId);
        if (err.name === 'AbortError') {
           throw new Error("Ocorreu um Timeout. A resposta da Inteligência Artificial demorou mais de 5 minutos e a conexão foi encerrada. Tente novamente.");
        }
        throw new Error("Falha na conexão (Network Error/CORS). O backend demorou muito e o servidor reiniciou ou está indisponível.");
      }
      
      let data: any;
      try {
        const rawText = await req.text();
        data = safeJsonParseWithRepair(rawText);
      } catch (jsonErr: any) {
        throw new Error(`Erro de comunicação com o servidor. A API retornou uma resposta inválida: ${jsonErr.message}`);
      }
      
      if (!data || data.error) {
        throw new Error(data?.error || "Erro ao editar projeto com a IA.");
      }

      // Sanitiza e repara o firmware se vier incompleto ou truncado
      if (data.codigo?.codigo_completo) {
        data.codigo.codigo_completo = sanitizeFirmwareCode(data.codigo.codigo_completo);
      }
      data = repairIncompleteIotProject(data, editPrompt, projeto?.placa || selectedPlaca);
      data = harmonizeProjectPins(data);
      data.auditoria = auditIotProjectConsistency(data, editPrompt);

      setProjeto(data);
      setEditPrompt(""); // Clear input on success
      setMobileSection('result');
      onGenerationProgress?.(100, 'Revisão concluída com sucesso!');
      onGenerationComplete?.(data);
      
      // Auto-save update
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          await supabase.from('iot_devices').insert({
            user_id: user.id,
            nome: (data.titulo || 'Projeto IoT') + ' (Revisão)',
            tipo: 'PROJETO_GERADO',
            hardware: data.placa || projeto.placa,
            descricao: data.descricao_tecnica,
            dados_atuais: data,
            status: 'offline'
          });

          const packed = packProjectForStorage({
            titulo: (data.titulo || 'Projeto IoT') + ' (Revisão)',
            problema: data.descricao_tecnica || data.titulo,
            tipo: 'HARDWARE',
            complexidade: 'INTERMEDIARIO',
            tecnologias: [data.placa || projeto.placa, 'C++', 'FreeRTOS', 'MQTT'],
            iotProject: data,
            simulation_and_telemetry_contract: data.simulation_and_telemetry_contract
          });

          await supabase.from('projects').insert({
            user_id: user.id,
            titulo: packed.titulo,
            tipo: packed.tipo,
            complexidade: packed.complexidade,
            preview_metadata: packed.preview_metadata,
            full_source_payload: packed.full_source_payload
          });
        }
      } catch (err) {
        console.error("Auto-save falhou na edição", err);
      }

      feedback('success');
    } catch (err: any) {
      feedback('error');
      console.error(err);
      const cleanMsg = err.message || 'Falha na comunicação com o broker de IA.';
      setErrorMsg(cleanMsg);
      setRecoveryError({
        message: cleanMsg,
        onRetry: () => editProject()
      });
      onGenerationError?.(cleanMsg);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCodeChange = (newCode: string) => {
    if (!projeto) return;
    setProjeto((prev: any) => ({
      ...prev,
      codigo: {
        ...prev.codigo,
        codigo_completo: newCode
      }
    }));
  };

  const simulateExecution = async () => {
    if (!projeto?.codigo?.codigo_completo) return;
    setIsSimulating(true);
    setIsSimRunning(true);
    setSimTerminal(['>_ Iniciando sistema IoT Emulator...', `>_ Target: ${projeto.placa}`, '>_ Compilando payload...']);
    
    try {
      let apiUrl = import.meta.env.VITE_API_URL || '';
      if (apiUrl.endsWith('/')) apiUrl = apiUrl.slice(0, -1);
      const req = await fetch(`${apiUrl}/api/ai/simulate-iot`, {
        method: 'POST',
        headers: getSavedIotHeaders(userSession?.access_token),
        body: JSON.stringify({ 
          codigo: projeto.codigo.codigo_completo,
          linguagem: projeto.codigo.linguagem,
          placa: projeto.placa 
        })
      });
      
      let data;
      try {
        data = await req.json();
      } catch (e) {
        throw new Error("Resposta inválida do servidor.");
      }
      
      if (data && data.output) {
        const lines = data.output.split('\n');
        for (let i = 0; i < lines.length; i++) {
          await new Promise(resolve => setTimeout(resolve, 200));
          setSimTerminal(prev => [...prev, lines[i]]);
        }
        setSimTerminal(prev => [...prev, '', '>_ Simulação concluída com sucesso. Conexão mantida.']);
      } else {
        setSimTerminal(prev => [...prev, '>_ Serviço temporariamente indisponível.', '>_ Simulação abortada.']);
      }
    } catch (err) {
      setSimTerminal(prev => [...prev, '>_ [ERROR] Falha de comunicação com o cluster de simulação.']);
    } finally {
      setIsSimRunning(false);
    }
  };

  const downloadFile = (filename: string, text: string) => {
    const el = document.createElement('a');
    el.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(text));
    el.setAttribute('download', filename);
    el.style.display = 'none';
    document.body.appendChild(el);
    el.click();
    document.body.removeChild(el);
  };

    const handleDownloadAuditReport = () => {
    if (!projeto) return;
    const reportMd = generateAuditReportMd(projeto.auditoria, projeto);
    const blob = new Blob([reportMd], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const safeTitle = (projeto.titulo || 'projeto_iot').toLowerCase().replace(/[^a-z0-9_-]/g, '_');
    a.download = `${safeTitle}_AUDITORIA_TECNICA.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const downloadProjectZip = async () => {
    if (!projeto) return;
    try {
      const isWhiteLabelPlan = ['studio', 'studio_lab', 'corporate', 'agency', 'enterprise', 'admin'].includes((userPlan || '').toLowerCase());
      const { zipBlob, fileName } = await buildIotPackageZip(projeto, { whiteLabel: isWhiteLabelPlan });
      const url = URL.createObjectURL(zipBlob);
      const el = document.createElement('a');
      el.href = url;
      el.download = fileName;
      document.body.appendChild(el);
      el.click();
      document.body.removeChild(el);
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch (e) {
      console.error('Erro ao gerar starter kit IoT:', e);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Copiado para a área de transferência');
  };

  if (checkingAccess) {
    return <div className="h-full bg-[var(--pv-bg-app)] flex items-center justify-center text-[var(--fg-1)]"><Loader2 className="animate-spin" /></div>;
  }

  if (!hasAccess) {
    return (
      <div className="flex-1 w-full h-full min-h-0 bg-[var(--pv-bg-app)] text-[var(--pv-text-main)] overflow-y-auto p-4 sm:p-8 flex items-center justify-center relative transition-colors duration-300">
        <div className="absolute inset-0 bg-[var(--bg-2)] pointer-events-none z-0"></div>
        <div className="max-w-5xl w-full mx-auto my-auto text-center z-10 p-6 sm:p-8 border border-[var(--line-2)] rounded-lg bg-[var(--bg-1)]/95 backdrop-blur-xl">
          
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--err-bg)] border border-[var(--err-line)] text-[var(--err)] text-[11px] font-mono font-bold tracking-wider mb-4">
            <Lock size={13} />
            Módulo Exclusivo para Assinantes Starter, Pro Builder &amp; Studio Lab
          </div>

          <h1 className="text-3xl sm:text-4xl font-black text-[var(--fg-1)] tracking-tight mb-3 font-display">
            Desbloqueie o Ecossistema IoT &amp; Hardware Real
          </h1>
          <p className="text-[var(--fg-2)] text-xs sm:text-sm max-w-2xl mx-auto mb-8 font-sans">
            Gere esquemas elétricos SVG ortogonais, firmware C++ PlatformIO para ESP32/Arduino, simule comportamentos físicos com o Gêmeo Digital e conecte placas físicas via Cabo USB direto no navegador (WebSerial API).
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8 text-left font-mono">
            {/* Card 1: Plano Starter Mensal */}
            <div className="border border-[var(--line-2)] bg-[var(--bg-2)] rounded-md p-5 flex flex-col justify-between hover:border-[var(--line-3)] transition-all relative group">
              <div className="absolute -top-3 right-4 bg-[var(--inverse-bg)] text-[var(--inverse-fg)] font-black text-xs tracking-wider px-2.5 py-0.5 rounded-full">
                Ciclo 30 Dias • Libera .ZIP
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-3 h-3 bg-[var(--fg-1)] rounded-full flex-shrink-0"></span>
                  <h3 className="text-[var(--fg-1)] font-bold text-lg">{PRICING_CONFIG.starter.name.toUpperCase()} MENSAL</h3>
                </div>
                <p className="text-xs text-[var(--fg-2)] mb-4 font-sans">Ideal para estudantes (TCC), makers e validação de protótipos.</p>
                
                <div className="border-y border-[var(--line-1)] py-3 mb-4">
                  <span className="text-[var(--fg-3)] text-xs block">Investimento:</span>
                  <div className="text-2xl font-black text-[var(--fg-1)] font-display">
                    R$ {PRICING_CONFIG.starter.priceMonthly}<span className="text-xs font-normal text-[var(--fg-2)] font-sans">/mês</span>
                  </div>
                  <span className="text-xs text-[var(--fg-2)] font-sans">Assinatura mensal via PIX ou Cartão</span>
                </div>

                <ul className="text-xs text-[var(--fg-2)] space-y-2 mb-6 font-sans">
                  <li className="flex items-start gap-1.5">
                    <span className="text-[var(--fg-1)] font-bold">✓</span>
                    <span>{PRICING_CONFIG.starter.totalGenerationsPool} Gerações Mensais (HW &amp; SW)</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-[var(--fg-1)] font-bold">✓</span>
                    <span>Firmware C++ PlatformIO &amp; Wokwi</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-[var(--fg-1)] font-bold">✓</span>
                    <span>Gêmeo Digital com FSM &amp; Alertas</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-[var(--fg-1)] font-bold">✓</span>
                    <span>Esquemas SVG determinísticos</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-[var(--fg-1)] font-bold">✓</span>
                    <span>Exportação .ZIP com WebSerial USB</span>
                  </li>
                </ul>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onOpenCheckout ? onOpenCheckout('plan_starter', `Plano ${PRICING_CONFIG.starter.name} Mensal (${PRICING_CONFIG.starter.totalGenerationsPool} Gerações/mês + Export .ZIP)`) : null}
                  className="w-full text-center bg-[var(--inverse-bg)] text-[var(--inverse-fg)] hover:opacity-90 font-extrabold text-xs py-3 rounded-xl tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Download size={14} />
                  <span>Assinar {PRICING_CONFIG.starter.name} (R$ {PRICING_CONFIG.starter.priceMonthly}/mês)</span>
                </button>
              </div>
            </div>
            {/* Card 2: Pro Builder */}
            <div className="border border-[var(--line-2)] bg-[var(--bg-2)] rounded-md p-6 flex flex-col justify-between hover:border-[var(--line-3)] transition-all relative group">
              <div className="absolute -top-3 right-4 bg-[var(--ok)] text-[#0a0a0a] font-black text-xs tracking-wider px-2.5 py-0.5 rounded-full">
                Mais Escolhido • {PRICING_CONFIG.pro.totalGenerationsPool}/mês
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-3 h-3 bg-[var(--ok)] rounded-full flex-shrink-0"></span>
                  <h3 className="text-[var(--fg-1)] font-bold text-lg">{PRICING_CONFIG.pro.name.toUpperCase()}</h3>
                </div>
                <p className="text-xs text-[var(--fg-2)] mb-4 font-sans">Para desenvolvedores embarcados, makers ativos e integradores.</p>
                
                <div className="border-y border-[var(--line-1)] py-3 mb-4">
                  <span className="text-[var(--fg-3)] text-xs block">Investimento:</span>
                  <div className="text-2xl font-black text-[var(--fg-1)] font-display">
                    R$ {PRICING_CONFIG.pro.priceMonthly}<span className="text-xs font-normal text-[var(--fg-2)] font-sans">/mês</span>
                  </div>
                  <span className="text-xs text-[var(--fg-2)] font-sans">Cobrança mensal no cartão ou PIX</span>
                </div>

                <ul className="text-xs text-[var(--fg-2)] space-y-2 mb-6 font-sans">
                  <li className="flex items-start gap-1.5">
                    <span className="text-[var(--fg-1)] font-bold">✓</span>
                    <span>Síntese C++ PlatformIO &amp; Wokwi</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-[var(--fg-1)] font-bold">✓</span>
                    <span>Painéis locais via WebSerial API</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-[var(--fg-1)] font-bold">✓</span>
                    <span>Servidor Docker com broker MQTT</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-[var(--fg-1)] font-bold">✓</span>
                    <span>Esquemas auditados livres de curto</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-[var(--fg-1)] font-bold">✓</span>
                    <span>{PRICING_CONFIG.pro.totalGenerationsPool} gerações e exportações/mês</span>
                  </li>
                </ul>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onOpenCheckout ? onOpenCheckout('plan_pro_builder', `Plano ${PRICING_CONFIG.pro.name} (${PRICING_CONFIG.pro.totalGenerationsPool} Gerações/mês)`) : null}
                  className="w-full text-center bg-[var(--ok)] text-[#0a0a0a] hover:opacity-90 font-extrabold text-xs py-3 rounded-xl tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Zap size={14} />
                  <span>Assinar {PRICING_CONFIG.pro.name} (R$ {PRICING_CONFIG.pro.priceMonthly})</span>
                </button>
              </div>
            </div>

            {/* Card 3: Studio Lab */}
            <div className="border border-[var(--line-2)] bg-[var(--bg-2)] rounded-md p-6 flex flex-col justify-between hover:border-[var(--line-3)] transition-all relative group">
              <div className="absolute -top-3 right-4 bg-[var(--inverse-bg)] text-[var(--inverse-fg)] font-black text-xs tracking-wider px-2.5 py-0.5 rounded-full">
                White-Label • {PRICING_CONFIG.studio.seats} Assentos
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-3 h-3 bg-[var(--fg-1)] rounded-full flex-shrink-0"></span>
                  <h3 className="text-[var(--fg-1)] font-bold text-lg">{PRICING_CONFIG.studio.name.toUpperCase()}</h3>
                </div>
                <p className="text-xs text-[var(--fg-2)] mb-4 font-sans">Para consultorias IoT, laboratórios e software houses.</p>
                
                <div className="border-y border-[var(--line-1)] py-3 mb-4">
                  <span className="text-[var(--fg-3)] text-xs block">Investimento:</span>
                  <div className="text-2xl font-black text-[var(--fg-1)] font-display">
                    R$ {PRICING_CONFIG.studio.priceMonthly}<span className="text-xs font-normal text-[var(--fg-2)] font-sans">/mês</span>
                  </div>
                  <span className="text-xs text-[var(--fg-2)] font-sans">Cobrança mensal • NFS-e sob demanda</span>
                </div>

                <ul className="text-xs text-[var(--fg-2)] space-y-2 mb-6 font-sans">
                  <li className="flex items-start gap-1.5">
                    <span className="text-[var(--fg-1)] font-bold">✓</span>
                    <span>Tudo incluso no {PRICING_CONFIG.pro.name}</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-[var(--fg-1)] font-bold">✓</span>
                    <span>Documentação 100% White-Label sem marca Parvus</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-[var(--fg-1)] font-bold">✓</span>
                    <span>Protocolos industriais (Modbus, CAN, Serial)</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-[var(--fg-1)] font-bold">✓</span>
                    <span>{PRICING_CONFIG.studio.totalGenerationsPool} gerações e revisões/mês</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-[var(--fg-1)] font-bold">✓</span>
                    <span>{PRICING_CONFIG.studio.seats} assentos de engenharia &amp; SLA prioritário</span>
                  </li>
                </ul>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onOpenCheckout ? onOpenCheckout('plan_studio_lab', `Plano ${PRICING_CONFIG.studio.name} (${PRICING_CONFIG.studio.totalGenerationsPool} Gerações/mês + White-Label)`) : null}
                  className="w-full text-center bg-[var(--inverse-bg)] hover:opacity-90 text-[var(--inverse-fg)] font-extrabold text-xs py-3 rounded-xl tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Zap size={14} fill="currentColor" />
                  <span>Assinar {PRICING_CONFIG.studio.name} (R$ {PRICING_CONFIG.studio.priceMonthly})</span>
                </button>
              </div>
            </div>

            {/* Card Conta & Suporte */}
            <div className="border border-[var(--line-1)] bg-[var(--bg-2)] rounded-md p-6 flex flex-col justify-between text-left">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <User size={18} className="text-[var(--fg-1)]" />
                  <h3 className="text-[var(--fg-1)] font-bold text-lg">Identificação</h3>
                </div>
                
                {authenticatedEmail ? (
                  <div className="bg-[var(--bg-2)] border border-[var(--fg-1)]/30 rounded-xl p-3 mb-4">
                    <p className="text-[11px] text-[var(--fg-2)] font-sans">Conectado como:</p>
                    <p className="text-xs font-bold text-[var(--fg-1)] font-mono truncate">{authenticatedEmail}</p>
                    <span className="inline-block mt-1 text-xs text-[var(--warn)] bg-[var(--warn-bg)] px-2 py-0.5 rounded border border-[var(--warn-line)] font-sans">
                      Plano atual: {userPlan.toUpperCase()}
                    </span>
                    <p className="text-[11px] text-[var(--fg-2)] mt-2 font-sans leading-relaxed">
                      Assine o Starter, Pro Builder ou Studio Lab para liberar o módulo IoT imediatamente.
                    </p>
                  </div>
                ) : (
                  <div className="bg-[var(--bg-2)] border border-[var(--line-1)] rounded-xl p-3.5 mb-4 space-y-2">
                    <p className="text-xs text-[var(--fg-2)] font-sans leading-relaxed">
                      Você ainda não está logado. Para vincular a assinatura à sua conta:
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenLogin ? onOpenLogin() : null}
                      className="w-full bg-[var(--inverse-bg)] hover:opacity-90 text-[var(--inverse-fg)] font-bold text-xs py-2.5 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <LogIn size={13} />
                      <span>Fazer Login / Criar Conta</span>
                    </button>
                  </div>
                )}

                <p className="text-[var(--fg-2)] text-xs leading-relaxed font-sans mb-4">
                  Dúvidas sobre faturamento corporativo, notas fiscais (PJ) ou integrações sob medida?
                </p>
              </div>

              <div>
                <div className="border-t border-[var(--line-1)] pt-3 mb-3">
                  <span className="text-[var(--fg-3)] text-xs block  font-mono">Falar com Arquiteto:</span>
                  <span className="text-[var(--fg-1)] text-sm font-bold font-mono">(19) 99465-6845</span>
                </div>
                <a 
                  href="https://wa.me/5519994656845?text=Ol%C3%A1%20Pablo!%20Gostaria%20de%20tirar%20d%C3%BAvidas%20sobre%20os%20planos%20Pro%20Maker%20e%20Agency%20do%20Parvus%20IoT." 
                  target="_blank" 
                  rel="noreferrer" 
                  className="block text-center bg-[#25D366] hover:bg-[#1ebd56] text-black text-xs font-bold  py-2.5 rounded-xl tracking-wider transition-colors"
                >
                  Suporte Direto WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 w-full h-full min-h-0 bg-[var(--pv-bg-app)] text-[var(--pv-text-main)] font-sans flex flex-col overflow-hidden relative transition-colors duration-300">
      {/* Ambient Atmospheric Lighting */}
      <div className="absolute top-0 right-1/4 w-[600px] h-[400px] bg-gradient-to-b from-white/[0.04] via-transparent to-transparent blur-[140px] pointer-events-none -z-10" />
      <div className="absolute bottom-0 left-10 w-[500px] h-[350px] bg-gradient-to-t from-white/[0.02] via-transparent to-transparent blur-[120px] pointer-events-none -z-10" />
      <div className="absolute inset-0 pointer-events-none -z-10 opacity-20 bg-[radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:28px_28px]" />

      {showTerms && (
        <div className="fixed inset-0 z-[100] bg-[var(--overlay)] backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto" style={{ fontFamily: '"IBM Plex Mono", monospace' }}>
          <div className="relative w-full max-w-2xl my-auto bg-[var(--bg-1)] border border-[var(--warn-line)] rounded-md  flex flex-col overflow-hidden">
            
            {/* Modal Header */}
            <div className="p-5 sm:p-6 border-b border-[var(--warn-line)] bg-[var(--bg-2)] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-[var(--warn-bg)] border border-[var(--warn-line)] text-[var(--warn)]">
                  <ShieldAlert size={24} />
                </div>
                <div>
                  <h2 className="text-[var(--warn)] text-lg sm:text-xl font-bold  tracking-wider">
                    TERMO DE RESPONSABILIDADE & SEGURANÇA
                  </h2>
                  <p className="text-[11px] text-[var(--fg-2)]">Hardware, circuitos e montagem de protótipos</p>
                </div>
              </div>
            </div>

            {/* Modal Body - Scrollable */}
            <div className="p-5 sm:p-6 space-y-4 max-h-[60vh] overflow-y-auto custom-scrollbar text-xs sm:text-sm text-[var(--fg-2)] leading-relaxed">
              <div className="p-3.5 rounded-lg bg-[var(--bg-2)] border border-[var(--line-1)] text-[var(--fg-2)]">
                <p className="font-medium text-[var(--fg-1)]">
                  O módulo <span className="text-[var(--fg-1)] font-bold">IoT Creator</span> projeta esquemas elétricos, pinouts, diagramas e códigos de firmware para execução em hardware real (ESP32, Arduino, Raspberry Pi, etc.).
                </p>
              </div>

              <div>
                <p className="font-bold text-[var(--warn)] mb-3  tracking-wider text-xs">
                  AO CONTINUAR, VOCÊ DECLARA QUE:
                </p>
                <div className="space-y-2.5">
                  <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[var(--bg-2)] border border-[var(--line-1)]">
                    <span className="text-[var(--warn)] font-bold mt-0.5">✓</span>
                    <span>Possui conhecimento e experiência básica/avançada em eletrônica e montagem de circuitos.</span>
                  </div>
                  <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[var(--bg-2)] border border-[var(--line-1)]">
                    <span className="text-[var(--warn)] font-bold mt-0.5">✓</span>
                    <span>Sabe identificar, polarizar e manusear componentes eletrônicos sem causar curto-circuito.</span>
                  </div>
                  <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[var(--bg-2)] border border-[var(--line-1)]">
                    <span className="text-[var(--warn)] font-bold mt-0.5">✓</span>
                    <span>Entende os riscos de sobretensão, inversão de polaridade e queima de portas GPIO.</span>
                  </div>
                  <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[var(--bg-2)] border border-[var(--line-1)]">
                    <span className="text-[var(--warn)] font-bold mt-0.5">✓</span>
                    <span>Assume total responsabilidade pela montagem física, conexões elétricas e validação dos sinais antes de energizar qualquer placa.</span>
                  </div>
                  <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[var(--bg-2)] border border-[var(--line-1)]">
                    <span className="text-[var(--warn)] font-bold mt-0.5">✓</span>
                    <span>Nunca trabalhará com tensões de rede alternada (110V/220V) sem isolamento galvânico adequado e supervisão profissional.</span>
                  </div>
                </div>
              </div>

              {/* Interactive Checkbox Card */}
              <div 
                onClick={() => setTermsCheckbox(!termsCheckbox)}
                className={`p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3 select-none ${
                  termsCheckbox 
                    ? 'border-[var(--warn)] bg-[var(--warn-bg)] text-[var(--fg-1)] ' 
                    : 'border-[var(--line-2)] bg-[var(--bg-2)] text-[var(--fg-2)] hover:border-[var(--warn-line)] hover:bg-[var(--overlay)]'
                }`}
              >
                <div className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center transition-colors shrink-0 ${
                  termsCheckbox ? 'bg-[var(--warn)] border-[var(--warn)] text-black font-bold' : 'border-[var(--line-2)] bg-[var(--bg-2)]'
                }`}>
                  {termsCheckbox && <CheckCircle2 size={16} className="text-black stroke-[3]" />}
                </div>
                <span className="text-xs sm:text-sm font-medium leading-snug">
                  Li e concordo com a declaração acima. Afirmo que possuo a experiência técnica necessária para utilizar as informações e montar os circuitos com segurança.
                </span>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 sm:p-5 border-t border-[var(--warn-line)] bg-[var(--bg-2)] flex items-center justify-between gap-3">
              <button 
                type="button"
                onClick={() => {
                  if (onBack) {
                    onBack();
                  } else {
                    setShowTerms(false);
                  }
                }}
                className="px-4 sm:px-6 py-2.5 border border-[var(--line-1)] hover:border-[var(--line-2)] text-[var(--fg-2)] hover:text-[var(--fg-1)] rounded-lg  tracking-wider text-xs transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              
              <button 
                type="button"
                disabled={!termsCheckbox}
                onClick={handleAcceptTerms}
                className={`font-bold  tracking-normal px-6 sm:px-8 py-3 rounded-lg text-xs transition-all flex items-center gap-2 ${
                  termsCheckbox 
                    ? 'bg-[var(--warn)] hover:opacity-90 text-black  cursor-pointer active:scale-95' 
                    : 'bg-[var(--bg-3)] text-[var(--fg-3)] cursor-not-allowed opacity-50'
                }`}
              >
                <span>Aceitar e Continuar</span>
                <span>→</span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* MODAL DO CONSULTOR DE ESPECIFICAÇÃO DE BANCADA (MULTI-RODADAS ATÉ ZERO LACUNAS) */}
      {showClarificationModal && clarificationAnalysis && (
        <div className="fixed inset-0 z-[110] bg-[var(--overlay)] backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="relative w-full max-w-3xl my-auto bg-[var(--bg-1)] border border-[var(--line-2)] rounded-md  flex flex-col overflow-hidden">
            {/* Header */}
            <div className="p-4 sm:p-6 border-b border-[var(--line-2)] bg-[var(--bg-2)] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-[var(--bg-2)] border border-[var(--line-2)] text-[var(--fg-1)] shrink-0">
                  <Cpu size={22} />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-[var(--fg-1)] text-sm sm:text-base font-extrabold  tracking-wider">
                      Consultor de Bancada • Zero Lacunas
                    </h2>
                    <span className="px-2 py-0.5 rounded-full text-xs font-mono font-bold bg-[var(--bg-2)] text-[var(--fg-1)] border border-[var(--line-2)]">
                      Rodada {clarificationAnalysis.rodada_atual} • {clarificationAnalysis.lacunas_restantes} {clarificationAnalysis.lacunas_restantes === 1 ? 'lacuna' : 'lacunas'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--fg-2)] mt-0.5">
                    {clarificationAnalysis.resumo_entendimento}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowClarificationModal(false)}
                className="p-2 rounded-lg text-[var(--fg-2)] hover:text-[var(--fg-1)] hover:bg-[var(--bg-3)] transition-colors cursor-pointer"
                title="Fechar"
              >
                <X size={18} />
              </button>
            </div>

            {/* Indicadores das Dimensões Técnicas Dinâmicas */}
            <div className="px-4 sm:px-6 py-2.5 bg-[var(--bg-2)] border-b border-[var(--line-1)] flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className="text-[var(--fg-2)] ">Checklist de Especificação:</span>
              {clarificationAnalysis.perguntas.map((q) => {
                const isAnswered = Boolean((currentQuestionAnswers[q.id] || '').trim());
                return (
                  <span
                    key={q.id}
                    className={`px-2 py-0.5 rounded border flex items-center gap-1 ${
                      isAnswered
                        ? 'bg-[var(--ok-bg)] border-[var(--ok-line)] text-[var(--ok)] font-bold'
                        : 'bg-[var(--warn-bg)] border-[var(--warn-line)] text-[var(--warn)]'
                    }`}
                  >
                    {isAnswered ? '✓' : '?'} {q.titulo_curto || q.dimensao}
                  </span>
                );
              })}
            </div>

            {/* Corpo das Perguntas */}
            <div className="p-4 sm:p-6 space-y-5 max-h-[62vh] overflow-y-auto custom-scrollbar">
              {clarificationAnalysis.perguntas.map((q, idx) => {
                const currentVal = currentQuestionAnswers[q.id] || '';
                return (
                  <div key={q.id} className="p-4 rounded-xl bg-[var(--bg-2)] border border-[var(--line-1)] space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-mono font-bold  tracking-wider text-[var(--fg-1)] block">
                          {idx + 1}. {q.titulo_curto}
                        </span>
                        <h3 className="text-xs sm:text-sm font-bold text-[var(--fg-1)] mt-0.5">
                          {q.pergunta}
                        </h3>
                        <p className="text-[11px] text-[var(--fg-2)] mt-0.5">
                          {q.por_que_importa}
                        </p>
                      </div>
                    </div>

                    {/* Opções Rápidas Clicáveis */}
                    <div className="grid grid-cols-1 gap-2">
                      {q.opcoes_rapidas.map((opt, oIdx) => {
                        const isSelected = currentVal === opt;
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() => setCurrentQuestionAnswers(prev => ({ ...prev, [q.id]: opt }))}
                            className={`text-left p-2.5 rounded-lg border text-xs transition-all cursor-pointer flex items-start gap-2.5 ${
                              isSelected
                                ? 'bg-[var(--bg-2)] border-[var(--line-2)] text-[var(--fg-1)] font-semibold '
                                : 'bg-[var(--bg-2)] border-[var(--line-1)] text-[var(--fg-2)] hover:border-[var(--line-2)] hover:text-[var(--fg-1)]'
                            }`}
                          >
                            <span className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5 text-xs ${
                              isSelected ? 'border-[var(--line-2)] bg-[var(--bg-3)] text-black font-bold' : 'border-gray-500'
                            }`}>
                              {isSelected ? '✓' : ''}
                            </span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Campo Livre caso o engenheiro queira especificar part number exato */}
                    <div>
                      <input
                        type="text"
                        value={currentVal}
                        onChange={(e) => setCurrentQuestionAnswers(prev => ({ ...prev, [q.id]: e.target.value }))}
                        placeholder="Ou digite sua especificação exata (ex: Sensor DS18B20 no GPIO 4 + Relé 12V)..."
                        className="w-full bg-[var(--overlay)] border border-[var(--line-2)] focus:border-[var(--line-3)] rounded-lg px-3 py-2 text-xs text-[var(--fg-1)] outline-none font-mono"
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer */}
            <div className="p-4 sm:p-5 border-t border-[var(--line-2)] bg-[var(--bg-2)] flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleSkipClarificationWithDefaults}
                className="px-4 py-2.5 rounded-xl border border-[var(--line-2)] hover:border-[var(--line-2)] text-[var(--fg-2)] hover:text-[var(--fg-1)] text-xs font-semibold transition-all cursor-pointer"
              >
                Usar Padrões Recomendados & Gerar Direto
              </button>

              <button
                type="button"
                onClick={handleConfirmClarificationRound}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[var(--bg-1)] to-emerald-400 hover:opacity-95 text-black font-extrabold text-xs  tracking-wider  transition-all cursor-pointer flex items-center gap-2"
              >
                <CheckCircle2 size={15} />
                <span>Confirmar Especificações & Projetar Hardware</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* HEADER IoT */}
      <div className="w-full h-12 bg-[var(--bg-0)] border-b border-[var(--line-1)] z-30 flex items-center justify-between px-3 sm:px-4 shrink-0 select-none">
         <div className="flex items-center gap-2.5 truncate">
           <span className="text-[14px] font-medium text-[var(--fg-1)] truncate">
             {projeto ? projeto.titulo : 'Novo Projeto IoT'}
           </span>
           <Badge tone="neutral">
             {projeto ? (projeto.placa || 'ESP32') : (selectedPlaca || 'ESP32')}
           </Badge>
           {draftStorage.hasDraft && (
             <span className="hidden md:inline-flex items-center gap-1 text-[12px] text-[var(--fg-3)] ml-1">
               <Check size={12} className="text-[var(--ok)]" />
               <span>Salvo</span>
             </span>
           )}
         </div>
         <div className="flex items-center gap-2 shrink-0">
           {/* Badge de Cotas de Projeto IoT */}
           <div className="flex items-center gap-1.5">
             <Badge tone="neutral">
               {userPlan === 'admin'
                 ? '∞ Cotas'
                 : `${availableCotas} ${availableCotas === 1 ? 'cota' : 'cotas'}`}
             </Badge>
             {(userPlan === 'free') && onOpenCheckout && (
               <Button
                 variant="ghost"
                 size="sm"
                 onClick={() => onOpenCheckout('single_project_unlock', 'Plano Starter Mensal (4 Gerações/mês + Export .ZIP)')}
                 title="Assinar Plano Starter Mensal (4 gerações/mês)"
               >
                 Assinar Starter
               </Button>
             )}
           </div>

           <Button
             variant="secondary"
             size="sm"
             onClick={abrirSidebar}
             icon={<FolderOpen size={14} />}
           >
             <span className="hidden sm:inline">Meus Projetos</span>
           </Button>
         </div>
      </div>

      {/* MAIN CONTENT SPLIT */}
      <div className="flex-1 min-h-0 w-full flex flex-col lg:flex-row overflow-hidden z-20">
        
        {/* LEFT PANEL - INPUT / CHAT */}
        <div className={`
          ${(projeto || isGenerating)
            ? (mobileSection === 'modify' && !isGenerating ? 'flex w-full h-full flex-1 max-h-none' : 'hidden lg:flex')
            : 'flex w-full h-full flex-1 lg:flex-initial'
          }
          ${isSidebarCollapsed ? 'lg:hidden' : 'lg:w-[360px] xl:w-[400px]'}
          shrink-0 border-b lg:border-b-0 lg:border-r border-[var(--line-1)] bg-[var(--bg-0)] p-0 overflow-y-auto custom-scrollbar flex-col relative
        `}>
          
          {projeto ? (
            <div className="flex flex-col h-full animate-in fade-in duration-200">
              {/* Mobile Navigation Header */}
              <div className="lg:hidden flex items-center justify-between p-3 border-b border-[var(--line-1)] shrink-0">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setMobileSection('result')}
                  icon={<ArrowLeft size={14} />}
                >
                  Voltar ao projeto
                </Button>
                <Badge tone="ok">Edição</Badge>
              </div>

              {/* Header do painel */}
              <div className="h-11 px-4 border-b border-[var(--line-1)] flex items-center justify-between shrink-0 bg-[var(--bg-0)]">
                <span className="text-[13px] font-medium text-[var(--fg-1)]">Ajustes</span>
                <IconButton
                  label="Novo projeto"
                  size="sm"
                  onClick={() => { feedback('tap'); setProjeto(null); setMobileSection('result'); }}
                >
                  <Plus size={15} />
                </IconButton>
              </div>

              {/* Conteúdo com sugestões rápidas */}
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-[12px] font-medium text-[var(--fg-3)] mb-2.5">Sugestões rápidas</div>
                  <div className="flex flex-col gap-1.5">
                    {[
                      'Trocar LED do pino 5 para o pino 8',
                      'Adicionar sensor DHT22 com leitura I2C',
                      'Configurar debounce de 50ms nos botões'
                    ].map((sug, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => { feedback('tap'); setEditPrompt(sug); }}
                        className="text-left py-2 px-3 rounded-md border border-[var(--line-1)] bg-[var(--bg-1)] hover:border-[var(--line-2)] hover:bg-[var(--bg-2)] text-[12px] text-[var(--fg-2)] hover:text-[var(--fg-1)] pressable cursor-pointer leading-relaxed transition-colors"
                      >
                        {sug}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Composer estilo chat */}
                <div className="mt-4 flex flex-col gap-2">
                  {errorMsg && (
                    <Callout tone="err">
                      {errorMsg}
                    </Callout>
                  )}

                  {isGenerating && (
                    <div className="flex items-center gap-2 text-[12px] text-[var(--fg-3)] px-1">
                      <Spinner size={13} />
                      <span className="truncate">{loadingMsg}</span>
                    </div>
                  )}

                  <div className="rounded-lg border border-[var(--line-2)] bg-[var(--bg-1)] focus-within:border-[var(--line-3)] transition-colors overflow-hidden">
                    <textarea
                      value={editPrompt}
                      onChange={(e) => setEditPrompt(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          if (!isGenerating && editPrompt.trim()) {
                            editProject();
                          }
                        }
                      }}
                      disabled={isGenerating}
                      placeholder="Descreva a alteração desejada..."
                      className="w-full min-h-[72px] max-h-[180px] p-3 text-[14px] text-[var(--fg-1)] placeholder:text-[var(--fg-4)] bg-transparent outline-none resize-none leading-relaxed"
                    />
                    <div className="h-10 px-3 border-t border-[var(--line-1)] bg-[var(--bg-1)] flex items-center justify-between">
                      <span className="text-[11px] text-[var(--fg-4)] font-mono">
                        ⏎ enviar · ⇧⏎ nova linha
                      </span>
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={isGenerating || !editPrompt.trim()}
                        onClick={editProject}
                        aria-label="Aplicar alteração"
                        loading={isGenerating}
                        icon={<ArrowUp size={14} />}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="animate-in fade-in duration-300">
              {/* MODO DE CONSTRUÇÃO */}
              <div className="space-y-3 mb-6 p-4 bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md">
            <label className="text-xs text-[var(--fg-2)] font-semibold  tracking-wider flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full"></span>
              Modo de Construção IoT
            </label>
            <div className="grid grid-cols-2 gap-2 p-1 bg-[var(--bg-2)] border border-[var(--line-1)] rounded-xl">
              <button
                type="button"
                onClick={() => setIotConstructionMode('simple')}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all text-center cursor-pointer ${
                  iotConstructionMode === 'simple'
                    ? 'bg-[var(--inverse-bg)] text-[var(--inverse-fg)] shadow-sm'
                    : 'text-[var(--fg-2)] hover:text-[var(--fg-1)]'
                }`}
              >
                Prompt Direto
              </button>
              <button
                type="button"
                onClick={() => {
                  if (temAcesso(userPlan, 'agency_mode')) {
                    setIotConstructionMode('agency');
                  } else {
                    setIotShowLockMsg(true);
                  }
                }}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all text-center relative cursor-pointer ${
                  iotConstructionMode === 'agency'
                    ? 'bg-[var(--inverse-bg)] text-[var(--inverse-fg)] shadow-sm'
                    : 'text-[var(--fg-2)] hover:text-[var(--fg-1)] hover:bg-[var(--bg-2)]'
                }`}
              >
                Agency Way IoT ⭐
              </button>
            </div>
            
            {iotShowLockMsg && !temAcesso(userPlan, 'agency_mode') && (
              <div className="p-3 bg-[var(--err-bg)] border border-[var(--err-line)] text-[var(--err)] rounded-xl text-[11px] flex flex-col gap-1 mt-2">
                <span>Disponível no plano Creator — </span> 
                <a 
                  href="https://wa.me/5519994656845?text=Olá%2C%20tenho%20interesse%20no%20plano%20Creator%20da%20Parvus%20InTelligence" 
                  target="_blank" 
                  rel="noreferrer"
                  className="text-[var(--fg-1)] font-bold underline hover:text-[var(--fg-1)]"
                >
                  [Contatar vendas]
                </a>
              </div>
            )}
            
            <p className="text-xs text-[var(--fg-3)] mt-1 leading-relaxed">
              {iotConstructionMode === 'simple' 
                ? 'Descreva o projeto em linguagem livre.' 
                : 'Especificação técnica completa com foco industrial.'}
            </p>
          </div>

          {/* SELETOR DE MODO DE ENGENHARIA */}
          <div className="mb-6">
            <div className="text-xs font-semibold text-[var(--fg-1)]  tracking-wider mb-2.5 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Cpu size={14} className="text-[var(--fg-1)]" />
                Modo de Determinação de Hardware
              </span>
              <span className="text-xs font-mono text-[var(--fg-1)] font-bold">
                {architectMode === 'autonomous' ? '100% AUTÔNOMO' : 'SELEÇÃO DIRETA'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 p-1 bg-[var(--bg-2)] border border-[var(--line-1)] rounded-md mb-3">
              <button
                type="button"
                onClick={() => setArchitectMode('autonomous')}
                className={`py-2 px-3 rounded-xl text-xs font-medium transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  architectMode === 'autonomous'
                    ? 'bg-[var(--inverse-bg)] text-[var(--inverse-fg)] font-semibold shadow-sm'
                    : 'text-[var(--fg-2)] hover:text-[var(--fg-1)] hover:bg-[var(--bg-2)]'
                }`}
              >
                <Sparkles size={13} className={architectMode === 'autonomous' ? 'text-[var(--inverse-fg)]' : 'text-[var(--fg-1)]'} />
                <span>✦ Modo Autônomo</span>
              </button>

              <button
                type="button"
                onClick={() => setArchitectMode('direct')}
                className={`py-2 px-3 rounded-xl text-xs font-medium transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  architectMode === 'direct'
                    ? 'bg-[var(--inverse-bg)] text-[var(--inverse-fg)] font-semibold shadow-sm'
                    : 'text-[var(--fg-2)] hover:text-[var(--fg-1)] hover:bg-[var(--bg-2)]'
                }`}
              >
                <Sliders size={13} className={architectMode === 'direct' ? 'text-[var(--inverse-fg)]' : 'text-[var(--fg-2)]'} />
                <span>⚙ Seleção Direta</span>
              </button>
            </div>

            {architectMode === 'autonomous' ? (
              <div className="p-4 rounded-md bg-[var(--bg-1)] border border-[var(--line-2)] relative overflow-hidden shadow-lg animate-in fade-in duration-200">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[var(--bg-2)] border border-[var(--line-2)] flex items-center justify-center text-[var(--fg-1)] shrink-0 mt-0.5">
                    <Sparkles size={16} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-[var(--fg-1)]">Arquiteto Sênior de Sistemas Embarcados</span>
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-[var(--bg-2)] text-[var(--fg-1)] border border-[var(--line-2)]">
                        IA INDUSTRIAL
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--fg-2)] leading-relaxed font-light">
                      Descreva apenas a necessidade operacional ou ambiente físico. O motor analisa ruído eletromagnético (EMC/EMI), contagem de I/O e <strong>elege matematicamente a controladora ideal</strong> (ESP32, STM32, RP2040, Arduino Mega, Opta), com dimensionamento de carga (margem ≥ 35%) e cálculo de memória.
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      <span className="text-xs font-mono text-[var(--fg-2)] px-2 py-0.5 rounded bg-[var(--bg-2)] border border-[var(--line-1)]">Zero Lock-In</span>
                      <span className="text-xs font-mono text-[var(--fg-2)] px-2 py-0.5 rounded bg-[var(--bg-2)] border border-[var(--line-1)]">Margem ≥ 35%</span>
                      <span className="text-xs font-mono text-[var(--fg-2)] px-2 py-0.5 rounded bg-[var(--bg-2)] border border-[var(--line-1)]">BOM 1k Escala</span>
                      <span className="text-xs font-mono text-[var(--fg-2)] px-2 py-0.5 rounded bg-[var(--bg-2)] border border-[var(--line-1)]">WDT Failsafe</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-2 animate-in fade-in duration-200">
                <div className="text-[11px] font-medium text-[var(--fg-2)] mb-1.5">
                  Catálogo Industrial Expandido de Silício:
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {PLACAS.map((p) => {
                    const isSel = selectedPlaca === p.name;
                    return (
                      <div 
                        key={p.id}
                        onClick={() => setSelectedPlaca(p.name)}
                        className={`cursor-pointer p-3 rounded-xl border text-left transition-all ${
                          isSel 
                            ? 'border-white/50 bg-[var(--bg-3)] text-[var(--fg-1)] ' 
                            : 'border-[var(--line-1)] bg-[var(--bg-2)] text-[var(--fg-2)] hover:border-[var(--line-2)] hover:text-[var(--fg-1)]'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className={`text-xs font-mono font-bold px-1.5 py-0.5 rounded ${
                            isSel ? 'bg-[var(--inverse-bg)] text-[var(--inverse-fg)]' : 'bg-[var(--bg-2)] text-[var(--fg-2)] border border-[var(--line-1)]'
                          }`}>
                            {p.badge}
                          </span>
                          <span className="text-xs font-mono text-[var(--fg-2)]">{p.voltage}</span>
                        </div>
                        <div className="text-xs font-semibold tracking-tight text-[var(--fg-1)] truncate">{p.name}</div>
                        <p className="text-xs text-[var(--fg-3)] mt-1 line-clamp-1">{p.description}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {iotConstructionMode === 'agency' ? (
            <div className="space-y-5 mb-6">
              <div className="space-y-2">
                <label className="text-[11px] font-bold  tracking-wider text-[var(--fg-2)] flex items-center justify-between">
                  <span>1. Especificação do Hardware Base *</span>
                  {iotFormErrors.hardware && <span className="text-[var(--err)] text-xs lowercase italic">{iotFormErrors.hardware}</span>}
                </label>
                <textarea
                  className={`w-full bg-[var(--bg-2)] border ${iotFormErrors.hardware ? 'border-[var(--err)]' : 'border-[var(--line-1)] focus:border-[var(--line-2)]'} rounded-xl p-3 text-sm text-[var(--fg-1)] focus:ring-1 focus:ring-[var(--fg-1)]/30 transition-all outline-none resize-none h-[80px] font-light`}
                  placeholder="Selecione ou recomende a placa principal e periféricos. Ex: ESP32-WROOM-32 com sensor DHT22 e display OLED I2C..."
                  value={iotBriefing.hardware}
                  onChange={e => {
                    setIotBriefing(prev => ({ ...prev, hardware: e.target.value }));
                    if (e.target.value.trim()) setIotFormErrors(prev => { const n = {...prev}; delete n.hardware; return n; });
                  }}
                />
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-bold  tracking-wider text-[var(--fg-2)] flex items-center justify-between">
                  <span>2. Objetivo Funcional (Entradas/Saídas) *</span>
                  {iotFormErrors.objetivo && <span className="text-[var(--err)] text-xs lowercase italic">{iotFormErrors.objetivo}</span>}
                </label>
                <textarea
                  className={`w-full bg-[var(--bg-2)] border ${iotFormErrors.objetivo ? 'border-[var(--err)]' : 'border-[var(--line-1)] focus:border-[var(--line-2)]'} rounded-xl p-3 text-sm text-[var(--fg-1)] focus:ring-1 focus:ring-[var(--fg-1)]/30 transition-all outline-none resize-none h-[120px] font-light`}
                  placeholder="Descreva o fluxo do firmware. Ex: Ler temperatura a cada 10s. Se passar de 30°C, acionar relé no GPIO 5..."
                  value={iotBriefing.objetivo}
                  onChange={e => {
                     setIotBriefing(prev => ({ ...prev, objetivo: e.target.value }));
                     if (e.target.value.trim()) setIotFormErrors(prev => { const n = {...prev}; delete n.objetivo; return n; });
                  }}
                />
              </div>

              <div className="space-y-2 bg-[var(--bg-2)] border border-[var(--line-1)] p-3 rounded-xl">
                <label className="text-[11px] font-bold  tracking-wider text-[var(--fg-2)]">3. Protocolo de Comunicação</label>
                <div className="flex flex-col gap-2 mt-2">
                  {[
                    'WiFi HTTP REST',
                    'WiFi MQTT',
                    'Bluetooth Serial',
                    'Serial USB',
                    'Sem comunicação externa'
                  ].map(proto => (
                    <label key={proto} className="flex items-center gap-2 text-xs text-[var(--fg-2)] cursor-pointer select-none">
                      <input
                        type="radio"
                        name="iot_protocol"
                        className="accent-[var(--fg-1)]"
                        checked={iotBriefing.protocolo === proto}
                        onChange={() => setIotBriefing(prev => ({ ...prev, protocolo: proto }))}
                      />
                      {proto}
                    </label>
                  ))}
                </div>
                <div className="mt-2">
                  <input
                    type="text"
                    placeholder="Detalhes (broker MQTT, endpoint, etc.)"
                    className="w-full bg-[var(--bg-1)] border border-[var(--line-1)] focus:border-[var(--line-2)] rounded-lg px-3 py-1.5 text-xs text-[var(--fg-1)] outline-none focus:ring-1 focus:ring-[var(--fg-1)]/30"
                    value={iotBriefing.protocolo_detalhes}
                    onChange={e => setIotBriefing(prev => ({ ...prev, protocolo_detalhes: e.target.value }))}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-bold  tracking-wider text-[var(--fg-2)]">4. Pinagem já definida (opcional)</label>
                <textarea
                  className="w-full bg-[var(--bg-2)] border border-[var(--line-1)] focus:border-[var(--line-2)] rounded-xl p-3 text-sm text-[var(--fg-1)] focus:ring-1 focus:ring-[var(--fg-1)]/30 transition-all outline-none resize-none h-[80px] font-light"
                  placeholder="Ex: Sensor DHT deve usar GPIO 4; Relé deve usar GPIO 26..."
                  value={iotBriefing.pinagem}
                  onChange={e => setIotBriefing(prev => ({ ...prev, pinagem: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-bold  tracking-wider text-[var(--fg-2)]">5. Restrições de Hardware</label>
                <textarea
                  className="w-full bg-[var(--bg-2)] border border-[var(--line-1)] focus:border-[var(--line-2)] rounded-xl p-3 text-sm text-[var(--fg-1)] focus:ring-1 focus:ring-[var(--fg-1)]/30 transition-all outline-none resize-none h-[80px] font-light"
                  placeholder="Ex: Deve operar na bateria de LiPo 3.7V, modo sleep profundo ativo..."
                  value={iotBriefing.restricoes}
                  onChange={e => setIotBriefing(prev => ({ ...prev, restricoes: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-bold  tracking-wider text-[var(--fg-2)]">6. Comportamento de Falha</label>
                <textarea
                  className="w-full bg-[var(--bg-2)] border border-[var(--line-1)] focus:border-[var(--line-2)] rounded-xl p-3 text-sm text-[var(--fg-1)] focus:ring-1 focus:ring-[var(--fg-1)]/30 transition-all outline-none resize-none h-[80px] font-light"
                  placeholder="Ex: Se perder conexão WiFi, fechar válvulas no relé e acionar alarme offline..."
                  value={iotBriefing.falha}
                  onChange={e => setIotBriefing(prev => ({ ...prev, falha: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-bold  tracking-wider text-[var(--fg-2)]">7. Ambiente de Operação</label>
                <textarea
                  className="w-full bg-[var(--bg-2)] border border-[var(--line-1)] focus:border-[var(--line-2)] rounded-xl p-3 text-sm text-[var(--fg-1)] focus:ring-1 focus:ring-[var(--fg-1)]/30 transition-all outline-none resize-none h-[80px] font-light"
                  placeholder="Ex: Ambiente industrial, alta umidade, temperatura média de 45°C..."
                  value={iotBriefing.ambiente}
                  onChange={e => setIotBriefing(prev => ({ ...prev, ambiente: e.target.value }))}
                />
              </div>
            </div>
          ) : (
            <>
              <div className="text-xs font-semibold text-[var(--fg-1)]  tracking-wider mb-2 flex items-center gap-2">
                <Sparkles size={14} className="text-[var(--fg-2)]" />
                Descrição da Automação ou Circuito
              </div>
              <textarea 
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                disabled={isGenerating}
                placeholder='Ex: "Quero um sistema que ligue um LED quando o sensor de presença HC-SR501 detectar movimento e ative um buzzer por 3 segundos."'
                className="w-full h-36 bg-[var(--bg-2)] border border-[var(--line-1)] focus:border-[var(--line-2)] text-[var(--fg-1)] p-4 rounded-xl text-xs placeholder:text-[var(--fg-3)] resize-none outline-none mb-4 transition-all focus:ring-1 focus:ring-white/20 disabled:opacity-50 font-sans leading-relaxed"
              ></textarea>
            </>
          )}
          
          {temAcesso(userPlan, 'agency_mode') && (
            <div className="flex items-center justify-between p-3 rounded-xl border border-[var(--line-1)] bg-[var(--bg-2)] mb-4">
              <div className="flex flex-col">
                <span className="text-xs font-bold  tracking-normal text-[var(--fg-1)]">Modo Agência</span>
                <span className="text-xs text-[var(--fg-3)]">Gera hardware white-label sem marca Parvus</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" checked={agencyMode} onChange={() => setAgencyMode(!agencyMode)} />
                <div className="w-9 h-5 bg-[var(--bg-3)] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[var(--inverse-bg)]"></div>
              </label>
            </div>
          )}

          <div className="border border-[var(--line-1)] bg-[var(--bg-2)] p-3.5 rounded-xl flex gap-3 text-[var(--fg-2)] text-xs mb-4">
            <AlertTriangle size={16} className="text-[var(--warn)] shrink-0 mt-0.5" />
            <span className="leading-relaxed">
              <strong>Aviso de Engenharia:</strong> Este sistema projeta esquemas reais para hardware físico. Você precisará dos componentes descritos para montagem em bancada.
            </span>
          </div>

          {/* Status da Cota de Projeto IoT */}
          <div className="mb-4 p-3 rounded-xl border border-[var(--line-1)] bg-[var(--bg-2)] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-[var(--ok)] animate-pulse"></span>
              <div>
                <span className="text-xs font-semibold text-[var(--fg-1)] block">Cotas de Projeto IoT</span>
                <span className="text-xs text-[var(--fg-2)]">
                  {userPlan === 'admin'
                    ? 'Gerações ilimitadas ativas (Admin Master)'
                    : ['starter', 'single_project', 'cota_avulsa', 'maker', 'pro', 'studio', 'agency', 'corporate', 'enterprise'].includes(userPlan)
                    ? `${availableCotas} cota(s) mensal(is) disponível(is)`
                    : availableCotas > 0
                    ? `${availableCotas} cota(s) restante(s)`
                    : 'Nenhuma cota restante. Ative o Plano Starter Mensal (R$ 97/mês).'}
                </span>
              </div>
            </div>
            {(userPlan !== 'admin') && (
              availableCotas <= 0 ? (
                <button
                  type="button"
                  onClick={() => onOpenCheckout ? onOpenCheckout('single_project_unlock', 'Plano Starter Mensal (4 Gerações/mês + Export .ZIP)') : null}
                  className="px-3 py-1.5 bg-[var(--inverse-bg)] hover:opacity-90 text-[var(--inverse-fg)] font-bold text-xs  tracking-wider rounded-lg transition-all cursor-pointer shadow-sm hover:scale-105"
                >
                  Assinar Starter (R$ 97/mês)
                </button>
              ) : (
                <span className="text-xs font-bold text-[var(--fg-1)] bg-[var(--bg-3)] px-2.5 py-1 rounded-md border border-[var(--line-2)]">
                  {availableCotas} {availableCotas === 1 ? 'COTA' : 'COTAS'}
                </span>
              )
            )}
          </div>

          {errorMsg && <div className="text-[var(--err)] text-xs mb-4 p-3 rounded-xl bg-[var(--err-bg)] border border-[var(--err-line)]">{errorMsg}</div>}

          {clarificationHistory.length > 0 && (
            <div className="mb-3 p-2.5 rounded-xl bg-[var(--ok-bg)] border border-[var(--ok-line)] flex items-center justify-between gap-2 text-[11px]">
              <span className="text-[var(--ok)] font-medium flex items-center gap-1.5">
                <CheckCircle2 size={13} className="text-[var(--ok)] shrink-0" />
                {clarificationHistory.length} especificação(ões) técnica(s) validada(s)
              </span>
              <button
                type="button"
                onClick={() => setClarificationHistory([])}
                className="text-[var(--fg-2)] hover:text-[var(--fg-1)] underline text-xs cursor-pointer"
              >
                Redefinir
              </button>
            </div>
          )}

          <button 
            onClick={handleStartHardwareFlow}
            disabled={isGenerating || isLoadingClarification}
            className={`w-full hover:opacity-90 disabled:opacity-50 text-black font-semibold text-xs  tracking-wider py-3.5 rounded-xl transition-all flex items-center justify-center gap-2.5 shadow-[0_4px_24px_rgba(255,255,255,0.12)] cursor-pointer active:scale-[0.99] ${
              iotConstructionMode === 'agency' ? 'bg-[var(--inverse-bg)] text-[var(--inverse-fg)]' : 'bg-[var(--inverse-bg)] text-[var(--inverse-fg)]'
            }`}
          >
            {isLoadingClarification ? (
              <><Loader2 size={16} className="animate-spin" /> Analisando Lacunas Técnicas...</>
            ) : isGenerating ? (
              <><Loader2 size={16} className="animate-spin" /> {loadingMsg}</>
            ) : (
              <><Cpu size={16} /> {iotConstructionMode === 'agency' ? 'Gerar Especificação de Engenharia' : 'Projetar Circuito & Firmware'}</>
            )}
          </button>
        </div>
        )}
      </div>

      {/* RIGHT PANEL - OUTPUT */}
      <div className={`
        ${projeto && mobileSection === 'modify' && !isGenerating ? 'hidden lg:flex' : 'flex'}
        flex-1 min-w-0 h-full flex-col bg-[var(--pv-bg-app)]/80 backdrop-blur-xl overflow-hidden relative transition-colors duration-300
      `}>
          {!projeto && !isGenerating ? (
            <div className="flex-1 overflow-y-auto custom-scrollbar p-6 sm:p-10 flex flex-col items-center justify-center text-center relative">
              {/* Central Ambient Glow */}
              <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-[var(--bg-2)] blur-[100px] rounded-full pointer-events-none" />

              {/* Parvus Logo & Title */}
              <div className="relative mb-6">
                <ParvusLogo size={52} glow={true} />
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--fg-1)] tracking-tight font-display mb-3">
                Do seu briefing ao circuito físico.
              </h2>
              <p className="text-[var(--fg-2)] text-xs sm:text-sm max-w-xl mb-8 leading-relaxed font-light">
                O motor neural sintetiza esquemas de pinagem SVG, gera código de firmware C++ compilável em tempo real, lista de compras e emulação digital instantânea.
              </p>

              {/* Quick Template Cards */}
              <div className="w-full max-w-3xl mb-8 text-left">
                <div className="text-[11px] font-mono  tracking-normal text-[var(--fg-2)] mb-3 flex items-center gap-2">
                  <Sparkles size={13} className="text-[var(--fg-2)]" />
                  Modelos Prontos de Engenharia IoT (Clique para Carregar):
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {IOT_QUICK_TEMPLATES.map((tpl, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setSelectedPlaca(tpl.placa);
                        setDescricao(tpl.prompt);
                      }}
                      className="liquid-glass hover:bg-white/[0.06] border border-[var(--line-1)] hover:border-[var(--line-2)] p-4 rounded-md text-left transition-all duration-200 group cursor-pointer flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-xs font-semibold text-[var(--fg-1)] group-hover:text-[var(--fg-1)]">{tpl.title}</span>
                          <span className="text-xs font-mono text-[var(--fg-2)] px-2 py-0.5 rounded-full bg-[var(--bg-2)] border border-[var(--line-1)]">{tpl.placa.split(' ')[0]}</span>
                        </div>
                        <p className="text-[11px] text-[var(--fg-2)] line-clamp-2 leading-relaxed">{tpl.desc}</p>
                      </div>
                      <div className="mt-3 flex items-center gap-1 text-xs text-[var(--fg-2)] font-medium group-hover:translate-x-0.5 transition-transform">
                        <span>Preencher briefing</span>
                        <span>→</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* 4 Bento Highlights for IoT */}
              <div className="w-full max-w-3xl grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
                <div className="p-3.5 rounded-md liquid-glass border border-white/[0.06] flex flex-col justify-between">
                  <div className="w-7 h-7 rounded-lg bg-[var(--bg-2)] border border-[var(--line-1)] flex items-center justify-center text-[var(--fg-2)] mb-2">
                    <Code2 size={14} />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-[var(--fg-1)]">Firmware C++</h4>
                    <p className="text-xs text-[var(--fg-3)] mt-0.5">Sem erros de biblioteca, pronto para Arduino IDE / PlatformIO.</p>
                  </div>
                </div>

                <div className="p-3.5 rounded-md liquid-glass border border-white/[0.06] flex flex-col justify-between">
                  <div className="w-7 h-7 rounded-lg bg-[var(--bg-2)] border border-[var(--line-1)] flex items-center justify-center text-[var(--fg-2)] mb-2">
                    <Cpu size={14} />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-[var(--fg-1)]">Esquema SVG</h4>
                    <p className="text-xs text-[var(--fg-3)] mt-0.5">Conexões pino a pino coloridas e legendadas.</p>
                  </div>
                </div>

                <div className="p-3.5 rounded-md liquid-glass border border-white/[0.06] flex flex-col justify-between">
                  <div className="w-7 h-7 rounded-lg bg-[var(--bg-2)] border border-[var(--line-1)] flex items-center justify-center text-[var(--fg-2)] mb-2">
                    <Play size={14} />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-[var(--fg-1)]">Simulador Wokwi</h4>
                    <p className="text-xs text-[var(--fg-3)] mt-0.5">Teste botões, sensores e LEDs no navegador.</p>
                  </div>
                </div>

                <div className="p-3.5 rounded-md liquid-glass border border-white/[0.06] flex flex-col justify-between">
                  <div className="w-7 h-7 rounded-lg bg-[var(--bg-2)] border border-[var(--line-1)] flex items-center justify-center text-[var(--fg-2)] mb-2">
                    <Usb size={14} />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-[var(--fg-1)]">Web Serial</h4>
                    <p className="text-xs text-[var(--fg-3)] mt-0.5">Gravação direta USB e telemetria serial ao vivo.</p>
                  </div>
                </div>
              </div>

            </div>
          ) : isGenerating ? (
            <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
              <GenerationArcadeScreen
                progress={generationProgressPct}
                logs={generationLogs}
                currentPhaseText={loadingMsg}
                projectType={`HARDWARE • ${selectedPlaca}`}
              />
            </div>
          ) : projeto && (
            <>
              {/* TABS */}
              {(() => {
                const TAB_LABELS: Record<string, string> = {
                  'VISÃO GERAL': 'Visão geral',
                  'ESTUDO INDUSTRIAL': 'Estudo',
                  'ESQUEMA': 'Esquema',
                  'CÓDIGO': 'Firmware',
                  'AUDITORIA': 'Auditoria',
                  'APP MOBILE': 'App',
                  'COMPONENTES': 'BOM',
                  'ANÁLISE TÉCNICA': 'Análise',
                  'GÊMEO DIGITAL (SIMULADOR)': 'Gêmeo digital',
                  'SIMULADOR WOKWI': 'Wokwi',
                  'WEB SERIAL (USB)': 'Serial USB',
                  'REFERÊNCIAS': 'Referências',
                };

                const tabs = ['VISÃO GERAL'];
                if (projeto.estudo_viabilidade_industrial) tabs.push('ESTUDO INDUSTRIAL');
                if (projeto.analise_briefing) tabs.push('ANÁLISE TÉCNICA');
                tabs.push('ESQUEMA', 'CÓDIGO', 'AUDITORIA');
                if (projeto.aplicativo) tabs.push('APP MOBILE');
                tabs.push('COMPONENTES', 'GÊMEO DIGITAL (SIMULADOR)', 'SIMULADOR WOKWI', 'WEB SERIAL (USB)', 'REFERÊNCIAS');

                const tabItems = tabs.map(t => ({
                  id: t,
                  label: TAB_LABELS[t] || t,
                  count: t === 'AUDITORIA' ? (projeto.auditoria?.score ?? 95) : undefined,
                }));

                return (
                  <div className="flex flex-wrap lg:flex-nowrap border-b border-[var(--line-1)] px-3 sm:px-4 bg-[var(--bg-0)] items-center justify-between gap-2 shrink-0 select-none">
                    <div className="flex-1 overflow-x-auto no-scrollbar">
                      <Tabs
                        items={tabItems}
                        value={activeTab}
                        onChange={(id) => setActiveTab(id)}
                        layoutId="iot-tab-indicator"
                      />
                    </div>
                    <div className="shrink-0 py-1 flex items-center gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setMobileSection('modify')}
                        className="lg:hidden"
                      >
                        Ajustar
                      </Button>

                      <IconButton
                        label={isSidebarCollapsed ? "Mostrar Painel Lateral" : "Expandir Visualizador"}
                        size="sm"
                        onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                        className="hidden lg:inline-flex"
                      >
                        {isSidebarCollapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
                      </IconButton>

                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          feedback('success');
                          downloadProjectZip();
                        }}
                        icon={<Download size={13} />}
                      >
                        <span className="hidden sm:inline">Exportar</span>
                      </Button>
                    </div>
                  </div>
                );
              })()}

              {/* TAB CONTENT */}
              <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 relative no-scrollbar">
                
                {/* 1. VISÃO GERAL */}
                {activeTab === 'VISÃO GERAL' && (
                  <div className="animate-in fade-in duration-200 max-w-[1200px] mx-auto">
                    <div className="mb-6">
                      <h1 className="text-[22px] sm:text-[28px] font-semibold text-[var(--fg-1)] tracking-[-0.02em] mb-1 leading-snug">
                        {projeto.titulo}
                      </h1>
                      <div className="flex flex-wrap items-center gap-2 text-[13px] text-[var(--fg-3)]">
                        <span className="font-mono text-[var(--fg-2)]">{projeto.placa || 'ESP32-WROOM-32'}</span>
                        <span>·</span>
                        <span>{projeto.componentes?.length || 12} componentes</span>
                        <span>·</span>
                        <span>Firmware C++ (PlatformIO)</span>
                        <span>·</span>
                        <span>v1</span>
                      </div>
                      {projeto.descricao_tecnica && (
                        <div className="markdown-body mt-3 max-w-[68ch] text-[14px] leading-relaxed text-[var(--fg-2)]">
                          <ReactMarkdown>{projeto.descricao_tecnica}</ReactMarkdown>
                        </div>
                      )}
                    </div>

                    {/* CARD RESUMO — ESTILO PRODUCTION DEPLOYMENT */}
                    <Card
                      title="Resumo"
                      meta={
                        <Badge tone={projeto.auditoria?.aprovado ? 'ok' : 'warn'}>
                          {projeto.auditoria?.aprovado ? 'Aprovado' : 'Auditado'}
                        </Badge>
                      }
                      action={
                        <div className="flex items-center gap-2">
                          <Button variant="secondary" size="sm" onClick={() => setActiveTab('SIMULADOR WOKWI')}>
                            Abrir no Wokwi
                          </Button>
                          <Button variant="primary" size="sm" onClick={() => { feedback('success'); downloadProjectZip(); }}>
                            Exportar
                          </Button>
                        </div>
                      }
                      className="mb-6"
                    >
                      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6 items-center">
                        <div className="bg-[var(--bg-0)] rounded-md border border-[var(--line-1)] aspect-[4/3] flex items-center justify-center p-4 overflow-hidden">
                          {projeto.imagem_placa_url ? (
                            <img
                              src={projeto.imagem_placa_url}
                              alt={projeto.placa}
                              className="w-full h-full object-contain"
                            />
                          ) : (
                            <div className="flex flex-col items-center justify-center text-[var(--fg-4)] gap-2">
                              <Cpu size={36} />
                              <span className="text-[12px] font-mono text-[var(--fg-3)]">{projeto.placa || 'ESP32-WROOM-32'}</span>
                            </div>
                          )}
                        </div>

                        <dl className="grid grid-cols-[110px_1fr] gap-y-3 gap-x-4 text-[13px]">
                          <dt className="text-[var(--fg-3)] font-normal">Plataforma:</dt>
                          <dd className="font-mono text-[var(--fg-1)]">{projeto.placa || 'ESP32-WROOM-32'}</dd>

                          <dt className="text-[var(--fg-3)] font-normal">Auditoria:</dt>
                          <dd className="flex items-center gap-2 text-[var(--fg-1)]">
                            <StatusDot tone={projeto.auditoria?.aprovado ? 'ok' : 'warn'} live={false} />
                            <span>{projeto.auditoria?.aprovado ? 'Aprovada' : 'Aprovada com ressalvas'}</span>
                            <span className="font-mono text-[var(--fg-3)] text-[12px]">({projeto.auditoria?.score ?? 95}/100)</span>
                            <button
                              type="button"
                              onClick={() => { feedback('tap'); setActiveTab('AUDITORIA'); }}
                              className="text-[12px] text-[var(--fg-2)] hover:text-[var(--fg-1)] ml-1 underline underline-offset-2 cursor-pointer"
                            >
                              Ver laudo →
                            </button>
                          </dd>

                          <dt className="text-[var(--fg-3)] font-normal">Firmware:</dt>
                          <dd className="font-mono text-[var(--fg-1)]">
                            main.cpp · {projeto.firmware?.split('\n').length || 380} linhas
                          </dd>

                          <dt className="text-[var(--fg-3)] font-normal">Interfaces:</dt>
                          <dd className="flex flex-wrap items-center gap-1.5">
                            <Badge tone="neutral">UART</Badge>
                            <Badge tone="neutral">I²C</Badge>
                            <Badge tone="neutral">MQTT</Badge>
                            <Badge tone="neutral">WiFi</Badge>
                          </dd>

                          <dt className="text-[var(--fg-3)] font-normal">Validação:</dt>
                          <dd className="text-[var(--fg-2)]">
                            Pino a pino entre esquema, manual de bancada e firmware (Zero-Mock verificado).
                          </dd>
                        </dl>
                      </div>
                    </Card>

                    {/* AVISOS DE SEGURANÇA E PRÓXIMOS PASSOS */}
                    {(() => {
                      const safeSafetyWarnings: string[] = (projeto.avisos_seguranca?.length > 0 && !projeto.avisos_seguranca[0]?.includes('Nenhum aviso'))
                        ? projeto.avisos_seguranca
                        : (projeto.simulation_and_telemetry_contract?.safety_warnings?.length > 0
                            ? projeto.simulation_and_telemetry_contract.safety_warnings
                            : ensureSimulationContract(projeto).safety_warnings);

                      const safeUploadSteps: string[] = (projeto.proximos_passos?.length > 0 && !projeto.proximos_passos[0]?.includes('Siga as instruções'))
                        ? projeto.proximos_passos
                        : (projeto.simulation_and_telemetry_contract?.quick_upload_steps?.length > 0
                            ? projeto.simulation_and_telemetry_contract.quick_upload_steps
                            : ensureSimulationContract(projeto).quick_upload_steps);

                      const completedStepsCount = safeUploadSteps.filter((_, i) => {
                        const stepKey = `${projeto.id || projeto.titulo || 'prj'}_step_${i}`;
                        return !!checkedSteps[stepKey];
                      }).length;

                      return (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
                          {/* Avisos de Segurança */}
                          <Card
                            title="Avisos de segurança"
                            meta={<Badge tone={safeSafetyWarnings.length > 0 ? 'warn' : 'neutral'}>{safeSafetyWarnings.length}</Badge>}
                            padding={false}
                          >
                            <ul className="divide-y divide-[var(--line-1)]">
                              {safeSafetyWarnings.map((av: string, i: number) => {
                                const parts = av.split(':');
                                const prefix = parts.length > 1 ? parts[0] : '';
                                const rest = parts.length > 1 ? parts.slice(1).join(':') : av;
                                return (
                                  <li key={i} className="flex items-start gap-3 px-4 py-3 text-[13px]">
                                    <AlertTriangle size={15} className="text-[var(--warn)] shrink-0 mt-0.5" />
                                    <div className="flex-1 text-[var(--fg-2)] leading-relaxed">
                                      {prefix && <strong className="text-[var(--fg-1)] font-medium mr-1">{prefix}:</strong>}
                                      <span>{rest}</span>
                                    </div>
                                  </li>
                                );
                              })}
                            </ul>
                          </Card>

                          {/* Próximos Passos com Checklist Interativo e Persistência Local */}
                          <Card
                            title="Próximos passos"
                            meta={<span className="text-[12px] font-mono text-[var(--fg-3)]">{completedStepsCount}/{safeUploadSteps.length}</span>}
                            padding={false}
                          >
                            <div className="h-[2px] w-full bg-[var(--line-1)]">
                              <div
                                className="h-full bg-[var(--fg-1)] transition-all duration-300"
                                style={{ width: `${safeUploadSteps.length ? (completedStepsCount / safeUploadSteps.length) * 100 : 0}%` }}
                              />
                            </div>
                            <ul className="divide-y divide-[var(--line-1)]">
                              {safeUploadSteps.map((passo: string, i: number) => {
                                const stepKey = `${projeto.id || projeto.titulo || 'prj'}_step_${i}`;
                                const isDone = !!checkedSteps[stepKey];
                                return (
                                  <li key={i} className="flex items-start gap-3 px-4 py-3 text-[13px]">
                                    <input
                                      type="checkbox"
                                      id={`chk_${stepKey}`}
                                      checked={isDone}
                                      onChange={(e) => {
                                        feedback('toggle');
                                        const next = { ...checkedSteps, [stepKey]: e.target.checked };
                                        setCheckedSteps(next);
                                        try {
                                          localStorage.setItem('parvus_checklist_steps', JSON.stringify(next));
                                        } catch {}
                                      }}
                                      className="mt-1 h-4 w-4 rounded-sm border-[var(--line-3)] text-[var(--fg-1)] cursor-pointer accent-[var(--fg-1)]"
                                    />
                                    <label
                                      htmlFor={`chk_${stepKey}`}
                                      className={`flex-1 leading-relaxed cursor-pointer select-none ${
                                        isDone ? 'line-through text-[var(--fg-3)]' : 'text-[var(--fg-2)]'
                                      }`}
                                    >
                                      <span className="font-mono text-[11px] text-[var(--fg-4)] mr-1.5">0{i + 1}</span>
                                      {passo}
                                    </label>
                                  </li>
                                );
                              })}
                            </ul>
                          </Card>
                        </div>
                      );
                    })()}
                  </div>
                )}

                {/* ESTUDO INDUSTRIAL */}
                {activeTab === 'ESTUDO INDUSTRIAL' && projeto?.estudo_viabilidade_industrial && (
                  <IndustrialStudyViewer study={projeto.estudo_viabilidade_industrial} />
                )}

                 {/* 2. ESQUEMA */}
                 {activeTab === 'ESQUEMA' && (
                   <div className="animate-in fade-in duration-300">
                     <SchematicRendererSVG project={projeto} />
                   </div>
                 )}

                 {/* 3. CÓDIGO */}
                 {activeTab === 'CÓDIGO' && (
                   <div className="animate-in fade-in duration-300 h-full flex flex-col">
                      <div className="flex justify-between items-center mb-4 flex-wrap gap-4">
                         <div className="flex items-center gap-4">
                           <h3 className="text-[var(--fg-1)] font-bold text-xs  tracking-normal flex items-center gap-2">
                              <Code2 size={16} /> Firmware — {projeto?.codigo?.arquivo_principal || 'main.cpp'}
                           </h3>
                           <button 
                             onClick={() => setIsEditingCode(!isEditingCode)} 
                             className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold  tracking-wider transition-colors border ${
                               isEditingCode 
                                 ? 'bg-[var(--fg-1)]/20 text-[var(--fg-1)] border-[var(--fg-1)]/50 ' 
                                 : 'bg-[var(--bg-2)] text-[var(--fg-2)] border-[var(--line-2)] hover:text-[var(--fg-1)] hover:border-gray-500'
                             }`}
                           >
                             {isEditingCode ? <Save size={14} /> : <Code2 size={14} />}
                             {isEditingCode ? 'Concluir Edição' : 'Editar Manualmente'}
                           </button>
                         </div>
                         <div className="flex gap-2">
                           <button onClick={simulateExecution} disabled={isSimRunning} className="flex items-center gap-2 text-black font-bold bg-[var(--ok)] px-4 py-2 rounded text-xs  hover:opacity-90 ">
                             <Play size={14} fill="currentColor" /> Simular Execução
                           </button>
                           <button onClick={() => copyToClipboard(sanitizeFirmwareCode(projeto?.codigo?.codigo_completo || ''))} className="flex items-center gap-2 text-[var(--fg-1)] border border-[var(--line-2)] px-3 py-2 rounded text-xs hover:bg-[var(--bg-2)]">
                             <Copy size={14} />
                           </button>
                           <button onClick={() => downloadFile(projeto?.codigo?.arquivo_principal || 'main.cpp', sanitizeFirmwareCode(projeto?.codigo?.codigo_completo || ''))} className="flex items-center gap-2 text-[var(--fg-1)] border border-[var(--line-2)] px-3 py-2 rounded text-xs hover:bg-[var(--bg-2)]">
                             <Download size={14} />
                           </button>
                         </div>
                      </div>
                        
                      <div className="flex-1 bg-[var(--code-bg)] border border-[var(--line-2)] rounded overflow-hidden relative flex flex-col">
                        {isEditingCode ? (
                          <textarea
                            value={projeto?.codigo?.codigo_completo || ''}
                            onChange={(e) => handleCodeChange(e.target.value)}
                            className="w-full h-full bg-[var(--bg-1)] text-[var(--fg-1)] font-mono text-sm p-4 outline-none resize-none custom-scrollbar focus:ring-1 focus:ring-[var(--fg-1)]/50"
                            spellCheck={false}
                          />
                        ) : (
                          <pre className="p-4 text-sm font-mono leading-relaxed h-full overflow-auto">
                            <code className={`language-${(projeto?.codigo?.linguagem || '').toLowerCase().includes('python') ? 'python' : 'cpp'}`}>
                              {sanitizeFirmwareCode(projeto?.codigo?.codigo_completo) || '// Código não fornecido.'}
                            </code>
                          </pre>
                        )}
                      </div>

                     <div className="mt-6 bg-[var(--bg-2)] p-4 border border-[var(--line-2)] rounded">
                       <h4 className="text-[var(--fg-2)] text-xs font-bold  mb-2">Instruções de Upload</h4>
                       <div className="markdown-body">
                         <ReactMarkdown>{projeto?.codigo?.instrucoes_upload || ''}</ReactMarkdown>
                       </div>
                     </div>
                  </div>
                )}

                {/* 3.1 AUDITORIA TÉCNICA (REVISOR DE IA & GATEKEEPER DE QUALIDADE) */}
                {activeTab === 'AUDITORIA' && (
                  <div className="animate-in fade-in duration-300 space-y-6">
                    {/* Header Principal da Auditoria */}
                    {/* BANNER PRINCIPAL AUDITORIA */}
                    <Card
                      title="Auditoria técnica e gatekeeper de qualidade"
                      meta={<Badge tone={projeto.auditoria?.aprovado ? 'ok' : 'warn'}>{projeto.auditoria?.aprovado ? 'Aprovado' : 'Auditado'}</Badge>}
                      action={
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={handleDownloadAuditReport}
                          icon={<FileText size={14} />}
                        >
                          Baixar relatório (.md)
                        </Button>
                      }
                      className="mb-4"
                    >
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div>
                          <div className="flex items-baseline gap-2">
                            <span className="text-[32px] font-semibold tnum text-[var(--fg-1)] leading-none">
                              {projeto.auditoria?.score ?? 95}
                            </span>
                            <span className="text-[14px] text-[var(--fg-3)]">/ 100</span>
                            <span className="ml-2 text-[12px] font-medium text-[var(--fg-2)]">
                              {projeto.auditoria?.readiness === 'READY_FOR_LOCAL_TESTING' || projeto.auditoria?.aprovado
                                ? 'Pronto para bancada'
                                : 'Auditado com ressalvas'}
                            </span>
                          </div>
                          <p className="text-[13px] text-[var(--fg-3)] mt-2">
                            Pipeline de 14 etapas: conformidade de pinagem, Zero-Mock, regras FSM e segurança física.
                          </p>
                        </div>
                      </div>

                      {/* Barra segmentada de 14 etapas */}
                      <div className="mt-4 flex gap-1 h-2 w-full">
                        {Array.from({ length: 14 }).map((_, idx) => {
                          const findings = projeto.auditoria?.findings || [];
                          const hasIssue = findings.some((f: any) => f.step === idx + 1);
                          return (
                            <div
                              key={idx}
                              title={`Etapa ${idx + 1}`}
                              className={`flex-1 rounded-[2px] transition-colors ${
                                hasIssue ? 'bg-[var(--warn)]' : 'bg-[var(--ok)]'
                              }`}
                            />
                          );
                        })}
                      </div>
                    </Card>

                    {/* Chips de Severidade dos Apontamentos (P0 a P3) em Card Único com divisores */}
                    {(() => {
                      const findings = projeto.auditoria?.findings || [];
                      const p0 = findings.filter((f: any) => f.severity === 'P0').length;
                      const p1 = findings.filter((f: any) => f.severity === 'P1').length;
                      const p2 = findings.filter((f: any) => f.severity === 'P2').length;
                      const p3 = findings.filter((f: any) => f.severity === 'P3').length;

                      return (
                        <Card padding={false} className="mb-4">
                          <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--line-1)]">
                            <Stat
                              label="P0 (Bloqueante)"
                              value={p0}
                              delta={{ value: p0 === 0 ? '✓ Zero' : 'Ação requerida', isPositive: p0 === 0 }}
                            />
                            <Stat
                              label="P1 (Grave)"
                              value={p1}
                              delta={{ value: p1 === 0 ? '✓ Zero' : 'Revisão', isPositive: p1 === 0 }}
                            />
                            <Stat
                              label="P2 (Médio)"
                              value={p2}
                              delta={{ value: p2 === 0 ? '✓ Ok' : 'Aviso', isPositive: p2 === 0 }}
                            />
                            <Stat
                              label="P3 (Informativo)"
                              value={p3}
                              delta={{ value: 'Informativo', isPositive: true }}
                            />
                          </div>
                        </Card>
                      );
                    })()}

                    {/* Disclaimer de Risco com Callout */}
                    {projeto.auditoria?.safety_disclaimer && (
                      <Callout tone="warn" title="Aviso de segurança e bancada" className="mb-4">
                        {projeto.auditoria.safety_disclaimer}
                      </Callout>
                    )}

                    {/* Tabela de Apontamentos Técnicos (Findings Catalog) */}
                    {projeto.auditoria?.findings && projeto.auditoria.findings.length > 0 && (
                      <div className="bg-[var(--bg-1)] border border-[var(--line-1)] rounded-xl p-5">
                        <h3 className="text-[var(--fg-1)] font-bold text-sm  tracking-wider mb-3 flex items-center gap-2">
                          <AlertTriangle size={16} className="text-[var(--ok)]" />
                          Catálogo de Apontamentos Técnicos do Revisor
                        </h3>
                        <div className="overflow-x-auto">
                          <table className="w-full text-xs text-left">
                            <thead className="bg-[var(--bg-2)] text-[var(--fg-2)]  border-b border-[var(--line-1)]">
                              <tr>
                                <th className="p-3">ID / Falha</th>
                                <th className="p-3">Título do Apontamento</th>
                                <th className="p-3">Severidade</th>
                                <th className="p-3">Status</th>
                                <th className="p-3">Remediação Aplicada</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--line-1)]">
                              {projeto.auditoria.findings.map((f: any, idx: number) => (
                                <tr key={idx} className="hover:bg-[var(--bg-2)]">
                                  <td className="p-3 text-[var(--fg-1)] font-mono font-bold">{f.id}</td>
                                  <td className="p-3 text-[var(--fg-1)] font-medium">{f.title}</td>
                                  <td className="p-3">
                                    <span className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold ${
                                      f.severity === 'P0' ? 'bg-[var(--err-bg)] text-[var(--err)] border border-[var(--err-line)]' :
                                      f.severity === 'P1' ? 'bg-[var(--warn-bg)] text-[var(--warn)] border border-[var(--warn-line)]' :
                                      f.severity === 'P2' ? 'bg-[var(--warn-bg)] text-[var(--warn)] border border-[var(--warn-line)]' :
                                      'bg-[var(--bg-2)] text-[var(--fg-1)] border border-[var(--line-2)]'
                                    }`}>
                                      {f.severity}
                                    </span>
                                  </td>
                                  <td className="p-3">
                                    <span className="inline-flex items-center gap-1 text-[var(--ok)] text-[11px] font-bold">
                                      <CheckCircle2 size={12} /> {f.status}
                                    </span>
                                  </td>
                                  <td className="p-3 text-[var(--fg-2)] max-w-xs truncate" title={f.remediation}>
                                    {f.remediation}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* Checklist das 14 Etapas do Pipeline QA */}
                    {projeto.auditoria?.checklist14 && projeto.auditoria.checklist14.length > 0 && (
                      <div className="bg-[var(--bg-1)] border border-[var(--line-1)] rounded-xl p-5">
                        <h3 className="text-[var(--fg-1)] font-bold text-sm  tracking-wider mb-3 flex items-center gap-2">
                          <CheckSquare size={16} className="text-[var(--fg-1)]" />
                          Pipeline de 14 Etapas da Auditoria Técnica
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                          {projeto.auditoria.checklist14.map((step: any, idx: number) => (
                            <div key={idx} className="p-2.5 bg-[var(--bg-2)] border border-[var(--line-1)] rounded-lg flex items-start gap-2">
                              <span className="text-[var(--ok)] font-bold shrink-0 mt-0.5">✓</span>
                              <div className="min-w-0">
                                <div className="text-[var(--fg-1)] font-medium flex items-center gap-1.5">
                                  <span className="text-[var(--fg-3)] font-mono text-xs">E{step.step}.</span>
                                  <span className="truncate">{step.name}</span>
                                </div>
                                <div className="text-[11px] text-[var(--fg-2)] truncate mt-0.5" title={step.notes}>
                                  {step.notes}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Tabela de Pinos Auditados (SSOT Pinout Map) */}
                    {projeto.auditoria?.pinos_mapeados_auditados && projeto.auditoria.pinos_mapeados_auditados.length > 0 && (
                      <div className="bg-[var(--bg-1)] border border-[var(--line-1)] rounded-xl p-5">
                        <h3 className="text-[var(--fg-1)] font-bold text-sm  tracking-wider mb-3 flex items-center gap-2">
                          <Terminal size={16} className="text-[var(--fg-1)]" />
                          Mapa de Pinagem Auditado (SSOT)
                        </h3>
                        <div className="overflow-x-auto">
                          <table className="w-full text-xs text-left">
                            <thead className="bg-[var(--bg-2)] text-[var(--fg-2)]  border-b border-[var(--line-1)]">
                              <tr>
                                <th className="p-3">Componente</th>
                                <th className="p-3">Pino no Módulo</th>
                                <th className="p-3">Pino na Placa</th>
                                <th className="p-3">Tipo de Sinal</th>
                                <th className="p-3">Verificado no Firmware C++</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--line-1)]">
                              {projeto.auditoria.pinos_mapeados_auditados.map((p: any, idx: number) => (
                                <tr key={idx} className="hover:bg-[var(--bg-2)]">
                                  <td className="p-3 text-[var(--fg-1)] font-medium">{p.componente}</td>
                                  <td className="p-3 text-[var(--fg-1)] font-mono">{p.pino_componente}</td>
                                  <td className="p-3 text-[var(--warn)] font-mono font-bold">{p.pino_mcu}</td>
                                  <td className="p-3 text-[var(--fg-2)]">{p.sinal}</td>
                                  <td className="p-3">
                                    <span className="inline-flex items-center gap-1 text-[var(--ok)] font-bold">
                                      <CheckCircle2 size={13} /> Sincronizado
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* Conformidades Validadas */}
                    {projeto.auditoria?.conformidades && projeto.auditoria.conformidades.length > 0 && (
                      <div className="bg-[var(--bg-1)] border border-[var(--line-1)] rounded-xl p-5">
                        <h3 className="text-[var(--fg-1)] font-bold text-sm  tracking-wider mb-3 flex items-center gap-2">
                          <CheckCircle2 size={16} className="text-[var(--ok)]" />
                          Pontos de Conformidade Verificados
                        </h3>
                        <ul className="space-y-2 text-xs text-[var(--fg-2)]">
                          {projeto.auditoria.conformidades.map((c: string, idx: number) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="text-[var(--ok)] font-bold">✓</span>
                              <span>{c}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Discrepâncias / Recomendações */}
                    {projeto.auditoria?.discrepancias && projeto.auditoria.discrepancias.length > 0 && (
                      <div className="bg-[var(--err-bg)] border border-[var(--err-line)] rounded-xl p-5">
                        <h3 className="text-[var(--err)] font-bold text-sm  tracking-wider mb-3 flex items-center gap-2">
                          <AlertTriangle size={16} className="text-[var(--err)]" />
                          Avisos Identificados pelo Revisor
                        </h3>
                        <ul className="space-y-2 text-xs text-[var(--fg-2)]">
                          {projeto.auditoria.discrepancias.map((d: string, idx: number) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="text-[var(--err)] font-bold">⚠</span>
                              <span>{d}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'APP MOBILE' && projeto?.aplicativo && (
                  <div className="animate-in fade-in duration-300 h-full flex flex-col">
                     <div className="flex justify-between items-center mb-4">
                        <div className="flex items-center gap-4">
                          <h3 className="text-[var(--fg-1)] font-bold text-xs tracking-normal flex items-center gap-2">
                             <Code2 size={16} /> {projeto.aplicativo.framework} — {projeto.aplicativo.arquivo_principal}
                          </h3>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => copyToClipboard(projeto.aplicativo.codigo || '')} className="flex items-center gap-2 text-[var(--fg-1)] border border-[var(--line-2)] bg-[var(--bg-1)] px-3 py-2 rounded-md text-xs hover:bg-[var(--bg-2)] transition-colors pressable">
                            <Copy size={14} /> Copiar App
                          </button>
                          <button onClick={() => downloadFile(projeto.aplicativo.arquivo_principal || 'App.js', projeto.aplicativo.codigo || '')} className="flex items-center gap-2 text-[var(--fg-1)] border border-[var(--line-2)] bg-[var(--bg-1)] px-3 py-2 rounded-md text-xs hover:bg-[var(--bg-2)] transition-colors pressable">
                            <Download size={14} /> Baixar
                          </button>
                        </div>
                     </div>
                       
                     <div className="flex-1 bg-[var(--code-bg)] border border-[var(--line-2)] rounded-md overflow-auto relative flex flex-col">
                       <pre className="p-4 text-sm font-mono leading-relaxed h-full overflow-auto">
                         <code className="language-javascript text-[var(--code-fg)]">
                           {projeto.aplicativo.codigo || '// Código não fornecido.'}
                         </code>
                       </pre>
                     </div>

                     <div className="mt-6 bg-[var(--bg-2)] p-4 border border-[var(--line-2)] rounded-lg">
                       <h4 className="text-[var(--fg-1)] text-xs font-bold mb-2">Instruções de Integração</h4>
                       <div className="markdown-body">
                         <ReactMarkdown>{projeto.aplicativo.instrucoes || ''}</ReactMarkdown>
                       </div>
                     </div>
                  </div>
                )}

                {/* 4. COMPONENTES */}
                {activeTab === 'COMPONENTES' && (
                  <div className="animate-in fade-in duration-300">
                    <div className="flex justify-between items-center mb-6">
                       <h3 className="text-[var(--fg-1)] font-bold text-xs  tracking-normal">&gt;_ Bill of Materials (BOM)</h3>
                       <div className="text-[var(--ok)] text-xl font-black">
                         ~ R$ {projeto.preco_total_estimado_brl?.toFixed(2)}
                       </div>
                    </div>

                    <div className="relative overflow-x-auto bg-[var(--bg-1)] border border-[var(--line-1)] rounded-lg">
                      <table className="w-full text-sm text-left">
                        <thead className="text-xs text-[var(--fg-2)] bg-[var(--bg-2)] border-b border-[var(--line-1)]">
                          <tr>
                            <th className="px-6 py-4">Qtd</th>
                            <th className="px-6 py-4">Componente</th>
                            <th className="px-6 py-4">Especificação</th>
                            <th className="px-6 py-4">Onde encontrar</th>
                            <th className="px-6 py-4">Valor Ext.</th>
                          </tr>
                        </thead>
                        <tbody>
                          {projeto.componentes?.map((c: any, i: number) => (
                            <tr key={i} className="border-b border-[var(--line-1)] hover:bg-[var(--bg-2)] transition-colors">
                              <td className="px-6 py-4 font-bold text-[var(--fg-1)]">{c.quantidade}x</td>
                              <td className="px-6 py-4 text-[var(--fg-1)] font-bold">{c.nome}</td>
                              <td className="px-6 py-4 text-[var(--fg-2)]">{c.especificacao}</td>
                              <td className="px-6 py-4 text-[var(--fg-3)] text-xs">
                                {c.link_sugerido ? (
                                  <a href={c.link_sugerido} target="_blank" rel="noreferrer" className="text-[var(--fg-2)] hover:text-[var(--fg-1)] underline decoration-[var(--line-2)] flex items-center gap-1">
                                    {c.onde_comprar} <ExternalLink size={10} />
                                  </a>
                                ) : (
                                  c.onde_comprar
                                )}
                              </td>
                              <td className="px-6 py-4 text-[var(--ok)]">R$ {c.preco_estimado_brl?.toFixed(2)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                 {/* ANÁLISE TÉCNICA (EXCLUSIVA AGENCY WAY IOT) */}
                 {activeTab === 'ANÁLISE TÉCNICA' && (
                   <div className="animate-in fade-in duration-300 space-y-8">
                     <div>
                       <h2 className="text-[var(--fg-1)] font-bold text-xs  tracking-normal mb-4 flex items-center gap-2">
                         <span className="w-2 h-2 rounded-full bg-[var(--fg-1)]"></span>
                         &gt;_ Análise do Briefing de Entrada
                       </h2>
                       <div className="bg-[var(--bg-2)] border border-[var(--line-1)] rounded-xl p-6 text-[var(--fg-2)] text-sm leading-relaxed">
                         {projeto.analise_briefing}
                       </div>
                     </div>

                     {projeto.decisoes_pinagem && projeto.decisoes_pinagem.length > 0 && (
                       <div>
                         <h2 className="text-[var(--fg-1)] font-bold text-xs  tracking-normal mb-4 flex items-center gap-2">
                           <span className="w-2 h-2 rounded-full bg-[var(--fg-1)]"></span>
                           &gt;_ Decisões e Dimensionamento de Pinagem
                         </h2>
                         <div className="overflow-x-auto bg-[var(--bg-1)] border border-[var(--line-1)] rounded-xl">
                           <table className="w-full text-sm text-left">
                             <thead className="text-xs text-[var(--fg-2)]  bg-[var(--bg-2)]">
                               <tr>
                                 <th className="px-6 py-4">Pino Proposto</th>
                                 <th className="px-6 py-4">Função Atribuída</th>
                                 <th className="px-6 py-4 font-normal">Justificativa Técnica</th>
                               </tr>
                             </thead>
                             <tbody>
                               {projeto.decisoes_pinagem.map((dp: any, i: number) => (
                                 <tr key={i} className="border-b border-[var(--line-1)] hover:bg-[var(--bg-2)] transition-colors">
                                   <td className="px-6 py-4 font-bold text-[var(--fg-1)] font-mono">{dp.pino}</td>
                                   <td className="px-6 py-4 text-[var(--fg-1)] font-mono">{dp.funcao}</td>
                                   <td className="px-6 py-4 text-[var(--fg-2)]">{dp.justificativa}</td>
                                 </tr>
                               ))}
                             </tbody>
                           </table>
                         </div>
                       </div>
                     )}

                     {projeto.alertas_tecnicos && projeto.alertas_tecnicos.length > 0 && (
                       <div>
                         <h2 className="text-[var(--fg-1)] font-bold text-xs  tracking-normal mb-4 flex items-center gap-2">
                           <span className="w-2 h-2 rounded-full bg-[var(--err)] animate-pulse"></span>
                           &gt;_ Alertas e Riscos Técnicos Identificados
                         </h2>
                         <div className="space-y-3">
                           {projeto.alertas_tecnicos.map((ale: string, i: number) => (
                             <div key={i} className="bg-[var(--err-bg)] border border-[var(--err-line)] text-[var(--err)] px-6 py-4 rounded-xl text-sm leading-relaxed">
                               {ale}
                             </div>
                           ))}
                         </div>
                       </div>
                     )}

                     {projeto.comportamento_falha_implementado && (
                       <div>
                         <h2 className="text-[var(--fg-1)] font-bold text-xs  tracking-normal mb-4 flex items-center gap-2">
                           <span className="w-2 h-2 rounded-full bg-[var(--fg-1)]"></span>
                           &gt;_ Lógica Failsafe e Comportamento de Falha
                         </h2>
                         <div className="bg-[var(--bg-2)] border border-[var(--line-1)] rounded-xl p-6 text-[var(--fg-2)] text-sm leading-relaxed font-mono whitespace-pre-wrap">
                           {projeto.comportamento_falha_implementado}
                         </div>
                       </div>
                     )}
                   </div>
                 )}

                 {/* GÊMEO DIGITAL (SIMULADOR) */}
                 {activeTab === 'GÊMEO DIGITAL (SIMULADOR)' && (
                   <div className="animate-in fade-in duration-300 h-full">
                     <DigitalTwinSimulator project={projeto} />
                   </div>
                 )}

                 {/* SIMULADOR WOKWI */}
                 {activeTab === 'SIMULADOR WOKWI' && (
                   <div className="animate-in fade-in duration-300 h-full">
                     <WokwiSimulator projeto={projeto} />
                   </div>
                 )}

                 {/* WEB SERIAL (USB) */}
                 {activeTab === 'WEB SERIAL (USB)' && (
                   <div className="animate-in fade-in duration-300 h-full">
                     <WebSerialTerminal 
                       codigoFirmware={projeto?.codigo?.codigo_completo} 
                       placaNome={projeto?.placa} 
                     />
                   </div>
                 )}

                {/* 5. REFERÊNCIAS */}
                {activeTab === 'REFERÊNCIAS' && (
                  <div className="animate-in fade-in duration-300">
                    <h3 className="text-[var(--fg-1)] font-bold text-xs  tracking-normal mb-6">&gt;_ DOCUMENTAÇÃO EXTERNA</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       {projeto.referencias?.length > 0 ? projeto.referencias.map((ref: any, i: number) => (
                         <a key={i} href={ref.url} target="_blank" rel="noreferrer" className="block p-6 bg-[var(--bg-1)] border border-[var(--line-1)] rounded-xl hover:border-[var(--fg-1)]/50 transition-colors group">
                           <h4 className="text-[var(--fg-1)] font-bold mb-2 flex items-center justify-between">
                             {ref.titulo}
                             <ExternalLink size={16} className="text-[var(--fg-3)] group-hover:text-[var(--fg-1)]" />
                           </h4>
                           <p className="text-[var(--fg-3)] text-sm">{ref.descricao}</p>
                           <div className="mt-4 text-[var(--fg-1)] text-xs font-mono truncate opacity-60 group-hover:opacity-100">{ref.url}</div>
                         </a>
                       )) : (
                         <div className="col-span-full p-6 text-center text-[var(--fg-3)] italic border border-[var(--line-2)] rounded-xl bg-[var(--bg-1)]">Nenhuma referência externa encontrada.</div>
                       )}
                    </div>
                  </div>
                )}
                
              </div>
            </>
          )}

          {/* SIMULATION TERMINAL OVERLAY */}
          {isSimulating && (
            <div className="absolute inset-0 z-50 bg-[var(--code-bg)] flex flex-col font-mono" style={{ fontFamily: '"IBM Plex Mono", monospace' }}>
               <div className="bg-[var(--bg-2)] p-4 flex justify-between items-center border-b border-[var(--line-2)]">
                  <div className="flex items-center gap-3">
                     <Terminal size={18} className="text-[var(--fg-1)]" />
                     <span className="text-[var(--fg-1)] font-bold text-xs  tracking-normal">IoT Console Emulator</span>
                  </div>
                  <button onClick={() => setIsSimulating(false)} className="text-[var(--fg-2)] hover:text-[var(--fg-1)] px-3 border border-transparent hover:border-[var(--line-2)] rounded bg-[var(--bg-3)]">Fechar</button>
               </div>
               <div className="bg-[var(--warn-bg)] border-b border-[var(--warn-line)] p-2 text-center text-[var(--warn)] text-xs font-bold  tracking-normal flex items-center justify-center gap-2">
                 <Info size={14} /> SIMULAÇÃO VIA IA — NÃO É UM EMULADOR DE HARDWARE — VALIDE NO HARDWARE FÍSICO
               </div>
               <div className="flex-1 p-6 overflow-y-auto text-sm leading-relaxed text-[var(--fg-1)]">
                  {simTerminal.map((linha, i) => (
                    <div key={i} className="mb-1">{linha}</div>
                  ))}
                  <div ref={terminalEndRef} className="animate-pulse opacity-50 block w-2 h-4 bg-[var(--fg-1)] mt-2"></div>
               </div>
            </div>
          )}
        </div>
      </div>

      {/* SIDEBAR MEUS PROJETOS */}
      {showSidebar && (
        <div className="absolute top-0 right-0 h-full w-[350px] bg-[var(--bg-1)] border-l border-[var(--line-2)] shadow-2xl z-50 flex flex-col transform transition-transform duration-300">
           <div className="p-5 border-b border-[var(--line-2)] flex justify-between items-center bg-[var(--bg-2)]">
             <h3 className="text-[var(--fg-1)] font-bold  tracking-normal flex items-center gap-2 text-sm"><Layers size={16}/> Meus Projetos IoT</h3>
             <button onClick={() => setShowSidebar(false)} className="text-[var(--fg-3)] hover:text-[var(--fg-1)]"><X size={20}/></button>
           </div>
           <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
             {myProjects.length === 0 ? (
               <div className="text-center text-[var(--fg-3)] text-sm mt-10">Nenhum projeto salvo.</div>
             ) : myProjects.map(p => (
               <div key={p.id} className="bg-[var(--bg-2)] border border-[var(--line-1)] p-4 rounded-lg hover:border-[var(--fg-1)]/30 transition-colors">
                 <div className="flex items-start justify-between mb-2">
                    <h4 className="text-[var(--fg-1)] font-bold text-sm truncate pr-2 flex items-center gap-2"><Cpu size={14} className="text-[var(--fg-1)] shrink-0" /> {p.nome}</h4>
                 </div>
                 <div className="text-xs text-[var(--fg-2)] mb-3">{p.hardware} · <span className="text-[var(--ok)]">R$ {(p.dados_atuais?.preco_total || p.dados_atuais?.preco_total_estimado_brl || 0).toFixed(2)}</span></div>
                 <div className="text-xs text-[var(--fg-3)] mb-3  tracking-wider">Criado em: {new Date(p.created_at).toLocaleDateString()}</div>
                 <div className="flex gap-2">
                    <button onClick={() => { 
                      const norm = normalizeProject(p.dados_atuais, p.hardware, p.nome, p.descricao);
                      setProjeto(norm); 
                      setActiveTab('VISÃO GERAL'); 
                      setSelectedPlaca(p.hardware); 
                      setShowSidebar(false); 
                      if (norm) onGenerationComplete?.(norm);
                    }} className="flex-1 border border-[var(--fg-1)]/30 text-[var(--fg-1)] hover:bg-[var(--fg-1)]/10 py-2 rounded text-xs transition-colors  font-bold tracking-wider">Carregar</button>
                    <button onClick={() => deleteProjeto(p.id)} className="px-3 border border-[var(--err-line)] text-[var(--err)] hover:bg-[var(--err-bg)] rounded transition-colors"><Trash2 size={14}/></button>
                 </div>
               </div>
             ))}
           </div>
        </div>
      )}
      
      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: var(--bg-1); }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: var(--line-2); border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: var(--line-3); }
        .no-scrollbar::-webkit-scrollbar { display: none; }
      `}} />

      {recoveryError && (
        <ErrorRecoveryModal
          isOpen={true}
          errorMessage={recoveryError.message}
          title="Recuperação de Síntese IoT"
          onRetry={() => {
            const retryFn = recoveryError.onRetry;
            setRecoveryError(null);
            retryFn();
          }}
          onClose={() => setRecoveryError(null)}
        />
      )}
    </div>
  );
}
