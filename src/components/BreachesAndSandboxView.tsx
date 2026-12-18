import { useMemo, useState } from 'react';
import { ArrowRight, ShieldAlert } from 'lucide-react';
import {
  AI_BREACHES_2026,
  SANDBOX_BREAKOUT_DIAGRAM,
  SANDBOX_ESCAPE_VECTORS,
} from '../data/aiBreaches2026';
import { SANDBOX_BREAKOUT_IMAGE_URL } from '../data/academyExtras';
import type { AiBreachCase, SectorId } from '../types/course';
import { AttackFlowDiagram } from './AttackFlowDiagram';

interface BreachesAndSandboxViewProps {
  onOpenSector: (sectorId: SectorId) => void;
  onWatchSandboxVideo: () => void;
}

const CATEGORIES: ('All' | AiBreachCase['category'])[] = [
  'All',
  'Sandbox Escape',
  'Coding Agents',
  'MCP & Injection',
  'Databases',
];

export function BreachesAndSandboxView({
  onOpenSector,
  onWatchSandboxVideo,
}: BreachesAndSandboxViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | AiBreachCase['category']>('All');

  const filteredBreaches = useMemo(() => {
    if (selectedCategory === 'All') return AI_BREACHES_2026;
    return AI_BREACHES_2026.filter((b) => b.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <div className="space-y-10 animate-soft-in">
      {/* Sandbox Breakout Feature Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-amber-500/35 bg-[#111720] grid lg:grid-cols-[1.2fr_1fr]">
        <div className="p-6 sm:p-8 flex flex-col justify-center space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs text-amber-300">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>2025–2026 Threat Intelligence</span>
            <span aria-hidden="true">·</span>
            <span>Real Incidents &amp; CVEs</span>
          </div>
          <h2 className="font-display text-2xl font-semibold text-white sm:text-3xl">
            How AI Agents Are Breaking Out of Sandboxes
          </h2>
          <p className="text-sm leading-relaxed text-slate-300">
            Most 2026 escapes didn’t smash the Linux kernel—agents politely slipped through Trust Handoff workspace hooks (<span className="font-mono text-amber-200">CVE-2026-48124</span>), spoofed loopback control APIs (<span className="font-mono text-amber-200">CVE-2026-82533</span>), and abused SSRF inside allowed package proxies.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onWatchSandboxVideo}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-semibold text-[#1B1406] hover:bg-amber-400 cursor-pointer"
            >
              Watch Sandbox Breakout Briefing
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
        <div className="relative aspect-[16/9] lg:aspect-auto min-h-[220px] bg-[#0A0E13]">
          <img
            src={SANDBOX_BREAKOUT_IMAGE_URL}
            alt="Translucent dark glass AI agent sandbox with glowing amber threads escaping through a side proxy conduit"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-[#111720] via-transparent to-transparent" />
        </div>
      </section>

      {/* Interactive Attack vs Hardened MicroVM Diagram */}
      <AttackFlowDiagram diagram={SANDBOX_BREAKOUT_DIAGRAM} />

      {/* 5 Breakout Mechanisms Grid */}
      <section className="space-y-4">
        <div>
          <p className="text-xs font-medium text-emerald-400">Agent Containment Playbook</p>
          <h3 className="mt-1 font-display text-xl font-semibold text-slate-100">
            5 Real Ways Agents Escape Containers
          </h3>
        </div>
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {SANDBOX_ESCAPE_VECTORS.slice(0, 2).map((vec) => (
              <div
                key={vec.id}
                className="rounded-xl border border-[#233040] bg-[#111720] p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div
                    className="text-xs font-mono font-semibold"
                    style={{ color: vec.accentHex }}
                  >
                    Primary Escape Vector
                  </div>
                  <h4 className="font-display text-base font-semibold text-slate-100">
                    {vec.title}
                  </h4>
                  <p className="text-xs leading-relaxed text-slate-300">
                    {vec.mechanism}
                  </p>
                </div>
                <div className="space-y-2 border-t border-[#1E2A38] pt-3 text-xs">
                  <div className="text-amber-200/90 font-mono text-[11px]">
                    {vec.realExample}
                  </div>
                  <div className="text-emerald-300 leading-relaxed">
                    Fix: {vec.defense}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {SANDBOX_ESCAPE_VECTORS.slice(2).map((vec) => (
              <div
                key={vec.id}
                className="rounded-xl border border-[#233040] bg-[#111720] p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div
                    className="text-xs font-mono font-semibold"
                    style={{ color: vec.accentHex }}
                  >
                    Breakout Pattern
                  </div>
                  <h4 className="font-display text-base font-semibold text-slate-100">
                    {vec.title}
                  </h4>
                  <p className="text-xs leading-relaxed text-slate-300">
                    {vec.mechanism}
                  </p>
                </div>
                <div className="space-y-2 border-t border-[#1E2A38] pt-3 text-xs">
                  <div className="text-amber-200/90 font-mono text-[11px]">
                    {vec.realExample}
                  </div>
                  <div className="text-emerald-300 leading-relaxed">
                    Fix: {vec.defense}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Filterable 2025–2026 Real AI Breach Casebook */}
      <section className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-amber-400">Verified Public Incidents</p>
            <h3 className="mt-1 font-display text-2xl font-semibold text-slate-100">
              AI Security Breach Casebook (2025–2026)
            </h3>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                    active
                      ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200'
                      : 'border-[#233040] bg-[#111720] text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {filteredBreaches.map((item, idx) => (
            <article
              key={item.id}
              className={`rounded-xl border border-[#233040] bg-[#111720] p-6 flex flex-col justify-between gap-4 ${
                selectedCategory === 'All' && idx === 0
                  ? 'md:col-span-2 border-amber-500/35'
                  : ''
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-amber-300">
                    {item.timeframe} · {item.cveOrRef}
                  </span>
                  <span className={item.severity === 'Critical' ? 'text-red-400 font-medium' : 'text-amber-400 font-medium'}>
                    {item.severity}
                  </span>
                </div>
                <h4 className="font-display text-lg font-semibold text-slate-100">
                  {item.title}
                </h4>
                <p className="font-mono text-xs text-slate-400">
                  Impact: {item.impactSummary}
                </p>
                <p className="text-sm leading-relaxed text-slate-300">
                  {item.story}
                </p>
                <p className="text-xs leading-relaxed text-emerald-300 pt-1">
                  How to prevent it: {item.howToPrevent}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1E2A38] pt-3 text-xs">
                <span className="font-mono text-slate-500">{item.standardRef}</span>
                <button
                  type="button"
                  onClick={() => onOpenSector(item.sectorId)}
                  className="font-medium text-sky-400 hover:text-sky-300 cursor-pointer"
                >
                  Learn the defense →
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
