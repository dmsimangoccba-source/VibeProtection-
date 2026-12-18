import { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Film,
  Headphones,
  Printer,
  Search,
  Share2,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  CAPSTONE_EXAM,
  CISA_DOMAINS,
  CISSP_DOMAINS,
  OWASP_LLM_2025,
  OWASP_WEB_2025,
  STANDARDS_CROSSWALK,
} from '../data/standards';
import { CERTIFICATE_SEAL_URL, GLOSSARY_TERMS } from '../data/academyExtras';
import { VIDEO_BRIEFINGS } from '../data/videoScripts';
import { PODCAST_EPISODES } from '../data/podcasts';
import { SECTORS } from '../data/curriculum';
import { computeCertificateId, evaluateCapstoneScore } from '../utils/courseEngine';
import type { CertificateRecord, PlayerProgress, SectorId } from '../types/course';
import { VideoBriefingPlayer } from './VideoBriefingPlayer';
import { PodcastPlayer } from './PodcastPlayer';
import { BreachesAndSandboxView } from './BreachesAndSandboxView';

export type StandardsTab =
  | 'crosswalk'
  | 'videos'
  | 'podcasts'
  | 'breaches'
  | 'glossary'
  | 'certification';

interface StandardsHubViewProps {
  initialTab?: StandardsTab;
  progress: PlayerProgress;
  onCompleteVideo: (videoId: string) => void;
  onCompletePodcast: (episodeId: string) => void;
  onUpdateLearnerName: (name: string) => void;
  onIssueCertificate: (record: CertificateRecord, examXp: number) => void;
  onOpenSector: (sectorId: SectorId) => void;
}

export function StandardsHubView({
  initialTab = 'crosswalk',
  progress,
  onCompleteVideo,
  onCompletePodcast,
  onUpdateLearnerName,
  onIssueCertificate,
  onOpenSector,
}: StandardsHubViewProps) {
  const [tab, setTab] = useState<StandardsTab>(initialTab);
  const [crosswalkQuery, setCrosswalkQuery] = useState('');
  const [glossaryQuery, setGlossaryQuery] = useState('');
  const [selectedVideoId, setSelectedVideoId] = useState(VIDEO_BRIEFINGS[0].id);

  // Capstone Exam state
  const [examAnswers, setExamAnswers] = useState<Record<string, string>>({});
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [previewSample, setPreviewSample] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const filteredCrosswalk = useMemo(() => {
    const q = crosswalkQuery.trim().toLowerCase();
    if (!q) return STANDARDS_CROSSWALK;
    return STANDARDS_CROSSWALK.filter(
      (r) =>
        r.topic.toLowerCase().includes(q) ||
        r.iso27001.toLowerCase().includes(q) ||
        r.isoTitle.toLowerCase().includes(q) ||
        r.cisspDomain.toLowerCase().includes(q) ||
        r.cisaDomain.toLowerCase().includes(q) ||
        r.owaspRef.toLowerCase().includes(q) ||
        r.vibeCodingRisk.toLowerCase().includes(q),
    );
  }, [crosswalkQuery]);

  const filteredGlossary = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    if (!q) return GLOSSARY_TERMS;
    return GLOSSARY_TERMS.filter(
      (g) =>
        g.term.toLowerCase().includes(q) ||
        g.plainEnglish.toLowerCase().includes(q) ||
        g.example.toLowerCase().includes(q),
    );
  }, [glossaryQuery]);

  const selectedVideo =
    VIDEO_BRIEFINGS.find((v) => v.id === selectedVideoId) ?? VIDEO_BRIEFINGS[0];

  const examScore = evaluateCapstoneScore(CAPSTONE_EXAM, examAnswers);
  const answeredCount = Object.keys(examAnswers).length;
  const activeCertificate: CertificateRecord | null = progress.certificate
    ? progress.certificate
    : previewSample
      ? {
          learnerName: progress.learnerName.trim() || 'Alex Rivera',
          issuedDate: new Date().toISOString().slice(0, 10),
          scorePercent: 90,
          certificateId: computeCertificateId(
            progress.learnerName.trim() || 'Alex Rivera',
            new Date().toISOString().slice(0, 10),
            90,
          ),
        }
      : null;

  const handleSubmitExam = () => {
    setExamSubmitted(true);
    if (examScore.passed) {
      const issuedDate = new Date().toISOString().slice(0, 10);
      const name = progress.learnerName.trim() || 'VibeShield Graduate';
      const certId = computeCertificateId(name, issuedDate, examScore.percent);
      onIssueCertificate(
        {
          learnerName: name,
          issuedDate,
          scorePercent: examScore.percent,
          certificateId: certId,
        },
        400,
      );
      setPreviewSample(false);
    }
  };

  const handleCopySharePost = async () => {
    const cert = activeCertificate;
    if (!cert) return;
    const text = `I completed the VibeShield Academy cybersecurity & secure vibe-coding curriculum (${cert.scorePercent}% Capstone Exam score, ID: ${cert.certificateId}). Covered OWASP Top 10 (2025), OWASP LLM Top 10 (2025), ISO/IEC 27001:2022 Annex A controls, and CISSP/CISA (2024) domain concepts with hands-on exploit-and-patch labs.`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-12 space-y-8 animate-soft-in">
      <div className="no-print space-y-5">
        <div>
          <p className="text-xs font-medium text-amber-400">
            Industry Alignment &amp; Certification
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-slate-100 sm:text-4xl">
            Standards, Videos &amp; Certificate
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">
            Watch visual briefings, look up beginner terms, trace every vibe-coding safeguard to ISO/IEC 27001:2022, CISSP, CISA, and OWASP (2025), and earn your printable Practitioner Certificate.
          </p>
        </div>

        <div className="inline-flex flex-wrap gap-1.5 rounded-xl border border-[#233040] bg-[#111720] p-1" role="tablist" aria-label="Standards hub sections">
          {(
            [
              { id: 'crosswalk', label: 'Crosswalk', icon: ShieldCheck },
              { id: 'videos', label: 'Videos', icon: Film },
              { id: 'podcasts', label: 'Podcasts', icon: Headphones },
              { id: 'breaches', label: '2026 Breaches', icon: ShieldAlert },
              { id: 'glossary', label: 'Glossary', icon: BookOpen },
              { id: 'certification', label: 'Certificate', icon: Award },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                  active
                    ? 'bg-emerald-500 text-[#062016] font-semibold'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: STANDARDS CROSSWALK */}
      {tab === 'crosswalk' && (
        <div className="space-y-8 animate-soft-in">
          {/* Domain weight bars: CISSP (2024) + CISA (2024) */}
          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-xl border border-[#233040] bg-[#111720] p-6 space-y-4">
              <div>
                <p className="text-xs font-medium text-sky-400">ISC2 Official Outline (April 2024)</p>
                <h2 className="mt-1 font-display text-xl font-semibold text-slate-100">
                  CISSP — 8 Domains
                </h2>
              </div>
              <div className="space-y-3">
                {CISSP_DOMAINS.map((d) => (
                  <div key={d.num} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-slate-200">
                        {d.num}. {d.name}
                      </span>
                      <span className="font-mono tabular-nums text-sky-300 shrink-0">
                        {d.weight}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#0A0E13] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-sky-500/80"
                        style={{ width: `${(d.weight / 18) * 100}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-slate-500">{d.summary}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl border border-[#233040] bg-[#111720] p-6 space-y-4">
              <div>
                <p className="text-xs font-medium text-amber-400">ISACA Official Outline (August 2024)</p>
                <h2 className="mt-1 font-display text-xl font-semibold text-slate-100">
                  CISA — 5 Domains
                </h2>
              </div>
              <div className="space-y-4">
                {CISA_DOMAINS.map((d) => (
                  <div key={d.num} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-slate-200">
                        D{d.num}. {d.name}
                      </span>
                      <span className="font-mono tabular-nums text-amber-300 shrink-0">
                        {d.weight}%
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#0A0E13] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-amber-500/85"
                        style={{ width: `${(d.weight / 28) * 100}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-slate-500">{d.summary}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 border-t border-[#1E2A38] pt-4 text-xs leading-relaxed text-slate-400">
                Note: VibeShield Academy aligns curriculum topics with ISO/IEC 27001:2022 Annex A, CISSP, CISA, and OWASP (2025) frameworks for practical skill building. It is an independent academy course, not an accredited certification body exam.
              </div>
            </section>
          </div>

          {/* OWASP 2025 Web & LLM side by side */}
          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-xl border border-[#233040] bg-[#111720] p-6 space-y-3">
              <h3 className="font-display text-lg font-semibold text-slate-100">
                OWASP Top 10 (2025) — Web Applications
              </h3>
              <div className="divide-y divide-[#1E2A38]">
                {OWASP_WEB_2025.map((row) => (
                  <div key={row.code} className="flex items-center justify-between gap-3 py-2 text-xs">
                    <div className="min-w-0">
                      <span className="font-mono text-emerald-400 mr-2">{row.code}</span>
                      <span className="text-slate-200">{row.title}</span>
                    </div>
                    <span className="font-mono text-[11px] text-slate-500 shrink-0 tabular-nums">
                      Sectors {row.sectors}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl border border-[#233040] bg-[#111720] p-6 space-y-3">
              <h3 className="font-display text-lg font-semibold text-slate-100">
                OWASP Top 10 for LLM Apps (2025)
              </h3>
              <div className="divide-y divide-[#1E2A38]">
                {OWASP_LLM_2025.map((row) => (
                  <div key={row.code} className="flex items-center gap-3 py-2 text-xs">
                    <span className="font-mono text-sky-400 shrink-0">{row.code}</span>
                    <span className="text-slate-200">{row.title}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Filterable Control Matrix */}
          <section className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="font-display text-xl font-semibold text-slate-100">
                ISO/IEC 27001:2022 Annex A Control Crosswalk
              </h2>
              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={crosswalkQuery}
                  onChange={(e) => setCrosswalkQuery(e.target.value)}
                  placeholder="Filter A.8.28, IDOR, OWASP..."
                  aria-label="Filter standards crosswalk"
                  className="w-full rounded-lg border border-[#233040] bg-[#0A0E13] py-2 pl-9 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[#233040] bg-[#111720]">
              <table className="w-full min-w-[780px] text-left text-xs">
                <thead className="border-b border-[#1E2A38] bg-[#0D131B] text-slate-400">
                  <tr>
                    <th className="px-4 py-3 font-medium">Topic / App Risk</th>
                    <th className="px-4 py-3 font-medium">ISO 27001:2022</th>
                    <th className="px-4 py-3 font-medium">CISSP (2024)</th>
                    <th className="px-4 py-3 font-medium">CISA (2024)</th>
                    <th className="px-4 py-3 font-medium">OWASP (2025)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E2A38]">
                  {filteredCrosswalk.map((row) => (
                    <tr key={row.id} className="hover:bg-[#151E2A] transition-colors">
                      <td className="px-4 py-3.5 max-w-[260px]">
                        <button
                          type="button"
                          onClick={() => onOpenSector(row.sectorId)}
                          className="font-semibold text-slate-100 hover:text-emerald-300 cursor-pointer text-left"
                        >
                          {row.topic}
                        </button>
                        <div className="mt-0.5 text-[11px] text-slate-400">
                          {row.vibeCodingRisk}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="font-mono font-semibold text-amber-300">{row.iso27001}</span>
                        <div className="mt-0.5 text-[11px] text-slate-400">{row.isoTitle}</div>
                      </td>
                      <td className="px-4 py-3.5 text-slate-300">{row.cisspDomain}</td>
                      <td className="px-4 py-3.5 text-slate-300">{row.cisaDomain}</td>
                      <td className="px-4 py-3.5 font-mono text-emerald-300">{row.owaspRef}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: ANIMATED VIDEO BRIEFING LIBRARY */}
      {tab === 'videos' && (
        <div className="space-y-6 animate-soft-in">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span>
              Interactive animated motion briefings with optional voiceover narration, captions, and transcripts.
            </span>
            <span className="tabular-nums text-emerald-400">
              Watched: {progress.watchedVideoIds.length} / {VIDEO_BRIEFINGS.length} (+60 XP each)
            </span>
          </div>

          <VideoBriefingPlayer
            video={selectedVideo}
            watched={progress.watchedVideoIds.includes(selectedVideo.id)}
            onCompleteVideo={onCompleteVideo}
          />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VIDEO_BRIEFINGS.map((vid) => {
              const active = vid.id === selectedVideo.id;
              const isWatched = progress.watchedVideoIds.includes(vid.id);
              const sec = SECTORS.find((s) => s.id === vid.sectorId);
              return (
                <button
                  key={vid.id}
                  type="button"
                  onClick={() => setSelectedVideoId(vid.id)}
                  className={`flex flex-col overflow-hidden rounded-xl border text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-emerald-500/60 bg-emerald-500/10'
                      : 'border-[#233040] bg-[#111720] hover:border-slate-500'
                  }`}
                >
                  <div className="relative aspect-[16/9] overflow-hidden bg-[#0A0E13]">
                    <img
                      src={vid.imageUrl}
                      alt={vid.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover opacity-80"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#111720] via-transparent to-transparent" />
                    <span className="absolute bottom-2.5 right-3 font-mono text-[11px] font-medium text-slate-100 tabular-nums bg-[#0A0E13]/85 px-2 py-0.5 rounded">
                      {vid.durationLabel}
                    </span>
                  </div>
                  <div className="p-4 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                      <span className="font-mono text-emerald-400">
                        Sector {sec?.number ?? '01'}
                      </span>
                      {isWatched && (
                        <span className="inline-flex items-center gap-1 text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" />
                          Watched
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1.5 font-display text-sm font-semibold text-slate-100">
                      {vid.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                      {vid.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: AFTER HOURS APPSEC PODCASTS */}
      {tab === 'podcasts' && (
        <PodcastPlayer
          episodes={PODCAST_EPISODES}
          listenedIds={progress.listenedPodcastIds}
          onCompletePodcast={onCompletePodcast}
        />
      )}

      {/* TAB 4: 2026 AI BREACHES & SANDBOX BREAKOUTS */}
      {tab === 'breaches' && (
        <BreachesAndSandboxView
          onOpenSector={onOpenSector}
          onWatchSandboxVideo={() => {
            setSelectedVideoId('vid-sandbox');
            setTab('videos');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* TAB 5: PLAIN-ENGLISH BEGINNER GLOSSARY */}
      {tab === 'glossary' && (
        <div className="space-y-6 animate-soft-in">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-400">
              Every cybersecurity acronym translated into everyday builder English with concrete examples.
            </p>
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={glossaryQuery}
                onChange={(e) => setGlossaryQuery(e.target.value)}
                placeholder="Search IDOR, RLS, ISO..."
                aria-label="Search glossary terms"
                className="w-full rounded-lg border border-[#233040] bg-[#0A0E13] py-2 pl-9 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {filteredGlossary.map((entry) => (
              <div
                key={entry.id}
                className="rounded-xl border border-[#233040] bg-[#111720] p-5 flex flex-col justify-between gap-3"
              >
                <div>
                  <h3 className="font-display text-base font-semibold text-slate-100">
                    {entry.term}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                    {entry.plainEnglish}
                  </p>
                  <p className="mt-2 font-mono text-xs text-emerald-300/90 leading-relaxed">
                    Example: {entry.example}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenSector(entry.sectorId)}
                  className="self-start text-xs font-medium text-sky-400 hover:text-sky-300 cursor-pointer"
                >
                  Learn in Sector {SECTORS.find((s) => s.id === entry.sectorId)?.number ?? '01'} →
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: CAPSTONE EXAM & PRINTABLE CERTIFICATE */}
      {tab === 'certification' && (
        <div className="space-y-8 animate-soft-in">
          {/* Learner name + Sample preview controls */}
          <div className="no-print rounded-xl border border-[#233040] bg-[#111720] p-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="flex-1 max-w-md">
              <label htmlFor="cert-name" className="block text-xs font-medium text-slate-300">
                Full Name for Your Certificate
              </label>
              <input
                id="cert-name"
                type="text"
                value={progress.learnerName}
                onChange={(e) => onUpdateLearnerName(e.target.value)}
                placeholder="e.g. Maya Chen"
                className="mt-1.5 w-full rounded-lg border border-[#233040] bg-[#0A0E13] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {!progress.certificate && (
                <button
                  type="button"
                  onClick={() => setPreviewSample((v) => !v)}
                  className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs font-medium text-amber-200 hover:bg-amber-500/20 cursor-pointer"
                >
                  {previewSample ? 'Hide Sample Certificate' : 'Preview Sample Certificate'}
                </button>
              )}
              {activeCertificate && (
                <>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-[#062016] hover:bg-emerald-400 cursor-pointer"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Print / Save PDF
                  </button>
                  <button
                    type="button"
                    onClick={handleCopySharePost}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#233040] bg-[#0A0E13] px-4 py-2.5 text-xs font-medium text-slate-200 hover:border-slate-500 cursor-pointer"
                  >
                    {copiedShare ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Share2 className="h-3.5 w-3.5" />}
                    {copiedShare ? 'Share text copied' : 'Copy LinkedIn Post'}
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Printable Certificate Diploma */}
          {activeCertificate && (
            <div className="print-certificate relative overflow-hidden rounded-2xl border-2 border-[#B5985A]/70 bg-gradient-to-br from-[#0C1219] via-[#101822] to-[#090F14] p-8 sm:p-12 shadow-2xl">
              {!progress.certificate && (
                <div className="no-print mb-4 text-xs font-medium text-amber-300">
                  Sample Preview — Pass the 10-question Capstone Exam below (80%+) to issue your official ID.
                </div>
              )}
              <div className="flex flex-col items-center text-center gap-6">
                <img
                  src={CERTIFICATE_SEAL_URL}
                  alt="VibeShield Academy obsidian and gold certification seal"
                  referrerPolicy="no-referrer"
                  className="h-24 w-24 rounded-full object-cover border border-[#B5985A]/60"
                />

                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#D4B978]">
                    VibeShield Academy · Certificate of Completion
                  </p>
                  <h2 className="mt-3 font-display text-3xl font-semibold text-white sm:text-5xl">
                    {activeCertificate.learnerName}
                  </h2>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300">
                    has successfully completed the <strong className="text-slate-100">Certified Secure Vibe-Coding &amp; App Hardening Practitioner</strong> curriculum, passing hands-on exploit-and-patch simulations and the Capstone Security Exam.
                  </p>
                </div>

                <div className="grid w-full max-w-3xl grid-cols-2 gap-4 border-y border-[#233040] py-5 sm:grid-cols-4 text-xs">
                  <div>
                    <div className="text-slate-500">Certificate ID</div>
                    <div className="mt-1 font-mono font-semibold text-emerald-300 tabular-nums">
                      {activeCertificate.certificateId}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Exam Score</div>
                    <div className="mt-1 font-mono font-semibold text-slate-100 tabular-nums">
                      {activeCertificate.scorePercent}%
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Issued Date</div>
                    <div className="mt-1 font-mono text-slate-200 tabular-nums">
                      {activeCertificate.issuedDate}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Badges Earned</div>
                    <div className="mt-1 font-mono text-slate-200 tabular-nums">
                      {progress.passedQuizSectorIds.length} / {SECTORS.length}
                    </div>
                  </div>
                </div>

                <p className="max-w-2xl text-[11px] leading-relaxed text-slate-400">
                  Curriculum aligned with OWASP Top 10 (2025), OWASP LLM Top 10 (2025), ISO/IEC 27001:2022 Annex A controls, CISSP (2024) 8 domains, and CISA (2024) 5 domains. Independent academy course certificate—not an accredited ISC², ISACA, or ISO certification exam.
                </p>
              </div>
            </div>
          )}

          {/* 10-Question Capstone Exam */}
          <section className="no-print rounded-xl border border-[#233040] bg-[#111720] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-emerald-400">Final Assessment</p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-slate-100">
                  Practitioner Capstone Exam
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Score 80% (8 / 10) or higher to unlock your personalized certificate (+400 XP bonus).
                </p>
              </div>
              {progress.capstoneBestScore > 0 && (
                <div className="text-xs font-medium text-emerald-300 tabular-nums">
                  Best score: {progress.capstoneBestScore}%
                </div>
              )}
            </div>

            <div className="space-y-6">
              {CAPSTONE_EXAM.map((q, idx) => {
                const picked = examAnswers[q.id];
                const isCorrect = picked === q.correctOptionId;
                return (
                  <div
                    key={q.id}
                    className="border-t border-[#1E2A38] pt-5 first:border-t-0 first:pt-0 space-y-3"
                  >
                    <div className="text-xs font-medium text-slate-400">
                      Question {idx + 1} of {CAPSTONE_EXAM.length} · {q.scenarioTitle}
                    </div>
                    <pre className="overflow-x-auto rounded-lg border border-[#1E2A38] bg-[#0A0E13] px-3.5 py-2.5 font-mono text-xs text-slate-200">
                      {q.codeSnippet}
                    </pre>
                    <p className="text-sm font-medium text-slate-100">{q.question}</p>
                    <div className="grid gap-2 sm:grid-cols-3">
                      {q.options.map((opt) => {
                        const isPicked = picked === opt.id;
                        const showCorrect = examSubmitted && opt.id === q.correctOptionId;
                        const showWrong = examSubmitted && isPicked && opt.id !== q.correctOptionId;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={examSubmitted}
                            onClick={() =>
                              setExamAnswers((prev) => ({ ...prev, [q.id]: opt.id }))
                            }
                            className={`rounded-lg border p-3.5 text-left text-xs transition-colors cursor-pointer disabled:cursor-default ${
                              showCorrect
                                ? 'border-emerald-500/60 bg-emerald-500/12 text-emerald-100'
                                : showWrong
                                  ? 'border-red-500/60 bg-red-500/12 text-red-100'
                                  : isPicked
                                    ? 'border-sky-400/60 bg-sky-500/12 text-slate-100'
                                    : 'border-[#233040] bg-[#0A0E13] text-slate-300 hover:border-slate-500'
                            }`}
                          >
                            <div className="font-semibold">{opt.label}</div>
                            <div className="mt-1 text-slate-400">{opt.detail}</div>
                          </button>
                        );
                      })}
                    </div>
                    {examSubmitted && (
                      <div
                        className={`flex items-start gap-2 rounded-lg border p-3 text-xs ${
                          isCorrect
                            ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
                            : 'border-amber-500/35 bg-amber-500/10 text-amber-200'
                        }`}
                      >
                        {isCorrect ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-400" />
                        ) : (
                          <XCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-400" />
                        )}
                        <span>{q.explanation}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#1E2A38] pt-5">
              <div className="text-sm text-slate-300 tabular-nums">
                {examSubmitted
                  ? `Score: ${examScore.correct}/${examScore.total} (${examScore.percent}%) — ${examScore.passed ? 'Certificate Unlocked!' : 'Review the explanations and retry.'}`
                  : `${answeredCount} / ${CAPSTONE_EXAM.length} answered`}
              </div>
              <div className="flex items-center gap-3">
                {examSubmitted && (
                  <button
                    type="button"
                    onClick={() => {
                      setExamAnswers({});
                      setExamSubmitted(false);
                    }}
                    className="rounded-lg border border-[#233040] bg-[#0A0E13] px-4 py-2 text-xs font-medium text-slate-200 hover:border-slate-500 cursor-pointer"
                  >
                    Retake Exam
                  </button>
                )}
                {!examSubmitted && (
                  <button
                    type="button"
                    disabled={answeredCount < CAPSTONE_EXAM.length}
                    onClick={handleSubmitExam}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-5 py-2.5 text-xs font-semibold text-[#062016] hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    Submit Capstone Exam
                  </button>
                )}
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
