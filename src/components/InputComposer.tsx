import { ArrowRight, CheckCircle2, FileText, Lock, ShieldAlert, MessageSquareText } from 'lucide-react';
import type { SampleRequest } from '../types';
import { SAMPLE_REQUESTS } from '../engine/samples';

interface InputComposerProps {
  draftText: string;
  clientName: string;
  onDraftTextChange: (val: string) => void;
  onClientNameChange: (val: string) => void;
  onAnalyze: (text?: string, client?: string) => void;
  onCancelEdit?: () => void;
}

export function InputComposer({
  draftText,
  clientName,
  onDraftTextChange,
  onClientNameChange,
  onAnalyze,
  onCancelEdit,
}: InputComposerProps) {
  const trimmedLen = draftText.trim().length;
  const wordCount = draftText.trim() ? draftText.trim().split(/\s+/).length : 0;

  const handleSampleClick = (sample: SampleRequest) => {
    onDraftTextChange(sample.text);
    onAnalyze(sample.text, clientName);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      {/* Hero */}
      <div className="mb-8 text-center sm:mb-10">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-paper-300 bg-white px-3 py-1 text-xs font-medium text-ink-500 shadow-sm">
          <Lock className="h-3 w-3 text-confirmed-solid" aria-hidden="true" />
          <span>100% browser-side · Zero guessed assumptions</span>
        </div>
        <h1 className="font-serif text-4xl font-medium tracking-tight text-ink-900 sm:text-5xl">
          Turn a vague request into an honest brief.
        </h1>
        <p className="mx-auto mt-3.5 max-w-2xl text-base leading-relaxed text-ink-500 sm:text-lg">
          Paste a client chat, email, or Slack message. BriefReady separates{' '}
          <span className="font-semibold text-confirmed-text">confirmed requirements</span> from{' '}
          <span className="font-semibold text-unclear-text">unclear wording</span> and{' '}
          <span className="font-semibold text-missing-text">missing decisions</span> — quoting the
          exact original phrasing every step of the way.
        </p>
      </div>

      {/* Composer Card */}
      <div className="overflow-hidden rounded-2xl border border-paper-300 bg-white shadow-elevated">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-paper-200 bg-paper-50 px-5 py-3">
          <label htmlFor="request-input" className="text-xs font-semibold uppercase tracking-wider text-ink-500">
            Paste original project request
          </label>
          <div className="flex items-center gap-3">
            <label htmlFor="client-name" className="sr-only">
              Client name (optional)
            </label>
            <input
              id="client-name"
              type="text"
              value={clientName}
              onChange={(e) => onClientNameChange(e.target.value)}
              placeholder="Client name (optional)"
              className="w-44 rounded-md border border-paper-300 bg-white px-2.5 py-1 text-xs text-ink-900 placeholder:text-ink-400"
            />
          </div>
        </div>

        <div className="p-5">
          <textarea
            id="request-input"
            value={draftText}
            onChange={(e) => onDraftTextChange(e.target.value)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && trimmedLen >= 3) {
                e.preventDefault();
                onAnalyze();
              }
            }}
            rows={7}
            placeholder="e.g., Build a modern website quickly — or paste a full client email, WhatsApp message, or Slack thread..."
            className="w-full resize-y rounded-xl border border-paper-300 bg-paper-50/60 p-4 font-serif text-lg leading-relaxed text-ink-900 placeholder:font-sans placeholder:text-base placeholder:text-ink-400 focus:border-ink-900 focus:bg-white"
            aria-describedby="composer-hint"
          />

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div id="composer-hint" className="flex items-center gap-3 text-xs text-ink-400">
              <span className="font-mono tabular-nums">
                {wordCount} {wordCount === 1 ? 'word' : 'words'} · {trimmedLen} chars
              </span>
              <span className="hidden sm:inline">·</span>
              <span className="hidden sm:inline">
                Tip: press <kbd className="rounded border border-paper-300 bg-paper-100 px-1.5 py-0.5 font-mono text-[10px] text-ink-700">Ctrl</kbd> + <kbd className="rounded border border-paper-300 bg-paper-100 px-1.5 py-0.5 font-mono text-[10px] text-ink-700">Enter</kbd>
              </span>
            </div>

            <div className="flex items-center gap-2">
              {onCancelEdit && (
                <button
                  type="button"
                  onClick={onCancelEdit}
                  className="rounded-lg border border-paper-300 bg-white px-4 py-2.5 text-sm font-medium text-ink-700 transition hover:bg-paper-100"
                >
                  Cancel
                </button>
              )}
              <button
                type="button"
                disabled={trimmedLen < 3}
                onClick={() => onAnalyze()}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-ink-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-ink-700 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
              >
                <span>Review Request</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Sample cards */}
      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-400">
            Or try a sample request in one click
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {SAMPLE_REQUESTS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => handleSampleClick(sample)}
              className="group flex flex-col items-start rounded-xl border border-paper-300 bg-white p-4 text-left shadow-card transition hover:border-ink-900/40 hover:shadow-elevated"
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="text-sm font-semibold text-ink-900 group-hover:underline">
                  {sample.label}
                </span>
                <span className="rounded-md bg-paper-200 px-2 py-0.5 font-mono text-[10px] font-medium text-ink-500">
                  {sample.channel}
                </span>
              </div>
              <p className="mt-1 line-clamp-2 font-serif text-sm italic leading-relaxed text-ink-500">
                “{sample.text.replace(/\s+/g, ' ').slice(0, 120)}
                {sample.text.length > 120 ? '…' : ''}”
              </p>
              <span className="mt-2 text-[11px] font-medium text-ink-400">{sample.tagline}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Three value pillars */}
      <div className="mt-10 grid grid-cols-1 gap-4 border-t border-paper-300 pt-8 sm:grid-cols-3">
        <div className="flex gap-3">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-confirmed-solid" aria-hidden="true" />
          <div>
            <h3 className="text-sm font-semibold text-ink-900">Verbatim citations</h3>
            <p className="mt-0.5 text-xs leading-relaxed text-ink-500">
              Every confirmed and unclear item quotes the exact phrase from the client’s message.
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-unclear-solid" aria-hidden="true" />
          <div>
            <h3 className="text-sm font-semibold text-ink-900">No silent invention</h3>
            <p className="mt-0.5 text-xs leading-relaxed text-ink-500">
              Unresolved brief fields stay explicitly marked <span className="font-mono text-[11px]">To be confirmed</span>.
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          <MessageSquareText className="mt-0.5 h-4 w-4 shrink-0 text-ink-700" aria-hidden="true" />
          <div>
            <h3 className="text-sm font-semibold text-ink-900">Ready to send</h3>
            <p className="mt-0.5 text-xs leading-relaxed text-ink-500">
              Edit every finding, checklist item, and prioritised question, then copy in one click.
            </p>
          </div>
        </div>
      </div>

      {/* Tiny privacy footer */}
      <div className="mt-6 flex items-center justify-center gap-1.5 text-xs text-ink-400">
        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Nothing leaves your browser. Drafts are saved locally in this tab only.</span>
      </div>
    </div>
  );
}
