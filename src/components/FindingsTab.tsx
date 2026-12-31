import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  CircleHelp,
  Pencil,
  Plus,
  Quote,
  Trash2,
  X,
} from 'lucide-react';
import type { Finding, FindingCategory, FindingStatus } from '../types';
import { CATEGORY_META } from '../types';

interface FindingsTabProps {
  findings: Finding[];
  statusFilter: FindingStatus | 'all';
  onStatusFilterChange: (next: FindingStatus | 'all') => void;
  activeFindingId: string | null;
  onFocusCitation: (findingId: string) => void;
  onUpdateFinding: (id: string, patch: Partial<Finding>) => void;
  onDeleteFinding: (id: string) => void;
  onAddFinding: (item: {
    category: FindingCategory;
    status: FindingStatus;
    title: string;
    detail: string;
    quote?: string;
    priority: 'P1' | 'P2' | 'P3';
  }) => void;
  onSyncOutputs: () => void;
}

const STATUS_META: Record<
  FindingStatus,
  {
    label: string;
    badge: string;
    border: string;
    icon: typeof CheckCircle2;
  }
> = {
  confirmed: {
    label: 'Confirmed',
    badge: 'border-confirmed-border bg-confirmed-bg text-confirmed-text',
    border: 'border-l-confirmed-solid',
    icon: CheckCircle2,
  },
  unclear: {
    label: 'Unclear',
    badge: 'border-unclear-border bg-unclear-bg text-unclear-text',
    border: 'border-l-unclear-solid',
    icon: AlertTriangle,
  },
  missing: {
    label: 'Missing',
    badge: 'border-missing-border bg-missing-bg text-missing-text',
    border: 'border-l-missing-solid',
    icon: CircleHelp,
  },
};

export function FindingsTab({
  findings,
  statusFilter,
  onStatusFilterChange,
  activeFindingId,
  onFocusCitation,
  onUpdateFinding,
  onDeleteFinding,
  onAddFinding,
  onSyncOutputs,
}: FindingsTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDetail, setEditDetail] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCategory, setNewCategory] = useState<FindingCategory>('deliverables');
  const [newStatus, setNewStatus] = useState<FindingStatus>('confirmed');
  const [newTitle, setNewTitle] = useState('');
  const [newDetail, setNewDetail] = useState('');
  const [newPriority, setNewPriority] = useState<'P1' | 'P2' | 'P3'>('P1');

  const counts = {
    all: findings.length,
    confirmed: findings.filter((f) => f.status === 'confirmed').length,
    unclear: findings.filter((f) => f.status === 'unclear').length,
    missing: findings.filter((f) => f.status === 'missing').length,
  };

  const visible =
    statusFilter === 'all' ? findings : findings.filter((f) => f.status === statusFilter);

  const startEdit = (f: Finding) => {
    setEditingId(f.id);
    setEditTitle(f.title);
    setEditDetail(f.detail);
  };

  const saveEdit = (id: string) => {
    if (!editTitle.trim()) return;
    onUpdateFinding(id, {
      title: editTitle.trim(),
      detail: editDetail.trim(),
      briefValue: editTitle.trim(),
      userEdited: true,
    });
    setEditingId(null);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddFinding({
      category: newCategory,
      status: newStatus,
      title: newTitle.trim(),
      detail: newDetail.trim() || 'Added manually during brief review.',
      priority: newPriority,
    });
    setNewTitle('');
    setNewDetail('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter findings by status">
          {(['all', 'confirmed', 'unclear', 'missing'] as const).map((key) => {
            const active = statusFilter === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onStatusFilterChange(key)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-semibold capitalize transition ${
                  active
                    ? 'border-ink-900 bg-ink-900 text-white'
                    : 'border-paper-300 bg-white text-ink-700 hover:bg-paper-100'
                }`}
              >
                {key} <span className="ml-1 font-mono opacity-75">{counts[key]}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onSyncOutputs}
            className="rounded-lg border border-paper-300 bg-white px-2.5 py-1.5 text-xs font-medium text-ink-700 transition hover:bg-paper-100"
            title="Rebuild draft brief, checklist, and questions from current findings"
          >
            Rebuild brief from findings
          </button>
          <button
            type="button"
            onClick={() => setShowAddForm((s) => !s)}
            className="inline-flex items-center gap-1 rounded-lg bg-ink-900 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-ink-700"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add item
          </button>
        </div>
      </div>

      {/* Add Finding inline form */}
      {showAddForm && (
        <form
          onSubmit={handleAddSubmit}
          className="space-y-3 rounded-xl border border-ink-900/20 bg-paper-50 p-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-700">
              Add manual finding
            </h3>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded p-1 text-ink-400 hover:bg-paper-200 hover:text-ink-900"
              aria-label="Close form"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as FindingCategory)}
              className="rounded-lg border border-paper-300 bg-white px-2.5 py-1.5 text-xs text-ink-900"
              aria-label="Category"
            >
              {Object.entries(CATEGORY_META).map(([k, meta]) => (
                <option key={k} value={k}>
                  {meta.label}
                </option>
              ))}
            </select>
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value as FindingStatus)}
              className="rounded-lg border border-paper-300 bg-white px-2.5 py-1.5 text-xs text-ink-900"
              aria-label="Status"
            >
              <option value="confirmed">Confirmed</option>
              <option value="unclear">Unclear</option>
              <option value="missing">Missing</option>
            </select>
            <select
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value as 'P1' | 'P2' | 'P3')}
              className="rounded-lg border border-paper-300 bg-white px-2.5 py-1.5 text-xs text-ink-900"
              aria-label="Priority"
            >
              <option value="P1">P1 — Blocking</option>
              <option value="P2">P2 — Important</option>
              <option value="P3">P3 — Helpful</option>
            </select>
          </div>
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Finding summary (e.g., Confirmed on discovery call: 4 pages)"
            className="w-full rounded-lg border border-paper-300 bg-white px-3 py-2 text-sm text-ink-900"
            required
          />
          <textarea
            value={newDetail}
            onChange={(e) => setNewDetail(e.target.value)}
            placeholder="Notes or rationale (optional)"
            rows={2}
            className="w-full rounded-lg border border-paper-300 bg-white px-3 py-2 text-xs text-ink-900"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-lg border border-paper-300 bg-white px-3 py-1.5 text-xs font-medium text-ink-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-ink-900 px-3 py-1.5 text-xs font-semibold text-white"
            >
              Save finding
            </button>
          </div>
        </form>
      )}

      {/* Findings hint */}
      <p className="text-xs text-ink-500">
        Human review stays in control: reclassify any item below as <strong className="font-semibold text-ink-700">Confirmed</strong>,{' '}
        <strong className="font-semibold text-ink-700">Unclear</strong>, or{' '}
        <strong className="font-semibold text-ink-700">Missing</strong>, then rebuild the draft brief if you want changes reflected automatically.
      </p>

      {/* Cards */}
      {visible.length === 0 ? (
        <div className="rounded-xl border border-dashed border-paper-300 bg-paper-50 px-6 py-10 text-center text-sm text-ink-500">
          No {statusFilter === 'all' ? '' : statusFilter} findings in this review.
        </div>
      ) : (
        <ul className="space-y-2.5">
          {visible.map((finding) => {
            const meta = STATUS_META[finding.status];
            const StatusIcon = meta.icon;
            const isHighlighted = activeFindingId === finding.id;
            const isEditing = editingId === finding.id;

            return (
              <li
                key={finding.id}
                id={`finding-${finding.id}`}
                className={`rounded-xl border border-paper-300 border-l-4 bg-white p-4 transition ${
                  meta.border
                } ${isHighlighted ? 'finding-pulse ring-2 ring-ink-900/20' : 'hover:border-ink-400/60'}`}
              >
                {isEditing ? (
                  <div className="space-y-2.5">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full rounded-lg border border-paper-300 px-2.5 py-1.5 text-sm font-medium text-ink-900"
                    />
                    <textarea
                      value={editDetail}
                      onChange={(e) => setEditDetail(e.target.value)}
                      rows={2}
                      className="w-full rounded-lg border border-paper-300 px-2.5 py-1.5 text-xs text-ink-700"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-md border border-paper-300 px-2.5 py-1 text-xs font-medium text-ink-700"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => saveEdit(finding.id)}
                        className="inline-flex items-center gap-1 rounded-md bg-ink-900 px-2.5 py-1 text-xs font-semibold text-white"
                      >
                        <Check className="h-3 w-3" /> Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${meta.badge}`}
                        >
                          <StatusIcon className="h-3 w-3" aria-hidden="true" />
                          {meta.label}
                        </span>
                        <span className="rounded-md bg-paper-200 px-2 py-0.5 text-[11px] font-medium text-ink-500">
                          {CATEGORY_META[finding.category].shortLabel}
                        </span>
                        {finding.isVagueTerm && (
                          <span className="rounded-md border border-unclear-border bg-unclear-bg/50 px-1.5 py-0.5 font-mono text-[10px] font-medium text-unclear-text">
                            vague term
                          </span>
                        )}
                        {finding.status !== 'confirmed' && (
                          <span className="font-mono text-[10px] font-semibold text-ink-400">
                            {finding.priority}
                          </span>
                        )}
                        {finding.userEdited && (
                          <span className="font-mono text-[10px] text-ink-400">edited</span>
                        )}
                      </div>

                      <div className="flex items-center gap-1">
                        <label htmlFor={`status-${finding.id}`} className="sr-only">
                          Reclassify status for {finding.title}
                        </label>
                        <select
                          id={`status-${finding.id}`}
                          value={finding.status}
                          onChange={(e) =>
                            onUpdateFinding(finding.id, {
                              status: e.target.value as FindingStatus,
                              userEdited: true,
                              briefValue:
                                e.target.value === 'confirmed'
                                  ? finding.briefValue || finding.citation?.quote || finding.title
                                  : finding.briefValue,
                            })
                          }
                          className="rounded-md border border-paper-300 bg-paper-50 px-1.5 py-0.5 text-[11px] font-medium text-ink-700"
                          title="Manually reclassify this finding"
                        >
                          <option value="confirmed">Mark Confirmed</option>
                          <option value="unclear">Mark Unclear</option>
                          <option value="missing">Mark Missing</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => startEdit(finding)}
                          className="rounded p-1 text-ink-400 transition hover:bg-paper-100 hover:text-ink-900"
                          aria-label={`Edit ${finding.title}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteFinding(finding.id)}
                          className="rounded p-1 text-ink-400 transition hover:bg-missing-bg hover:text-missing-text"
                          aria-label={`Remove ${finding.title}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <h3 className="mt-2 text-sm font-semibold text-ink-900">{finding.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-ink-500">{finding.detail}</p>

                    {finding.citation && (
                      <button
                        type="button"
                        onClick={() => onFocusCitation(finding.id)}
                        className="mt-2.5 inline-flex max-w-full items-center gap-1.5 rounded-lg border border-paper-300 bg-paper-50 px-2.5 py-1 text-left transition hover:border-ink-900/40 hover:bg-paper-100"
                        title="Highlight this quote inside the original request"
                      >
                        <Quote className="h-3 w-3 shrink-0 text-ink-400" aria-hidden="true" />
                        <span className="truncate font-serif text-xs italic text-ink-700">
                          “{finding.citation.quote}”
                        </span>
                      </button>
                    )}
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
