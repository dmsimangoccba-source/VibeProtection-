import { useState } from 'react';
import { ArrowRight, Award, CheckCircle2, Terminal } from 'lucide-react';
import { SECTORS } from '../data/curriculum';
import { getSectorProgress } from '../utils/courseEngine';
import type { PlayerProgress, SectorId } from '../types/course';
import { SectorArtwork } from './SectorArtwork';

interface WorldMapViewProps {
  progress: PlayerProgress;
  onOpenLesson: (sectorId: SectorId, lessonId: string) => void;
  onOpenLab: (sectorId: SectorId) => void;
}

export function WorldMapView({
  progress,
  onOpenLesson,
  onOpenLab,
}: WorldMapViewProps) {
  const [selectedId, setSelectedId] = useState<SectorId>(progress.activeSectorId);
  const selectedSector = SECTORS.find((s) => s.id === selectedId) ?? SECTORS[0];
  const sp = getSectorProgress(selectedSector, progress);

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-12 space-y-8 animate-soft-in">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-emerald-400">Interactive Course Map</p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-slate-100 sm:text-4xl">
            Network City Sectors
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">
            Select any district along the fiber-optic grid to inspect its lessons, field lab, and mastery badge.
          </p>
        </div>
        <div className="text-xs text-slate-400 tabular-nums">
          Badges earned: {progress.passedQuizSectorIds.length} / {SECTORS.length}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.45fr_1fr] items-start">
        {/* Atmospheric SVG District Map */}
        <div className="relative overflow-hidden rounded-2xl border border-[#233040] bg-[#0C1219] bg-tactical-grid">
          <svg
            viewBox="0 0 1000 540"
            className="h-auto w-full block"
            role="img"
            aria-label="Interactive network map of six cybersecurity sectors"
          >
            <defs>
              <radialGradient id="cityGlow" cx="50%" cy="50%" r="55%">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.14" />
                <stop offset="65%" stopColor="#0EA5E9" stopOpacity="0.06" />
                <stop offset="100%" stopColor="#0A0E13" stopOpacity="0" />
              </radialGradient>
            </defs>

            <rect width="1000" height="540" fill="url(#cityGlow)" />

            {/* Subtle architectural district rings */}
            <g stroke="#233040" strokeWidth="1" fill="none" opacity="0.6">
              <circle cx="500" cy="270" r="145" strokeDasharray="4 6" />
              <circle cx="500" cy="270" r="260" strokeDasharray="6 10" />
              <circle cx="500" cy="270" r="390" strokeDasharray="2 8" />
            </g>

            {/* Fiber-optic backbone paths connecting sectors */}
            {SECTORS.slice(0, -1).map((sector, idx) => {
              const next = SECTORS[idx + 1];
              const x1 = sector.mapPosition.x * 10;
              const y1 = sector.mapPosition.y * 5.4;
              const x2 = next.mapPosition.x * 10;
              const y2 = next.mapPosition.y * 5.4;
              const done = getSectorProgress(sector, progress).completedLessons > 0;
              return (
                <g key={`link-${sector.id}`}>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={done ? '#10B981' : '#2C3D52'}
                    strokeWidth={done ? 3 : 2}
                    opacity={done ? 0.85 : 0.7}
                    className={done ? 'animate-packet' : ''}
                  />
                </g>
              );
            })}

            {/* Clickable District Nodes */}
            {SECTORS.map((sector) => {
              const cx = sector.mapPosition.x * 10;
              const cy = sector.mapPosition.y * 5.4;
              const selected = sector.id === selectedId;
              const sectorProg = getSectorProgress(sector, progress);
              const strokeColor = sectorProg.mastered
                ? '#10B981'
                : selected
                  ? '#E8EEF5'
                  : sector.accentHex;

              return (
                <g
                  key={sector.id}
                  transform={`translate(${cx}, ${cy})`}
                  onClick={() => setSelectedId(sector.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedId(sector.id);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`Select Sector ${sector.number}: ${sector.title}, ${sectorProg.percent}% complete`}
                  className="cursor-pointer focus:outline-none"
                >
                  {selected && (
                    <circle
                      r="44"
                      fill={sector.accentHex}
                      fillOpacity="0.14"
                      stroke={sector.accentHex}
                      strokeOpacity="0.55"
                      strokeWidth="1.5"
                    />
                  )}
                  <circle
                    r="30"
                    fill="#111720"
                    stroke={strokeColor}
                    strokeWidth={selected ? 3 : 2}
                  />
                  <text
                    y="-2"
                    textAnchor="middle"
                    fill="#E8EEF5"
                    fontSize="16"
                    fontFamily="IBM Plex Mono, monospace"
                    fontWeight="600"
                  >
                    {sector.number}
                  </text>
                  <text
                    y="15"
                    textAnchor="middle"
                    fill="#94A3B8"
                    fontSize="10"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {sectorProg.percent}%
                  </text>

                  {/* Node label pill-free clean caption */}
                  <text
                    y="54"
                    textAnchor="middle"
                    fill={selected ? '#F8FAFC' : '#CBD5E1'}
                    fontSize="13.5"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                    fontWeight="600"
                  >
                    {sector.districtName}
                  </text>
                  <text
                    y="71"
                    textAnchor="middle"
                    fill="#94A3B8"
                    fontSize="11.5"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    {sector.title}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Selected District Dossier Panel */}
        <aside className="overflow-hidden rounded-2xl border border-[#233040] bg-[#111720]">
          <div className="relative aspect-[16/9] overflow-hidden bg-[#0A0E13]">
            <SectorArtwork sector={selectedSector} />
            <div className="absolute inset-0 bg-gradient-to-t from-[#111720] via-transparent to-transparent" />
          </div>

          <div className="p-6 space-y-5">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="font-mono text-emerald-400">Sector {selectedSector.number}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedSector.difficulty}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{sp.percent}% complete</span>
              </div>
              <h2 className="mt-1.5 font-display text-2xl font-semibold text-slate-100">
                {selectedSector.title}
              </h2>
              <p className="mt-1 text-sm text-slate-400 leading-relaxed">
                {selectedSector.subtitle}
              </p>
            </div>

            <div className="space-y-2 border-t border-[#1E2A38] pt-4">
              {selectedSector.lessons.map((lesson) => {
                const done = progress.completedLessonIds.includes(lesson.id);
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => onOpenLesson(selectedSector.id, lesson.id)}
                    className="flex w-full items-center justify-between gap-3 rounded-lg border border-[#1E2A38] bg-[#0A0E13] px-3.5 py-2.5 text-left hover:border-emerald-500/50 cursor-pointer transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-slate-100">
                        {lesson.order}. {lesson.title}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500 tabular-nums">
                        {lesson.durationMin} min · +{lesson.xpReward} XP
                      </div>
                    </div>
                    {done ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <ArrowRight className="h-4 w-4 shrink-0 text-slate-500" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-[#1E2A38] pt-4 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Award className={`h-4 w-4 ${sp.quizPassed ? 'text-emerald-400' : 'text-slate-500'}`} />
                Badge: {selectedSector.badgeName}
              </span>
              <span className="tabular-nums">
                {sp.labCompleted ? 'Lab verified' : `Lab +${selectedSector.labXp} XP`}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() =>
                  onOpenLesson(selectedSector.id, selectedSector.lessons[0].id)
                }
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-[#062016] hover:bg-emerald-400 cursor-pointer transition-colors"
              >
                Open Sector
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onOpenLab(selectedSector.id)}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#233040] bg-[#0A0E13] px-4 py-2.5 text-xs font-medium text-slate-200 hover:border-slate-500 cursor-pointer transition-colors"
              >
                <Terminal className="h-3.5 w-3.5" />
                Launch Lab
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
