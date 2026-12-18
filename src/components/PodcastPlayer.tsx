import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Headphones,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { PodcastEpisode } from '../types/course';
import { PODCAST_STUDIO_IMAGE_URL } from '../data/academyExtras';
import {
  pickPodcastHostVoices,
  rankVoiceCandidates,
  splitForNaturalCadence,
} from '../utils/voiceEngine';

interface PodcastPlayerProps {
  episodes: PodcastEpisode[];
  listenedIds: string[];
  onCompletePodcast: (episodeId: string) => void;
}

export function PodcastPlayer({
  episodes,
  listenedIds,
  onCompletePodcast,
}: PodcastPlayerProps) {
  const [selectedEpisodeId, setSelectedEpisodeId] = useState(episodes[0].id);
  const [activeLineIdx, setActiveLineIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [speed, setSpeed] = useState<0.95 | 1 | 1.15 | 1.3>(1);
  const [showTranscript, setShowTranscript] = useState(true);
  const [copiedTranscript, setCopiedTranscript] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [mayaVoiceName, setMayaVoiceName] = useState('');
  const [devonVoiceName, setDevonVoiceName] = useState('');
  const playSessionRef = useRef(0);

  const episode = episodes.find((e) => e.id === selectedEpisodeId) ?? episodes[0];
  const activeLine = episode.lines[activeLineIdx] ?? episode.lines[0];
  const isListened = listenedIds.includes(episode.id);

  // Discover & assign distinct natural voices for Maya and Devon
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const load = () => {
      const ranked = rankVoiceCandidates(window.speechSynthesis.getVoices());
      setVoices(ranked);
      const pair = pickPodcastHostVoices(ranked);
      setMayaVoiceName((prev) =>
        prev && ranked.some((v) => v.name === prev) ? prev : (pair.maya?.name ?? ''),
      );
      setDevonVoiceName((prev) =>
        prev && ranked.some((v) => v.name === prev) ? prev : (pair.devon?.name ?? ''),
      );
    };
    load();
    window.speechSynthesis.addEventListener('voiceschanged', load);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', load);
  }, []);

  const stopSpeech = () => {
    playSessionRef.current += 1;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  // Cleanup when switching episode or unmounting
  useEffect(() => {
    stopSpeech();
    setPlaying(false);
    setActiveLineIdx(0);
  }, [episode.id]);

  useEffect(() => {
    return () => stopSpeech();
  }, []);

  // Speak active dialogue line and advance smoothly to next speaker
  useEffect(() => {
    if (!playing) {
      stopSpeech();
      return;
    }

    const sessionId = playSessionRef.current + 1;
    playSessionRef.current = sessionId;

    const advanceToNext = () => {
      if (playSessionRef.current !== sessionId) return;
      if (activeLineIdx + 1 < episode.lines.length) {
        setActiveLineIdx((i) => i + 1);
      } else {
        setPlaying(false);
        onCompletePodcast(episode.id);
      }
    };

    const hasSpeech =
      voiceEnabled &&
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      voices.length > 0;

    if (!hasSpeech) {
      const fallbackMs = Math.max(2500, Math.round((activeLine.estimatedSec * 1000) / speed));
      const timer = window.setTimeout(advanceToNext, fallbackMs);
      return () => window.clearTimeout(timer);
    }

    window.speechSynthesis.cancel();
    const targetVoiceName =
      activeLine.speaker === 'maya' ? mayaVoiceName : devonVoiceName;
    const chosenVoice =
      voices.find((v) => v.name === targetVoiceName) ?? voices[0] ?? null;
    const chunks = splitForNaturalCadence(activeLine.text);

    const speakChunk = (chunkIndex: number) => {
      if (playSessionRef.current !== sessionId) return;
      if (chunkIndex >= chunks.length) {
        window.setTimeout(advanceToNext, 260);
        return;
      }
      const utter = new SpeechSynthesisUtterance(chunks[chunkIndex]);
      if (chosenVoice) utter.voice = chosenVoice;
      // Subtle pitch/cadence separation so Maya & Devon feel distinct even on single-voice devices
      utter.pitch = activeLine.speaker === 'maya' ? 1.06 : 0.92;
      utter.rate = Math.min(
        1.35,
        Math.max(0.88, (activeLine.speaker === 'maya' ? 0.97 : 1.01) * speed),
      );
      utter.onend = () => {
        if (playSessionRef.current !== sessionId) return;
        window.setTimeout(() => speakChunk(chunkIndex + 1), 150);
      };
      utter.onerror = () => {
        if (playSessionRef.current !== sessionId) return;
        window.setTimeout(advanceToNext, 3000);
      };
      window.speechSynthesis.speak(utter);
    };

    speakChunk(0);
    return () => {
      playSessionRef.current += 1;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [
    playing,
    activeLineIdx,
    voiceEnabled,
    speed,
    episode.id,
    episode.lines.length,
    activeLine.text,
    activeLine.speaker,
    activeLine.estimatedSec,
    mayaVoiceName,
    devonVoiceName,
    voices,
    onCompletePodcast,
  ]);

  const progressPct = useMemo(() => {
    if (episode.lines.length <= 1) return 100;
    return Math.round(((activeLineIdx + (playing ? 0.5 : 0)) / episode.lines.length) * 100);
  }, [activeLineIdx, episode.lines.length, playing]);

  const handleCopyTranscript = async () => {
    const formatted = episode.lines
      .map((l) => `${l.speaker === 'maya' ? 'Maya' : 'Devon'}: ${l.text}`)
      .join('\n\n');
    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedTranscript(true);
      window.setTimeout(() => setCopiedTranscript(false), 1600);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <div className="space-y-6 animate-soft-in">
      {/* Studio Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-[#233040] bg-[#0B1016]">
        <img
          src={episode.imageUrl || PODCAST_STUDIO_IMAGE_URL}
          alt={episode.title}
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#090D12] via-[#090D12]/88 to-[#090D12]/55" />

        <div className="relative z-10 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
                <Headphones className="h-3.5 w-3.5 text-emerald-400" />
                <span className="font-mono text-emerald-300">After Hours AppSec Podcast</span>
                <span aria-hidden="true">·</span>
                <span>{episode.number}</span>
                <span aria-hidden="true">·</span>
                <span>{episode.durationLabel}</span>
                {isListened && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-emerald-300 font-medium">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Completed (+50 XP)
                    </span>
                  </>
                )}
              </div>
              <h2 className="font-display text-2xl font-semibold text-white sm:text-3xl">
                {episode.title}
              </h2>
              <p className="text-sm leading-relaxed text-slate-300">
                {episode.subtitle}
              </p>
            </div>

            {/* Active speaker badges + subtle equalizer */}
            <div className="flex items-center gap-3 shrink-0">
              {(['maya', 'devon'] as const).map((host) => {
                const isSpeaking = activeLine.speaker === host;
                const name = host === 'maya' ? 'Maya' : 'Devon';
                const role = host === 'maya' ? 'SecEng' : 'Builder';
                const colorClass =
                  host === 'maya'
                    ? isSpeaking
                      ? 'border-emerald-400/70 bg-emerald-500/15 text-emerald-200'
                      : 'border-[#233040] bg-[#0A0E13]/80 text-slate-400'
                    : isSpeaking
                      ? 'border-amber-400/70 bg-amber-500/15 text-amber-200'
                      : 'border-[#233040] bg-[#0A0E13]/80 text-slate-400';
                return (
                  <div
                    key={host}
                    className={`rounded-xl border px-3.5 py-2.5 text-xs transition-colors ${colorClass}`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{name}</span>
                      <div className="flex items-end gap-0.5 h-3" aria-hidden="true">
                        {[0.55, 1, 0.7].map((h, i) => (
                          <span
                            key={i}
                            className={`w-0.5 rounded-full transition-all ${
                              host === 'maya' ? 'bg-emerald-400' : 'bg-amber-400'
                            } ${isSpeaking && playing ? 'animate-pulse' : 'opacity-30'}`}
                            style={{ height: `${Math.round(h * 12)}px` }}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="mt-0.5 text-[11px] opacity-80">{role}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live active spoken quote */}
          <div className="rounded-xl border border-white/10 bg-[#0A0E13]/88 p-5 backdrop-blur-sm space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span
                className={`font-semibold ${
                  activeLine.speaker === 'maya' ? 'text-emerald-300' : 'text-amber-300'
                }`}
              >
                {activeLine.speaker === 'maya' ? 'Maya Chen' : 'Devon Brooks'}
              </span>
              <span className="font-mono text-slate-500 tabular-nums">
                Line {activeLineIdx + 1} / {episode.lines.length}
              </span>
            </div>
            <p className="text-sm sm:text-base leading-relaxed text-slate-100">
              &ldquo;{activeLine.text}&rdquo;
            </p>
            {activeLine.callout && (
              <p className="pt-1 font-mono text-xs text-sky-300">
                Fact Check: {activeLine.callout}
              </p>
            )}
          </div>

          {/* Progress & Playback Controls */}
          <div className="space-y-3">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-emerald-400 transition-all duration-300"
                style={{ width: `${Math.max(2, progressPct)}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-emerald-500 px-4 text-xs font-semibold text-[#062016] hover:bg-emerald-400 cursor-pointer"
                >
                  {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {playing ? 'Pause Episode' : activeLineIdx > 0 ? 'Resume' : 'Play Episode'}
                </button>
                <button
                  type="button"
                  aria-label="Previous speaker line"
                  onClick={() => setActiveLineIdx((i) => Math.max(0, i - 1))}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#233040] bg-[#0A0E13] text-slate-300 hover:text-white cursor-pointer"
                >
                  <SkipBack className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Next speaker line"
                  onClick={() =>
                    setActiveLineIdx((i) => Math.min(episode.lines.length - 1, i + 1))
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#233040] bg-[#0A0E13] text-slate-300 hover:text-white cursor-pointer"
                >
                  <SkipForward className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Restart episode"
                  onClick={() => {
                    stopSpeech();
                    setPlaying(false);
                    setActiveLineIdx(0);
                  }}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#233040] bg-[#0A0E13] text-slate-300 hover:text-white cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setVoiceEnabled((v) => !v)}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs cursor-pointer ${
                    voiceEnabled
                      ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-200'
                      : 'border-[#233040] bg-[#0A0E13] text-slate-400'
                  }`}
                >
                  {voiceEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                  {voiceEnabled ? 'Dual Voices On' : 'Read-Along Mode'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSpeed((s) => (s === 0.95 ? 1 : s === 1 ? 1.15 : s === 1.15 ? 1.3 : 0.95))
                  }
                  className="h-9 rounded-lg border border-[#233040] bg-[#0A0E13] px-3 font-mono text-xs text-slate-200 cursor-pointer tabular-nums"
                >
                  {speed}x
                </button>
                <button
                  type="button"
                  onClick={() => setShowTranscript((v) => !v)}
                  className="h-9 rounded-lg border border-[#233040] bg-[#0A0E13] px-3 text-xs text-slate-300 hover:text-white cursor-pointer"
                >
                  {showTranscript ? 'Hide Script' : 'Show Script'}
                </button>
              </div>
            </div>

            {/* Optional Natural Voice Picker for Host A & Host B */}
            {voices.length > 0 && (
              <div className="grid gap-3 pt-2 sm:grid-cols-2 border-t border-white/10">
                <label className="flex items-center gap-2 text-xs text-slate-400">
                  <span className="text-emerald-300 shrink-0 font-medium">Maya voice:</span>
                  <select
                    value={mayaVoiceName}
                    onChange={(e) => setMayaVoiceName(e.target.value)}
                    aria-label="Choose voice for Maya"
                    className="min-w-0 flex-1 rounded-md border border-[#233040] bg-[#0A0E13] px-2.5 py-1.5 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
                  >
                    {voices.map((v) => (
                      <option key={`m-${v.name}`} value={v.name}>
                        {v.name} ({v.lang})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-400">
                  <span className="text-amber-300 shrink-0 font-medium">Devon voice:</span>
                  <select
                    value={devonVoiceName}
                    onChange={(e) => setDevonVoiceName(e.target.value)}
                    aria-label="Choose voice for Devon"
                    className="min-w-0 flex-1 rounded-md border border-[#233040] bg-[#0A0E13] px-2.5 py-1.5 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
                  >
                    {voices.map((v) => (
                      <option key={`d-${v.name}`} value={v.name}>
                        {v.name} ({v.lang})
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Episode Picker Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {episodes.map((ep) => {
          const active = ep.id === episode.id;
          const done = listenedIds.includes(ep.id);
          return (
            <button
              key={ep.id}
              type="button"
              onClick={() => setSelectedEpisodeId(ep.id)}
              className={`rounded-xl border p-5 text-left transition-colors cursor-pointer flex flex-col justify-between gap-3 ${
                active
                  ? 'border-emerald-500/60 bg-emerald-500/10'
                  : 'border-[#233040] bg-[#111720] hover:border-slate-500'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-emerald-400">
                    {ep.number} · {ep.topicTag}
                  </span>
                  <span className="font-mono text-slate-400 tabular-nums">
                    {done ? 'Played' : ep.durationLabel}
                  </span>
                </div>
                <h3 className="mt-2 font-display text-base font-semibold text-slate-100">
                  {ep.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  {ep.subtitle}
                </p>
              </div>
              <div className="text-[11px] font-mono text-slate-500">
                {ep.relatedRefs.join(' · ')}
              </div>
            </button>
          );
        })}
      </div>

      {/* Show Notes & Interactive Transcript */}
      <div className="grid gap-6 lg:grid-cols-[0.85fr_1.35fr] items-start">
        <section className="rounded-xl border border-[#233040] bg-[#111720] p-5 space-y-3">
          <h3 className="font-display text-base font-semibold text-slate-100">
            Episode Show Notes
          </h3>
          <ul className="space-y-2.5 text-xs leading-relaxed text-slate-300">
            {episode.showNotes.map((note, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="font-mono text-emerald-400 shrink-0 tabular-nums">
                  0{idx + 1}.
                </span>
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </section>

        {showTranscript && (
          <section className="rounded-xl border border-[#233040] bg-[#111720] p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-slate-100">
                Interactive Transcript (click any line to jump)
              </h3>
              <button
                type="button"
                onClick={handleCopyTranscript}
                className="inline-flex items-center gap-1 rounded-md border border-[#233040] px-2.5 py-1 text-xs text-slate-300 hover:text-white cursor-pointer"
              >
                {copiedTranscript ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                {copiedTranscript ? 'Copied' : 'Copy'}
              </button>
            </div>
            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
              {episode.lines.map((line, idx) => {
                const active = idx === activeLineIdx;
                return (
                  <button
                    key={line.id}
                    type="button"
                    onClick={() => setActiveLineIdx(idx)}
                    className={`w-full rounded-lg border p-3 text-left text-xs leading-relaxed transition-colors cursor-pointer ${
                      active
                        ? 'border-emerald-500/45 bg-emerald-500/10 text-slate-100'
                        : 'border-[#1E2A38] bg-[#0A0E13] text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    <span
                      className={`font-semibold mr-2 ${
                        line.speaker === 'maya' ? 'text-emerald-300' : 'text-amber-300'
                      }`}
                    >
                      {line.speaker === 'maya' ? 'Maya:' : 'Devon:'}
                    </span>
                    {line.text}
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
