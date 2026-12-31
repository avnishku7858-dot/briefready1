import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Check, Copy, Plus, Trash2 } from 'lucide-react';
import type { ClientQuestion, MessageTone } from '../types';
import { CATEGORY_META } from '../types';
import { formatClientQuestionsMessage } from '../engine/formatters';

interface QuestionsTabProps {
  questions: ClientQuestion[];
  clientName: string;
  onToggleInclude: (id: string) => void;
  onUpdateText: (id: string, text: string) => void;
  onMove: (index: number, direction: 'up' | 'down') => void;
  onDelete: (id: string) => void;
  onAdd: (text: string, priority: 'P1' | 'P2' | 'P3') => void;
  onCopyMessage: (message: string) => void;
}

const PRIORITY_STYLE = {
  P1: 'border-missing-border bg-missing-bg text-missing-text',
  P2: 'border-unclear-border bg-unclear-bg text-unclear-text',
  P3: 'border-paper-300 bg-paper-200 text-ink-500',
};

export function QuestionsTab({
  questions,
  clientName,
  onToggleInclude,
  onUpdateText,
  onMove,
  onDelete,
  onAdd,
  onCopyMessage,
}: QuestionsTabProps) {
  const [tone, setTone] = useState<MessageTone>('email');
  const [newQ, setNewQ] = useState('');
  const [newPriority, setNewPriority] = useState<'P1' | 'P2' | 'P3'>('P1');
  const [copied, setCopied] = useState(false);

  const includedCount = questions.filter((q) => q.included).length;
  const previewMessage = useMemo(
    () => formatClientQuestionsMessage(questions, tone, clientName),
    [questions, tone, clientName]
  );

  const handleCopy = () => {
    onCopyMessage(previewMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQ.trim()) return;
    onAdd(newQ.trim(), newPriority);
    setNewQ('');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-ink-500">
          Short, prioritised questions tied to unclear and missing decisions. Uncheck any you do not want to send.
        </p>
        <span className="font-mono text-xs font-medium text-ink-500">
          {includedCount} selected to send
        </span>
      </div>

      {/* Questions list */}
      <div className="space-y-2">
        {questions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-paper-300 bg-paper-50 px-5 py-8 text-center text-sm text-ink-500">
            No open questions! Add a custom question below if needed.
          </div>
        ) : (
          questions.map((q, idx) => (
            <div
              key={q.id}
              className={`rounded-xl border p-3.5 transition ${
                q.included
                  ? 'border-paper-300 bg-white shadow-sm'
                  : 'border-paper-200 bg-paper-50 opacity-65'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <input
                  type="checkbox"
                  id={`q-inc-${q.id}`}
                  checked={q.included}
                  onChange={() => onToggleInclude(q.id)}
                  className="mt-1 h-4 w-4 shrink-0 rounded accent-ink-900"
                  aria-label={`Include question: ${q.text}`}
                />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${PRIORITY_STYLE[q.priority]}`}
                    >
                      {q.priority}
                    </span>
                    <span className="rounded bg-paper-200 px-1.5 py-0.5 text-[10px] font-medium text-ink-500">
                      {CATEGORY_META[q.category].shortLabel}
                    </span>
                    <span className="text-[11px] text-ink-400">{q.reason}</span>
                  </div>
                  <textarea
                    value={q.text}
                    onChange={(e) => onUpdateText(q.id, e.target.value)}
                    rows={2}
                    aria-label={`Edit question ${idx + 1}`}
                    className="w-full resize-none rounded-lg border border-transparent bg-paper-50/80 px-2.5 py-1.5 text-sm leading-snug text-ink-900 transition focus:border-paper-300 focus:bg-white"
                  />
                </div>

                <div className="flex shrink-0 flex-col gap-0.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => onMove(idx, 'up')}
                    className="rounded p-1 text-ink-400 hover:bg-paper-100 hover:text-ink-900 disabled:opacity-25"
                    aria-label="Move question up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === questions.length - 1}
                    onClick={() => onMove(idx, 'down')}
                    className="rounded p-1 text-ink-400 hover:bg-paper-100 hover:text-ink-900 disabled:opacity-25"
                    aria-label="Move question down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(q.id)}
                    className="rounded p-1 text-ink-400 hover:bg-missing-bg hover:text-missing-text"
                    aria-label="Delete question"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add custom question */}
      <form onSubmit={handleAdd} className="flex flex-col gap-2 sm:flex-row">
        <select
          value={newPriority}
          onChange={(e) => setNewPriority(e.target.value as 'P1' | 'P2' | 'P3')}
          aria-label="New question priority"
          className="rounded-lg border border-paper-300 bg-white px-2.5 py-2 text-xs font-semibold text-ink-700"
        >
          <option value="P1">P1</option>
          <option value="P2">P2</option>
          <option value="P3">P3</option>
        </select>
        <input
          type="text"
          value={newQ}
          onChange={(e) => setNewQ(e.target.value)}
          placeholder="Add your own question for the client..."
          className="flex-1 rounded-lg border border-paper-300 bg-white px-3 py-2 text-sm text-ink-900 placeholder:text-ink-400"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1 rounded-lg border border-paper-300 bg-white px-3 py-2 text-xs font-semibold text-ink-900 transition hover:bg-paper-100"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Add
        </button>
      </form>

      {/* Copy-ready message preview */}
      <div className="overflow-hidden rounded-xl border border-paper-300 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-paper-200 bg-paper-50 px-4 py-2.5">
          <div className="flex items-center gap-1.5" role="group" aria-label="Message tone">
            <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-ink-400">
              Tone
            </span>
            {(
              [
                { id: 'email', label: 'Email' },
                { id: 'slack', label: 'Slack' },
                { id: 'formal', label: 'Formal' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTone(opt.id)}
                className={`rounded-md px-2 py-1 text-xs font-medium transition ${
                  tone === opt.id
                    ? 'bg-ink-900 text-white'
                    : 'bg-white text-ink-600 hover:bg-paper-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg bg-ink-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-ink-700"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                Copied message
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy Message to Client
              </>
            )}
          </button>
        </div>

        <pre className="max-h-72 overflow-y-auto whitespace-pre-wrap break-words px-4 py-4 font-sans text-sm leading-relaxed text-ink-700">
          {previewMessage}
        </pre>
      </div>
    </div>
  );
}
