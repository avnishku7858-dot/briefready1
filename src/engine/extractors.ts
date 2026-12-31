import type { Citation, FindingCategory } from '../types';

export interface ExtractorCandidate {
  category: FindingCategory;
  status: 'confirmed' | 'unclear';
  title: string;
  detail: string;
  citation: Citation;
  briefValue?: string;
  suggestedQuestion?: string;
  priority: 'P1' | 'P2' | 'P3';
}

interface PatternRule {
  pattern: RegExp;
  category: FindingCategory;
  title: string | ((match: RegExpExecArray) => string);
  detail: string | ((match: RegExpExecArray) => string);
  briefValue?: string | ((match: RegExpExecArray) => string);
  priority: 'P1' | 'P2' | 'P3';
  status?: 'confirmed' | 'unclear';
  suggestedQuestion?: string;
  checkUncertainty?: boolean;
}

const UNCERTAINTY_BEFORE_RE =
  /\b(?:still\s+(?:need|trying|deciding|figuring|have)\s+to|need\s+to\s+(?:figure\s+out|decide|confirm|check|discuss)|not\s+sure|unsure|haven't\s+decided|havent\s+decided|don't\s+know|dont\s+know|no\s+idea|tbd|to\s+be\s+(?:determined|decided|confirmed)|unclear\s+whether|maybe|possibly|perhaps|might\s+want|might\s+need|without\s+(?:a|an|any)|no\s+set|no\s+fixed)\b[^.!?\n]{0,50}$/i;

const UNCERTAINTY_AFTER_RE =
  /^[^.!?\n]{0,30}\b(?:tbd|to\s+be\s+(?:determined|decided|confirmed)|not\s+sure|unsure|yet\b|maybe)\b/i;

function makeCitation(text: string, start: number, end: number): Citation {
  const quote = text.slice(start, end);
  return { quote, start, end };
}

function trimSpan(text: string, start: number, end: number): Citation {
  let s = start;
  let e = end;
  while (s < e && /[\s,.;:–—-]/.test(text[s])) s++;
  while (e > s && /[\s,.;:–—-]/.test(text[e - 1])) e--;
  return makeCitation(text, s, e);
}

function isNegatedOrUncertain(text: string, start: number, end: number): boolean {
  const before = text.slice(Math.max(0, start - 75), start);
  const after = text.slice(end, Math.min(text.length, end + 40));
  return UNCERTAINTY_BEFORE_RE.test(before) || UNCERTAINTY_AFTER_RE.test(after);
}

function cleanText(value: string): string {
  return value.replace(/\s+/g, ' ').replace(/^[,\s:–—-]+|[,\s.;:–—-]+$/g, '').trim();
}

const MONTH_NAMES =
  '(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)';

const EXPLICIT_RULES: PatternRule[] = [
  // ---- DELIVERABLES & EXPLICIT COUNTS ----
  {
    pattern:
      /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten|twelve)\s*[- ]?(?:page|screen|view|template|slide|section|email|landing\s+page)s?\s+(?:website|web\s*app|site|app|deck|store|funnel|redesign)?\s*(?:\([^)]{2,120}\))?/gi,
    category: 'deliverables',
    title: (m) => `Explicit deliverable count: ${cleanText(m[0])}`,
    detail: 'Quantifies the number of pages, screens, or sections expected in the request.',
    briefValue: (m) => cleanText(m[0]),
    priority: 'P2',
    checkUncertainty: true,
  },
  {
    pattern:
      /\b(?:pages?|screens?|sections?)\s*:\s*([^.\n]{3,140})/gi,
    category: 'deliverables',
    title: (m) => `Listed pages/screens: ${cleanText(m[1])}`,
    detail: 'Explicitly names the required pages or screens.',
    briefValue: (m) => cleanText(m[1]),
    priority: 'P2',
  },
  {
    pattern:
      /\b(?:deliverables?)\s*:\s*([^\n]+?)(?=\.\s|\.$|\n|$)/gi,
    category: 'deliverables',
    title: 'Explicit deliverables stated',
    detail: (m) => `Request lists specific deliverables: ${cleanText(m[1])}.`,
    briefValue: (m) => cleanText(m[1]),
    priority: 'P2',
  },
  {
    pattern:
      /\b(?:website|web\s*site|landing\s+page|web\s*app(?:lication)?|mobile\s+app|iOS\s+app|Android\s+app|e-?commerce\s+(?:store|site|website)|online\s+store|dashboard|portfolio\s*(?:site|website)?|marketing\s+site|blog|pitch\s+deck|brand\s+(?:kit|identity)|logo|design\s+system|admin\s+panel|portal|API)\b/gi,
    category: 'deliverables',
    title: (m) => `Primary deliverable: ${cleanText(m[0])}`,
    detail: 'Core artifact or product type explicitly mentioned in the request.',
    briefValue: (m) => cleanText(m[0]),
    priority: 'P1',
    checkUncertainty: true,
  },
  {
    pattern:
      /\bdesigned\s+in\s+(Figma|Sketch|Adobe\s+XD|Framer|Canva)\b/gi,
    category: 'deliverables',
    title: (m) => `Design tool/format: ${m[1]}`,
    detail: 'Specifies the expected design deliverable tool or handoff format.',
    briefValue: (m) => `Designed in ${m[1]}`,
    priority: 'P2',
  },

  // ---- FEATURES & FUNCTIONALITY ----
  {
    pattern:
      /\b(?:online\s+)?(?:booking|appointment|scheduling)\s+(?:form|system|widget|calendar|flow)\b/gi,
    category: 'features',
    title: 'Booking / scheduling feature',
    detail: 'Request explicitly asks for booking or appointment functionality.',
    briefValue: (m) => cleanText(m[0]),
    priority: 'P2',
    checkUncertainty: true,
  },
  {
    pattern:
      /\b(?:HubSpot\s+|custom\s+)?contact\s+form\b|\bwaitlist\s+form\b|\blead\s+(?:capture\s+)?form\b/gi,
    category: 'features',
    title: (m) => `Form feature: ${cleanText(m[0])}`,
    detail: 'Explicitly requests a form for collecting submissions or leads.',
    briefValue: (m) => cleanText(m[0]),
    priority: 'P2',
    checkUncertainty: true,
  },
  {
    pattern:
      /\b(?:Google\s+Analytics(?:\s+4|\s+tracking)?|GA4|Plausible|PostHog|Mixpanel|analytics\s+tracking)\b/gi,
    category: 'features',
    title: (m) => `Analytics tracking: ${cleanText(m[0])}`,
    detail: 'Explicitly specifies analytics tooling to integrate.',
    briefValue: (m) => cleanText(m[0]),
    priority: 'P3',
    checkUncertainty: true,
  },
  {
    pattern:
      /\b(?:user\s+)?(?:login|log\s+in|sign[\s-]?up|authentication|auth)\b|\b(?:user|customer|member|client)\s+accounts?\b|\baccount\s+(?:creation|registration|management)\b/gi,
    category: 'features',
    title: (m) => `Authentication / accounts: ${cleanText(m[0])}`,
    detail: 'Explicitly asks for user accounts or login capabilities.',
    briefValue: (m) => cleanText(m[0]),
    priority: 'P1',
    checkUncertainty: true,
  },
  {
    pattern:
      /\b(?:Stripe|PayPal|Razorpay|Square|payment\s+(?:integration|processing|gateway)|checkout(?:\s+flow)?|subscriptions?)\b/gi,
    category: 'features',
    title: (m) => `Payments: ${cleanText(m[0])}`,
    detail: 'Explicitly asks for payments, checkout, or subscription billing.',
    briefValue: (m) => cleanText(m[0]),
    priority: 'P1',
    checkUncertainty: true,
  },
  {
    pattern:
      /\b(?:interactive\s+pricing\s+toggle|pricing\s+calculator|blog\s+powered\s+by\s+[A-Za-z0-9.\s]+CMS|headless\s+CMS|CMS|admin\s+dashboard|CSV\s+export|PDF\s+export|dark\s+mode|multi[- ]?language|i18n|search\s+and\s+filter(?:ing)?|newsletter\s+(?:signup|integration)|email\s+notifications?)\b/gi,
    category: 'features',
    title: (m) => `Feature: ${cleanText(m[0])}`,
    detail: 'Explicitly named functional requirement.',
    briefValue: (m) => cleanText(m[0]),
    priority: 'P2',
    checkUncertainty: true,
  },
  {
    pattern: /\bfeatures?\s*:\s*([^\n]+?)(?=\.\s|\.$|\n|$)/gi,
    category: 'features',
    title: 'Explicit feature list',
    detail: (m) => `Request enumerates features: ${cleanText(m[1])}.`,
    briefValue: (m) => cleanText(m[1]),
    priority: 'P2',
  },

  // ---- AUDIENCE & OBJECTIVE ----
  {
    pattern:
      /\b(?:targeting|target\s+audience\s*(?::|is)|aimed\s+at|built\s+for|designed\s+for)\s+([A-Za-z0-9,\s&–-]{3,90}?)(?=[).;\n]|$)/gi,
    category: 'audience_goal',
    title: 'Target audience stated',
    detail: (m) => `Identifies intended audience: ${cleanText(m[1])}.`,
    briefValue: (m) => cleanText(m[1]),
    priority: 'P2',
  },
  {
    pattern:
      /\b(?:for\s+our\s+[a-z][a-z\s-]{2,40}|for\s+a\s+(?:local\s+)?[a-z][a-z\s-]{2,35}(?:clinic|studio|agency|startup|company|business|shop|restaurant|bakery|firm|team|school|nonprofit))\b/gi,
    category: 'audience_goal',
    title: 'Business context stated',
    detail: (m) => `Identifies who the project is for: ${cleanText(m[0])}.`,
    briefValue: (m) => cleanText(m[0]),
    priority: 'P2',
  },

  // ---- CONTENT & ASSETS ----
  {
    pattern:
      /\b(?:we|i|client|our\s+team|they)\s+(?:will|'ll)\s+(?:provide|supply|send|share|deliver|write)\s+(?:all\s+)?(?:the\s+)?(?:final\s+)?(?:copy|content|text|images?|photos?|photography|videos?|assets?|logos?|brand\s+guidelines?|product\s+screenshots?|translations?)[^.!?\n]{0,70}/gi,
    category: 'content_assets',
    title: 'Content & assets ownership stated',
    detail: 'Clearly states who is responsible for supplying content or brand assets.',
    briefValue: (m) => cleanText(m[0]),
    priority: 'P1',
    checkUncertainty: true,
  },
  {
    pattern:
      /\bcontent\s*(?:&|and)\s*assets?\s*:\s*([^\n.]{4,180})/gi,
    category: 'content_assets',
    title: 'Content & assets plan confirmed',
    detail: (m) => cleanText(m[1]),
    briefValue: (m) => cleanText(m[1]),
    priority: 'P1',
    checkUncertainty: true,
  },
  {
    pattern:
      /\b(?:still\s+need\s+to\s+figure\s+out|need\s+to\s+decide|not\s+sure|unclear)\s+who\s+(?:will\s+)?(?:write|provide|supply|handle|create)\s+[^.!?\n]{3,80}/gi,
    category: 'content_assets',
    status: 'unclear',
    title: 'Content ownership explicitly unresolved',
    detail: 'The request openly states that responsibility for copy, images, or assets is not yet decided.',
    suggestedQuestion: 'Who will supply final copy, photos, and brand assets — and when will they be ready?',
    priority: 'P1',
  },

  // ---- TIMELINE & EXPLICIT DATES ----
  {
    pattern: new RegExp(
      `\\b(?:kickoff|launch(?:\\s+date)?|go\\s+live|due|deadline|first\\s+(?:staging\\s+)?preview|milestone|ready|deliver(?:y)?|assets?)\\s*(?:by|on|:)?\\s*(?:${MONTH_NAMES}\\s+\\d{1,2}(?:st|nd|rd|th)?(?:,?\\s+20\\d{2})?|\\d{1,2}(?:st|nd|rd|th)?\\s+${MONTH_NAMES}(?:,?\\s+20\\d{2})?|20\\d{2}-\\d{2}-\\d{2}|\\d{1,2}\\/\\d{1,2}(?:\\/\\d{2,4})?)`,
      'gi'
    ),
    category: 'timeline',
    title: (m) => `Explicit date: ${cleanText(m[0])}`,
    detail: 'States a concrete calendar date or milestone deadline.',
    briefValue: (m) => cleanText(m[0]),
    priority: 'P1',
    checkUncertainty: true,
  },
  {
    pattern: new RegExp(
      `\\b(?:by|before|on)\\s+(?:${MONTH_NAMES}\\s+\\d{1,2}(?:st|nd|rd|th)?(?:,?\\s+20\\d{2})?|20\\d{2}-\\d{2}-\\d{2})`,
      'gi'
    ),
    category: 'timeline',
    title: (m) => `Target date: ${cleanText(m[0])}`,
    detail: 'Concrete calendar date extracted from the request.',
    briefValue: (m) => cleanText(m[0]),
    priority: 'P1',
    checkUncertainty: true,
  },
  {
    pattern: /\b(?:within|in)\s+(\d+)\s+(weeks?|months?|business\s+days?|days?)\b/gi,
    category: 'timeline',
    title: (m) => `Explicit duration: ${cleanText(m[0])}`,
    detail: 'Specifies a concrete numeric timeframe (confirm start date to anchor the calendar).',
    briefValue: (m) => cleanText(m[0]),
    priority: 'P1',
    checkUncertainty: true,
  },

  // ---- BUDGET & CONSTRAINTS ----
  {
    pattern:
      /\b(?:fixed\s+budget\s+of\s+|budget\s*(?:is|of|:)\s*|under\s+|up\s+to\s+|around\s+|between\s+)?(?:[$€£₹]\s*\d[\d,]*(?:\.\d{1,2})?(?:\s?[kK])?(?:\s*(?:–|-|to)\s*[$€£₹]?\s*\d[\d,]*(?:\.\d{1,2})?(?:\s?[kK])?)?|\d[\d,]*(?:\s?[kK])?\s*(?:USD|EUR|GBP|INR|CAD|AUD))\b/gi,
    category: 'budget_constraints',
    title: (m) => `Explicit budget: ${cleanText(m[0])}`,
    detail: 'Provides a concrete monetary budget figure or range.',
    briefValue: (m) => cleanText(m[0]),
    priority: 'P1',
    checkUncertainty: true,
  },
  {
    pattern:
      /\b(?:built\s+(?:in|with|on)|using|must\s+(?:use|deploy\s+to)|platform\s*:)\s+(Webflow|WordPress|Shopify|Framer|Wix|Squarespace|Next\.js|React|Vue|Svelte|Astro|Angular|Tailwind(?:\s+CSS)?|Vercel|Netlify|AWS|Supabase|Firebase)\b/gi,
    category: 'budget_constraints',
    title: (m) => `Platform / tech constraint: ${m[1]}`,
    detail: 'Specifies a required platform, framework, or hosting destination.',
    briefValue: (m) => cleanText(m[0]),
    priority: 'P2',
    checkUncertainty: true,
  },
  {
    pattern: /\b(WCAG(?:\s+2\.[012])?(?:\s+AA|\s+AAA)?|GDPR|HIPAA|SOC\s*2|ADA\s+compliant?)\b/gi,
    category: 'budget_constraints',
    title: (m) => `Compliance / standard: ${cleanText(m[0])}`,
    detail: 'Explicitly specifies an accessibility, privacy, or regulatory standard.',
    briefValue: (m) => cleanText(m[0]),
    priority: 'P2',
    checkUncertainty: true,
  },
  {
    pattern: /\b(?:must\s+deploy\s+to\s+our\s+[A-Za-z0-9.\s]+account|no\s+stock\s+photos?|must\s+use\s+existing\s+logo)\b/gi,
    category: 'budget_constraints',
    title: 'Delivery constraint stated',
    detail: (m) => cleanText(m[0]),
    briefValue: (m) => cleanText(m[0]),
    priority: 'P2',
  },

  // ---- ROLES & RESPONSIBILITIES ----
  {
    pattern:
      /\b([A-Z][a-z]+(?:\s+\([^)]{2,40}\))?)\s+(?:is|will\s+be)\s+(?:the\s+)?(?:single\s+|final\s+|main\s+|primary\s+)?(?:approver|decision[- ]maker|point\s+of\s+contact|reviewer|owner)[^.!?\n]{0,60}/g,
    category: 'responsibilities',
    title: 'Approver / decision-maker named',
    detail: (m) => cleanText(m[0]),
    briefValue: (m) => cleanText(m[0]),
    priority: 'P2',
  },
  {
    pattern:
      /\b(?:we|client|our\s+team)\s+own(?:s)?\s+(?:the\s+)?(?:domain|hosting|account|code|repository|repo)[^.!?\n]{0,50}/gi,
    category: 'responsibilities',
    title: 'Account / domain ownership confirmed',
    detail: (m) => cleanText(m[0]),
    briefValue: (m) => cleanText(m[0]),
    priority: 'P2',
  },
  {
    pattern:
      /\b(?:\d+[- ]?(?:hour|day)\s+feedback\s+turnaround|\d+\s+days?\s+of\s+post[- ]launch\s+(?:bug\s+fixes|support|maintenance))\b/gi,
    category: 'responsibilities',
    title: (m) => `Turnaround / support term: ${cleanText(m[0])}`,
    detail: 'Clarifies response cadence or post-launch support responsibility.',
    briefValue: (m) => cleanText(m[0]),
    priority: 'P2',
  },

  // ---- DEFINITION OF DONE ----
  {
    pattern: /\bdefinition\s+of\s+done\s*:\s*([^\n]{5,240})/gi,
    category: 'definition_of_done',
    title: 'Explicit definition of done',
    detail: (m) => cleanText(m[1]),
    briefValue: (m) => cleanText(m[1]),
    priority: 'P1',
  },
  {
    pattern:
      /\b(?:passes?\s+Lighthouse\s+\d+\+?)(?=\s|$|[.,;])|\b(?:tested\s+on\s+(?:iOS|Android|Chrome|Safari|Firefox|Edge|desktop|mobile)(?:\s*(?:,|and|&)\s*(?:iOS|Android|Chrome|Safari|Firefox|Edge|desktop|mobile))+)\b|\b(?:live\s+on\s+[a-z0-9.-]+\.[a-z]{2,})\b|\b(?:\d+\s+rounds?\s+of\s+revisions?)\b/gi,
    category: 'definition_of_done',
    title: (m) => `Acceptance criterion: ${cleanText(m[0])}`,
    detail: 'Measurable criterion defining when the deliverable is complete.',
    briefValue: (m) => cleanText(m[0]),
    priority: 'P2',
    checkUncertainty: true,
  },
];

/**
 * Extracts explicit requirements and explicitly stated unresolved items from
 * the original request text while keeping exact character offsets for citations.
 */
export function extractExplicitFindings(text: string): ExtractorCandidate[] {
  const candidates: ExtractorCandidate[] = [];
  const seenKeys = new Set<string>();

  for (const rule of EXPLICIT_RULES) {
    const regex = new RegExp(rule.pattern.source, rule.pattern.flags);
    let match: RegExpExecArray | null;

    while ((match = regex.exec(text)) !== null) {
      if (match[0].length === 0) {
        regex.lastIndex++;
        continue;
      }

      const rawStart = match.index;
      const rawEnd = rawStart + match[0].length;
      const citation = trimSpan(text, rawStart, rawEnd);
      if (citation.quote.length < 2) continue;

      let status: 'confirmed' | 'unclear' = rule.status ?? 'confirmed';
      let suggestedQuestion = rule.suggestedQuestion;
      let detail = typeof rule.detail === 'function' ? rule.detail(match) : rule.detail;
      const title = typeof rule.title === 'function' ? rule.title(match) : rule.title;
      const briefValue =
        typeof rule.briefValue === 'function' ? rule.briefValue(match) : rule.briefValue;

      if (rule.checkUncertainty && isNegatedOrUncertain(text, citation.start, citation.end)) {
        status = 'unclear';
        detail = `Mentioned with uncertain or unresolved phrasing — do not treat as confirmed scope.`;
        suggestedQuestion = `Could you confirm the exact decision regarding “${citation.quote}”?`;
      }

      const dedupeKey = `${rule.category}::${status}::${citation.quote.toLowerCase()}`;
      if (seenKeys.has(dedupeKey)) continue;
      seenKeys.add(dedupeKey);

      candidates.push({
        category: rule.category,
        status,
        title,
        detail,
        citation,
        briefValue: status === 'confirmed' ? briefValue : undefined,
        suggestedQuestion,
        priority: rule.priority,
      });
    }
  }

  // Drop exact duplicate or strictly subsumed confirmed spans in the same category
  // (e.g., "by June 1, 2026" inside "Launch by June 1, 2026")
  return candidates.filter((item, idx) => {
    if (item.status !== 'confirmed') return true;
    return !candidates.some((other, oIdx) => {
      if (oIdx === idx || other.status !== 'confirmed' || other.category !== item.category) {
        return false;
      }
      return (
        other.citation.start <= item.citation.start &&
        other.citation.end >= item.citation.end &&
        other.citation.quote.length > item.citation.quote.length
      );
    });
  });
}
