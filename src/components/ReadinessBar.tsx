import { AlertTriangle, CheckCircle2, CircleHelp, Sparkles } from 'lucide-react';
import type { FindingStatus, ReadinessSummary } from '../types';

interface ReadinessBarProps {
  readiness: ReadinessSummary;
  onFilterJump: (status: FindingStatus | 'all') => void;
}

const LEVEL_STYLES = {
  blocked: {
    bar: 'bg-missing-solid',
    badge: 'border-missing-border bg-missing-bg text-missing-text',
    scoreText: 'text-missing-text',
  },
  needs_clarification: {
    bar: 'bg-unclear-solid',
    badge: 'border-unclear-border bg-unclear-bg text-unclear-text',
    scoreText: 'text-unclear-text',
  },
  mostly_ready: {
    bar: 'bg-confirmed-solid',
    badge: 'border-confirmed-border bg-confirmed-bg text-confirmed-text',
    scoreText: 'text-confirmed-text',
  },
  ready: {
    bar: 'bg-confirmed-solid',
    badge: 'border-confirmed-border bg-confirmed-bg text-confirmed-text',
    scoreText: 'text-confirmed-text',
  },
} as const;

export function ReadinessBar({ readiness, onFilterJump }: ReadinessBarProps) {
  const styles = LEVEL_STYLES[readiness.level];

  return (
    <section
      aria-label="Brief readiness summary"
      className="rounded-2xl border border-paper-300 bg-white p-4 shadow-card sm:p-5"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Left: score + recommendation */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
          <div className="flex items-baseline gap-1.5">
            <span className={`font-serif text-4xl font-semibold tabular-nums leading-none ${styles.scoreText}`}>
              {readiness.score}
            </span>
            <span className="font-mono text-xs font-medium text-ink-400">/100</span>
          </div>

          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${styles.badge}`}
              >
                {readiness.label}
              </span>
              <span className="font-mono text-xs text-ink-400">
                {readiness.pillarsCovered}/{readiness.pillarsTotal} core areas confirmed
              </span>
            </div>
            <p className="max-w-2xl text-sm leading-relaxed text-ink-500">
              {readiness.recommendation}
            </p>
            <div
              className="h-1.5 w-full max-w-md overflow-hidden rounded-full bg-paper-200"
              role="progressbar"
              aria-valuenow={readiness.score}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Brief readiness score: ${readiness.score} out of 100`}
            >
              <div
                className={`h-full rounded-full transition-all duration-300 ${styles.bar}`}
                style={{ width: `${Math.max(4, readiness.score)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Right: clickable count pills */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onFilterJump('confirmed')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-confirmed-border bg-confirmed-bg px-3 py-1.5 text-xs font-semibold text-confirmed-text transition hover:brightness-95"
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="tabular-nums">{readiness.confirmedCount}</span>
            <span>Confirmed</span>
          </button>

          <button
            type="button"
            onClick={() => onFilterJump('unclear')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-unclear-border bg-unclear-bg px-3 py-1.5 text-xs font-semibold text-unclear-text transition hover:brightness-95"
          >
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="tabular-nums">{readiness.unclearCount}</span>
            <span>Unclear</span>
          </button>

          <button
            type="button"
            onClick={() => onFilterJump('missing')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-missing-border bg-missing-bg px-3 py-1.5 text-xs font-semibold text-missing-text transition hover:brightness-95"
          >
            <CircleHelp className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="tabular-nums">{readiness.missingCount}</span>
            <span>Missing</span>
          </button>

          {readiness.vagueTermCount > 0 && (
            <span
              className="inline-flex items-center gap-1 rounded-lg border border-paper-300 bg-paper-100 px-2.5 py-1.5 text-xs font-medium text-ink-500"
              title="Subjective or unquantified phrases flagged inside the request"
            >
              <Sparkles className="h-3 w-3 text-unclear-solid" aria-hidden="true" />
              <span className="tabular-nums">{readiness.vagueTermCount}</span>
              <span>vague {readiness.vagueTermCount === 1 ? 'term' : 'terms'}</span>
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
