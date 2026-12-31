import { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Quote,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import type { BriefSection, BriefSectionKey } from '../types';
import { TBC_VALUE } from '../types';

interface DraftBriefTabProps {
  sections: BriefSection[];
  onUpdateSection: (key: BriefSectionKey, value: string, confirmed: boolean) => void;
  onResetFromFindings: () => void;
  onCopyMarkdown: () => void;
  onCopyPlainText: () => void;
  onDownloadMarkdown: () => void;
}

export function DraftBriefTab({
  sections,
  onUpdateSection,
  onResetFromFindings,
  onCopyMarkdown,
  onCopyPlainText,
  onDownloadMarkdown,
}: DraftBriefTabProps) {
  const [copiedMode, setCopiedMode] = useState<'md' | 'txt' | null>(null);

  const confirmedCount = sections.filter(
    (s) => s.value.trim() !== '' && s.value.trim().toLowerCase() !== TBC_VALUE.toLowerCase()
  ).length;

  const handleCopyMd = () => {
    onCopyMarkdown();
    setCopiedMode('md');
    setTimeout(() => setCopiedMode(null), 1800);
  };

  const handleCopyTxt = () => {
    onCopyPlainText();
    setCopiedMode('txt');
    setTimeout(() => setCopiedMode(null), 1800);
  };

  return (
    <div className="space-y-4">
      {/* Grounding banner */}
      <div className="flex flex-col gap-3 rounded-xl border border-paper-300 bg-paper-50 p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-confirmed-solid" aria-hidden="true" />
          <div>
            <p className="text-xs font-semibold text-ink-900">
              {confirmedCount}/{sections.length} brief sections populated from confirmed details
            </p>
            <p className="text-[11px] text-ink-500">
              No guesses are inserted. Edit any field directly once the client answers.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onResetFromFindings}
            className="inline-flex items-center gap-1 rounded-lg border border-paper-300 bg-white px-2.5 py-1.5 text-xs font-medium text-ink-700 transition hover:bg-paper-100"
            title="Regenerate draft brief from current findings"
          >
            <RefreshCw className="h-3 w-3" aria-hidden="true" />
            Sync
          </button>
          <button
            type="button"
            onClick={handleCopyTxt}
            className="inline-flex items-center gap-1 rounded-lg border border-paper-300 bg-white px-2.5 py-1.5 text-xs font-medium text-ink-700 transition hover:bg-paper-100"
          >
            {copiedMode === 'txt' ? (
              <Check className="h-3 w-3 text-confirmed-solid" aria-hidden="true" />
            ) : (
              <Copy className="h-3 w-3" aria-hidden="true" />
            )}
            Text
          </button>
          <button
            type="button"
            onClick={handleCopyMd}
            className="inline-flex items-center gap-1 rounded-lg bg-ink-900 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-ink-700"
          >
            {copiedMode === 'md' ? (
              <Check className="h-3 w-3 text-emerald-300" aria-hidden="true" />
            ) : (
              <Copy className="h-3 w-3" aria-hidden="true" />
            )}
            Copy Markdown
          </button>
          <button
            type="button"
            onClick={onDownloadMarkdown}
            className="inline-flex items-center gap-1 rounded-lg border border-paper-300 bg-white px-2.5 py-1.5 text-xs font-medium text-ink-700 transition hover:bg-paper-100"
            title="Download brief as .md file"
            aria-label="Download brief as Markdown file"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Editable sections */}
      <div className="space-y-3">
        {sections.map((section) => {
          const isTbc =
            !section.value.trim() || section.value.trim().toLowerCase() === TBC_VALUE.toLowerCase();
          return (
            <div
              key={section.key}
              className="rounded-xl border border-paper-300 bg-white p-4 transition focus-within:border-ink-900/50"
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <label
                    htmlFor={`brief-${section.key}`}
                    className="text-xs font-semibold uppercase tracking-wider text-ink-700"
                  >
                    {section.label}
                  </label>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                      isTbc
                        ? 'border-missing-border bg-missing-bg text-missing-text'
                        : 'border-confirmed-border bg-confirmed-bg text-confirmed-text'
                    }`}
                  >
                    {isTbc ? 'To be confirmed' : 'Confirmed'}
                  </span>
                </div>

                {!isTbc && (
                  <button
                    type="button"
                    onClick={() => onUpdateSection(section.key, TBC_VALUE, false)}
                    className="text-[11px] font-medium text-ink-400 transition hover:text-missing-text"
                  >
                    Reset to TBC
                  </button>
                )}
              </div>

              <textarea
                id={`brief-${section.key}`}
                value={section.value}
                onChange={(e) => {
                  const val = e.target.value;
                  const confirmed =
                    val.trim().length > 0 && val.trim().toLowerCase() !== TBC_VALUE.toLowerCase();
                  onUpdateSection(section.key, val, confirmed);
                }}
                rows={Math.min(6, Math.max(2, section.value.split('\n').length))}
                className={`w-full resize-y rounded-lg border px-3 py-2 text-sm leading-relaxed transition ${
                  isTbc
                    ? 'border-dashed border-missing-border bg-missing-bg/25 italic text-missing-text'
                    : 'border-paper-200 bg-paper-50/60 text-ink-900 focus:bg-white'
                }`}
              />

              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-ink-400">{section.helperText}</span>
                {section.citations.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {section.citations.slice(0, 2).map((q) => (
                      <span
                        key={q}
                        className="inline-flex max-w-[220px] items-center gap-1 rounded bg-confirmed-bg/70 px-1.5 py-0.5 font-serif text-[11px] italic text-confirmed-text"
                        title={q}
                      >
                        <Quote className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{q}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
