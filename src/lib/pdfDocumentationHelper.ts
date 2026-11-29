import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export interface PdfDocumentationOptions {
  title?: string;
  subtitle?: string;
  version?: string;
  author?: string;
  whiteLabel?: boolean;
  brandName?: string;
  markdownContents?: Array<{ title: string; markdown: string }>;
}

/**
 * Sanitiza rigorosamente caracteres Unicode e emojis para evitar Mojibake (ex: Ø=ÜØ, © em ohms, & þ)
 * no engine padrão do jsPDF (Helvetica / WinAnsi), preservando acentuação do português.
 */
export function sanitizeTextForPdf(text: string): string {
  if (!text) return '';

  let s = String(text);

  // 1. Emojis comuns de documentação técnica para rótulos textuais elegantes
  s = s.replace(/📘|📖|📋/g, '[MANUAL]');
  s = s.replace(/📦/g, '[BOM]');
  s = s.replace(/🔌/g, '[PINOUT]');
  s = s.replace(/💻/g, '[IDE]');
  s = s.replace(/⚡/g, '[TESTE]');
  s = s.replace(/🌐/g, '[REDE]');
  s = s.replace(/🛠️|🛠/g, '[DIAGNÓSTICO]');
  s = s.replace(/⚠️|⚠/g, '[ATENÇÃO]');
  s = s.replace(/✅|✔️|✔/g, '[OK]');
  s = s.replace(/❌|✖️/g, '[FALHA]');
  s = s.replace(/🛡️|🛡/g, '[SEGURANÇA]');
  s = s.replace(/🔍/g, '[AUDITORIA]');
  s = s.replace(/🚀/g, '>');
  s = s.replace(/💡/g, '*');
  s = s.replace(/👉|──▶|▶/g, '->');
  s = s.replace(/←|◀/g, '<-');
  s = s.replace(/↑/g, '^');
  s = s.replace(/↓/g, 'v');

  // 2. Grandezas elétricas e unidades físicas
  s = s.replace(/kΩ|k\u03a9/g, 'kOhms');
  s = s.replace(/MΩ|M\u03a9/g, 'MOhms');
  s = s.replace(/Ω|\u03a9/g, 'Ohms');
  s = s.replace(/µ|\u03bc/g, 'u');
  s = s.replace(/±|\u00b1/g, '+/-');
  s = s.replace(/²|\u00b2/g, '^2');
  s = s.replace(/³|\u00b3/g, '^3');

  // 3. Tipografia, travessões e pontuações especiais
  s = s.replace(/\u2014/g, '--'); // em-dash
  s = s.replace(/\u2013/g, '-');  // en-dash
  s = s.replace(/[\u2018\u2019]/g, "'"); // smart single quotes
  s = s.replace(/[\u201C\u201D]/g, '"'); // smart double quotes
  s = s.replace(/\u2022/g, '*'); // bullet
  s = s.replace(/\u2026/g, '...'); // ellipsis
  s = s.replace(/\u00a0/g, ' '); // non-breaking space

  // 4. Limpeza de quaisquer outros emojis ou surrogate pairs Unicode fora do BMP
  s = s.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, '');
  // Remove caracteres de controle estranhos (preserva \n e \t)
  s = s.replace(/[\u0000-\u0008\u000B-\u000C\u000E-\u001F\u007F-\u009F]/g, '');

  return s;
}

/**
 * Remove marcadores de negrito, itálico, inline code e links para exibição textual limpa
 */
function cleanMarkdownFormatting(str: string): string {
  if (!str) return '';
  return str
    .replace(/\*\*(.*?)\*\*/g, '$1') // Bold **text**
    .replace(/\*(.*?)\*/g, '$1')     // Italic *text*
    .replace(/`([^`]+)`/g, '$1')     // Inline code `code`
    .replace(/\[(.*?)\]\(.*?\)/g, '$1') // Links [text](url)
    .trim();
}

/**
 * Converte uma linha de tabela Markdown em um array de células limpas
 */
function parseTableRow(rowStr: string): string[] {
  let s = rowStr.trim();
  if (s.startsWith('|')) s = s.substring(1);
  if (s.endsWith('|')) s = s.substring(0, s.length - 1);
  return s.split('|').map(cell => sanitizeTextForPdf(cleanMarkdownFormatting(cell)));
}

/**
 * Gera documento PDF com formatação industrial de engenharia, tabelas estruturadas,
 * cabeçalho, rodapé e paginação em alta fidelidade a partir de conteúdos Markdown.
 */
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
    }
  }

  // --- CAPA / HEADER PRINCIPAL ---
  cursorY = 22;

  const isWhiteLabel = Boolean(options.whiteLabel);
  const safeBrand = sanitizeTextForPdf(options.brandName || (isWhiteLabel ? 'Documentação Técnica do Projeto' : 'Parvus Intelligence'));

  // Title Box
  doc.setFillColor(248, 250, 252); // paper-50
  doc.setDrawColor(212, 212, 216); // zinc-300
  doc.setLineWidth(0.3);
  doc.roundedRect(marginLeft, cursorY, contentWidth, 34, 3, 3, 'FD');

  // Faixa lateral monocromática Event Horizon
  doc.setFillColor(10, 10, 10);
  doc.rect(marginLeft, cursorY, 3, 34, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(10, 10, 10);
  const titleText = sanitizeTextForPdf(options.title || 'Manual e Documentação do Sistema');
  const wrappedTitle = doc.splitTextToSize(titleText, contentWidth - 10);
  doc.text(wrappedTitle.slice(0, 2), marginLeft + 6, cursorY + 9);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(82, 82, 91);
  const subtitleText = sanitizeTextForPdf(options.subtitle || 'Guia Prático de Engenharia, Montagem e Auditoria');
  doc.text(subtitleText, marginLeft + 6, cursorY + 19);

  doc.setFontSize(7.5);
  doc.setTextColor(113, 113, 122);
  const dateStr = new Date().toLocaleDateString('pt-BR');
  const coverMeta = isWhiteLabel
    ? (options.brandName
        ? `Versão: ${options.version || '1.0.0'}  |  Data: ${dateStr}  |  ${safeBrand}`
        : `Versão: ${options.version || '1.0.0'}  |  Data: ${dateStr}  |  Documentação Técnica`)
    : `Versão: ${options.version || '1.0.0'}  |  Data: ${dateStr}  |  Gerado por Parvus Intelligence`;
  doc.text(coverMeta, marginLeft + 6, cursorY + 27);

  cursorY += 42;

  // Render Markdown Contents
  const sections = options.markdownContents || [];

  for (const section of sections) {
    checkPageBreak(18);

    if (cursorY > marginTop + 10) {
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.2);
      doc.line(marginLeft, cursorY, pageWidth - marginRight, cursorY);
      cursorY += 7;
    }

    renderMarkdownLines(section.markdown);
  }

  function renderMarkdownLines(mdText: string) {
    const rawLines = mdText.split(/\r?\n/);
    let inCodeBlock = false;
    let codeBlockLines: string[] = [];

    for (let i = 0; i < rawLines.length; i++) {
      const line = rawLines[i];

      // 1. Bloco de Código (```)
      if (line.trim().startsWith('```')) {
        if (!inCodeBlock) {
          inCodeBlock = true;
          codeBlockLines = [];
          continue;
        } else {
          inCodeBlock = false;
          renderCodeBlock(codeBlockLines);
          codeBlockLines = [];
          continue;
        }
      }

      if (inCodeBlock) {
        codeBlockLines.push(line);
        continue;
      }

      // Linha vazia
      if (!line.trim()) {
        cursorY += 2.5;
        continue;
      }

      // 2. Detecção e Renderização de Tabela Markdown
      if (line.trim().includes('|') && (i + 1 < rawLines.length && /^\|?(\s*:?-+:?\s*\|)+\s*:?-+:?\s*\|?$/.test(rawLines[i + 1]?.trim() || ''))) {
        const head = [parseTableRow(line)];
        const body: string[][] = [];
        let j = i + 2; // Pula a linha de separadores (|:---|:---:|)
        while (j < rawLines.length && rawLines[j].trim().includes('|') && rawLines[j].trim().length > 2) {
          const rowData = parseTableRow(rawLines[j]);
          if (rowData.length > 0 && rowData.some(c => c.length > 0)) {
            body.push(rowData);
          }
          j++;
        }
        i = j - 1; // Avança o loop além da tabela

        checkPageBreak(25);
        autoTable(doc, {
          startY: cursorY,
          head: head,
          body: body,
          margin: { left: marginLeft, right: marginRight },
          theme: 'grid',
          styles: {
            font: 'helvetica',
            fontSize: 7.5,
            cellPadding: { top: 2, right: 2.5, bottom: 2, left: 2.5 },
            textColor: [30, 41, 59], // slate-800
            lineColor: [203, 213, 225], // slate-300
            lineWidth: 0.15,
            overflow: 'linebreak',
            valign: 'middle'
          },
          headStyles: {
            fillColor: [15, 23, 42], // slate-900
            textColor: [248, 250, 252],
            fontStyle: 'bold',
            fontSize: 7.5,
            halign: 'left',
            cellPadding: { top: 2.5, right: 2.5, bottom: 2.5, left: 2.5 }
          },
          alternateRowStyles: {
            fillColor: [248, 250, 252] // slate-50
          },
          tableLineColor: [203, 213, 225],
          tableLineWidth: 0.15
        });

        cursorY = (doc as any).lastAutoTable.finalY + 6;
        continue;
      }

      // 3. Blockquotes & Callouts GFM (> [!IMPORTANT], > [!NOTE], etc.)
      if (line.trim().startsWith('>')) {
        const quoteLines: string[] = [];
        let k = i;
        while (k < rawLines.length && rawLines[k].trim().startsWith('>')) {
          quoteLines.push(rawLines[k].trim().replace(/^>\s*/, ''));
          k++;
        }
        i = k - 1;
        renderCalloutOrQuote(quoteLines);
        continue;
      }

      // 4. Cabeçalhos (#, ##, ###)
      if (/^#\s+/.test(line)) {
        checkPageBreak(18);
        cursorY += 4;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(13);
        doc.setTextColor(15, 23, 42);
        const text = sanitizeTextForPdf(cleanMarkdownFormatting(line.replace(/^#\s+/, '')));
        doc.text(text, marginLeft, cursorY);
        cursorY += 6;
        continue;
      }

      if (/^##\s+/.test(line)) {
        checkPageBreak(16);
        cursorY += 4;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.setTextColor(30, 41, 59);
        const text = sanitizeTextForPdf(cleanMarkdownFormatting(line.replace(/^##\s+/, '')));
        doc.text(text, marginLeft, cursorY);
        cursorY += 5;
        continue;
      }

      if (/^###\s+/.test(line)) {
        checkPageBreak(14);
        cursorY += 3;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9.5);
        doc.setTextColor(51, 65, 85);
        const text = sanitizeTextForPdf(cleanMarkdownFormatting(line.replace(/^###\s+/, '')));
        doc.text(text, marginLeft, cursorY);
        cursorY += 4.5;
        continue;
      }

      // 5. Itens de Lista com Bullet (- ou *)
      if (/^[-*]\s+/.test(line)) {
        checkPageBreak(7);
        const text = sanitizeTextForPdf(cleanMarkdownFormatting(line.replace(/^[-*]\s+/, '')));
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(51, 65, 85);

        doc.setFillColor(6, 182, 212); // Ponto ciano
        doc.circle(marginLeft + 2, cursorY - 1, 0.9, 'F');

        const wrapped = doc.splitTextToSize(text, contentWidth - 7);
        doc.text(wrapped, marginLeft + 5.5, cursorY);
        cursorY += wrapped.length * 3.8 + 1.5;
        continue;
      }

      // 6. Listas Numeradas (1. , 2. )
      if (/^\d+\.\s+/.test(line)) {
        checkPageBreak(7);
        const match = line.match(/^(\d+\.)\s+(.*)/);
        const num = match ? match[1] : '1.';
        const text = sanitizeTextForPdf(cleanMarkdownFormatting(match ? match[2] : line));

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(15, 23, 42);
        doc.text(num, marginLeft, cursorY);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(51, 65, 85);
        const numWidth = doc.getTextWidth(num) + 2;
        const wrapped = doc.splitTextToSize(text, contentWidth - numWidth);
        doc.text(wrapped, marginLeft + numWidth, cursorY);
        cursorY += wrapped.length * 3.8 + 1.5;
        continue;
      }

      // 7. Divisores Horizontais (---, ___, ***)
      if (/^---+|^___+|^\*\*\*+/.test(line.trim())) {
        checkPageBreak(5);
        doc.setDrawColor(226, 232, 240);
        doc.setLineWidth(0.2);
        doc.line(marginLeft, cursorY + 1, pageWidth - marginRight, cursorY + 1);
        cursorY += 5;
        continue;
      }

      // 8. Parágrafo Regular
      checkPageBreak(7);
      const cleanText = sanitizeTextForPdf(cleanMarkdownFormatting(line));
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(51, 65, 85);
      const wrapped = doc.splitTextToSize(cleanText, contentWidth);
      doc.text(wrapped, marginLeft, cursorY);
      cursorY += wrapped.length * 3.8 + 2;
    }

    if (inCodeBlock && codeBlockLines.length > 0) {
      renderCodeBlock(codeBlockLines);
    }
  }

  function renderCodeBlock(lines: string[]) {
    if (lines.length === 0) return;
    doc.setFont('courier', 'normal');
    doc.setFontSize(7.5);

    const splitLines: string[] = [];
    for (const l of lines) {
      const sanitized = sanitizeTextForPdf(l);
      const wrapped = doc.splitTextToSize(sanitized, contentWidth - 8);
      splitLines.push(...wrapped);
    }

    const boxHeight = splitLines.length * 3.4 + 5;
    checkPageBreak(boxHeight + 4);

    doc.setFillColor(30, 41, 59); // slate-800
    doc.roundedRect(marginLeft, cursorY - 1, contentWidth, boxHeight, 2, 2, 'F');

    doc.setTextColor(241, 245, 249);
    let y = cursorY + 3;
    for (const l of splitLines) {
      doc.text(l, marginLeft + 4, y);
      y += 3.4;
    }

    cursorY += boxHeight + 3;
  }

  function renderCalloutOrQuote(lines: string[]) {
    if (lines.length === 0) return;

    const first = lines[0].trim();
    const alertMatch = first.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]/i);

    let type = 'QUOTE';
    let badgeTitle = '';
    let contentLines = lines;

    if (alertMatch) {
      type = alertMatch[1].toUpperCase();
      contentLines = lines.slice(1);
      if (type === 'IMPORTANT') badgeTitle = 'IMPORTANTE // REQUISITO DE ENGENHARIA';
      else if (type === 'WARNING') badgeTitle = 'AVISO CRÍTICO // CUIDADO OPERACIONAL';
      else if (type === 'CAUTION') badgeTitle = 'ALERTA DE SEGURANÇA';
      else if (type === 'TIP') badgeTitle = 'DICA DE ENGENHARIA';
      else badgeTitle = 'NOTA TÉCNICA';
    }

    let barColor = [6, 182, 212]; // accent
    let bgColor = [241, 245, 249]; // slate-100
    let titleColor = [15, 23, 42];

    if (type === 'WARNING' || type === 'IMPORTANT') {
      barColor = [245, 158, 11]; // amber-500
      bgColor = [255, 251, 235]; // amber-50
      titleColor = [180, 83, 9];
    } else if (type === 'CAUTION') {
      barColor = [239, 68, 68]; // red-500
      bgColor = [254, 242, 242]; // red-50
      titleColor = [185, 28, 28];
    } else if (type === 'TIP' || type === 'NOTE') {
      barColor = [16, 185, 129]; // emerald-500
      bgColor = [240, 253, 244]; // emerald-50
      titleColor = [4, 120, 87];
    }

    const rawText = contentLines.map(cleanMarkdownFormatting).join(' ');
    const sanitizedText = sanitizeTextForPdf(rawText);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    const wrapped = doc.splitTextToSize(sanitizedText, contentWidth - 10);

    const titleHeight = badgeTitle ? 5 : 0;
    const boxHeight = wrapped.length * 3.6 + titleHeight + 5;

    checkPageBreak(boxHeight + 4);

    doc.setFillColor(bgColor[0], bgColor[1], bgColor[2]);
    doc.roundedRect(marginLeft, cursorY, contentWidth, boxHeight, 1.5, 1.5, 'F');

    doc.setFillColor(barColor[0], barColor[1], barColor[2]);
    doc.rect(marginLeft, cursorY, 2.5, boxHeight, 'F');

    let textY = cursorY + 4;
    if (badgeTitle) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(titleColor[0], titleColor[1], titleColor[2]);
      doc.text(badgeTitle, marginLeft + 6, textY);
      textY += 4.5;
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(51, 65, 85);
    doc.text(wrapped, marginLeft + 6, textY);

    cursorY += boxHeight + 4;
  }

  // --- CARIMBO DE CABEÇALHO E RODAPÉ EM TODAS AS PÁGINAS GERADAS ---
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);

    // Barra superior monocromática Event Horizon
    doc.setFillColor(10, 10, 10);
    doc.rect(0, 0, pageWidth, 7.5, 'F');
    doc.setFillColor(63, 63, 70);
    doc.rect(0, 6.8, pageWidth, 0.7, 'F');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(161, 161, 170);
    const defaultTopTitle = isWhiteLabel
      ? (options.brandName ? `${options.brandName} — Documentação Técnica` : 'Documentação Técnica do Sistema')
      : 'Parvus Intelligence — Documentação do Sistema';
    const topTitle = sanitizeTextForPdf(options.title || defaultTopTitle);
    const truncatedTopTitle = topTitle.length > 80 ? topTitle.substring(0, 77) + '...' : topTitle;
    doc.text(truncatedTopTitle, marginLeft, 5);

    // Barra de rodapé (Linha fina + Marca + Paginação)
    doc.setDrawColor(228, 228, 231);
    doc.setLineWidth(0.2);
    doc.line(marginLeft, pageHeight - 11, pageWidth - marginRight, pageHeight - 11);

    doc.setFontSize(7);
    doc.setTextColor(113, 113, 122);
    const footerBrand = isWhiteLabel
      ? (options.brandName ? `${safeBrand} — Documentação Técnica` : 'Documentação Técnica do Projeto')
      : 'Parvus Intelligence — Documentação Oficial do Sistema';
    doc.text(footerBrand, marginLeft, pageHeight - 6);

    const pageStr = `Página ${p} de ${totalPages}`;
    const pageStrWidth = doc.getTextWidth(pageStr);
    doc.text(pageStr, pageWidth - marginRight - pageStrWidth, pageHeight - 6);
  }

  const arrayBuffer = doc.output('arraybuffer');
  return new Uint8Array(arrayBuffer);
}
