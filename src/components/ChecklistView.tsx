import { useState } from 'react';
import { Check, CheckSquare, Copy, RotateCcw, ShieldCheck, Square } from 'lucide-react';
import { AUDIT_CHECKLIST } from '../data/curriculum';
import { exportAuditMarkdown, getAuditReadiness } from '../utils/courseEngine';

interface ChecklistViewProps {
  checkedIds: string[];
  onToggleItem: (itemId: string) => void;
  onResetChecklist: () => void;
}

export function ChecklistView({
  checkedIds,
  onToggleItem,
  onResetChecklist,
}: ChecklistViewProps) {
  const categories = ['All', ...Array.from(new Set(AUDIT_CHECKLIST.map((i) => i.category)))];
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [copied, setCopied] = useState(false);

  const readiness = getAuditReadiness(AUDIT_CHECKLIST, checkedIds);
  const visibleItems =
    selectedCategory === 'All'
      ? AUDIT_CHECKLIST
      : AUDIT_CHECKLIST.filter((i) => i.category === selectedCategory);

  const handleCopyMarkdown = async () => {
    const md = exportAuditMarkdown(AUDIT_CHECKLIST, checkedIds);
    try {
      await navigator.clipboard.writeText(md);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors in headless mode
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-12 space-y-8 animate-soft-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-emerald-400">Ship Readiness</p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-slate-100 sm:text-4xl">
            Pre-Launch Security Checklist
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">
            Run through these 18 practical checks on every app you vibe-code before sharing it with real users. Progress saves automatically in your browser.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-[#062016] hover:bg-emerald-400 whitespace-nowrap cursor-pointer"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied Markdown' : 'Copy as Markdown'}
          </button>
          <button
            type="button"
            onClick={onResetChecklist}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#233040] bg-[#111720] px-3.5 py-2 text-xs font-medium text-slate-300 hover:border-slate-500 whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Readiness Summary Bar */}
      <div className="rounded-xl border border-[#233040] bg-[#111720] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ShieldCheck
              className={`h-6 w-6 ${
                readiness.statusLabel === 'Launch Ready'
                  ? 'text-emerald-400'
                  : readiness.statusLabel === 'Hardening'
                    ? 'text-amber-400'
                    : 'text-slate-400'
              }`}
            />
            <div>
              <div className="text-xs text-slate-400">Security Posture</div>
              <div className="font-display text-xl font-semibold text-slate-100">
                {readiness.statusLabel}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm tabular-nums">
            <div>
              <span className="text-slate-400">Checks: </span>
              <span className="font-semibold text-slate-100">
                {readiness.checked} / {readiness.total} ({readiness.percent}%)
              </span>
            </div>
            <div>
              <span className="text-slate-400">Critical: </span>
              <span
                className={`font-semibold ${
                  readiness.criticalDone === readiness.criticalTotal
                    ? 'text-emerald-400'
                    : 'text-amber-300'
                }`}
              >
                {readiness.criticalDone} / {readiness.criticalTotal}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#0A0E13]">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${readiness.percent}%` }}
          />
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter checklist by category">
        {categories.map((cat) => {
          const active = cat === selectedCategory;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                active
                  ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                  : 'border-[#233040] bg-[#111720] text-slate-400 hover:border-slate-500 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Checklist Rows */}
      <div className="divide-y divide-[#1E2A38] overflow-hidden rounded-xl border border-[#233040] bg-[#111720]">
        {visibleItems.map((item) => {
          const checked = checkedIds.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onToggleItem(item.id)}
              className="flex w-full items-start gap-4 p-5 text-left hover:bg-[#151D28] transition-colors cursor-pointer"
            >
              <span className="mt-0.5 shrink-0">
                {checked ? (
                  <CheckSquare className="h-5 w-5 text-emerald-400" />
                ) : (
                  <Square className="h-5 w-5 text-slate-500" />
                )}
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span>{item.category}</span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={
                      item.severity === 'Critical'
                        ? 'text-red-400 font-medium'
                        : item.severity === 'High'
                          ? 'text-amber-300 font-medium'
                          : 'text-sky-300 font-medium'
                    }
                  >
                    {item.severity}
                  </span>
                </div>

                <h3
                  className={`mt-1 text-sm font-semibold ${
                    checked ? 'text-slate-400 line-through' : 'text-slate-100'
                  }`}
                >
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  {item.whyItMatters}
                </p>
                <p className="mt-1.5 font-mono text-xs text-emerald-300/85">
                  Verify: {item.howToVerify}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
