import { useState, useRef, useEffect } from 'react';
import {
  Check,
  ChevronDown,
  Copy,
  Info,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import type { SampleRequest } from '../types';
import { SAMPLE_REQUESTS } from '../engine/samples';

interface HeaderProps {
  hasResult: boolean;
  copiedFull: boolean;
  onCopyFull: () => void;
  onLoadSample: (sample: SampleRequest) => void;
  onResetAll: () => void;
  onOpenInfo: () => void;
}

export function Header({
  hasResult,
  copiedFull,
  onCopyFull,
  onLoadSample,
  onResetAll,
  onOpenInfo,
}: HeaderProps) {
  const [samplesOpen, setSamplesOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setSamplesOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-paper-300 bg-paper-50/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {/* Brand */}
        <button
          type="button"
          onClick={onResetAll}
          className="group flex items-center gap-2.5 text-left focus-visible:rounded-lg"
          aria-label="BriefReady home"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ink-900 shadow-sm transition-transform group-hover:scale-[1.03]">
            <svg viewBox="0 0 32 32" className="h-5 w-5" aria-hidden="true">
              <path
                d="M7 9.5h18M7 16h12M7 22.5h7"
                stroke="#F7F6F2"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
              <circle cx="23.5" cy="21.5" r="4" fill="#157A57" />
            </svg>
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif text-lg font-semibold tracking-tight text-ink-900">
                BriefReady
              </span>
              <span className="hidden items-center gap-1 rounded-full border border-paper-300 bg-white px-2 py-0.5 text-[11px] font-medium text-ink-500 sm:inline-flex">
                <ShieldCheck className="h-3 w-3 text-confirmed-solid" aria-hidden="true" />
                Local &amp; private
              </span>
            </div>
          </div>
        </button>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Samples dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setSamplesOpen((o) => !o)}
              aria-expanded={samplesOpen}
              aria-haspopup="menu"
              className="inline-flex items-center gap-1.5 rounded-lg border border-paper-300 bg-white px-3 py-1.5 text-xs font-medium text-ink-700 transition hover:border-ink-400 hover:text-ink-900 sm:text-sm"
            >
              <span>Samples</span>
              <ChevronDown className="h-3.5 w-3.5 text-ink-400" aria-hidden="true" />
            </button>

            {samplesOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-72 overflow-hidden rounded-xl border border-paper-300 bg-white shadow-elevated"
              >
                <div className="border-b border-paper-200 px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-ink-400">
                  Load example request
                </div>
                <div className="p-1.5">
                  {SAMPLE_REQUESTS.map((sample) => (
                    <button
                      key={sample.id}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onLoadSample(sample);
                        setSamplesOpen(false);
                      }}
                      className="flex w-full flex-col gap-0.5 rounded-lg px-2.5 py-2 text-left transition hover:bg-paper-100"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-ink-900">{sample.label}</span>
                        <span className="rounded bg-paper-200 px-1.5 py-0.5 text-[10px] font-medium text-ink-500">
                          {sample.channel}
                        </span>
                      </div>
                      <span className="text-xs text-ink-500">{sample.tagline}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenInfo}
            className="inline-flex items-center gap-1.5 rounded-lg border border-transparent px-2.5 py-1.5 text-xs font-medium text-ink-500 transition hover:border-paper-300 hover:bg-white hover:text-ink-900 sm:text-sm"
            aria-label="How BriefReady works and privacy details"
          >
            <Info className="h-4 w-4" aria-hidden="true" />
            <span className="hidden md:inline">How it works</span>
          </button>

          {hasResult && (
            <>
              <button
                type="button"
                onClick={onResetAll}
                className="inline-flex items-center gap-1.5 rounded-lg border border-paper-300 bg-white px-2.5 py-1.5 text-xs font-medium text-ink-700 transition hover:border-ink-400 hover:text-ink-900 sm:text-sm"
                title="Start over with a new request"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">New</span>
              </button>
              <button
                type="button"
                onClick={onCopyFull}
                className="inline-flex items-center gap-1.5 rounded-lg bg-ink-900 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-ink-700 sm:text-sm"
              >
                {copiedFull ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Copy Full Brief</span>
                    <span className="sm:hidden">Copy</span>
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
