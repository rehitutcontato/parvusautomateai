import { jsPDF } from 'jspdf';

export interface PdfDocumentationOptions {
  title?: string;
  subtitle?: string;
  version?: string;
  author?: string;
  markdownContents?: Array<{ title: string; markdown: string }>;
}

export function generateSystemDocumentationPdf(options: PdfDocumentationOptions): Uint8Array {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginLeft = 18;
  const marginRight = 18;
  const contentWidth = pageWidth - marginLeft - marginRight;
  const marginTop = 22;
  const marginBottom = 20;

  let cursorY = marginTop;

  function checkPageBreak(neededSpace: number = 10) {
    if (cursorY + neededSpace > pageHeight - marginBottom) {
      doc.addPage();
      cursorY = marginTop;
      drawHeaderFooter();
    }
  }

  function drawHeaderFooter() {
    const pageNum = doc.getNumberOfPages();
    
    // Top subtle bar
    doc.setFillColor(15, 23, 42); // slate-900
    doc.rect(0, 0, pageWidth, 8, 'F');
    doc.setFillColor(6, 182, 212); // cyan-500 accent
    doc.rect(0, 7.2, pageWidth, 0.8, 'F');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184); // slate-400
    doc.text(options.title || 'Parvus InTelligence Enterprise', marginLeft, 5.5);

    // Bottom subtle footer
    doc.setDrawColor(226, 232, 240); // slate-200
    doc.line(marginLeft, pageHeight - 12, pageWidth - marginRight, pageHeight - 12);

    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text('Parvus InTelligence — Documentação Oficial do Sistema', marginLeft, pageHeight - 7);
    const pageText = `Página ${pageNum}`;
    doc.text(pageText, pageWidth - marginRight - doc.getTextWidth(pageText), pageHeight - 7);
  }

  // --- CAPA / HEADER PRINCIPAL ---
  drawHeaderFooter();
  cursorY = 24;

  // Title Box
  doc.setFillColor(248, 250, 252); // slate-50
  doc.setDrawColor(203, 213, 225); // slate-300
  doc.roundedRect(marginLeft, cursorY, contentWidth, 34, 3, 3, 'FD');

  doc.setFillColor(6, 182, 212);
  doc.rect(marginLeft, cursorY, 3, 34, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42);
  const titleText = options.title || 'Manual e Documentação do Sistema';
  doc.text(titleText, marginLeft + 6, cursorY + 11);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  const subtitleText = options.subtitle || 'Guia Prático de Execução em 1-Clique, Persistência Local e Arquitetura';
  doc.text(subtitleText, marginLeft + 6, cursorY + 19);

  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  const dateStr = new Date().toLocaleDateString('pt-BR');
  doc.text(`Versão: ${options.version || '1.0.0'}  |  Data: ${dateStr}  |  Gerado por Parvus InTelligence`, marginLeft + 6, cursorY + 27);

  cursorY += 42;

  // Render Markdown Contents
  const sections = options.markdownContents || [];

  for (const section of sections) {
    checkPageBreak(18);

    // Section separator if not first
    if (cursorY > marginTop + 10) {
      doc.setDrawColor(226, 232, 240);
      doc.line(marginLeft, cursorY, pageWidth - marginRight, cursorY);
      cursorY += 8;
    }

    renderMarkdownLines(section.markdown);
  }

  function renderMarkdownLines(mdText: string) {
    const rawLines = mdText.split(/\r?\n/);
    let inCodeBlock = false;
    let codeBlockLines: string[] = [];

    for (let i = 0; i < rawLines.length; i++) {
      const line = rawLines[i];

      // Handle Code Block
      if (line.trim().startsWith('```')) {
        if (!inCodeBlock) {
          inCodeBlock = true;
          codeBlockLines = [];
          continue;
        } else {
          inCodeBlock = false;
          // Render collected code block
          renderCodeBlock(codeBlockLines);
          codeBlockLines = [];
          continue;
        }
      }

      if (inCodeBlock) {
        codeBlockLines.push(line);
        continue;
      }

      // Empty line
      if (!line.trim()) {
        cursorY += 3;
        continue;
      }

      // Headers
      if (line.startsWith('# ')) {
        checkPageBreak(16);
        cursorY += 4;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(14);
        doc.setTextColor(15, 23, 42);
        const text = line.replace(/^#\s+/, '').trim();
        doc.text(text, marginLeft, cursorY);
        cursorY += 6;
        continue;
      }

      if (line.startsWith('## ')) {
        checkPageBreak(14);
        cursorY += 4;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.setTextColor(30, 41, 59);
        const text = line.replace(/^##\s+/, '').trim();
        doc.text(text, marginLeft, cursorY);
        cursorY += 5;
        continue;
      }

      if (line.startsWith('### ')) {
        checkPageBreak(12);
        cursorY += 3;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10.5);
        doc.setTextColor(51, 65, 85);
        const text = line.replace(/^###\s+/, '').trim();
        doc.text(text, marginLeft, cursorY);
        cursorY += 4.5;
        continue;
      }

      // Blockquotes
      if (line.startsWith('> ')) {
        checkPageBreak(12);
        const text = line.replace(/^>\s+/, '').trim();
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(9);
        doc.setTextColor(71, 85, 105);
        const wrapped = doc.splitTextToSize(text, contentWidth - 8);
        const boxHeight = wrapped.length * 4.2 + 4;
        
        doc.setFillColor(241, 245, 249);
        doc.roundedRect(marginLeft, cursorY - 3, contentWidth, boxHeight, 1.5, 1.5, 'F');
        doc.setFillColor(6, 182, 212);
        doc.rect(marginLeft, cursorY - 3, 2, boxHeight, 'F');

        doc.text(wrapped, marginLeft + 5, cursorY + 1);
        cursorY += boxHeight + 2;
        continue;
      }

      // Bullet points
      if (/^[-*]\s+/.test(line)) {
        checkPageBreak(8);
        const text = line.replace(/^[-*]\s+/, '').replace(/\*\*(.*?)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1');
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(51, 65, 85);

        doc.setFillColor(6, 182, 212);
        doc.circle(marginLeft + 2, cursorY - 1, 1, 'F');

        const wrapped = doc.splitTextToSize(text, contentWidth - 8);
        doc.text(wrapped, marginLeft + 6, cursorY);
        cursorY += wrapped.length * 4.2 + 1.5;
        continue;
      }

      // Numbered lists
      if (/^\d+\.\s+/.test(line)) {
        checkPageBreak(8);
        const match = line.match(/^(\d+\.)\s+(.*)/);
        const num = match ? match[1] : '1.';
        const text = (match ? match[2] : line).replace(/\*\*(.*?)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1');
        
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(15, 23, 42);
        doc.text(num, marginLeft, cursorY);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(51, 65, 85);
        const wrapped = doc.splitTextToSize(text, contentWidth - 8);
        doc.text(wrapped, marginLeft + 6, cursorY);
        cursorY += wrapped.length * 4.2 + 1.5;
        continue;
      }

      // Horizontal separator
      if (/^---|^___|^\*\*\*/.test(line.trim())) {
        checkPageBreak(6);
        doc.setDrawColor(226, 232, 240);
        doc.line(marginLeft, cursorY + 1, pageWidth - marginRight, cursorY + 1);
        cursorY += 5;
        continue;
      }

      // Regular paragraph
      checkPageBreak(8);
      const cleanLine = line.replace(/\*\*(.*?)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(51, 65, 85);
      const wrapped = doc.splitTextToSize(cleanLine, contentWidth);
      doc.text(wrapped, marginLeft, cursorY);
      cursorY += wrapped.length * 4.2 + 2;
    }

    if (inCodeBlock && codeBlockLines.length > 0) {
      renderCodeBlock(codeBlockLines);
    }
  }

  function renderCodeBlock(lines: string[]) {
    if (lines.length === 0) return;
    const codeText = lines.join('\n');
    doc.setFont('courier', 'normal');
    doc.setFontSize(8);

    const splitLines: string[] = [];
    for (const l of lines) {
      const wrapped = doc.splitTextToSize(l, contentWidth - 8);
      splitLines.push(...wrapped);
    }

    const boxHeight = splitLines.length * 3.6 + 5;
    checkPageBreak(boxHeight + 4);

    doc.setFillColor(30, 41, 59); // slate-800
    doc.roundedRect(marginLeft, cursorY - 3, contentWidth, boxHeight, 2, 2, 'F');

    doc.setTextColor(241, 245, 249);
    let y = cursorY + 1;
    for (const l of splitLines) {
      doc.text(l, marginLeft + 4, y);
      y += 3.6;
    }

    cursorY += boxHeight + 3;
  }

  const arrayBuffer = doc.output('arraybuffer');
  return new Uint8Array(arrayBuffer);
}
