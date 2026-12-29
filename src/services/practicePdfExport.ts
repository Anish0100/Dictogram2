import { jsPDF } from 'jspdf';
import { PracticeAttemptState, PracticePaperJSON } from '../data/practiceSchema';
import {
  READING_TIMER_SECONDS,
  gradeDeterministicQuestion,
} from './practiceStorage';

function drawCheckBadge(doc: jsPDF, x: number, y: number): void {
  doc.setFillColor(220, 252, 231);
  doc.setDrawColor(22, 163, 74);
  doc.roundedRect(x, y - 4, 5.5, 5.5, 1.2, 1.2, 'FD');
  doc.setLineWidth(0.6);
  doc.line(x + 1.1, y - 1.1, x + 2.3, y + 0.3);
  doc.line(x + 2.3, y + 0.3, x + 4.4, y - 2.6);
  doc.setLineWidth(0.2);
}

function drawIncorrectBadge(doc: jsPDF, x: number, y: number): void {
  doc.setFillColor(254, 226, 226);
  doc.setDrawColor(220, 38, 38);
  doc.setTextColor(185, 28, 28);
  doc.roundedRect(x, y - 4, 5.5, 5.5, 1.2, 1.2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('?', x + 2.75, y + 0.1, { align: 'center' });
}

function drawLikelyCorrectBadge(doc: jsPDF, x: number, y: number): void {
  doc.setFillColor(254, 243, 199);
  doc.setDrawColor(217, 119, 6);
  doc.roundedRect(x, y - 4, 5.5, 5.5, 1.2, 1.2, 'FD');
  // Vector double-wave (≈) signifying "most likely correct"
  doc.setDrawColor(180, 83, 9);
  doc.setLineWidth(0.52);
  doc.line(x + 1.05, y - 1.9, x + 1.95, y - 2.6);
  doc.line(x + 1.95, y - 2.6, x + 3.55, y - 1.5);
  doc.line(x + 3.55, y - 1.5, x + 4.45, y - 2.2);

  doc.line(x + 1.05, y - 0.35, x + 1.95, y - 1.05);
  doc.line(x + 1.95, y - 1.05, x + 3.55, y + 0.05);
  doc.line(x + 3.55, y + 0.05, x + 4.45, y - 0.65);
  doc.setLineWidth(0.2);
}

function drawAvatarBox(doc: jsPDF, x: number, y: number, w: number, h: number): void {
  // Picture frame
  doc.setFillColor(245, 243, 255);
  doc.setDrawColor(167, 139, 250);
  doc.setLineWidth(0.4);
  doc.roundedRect(x, y, w, h, 3, 3, 'FD');

  const cx = x + w / 2;
  const headY = y + h * 0.34;
  // Circular backdrop
  doc.setFillColor(237, 233, 254);
  doc.circle(cx, y + h * 0.44, Math.min(w, h) * 0.34, 'F');

  // Head silhouette
  doc.setFillColor(124, 58, 237);
  doc.circle(cx, headY, 5.2, 'F');

  // Shoulders / torso silhouette
  doc.roundedRect(cx - 9.5, headY + 6.4, 19, 10.5, 5, 5, 'F');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(91, 33, 182);
  doc.text('CANDIDATE', cx, y + h - 3.5, { align: 'center' });
  doc.setLineWidth(0.2);
}

function formatDurationHuman(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs} hr${hrs === 1 ? '' : 's'} ${mins} minute${mins === 1 ? '' : 's'}`;
  }
  if (mins > 0) {
    return `${mins} minute${mins === 1 ? '' : 's'}${secs > 0 ? ` ${secs} sec` : ''}`;
  }
  return `${secs} second${secs === 1 ? '' : 's'}`;
}

function formatStudentAnswer(
  rawAns: unknown,
  draftText: string | undefined
): string {
  if (typeof rawAns === 'string') {
    return rawAns.trim() || '(No answer submitted)';
  }
  if (Array.isArray(rawAns)) {
    return rawAns.length > 0 ? rawAns.join(', ') : '(No options selected)';
  }
  if (rawAns && typeof rawAns === 'object') {
    const entries = Object.entries(rawAns as Record<string, string>).filter(
      ([, v]) => typeof v === 'string' && v.trim().length > 0
    );
    if (entries.length === 0) return '(No entries submitted)';
    return entries.map(([k, v]) => `${k}: ${v}`).join(' | ');
  }
  if (draftText && draftText.trim()) {
    return draftText.trim();
  }
  return '(No answer submitted)';
}

export function exportPracticePaperPdf(
  paper: PracticePaperJSON,
  attempt: PracticeAttemptState
): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  const maxTextWidth = contentWidth - 9;

  let earnedAuto = 0;
  let totalAuto = 0;
  let totalSubjective = 0;
  for (const q of paper.questions) {
    const g = gradeDeterministicQuestion(
      q,
      attempt.answers[q.number],
      attempt.theoryDrafts[q.number]
    );
    if (g.isTheory) {
      totalSubjective += q.marks;
    } else {
      totalAuto += q.marks;
      earnedAuto += g.earnedMarks;
    }
  }

  const timeSpentSeconds =
    typeof attempt.elapsedSeconds === 'number' && attempt.elapsedSeconds > 0
      ? attempt.elapsedSeconds
      : attempt.timedMode
        ? Math.max(0, READING_TIMER_SECONDS - attempt.remainingSeconds)
        : 0;

  // Crisp Top Title Bar
  doc.setFillColor(76, 29, 149);
  doc.rect(0, 0, pageWidth, 20, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13.5);
  doc.text('Dictogram — Practice Test Script', margin, 12.5);

  // Top Header Sheet: Left Metadata Fields + Right Candidate Avatar Box
  const headerTop = 26;
  const avatarW = 34;
  const avatarH = 42;
  const avatarX = pageWidth - margin - avatarW;
  drawAvatarBox(doc, avatarX, headerTop, avatarW, avatarH);

  const metaLeftX = margin;
  const metaValueX = margin + 27;
  const lineH = 6.2;
  let my = headerTop + 4.5;

  const yearLabel =
    paper.monthLabel && String(paper.year) !== paper.monthLabel
      ? `${paper.year} (${paper.monthLabel})`
      : `${paper.year}`;

  const rows: Array<{ label: string; value: string; blankLine?: boolean }> = [
    { label: 'Name:', value: '______________________________________________', blankLine: true },
    {
      label: 'Paper Type:',
      value: `${paper.stage} · Paper ${paper.paper} (${
        paper.paper === 1 ? 'Non-Fiction' : 'Fiction'
      })`,
    },
    { label: 'Grade:', value: '____________________', blankLine: true },
    { label: 'Year:', value: yearLabel },
    {
      label: 'Duration:',
      value: attempt.timedMode ? '40 minutes (Timed Reading)' : 'Unrestricted (Untimed)',
    },
    { label: 'Time spent:', value: formatDurationHuman(timeSpentSeconds) },
    {
      label: 'Score:',
      value: `${earnedAuto} / ${totalAuto} auto-marked marks (${totalSubjective} Subjective marks pending review)`,
    },
  ];

  for (const row of rows) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(59, 31, 122);
    doc.text(row.label, metaLeftX, my);

    doc.setFont('helvetica', row.blankLine ? 'normal' : 'bold');
    doc.setTextColor(row.blankLine ? 148 : 30, row.blankLine ? 163 : 27, row.blankLine ? 184 : 36);
    doc.text(row.value, metaValueX, my);
    my += lineH;
  }

  let y = Math.max(headerTop + avatarH, my) + 6;

  // Reading Insert inside a rounded-corner box (paginated cleanly per page slice)
  type InsertRenderLine = {
    kind: 'heading' | 'subheading' | 'body' | 'glossary';
    text: string;
    heightMm: number;
    spaceAfterMm: number;
  };

  const insertInnerWidth = contentWidth - 12;
  const insertLines: InsertRenderLine[] = [];

  paper.paragraphs.forEach((para, idx) => {
    if (para.heading) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      const wrapped = doc.splitTextToSize(para.heading, insertInnerWidth) as string[];
      wrapped.forEach((line, wIdx) => {
        insertLines.push({
          kind: 'heading',
          text: line,
          heightMm: 4.8,
          spaceAfterMm: wIdx === wrapped.length - 1 ? 1.2 : 0,
        });
      });
    }
    if (para.subheading) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      const wrapped = doc.splitTextToSize(para.subheading, insertInnerWidth) as string[];
      wrapped.forEach((line, wIdx) => {
        insertLines.push({
          kind: 'subheading',
          text: line,
          heightMm: 4.4,
          spaceAfterMm: wIdx === wrapped.length - 1 ? 2.2 : 0,
        });
      });
    }

    doc.setFont('times', 'normal');
    doc.setFontSize(9.6);
    const bodyWrapped = doc.splitTextToSize(`[${idx + 1}]  ${para.text}`, insertInnerWidth) as string[];
    bodyWrapped.forEach((line, wIdx) => {
      insertLines.push({
        kind: 'body',
        text: line,
        heightMm: 4.3,
        spaceAfterMm: wIdx === bodyWrapped.length - 1 ? (para.glossary ? 1.4 : 2.6) : 0,
      });
    });

    if (para.glossary) {
      doc.setFont('times', 'italic');
      doc.setFontSize(8.8);
      const glossWrapped = doc.splitTextToSize(para.glossary, insertInnerWidth) as string[];
      glossWrapped.forEach((line, wIdx) => {
        insertLines.push({
          kind: 'glossary',
          text: line,
          heightMm: 4.0,
          spaceAfterMm: wIdx === glossWrapped.length - 1 ? 2.8 : 0,
        });
      });
    }
  });

  const renderInsertSlice = (
    sliceStartY: number,
    lines: InsertRenderLine[],
    continued: boolean
  ): number => {
    const headerBarH = 9;
    const padBottom = 4.5;
    const bodyHeight = lines.reduce((acc, item) => acc + item.heightMm + item.spaceAfterMm, 0);
    const boxHeight = headerBarH + 3.5 + bodyHeight + padBottom;

    // Warm ivory rounded-corner card with purple border
    doc.setFillColor(253, 251, 247);
    doc.setDrawColor(196, 181, 253);
    doc.setLineWidth(0.4);
    doc.roundedRect(margin, sliceStartY, contentWidth, boxHeight, 3.5, 3.5, 'FD');

    // Top tinted band label inside box
    doc.setFillColor(245, 243, 255);
    doc.roundedRect(margin + 0.3, sliceStartY + 0.3, contentWidth - 0.6, headerBarH, 3.2, 3.2, 'F');
    doc.rect(margin + 0.3, sliceStartY + headerBarH - 3, contentWidth - 0.6, 3.2, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(76, 29, 149);
    const insertTitleText = continued
      ? 'READING INSERT (continued)'
      : `READING INSERT — ${paper.title ?? `${paper.stage} Paper ${paper.paper}`}`;
    doc.text(insertTitleText, margin + 6, sliceStartY + 6.1);

    let cursorY = sliceStartY + headerBarH + 5.5;
    const centerX = pageWidth / 2;

    for (const item of lines) {
      if (item.kind === 'heading') {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10.2);
        doc.setTextColor(76, 29, 149);
        doc.text(item.text, centerX, cursorY, { align: 'center' });
      } else if (item.kind === 'subheading') {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9.4);
        doc.setTextColor(31, 27, 46);
        doc.text(item.text, centerX, cursorY, { align: 'center' });
      } else if (item.kind === 'glossary') {
        doc.setFont('times', 'italic');
        doc.setFontSize(8.8);
        doc.setTextColor(91, 33, 182);
        doc.text(item.text, margin + 6, cursorY);
      } else {
        doc.setFont('times', 'normal');
        doc.setFontSize(9.6);
        doc.setTextColor(30, 27, 36);
        doc.text(item.text, margin + 6, cursorY);
      }
      cursorY += item.heightMm + item.spaceAfterMm;
    }

    doc.setLineWidth(0.2);
    return sliceStartY + boxHeight;
  };

  let sliceStartY = y;
  if (sliceStartY > pageHeight - 46) {
    doc.addPage();
    sliceStartY = 16;
  }

  let currentSlice: InsertRenderLine[] = [];
  let usedHeightMm = 12.5;
  let isContinued = false;

  for (const item of insertLines) {
    const needed = item.heightMm + item.spaceAfterMm;
    if (
      currentSlice.length > 0 &&
      sliceStartY + usedHeightMm + needed + 5 > pageHeight - 14
    ) {
      renderInsertSlice(sliceStartY, currentSlice, isContinued);
      doc.addPage();
      sliceStartY = 16;
      currentSlice = [];
      usedHeightMm = 12.5;
      isContinued = true;
    }
    currentSlice.push(item);
    usedHeightMm += needed;
  }

  if (currentSlice.length > 0) {
    const bottomY = renderInsertSlice(sliceStartY, currentSlice, isContinued);
    y = bottomY + 7;
  }

  if (y + 38 > pageHeight - 14) {
    doc.addPage();
    y = 16;
  }

  // Q & A FEEDBACK Section Banner + Icon Key
  doc.setFillColor(245, 243, 255);
  doc.setDrawColor(196, 181, 253);
  doc.roundedRect(margin, y, contentWidth, 23, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(76, 29, 149);
  doc.text('Q & A FEEDBACK', margin + 4, y + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(75, 85, 99);
  doc.text('Compare your answer against the hint and mark scheme', margin + 4, y + 11.2);

  // Key explaining each mark-scheme icon
  const keyY = y + 18.6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(59, 31, 122);
  doc.text('Icon key:', margin + 4, keyY);

  drawCheckBadge(doc, margin + 21, keyY);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.3);
  doc.setTextColor(20, 83, 45);
  doc.text('Correct', margin + 28.5, keyY);

  drawIncorrectBadge(doc, margin + 48, keyY);
  doc.setTextColor(153, 27, 27);
  doc.text('Incorrect', margin + 55.5, keyY);

  drawLikelyCorrectBadge(doc, margin + 78, keyY);
  doc.setTextColor(146, 64, 14);
  doc.text('Most likely correct (pending review)', margin + 85.5, keyY);

  y += 30;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - 14) {
      doc.addPage();
      y = 16;
    }
  };

  for (const q of paper.questions) {
    const rawAns = attempt.answers[q.number];
    const draft = attempt.theoryDrafts[q.number];
    const grade = gradeDeterministicQuestion(q, rawAns, draft);
    const isCorrect = !grade.isTheory && grade.correct;
    const checkedNone = Boolean(draft?.checkedItems?.includes('__none__'));
    const isLikelyCorrect = grade.isTheory && grade.answered && !checkedNone;

    ensureSpace(24);

    if (isCorrect) {
      drawCheckBadge(doc, margin, y);
    } else if (isLikelyCorrect) {
      drawLikelyCorrectBadge(doc, margin, y);
    } else {
      drawIncorrectBadge(doc, margin, y);
    }

    // Question Heading (clean, no [Q...] prefix and no subjective/mark label clutter)
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.8);
    doc.setTextColor(24, 20, 32);
    const cleanedQuestion = q.questionText.replace(/^\[Q[^\]]+\]\s*/i, '');
    const qHeader = `Question ${q.number}: ${cleanedQuestion}`;
    const qLines = doc.splitTextToSize(qHeader, maxTextWidth) as string[];
    doc.text(qLines, margin + 8, y);
    y += qLines.length * 4.4 + 1.8;

    // Student Answer (left) + [X mark/s] on same line (right)
    const ansMaxWidth = maxTextWidth - 22;
    let answerText = formatStudentAnswer(rawAns, draft?.draftText);
    if (
      q.type === 'table_notes' &&
      q.structuredFields &&
      rawAns &&
      typeof rawAns === 'object' &&
      !Array.isArray(rawAns)
    ) {
      const map = rawAns as Record<string, string>;
      answerText = q.structuredFields
        .map((f) => {
          const vals: string[] = [];
          for (let i = 0; i < f.inputsCount; i++) {
            const v = map[`${f.id}-${i}`]?.trim();
            if (v) vals.push(v);
          }
          return `${f.romanLabel} ${f.label}: ${vals.length ? vals.join('; ') : '(blank)'}`;
        })
        .join(' | ');
    }

    const ansLines = doc.splitTextToSize(`Your answer: ${answerText}`, ansMaxWidth) as string[];
    ensureSpace(ansLines.length * 4.3 + 4);

    // Draw right-aligned [X mark/s] on the first line of the answer row
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    doc.setTextColor(91, 33, 182);
    const marksBadge = `[${q.marks} ${q.marks === 1 ? 'mark' : 'marks'}]`;
    doc.text(marksBadge, pageWidth - margin, y, { align: 'right' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.2);
    if (isCorrect) {
      doc.setTextColor(20, 83, 45);
    } else if (isLikelyCorrect) {
      doc.setTextColor(146, 64, 14);
    } else {
      doc.setTextColor(153, 27, 27);
    }
    doc.text(ansLines, margin + 8, y);
    y += ansLines.length * 4.3 + 1.8;

    // Hint & Clean Mark Scheme (for wrong or subjective answers; no boilerplate AI note)
    if (!isCorrect) {
      if (q.hint) {
        const hintLines = doc.splitTextToSize(`Hint: ${q.hint}`, maxTextWidth) as string[];
        ensureSpace(hintLines.length * 4.1 + 2);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.9);
        doc.setTextColor(91, 33, 182);
        doc.text(hintLines, margin + 8, y);
        y += hintLines.length * 4.1 + 1.5;
      }

      const cleanExplanation = q.explanation.replace(/^Mark scheme\s*(?:\([^)]+\))?:\s*/i, '');
      const markSchemeBody = grade.isTheory
        ? q.modelAnswer?.trim() || cleanExplanation
        : q.acceptedAnswers?.length
          ? `${q.acceptedAnswers[0]} — ${cleanExplanation}`
          : q.matchingPairs?.length
            ? `${q.matchingPairs.map((p) => `${p.left} -> ${p.right}`).join('; ')} — ${cleanExplanation}`
            : cleanExplanation;

      const msLines = doc.splitTextToSize(`Mark scheme: ${markSchemeBody}`, maxTextWidth) as string[];
      ensureSpace(msLines.length * 4.2 + 3);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.9);
      doc.setTextColor(55, 65, 81);
      doc.text(msLines, margin + 8, y);
      y += msLines.length * 4.2 + 2;
    }

    // Reader-friendly row divider
    doc.setDrawColor(229, 231, 235);
    doc.line(margin, y, pageWidth - margin, y);
    y += 5;
  }

  doc.save(`${paper.id}-test-script.pdf`);
}
