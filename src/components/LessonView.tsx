import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Film,
  Lightbulb,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { getLessonById, getNextLesson, SECTORS } from '../data/curriculum';
import { RESCUE_STORIES } from '../data/academyExtras';
import { STANDARDS_CROSSWALK } from '../data/standards';
import { VIDEO_BRIEFINGS } from '../data/videoScripts';
import type { PlayerProgress, SectorId } from '../types/course';
import { AttackFlowDiagram } from './AttackFlowDiagram';
import { CodeComparison } from './CodeComparison';
import { QuizBossPanel } from './QuizBossPanel';
import { SectorArtwork } from './SectorArtwork';
import { VideoBriefingPlayer } from './VideoBriefingPlayer';

interface LessonViewProps {
  lessonId: string;
  progress: PlayerProgress;
  onSelectLesson: (sectorId: SectorId, lessonId: string) => void;
  onCompleteLesson: (lessonId: string, xp: number) => void;
  onCompleteVideo: (videoId: string) => void;
  onOpenLab: (sectorId: SectorId) => void;
  onOpenStandards: (
    tab?: 'crosswalk' | 'videos' | 'podcasts' | 'breaches' | 'glossary' | 'certification',
  ) => void;
  onPassQuiz: (sectorId: SectorId, totalXp: number) => void;
  onBackToMap: () => void;
}

export function LessonView({
  lessonId,
  progress,
  onSelectLesson,
  onCompleteLesson,
  onCompleteVideo,
  onOpenLab,
  onOpenStandards,
  onPassQuiz,
  onBackToMap,
}: LessonViewProps) {
  const [promptCopied, setPromptCopied] = useState(false);
  const [showVideo, setShowVideo] = useState(false);
  const { sector, lesson } = getLessonById(lessonId);
  const nextItem = getNextLesson(lesson.id);
  const isCompleted = progress.completedLessonIds.includes(lesson.id);
  const quizPassed = progress.passedQuizSectorIds.includes(sector.id);
  const showQuizBoss = lesson.order === sector.lessons.length;
  const sectorVideo = VIDEO_BRIEFINGS.find((v) => v.sectorId === sector.id);
  const rescueStory = RESCUE_STORIES.find((r) => r.sectorId === sector.id);
  const sectorControls = STANDARDS_CROSSWALK.filter((r) => r.sectorId === sector.id).slice(0, 2);

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(lesson.vibePrompt);
      setPromptCopied(true);
      window.setTimeout(() => setPromptCopied(false), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10 animate-soft-in">
      {/* Breadcrumb back */}
      <button
        type="button"
        onClick={onBackToMap}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-slate-100 cursor-pointer transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to World Map
      </button>

      <div className="mt-5 grid gap-8 lg:grid-cols-[260px_1fr] items-start">
        {/* Compact Course Outline Sidebar */}
        <aside className="rounded-xl border border-[#233040] bg-[#111720] p-4 space-y-5 lg:sticky lg:top-24">
          {SECTORS.map((sec) => {
            const isCurrentSector = sec.id === sector.id;
            return (
              <div key={sec.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span
                    className={`font-medium ${
                      isCurrentSector ? 'text-emerald-300' : 'text-slate-400'
                    }`}
                  >
                    {sec.number}. {sec.title}
                  </span>
                </div>
                {sec.lessons.map((item) => {
                  const active = item.id === lesson.id;
                  const done = progress.completedLessonIds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectLesson(sec.id, item.id)}
                      className={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                        active
                          ? 'bg-emerald-500/15 text-emerald-200 font-medium'
                          : 'text-slate-400 hover:bg-[#17202B] hover:text-slate-200'
                      }`}
                    >
                      <span className="truncate">{item.title}</span>
                      {done && (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </aside>

        {/* Main Illustrative Lesson Column */}
        <div className="min-w-0 space-y-7">
          {/* Atmospheric Sector Banner */}
          <div className="relative overflow-hidden rounded-2xl border border-[#233040] bg-[#111720]">
            <div className="relative aspect-[21/7] min-h-[160px] w-full overflow-hidden">
              <SectorArtwork sector={sector} />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A0E13] via-[#0A0E13]/55 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-7">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
                  <span className="font-mono text-emerald-400">Sector {sector.number}</span>
                  <span aria-hidden="true">·</span>
                  <span>{sector.districtName}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{lesson.durationMin} min</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums text-emerald-300">+{lesson.xpReward} XP</span>
                </div>
                <h1 className="mt-2 font-display text-2xl font-semibold text-white sm:text-3xl">
                  {lesson.title}
                </h1>
                <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
                  {lesson.subtitle}
                </p>
              </div>
            </div>
          </div>

          {/* Video Briefing Toggle & Standards Alignment Line */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#233040] bg-[#111720] px-5 py-3.5">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-300">
              <ShieldCheck className="h-4 w-4 text-amber-400 shrink-0" />
              {sectorControls.map((ctrl, idx) => (
                <span key={ctrl.id} className="inline-flex items-center gap-1.5">
                  {idx > 0 && <span className="text-slate-600" aria-hidden="true">·</span>}
                  <span className="font-mono text-amber-300">{ctrl.iso27001}</span>
                  <span className="text-slate-400">{ctrl.owaspRef}</span>
                </span>
              ))}
              <button
                type="button"
                onClick={() => onOpenStandards('crosswalk')}
                className="ml-1 text-sky-400 hover:text-sky-300 font-medium cursor-pointer"
              >
                Full crosswalk →
              </button>
            </div>

            {sectorVideo && (
              <button
                type="button"
                onClick={() => setShowVideo((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                  showVideo
                    ? 'border border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                    : 'bg-emerald-500 text-[#062016] hover:bg-emerald-400'
                }`}
              >
                <Film className="h-3.5 w-3.5" />
                {showVideo
                  ? 'Hide Video Briefing'
                  : `Watch Video Briefing (${sectorVideo.durationLabel})`}
              </button>
            )}
          </div>

          {showVideo && sectorVideo && (
            <VideoBriefingPlayer
              video={sectorVideo}
              watched={progress.watchedVideoIds.includes(sectorVideo.id)}
              onCompleteVideo={onCompleteVideo}
            />
          )}

          {/* Vibe-Coder Rescue Story */}
          {rescueStory && (
            <section className="rounded-xl border border-amber-500/30 bg-[#18140C]/80 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-medium text-amber-300">
                  Real-World Rescue Story · {rescueStory.headline}
                </span>
                <span className="font-mono text-amber-200/85 tabular-nums">
                  {rescueStory.costOrImpact}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {rescueStory.whatHappened}
              </p>
              <p className="mt-2 text-xs font-medium text-emerald-300">
                One-line fix: {rescueStory.oneLineFix}
              </p>
            </section>
          )}

          {/* Mental Model Analogy */}
          <section className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-[#233040] bg-[#111720] p-5">
              <div className="flex items-center gap-2 text-xs font-medium text-sky-400">
                <Lightbulb className="h-4 w-4" />
                Mental Model
              </div>
              <h2 className="mt-2 font-display text-lg font-semibold text-slate-100">
                {lesson.analogy.headline}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {lesson.analogy.comparison}
              </p>
            </div>

            <div className="rounded-xl border border-[#233040] bg-[#111720] p-5">
              <div className="text-xs font-medium text-amber-400">
                Why Vibe-Coded Apps Hit This
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {lesson.analogy.vibeCodingRisk}
              </p>
            </div>
          </section>

          {/* Interactive SVG Attack vs Defense Diagram */}
          <AttackFlowDiagram diagram={lesson.diagram} />

          {/* Vulnerable vs Patched Code Diff */}
          <section className="space-y-3">
            <div>
              <h2 className="font-display text-xl font-semibold text-slate-100">
                Vulnerable vs. Patched Code
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Compare the exact line where the weakness opens against the production-safe fix.
              </p>
            </div>
            <CodeComparison
              vulnerable={lesson.vulnerableCode}
              patched={lesson.patchedCode}
            />
          </section>

          {/* Key Takeaways + Copyable Vibe-Coding Prompt */}
          <section className="grid gap-5 lg:grid-cols-[1fr_1.1fr]">
            <div className="rounded-xl border border-[#233040] bg-[#111720] p-5">
              <h3 className="font-display text-base font-semibold text-slate-100">
                Key Takeaways
              </h3>
              <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-300">
                {lesson.keyTakeaways.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-1 font-mono text-xs text-emerald-400 shrink-0 tabular-nums">
                      0{idx + 1}.
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-emerald-500/30 bg-[#0D1A16] p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-emerald-300">
                    Copy-Paste Prompt for Your Own App
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyPrompt}
                    className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/40 bg-[#0A0E13] px-2.5 py-1 text-xs font-medium text-emerald-200 hover:bg-emerald-500/15 cursor-pointer"
                  >
                    {promptCopied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    {promptCopied ? 'Copied' : 'Copy prompt'}
                  </button>
                </div>
                <p className="mt-3 font-mono text-xs leading-relaxed text-emerald-50/90">
                  &ldquo;{lesson.vibePrompt}&rdquo;
                </p>
              </div>
              <p className="mt-4 text-xs text-emerald-200/70">
                Paste this into your AI coding assistant when auditing your own repository.
              </p>
            </div>
          </section>

          {/* Complete Lesson & Navigation Actions */}
          <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#233040] bg-[#111720] p-5">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onCompleteLesson(lesson.id, lesson.xpReward)}
                className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold cursor-pointer transition-colors ${
                  isCompleted
                    ? 'border border-emerald-500/50 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/20'
                    : 'bg-emerald-500 text-[#062016] hover:bg-emerald-400'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                {isCompleted ? 'Lesson Completed' : `Complete Lesson (+${lesson.xpReward} XP)`}
              </button>

              <button
                type="button"
                onClick={() => onOpenLab(sector.id)}
                className="inline-flex items-center gap-2 rounded-lg border border-[#233040] bg-[#0A0E13] px-4 py-2.5 text-sm font-medium text-slate-200 hover:border-slate-500 cursor-pointer"
              >
                <Terminal className="h-4 w-4" />
                Open Sector Lab
              </button>
            </div>

            {nextItem && (
              <button
                type="button"
                onClick={() => onSelectLesson(nextItem.sector.id, nextItem.lesson.id)}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-400 hover:text-emerald-300 cursor-pointer"
              >
                Next: {nextItem.lesson.title}
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </section>

          {/* Sector Quiz Boss shown on final lesson of sector */}
          {showQuizBoss && (
            <QuizBossPanel
              sector={sector}
              alreadyPassed={quizPassed}
              onPassQuiz={onPassQuiz}
            />
          )}
        </div>
      </div>
    </div>
  );
}
