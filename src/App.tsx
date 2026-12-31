import { useCallback, useEffect, useState } from 'react';
import {
  CheckSquare,
  ClipboardList,
  FileCheck2,
  MessageSquareText,
} from 'lucide-react';
import type {
  AnalysisResult,
  BriefSectionKey,
  Finding,
  FindingCategory,
  FindingStatus,
  SampleRequest,
} from './types';
import {
  analyzeRequest,
  buildChecklist,
  buildDraftBrief,
  buildQuestions,
  recomputeDerived,
} from './engine/analyzer';
import {
  buildFullExport,
  downloadMarkdownFile,
  formatBriefPlainText,
  formatChecklistText,
} from './engine/formatters';
import { Header } from './components/Header';
import { InputComposer } from './components/InputComposer';
import { ReadinessBar } from './components/ReadinessBar';
import { OriginalRequestPane } from './components/OriginalRequestPane';
import { FindingsTab } from './components/FindingsTab';
import { DraftBriefTab } from './components/DraftBriefTab';
import { ChecklistTab } from './components/ChecklistTab';
import { QuestionsTab } from './components/QuestionsTab';
import { InfoModal } from './components/InfoModal';

type WorkspaceTab = 'findings' | 'brief' | 'checklist' | 'questions';

const STORAGE_KEY = 'briefready.state.v1';

interface PersistedState {
  draftText: string;
  clientName: string;
  result: AnalysisResult | null;
  activeTab: WorkspaceTab;
}

function loadPersisted(): PersistedState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedState;
    if (parsed && typeof parsed.draftText === 'string') return parsed;
    return null;
  } catch {
    return null;
  }
}

export default function App() {
  const initial = loadPersisted();
  const [draftText, setDraftText] = useState(initial?.draftText ?? '');
  const [clientName, setClientName] = useState(initial?.clientName ?? '');
  const [result, setResult] = useState<AnalysisResult | null>(initial?.result ?? null);
  const [editingInput, setEditingInput] = useState(!initial?.result);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>(initial?.activeTab ?? 'findings');
  const [statusFilter, setStatusFilter] = useState<FindingStatus | 'all'>('all');
  const [activeFindingId, setActiveFindingId] = useState<string | null>(null);
  const [infoOpen, setInfoOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [copiedFull, setCopiedFull] = useState(false);

  useEffect(() => {
    try {
      const payload: PersistedState = { draftText, clientName, result, activeTab };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota / privacy mode storage errors
    }
  }, [draftText, clientName, result, activeTab]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2200);
  }, []);

  const copyToClipboard = useCallback(
    async (text: string, toastMessage: string) => {
      try {
        await navigator.clipboard.writeText(text);
        showToast(toastMessage);
      } catch {
        // Fallback for non-HTTPS or restricted clipboard environments
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast(toastMessage);
      }
    },
    [showToast]
  );

  const handleAnalyze = useCallback((overrideText?: string, overrideClient?: string) => {
    const source = (overrideText ?? draftText).trim();
    if (source.length < 3) return;
    if (overrideClient !== undefined) setClientName(overrideClient);
    const analyzed = analyzeRequest(source);
    setResult(analyzed);
    setEditingInput(false);
    setActiveTab('findings');
    setStatusFilter('all');
    setActiveFindingId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [draftText]);

  const handleLoadSample = useCallback((sample: SampleRequest) => {
    setDraftText(sample.text);
    const analyzed = analyzeRequest(sample.text);
    setResult(analyzed);
    setEditingInput(false);
    setActiveTab('findings');
    setStatusFilter('all');
    setActiveFindingId(null);
    showToast(`Loaded “${sample.label}”`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [showToast]);

  const handleResetAll = useCallback(() => {
    setDraftText('');
    setClientName('');
    setResult(null);
    setEditingInput(true);
    setActiveFindingId(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const handleSelectHighlight = useCallback((findingId: string) => {
    setActiveTab('findings');
    setStatusFilter('all');
    setActiveFindingId(findingId);
    window.setTimeout(() => {
      const el = document.getElementById(`finding-${findingId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 60);
    window.setTimeout(() => {
      setActiveFindingId((curr) => (curr === findingId ? null : curr));
    }, 2400);
  }, []);

  const handleUpdateFinding = useCallback((id: string, patch: Partial<Finding>) => {
    setResult((prev) => {
      if (!prev) return prev;
      const nextFindings = prev.findings.map((f) => (f.id === id ? { ...f, ...patch } : f));
      return recomputeDerived(prev, nextFindings);
    });
  }, []);

  const handleDeleteFinding = useCallback((id: string) => {
    setResult((prev) => {
      if (!prev) return prev;
      const nextFindings = prev.findings.filter((f) => f.id !== id);
      return recomputeDerived(prev, nextFindings);
    });
  }, []);

  const handleAddFinding = useCallback(
    (item: {
      category: FindingCategory;
      status: FindingStatus;
      title: string;
      detail: string;
      priority: 'P1' | 'P2' | 'P3';
    }) => {
      setResult((prev) => {
        if (!prev) return prev;
        const added: Finding = {
          id: `manual-${Date.now()}`,
          category: item.category,
          status: item.status,
          title: item.title,
          detail: item.detail,
          priority: item.priority,
          briefValue: item.title,
          suggestedQuestion:
            item.status !== 'confirmed' ? `Could you clarify: ${item.title}?` : undefined,
          userEdited: true,
        };
        return recomputeDerived(prev, [added, ...prev.findings]);
      });
      showToast('Added finding — click “Rebuild brief” to sync tabs');
    },
    [showToast]
  );

  const handleSyncAllFromFindings = useCallback(() => {
    setResult((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        briefSections: buildDraftBrief(prev.findings),
        checklist: buildChecklist(prev.findings),
        questions: buildQuestions(prev.findings),
      };
    });
    showToast('Rebuilt brief, checklist, and questions from findings');
  }, [showToast]);

  const handleUpdateBriefSection = useCallback(
    (key: BriefSectionKey, value: string, confirmed: boolean) => {
      setResult((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          briefSections: prev.briefSections.map((s) =>
            s.key === key ? { ...s, value, confirmed } : s
          ),
        };
      });
    },
    []
  );

  const handleCopyFull = useCallback(() => {
    if (!result) return;
    copyToClipboard(buildFullExport(result), 'Copied full brief & questions (Markdown)');
    setCopiedFull(true);
    setTimeout(() => setCopiedFull(false), 1800);
  }, [result, copyToClipboard]);

  const includedQuestionsCount = result?.questions.filter((q) => q.included).length ?? 0;

  return (
    <div className="flex min-h-screen flex-col bg-paper-100 text-ink-900">
      <Header
        hasResult={Boolean(result && !editingInput)}
        copiedFull={copiedFull}
        onCopyFull={handleCopyFull}
        onLoadSample={handleLoadSample}
        onResetAll={handleResetAll}
        onOpenInfo={() => setInfoOpen(true)}
      />

      <main className="flex-1">
        {editingInput || !result ? (
          <InputComposer
            draftText={draftText}
            clientName={clientName}
            onDraftTextChange={setDraftText}
            onClientNameChange={setClientName}
            onAnalyze={handleAnalyze}
            onCancelEdit={result ? () => setEditingInput(false) : undefined}
          />
        ) : (
          <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6">
            <ReadinessBar
              readiness={result.readiness}
              onFilterJump={(status) => {
                setActiveTab('findings');
                setStatusFilter(status);
              }}
            />

            {/* Split workspace */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
              {/* Left: Sticky Original Request */}
              <div className="lg:col-span-5">
                <OriginalRequestPane
                  originalText={result.originalText}
                  highlights={result.highlights}
                  activeFindingId={activeFindingId}
                  onSelectHighlight={handleSelectHighlight}
                  onEditInput={() => {
                    setDraftText(result.originalText);
                    setEditingInput(true);
                  }}
                />
              </div>

              {/* Right: Tabbed Review & Outputs */}
              <section
                aria-label="Brief review output"
                className="overflow-hidden rounded-2xl border border-paper-300 bg-white shadow-card lg:col-span-7"
              >
                {/* Segmented Tab Bar */}
                <div
                  role="tablist"
                  aria-label="Review sections"
                  className="flex overflow-x-auto border-b border-paper-200 bg-paper-50 px-2 pt-2 sm:px-3"
                >
                  {(
                    [
                      {
                        id: 'findings',
                        label: 'Findings',
                        count: result.findings.length,
                        icon: ClipboardList,
                      },
                      {
                        id: 'brief',
                        label: 'Draft Brief',
                        count: result.briefSections.filter((s) => s.confirmed).length,
                        icon: FileCheck2,
                      },
                      {
                        id: 'checklist',
                        label: 'Checklist',
                        count: result.checklist.length,
                        icon: CheckSquare,
                      },
                      {
                        id: 'questions',
                        label: 'Questions',
                        count: includedQuestionsCount,
                        icon: MessageSquareText,
                      },
                    ] as const
                  ).map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        role="tab"
                        id={`tab-${tab.id}`}
                        aria-selected={isActive}
                        aria-controls={`panel-${tab.id}`}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`relative flex shrink-0 items-center gap-1.5 rounded-t-lg border border-b-0 px-3.5 py-2.5 text-xs font-semibold transition sm:text-sm ${
                          isActive
                            ? 'border-paper-300 bg-white text-ink-900'
                            : 'border-transparent text-ink-500 hover:text-ink-900'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{tab.label}</span>
                        <span
                          className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                            isActive ? 'bg-ink-900 text-white' : 'bg-paper-200 text-ink-500'
                          }`}
                        >
                          {tab.count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Tab Panels */}
                <div
                  role="tabpanel"
                  id={`panel-${activeTab}`}
                  aria-labelledby={`tab-${activeTab}`}
                  className="p-4 sm:p-5"
                >
                  {activeTab === 'findings' && (
                    <FindingsTab
                      findings={result.findings}
                      statusFilter={statusFilter}
                      onStatusFilterChange={setStatusFilter}
                      activeFindingId={activeFindingId}
                      onFocusCitation={(id) => {
                        setActiveFindingId(id);
                        window.setTimeout(() => {
                          setActiveFindingId((curr) => (curr === id ? null : curr));
                        }, 2000);
                      }}
                      onUpdateFinding={handleUpdateFinding}
                      onDeleteFinding={handleDeleteFinding}
                      onAddFinding={handleAddFinding}
                      onSyncOutputs={handleSyncAllFromFindings}
                    />
                  )}

                  {activeTab === 'brief' && (
                    <DraftBriefTab
                      sections={result.briefSections}
                      onUpdateSection={handleUpdateBriefSection}
                      onResetFromFindings={() => {
                        setResult((prev) =>
                          prev ? { ...prev, briefSections: buildDraftBrief(prev.findings) } : prev
                        );
                        showToast('Draft brief synced from current findings');
                      }}
                      onCopyMarkdown={handleCopyFull}
                      onCopyPlainText={() =>
                        copyToClipboard(
                          formatBriefPlainText(result.briefSections),
                          'Copied brief as plain text'
                        )
                      }
                      onDownloadMarkdown={() => {
                        downloadMarkdownFile(buildFullExport(result), 'briefready-draft.md');
                        showToast('Downloaded briefready-draft.md');
                      }}
                    />
                  )}

                  {activeTab === 'checklist' && (
                    <ChecklistTab
                      items={result.checklist}
                      onToggle={(id) =>
                        setResult((prev) =>
                          prev
                            ? {
                                ...prev,
                                checklist: prev.checklist.map((i) =>
                                  i.id === id ? { ...i, checked: !i.checked } : i
                                ),
                              }
                            : prev
                        )
                      }
                      onUpdateText={(id, text) =>
                        setResult((prev) =>
                          prev
                            ? {
                                ...prev,
                                checklist: prev.checklist.map((i) =>
                                  i.id === id ? { ...i, text } : i
                                ),
                              }
                            : prev
                        )
                      }
                      onDelete={(id) =>
                        setResult((prev) =>
                          prev
                            ? { ...prev, checklist: prev.checklist.filter((i) => i.id !== id) }
                            : prev
                        )
                      }
                      onAdd={(text, group) =>
                        setResult((prev) =>
                          prev
                            ? {
                                ...prev,
                                checklist: [
                                  ...prev.checklist,
                                  {
                                    id: `chk-manual-${Date.now()}`,
                                    text,
                                    checked: false,
                                    group,
                                    sourceStatus: group === 'deliverable' ? 'confirmed' : 'missing',
                                  },
                                ],
                              }
                            : prev
                        )
                      }
                      onCopyChecklist={() =>
                        copyToClipboard(
                          formatChecklistText(result.checklist),
                          'Copied checklist to clipboard'
                        )
                      }
                    />
                  )}

                  {activeTab === 'questions' && (
                    <QuestionsTab
                      questions={result.questions}
                      clientName={clientName}
                      onToggleInclude={(id) =>
                        setResult((prev) =>
                          prev
                            ? {
                                ...prev,
                                questions: prev.questions.map((q) =>
                                  q.id === id ? { ...q, included: !q.included } : q
                                ),
                              }
                            : prev
                        )
                      }
                      onUpdateText={(id, text) =>
                        setResult((prev) =>
                          prev
                            ? {
                                ...prev,
                                questions: prev.questions.map((q) =>
                                  q.id === id ? { ...q, text } : q
                                ),
                              }
                            : prev
                        )
                      }
                      onMove={(index, direction) =>
                        setResult((prev) => {
                          if (!prev) return prev;
                          const next = [...prev.questions];
                          const target = direction === 'up' ? index - 1 : index + 1;
                          if (target < 0 || target >= next.length) return prev;
                          [next[index], next[target]] = [next[target], next[index]];
                          return { ...prev, questions: next };
                        })
                      }
                      onDelete={(id) =>
                        setResult((prev) =>
                          prev
                            ? { ...prev, questions: prev.questions.filter((q) => q.id !== id) }
                            : prev
                        )
                      }
                      onAdd={(text, priority) =>
                        setResult((prev) =>
                          prev
                            ? {
                                ...prev,
                                questions: [
                                  ...prev.questions,
                                  {
                                    id: `q-custom-${Date.now()}`,
                                    text,
                                    priority,
                                    category: 'deliverables',
                                    reason: 'Added manually',
                                    included: true,
                                    custom: true,
                                  },
                                ],
                              }
                            : prev
                        )
                      }
                      onCopyMessage={(msg) =>
                        copyToClipboard(msg, 'Copied client message to clipboard')
                      }
                    />
                  )}
                </div>
              </section>
            </div>
          </div>
        )}
      </main>

      {/* Subtle footer */}
      <footer className="border-t border-paper-300 bg-paper-50 py-4 text-center text-xs text-ink-400">
        BriefReady · Built for clarity before kickoff · Zero server calls, zero invented scope.
      </footer>

      {/* Toast notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-ink-900 px-4 py-2.5 text-xs font-medium text-white shadow-elevated"
        >
          {toast}
        </div>
      )}

      <InfoModal open={infoOpen} onClose={() => setInfoOpen(false)} />
    </div>
  );
}
