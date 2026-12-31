import { describe, expect, it } from 'vitest';
import {
  analyzeRequest,
  buildDraftBrief,
  buildHighlightSpans,
  recomputeDerived,
} from '../analyzer';
import { formatBriefMarkdown, formatClientQuestionsMessage } from '../formatters';
import { SAMPLE_REQUESTS } from '../samples';
import { TBC_VALUE } from '../../types';

describe('BriefReady deterministic analysis engine', () => {
  it('handles the canonical vague prompt "Build a modern website quickly" without inventing details', () => {
    const input = 'Build a modern website quickly';
    const res = analyzeRequest(input);

    // Must preserve verbatim original text
    expect(res.originalText).toBe(input);

    // Must confirm primary deliverable "website" with exact citation span
    const website = res.findings.find(
      (f) => f.status === 'confirmed' && f.citation?.quote.toLowerCase() === 'website'
    );
    expect(website).toBeDefined();
    expect(input.slice(website!.citation!.start, website!.citation!.end)).toBe(
      website!.citation!.quote
    );

    // Must flag "modern" and "quickly" as unclear vague terms
    const vagueWords = res.findings
      .filter((f) => f.isVagueTerm && f.status === 'unclear')
      .map((f) => f.citation?.quote.toLowerCase());
    expect(vagueWords).toContain('modern');
    expect(vagueWords).toContain('quickly');

    // Must identify critical missing decisions
    const missingCategories = res.findings
      .filter((f) => f.status === 'missing')
      .map((f) => f.category);
    expect(missingCategories).toContain('features');
    expect(missingCategories).toContain('content_assets');
    expect(missingCategories).toContain('timeline');
    expect(missingCategories).toContain('definition_of_done');

    // Draft brief MUST mark unresolved fields as "To be confirmed"
    const byKey = Object.fromEntries(res.briefSections.map((s) => [s.key, s]));
    expect(byKey.timeline.value).toBe(TBC_VALUE);
    expect(byKey.contentOwner.value).toBe(TBC_VALUE);
    expect(byKey.definitionOfDone.value).toBe(TBC_VALUE);
    expect(byKey.features.value).toBe(TBC_VALUE);

    // Readiness score must clearly warn not to start
    expect(res.readiness.score).toBeLessThan(35);
    expect(res.readiness.level).toBe('blocked');

    // Must produce prioritised client questions
    expect(res.questions.length).toBeGreaterThanOrEqual(4);
    expect(res.questions[0].priority).toBe('P1');
  });

  it('detects explicitly unresolved phrasing instead of marking it confirmed', () => {
    const email = SAMPLE_REQUESTS.find((s) => s.id === 'saas-email')!;
    const res = analyzeRequest(email.text);

    // Should confirm 5-page website, Webflow, $3,500 budget, June 15, 2026
    const confirmedQuotes = res.findings
      .filter((f) => f.status === 'confirmed')
      .map((f) => f.citation?.quote.toLowerCase() ?? '');

    expect(confirmedQuotes.some((q) => q.includes('5-page website'))).toBe(true);
    expect(confirmedQuotes.some((q) => q.includes('webflow'))).toBe(true);
    expect(confirmedQuotes.some((q) => q.includes('$3,500'))).toBe(true);
    expect(confirmedQuotes.some((q) => q.includes('june 15, 2026'))).toBe(true);

    // Must NOT mark content ownership as confirmed since email says "still need to figure out..."
    const confirmedContent = res.findings.filter(
      (f) => f.status === 'confirmed' && f.category === 'content_assets'
    );
    expect(confirmedContent).toHaveLength(0);

    // Should flag the unresolved content ownership sentence as unclear
    const unclearContent = res.findings.find(
      (f) => f.status === 'unclear' && f.category === 'content_assets'
    );
    expect(unclearContent).toBeDefined();
    expect(unclearContent!.citation?.quote.toLowerCase()).toContain('figure out who');
  });

  it('scores a well-scoped brief significantly higher than a vague chat DM', () => {
    const vague = analyzeRequest(SAMPLE_REQUESTS.find((s) => s.id === 'slack-redesign')!.text);
    const wellScoped = analyzeRequest(SAMPLE_REQUESTS.find((s) => s.id === 'well-scoped')!.text);

    expect(wellScoped.readiness.score).toBeGreaterThanOrEqual(80);
    expect(wellScoped.readiness.score).toBeGreaterThan(vague.readiness.score + 50);
    expect(wellScoped.readiness.missingCount).toBe(0);
  });

  it('guarantees every citation span matches the exact verbatim source substring', () => {
    for (const sample of SAMPLE_REQUESTS) {
      const res = analyzeRequest(sample.text);
      for (const f of res.findings) {
        if (f.citation) {
          expect(res.originalText.slice(f.citation.start, f.citation.end)).toBe(f.citation.quote);
        }
      }
      // Highlights must never overlap and must stay in ascending order
      const hl = buildHighlightSpans(res.findings);
      for (let i = 1; i < hl.length; i++) {
        expect(hl[i].start).toBeGreaterThanOrEqual(hl[i - 1].end);
      }
    }
  });

  it('supports human-in-the-loop reclassification and updates readiness + draft brief', () => {
    const res = analyzeRequest('Build a modern website quickly');
    const missingTimeline = res.findings.find(
      (f) => f.status === 'missing' && f.category === 'timeline'
    )!;
    expect(missingTimeline).toBeDefined();

    const updatedFindings = res.findings.map((f) =>
      f.id === missingTimeline.id
        ? { ...f, status: 'confirmed' as const, briefValue: 'Launch on July 10, 2026' }
        : f
    );

    const recomputed = recomputeDerived(res, updatedFindings, { rebuildBrief: true });
    expect(recomputed.readiness.score).toBeGreaterThan(res.readiness.score);
    const timelineSection = recomputed.briefSections.find((s) => s.key === 'timeline')!;
    expect(timelineSection.value).toBe('Launch on July 10, 2026');
    expect(timelineSection.confirmed).toBe(true);
  });

  it('formats Markdown export and client messages accurately across tones', () => {
    const res = analyzeRequest('Build a modern website quickly');
    const md = formatBriefMarkdown(
      res.briefSections,
      res.checklist,
      res.questions,
      res.originalText,
      res.readiness.score,
      res.readiness.label
    );
    expect(md).toContain('# Project Brief Draft (BriefReady)');
    expect(md).toContain('To be confirmed');
    expect(md).toContain('> Build a modern website quickly');

    const slack = formatClientQuestionsMessage(res.questions, 'slack', 'Alex');
    expect(slack).toContain('Hey Alex!');
    const formal = formatClientQuestionsMessage(res.questions, 'formal', 'Alex');
    expect(formal).toContain('Hello Alex,');
    expect(formal).toContain('[P1]');
  });

  it('keeps brief sections grounded when findings contain only vague terms', () => {
    const brief = buildDraftBrief(analyzeRequest('make it modern and clean ASAP').findings);
    for (const section of brief) {
      expect(section.value).toBe(TBC_VALUE);
      expect(section.confirmed).toBe(false);
    }
  });

  it('avoids false auth matches on hosting accounts and preserves punctuation in Next.js & Lighthouse 90+', () => {
    const wellScoped = analyzeRequest(SAMPLE_REQUESTS.find((s) => s.id === 'well-scoped')!.text);
    const featureValues = wellScoped.findings
      .filter((f) => f.category === 'features' && f.status === 'confirmed')
      .map((f) => (f.briefValue || '').toLowerCase());
    expect(featureValues).not.toContain('account');

    const delivTitles = wellScoped.findings
      .filter((f) => f.category === 'deliverables' && f.status === 'confirmed')
      .map((f) => f.briefValue || '');
    expect(delivTitles.some((v) => v.includes('Next.js'))).toBe(true);

    const dodValues = wellScoped.findings
      .filter((f) => f.category === 'definition_of_done' && f.status === 'confirmed')
      .map((f) => f.briefValue || '');
    expect(dodValues.some((v) => v.includes('passes Lighthouse 90+'))).toBe(true);

    const quick = analyzeRequest('Build a modern website quickly');
    const timelineQuestions = quick.questions.filter((q) => q.category === 'timeline');
    expect(timelineQuestions).toHaveLength(1);
  });
});
