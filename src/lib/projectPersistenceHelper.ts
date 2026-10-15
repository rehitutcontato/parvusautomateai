// ============================================================================
// PARVUS INTELLIGENCE V3.0 - UNIVERSAL PROJECT PERSISTENCE & PACKAGING ENGINE
// Responsável por empacotar, comprimir e restaurar 100% de qualquer projeto gerado
// (Software Full-Stack, Hardware C++, Esquemas, Gêmeo Digital e Contrato de Telemetria)
// ============================================================================

import { ensureSimulationContract, repairIncompleteIotProject } from './iotRepairHelper';

export interface ProjectPackOptions {
  id?: string | number;
  titulo: string;
  problema: string;
  tipo: string;
  complexidade?: string;
  tecnologias?: string[];
  htmlGerado?: string;
  nodeGerado?: any;
  iotProject?: any;
  simulation_and_telemetry_contract?: any;
  respostas?: Record<string, string>;
  is_unlocked?: boolean;
}

export interface PackedProjectPayload {
  titulo: string;
  problema: string;
  tipo: string;
  complexidade: string;
  tecnologias: string[];
  html_gerado: string;
  node_gerado: any;
  arquitetura_ascii: string;
  respostas: Record<string, string>;
  status: string;
  preview_metadata: Record<string, any>;
  full_source_payload: Record<string, any>;
}

export interface UnpackedProject {
  id: string | number;
  titulo: string;
  tipo: string;
  data: string;
  problema: string;
  complexidade: string;
  tecnologias: string[];
  htmlGerado: string;
  nodeGerado: any;
  iotProject: any;
  simulation_and_telemetry_contract: any;
  preview_metadata: any;
  full_source_payload: any;
  is_unlocked: boolean;
}

/**
 * Empacota com alta densidade e compressão de redundâncias todo o artefato do projeto.
 * Garante que nada se perca entre o gerador, o banco de dados Supabase e o LocalStorage.
 */
export function packProjectForStorage(options: ProjectPackOptions): PackedProjectPayload {
  const {
    titulo = 'Projeto Parvus InTelligence',
    problema = '',
    tipo = 'SOFTWARE',
    complexidade = 'INTERMEDIARIO',
    tecnologias = [],
    htmlGerado = '',
    nodeGerado = null,
    respostas = {},
    is_unlocked = false
  } = options;

  // 1. Sanitiza e garante o IoT Project completo
  let iotProject = options.iotProject || null;
  if (iotProject) {
    iotProject = repairIncompleteIotProject(iotProject, problema || titulo, iotProject.placa || 'ESP32 WROOM-32');
  } else if ((tipo === 'HARDWARE' || tipo === 'HIBRIDO') && nodeGerado?.codigo_placa) {
    iotProject = repairIncompleteIotProject({
      titulo,
      placa: 'ESP32 WROOM-32',
      descricao_tecnica: problema,
      codigo: {
        linguagem: 'C++',
        codigo_completo: nodeGerado.codigo_placa,
        dependencias: ['WiFi', 'PubSubClient', 'ArduinoJson']
      },
      pdf_pecas: nodeGerado.pdf_pecas,
      pdf_montagem: nodeGerado.pdf_montagem,
      pdf_documentacao: nodeGerado.pdf_documentacao,
      pdf_setup: nodeGerado.pdf_setup
    }, problema, 'ESP32 WROOM-32');
  }

  // 2. Extrai e preserva o Contrato do Gêmeo Digital (Digital Twin)
  const contract = options.simulation_and_telemetry_contract ||
    iotProject?.simulation_and_telemetry_contract ||
    (iotProject ? ensureSimulationContract(iotProject, problema || titulo, iotProject.placa) : null);

  if (iotProject && contract) {
    iotProject.simulation_and_telemetry_contract = contract;
  }

  // 3. Compactação para preview_metadata (Metadados leves para listagens rápidas e paywall)
  const preview_metadata = {
    titulo,
    tipo,
    resumo: titulo,
    descricao: problema ? problema.substring(0, 300) : '',
    tecnologias: Array.isArray(tecnologias) ? tecnologias.slice(0, 8) : [],
    hardware_placa: iotProject?.placa || null,
    sensores_resumo: contract?.virtual_sensors?.map((s: any) => ({ id: s.id, label: s.label, unit: s.unit })) || [],
    atuadores_resumo: contract?.virtual_actuators?.map((a: any) => ({ id: a.id, label: a.label, pin: a.pin })) || [],
    has_iot: Boolean(iotProject),
    has_software: Boolean(htmlGerado || nodeGerado),
    saved_at: new Date().toISOString()
  };

  // 4. Compactação para full_source_payload (O cofre completo de dados)
  const full_source_payload = {
    htmlGerado,
    nodeGerado,
    iotProject,
    simulation_and_telemetry_contract: contract,
    structuredHardware: iotProject,
    flow_ast: nodeGerado?.flow_ast || null,
    respostas,
    schema_version: '3.0',
    empacotado_em: new Date().toISOString()
  };

  return {
    titulo,
    problema,
    tipo,
    complexidade,
    tecnologias,
    html_gerado: htmlGerado,
    node_gerado: nodeGerado,
    arquitetura_ascii: nodeGerado?.arquitetura_ascii || '',
    respostas,
    status: 'gerado',
    preview_metadata,
    full_source_payload
  };
}

/**
 * Desempacota e hidrata integralmente o projeto a partir de qualquer registro
 * vindo do Supabase (tabela projects / iot_devices) ou do LocalStorage.
 */
export function unpackProjectFromStorage(dbItem: any): UnpackedProject {
  if (!dbItem) {
    return {
      id: Date.now(),
      titulo: 'Projeto Vazio',
      tipo: 'SOFTWARE',
      data: new Date().toLocaleString('pt-BR'),
      problema: '',
      complexidade: 'INTERMEDIARIO',
      tecnologias: [],
      htmlGerado: '',
      nodeGerado: null,
      iotProject: null,
      simulation_and_telemetry_contract: null,
      preview_metadata: {},
      full_source_payload: {},
      is_unlocked: false
    };
  }

  const payload = dbItem.full_source_payload || {};
  const preview = dbItem.preview_metadata || {};

  // Extrai componentes de software
  const htmlGerado = payload.htmlGerado || dbItem.html_gerado || dbItem.htmlGerado || '';
  const nodeGerado = payload.nodeGerado || dbItem.node_gerado || dbItem.nodeGerado || null;

  // Extrai componentes de hardware / IoT
  let iotProject = payload.iotProject || payload.structuredHardware || dbItem.iotProject || dbItem.dados_atuais || null;

  // Extrai o contrato do simulador de telemetria
  let contract = payload.simulation_and_telemetry_contract ||
    iotProject?.simulation_and_telemetry_contract ||
    dbItem.simulation_and_telemetry_contract ||
    null;

  const rawTitle = dbItem.titulo || preview.titulo || dbItem.nome || 'Projeto Recuperado';
  const rawProb = dbItem.problema || preview.descricao || '';
  const rawPlaca = iotProject?.placa || preview.hardware_placa || dbItem.hardware || 'ESP32 WROOM-32';

  // Se for projeto de hardware e o iotProject ou contrato estiverem ausentes, repara com o contexto do título
  if (iotProject) {
    iotProject = repairIncompleteIotProject(iotProject, rawProb || rawTitle, rawPlaca);
    if (!contract && iotProject.simulation_and_telemetry_contract) {
      contract = iotProject.simulation_and_telemetry_contract;
    }
  } else if (dbItem.tipo === 'HARDWARE' || dbItem.tipo === 'HIBRIDO' || nodeGerado?.codigo_placa) {
    iotProject = repairIncompleteIotProject({
      titulo: rawTitle,
      placa: rawPlaca,
      descricao_tecnica: rawProb,
      codigo: {
        linguagem: 'C++',
        codigo_completo: nodeGerado?.codigo_placa || '',
        dependencias: ['WiFi', 'PubSubClient', 'ArduinoJson']
      },
      pdf_pecas: nodeGerado?.pdf_pecas,
      pdf_montagem: nodeGerado?.pdf_montagem,
      pdf_documentacao: nodeGerado?.pdf_documentacao,
      pdf_setup: nodeGerado?.pdf_setup
    }, rawProb || rawTitle, rawPlaca);
    contract = iotProject.simulation_and_telemetry_contract;
  }

  if (iotProject && contract) {
    iotProject.simulation_and_telemetry_contract = contract;
  }

  return {
    id: dbItem.id || Date.now(),
    titulo: rawTitle,
    tipo: dbItem.tipo || preview.tipo || 'SOFTWARE',
    data: dbItem.created_at ? new Date(dbItem.created_at).toLocaleString('pt-BR') : (dbItem.data || new Date().toLocaleString('pt-BR')),
    problema: rawProb,
    complexidade: dbItem.complexidade || 'INTERMEDIARIO',
    tecnologias: dbItem.tecnologias || preview.tecnologias || [],
    htmlGerado,
    nodeGerado,
    iotProject,
    simulation_and_telemetry_contract: contract,
    preview_metadata: preview,
    full_source_payload: payload,
    is_unlocked: Boolean(dbItem.is_unlocked)
  };
}
