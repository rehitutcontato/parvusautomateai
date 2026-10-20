import fs from 'fs';
import path from 'path';
import { generateSystemDocumentationPdf } from '../src/lib/pdfDocumentationHelper';

console.log('Testing generateSystemDocumentationPdf...');

const sampleMd = `# Como Começar em 1 Clique
> Sistema full-stack autônomo gerado pelo Parvus InTelligence.

## Execução no Windows
1. Extraia o arquivo ZIP.
2. Dê dois cliques em **INICIAR_SISTEMA.bat**.
3. O navegador abre automaticamente em **http://localhost:3000**!

\`\`\`bash
npm install
npm run dev
\`\`\`

## Persistência de Dados
Todos os registros são salvos no arquivo:
- \`data/database.json\`
`;

const pdfBytes = generateSystemDocumentationPdf({
  title: 'projetoparvus1',
  subtitle: 'Guia de Execução e Manual do Sistema',
  markdownContents: [
    { title: 'README', markdown: sampleMd }
  ]
});

console.log('Generated PDF bytes:', pdfBytes.byteLength);
fs.writeFileSync(path.resolve('test_output.pdf'), pdfBytes);
console.log('PDF written successfully to test_output.pdf');
