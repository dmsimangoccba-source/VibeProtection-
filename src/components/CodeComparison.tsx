import { useState } from 'react';
import { Check, Copy, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { CodeBlockExample } from '../types/course';

interface CodeComparisonProps {
  vulnerable: CodeBlockExample;
  patched: CodeBlockExample;
}

function CodePane({
  block,
  variant,
}: {
  block: CodeBlockExample;
  variant: 'vulnerable' | 'patched';
}) {
  const [copied, setCopied] = useState(false);
  const lines = block.code.split('\n');
  const isVuln = variant === 'vulnerable';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(block.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard restrictions in headless mode
    }
  };

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-[#233040] bg-[#0A0E13]">
      <div className="flex items-center justify-between gap-3 border-b border-[#1E2A38] bg-[#111720] px-4 py-2.5">
        <div className="flex items-center gap-2 min-w-0">
          {isVuln ? (
            <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400" />
          ) : (
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
          )}
          <span className={`text-xs font-medium whitespace-nowrap ${isVuln ? 'text-amber-300' : 'text-emerald-300'}`}>
            {isVuln ? 'Vulnerable' : 'Patched'}
          </span>
          <span className="text-xs text-slate-600" aria-hidden="true">·</span>
          <span className="truncate font-mono text-xs text-slate-400">
            {block.filename}
          </span>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Copy ${variant} code`}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#233040] bg-[#0A0E13] px-2.5 py-1 text-xs text-slate-300 hover:border-slate-500 hover:text-white whitespace-nowrap shrink-0 cursor-pointer transition-colors"
        >
          {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>

      <div className="overflow-x-auto py-3 font-mono text-xs leading-6">
        {lines.map((line, index) => {
          const lineNo = index + 1;
          const highlighted = lineNo === block.highlightLine;
          return (
            <div
              key={lineNo}
              className={`flex px-4 ${
                highlighted
                  ? isVuln
                    ? 'bg-red-500/12 text-red-100'
                    : 'bg-emerald-500/12 text-emerald-100'
                  : 'text-slate-300'
              }`}
            >
              <span className="mr-4 w-5 shrink-0 select-none text-right tabular-nums text-slate-600">
                {lineNo}
              </span>
              <span className="whitespace-pre">{line || ' '}</span>
            </div>
          );
        })}
      </div>

      <div className="mt-auto border-t border-[#1E2A38] bg-[#0F151D] px-4 py-2.5 text-xs leading-relaxed text-slate-400">
        {block.annotation}
      </div>
    </div>
  );
}

export function CodeComparison({ vulnerable, patched }: CodeComparisonProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <CodePane block={vulnerable} variant="vulnerable" />
      <CodePane block={patched} variant="patched" />
    </div>
  );
}
