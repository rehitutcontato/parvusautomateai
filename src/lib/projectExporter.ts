import { generateSystemDocumentationPdf } from './pdfDocumentationHelper';
import { formatProjectShortSlug } from './serverSanitizer';
import JSZip from 'jszip';
import { generateDockerFiles } from './dockerGenerator';
import { extractOrGenerateSqlSchema } from './sqlSchemaHelper';
import { generateWokwiDiagram } from './wokwiHelper';
import { injectIotPackageToZip } from './iotPackageExporter';
import {
  sanitizeAndRepairServerJs,
  sanitizeAndRepairPackageJson,
  generate1ClickLaunchers
} from './serverSanitizer';

export interface ProjectExportOptions {
  projectName?: string;
  problemDescription?: string;
  projectType?: string;
  generatedHtml?: string;
  generatedNode?: any;
  envConfig?: Record<string, string>;
  classification?: { tipo?: string; resumo?: string };
}

export async function exportCompleteProjectZip(options: ProjectExportOptions): Promise<Blob> {
  const zip = new JSZip();
  const rawName = options.projectName || options.classification?.resumo || 'projetoparvus1';
  const shortSlug = formatProjectShortSlug(rawName);
  const safeName = shortSlug;
  const projectType = options.projectType || options.classification?.tipo || 'SOFTWARE';
  const displayName = (options.projectName && options.projectName.length <= 30 && !options.projectName.includes('.'))
    ? options.projectName
    : shortSlug;

  // 1. Sanitizar e blindar o Frontend SPA (Raiz e pastas src/ e public/)
  let processedHtml = options.generatedHtml || '';
  if (processedHtml && !processedHtml.includes('id="parvus-persistence-bridge"')) {
    const bridgeScript = `\n<script id="parvus-persistence-bridge">
// PARVUS PERSISTENCE BRIDGE (Sincronização Bidirecional Local em Arquivo JSON)
(function() {
  if (typeof window === 'undefined' || !window.location.protocol.startsWith('http')) return;

  const STORAGE_API = '/api/v1/storage';
  const SYNC_API = '/api/v1/storage/sync';

  // 1. Restaurar estado persistido do servidor ao carregar a página
  window.addEventListener('DOMContentLoaded', async () => {
    try {
      const res = await fetch(STORAGE_API);
      if (res.ok) {
        const data = await res.json();
        window.__PARVUS_PERSISTED_STATE__ = data;

        // Se houver dados gravados do localStorage, restaurar chaves
        if (data && typeof data === 'object' && data.__localStorage__) {
          Object.keys(data.__localStorage__).forEach(k => {
            try { localStorage.setItem(k, data.__localStorage__[k]); } catch(e){}
          });
        }

        window.dispatchEvent(new CustomEvent('parvus:persistence-loaded', { detail: data }));
      }
    } catch(err) {
      console.warn('[PARVUS BRIDGE] Servidor local offline ou erro ao restaurar:', err);
    }
  });

  // 2. Interceptar localStorage para auto-sincronizar alterações com database.json
  let syncTimeout = null;
  function scheduleSync() {
    clearTimeout(syncTimeout);
    syncTimeout = setTimeout(() => {
      try {
        const localData = {};
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k) localData[k] = localStorage.getItem(k);
        }
        fetch(SYNC_API, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ __localStorage__: localData })
        }).catch(() => {});
      } catch(e) {}
    }, 500);
  }

  try {
    const origSetItem = localStorage.setItem.bind(localStorage);
    localStorage.setItem = function(k, v) {
      origSetItem(k, v);
      scheduleSync();
    };

    const origRemoveItem = localStorage.removeItem.bind(localStorage);
    localStorage.removeItem = function(k) {
      origRemoveItem(k);
      scheduleSync();
    };

    const origClear = localStorage.clear.bind(localStorage);
    localStorage.clear = function() {
      origClear();
      scheduleSync();
    };
  } catch(e) {}
})();
</script>\n`;
    if (processedHtml.includes('</body>')) {
      processedHtml = processedHtml.replace('</body>', `${bridgeScript}</body>`);
    } else {
      processedHtml += bridgeScript;
    }
  }

  if (processedHtml) {
    zip.file('index.html', processedHtml);
    const srcFolder = zip.folder('src');
    if (srcFolder) {
      srcFolder.file('index.html', processedHtml);
    }
    const publicFolder = zip.folder('public');
    if (publicFolder) {
      publicFolder.file('index.html', processedHtml);
    }
  }

  // 2. Sanitizar e blindar o Backend Node.js (Garante 100% sintaxe válida e persistência)
  const serverJsContent = sanitizeAndRepairServerJs(options.generatedNode?.server_js, {
    projectName: shortSlug
  });
  const packageJsonContent = sanitizeAndRepairPackageJson(
    options.generatedNode?.package_json,
    serverJsContent,
    safeName
  );

  zip.file('server.js', serverJsContent);
  zip.file('package.json', packageJsonContent);

  const serverFolder = zip.folder('server');
  if (serverFolder) {
    serverFolder.file('server.js', serverJsContent);
    serverFolder.file('package.json', packageJsonContent);
  }

  // 3. Launchers 1-Clique e Persistência de Dados Local (Windows, Mac/Linux e Atalho de Área de Trabalho)
  const launchers = generate1ClickLaunchers(displayName);

  zip.file('start.bat', launchers.startBat || launchers.batLauncher);
  zip.file('start.sh', launchers.startSh || launchers.shLauncher);
  zip.file('INICIAR_SISTEMA.bat', launchers.batLauncher);
  zip.file('iniciar.sh', launchers.shLauncher);
  zip.file('CRIAR_ATALHO_AREA_DE_TRABALHO.bat', launchers.desktopShortcutBat);
  zip.file('COMO_EXECUTAR_LEIA_ME.txt', launchers.readmeTxt);
  zip.file('desktop_shortcut_instructions.txt', launchers.desktopInstructionsTxt);
  zip.file('data/database.json', launchers.initialDatabaseJson);

  // 3.1 Manifesto de Topologia Dinâmica da Arquitetura
  const topologyManifest = options.generatedNode?.topology_manifest || {
    projectName: rawName,
    projectType: projectType,
    generatedAt: new Date().toISOString(),
    nodes: options.generatedNode?.flow_ast?.nodes || [],
    edges: options.generatedNode?.flow_ast?.edges || []
  };
  zip.file('topology_manifest.json', JSON.stringify(topologyManifest, null, 2));

  if (serverFolder) {
    serverFolder.file('start.bat', launchers.startBat || launchers.batLauncher);
    serverFolder.file('start.sh', launchers.startSh || launchers.shLauncher);
    serverFolder.file('INICIAR_SISTEMA.bat', launchers.batLauncher);
    serverFolder.file('iniciar.sh', launchers.shLauncher);
    serverFolder.file('data/database.json', launchers.initialDatabaseJson);
  }

  // 4. Guia de Inicialização Completo no README.md
  const readmeContent = `# ${shortSlug}
> Sistema Full-Stack Gerado pelo **Parvus InTelligence Enterprise** com Launchers 1-Clique e Persistência Local.

---

## ⚡ COMO EXECUTAR EM 1 CLIQUE (SEM PRECISAR DE TERMINAL):

### No Windows:
1. Extraia este arquivo ZIP em qualquer pasta da sua máquina.
2. Dê dois cliques no arquivo:
   👉 **\`INICIAR_SISTEMA.bat\`**
3. O sistema instala tudo sozinho e abre automaticamente em:
   **[http://localhost:3000](http://localhost:3000)**!

💡 **Dica - Salvar na Área de Trabalho:**
Dê dois cliques no arquivo **\`CRIAR_ATALHO_AREA_DE_TRABALHO.bat\`** para criar um ícone na sua Área de Trabalho e abrir o sistema com 1 clique sempre que quiser!

### No Linux ou macOS:
\`\`\`bash
chmod +x iniciar.sh
./iniciar.sh
\`\`\`

---

## 💻 Como Executar no VS Code / Terminal:

1. Abra a pasta no **VS Code** (\`code .\`).
2. Abra o terminal integrado do VS Code (\`Ctrl + \`\` ou \`Terminal -> Novo Terminal\`).
3. Execute:
   \`\`\`bash
   npm install
   npm run dev
   \`\`\`
4. Acesse seu navegador em: **[http://localhost:3000](http://localhost:3000)**!

---

## 📁 Persistência de Dados Local:
Todos os registros e dados inseridos na aplicação são salvos automaticamente no arquivo:
\`data/database.json\`
Seus dados nunca se perdem ao fechar ou reiniciar o servidor!

---

## 📁 Estrutura de Pastas:
- \`INICIAR_SISTEMA.bat\`: Launcher automático de 1 clique para Windows.
- \`iniciar.sh\`: Launcher automático de 1 clique para Linux / macOS.
- \`CRIAR_ATALHO_AREA_DE_TRABALHO.bat\`: Criador de atalho direto na Área de Trabalho.
- \`COMO_EXECUTAR_LEIA_ME.txt\`: Guia simples passo a passo em português.
- \`data/database.json\`: Banco de dados JSON local persistente.
- \`index.html\`, \`src/\` e \`public/\`: Frontend Single Page Application (HTML5, Tailwind CSS, Componentes Reativos).
- \`server.js\` e \`server/\`: Backend Node.js / Express modular com rotas RESTful e persistência.
- \`schema.sql\`: Script de migração de banco de dados para PostgreSQL ou Supabase.
- \`.env.example\`: Variáveis de ambiente documentadas.
- \`docker-compose.yml\`: Orquestração de containers com Docker.
${options.generatedNode?.codigo_placa ? '- `firmware/`: Código C++ para microcontroladores (ESP32/Arduino) e diagrama Wokwi `diagram.json`.' : ''}

---

## 🐳 Executando com Docker:
\`\`\`bash
docker compose up --build
\`\`\`
`;

  zip.file('README.md', readmeContent);
  if (options.generatedNode?.arquitetura_ascii) {
    zip.file('ARQUITETURA.txt', options.generatedNode.arquitetura_ascii);
  }

  // 5. SQL Schema para Supabase / PostgreSQL
  const sqlContent = extractOrGenerateSqlSchema({
    titulo: rawName,
    problema: options.problemDescription,
    tipo: options.projectType,
    nodeGerado: options.generatedNode
  });
  zip.file('schema.sql', sqlContent);
  const sqlFolder = zip.folder('supabase/migrations');
  if (sqlFolder) {
    const timestamp = new Date().toISOString().replace(/\D/g, '').substring(0, 14);
    sqlFolder.file(`${timestamp}_init_schema.sql`, sqlContent);
  }

  // 6. Variáveis de Ambiente
  const envSecretJwt = options.envConfig?.JWT_SECRET || 'jwt_' + Math.random().toString(36).substring(2) + Math.random().toString(36).substring(2);
  const envSecretWebhook = options.envConfig?.WEBHOOK_SECRET || 'whsec_' + Math.random().toString(36).substring(2) + Math.random().toString(36).substring(2);
  const port = options.envConfig?.PORT || '3000';

  const envContent = `# Parvus InTelligence Enterprise Environment Configuration
NODE_ENV=production
PORT=${port}
DATABASE_URL=${options.envConfig?.DATABASE_URL || 'postgresql://postgres:sua_senha@db.exemplo.supabase.co:5432/postgres'}
SUPABASE_URL=${options.envConfig?.SUPABASE_URL || 'https://sua-instancia.supabase.co'}
SUPABASE_ANON_KEY=${options.envConfig?.SUPABASE_ANON_KEY || 'sua_chave_anon_aqui'}
JWT_SECRET=${envSecretJwt}
WEBHOOK_SECRET=${envSecretWebhook}
`;

  const envExample = `# Exemplo de Variáveis de Ambiente
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://postgres:password@localhost:5432/postgres
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
JWT_SECRET=your-jwt-secret-here
WEBHOOK_SECRET=your-webhook-secret-here
`;

  zip.file('.env', envContent);
  zip.file('.env.example', options.generatedNode?.env_example || envExample);

  // 7. Dockerfile e Docker Compose
  const dockerFiles = generateDockerFiles({
    projectName: safeName,
    port: parseInt(port, 10) || 3000,
    includeDatabase: true,
    includeMqtt: options.projectType === 'HARDWARE' || options.projectType === 'HIBRIDO',
    nodeVersion: '20-alpine'
  });

  zip.file('Dockerfile', dockerFiles.dockerfile);
  zip.file('docker-compose.yml', dockerFiles.dockerCompose);
  zip.file('.dockerignore', dockerFiles.dockerignore);
  zip.file('DOCKER_GUIDE.md', dockerFiles.readmeDeploy);

  // 8. Hardware & Firmware se presente (Dual-Link, Manual de Campo e Servidor Desacoplado)
  if (options.generatedNode?.codigo_placa || options.projectType === 'HARDWARE' || options.projectType === 'HIBRIDO') {
    const iotProject = {
      titulo: rawName,
      placa: options.generatedNode?.placa || options.generatedNode?.microcontroller || 'ESP32 DevKit v1',
      descricao_tecnica: options.problemDescription || 'Protótipo de hardware autônomo com arquitetura Dual-Link.',
      codigo: {
        codigo_completo: options.generatedNode?.codigo_placa,
        arquivo_principal: 'main.cpp'
      },
      componentes: options.generatedNode?.componentes
    };

    injectIotPackageToZip(zip, iotProject);

    if (options.generatedNode?.pdf_pecas) {
      zip.file('firmware/BOM_pecas.txt', options.generatedNode.pdf_pecas);
    }
    if (options.generatedNode?.pdf_montagem) {
      zip.file('firmware/manual_montagem.txt', options.generatedNode.pdf_montagem);
    }
    if (options.generatedNode?.pdf_setup) {
      zip.file('firmware/guia_setup.txt', options.generatedNode.pdf_setup);
    }
  }

    // 4.1 Gerar Documentação em PDF Profissional a partir dos Manuais Markdown
  try {
    const pdfBytes = generateSystemDocumentationPdf({
      title: shortSlug,
      subtitle: 'Manual de Execução, Persistência Local e Arquitetura',
      version: '1.0.0',
      markdownContents: [
        { title: 'README', markdown: readmeContent },
        { title: 'DOCKER', markdown: dockerFiles.readmeDeploy }
      ]
    });
    zip.file('DOCUMENTACAO_DO_SISTEMA.pdf', pdfBytes);
    zip.file('MANUAL_DO_SISTEMA.pdf', pdfBytes);
  } catch (err) {
    console.warn('[PDF EXPORTER] Falha ao gerar PDF, mantendo markdown:', err);
  }

  return await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 9 } });
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
