import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Subtitles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { VideoBriefing } from '../types/course';
import { VIDEO_STUDIO_BACKDROP_URL } from '../data/academyExtras';
import { rankVoiceCandidates, splitForNaturalCadence } from '../utils/voiceEngine';

interface VideoBriefingPlayerProps {
  video: VideoBriefing;
  watched: boolean;
  onCompleteVideo: (videoId: string) => void;
}

function formatTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

export function VideoBriefingPlayer({
  video,
  watched,
  onCompleteVideo,
}: VideoBriefingPlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [speed, setSpeed] = useState<1 | 1.15 | 1.35>(1);
  const [showCaptions, setShowCaptions] = useState(true);
  const [narrationOn, setNarrationOn] = useState(true);
  const [showTranscript, setShowTranscript] = useState(false);
  const [copiedTranscript, setCopiedTranscript] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceName, setSelectedVoiceName] = useState<string>('');
  const lastSpokenSceneRef = useRef<string | null>(null);
  const speakSessionRef = useRef<number>(0);

  // Discover & rank best natural browser voices
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      const ranked = rankVoiceCandidates(window.speechSynthesis.getVoices());
      setAvailableVoices(ranked);
      setSelectedVoiceName((prev) =>
        prev && ranked.some((v) => v.name === prev) ? prev : (ranked[0]?.name ?? ''),
      );
    };
    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
  }, []);

  const timeline = useMemo(() => {
    let cursor = 0;
    return video.scenes.map((scene) => {
      const start = cursor;
      cursor += scene.durationSec;
      return { scene, start, end: cursor };
    });
  }, [video.scenes]);

  const totalDuration = timeline[timeline.length - 1]?.end ?? 60;

  const activeEntry =
    timeline.find((t) => elapsedSec >= t.start && elapsedSec < t.end) ??
    timeline[timeline.length - 1];

  const activeSceneIndex = timeline.indexOf(activeEntry);

  // Reset cleanly when switching videos
  useEffect(() => {
    speakSessionRef.current += 1;
    setPlaying(false);
    setElapsedSec(0);
    lastSpokenSceneRef.current = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [video.id]);

  // Playback timer loop
  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setElapsedSec((prev) => {
        const next = prev + dt * speed;
        if (next >= totalDuration) {
          setPlaying(false);
          onCompleteVideo(video.id);
          return totalDuration;
        }
        return next;
      });
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [playing, speed, totalDuration, onCompleteVideo, video.id]);

  // Natural sentence-by-sentence Web Speech narration with subtle breathing pauses
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (!playing || !narrationOn) {
      speakSessionRef.current += 1;
      window.speechSynthesis.cancel();
      return;
    }
    if (lastSpokenSceneRef.current === activeEntry.scene.id) return;
    lastSpokenSceneRef.current = activeEntry.scene.id;

    const sessionId = speakSessionRef.current + 1;
    speakSessionRef.current = sessionId;
    window.speechSynthesis.cancel();

    const voiceObj =
      availableVoices.find((v) => v.name === selectedVoiceName) ?? availableVoices[0] ?? null;
    const chunks = splitForNaturalCadence(activeEntry.scene.caption);

    const speakChunk = (index: number) => {
      if (speakSessionRef.current !== sessionId || index >= chunks.length) return;
      const utter = new SpeechSynthesisUtterance(chunks[index]);
      if (voiceObj) utter.voice = voiceObj;
      utter.rate = Math.min(1.35, Math.max(0.88, 0.96 * speed));
      utter.pitch = 1.02;
      utter.onend = () => {
        if (speakSessionRef.current !== sessionId) return;
        window.setTimeout(() => speakChunk(index + 1), 170);
      };
      window.speechSynthesis.speak(utter);
    };

    speakChunk(0);
  }, [
    playing,
    narrationOn,
    activeEntry.scene.id,
    activeEntry.scene.caption,
    speed,
    availableVoices,
    selectedVoiceName,
  ]);

  // Cleanup speech synthesis on unmount
  useEffect(() => {
    return () => {
      speakSessionRef.current += 1;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleTogglePlay = () => {
    if (elapsedSec >= totalDuration) {
      setElapsedSec(0);
      lastSpokenSceneRef.current = null;
      setPlaying(true);
    } else {
      setPlaying((p) => !p);
    }
  };

  const handleSeek = (pct: number) => {
    const clamped = Math.min(1, Math.max(0, pct));
    setElapsedSec(clamped * totalDuration);
    lastSpokenSceneRef.current = null;
  };

  const handleFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // ignore iframe fullscreen restriction gracefully
    }
  };

  const handleCopyTranscript = async () => {
    const text = video.scenes
      .map((s, i) => `${i + 1}. ${s.title}\n${s.caption}`)
      .join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTranscript(true);
      window.setTimeout(() => setCopiedTranscript(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const progressPct = totalDuration > 0 ? (elapsedSec / totalDuration) * 100 : 0;
  const activeScene = activeEntry.scene;

  return (
    <div
      ref={containerRef}
      className="overflow-hidden rounded-2xl border border-[#233040] bg-[#0B1016]"
    >
      {/* 16:9 Animated Video Stage */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#070B10]">
        {/* Background artwork crossfade */}
        <img
          src={
            activeSceneIndex % 2 === 0 ? video.imageUrl : VIDEO_STUDIO_BACKDROP_URL
          }
          alt={video.title}
          referrerPolicy="no-referrer"
          className={`absolute inset-0 h-full w-full object-cover opacity-45 transition-opacity duration-700 ${
            playing ? 'animate-ken-burns' : ''
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-[#070B10] via-[#070B10]/72 to-[#0A131A]/45" />

        {/* Subtle frame header inside video */}
        <div className="relative z-10 flex h-full flex-col justify-between p-5 sm:p-8">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <span className="font-mono text-emerald-400">
                Scene {activeSceneIndex + 1} / {video.scenes.length}
              </span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{video.presenterNote}</span>
            </div>
            {watched && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-300 shrink-0">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Watched
              </span>
            )}
          </div>

          {/* Center Animated Kinetic Content + non-overlapping Play CTA */}
          <div className="my-auto flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-xl space-y-4 animate-soft-in" key={activeScene.id}>
              <div
                className="text-xs font-medium tracking-wide"
                style={{ color: activeScene.accentHex }}
              >
                {activeScene.visualType === 'title'
                  ? 'Visual Briefing'
                  : activeScene.visualType === 'risk'
                    ? 'Exploit Breakdown'
                    : activeScene.visualType === 'code'
                      ? 'Production Fix'
                      : activeScene.visualType === 'standards'
                        ? 'Standards Alignment'
                        : activeScene.visualType === 'flow'
                          ? 'Attack & Defense Flow'
                          : 'Key Takeaway'}
              </div>

              <h3
                className="font-display text-2xl font-semibold leading-tight text-white sm:text-4xl"
                style={{ textWrap: 'balance' }}
              >
                {activeScene.title}
              </h3>

              <ul className="space-y-1.5 text-sm text-slate-200 sm:text-base">
                {activeScene.bulletPoints.map((pt, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: activeScene.accentHex }}
                    />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>

              {activeScene.codeSnippet && (
                <pre className="overflow-x-auto rounded-lg border border-white/15 bg-[#0A0E13]/88 px-4 py-2.5 font-mono text-xs text-emerald-200 backdrop-blur-sm">
                  {activeScene.codeSnippet}
                </pre>
              )}

              {activeScene.frameworkCallout && (
                <p className="font-mono text-xs text-amber-300/95">
                  {activeScene.frameworkCallout}
                </p>
              )}
            </div>

            {!playing && elapsedSec === 0 && (
              <button
                type="button"
                onClick={handleTogglePlay}
                aria-label={`Play video briefing: ${video.title}`}
                className="hidden sm:flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-[#062016] shadow-xl transition-transform hover:scale-105 cursor-pointer"
              >
                <Play className="h-7 w-7 translate-x-0.5" />
              </button>
            )}
          </div>

          {/* Synchronized Bottom Caption Bar */}
          <div className="min-h-[44px] flex items-end">
            {showCaptions && (
              <div className="max-w-3xl rounded-lg bg-[#05080B]/88 px-4 py-2 text-xs leading-relaxed text-slate-100 backdrop-blur-sm sm:text-sm">
                {activeScene.caption}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Scrub Bar & Controls */}
      <div className="border-t border-[#1E2A38] bg-[#111720] px-4 py-3 sm:px-5 space-y-3">
        {/* Progress bar with chapter ticks */}
        <div
          className="relative h-2 w-full cursor-pointer rounded-full bg-[#0A0E13]"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            handleSeek((e.clientX - rect.left) / rect.width);
          }}
          role="slider"
          aria-label="Video playback progress"
          aria-valuemin={0}
          aria-valuemax={Math.round(totalDuration)}
          aria-valuenow={Math.round(elapsedSec)}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') handleSeek((elapsedSec + 5) / totalDuration);
            if (e.key === 'ArrowLeft') handleSeek((elapsedSec - 5) / totalDuration);
          }}
        >
          <div
            className="h-full rounded-full bg-emerald-500 transition-[width] duration-100"
            style={{ width: `${progressPct}%` }}
          />
          {timeline.slice(1).map((t) => (
            <span
              key={t.scene.id}
              className="absolute top-0 h-full w-0.5 bg-[#0A0E13]"
              style={{ left: `${(t.start / totalDuration) * 100}%` }}
            />
          ))}
        </div>

        {/* Control row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-emerald-500 px-3 text-xs font-semibold text-[#062016] hover:bg-emerald-400 cursor-pointer"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {playing ? 'Pause' : elapsedSec >= totalDuration ? 'Replay' : 'Play'}
            </button>

            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setElapsedSec(0);
                lastSpokenSceneRef.current = null;
              }}
              aria-label="Restart video"
              className="flex h-8 w-8 items-center justify-center rounded-md border border-[#233040] bg-[#0A0E13] text-slate-300 hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            <span className="ml-1 font-mono text-xs text-slate-300 tabular-nums">
              {formatTime(elapsedSec)} / {formatTime(totalDuration)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setNarrationOn((v) => !v)}
              title="Toggle flowing voice narration"
              className={`inline-flex h-8 items-center gap-1 rounded-md border px-2.5 text-xs cursor-pointer transition-colors ${
                narrationOn
                  ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                  : 'border-[#233040] bg-[#0A0E13] text-slate-400 hover:text-slate-200'
              }`}
            >
              {narrationOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{narrationOn ? 'Natural voice on' : 'Voice off'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowCaptions((v) => !v)}
              aria-label="Toggle captions"
              className={`inline-flex h-8 items-center gap-1 rounded-md border px-2.5 text-xs cursor-pointer transition-colors ${
                showCaptions
                  ? 'border-sky-500/40 bg-sky-500/10 text-sky-200'
                  : 'border-[#233040] bg-[#0A0E13] text-slate-400 hover:text-slate-200'
              }`}
            >
              <Subtitles className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Captions</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setSpeed((s) => (s === 1 ? 1.15 : s === 1.15 ? 1.35 : 1))
              }
              className="h-8 rounded-md border border-[#233040] bg-[#0A0E13] px-2.5 font-mono text-xs text-slate-300 hover:text-white cursor-pointer tabular-nums"
            >
              {speed}x
            </button>

            <button
              type="button"
              onClick={() => setShowTranscript((v) => !v)}
              className="inline-flex h-8 items-center gap-1 rounded-md border border-[#233040] bg-[#0A0E13] px-2.5 text-xs text-slate-300 hover:text-white cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Transcript</span>
            </button>

            <button
              type="button"
              onClick={handleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen video'}
              className="flex h-8 w-8 items-center justify-center rounded-md border border-[#233040] bg-[#0A0E13] text-slate-300 hover:text-white cursor-pointer"
            >
              {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        {/* Optional Voice Picker (auto-ranks most natural voice first) */}
        {availableVoices.length > 0 && narrationOn && (
          <div className="flex flex-wrap items-center gap-2 border-t border-[#1E2A38] pt-2 text-[11px] text-slate-400">
            <span>Narrator voice:</span>
            <select
              value={selectedVoiceName}
              onChange={(e) => {
                setSelectedVoiceName(e.target.value);
                lastSpokenSceneRef.current = null;
              }}
              aria-label="Choose narrator voice"
              className="max-w-[280px] rounded-md border border-[#233040] bg-[#0A0E13] px-2.5 py-1 text-[11px] text-slate-200 focus:border-emerald-500 focus:outline-none"
            >
              {availableVoices.map((v) => (
                <option key={v.name} value={v.name}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Chapter quick-jump buttons */}
        <div className="flex gap-1.5 overflow-x-auto pt-1">
          {timeline.map((t, idx) => {
            const active = idx === activeSceneIndex;
            return (
              <button
                key={t.scene.id}
                type="button"
                onClick={() => {
                  setElapsedSec(t.start);
                  lastSpokenSceneRef.current = null;
                }}
                className={`rounded-md border px-2.5 py-1 text-[11px] whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200 font-medium'
                    : 'border-[#233040] bg-[#0A0E13] text-slate-400 hover:text-slate-200'
                }`}
              >
                {idx + 1}. {t.scene.title}
              </button>
            );
          })}
        </div>
      </div>

      {/* Expandable Full Transcript */}
      {showTranscript && (
        <div className="border-t border-[#1E2A38] bg-[#0D131B] p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-display text-sm font-semibold text-slate-100">
              Full Video Transcript
            </h4>
            <button
              type="button"
              onClick={handleCopyTranscript}
              className="inline-flex items-center gap-1 rounded-md border border-[#233040] px-2.5 py-1 text-xs text-slate-300 hover:text-white cursor-pointer"
            >
              {copiedTranscript ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
              {copiedTranscript ? 'Copied' : 'Copy'}
            </button>
          </div>
          <div className="space-y-2.5 text-xs leading-relaxed text-slate-300">
            {video.scenes.map((scene, idx) => (
              <div key={scene.id}>
                <span className="font-semibold text-emerald-300">
                  {idx + 1}. {scene.title}:
                </span>{' '}
                {scene.caption}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
