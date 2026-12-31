import type {
  AnalysisResult,
  BriefSection,
  ChecklistItem,
  ClientQuestion,
  Finding,
  FindingCategory,
  HighlightSpan,
  ReadinessLevel,
  ReadinessSummary,
} from '../types';
import { TBC_VALUE } from '../types';
import { extractExplicitFindings } from './extractors';
import { VAGUE_TERM_RULES } from './vagueTerms';

interface PillarDefinition {
  category: FindingCategory;
  missingTitle: string;
  missingDetail: string;
  missingQuestion: string;
  priority: 'P1' | 'P2' | 'P3';
  /** Weight in readiness score (sum = 100) */
  weight: number;
}

const BRIEF_PILLARS: PillarDefinition[] = [
  {
    category: 'deliverables',
    missingTitle: 'Exact deliverables & scope count not stated',
    missingDetail:
      'The request does not list specific pages, screens, or deliverables (nor what is excluded from scope).',
    missingQuestion: 'What exact deliverables (pages, screens, or files) are included in scope, and what is out of scope?',
    priority: 'P1',
    weight: 22,
  },
  {
    category: 'features',
    missingTitle: 'Required features & interactions not specified',
    missingDetail:
      'No functional requirements (forms, login, payments, CMS, search, analytics, etc.) are confirmed.',
    missingQuestion: 'What must the finished product do? Please list the core features or user actions required for launch.',
    priority: 'P1',
    weight: 16,
  },
  {
    category: 'content_assets',
    missingTitle: 'Content & asset responsibility missing',
    missingDetail:
      'It is unclear who will provide final copy, images, logo, icons, or brand guidelines — a common cause of launch delays.',
    missingQuestion: 'Who is providing the copy, images, and brand assets, and when will they be handed over?',
    priority: 'P1',
    weight: 12,
  },
  {
    category: 'timeline',
    missingTitle: 'Concrete deadline / timeline missing',
    missingDetail: 'No specific calendar launch date, milestone schedule, or review cadence is given.',
    missingQuestion: 'What is your target launch date (or hard deadline), and are there key review milestones along the way?',
    priority: 'P1',
    weight: 16,
  },
  {
    category: 'definition_of_done',
    missingTitle: 'Definition of done / acceptance criteria missing',
    missingDetail:
      'Nothing specifies how completion is judged (testing targets, revision rounds, launch environment, or handoff format).',
    missingQuestion: 'What defines “done” for you — e.g., live deployment, browser testing, revision rounds, or performance targets?',
    priority: 'P1',
    weight: 12,
  },
  {
    category: 'budget_constraints',
    missingTitle: 'Budget & technical constraints not stated',
    missingDetail:
      'No budget range, platform preference, compliance rule, or hosting constraint is confirmed.',
    missingQuestion: 'Do you have a target budget range, required platform/tech stack, or technical/accessibility constraints?',
    priority: 'P2',
    weight: 10,
  },
  {
    category: 'audience_goal',
    missingTitle: 'Target audience & primary goal missing',
    missingDetail: 'The request does not state who will use this or what outcome makes the project successful.',
    missingQuestion: 'Who is the primary audience, and what is the main goal (e.g., more bookings, sign-ups, or sales)?',
    priority: 'P2',
    weight: 6,
  },
  {
    category: 'responsibilities',
    missingTitle: 'Approver & post-launch ownership missing',
    missingDetail:
      'No single approver, feedback turnaround expectation, domain/hosting owner, or maintenance plan is named.',
    missingQuestion: 'Who will give final sign-off on deliverables, and who handles hosting/domain and post-launch updates?',
    priority: 'P2',
    weight: 6,
  },
];

let uidCounter = 0;
function makeId(prefix: string): string {
  uidCounter += 1;
  return `${prefix}-${uidCounter}`;
}

/**
 * Resolves overlapping character spans so every substring in the original
 * request renders cleanly without nested/broken highlights.
 * Unclear/vague spans take visual precedence over broader confirmed spans so
 * risk words like "modern" or "quickly" remain unmistakable.
 */
export function buildHighlightSpans(findings: Finding[]): HighlightSpan[] {
  const raw: HighlightSpan[] = [];
  for (const f of findings) {
    if ((f.status === 'confirmed' || f.status === 'unclear') && f.citation) {
      const { start, end, quote } = f.citation;
      if (end > start && quote.length > 0) {
        raw.push({
          id: `hl-${f.id}`,
          findingId: f.id,
          start,
          end,
          text: quote,
          status: f.status,
          label: f.title,
        });
      }
    }
  }

  // Sort: unclear first (so risky words stay visible), then shorter spans first, then earliest start
  raw.sort((a, b) => {
    if (a.status !== b.status) return a.status === 'unclear' ? -1 : 1;
    const lenA = a.end - a.start;
    const lenB = b.end - b.start;
    if (lenA !== lenB) return lenA - lenB;
    return a.start - b.start;
  });

  const accepted: HighlightSpan[] = [];
  for (const span of raw) {
    const overlaps = accepted.some((other) => span.start < other.end && span.end > other.start);
    if (!overlaps) {
      accepted.push(span);
    }
  }

  accepted.sort((a, b) => a.start - b.start);
  return accepted;
}

function uniqueValues(items: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of items) {
    const trimmed = raw.trim();
    const key = trimmed.toLowerCase();
    if (trimmed && !seen.has(key)) {
      seen.add(key);
      out.push(trimmed);
    }
  }
  return out;
}

function confirmedByCategory(findings: Finding[], category: FindingCategory): Finding[] {
  return findings.filter((f) => f.status === 'confirmed' && f.category === category);
}

/**
 * Generates the editable draft brief using ONLY confirmed items.
 * Unresolved sections explicitly read "To be confirmed" — never invented.
 */
export function buildDraftBrief(findings: Finding[]): BriefSection[] {
  const deliverables = confirmedByCategory(findings, 'deliverables');
  const features = confirmedByCategory(findings, 'features');
  const audience = confirmedByCategory(findings, 'audience_goal');
  const content = confirmedByCategory(findings, 'content_assets');
  const timeline = confirmedByCategory(findings, 'timeline');
  const budget = confirmedByCategory(findings, 'budget_constraints');
  const roles = confirmedByCategory(findings, 'responsibilities');
  const done = confirmedByCategory(findings, 'definition_of_done');

  const formatList = (items: Finding[]): string => {
    const vals = uniqueValues(items.map((i) => i.briefValue || i.citation?.quote || i.title));
    if (vals.length === 0) return TBC_VALUE;
    if (vals.length === 1) return vals[0];
    return vals.map((v) => `• ${v}`).join('\n');
  };

  const getCitations = (items: Finding[]): string[] =>
    uniqueValues(items.map((i) => i.citation?.quote || '').filter(Boolean));

  // Summary only synthesizes confirmed deliverables + confirmed audience/goal
  const delivVals = uniqueValues(deliverables.map((i) => i.briefValue || i.citation?.quote || i.title));
  const audVals = uniqueValues(audience.map((i) => i.briefValue || i.citation?.quote || i.title));
  const hasSummary = delivVals.length > 0 || audVals.length > 0;
  let summaryText = TBC_VALUE;
  if (delivVals.length > 0 && audVals.length > 0) {
    summaryText = `Confirmed deliverable(s): ${delivVals.join(', ')}. Stated context/audience: ${audVals.join(', ')}.`;
  } else if (delivVals.length > 0) {
    summaryText = `Confirmed deliverable(s): ${delivVals.join(', ')}. Purpose, audience, and remaining scope details: ${TBC_VALUE}.`;
  } else if (audVals.length > 0) {
    summaryText = `Stated context/audience: ${audVals.join(', ')}. Deliverable scope: ${TBC_VALUE}.`;
  }

  return [
    {
      key: 'summary',
      label: 'Project Summary',
      value: summaryText,
      confirmed: hasSummary,
      helperText: 'Grounded only in confirmed deliverables and stated audience/context.',
      citations: getCitations([...deliverables, ...audience]),
    },
    {
      key: 'objective',
      label: 'Target Audience & Objective',
      value: formatList(audience),
      confirmed: audience.length > 0,
      helperText: 'Who the work serves and what goal is confirmed.',
      citations: getCitations(audience),
    },
    {
      key: 'deliverables',
      label: 'Confirmed Deliverables',
      value: formatList(deliverables),
      confirmed: deliverables.length > 0,
      helperText: 'Only explicitly stated pages, screens, or artifacts.',
      citations: getCitations(deliverables),
    },
    {
      key: 'features',
      label: 'Confirmed Features & Functionality',
      value: formatList(features),
      confirmed: features.length > 0,
      helperText: 'Interactions, forms, or integrations explicitly requested.',
      citations: getCitations(features),
    },
    {
      key: 'contentOwner',
      label: 'Content & Asset Responsibility',
      value: formatList(content),
      confirmed: content.length > 0,
      helperText: 'Who provides copy, photos, logos, and brand materials.',
      citations: getCitations(content),
    },
    {
      key: 'timeline',
      label: 'Timeline & Deadlines',
      value: formatList(timeline),
      confirmed: timeline.length > 0,
      helperText: 'Only concrete calendar dates or explicit numeric durations.',
      citations: getCitations(timeline),
    },
    {
      key: 'budgetConstraints',
      label: 'Budget & Technical Constraints',
      value: formatList(budget),
      confirmed: budget.length > 0,
      helperText: 'Stated budget range, platform, stack, or compliance constraints.',
      citations: getCitations(budget),
    },
    {
      key: 'responsibilities',
      label: 'Roles, Approval & Ownership',
      value: formatList(roles),
      confirmed: roles.length > 0,
      helperText: 'Named approver, feedback turnaround, hosting owner, and support.',
      citations: getCitations(roles),
    },
    {
      key: 'definitionOfDone',
      label: 'Definition of Done',
      value: formatList(done),
      confirmed: done.length > 0,
      helperText: 'Acceptance criteria, testing targets, revision limits, and launch checks.',
      citations: getCitations(done),
    },
    {
      key: 'outOfScope',
      label: 'Explicitly Out of Scope',
      value: TBC_VALUE,
      confirmed: false,
      helperText: 'Record what is excluded to prevent scope creep before kicking off.',
      citations: [],
    },
  ];
}

export function buildChecklist(findings: Finding[]): ChecklistItem[] {
  const items: ChecklistItem[] = [];
  const seenDeliverable = new Set<string>();

  for (const f of findings) {
    if (f.status === 'confirmed' && (f.category === 'deliverables' || f.category === 'features' || f.category === 'definition_of_done')) {
      const label = f.briefValue || f.title;
      const key = label.toLowerCase();
      if (!seenDeliverable.has(key)) {
        seenDeliverable.add(key);
        items.push({
          id: makeId('chk'),
          text: f.category === 'definition_of_done' ? `Verify: ${label}` : label,
          checked: false,
          group: 'deliverable',
          sourceStatus: 'confirmed',
          findingId: f.id,
        });
      }
    }
  }

  const seenPrestart = new Set<string>();
  const unresolved = [...findings]
    .filter((f) => f.status === 'missing' || f.status === 'unclear')
    .sort((a, b) => a.priority.localeCompare(b.priority));

  for (const f of unresolved) {
    const label =
      f.status === 'unclear' && f.citation
        ? `Clarify “${f.citation.quote}” (${f.category.replace(/_/g, ' ')})`
        : f.title;
    const key = label.toLowerCase();
    if (!seenPrestart.has(key)) {
      seenPrestart.add(key);
      items.push({
        id: makeId('chk'),
        text: label,
        checked: false,
        group: 'prestart',
        sourceStatus: f.status,
        findingId: f.id,
      });
    }
  }

  return items;
}

const PRIORITY_RANK: Record<'P1' | 'P2' | 'P3', number> = { P1: 0, P2: 1, P3: 2 };

/**
 * Generates a short, prioritised list of questions (max 8 by default) so the
 * user can send a focused message the client will actually answer.
 */
export function buildQuestions(findings: Finding[], maxAuto = 8): ClientQuestion[] {
  const candidates = findings
    .filter((f) => (f.status === 'missing' || f.status === 'unclear') && Boolean(f.suggestedQuestion))
    .sort((a, b) => {
      const p = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
      if (p !== 0) return p;
      // Prefer missing pillars over repetitive minor vague wording at same priority
      if (a.status !== b.status) return a.status === 'missing' ? -1 : 1;
      return 0;
    });

  const questions: ClientQuestion[] = [];
  const seenText = new Set<string>();
  const categoryCount = new Map<FindingCategory, number>();

  for (const f of candidates) {
    const qText = (f.suggestedQuestion || '').trim();
    if (!qText) continue;
    const norm = qText.toLowerCase();
    if (seenText.has(norm)) continue;

    // Avoid asking redundant P1 questions in the same category (e.g., two timeline deadline questions)
    const currentCatCount = categoryCount.get(f.category) ?? 0;
    if (currentCatCount >= 1 && f.category === 'timeline') continue;
    if (currentCatCount >= 2 && f.priority !== 'P1') continue;
    if (currentCatCount >= 2 && questions.length >= 6) continue;

    seenText.add(norm);
    categoryCount.set(f.category, currentCatCount + 1);

    questions.push({
      id: makeId('q'),
      text: qText,
      priority: f.priority,
      category: f.category,
      reason: f.status === 'unclear' && f.citation ? `From “${f.citation.quote}”` : f.title,
      included: questions.length < maxAuto,
      findingId: f.id,
    });
  }

  return questions;
}

export function computeReadiness(findings: Finding[]): ReadinessSummary {
  const confirmedCount = findings.filter((f) => f.status === 'confirmed').length;
  const unclearCount = findings.filter((f) => f.status === 'unclear').length;
  const missingCount = findings.filter((f) => f.status === 'missing').length;
  const vagueTermCount = findings.filter((f) => f.isVagueTerm && f.status === 'unclear').length;

  let score = 0;
  let pillarsCovered = 0;

  for (const pillar of BRIEF_PILLARS) {
    const catFindings = findings.filter((f) => f.category === pillar.category);
    const hasConfirmed = catFindings.some((f) => f.status === 'confirmed');
    const hasUnclear = catFindings.some((f) => f.status === 'unclear');
    const hasMissing = catFindings.some((f) => f.status === 'missing');

    if (hasConfirmed) {
      pillarsCovered += 1;
      // Full weight if confirmed & no unresolved ambiguity in this pillar, partial if still unclear
      score += hasUnclear ? Math.round(pillar.weight * 0.72) : pillar.weight;
    } else if (hasUnclear && !hasMissing) {
      score += Math.round(pillar.weight * 0.25);
    }
  }

  // Slight penalty for dense vague wording even when other items exist
  const vaguePenalty = Math.min(16, Math.max(0, vagueTermCount - 1) * 3);
  score = Math.max(0, Math.min(100, score - vaguePenalty));

  let level: ReadinessLevel;
  let label: string;
  let recommendation: string;

  if (score < 35) {
    level = 'blocked';
    label = 'Not ready to start';
    recommendation =
      'Critical scope, content, or deadline decisions are missing. Send the P1 questions before quoting or starting work.';
  } else if (score < 65) {
    level = 'needs_clarification';
    label = 'Needs clarification';
    recommendation =
      'Several facts are confirmed, but key details remain vague or missing. Clarify open items to avoid rework.';
  } else if (score < 85) {
    level = 'mostly_ready';
    label = 'Almost ready';
    recommendation =
      'Strong starting foundation. Confirm the remaining open decisions and record them in the brief before kickoff.';
  } else {
    level = 'ready';
    label = 'Brief is ready';
    recommendation =
      'Core requirements, dates, ownership, and definition of done are confirmed. Review once with the client and begin.';
  }

  return {
    score,
    level,
    label,
    recommendation,
    confirmedCount,
    unclearCount,
    missingCount,
    vagueTermCount,
    pillarsCovered,
    pillarsTotal: BRIEF_PILLARS.length,
  };
}

/**
 * Main entry point: deterministically analyzes one pasted project request
 * with zero external API calls and zero invented assumptions.
 */
export function analyzeRequest(rawInput: string): AnalysisResult {
  const originalText = rawInput.trim();
  const findings: Finding[] = [];

  // 1. Extract explicit confirmed requirements & explicitly unresolved statements
  const explicit = extractExplicitFindings(originalText);
  for (const item of explicit) {
    findings.push({
      id: makeId('f'),
      category: item.category,
      status: item.status,
      title: item.title,
      detail: item.detail,
      citation: item.citation,
      suggestedQuestion: item.suggestedQuestion,
      priority: item.priority,
      briefValue: item.briefValue,
    });
  }

  // 2. Scan for vague / subjective terms and cite exact phrases
  const seenVagueSpans = new Set<string>();
  for (const rule of VAGUE_TERM_RULES) {
    const regex = new RegExp(rule.pattern.source, rule.pattern.flags);
    let match: RegExpExecArray | null;
    while ((match = regex.exec(originalText)) !== null) {
      if (match[0].length === 0) {
        regex.lastIndex++;
        continue;
      }
      const start = match.index;
      const end = start + match[0].length;
      const quote = originalText.slice(start, end);
      const spanKey = `${start}:${end}`;
      const wordKey = `word:${quote.toLowerCase()}`;
      // Skip duplicate exact spans or repeated identical vague words to keep the audit crisp
      if (seenVagueSpans.has(spanKey) || seenVagueSpans.has(wordKey)) continue;
      seenVagueSpans.add(spanKey);
      seenVagueSpans.add(wordKey);

      findings.push({
        id: makeId('f'),
        category: rule.category,
        status: 'unclear',
        title: `Vague term: “${quote}”`,
        detail: rule.reason,
        citation: { quote, start, end },
        suggestedQuestion: rule.question,
        priority: rule.priority,
        isVagueTerm: true,
        vagueWord: quote,
      });
    }
  }

  // 3. Identify missing decisions for any core pillar without a confirmed item
  for (const pillar of BRIEF_PILLARS) {
    const hasConfirmed = findings.some(
      (f) => f.category === pillar.category && f.status === 'confirmed'
    );
    if (!hasConfirmed) {
      findings.push({
        id: makeId('f'),
        category: pillar.category,
        status: 'missing',
        title: pillar.missingTitle,
        detail: pillar.missingDetail,
        suggestedQuestion: pillar.missingQuestion,
        priority: pillar.priority,
      });
    }
  }

  // Order findings: Confirmed -> Unclear -> Missing, then by priority
  const statusRank = { confirmed: 0, unclear: 1, missing: 2 };
  findings.sort((a, b) => {
    const s = statusRank[a.status] - statusRank[b.status];
    if (s !== 0) return s;
    return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
  });

  const highlights = buildHighlightSpans(findings);
  const briefSections = buildDraftBrief(findings);
  const checklist = buildChecklist(findings);
  const questions = buildQuestions(findings);
  const readiness = computeReadiness(findings);

  return {
    originalText,
    analyzedAt: new Date().toISOString(),
    findings,
    highlights,
    briefSections,
    checklist,
    questions,
    readiness,
  };
}

/**
 * Recomputes derived state (highlights, readiness, and optionally brief/checklist/questions)
 * after a human-in-the-loop edit or manual reclassification.
 */
export function recomputeDerived(
  prev: AnalysisResult,
  nextFindings: Finding[],
  options: { rebuildBrief?: boolean; rebuildChecklist?: boolean; rebuildQuestions?: boolean } = {}
): AnalysisResult {
  return {
    ...prev,
    findings: nextFindings,
    highlights: buildHighlightSpans(nextFindings),
    briefSections: options.rebuildBrief ? buildDraftBrief(nextFindings) : prev.briefSections,
    checklist: options.rebuildChecklist ? buildChecklist(nextFindings) : prev.checklist,
    questions: options.rebuildQuestions ? buildQuestions(nextFindings) : prev.questions,
    readiness: computeReadiness(nextFindings),
  };
}
