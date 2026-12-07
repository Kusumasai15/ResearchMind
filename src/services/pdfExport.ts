import { jsPDF } from 'jspdf';
import type { StructuredSummary } from '../types/research';
import { sanitizeFilename } from '../utils/validation';

export function exportSummaryToPdf(title: string, summary: StructuredSummary): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 48;
  const maxWidth = pageWidth - margin * 2;
  let y = 56;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 54) {
      doc.addPage();
      y = 56;
    }
  };

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42);
  const titleLines = doc.splitTextToSize(title, maxWidth);
  doc.text(titleLines, margin, y);
  y += titleLines.length * 20 + 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `ResearchMind Structured Summary · Generated ${new Date(summary.generatedAt).toLocaleDateString()} · Model: ${summary.modelUsed}`,
    margin,
    y
  );
  y += 24;

  const sections: Array<[string, string]> = [
    ['Research Objective', summary.researchObjective],
    ['Problem Statement', summary.problemStatement],
    ['Methodology', summary.methodology],
    ['Dataset', summary.dataset],
    ['Algorithms', summary.algorithms],
    ['Results', summary.results],
    ['Limitations', summary.limitations],
    ['Future Scope', summary.futureScope],
  ];

  for (const [heading, body] of sections) {
    ensureSpace(56);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(55, 48, 163);
    doc.text(heading, margin, y);
    y += 16;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(30, 41, 59);
    const bodyLines = doc.splitTextToSize(body || 'Not specified.', maxWidth);
    for (const line of bodyLines) {
      ensureSpace(16);
      doc.text(line, margin, y);
      y += 15;
    }
    y += 10;
  }

  if (summary.keyTakeaways.length > 0) {
    ensureSpace(56);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(55, 48, 163);
    doc.text('Key Takeaways', margin, y);
    y += 16;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(30, 41, 59);
    for (const item of summary.keyTakeaways) {
      const bulletLines = doc.splitTextToSize(`• ${item}`, maxWidth);
      for (const line of bulletLines) {
        ensureSpace(16);
        doc.text(line, margin, y);
        y += 15;
      }
    }
  }

  doc.save(`${sanitizeFilename(title)}_summary.pdf`);
}
