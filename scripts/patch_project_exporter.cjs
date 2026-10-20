const fs = require('fs');
const path = require('path');

const filePath = path.resolve('src/lib/projectExporter.ts');
let code = fs.readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n');

// Ensure imports
if (!code.includes('generateSystemDocumentationPdf')) {
  code = `import { generateSystemDocumentationPdf } from './pdfDocumentationHelper';\nimport { formatProjectShortSlug } from './serverSanitizer';\n` + code;
}

// Update name resolution at top of exportCompleteProjectZip
code = code.replace(
  /const rawName = options\.projectName \|\| options\.classification\?\.resumo \|\| '[^']+';\s*const projectType = options\.projectType \|\| options\.classification\?\.tipo \|\| '[^']+';\s*const safeName = [^;]+;/,
  `const rawName = options.projectName || options.classification?.resumo || 'projetoparvus1';
  const shortSlug = formatProjectShortSlug(rawName);
  const safeName = shortSlug;
  const projectType = options.projectType || options.classification?.tipo || 'SOFTWARE';
  const displayName = (options.projectName && options.projectName.length <= 30 && !options.projectName.includes('.'))
    ? options.projectName
    : shortSlug;`
);

// Update generate1ClickLaunchers
code = code.replace(
  'const launchers = generate1ClickLaunchers(rawName);',
  'const launchers = generate1ClickLaunchers(displayName);'
);

// Update README header
code = code.replace(
  'const readmeContent = `# ${rawName}',
  'const readmeContent = `# ${shortSlug}'
);

// Ensure PDF generation is added before return
if (!code.includes('DOCUMENTACAO_DO_SISTEMA.pdf')) {
  code = code.replace(
    'return await zip.generateAsync(',
    `  // 4.1 Gerar Documentação em PDF Profissional a partir dos Manuais Markdown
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

  return await zip.generateAsync(`
  );
}

// Convert back to CRLF
code = code.replace(/\n/g, '\r\n');
fs.writeFileSync(filePath, code, 'utf8');
console.log('[SUCCESS] projectExporter.ts updated.');
