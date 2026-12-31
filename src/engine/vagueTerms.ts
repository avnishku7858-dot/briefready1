import type { FindingCategory } from '../types';

export interface VagueTermRule {
  id: string;
  /** Must be a global, case-insensitive regex matching the exact vague word/phrase */
  pattern: RegExp;
  termLabel: string;
  category: FindingCategory;
  priority: 'P1' | 'P2' | 'P3';
  reason: string;
  question: string;
}

/**
 * Curated list of subjective, unquantified, or open-ended wording commonly
 * found in client chat and email requests. Every match cites the exact phrase
 * in the original text instead of silently assuming an interpretation.
 */
export const VAGUE_TERM_RULES: VagueTermRule[] = [
  // Speed / Timeline ambiguity
  {
    id: 'vague-quickly',
    pattern: /\bquickly\b/gi,
    termLabel: 'quickly',
    category: 'timeline',
    priority: 'P1',
    reason: 'Relative urgency does not establish a calendar deadline, milestone schedule, or turnaround SLA.',
    question: 'What exact launch date or target week do you need this completed by, and is there a fixed event driving it?',
  },
  {
    id: 'vague-asap',
    pattern: /\bASAP\b|\bas soon as possible\b/gi,
    termLabel: 'ASAP',
    category: 'timeline',
    priority: 'P1',
    reason: '“ASAP” means different things to every stakeholder and gives no concrete delivery date or phasing.',
    question: 'What is your hard deadline for launch (or a first usable version), and which items are mandatory for day one?',
  },
  {
    id: 'vague-soon',
    pattern: /\b(?:very\s+)?soon\b|\bshortly\b/gi,
    termLabel: 'soon',
    category: 'timeline',
    priority: 'P1',
    reason: 'Does not specify a date, week, or launch window.',
    question: 'Could you share a specific target date or window for launch and for reviewing drafts?',
  },
  {
    id: 'vague-urgent',
    pattern: /\burgent(?:ly)?\b|\bright away\b|\bimmediately\b/gi,
    termLabel: 'urgent',
    category: 'timeline',
    priority: 'P1',
    reason: 'Signals high urgency without confirming when work can start or when it must be delivered.',
    question: 'When is the latest acceptable delivery date, and are you available for quick daily feedback to hit it?',
  },
  {
    id: 'vague-flexible-deadline',
    pattern: /\bflexible\s+(?:deadline|timeline|date)\b|\bno\s+rush\b|\bwhenever\b/gi,
    termLabel: 'flexible timeline',
    category: 'timeline',
    priority: 'P2',
    reason: 'Leaves scheduling open-ended, which can cause competing priorities or drifting reviews.',
    question: 'Even with a flexible schedule, what approximate target month or week would you prefer to aim for?',
  },

  // Aesthetic / Design subjectivity
  {
    id: 'vague-modern',
    pattern: /\bmodern\b|\bcontemporary\b/gi,
    termLabel: 'modern',
    category: 'deliverables',
    priority: 'P2',
    reason: '“Modern” is subjective — it could mean bold editorial typography, glassmorphism, brutalism, or clean SaaS minimalism.',
    question: 'Could you share 2–3 reference websites whose look and feel match what you mean by “modern”?',
  },
  {
    id: 'vague-clean',
    pattern: /\bclean\b|\bsleek\b|\bminimal(?:ist)?\b|\bfresh\b|\bpolished\b/gi,
    termLabel: 'clean / sleek',
    category: 'deliverables',
    priority: 'P2',
    reason: 'Visual style descriptors carry different meanings across brands and audiences.',
    question: 'Do you have existing brand guidelines or 2–3 visual examples showing the level of polish and style you want?',
  },
  {
    id: 'vague-professional',
    pattern: /\bprofessional\b|\bnice\b|\bcool\b|\bgreat\b|\bamazing\b|\bstunning\b|\beye-?catching\b|\bappealing\b|\bpretty\b/gi,
    termLabel: 'subjective quality',
    category: 'deliverables',
    priority: 'P2',
    reason: 'Describes an emotional reaction rather than concrete design criteria or brand references.',
    question: 'What visual references or tone adjectives best describe your brand — and are there any styles you want to avoid?',
  },
  {
    id: 'vague-user-friendly',
    pattern: /\buser[- ]friendly\b|\bintuitive\b|\bseamless\b|\beasy to use\b/gi,
    termLabel: 'user-friendly',
    category: 'features',
    priority: 'P2',
    reason: 'Usability depends on who the users are and what primary task they need to complete.',
    question: 'Who is the primary user, and what is the single most important action they should complete effortlessly?',
  },

  // Scope / Complexity ambiguity
  {
    id: 'vague-simple',
    pattern: /\bsimple\b|\bbasic\b|\blightweight\b|\bstraightforward\b|\bminimal\s+(?:site|website|app|page|version)\b/gi,
    termLabel: 'simple / basic',
    category: 'deliverables',
    priority: 'P1',
    reason: '“Simple” does not define how many pages, screens, user flows, or custom features are included.',
    question: 'Exactly how many pages/screens and core features do you expect in this first version?',
  },
  {
    id: 'vague-small',
    pattern: /\bsmall\s+(?:site|website|app|project|update|change|tweak|store|shop)\b|\bjust\s+a\s+(?:quick|small|simple|basic)\b/gi,
    termLabel: 'small scope',
    category: 'deliverables',
    priority: 'P1',
    reason: 'Minimising language often hides multi-step work like responsive layouts, content formatting, QA, or deployment.',
    question: 'Can you list every specific deliverable or change you consider part of this scope?',
  },
  {
    id: 'vague-standard',
    pattern: /\bstandard\b|\busual\b|\btypical\b|\ball the basics\b|\bthe usual\b/gi,
    termLabel: 'standard / usual',
    category: 'features',
    priority: 'P1',
    reason: 'Assumes shared expectations about which features (e.g., CMS, analytics, contact forms, SEO) are included.',
    question: 'Which specific features do you consider “standard” and required for launch vs. nice-to-have later?',
  },
  {
    id: 'vague-open-list',
    pattern: /\betc\.?\b|\band\s+(?:more|stuff|things|so on)\b|\bthings\s+like\b|\bsimilar\s+(?:to|things)\b/gi,
    termLabel: 'open-ended list',
    category: 'features',
    priority: 'P1',
    reason: 'Open-ended phrasing leaves the boundary of work undefined, creating scope-creep risk.',
    question: 'What is the complete, closed list of items or features required for this phase (and what is explicitly out of scope)?',
  },
  {
    id: 'vague-like-example',
    pattern: /\blike\s+(?:airbnb|uber|notion|stripe|shopify|apple|linear|amazon|instagram|netflix)\b/gi,
    termLabel: 'benchmark comparison',
    category: 'features',
    priority: 'P1',
    reason: 'Comparing to a large product leaves unclear whether you mean visual style, one specific flow, or full feature parity.',
    question: 'Which exact features or visual qualities from that reference product matter here, and which are not needed?',
  },
  {
    id: 'vague-maybe',
    pattern: /\bmaybe\b|\bprobably\b|\bpossibly\b|\bmight\s+need\b|\bpossibly\b|\bsort\s+of\b|\bkind\s+of\b/gi,
    termLabel: 'tentative scope',
    category: 'features',
    priority: 'P2',
    reason: 'Tentative wording does not confirm whether an item is required in scope or deferred to later.',
    question: 'Should tentative (“maybe / might”) features be included in this quote now, or deferred to a phase 2?',
  },

  // Quality / Technical ambiguity
  {
    id: 'vague-seo-friendly',
    pattern: /\bseo[- ]?(?:friendly|ready|optimized|optimised)\b|\bgood\s+seo\b/gi,
    termLabel: 'SEO-friendly',
    category: 'features',
    priority: 'P2',
    reason: 'Can range from basic meta tags and semantic HTML to keyword research, redirects, schema markup, and copywriting.',
    question: 'Does “SEO” mean basic technical setup (titles, meta tags, sitemap), or ongoing content and keyword strategy?',
  },
  {
    id: 'vague-scalable',
    pattern: /\bscalable\b|\brobust\b|\bhigh[- ]quality\b|\boptimized\b|\boptimised\b|\bfast\s+(?:loading|site|website|app|performance)\b/gi,
    termLabel: 'unmeasured quality target',
    category: 'definition_of_done',
    priority: 'P2',
    reason: 'Without a measurable threshold (e.g., Lighthouse score, traffic estimate, response time), acceptance is subjective.',
    question: 'What measurable target defines success here (e.g., expected traffic, page load target, or Lighthouse score)?',
  },
  {
    id: 'vague-secure',
    pattern: /\bsecure\b|\bsafe\b/gi,
    termLabel: 'secure',
    category: 'budget_constraints',
    priority: 'P2',
    reason: 'Security expectations differ greatly between a static marketing site (HTTPS) and apps handling user data or payments.',
    question: 'Will this handle sensitive data, accounts, or compliance requirements (e.g., GDPR, HIPAA, SOC 2)?',
  },
  {
    id: 'vague-mobile-friendly',
    pattern: /\bmobile[- ]friendly\b|\bresponsive\b|\bworks\s+on\s+(?:all\s+devices|mobile|phones?)\b/gi,
    termLabel: 'responsive / all devices',
    category: 'budget_constraints',
    priority: 'P3',
    reason: 'Helpful intent, but worth confirming which viewports and browsers are tested at handoff.',
    question: 'Which primary devices and browsers must be tested (e.g., latest Chrome/Safari on iOS, Android, desktop)?',
  },

  // Budget ambiguity
  {
    id: 'vague-budget',
    pattern: /\bcheap\b|\baffordable\b|\breasonable\s+(?:price|budget|rate|cost)\b|\bbudget[- ]friendly\b|\blow[- ]cost\b|\bfair\s+price\b|\bopen\s+budget\b|\bnot\s+too\s+expensive\b|\btbd\b/gi,
    termLabel: 'unspecified budget',
    category: 'budget_constraints',
    priority: 'P1',
    reason: 'Does not specify a numeric budget range or cap, making it impossible to propose the right level of scope.',
    question: 'What budget range or upper cap are you working within for this project?',
  },
  {
    id: 'vague-few-pages',
    pattern: /\ba\s+few\s+(?:pages?|screens?|sections?|tweaks?|changes?|features?)\b|\bcouple\s+of\s+(?:pages?|screens?|sections?|tweaks?|changes?)\b|\bsome\s+(?:pages?|screens?|features?|updates?)\b/gi,
    termLabel: 'uncounted quantity',
    category: 'deliverables',
    priority: 'P1',
    reason: 'Uses an approximate count (“a few”, “some”) instead of an exact list or number.',
    question: 'How many exact pages, screens, or items should be included in the deliverable list?',
  },
  {
    id: 'vague-refresh',
    pattern: /\brefresh\b|\bfreshen\s+up\b|\brevamp\b|\bmake\s+it\s+pop\b|\bbetter\s+design\b/gi,
    termLabel: 'refresh / revamp',
    category: 'deliverables',
    priority: 'P2',
    reason: 'Leaves unclear whether this is a light visual tweak or a full structural redesign and rebuild.',
    question: 'Are you looking for visual styling updates only, or a full layout/copy/technical rebuild?',
  },
  {
    id: 'vague-couple-days',
    pattern: /\bnext\s+week\b|\bthis\s+week\b|\bin\s+a\s+few\s+days\b|\bend\s+of\s+(?:the\s+)?week\b/gi,
    termLabel: 'loose timeframe',
    category: 'timeline',
    priority: 'P1',
    reason: 'Relative timeframe shifts with the day the message was read and may not account for review cycles.',
    question: 'Can you confirm the exact calendar date and whether feedback/assets are ready today?',
  },
];
