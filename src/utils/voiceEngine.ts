export interface VoiceDescriptor {
  name: string;
  lang: string;
  localService?: boolean;
  default?: boolean;
}

const PREMIUM_HINTS: { pattern: RegExp; bonus: number }[] = [
  { pattern: /\b(natural|neural|multilingual|online)\b/i, bonus: 45 },
  { pattern: /\b(aria|ava|andrew|brian|emma|guy|jenny|libby|sonia|ryan)\b/i, bonus: 32 },
  { pattern: /\b(samantha|daniel|karen|moira|serena|oliver|tessa|allison|nicky)\b/i, bonus: 26 },
  { pattern: /google\s+(us|uk)\s+english/i, bonus: 28 },
  { pattern: /\b(enhanced|premium|studio)\b/i, bonus: 24 },
];

const PENALTY_HINTS: { pattern: RegExp; penalty: number }[] = [
  { pattern: /\b(espeak|festival|compact|fred|albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|good news|hysterical|pipe organ|trinoids|whisper|zarvox)\b/i, penalty: 60 },
  { pattern: /\b(novelty|robot|old)\b/i, penalty: 40 },
];

export function scoreVoiceNaturalness(voice: VoiceDescriptor): number {
  let score = 0;
  const lang = (voice.lang || '').toLowerCase();
  if (lang.startsWith('en-us') || lang.startsWith('en-gb')) {
    score += 35;
  } else if (lang.startsWith('en-au') || lang.startsWith('en-ca') || lang.startsWith('en-')) {
    score += 22;
  } else {
    score -= 30;
  }

  const name = voice.name || '';
  for (const hint of PREMIUM_HINTS) {
    if (hint.pattern.test(name)) score += hint.bonus;
  }
  for (const pen of PENALTY_HINTS) {
    if (pen.pattern.test(name)) score -= pen.penalty;
  }

  // Slight preference for non-local neural streams when clearly labeled
  if (voice.localService === false && /google|microsoft|natural|neural/i.test(name)) {
    score += 8;
  }
  return score;
}

export function rankVoiceCandidates<T extends VoiceDescriptor>(voices: T[]): T[] {
  const english = voices.filter((v) => (v.lang || '').toLowerCase().startsWith('en'));
  const pool = english.length > 0 ? english : voices;
  return [...pool].sort((a, b) => scoreVoiceNaturalness(b) - scoreVoiceNaturalness(a));
}

export function pickPodcastHostVoices<T extends VoiceDescriptor>(
  voices: T[],
): { maya: T | null; devon: T | null } {
  const ranked = rankVoiceCandidates(voices);
  if (ranked.length === 0) return { maya: null, devon: null };

  const mayaCandidate =
    ranked.find((v) =>
      /\b(aria|ava|emma|jenny|libby|sonia|samantha|karen|moira|serena|tessa|allison|female)\b/i.test(
        v.name,
      ),
    ) ?? ranked[0];

  const devonCandidate =
    ranked.find(
      (v) =>
        v.name !== mayaCandidate.name &&
        /\b(andrew|brian|guy|ryan|daniel|oliver|thomas|arthur|male)\b/i.test(v.name),
    ) ??
    ranked.find((v) => v.name !== mayaCandidate.name) ??
    mayaCandidate;

  return { maya: mayaCandidate, devon: devonCandidate };
}

export function splitForNaturalCadence(text: string): string[] {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (!normalized) return [];
  return normalized
    .split(/(?<=[.!?])\s+(?=[A-Z0-9"'])/)
    .map((s) => s.trim())
    .filter(Boolean);
}
