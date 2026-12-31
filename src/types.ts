export type FindingStatus = 'confirmed' | 'unclear' | 'missing';

export type FindingCategory =
  | 'deliverables'
  | 'features'
  | 'audience_goal'
  | 'content_assets'
  | 'timeline'
  | 'budget_constraints'
  | 'responsibilities'
  | 'definition_of_done';

export interface Citation {
  quote: string;
  start: number;
  end: number;
}

export interface Finding {
  id: string;
  category: FindingCategory;
  status: FindingStatus;
  title: string;
  detail: string;
  citation?: Citation;
  /** Short clarifying question tied to this unclear/missing item */
  suggestedQuestion?: string;
  /** Priority if this becomes a client question */
  priority: 'P1' | 'P2' | 'P3';
  /** Flag when the user manually changed or added this finding */
  userEdited?: boolean;
  /** Flag for vague-word triggers */
  isVagueTerm?: boolean;
  vagueWord?: string;
  /** Optional raw confirmed value extracted for structured brief fields */
  briefValue?: string;
}

export interface HighlightSpan {
  id: string;
  findingId: string;
  start: number;
  end: number;
  text: string;
  status: 'confirmed' | 'unclear';
  label: string;
}

export type BriefSectionKey =
  | 'summary'
  | 'objective'
  | 'deliverables'
  | 'features'
  | 'contentOwner'
  | 'timeline'
  | 'budgetConstraints'
  | 'responsibilities'
  | 'definitionOfDone'
  | 'outOfScope';

export interface BriefSection {
  key: BriefSectionKey;
  label: string;
  value: string;
  confirmed: boolean;
  helperText: string;
  citations: string[];
}

export interface ChecklistItem {
  id: string;
  text: string;
  checked: boolean;
  group: 'deliverable' | 'prestart';
  sourceStatus: FindingStatus;
  findingId?: string;
}

export type QuestionPriority = 'P1' | 'P2' | 'P3';

export interface ClientQuestion {
  id: string;
  text: string;
  priority: QuestionPriority;
  category: FindingCategory;
  reason: string;
  included: boolean;
  findingId?: string;
  custom?: boolean;
}

export type ReadinessLevel = 'blocked' | 'needs_clarification' | 'mostly_ready' | 'ready';

export interface ReadinessSummary {
  score: number;
  level: ReadinessLevel;
  label: string;
  recommendation: string;
  confirmedCount: number;
  unclearCount: number;
  missingCount: number;
  vagueTermCount: number;
  pillarsCovered: number;
  pillarsTotal: number;
}

export interface AnalysisResult {
  originalText: string;
  analyzedAt: string;
  findings: Finding[];
  highlights: HighlightSpan[];
  briefSections: BriefSection[];
  checklist: ChecklistItem[];
  questions: ClientQuestion[];
  readiness: ReadinessSummary;
}

export type MessageTone = 'email' | 'slack' | 'formal';

export interface SampleRequest {
  id: string;
  label: string;
  channel: 'Chat' | 'Email' | 'Slack' | 'Doc';
  tagline: string;
  clientName?: string;
  text: string;
}

export const CATEGORY_META: Record<
  FindingCategory,
  { label: string; shortLabel: string; description: string }
> = {
  deliverables: {
    label: 'Deliverables & Scope',
    shortLabel: 'Deliverables',
    description: 'What tangible pages, screens, assets, or outputs are being built.',
  },
  features: {
    label: 'Features & Functionality',
    shortLabel: 'Features',
    description: 'Specific interactions, workflows, forms, integrations, or behaviors required.',
  },
  audience_goal: {
    label: 'Audience & Objective',
    shortLabel: 'Goal',
    description: 'Who the work is for and the measurable outcome it should support.',
  },
  content_assets: {
    label: 'Content & Assets',
    shortLabel: 'Content',
    description: 'Who supplies copy, photography, branding, icons, and existing materials.',
  },
  timeline: {
    label: 'Timeline & Deadlines',
    shortLabel: 'Timeline',
    description: 'Concrete launch date, milestones, and review turnaround expectations.',
  },
  budget_constraints: {
    label: 'Budget & Constraints',
    shortLabel: 'Constraints',
    description: 'Budget range, platform/tech stack, accessibility, legal, or browser requirements.',
  },
  responsibilities: {
    label: 'Roles & Ownership',
    shortLabel: 'Roles',
    description: 'Decision-maker, approver, hosting/domain owner, and post-launch support.',
  },
  definition_of_done: {
    label: 'Definition of Done',
    shortLabel: 'Done',
    description: 'Acceptance criteria, revision limits, testing scope, and final handoff format.',
  },
};

export const TBC_VALUE = 'To be confirmed';
