import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  ShieldOff,
} from 'lucide-react';
import type { DiagramNode, LessonDiagram } from '../types/course';

interface AttackFlowDiagramProps {
  diagram: LessonDiagram;
}

const ROLE_STYLES: Record<
  DiagramNode['role'],
  { fill: string; stroke: string; label: string }
> = {
  attacker: { fill: '#221417', stroke: '#EF4444', label: 'Threat' },
  client: { fill: '#101F2E', stroke: '#38BDF8', label: 'Client' },
  server: { fill: '#131E2A', stroke: '#94A3B8', label: 'Server' },
  database: { fill: '#1F1B12', stroke: '#F59E0B', label: 'Data' },
  secret: { fill: '#231618', stroke: '#F97316', label: 'Secret' },
  guard: { fill: '#0D211C', stroke: '#10B981', label: 'Control' },
};

const EDGE_COLOR: Record<string, string> = {
  exploit: '#EF4444',
  blocked: '#10B981',
  safe: '#38BDF8',
  data: '#94A3B8',
  warning: '#F59E0B',
};

export function AttackFlowDiagram({ diagram }: AttackFlowDiagramProps) {
  const [mode, setMode] = useState<'attack' | 'defense'>('attack');
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const nodes = mode === 'defense' && diagram.defenseNodes ? diagram.defenseNodes : diagram.nodes;
  const edges = mode === 'attack' ? diagram.attackEdges : diagram.defenseEdges;
  const steps = mode === 'attack' ? diagram.attackSteps : diagram.defenseSteps;
  const safeStepIdx = Math.min(stepIdx, Math.max(0, steps.length - 1));
  const currentStep = steps[safeStepIdx];

  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
  }, [diagram.title, mode]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 2100);
    return () => window.clearInterval(timer);
  }, [isPlaying, steps.length]);

  const outcomeBadge = () => {
    if (currentStep.outcome === 'breach') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-400">
          <ShieldOff className="h-3.5 w-3.5" />
          Breach
        </span>
      );
    }
    if (currentStep.outcome === 'blocked') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
          <ShieldCheck className="h-3.5 w-3.5" />
          Blocked / Safe
        </span>
      );
    }
    if (currentStep.outcome === 'warning') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-400">
          <AlertTriangle className="h-3.5 w-3.5" />
          Exposed
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400">
        Inspecting
      </span>
    );
  };

  return (
    <section className="rounded-xl border border-[#233040] bg-[#111720] p-5 sm:p-6">
      {/* Header + Exploit/Defense segmented switch */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="font-display text-lg font-semibold text-slate-100">
            {diagram.title}
          </h3>
          <p className="mt-1 text-sm text-slate-400">{diagram.subtitle}</p>
        </div>

        <div
          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#0A0E13] p-1 border border-[#233040]"
          role="tablist"
          aria-label="Diagram simulation mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'attack'}
            onClick={() => setMode('attack')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              mode === 'attack'
                ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            Exploit Path
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'defense'}
            onClick={() => setMode('defense')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              mode === 'defense'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            Defended Path
          </button>
        </div>
      </div>

      {/* Interactive SVG stage */}
      <div className="mt-5 overflow-hidden rounded-lg border border-[#1E2A38] bg-[#0A0E13] bg-tactical-grid">
        <svg
          viewBox="0 0 600 240"
          className="h-auto w-full"
          role="img"
          aria-label={`${diagram.title} — ${mode === 'attack' ? 'Exploit path' : 'Defended path'}, step ${safeStepIdx + 1} of ${steps.length}`}
        >
          <defs>
            <marker
              id="arrow-exploit"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#EF4444" />
            </marker>
            <marker
              id="arrow-blocked"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#10B981" />
            </marker>
            <marker
              id="arrow-safe"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#38BDF8" />
            </marker>
            <marker
              id="arrow-data"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#94A3B8" />
            </marker>
            <marker
              id="arrow-warning"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#F59E0B" />
            </marker>
          </defs>

          {/* Edges */}
          {edges.map((edge, idx) => {
            const fromNode = nodes.find((n) => n.id === edge.from);
            const toNode = nodes.find((n) => n.id === edge.to);
            if (!fromNode || !toNode) return null;

            const isActive = currentStep.activeEdgeIndices.includes(idx);
            const dx = toNode.x - fromNode.x;
            const dy = toNode.y - fromNode.y;
            const len = Math.hypot(dx, dy) || 1;
            const padStart = 54;
            const padEnd = 56;
            const x1 = fromNode.x + (dx / len) * padStart;
            const y1 = fromNode.y + (dy / len) * (Math.abs(dy) > 30 ? 30 : 0);
            const x2 = toNode.x - (dx / len) * padEnd;
            const y2 = toNode.y - (dy / len) * (Math.abs(dy) > 30 ? 30 : 0);
            const midX = (x1 + x2) / 2;
            const midY = (y1 + y2) / 2 - (Math.abs(dy) > 30 ? 6 : 15);
            const color = EDGE_COLOR[edge.status] ?? '#94A3B8';
            const labelWidth = Math.max(58, edge.label.length * 6.2 + 12);

            return (
              <g key={`${edge.from}-${edge.to}-${idx}`} opacity={isActive ? 1 : 0.3}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={color}
                  strokeWidth={isActive ? 2.6 : 1.5}
                  className={isActive ? 'animate-packet' : ''}
                  markerEnd={`url(#arrow-${edge.status})`}
                />
                <rect
                  x={midX - labelWidth / 2}
                  y={midY - 10}
                  width={labelWidth}
                  height={16}
                  rx={3}
                  fill="#0A0E13"
                  fillOpacity="0.94"
                />
                <text
                  x={midX}
                  y={midY + 1}
                  textAnchor="middle"
                  fill={isActive ? color : '#64748B'}
                  fontSize="10"
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight={isActive ? 600 : 400}
                >
                  {edge.label}
                </text>
              </g>
            );
          })}

          {/* Nodes */}
          {nodes.map((node) => {
            const style = ROLE_STYLES[node.role];
            const isActive = currentStep.activeNodeIds.includes(node.id);
            const width = 104;
            const height = 64;
            return (
              <g
                key={node.id}
                transform={`translate(${node.x - width / 2}, ${node.y - height / 2})`}
                opacity={isActive ? 1 : 0.52}
              >
                <rect
                  width={width}
                  height={height}
                  rx="8"
                  fill={style.fill}
                  stroke={isActive ? style.stroke : '#233040'}
                  strokeWidth={isActive ? 2 : 1.2}
                />
                <text
                  x={width / 2}
                  y={18}
                  textAnchor="middle"
                  fill={style.stroke}
                  fontSize="9"
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight={500}
                >
                  {style.label}
                </text>
                <text
                  x={width / 2}
                  y={36}
                  textAnchor="middle"
                  fill="#E8EEF5"
                  fontSize="11.2"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                  fontWeight={600}
                >
                  {node.label}
                </text>
                <text
                  x={width / 2}
                  y={51}
                  textAnchor="middle"
                  fill="#94A3B8"
                  fontSize="8.8"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {node.sublabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Step readout + packet note */}
      <div className="mt-4 flex flex-col gap-4 border-t border-[#1F2C3A] pt-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
            <span className="tabular-nums font-mono">
              Step {safeStepIdx + 1} / {steps.length}
            </span>
            <span aria-hidden="true">·</span>
            {outcomeBadge()}
          </div>
          <h4 className="font-display text-base font-semibold text-slate-100">
            {currentStep.title}
          </h4>
          <p className="text-sm leading-relaxed text-slate-300 max-w-2xl">
            {currentStep.caption}
          </p>
          <p className="mt-2 font-mono text-xs text-emerald-300/90">
            {currentStep.packetNote}
          </p>
        </div>

        {/* Playback controls */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIdx((p) => Math.max(0, p - 1));
            }}
            disabled={safeStepIdx === 0}
            aria-label="Previous diagram step"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#233040] bg-[#0A0E13] text-slate-300 hover:border-slate-500 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              if (safeStepIdx >= steps.length - 1 && !isPlaying) {
                setStepIdx(0);
                setIsPlaying(true);
              } else {
                setIsPlaying((p) => !p);
              }
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#233040] bg-[#17202B] px-3.5 text-xs font-medium text-slate-100 hover:border-emerald-500/50 hover:text-emerald-200 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {isPlaying ? 'Pause' : safeStepIdx >= steps.length - 1 ? 'Replay' : 'Play'}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIdx((p) => Math.min(steps.length - 1, p + 1));
            }}
            disabled={safeStepIdx >= steps.length - 1}
            aria-label="Next diagram step"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#233040] bg-[#0A0E13] text-slate-300 hover:border-slate-500 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIdx(0);
            }}
            aria-label="Reset diagram"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#233040] bg-[#0A0E13] text-slate-400 hover:border-slate-500 hover:text-white cursor-pointer transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
