import { useEffect } from 'react';
import { Lock, Scale, Sparkles, X } from 'lucide-react';

interface InfoModalProps {
  open: boolean;
  onClose: () => void;
}

export function InfoModal({ open, onClose }: InfoModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/40 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-modal-title"
      onClick={onClose}
    >
      <div
        className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-paper-300 bg-white p-6 shadow-elevated"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-paper-200 pb-4">
          <div>
            <h2 id="info-modal-title" className="font-serif text-2xl font-medium text-ink-900">
              How BriefReady works
            </h2>
            <p className="mt-1 text-xs text-ink-500">
              Transparent rules, strict grounding, and full human control.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-400 transition hover:bg-paper-100 hover:text-ink-900"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-5 text-sm leading-relaxed text-ink-700">
          <div className="flex gap-3">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-unclear-solid" aria-hidden="true" />
            <div>
              <h3 className="font-semibold text-ink-900">Deterministic, anti-hallucination review</h3>
              <p className="mt-1 text-xs text-ink-500">
                BriefReady uses a structured, rule-based analyzer (zero external LLM calls). It checks 8 core brief pillars — Deliverables, Features, Audience &amp; Goal, Content Ownership, Timeline, Budget &amp; Constraints, Roles, and Definition of Done — plus a curated dictionary of vague phrasing like “modern”, “simple”, “ASAP”, and open-ended lists (“etc.”).
              </p>
              <p className="mt-1.5 text-xs text-ink-500">
                Every <strong>Confirmed</strong> or <strong>Unclear</strong> finding carries an exact verbatim character span quoted straight from your pasted request. Anything not stated is marked <strong>Missing</strong> or <strong>To be confirmed</strong> — never invented.
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-confirmed-solid" aria-hidden="true" />
            <div>
              <h3 className="font-semibold text-ink-900">Privacy &amp; security by design</h3>
              <p className="mt-1 text-xs text-ink-500">
                All analysis runs 100% locally inside your browser. No text is transmitted to any backend, third-party API, or analytics service. Drafts are stored only in your browser’s <code>localStorage</code> so you can refresh safely, and cleared when you click “New”.
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <Scale className="mt-0.5 h-4 w-4 shrink-0 text-ink-700" aria-hidden="true" />
            <div>
              <h3 className="font-semibold text-ink-900">Known limitations &amp; human oversight</h3>
              <p className="mt-1 text-xs text-ink-500">
                Because the analyzer uses deterministic patterns rather than generative inference, highly idiomatic phrasing or non-English requests may miss nuanced confirmations or misclassify edge cases. That is why every finding, status badge, brief section, checklist item, and question is directly editable. Treat BriefReady as a fast first-pass scope audit, not legal advice.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-paper-200 bg-paper-50 p-3.5 text-xs text-ink-500">
            <strong className="font-semibold text-ink-700">Open disclosure:</strong> Built with React, TypeScript, Vite, Tailwind CSS, Lucide icons, and Vitest. No external runtime APIs or databases are required. Designed for zero-setup review in any modern browser.
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-ink-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-ink-700"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
