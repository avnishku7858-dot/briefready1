import { useState } from 'react';
import { Check, CheckSquare, Copy, Plus, Trash2 } from 'lucide-react';
import type { ChecklistItem } from '../types';

interface ChecklistTabProps {
  items: ChecklistItem[];
  onToggle: (id: string) => void;
  onUpdateText: (id: string, text: string) => void;
  onDelete: (id: string) => void;
  onAdd: (text: string, group: 'deliverable' | 'prestart') => void;
  onCopyChecklist: () => void;
}

export function ChecklistTab({
  items,
  onToggle,
  onUpdateText,
  onDelete,
  onAdd,
  onCopyChecklist,
}: ChecklistTabProps) {
  const [newText, setNewText] = useState('');
  const [newGroup, setNewGroup] = useState<'deliverable' | 'prestart'>('deliverable');
  const [copied, setCopied] = useState(false);

  const deliverables = items.filter((i) => i.group === 'deliverable');
  const prestart = items.filter((i) => i.group === 'prestart');
  const doneCount = items.filter((i) => i.checked).length;
  const pct = items.length ? Math.round((doneCount / items.length) * 100) : 0;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newText.trim()) return;
    onAdd(newText.trim(), newGroup);
    setNewText('');
  };

  const handleCopy = () => {
    onCopyChecklist();
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const renderGroup = (
    title: string,
    subtitle: string,
    groupItems: ChecklistItem[],
    emptyText: string,
    accentClass: string
  ) => (
    <div className="rounded-xl border border-paper-300 bg-white overflow-hidden">
      <div className={`border-b border-paper-200 px-4 py-3 ${accentClass}`}>
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-900">{title}</h3>
            <p className="mt-0.5 text-[11px] text-ink-500">{subtitle}</p>
          </div>
          <span className="font-mono text-xs font-semibold text-ink-500">
            {groupItems.filter((i) => i.checked).length}/{groupItems.length}
          </span>
        </div>
      </div>

      {groupItems.length === 0 ? (
        <p className="px-4 py-5 text-xs italic text-ink-400">{emptyText}</p>
      ) : (
        <ul className="divide-y divide-paper-200">
          {groupItems.map((item) => (
            <li key={item.id} className="group flex items-center gap-3 px-4 py-2.5 hover:bg-paper-50">
              <input
                type="checkbox"
                id={`chk-${item.id}`}
                checked={item.checked}
                onChange={() => onToggle(item.id)}
                className="h-4 w-4 shrink-0 rounded border-paper-300 text-ink-900 accent-ink-900"
              />
              <label htmlFor={`chk-${item.id}`} className="sr-only">
                Mark {item.text} complete
              </label>
              <input
                type="text"
                value={item.text}
                onChange={(e) => onUpdateText(item.id, e.target.value)}
                aria-label="Checklist item text"
                className={`min-w-0 flex-1 rounded bg-transparent px-1 py-0.5 text-sm transition focus:bg-white focus:ring-1 focus:ring-ink-900/20 ${
                  item.checked ? 'text-ink-400 line-through' : 'text-ink-900'
                }`}
              />
              <button
                type="button"
                onClick={() => onDelete(item.id)}
                className="rounded p-1 text-ink-400 opacity-70 transition hover:bg-missing-bg hover:text-missing-text hover:opacity-100"
                aria-label={`Delete checklist item ${item.text}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Progress Header */}
      <div className="flex flex-col gap-3 rounded-xl border border-paper-300 bg-paper-50 p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-3">
          <CheckSquare className="h-4 w-4 shrink-0 text-ink-700" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between text-xs font-semibold text-ink-900">
              <span>Checklist progress</span>
              <span className="font-mono tabular-nums text-ink-500">
                {doneCount}/{items.length} ({pct}%)
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-paper-200">
              <div
                className="h-full rounded-full bg-confirmed-solid transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-ink-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-ink-700"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              Copy Checklist
            </>
          )}
        </button>
      </div>

      {/* Add item form */}
      <form onSubmit={handleAdd} className="flex flex-col gap-2 sm:flex-row">
        <select
          value={newGroup}
          onChange={(e) => setNewGroup(e.target.value as 'deliverable' | 'prestart')}
          aria-label="Checklist group"
          className="rounded-lg border border-paper-300 bg-white px-2.5 py-2 text-xs font-medium text-ink-700"
        >
          <option value="deliverable">Confirmed Deliverable</option>
          <option value="prestart">Pre-Start Clarification</option>
        </select>
        <input
          type="text"
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          placeholder="Add a deliverable or pre-start check..."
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

      {renderGroup(
        'Confirmed Deliverables',
        'Includes only items explicitly confirmed in the request or added manually.',
        deliverables,
        'No deliverables are fully confirmed yet. Resolve the pre-start clarifications below before committing to build items.',
        'bg-confirmed-bg/45'
      )}

      {renderGroup(
        'Pre-Start Clarification Gates',
        'Unclear wording and missing decisions to confirm before kickoff.',
        prestart,
        'No unresolved clarification gates — everything looks clearly defined!',
        'bg-unclear-bg/45'
      )}
    </div>
  );
}
