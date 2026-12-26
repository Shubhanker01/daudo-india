import { jsPDF } from 'jspdf';
import type { GeneratedPlanResponse } from '../api/plan/generate/route';

export function exportPlanPdf(plan: GeneratedPlanResponse) {
  const pdf = new jsPDF({ format: 'a4', unit: 'mm' });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 18;
  const contentWidth = pageWidth - margin * 2;
  let cursorY = 22;

  const ensureSpace = (height: number) => {
    if (cursorY + height > pageHeight - margin) {
      pdf.addPage();
      cursorY = margin;
    }
  };

  const writeParagraph = (
    text: string,
    options: { fontSize?: number; color?: [number, number, number]; indent?: number } = {}
  ) => {
    const { fontSize = 11, color = [55, 65, 81], indent = 0 } = options;
    pdf.setFontSize(fontSize);
    pdf.setTextColor(...color);
    const lines = pdf.splitTextToSize(text, contentWidth - indent) as string[];
    const lineHeight = fontSize * 0.42;
    ensureSpace(lines.length * lineHeight + 2);
    pdf.text(lines, margin + indent, cursorY);
    cursorY += lines.length * lineHeight + 2;
  };

  const writeField = (label: string, value: string, accent = false) => {
    ensureSpace(12);
    pdf.setFont('helvetica', 'bold');
    writeParagraph(label, {
      fontSize: 10,
      color: accent ? [194, 65, 12] : [71, 85, 105],
    });
    pdf.setFont('helvetica', 'normal');
    writeParagraph(value, { fontSize: 11, indent: 2 });
  };

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(21);
  pdf.setTextColor(15, 23, 42);
  const titleLines = pdf.splitTextToSize(plan.title, contentWidth) as string[];
  ensureSpace(titleLines.length * 9 + 8);
  pdf.text(titleLines, margin, cursorY);
  cursorY += titleLines.length * 9 + 3;

  pdf.setFont('helvetica', 'normal');
  writeParagraph(plan.summary, { fontSize: 11, color: [71, 85, 105] });
  cursorY += 3;

  const encouragementLines = pdf.splitTextToSize(plan.encouragement, contentWidth - 12) as string[];
  const encouragementLineHeight = 5;
  const encouragementBoxHeight = encouragementLines.length * encouragementLineHeight + 12;
  ensureSpace(encouragementBoxHeight + 4);
  pdf.setFillColor(255, 247, 237);
  pdf.roundedRect(
    margin,
    cursorY - 4,
    contentWidth,
    encouragementBoxHeight,
    2,
    2,
    'F'
  );
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(10);
  pdf.setTextColor(194, 65, 12);
  pdf.text('A note for you', margin + 6, cursorY + 2);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(11);
  pdf.setTextColor(67, 56, 48);
  pdf.text(encouragementLines, margin + 6, cursorY + 8);
  cursorY += encouragementBoxHeight + 3;

  plan.sessions.forEach((session) => {
    ensureSpace(27);
    pdf.setDrawColor(226, 232, 240);
    pdf.setFillColor(248, 250, 252);
    pdf.roundedRect(margin, cursorY - 3, contentWidth, 8, 2, 2, 'FD');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(12);
    pdf.setTextColor(234, 88, 12);
    pdf.text(`${session.day}  |  ${session.type}`, margin + 4, cursorY + 2);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);
    pdf.setTextColor(71, 85, 105);
    pdf.text(session.surface, pageWidth - margin - 4, cursorY + 2, { align: 'right' });
    cursorY += 11;

    if (session.type === 'Rest') {
      writeField('Recovery focus', session.mainSet, true);
      writeField('Coach note', session.coachNote);
      cursorY += 4;
      return;
    }

    writeField('Warm-up', session.warmup);
    writeField('Main set', session.mainSet, true);
    writeField('Cooldown', session.cooldown);
    writeField('Coach note', session.coachNote);
    cursorY += 4;
  });

  const pageCount = pdf.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    pdf.setPage(page);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    pdf.setTextColor(148, 163, 184);
    pdf.text(
      `daudo India  •  ${page} / ${pageCount}`,
      pageWidth - margin,
      pageHeight - 9,
      { align: 'right' }
    );
  }

  const filename = plan.title
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .toLowerCase();
  pdf.save(`${filename || 'running-plan'}.pdf`);
}
