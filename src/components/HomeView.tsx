import {
  ArrowRight,
  Award,
  CheckCircle2,
  Film,
  Flame,
  Headphones,
  Shield,
  ShieldAlert,
} from 'lucide-react';
import { HERO_IMAGE_URL, SECTORS } from '../data/curriculum';
import {
  CERTIFICATE_SEAL_URL,
  PODCAST_STUDIO_IMAGE_URL,
  RESCUED_APP_IMAGE_URL,
  SANDBOX_BREAKOUT_IMAGE_URL,
} from '../data/academyExtras';
import { VIDEO_BRIEFINGS } from '../data/videoScripts';
import { PODCAST_EPISODES } from '../data/podcasts';
import {
  getOverallCourseStats,
  getRankForXp,
  getSectorProgress,
} from '../utils/courseEngine';
import type { PlayerProgress, SectorId } from '../types/course';
import { SectorArtwork } from './SectorArtwork';

interface HomeViewProps {
  progress: PlayerProgress;
  onStartCourse: () => void;
  onOpenSector: (sectorId: SectorId) => void;
  onOpenLabs: (sectorId?: SectorId) => void;
  onOpenMap: () => void;
  onOpenStandards: (
    tab?: 'crosswalk' | 'videos' | 'podcasts' | 'breaches' | 'glossary' | 'certification',
  ) => void;
}

export function HomeView({
  progress,
  onStartCourse,
  onOpenSector,
  onOpenLabs,
  onOpenMap,
  onOpenStandards,
}: HomeViewProps) {
  const rank = getRankForXp(progress.xp);
  const stats = getOverallCourseStats(SECTORS, progress);
  const hasStarted = progress.xp > 0 || progress.completedLessonIds.length > 0;

  return (
    <div className="animate-soft-in">
      {/* Cinematic Hacker Scenery Hero */}
      <section className="relative overflow-hidden border-b border-[#1E2A38]">
        <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 lg:py-16">
          <div className="grid gap-10 lg:grid-cols-[1.08fr_1fr] lg:items-stretch">
            <div className="flex flex-col justify-center">
              <p className="text-xs font-medium text-emerald-400">
                Cybersecurity &amp; Pen-Testing for Vibe Coders
              </p>
              <h1
                className="mt-3 font-display text-4xl font-semibold tracking-tight text-slate-50 sm:text-5xl leading-[1.08]"
                style={{ textWrap: 'balance' }}
              >
                Hack your own apps before attackers do.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300">
                Master full-stack security through seven illustrated hacker districts, animated video briefings, attack-flow diagrams, hands-on labs, and a Capstone Certificate aligned with ISO/IEC 27001:2022, CISSP, CISA, and OWASP (2025).
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onStartCourse}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-3 text-sm font-semibold text-[#062016] hover:bg-emerald-400 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                >
                  {hasStarted ? 'Continue Course' : 'Start Course'}
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenStandards('videos')}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#2C3C50] bg-[#111720] px-5 py-3 text-sm font-medium text-slate-200 hover:border-slate-400 hover:text-white whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                >
                  <Film className="h-4 w-4 text-emerald-400" />
                  Watch Video Briefings
                </button>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400 whitespace-nowrap">
                <span>7 districts</span>
                <span aria-hidden="true">·</span>
                <span>{VIDEO_BRIEFINGS.length} video briefings</span>
                <span aria-hidden="true">·</span>
                <span>{PODCAST_EPISODES.length} podcasts</span>
                <span aria-hidden="true">·</span>
                <span>2026 AI breaches</span>
                <span aria-hidden="true">·</span>
                <span>Certificate</span>
              </div>
            </div>

            {/* Hero photograph with measured scrim */}
            <div className="relative min-h-[280px] overflow-hidden rounded-2xl border border-[#233040] bg-[#111720] lg:h-full">
              <img
                src={HERO_IMAGE_URL}
                alt="Dark obsidian cybersecurity research room overlooking a rainy midnight skyline"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A0E13]/85 via-[#0A0E13]/25 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6">
                <p className="text-xs font-medium text-emerald-300">
                  Command Center · Level {rank.level}
                </p>
                <p className="mt-1 font-display text-lg font-semibold text-white">
                  {rank.title}
                </p>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                  <div
                    className="h-full rounded-full bg-emerald-400 transition-all duration-300"
                    style={{ width: `${Math.max(4, rank.progressPct)}%` }}
                  />
                </div>
                <div className="mt-2 flex items-center justify-between text-xs text-slate-300 tabular-nums font-mono">
                  <span>{progress.xp.toLocaleString()} XP</span>
                  <span>
                    {rank.nextXp ? `Next rank: ${rank.nextXp.toLocaleString()} XP` : 'Max rank reached'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Full-width 4-column progression strip */}
      <section className="border-b border-[#1E2A38] bg-[#0D131B]">
        <div className="mx-auto grid max-w-6xl grid-cols-2 divide-y divide-[#1E2A38] sm:grid-cols-4 sm:divide-y-0 sm:divide-x px-5 sm:px-8">
          <div className="py-5 sm:px-6 sm:first:pl-0">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Shield className="h-3.5 w-3.5 text-emerald-400" />
              <span>Course Progress</span>
            </div>
            <div className="mt-1.5 font-display text-2xl font-semibold text-slate-100 tabular-nums">
              {stats.overallPercent}%
            </div>
            <div className="mt-0.5 text-xs text-slate-500 tabular-nums">
              {stats.completedLessons} of {stats.totalLessons} lessons
            </div>
          </div>

          <div className="py-5 pl-5 sm:px-6">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Award className="h-3.5 w-3.5 text-amber-400" />
              <span>Badges Earned</span>
            </div>
            <div className="mt-1.5 font-display text-2xl font-semibold text-slate-100 tabular-nums">
              {progress.passedQuizSectorIds.length} / {SECTORS.length}
            </div>
            <div className="mt-0.5 text-xs text-slate-500">
              Sector checkpoints
            </div>
          </div>

          <div className="py-5 sm:px-6">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <CheckCircle2 className="h-3.5 w-3.5 text-sky-400" />
              <span>Labs Verified</span>
            </div>
            <div className="mt-1.5 font-display text-2xl font-semibold text-slate-100 tabular-nums">
              {stats.completedLabs} / {stats.totalLabs}
            </div>
            <div className="mt-0.5 text-xs text-slate-500">
              Exploit &amp; patch sandboxes
            </div>
          </div>

          <div className="py-5 pl-5 sm:px-6 sm:pr-0">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Flame className="h-3.5 w-3.5 text-orange-400" />
              <span>Daily Streak</span>
            </div>
            <div className="mt-1.5 font-display text-2xl font-semibold text-slate-100 tabular-nums">
              {progress.streakDays} {progress.streakDays === 1 ? 'day' : 'days'}
            </div>
            <div className="mt-0.5 text-xs text-slate-500">
              Saved locally
            </div>
          </div>
        </div>
      </section>

      {/* Curriculum Sectors Grid */}
      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-emerald-400">Full Learning Path</p>
            <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-100 sm:text-3xl">
              Seven Districts of App Security
            </h2>
          </div>
          <button
            type="button"
            onClick={onOpenMap}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 hover:text-emerald-300 cursor-pointer self-start sm:self-auto"
          >
            View interactive world map
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {SECTORS.slice(0, 6).map((sector) => {
            const sp = getSectorProgress(sector, progress);
            return (
              <article
                key={sector.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-[#233040] bg-[#111720] transition-colors hover:border-emerald-500/50"
              >
                <div className="relative aspect-[16/9] overflow-hidden bg-[#0A0E13]">
                  <SectorArtwork
                    sector={sector}
                    className="transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111720] via-transparent to-transparent" />
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span className="font-mono tabular-nums text-emerald-400">
                      {sector.number}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{sector.districtName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{sector.difficulty}</span>
                  </div>

                  <h3 className="mt-2 font-display text-xl font-semibold text-slate-100">
                    {sector.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    {sector.subtitle}
                  </p>

                  <div className="mt-auto pt-5">
                    <div className="flex items-center justify-between text-xs text-slate-400 tabular-nums">
                      <span>
                        {sp.completedLessons}/{sp.totalLessons} lessons
                        {sp.labCompleted ? ' · Lab done' : ''}
                      </span>
                      <span>{sp.percent}%</span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#0A0E13]">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                        style={{ width: `${sp.percent}%` }}
                      />
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenSector(sector.id)}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-400 hover:text-emerald-300 cursor-pointer"
                      >
                        {sp.completedLessons > 0 ? 'Resume sector' : 'Enter sector'}
                        <ArrowRight className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenLabs(sector.id)}
                        className="text-xs font-medium text-slate-400 hover:text-slate-200 cursor-pointer"
                      >
                        Open lab
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Sector 07 Featured Horizontal Card (Governance & ISO 27001) */}
        {SECTORS[6] && (() => {
          const gov = SECTORS[6];
          const sp = getSectorProgress(gov, progress);
          return (
            <article className="mt-6 group overflow-hidden rounded-xl border border-amber-500/35 bg-[#111720] grid lg:grid-cols-[1.05fr_1.4fr] transition-colors hover:border-amber-400/60">
              <div className="relative aspect-[16/9] lg:aspect-auto lg:min-h-[240px] overflow-hidden bg-[#0A0E13]">
                <SectorArtwork
                  sector={gov}
                  className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-transparent via-transparent to-[#111720]" />
              </div>
              <div className="p-6 sm:p-8 flex flex-col justify-center">
                <div className="flex flex-wrap items-center gap-2 text-xs text-amber-300">
                  <span className="font-mono tabular-nums">{gov.number}</span>
                  <span aria-hidden="true">·</span>
                  <span>{gov.districtName}</span>
                  <span aria-hidden="true">·</span>
                  <span>ISO/IEC 27001 · CISSP · CISA</span>
                </div>
                <h3 className="mt-2 font-display text-2xl font-semibold text-slate-100">
                  {gov.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300 max-w-xl">
                  {gov.subtitle}
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-slate-400 tabular-nums">
                  <span>{sp.completedLessons}/{sp.totalLessons} lessons</span>
                  <span aria-hidden="true">·</span>
                  <span>{sp.percent}% complete</span>
                  {sp.labCompleted && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-emerald-300">Control Mapper lab done</span>
                    </>
                  )}
                </div>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenSector(gov.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-semibold text-[#1B1406] hover:bg-amber-400 cursor-pointer"
                  >
                    {sp.completedLessons > 0 ? 'Resume Compliance Spire' : 'Enter Compliance Spire'}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenLabs(gov.id)}
                    className="rounded-lg border border-[#2C3C50] bg-[#0A0E13] px-4 py-2.5 text-xs font-medium text-slate-200 hover:border-slate-400 cursor-pointer"
                  >
                    Open Control Mapper Lab
                  </button>
                </div>
              </div>
            </article>
          );
        })()}
      </section>

      {/* New: After Hours AppSec Podcasts & 2026 AI Breaches / Sandbox Escapes */}
      <section className="mx-auto max-w-6xl px-5 pb-14 sm:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          <article className="group relative overflow-hidden rounded-2xl border border-[#233040] bg-[#111720] flex flex-col justify-between transition-colors hover:border-emerald-500/50">
            <div className="relative aspect-[16/9] overflow-hidden bg-[#0A0E13]">
              <img
                src={PODCAST_STUDIO_IMAGE_URL}
                alt="Late-night cybersecurity podcast studio booth with two condenser microphones"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111720] via-[#111720]/30 to-transparent" />
            </div>
            <div className="p-6 space-y-3">
              <div className="flex items-center gap-2 text-xs font-medium text-emerald-400">
                <Headphones className="h-3.5 w-3.5" />
                <span>After Hours AppSec · {PODCAST_EPISODES.length} Episodes</span>
              </div>
              <h3 className="font-display text-xl font-semibold text-slate-100">
                Casual Dual-Host Security Podcasts
              </h3>
              <p className="text-sm leading-relaxed text-slate-400">
                Listen to Maya and Devon swap real founder horror stories, break down Cursor &amp; Supabase leaks in plain English, and narrate with distinct flowing voices.
              </p>
              <button
                type="button"
                onClick={() => onOpenStandards('podcasts')}
                className="inline-flex items-center gap-1.5 pt-1 text-sm font-medium text-emerald-400 hover:text-emerald-300 cursor-pointer"
              >
                Open Podcast Studio
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </article>

          <article className="group relative overflow-hidden rounded-2xl border border-[#233040] bg-[#111720] flex flex-col justify-between transition-colors hover:border-amber-400/50">
            <div className="relative aspect-[16/9] overflow-hidden bg-[#0A0E13]">
              <img
                src={SANDBOX_BREAKOUT_IMAGE_URL}
                alt="AI agent glass sandbox cube with amber threads escaping through a proxy conduit"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111720] via-[#111720]/30 to-transparent" />
            </div>
            <div className="p-6 space-y-3">
              <div className="flex items-center gap-2 text-xs font-medium text-amber-300">
                <ShieldAlert className="h-3.5 w-3.5" />
                <span>2025–2026 Intelligence · Interactive Diagram</span>
              </div>
              <h3 className="font-display text-xl font-semibold text-slate-100">
                AI Breaches &amp; Sandbox Breakouts
              </h3>
              <p className="text-sm leading-relaxed text-slate-400">
                Explore verified 2025–2026 incidents—CVE-2026-82533, Trust Handoff hooks, ReLeak, MCPoison—and step through how agents escape Docker boxes vs. microVMs.
              </p>
              <button
                type="button"
                onClick={() => onOpenStandards('breaches')}
                className="inline-flex items-center gap-1.5 pt-1 text-sm font-medium text-amber-300 hover:text-amber-200 cursor-pointer"
              >
                Explore 2026 Casebook
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* Standards Alignment, Video Library & Practitioner Certificate Spotlight */}
      <section className="border-t border-[#1E2A38] bg-[#0D131B]">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
          <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr] items-center">
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <img
                  src={CERTIFICATE_SEAL_URL}
                  alt="VibeShield Academy hexagonal obsidian and gold certification emblem"
                  referrerPolicy="no-referrer"
                  className="h-14 w-14 rounded-full object-cover border border-[#B5985A]/60 shrink-0"
                />
                <div>
                  <p className="text-xs font-medium text-amber-300">
                    Shareable Academy Credential
                  </p>
                  <h2 className="font-display text-2xl font-semibold text-slate-100 sm:text-3xl">
                    Built to Standards. Ready to Share.
                  </h2>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-slate-300 max-w-xl">
                Every lesson, video briefing, and exploit-and-patch lab maps directly to <strong className="text-slate-100">ISO/IEC 27001:2022 Annex A</strong>, <strong className="text-slate-100">CISSP (2024) 8 domains</strong>, <strong className="text-slate-100">CISA (2024) 5 domains</strong>, and <strong className="text-slate-100">OWASP Web &amp; LLM Top 10 (2025)</strong>. Pass the 10-question Capstone Exam to generate your printable Practitioner Certificate.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenStandards('certification')}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-[#062016] hover:bg-emerald-400 cursor-pointer"
                >
                  <Award className="h-4 w-4" />
                  Preview Certificate &amp; Exam
                </button>
                <button
                  type="button"
                  onClick={() => onOpenStandards('crosswalk')}
                  className="rounded-lg border border-[#2C3C50] bg-[#111720] px-4 py-2.5 text-sm font-medium text-slate-200 hover:border-slate-400 cursor-pointer"
                >
                  Explore Standards Matrix
                </button>
                <button
                  type="button"
                  onClick={() => onOpenStandards('glossary')}
                  className="text-xs font-medium text-sky-400 hover:text-sky-300 cursor-pointer ml-1"
                >
                  Beginner Glossary →
                </button>
              </div>
              <p className="text-[11px] text-slate-500 max-w-lg">
                Independent academy course certificate aligned with industry framework concepts—not an accredited ISC², ISACA, or ISO certification exam.
              </p>
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-[#233040] bg-[#0A0E13] aspect-[16/9]">
              <img
                src={RESCUED_APP_IMAGE_URL}
                alt="Emerald geodesic security shield protecting a modern web application from incoming amber attack vectors"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A0E13]/80 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-200">
                <span className="font-medium">Hardened Production Blueprint</span>
                <span className="font-mono text-emerald-300">
                  {VIDEO_BRIEFINGS.length} videos · {PODCAST_EPISODES.length} podcasts · PDF cert
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
