import { useMemo, useState } from 'react';
import { Check, Copy, Eye, Highlighter, PencilLine } from 'lucide-react';
import type { HighlightSpan } from '../types';

interface OriginalRequestPaneProps {
  originalText: string;
  highlights: HighlightSpan[];
  activeFindingId: string | null;
  onSelectHighlight: (findingId: string) => void;
  onEditInput: () => void;
}

export function OriginalRequestPane({
  originalText,
  highlights,
  activeFindingId,
  onSelectHighlight,
  onEditInput,
}: OriginalRequestPaneProps) {
  const [showHighlights, setShowHighlights] = useState(true);
  const [copiedQuote, setCopiedQuote] = useState(false);

  const segments = useMemo(() => {
    if (!showHighlights || highlights.length === 0) {
      return [{ type: 'text' as const, text: originalText, key: 'raw' }];
    }

    const parts: Array<
      | { type: 'text'; text: string; key: string }
      | { type: 'mark'; span: HighlightSpan; key: string }
    > = [];

    let cursor = 0;
    for (const span of highlights) {
      if (span.start < cursor) continue;
      if (span.start > cursor) {
        parts.push({
          type: 'text',
          text: originalText.slice(cursor, span.start),
          key: `t-${cursor}`,
        });
      }
      parts.push({
        type: 'mark',
        span,
        key: span.id,
      });
      cursor = span.end;
    }
    if (cursor < originalText.length) {
      parts.push({
        type: 'text',
        text: originalText.slice(cursor),
        key: `t-${cursor}`,
      });
    }
    return parts;
  }, [originalText, highlights, showHighlights]);

  const wordCount = originalText.trim() ? originalText.trim().split(/\s+/).length : 0;

  const handleCopyOriginal = async () => {
    try {
      await navigator.clipboard.writeText(originalText);
      setCopiedQuote(true);
      setTimeout(() => setCopiedQuote(false), 1800);
    } catch {
      // Clipboard fallback ignored safely
    }
  };

  return (
    <aside
      aria-label="Original project request"
      className="flex flex-col overflow-hidden rounded-2xl border border-paper-300 bg-white shadow-card lg:sticky lg:top-20 lg:max-h-[calc(100vh-6.5rem)]"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-paper-200 bg-paper-50 px-4 py-3">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-700">
            Original Request
          </h2>
          <p className="font-mono text-[11px] text-ink-400">
            {wordCount} words · quoted verbatim
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowHighlights((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition ${
              showHighlights
                ? 'border-ink-900 bg-ink-900 text-white'
                : 'border-paper-300 bg-white text-ink-700 hover:bg-paper-100'
            }`}
            aria-pressed={showHighlights}
            title="Toggle inline phrase highlights"
          >
            {showHighlights ? (
              <Highlighter className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Eye className="h-3 w-3" aria-hidden="true" />
            )}
            <span>{showHighlights ? 'Annotated' : 'Raw'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyOriginal}
            className="inline-flex items-center gap-1 rounded-md border border-paper-300 bg-white px-2 py-1 text-[11px] font-medium text-ink-700 transition hover:bg-paper-100"
            title="Copy exact original text"
          >
            {copiedQuote ? (
              <Check className="h-3 w-3 text-confirmed-solid" aria-hidden="true" />
            ) : (
              <Copy className="h-3 w-3" aria-hidden="true" />
            )}
            <span>{copiedQuote ? 'Copied' : 'Quote'}</span>
          </button>

          <button
            type="button"
            onClick={onEditInput}
            className="inline-flex items-center gap-1 rounded-md border border-paper-300 bg-white px-2 py-1 text-[11px] font-medium text-ink-700 transition hover:bg-paper-100"
          >
            <PencilLine className="h-3 w-3" aria-hidden="true" />
            <span>Edit</span>
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="editorial-quote overflow-y-auto px-5 py-5">
        <blockquote className="border-l-2 border-paper-300 pl-4 font-serif text-[17px] leading-[1.75] text-ink-900 whitespace-pre-wrap break-words">
          {segments.map((seg) => {
            if (seg.type === 'text') {
              return <span key={seg.key}>{seg.text}</span>;
            }
            const isActive = activeFindingId === seg.span.findingId;
            return (
              <mark
                key={seg.key}
                role="button"
                tabIndex={0}
                title={`${seg.span.status === 'confirmed' ? 'Confirmed' : 'Unclear'}: ${seg.span.label} — click to jump to finding`}
                onClick={() => onSelectHighlight(seg.span.findingId)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectHighlight(seg.span.findingId);
                  }
                }}
                className={`hl-mark ${
                  seg.span.status === 'confirmed' ? 'hl-confirmed' : 'hl-unclear'
                } ${isActive ? 'hl-active' : ''}`}
              >
                {seg.span.text}
              </mark>
            );
          })}
        </blockquote>
      </div>

      {/* Legend */}
      {showHighlights && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-paper-200 bg-paper-50 px-4 py-2.5 text-[11px] text-ink-500">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm border border-confirmed-border bg-[#e2f3eb]" />
              Confirmed phrase
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm border border-unclear-border bg-[#fef0d3]" />
              Unclear / vague wording
            </span>
          </div>
          <span className="text-ink-400">Click any highlight to inspect</span>
        </div>
      )}
    </aside>
  );
}
