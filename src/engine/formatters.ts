import type {
  AnalysisResult,
  BriefSection,
  ChecklistItem,
  ClientQuestion,
  MessageTone,
} from '../types';
import { TBC_VALUE } from '../types';

export function formatBriefMarkdown(
  briefSections: BriefSection[],
  checklist: ChecklistItem[],
  questions: ClientQuestion[],
  originalText: string,
  score: number,
  label: string
): string {
  const lines: string[] = [];
  lines.push('# Project Brief Draft (BriefReady)');
  lines.push('');
  lines.push(`**Readiness:** ${score}/100 — ${label}`);
  lines.push('');
  lines.push('> Only confirmed details are filled in below. Unresolved items are explicitly marked **To be confirmed**.');
  lines.push('');

  for (const section of briefSections) {
    lines.push(`## ${section.label}`);
    lines.push(section.value.trim() || TBC_VALUE);
    if (section.citations.length > 0) {
      lines.push(`_Source quote(s): ${section.citations.map((q) => `“${q}”`).join(', ')}_`);
    }
    lines.push('');
  }

  const deliverables = checklist.filter((i) => i.group === 'deliverable');
  const prestart = checklist.filter((i) => i.group === 'prestart');

  lines.push('## Deliverables Checklist (Confirmed)');
  if (deliverables.length === 0) {
    lines.push('- [ ] To be confirmed — no deliverables fully confirmed yet');
  } else {
    for (const item of deliverables) {
      lines.push(`- [${item.checked ? 'x' : ' '}] ${item.text}`);
    }
  }
  lines.push('');

  if (prestart.length > 0) {
    lines.push('## Pre-Start Clarification Gates');
    for (const item of prestart) {
      lines.push(`- [${item.checked ? 'x' : ' '}] ${item.text}`);
    }
    lines.push('');
  }

  const activeQuestions = questions.filter((q) => q.included);
  if (activeQuestions.length > 0) {
    lines.push('## Prioritised Questions for Client');
    activeQuestions.forEach((q, idx) => {
      lines.push(`${idx + 1}. **[${q.priority}]** ${q.text}`);
    });
    lines.push('');
  }

  lines.push('---');
  lines.push('## Original Request (Quoted Verbatim)');
  lines.push('');
  for (const line of originalText.split('\n')) {
    lines.push(`> ${line}`);
  }
  lines.push('');

  return lines.join('\n');
}

export function formatBriefPlainText(briefSections: BriefSection[]): string {
  return briefSections
    .map((s) => `${s.label.toUpperCase()}\n${s.value.trim() || TBC_VALUE}`)
    .join('\n\n');
}

export function formatChecklistText(checklist: ChecklistItem[]): string {
  const deliverables = checklist.filter((i) => i.group === 'deliverable');
  const prestart = checklist.filter((i) => i.group === 'prestart');

  const lines: string[] = ['CONFIRMED DELIVERABLES'];
  if (deliverables.length === 0) {
    lines.push('- [ ] To be confirmed');
  } else {
    for (const item of deliverables) {
      lines.push(`- [${item.checked ? 'x' : ' '}] ${item.text}`);
    }
  }

  if (prestart.length > 0) {
    lines.push('', 'PRE-START CLARIFICATIONS');
    for (const item of prestart) {
      lines.push(`- [${item.checked ? 'x' : ' '}] ${item.text}`);
    }
  }

  return lines.join('\n');
}

export function formatClientQuestionsMessage(
  questions: ClientQuestion[],
  tone: MessageTone,
  clientName?: string
): string {
  const active = questions.filter((q) => q.included);
  const greetingName = clientName?.trim() ? ` ${clientName.trim()}` : '';

  if (active.length === 0) {
    return 'All core questions have been resolved — ready to confirm the final brief!';
  }

  const numbered = active.map((q, idx) => `${idx + 1}. ${q.text}`).join('\n');

  if (tone === 'slack') {
    return `Hey${greetingName}! Before we kick this off and send an accurate estimate, could you clarify a few quick things?\n\n${numbered}\n\nOnce we confirm these, I'll lock in the brief and get started!`;
  }

  if (tone === 'formal') {
    return `Hello${greetingName},\n\nThank you for sharing the project request. To ensure we align on scope, schedule, and deliverables before beginning work, please confirm the following items:\n\n${active.map((q, idx) => `${idx + 1}. [${q.priority}] ${q.text}`).join('\n')}\n\nAs soon as these points are confirmed, we will issue the finalized project brief for your approval.\n\nBest regards,`;
  }

  // Friendly email default
  return `Hi${greetingName},\n\nThanks for sending this over! I want to make sure we build exactly what you need without any surprises, so I pulled together a quick list of questions before locking in the brief:\n\n${numbered}\n\nReply whenever you get a moment and I'll update the plan and timeline right away.\n\nBest,`;
}

export function buildFullExport(result: AnalysisResult): string {
  return formatBriefMarkdown(
    result.briefSections,
    result.checklist,
    result.questions,
    result.originalText,
    result.readiness.score,
    result.readiness.label
  );
}

export function downloadMarkdownFile(content: string, filename = 'briefready-draft.md'): void {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
