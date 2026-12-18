export type AppView = 'home' | 'map' | 'lesson' | 'labs' | 'standards' | 'checklist';

export type SectorId =
  | 'recon-secrets'
  | 'auth-idor'
  | 'injection-db'
  | 'browser-xss'
  | 'server-ssrf'
  | 'ai-ship'
  | 'governance-iso';

export interface DiagramNode {
  id: string;
  label: string;
  sublabel: string;
  role: 'attacker' | 'client' | 'server' | 'database' | 'secret' | 'guard';
  x: number;
  y: number;
}

export interface DiagramEdge {
  from: string;
  to: string;
  label: string;
  status: 'exploit' | 'blocked' | 'safe' | 'data' | 'warning';
}

export interface DiagramStep {
  title: string;
  caption: string;
  activeNodeIds: string[];
  activeEdgeIndices: number[];
  packetNote: string;
  outcome: 'normal' | 'warning' | 'breach' | 'blocked';
}

export interface LessonDiagram {
  title: string;
  subtitle: string;
  nodes: DiagramNode[];
  attackEdges: DiagramEdge[];
  attackSteps: DiagramStep[];
  defenseNodes?: DiagramNode[];
  defenseEdges: DiagramEdge[];
  defenseSteps: DiagramStep[];
}

export interface CodeBlockExample {
  filename: string;
  language: string;
  code: string;
  highlightLine: number;
  annotation: string;
}

export interface LessonAnalogy {
  headline: string;
  comparison: string;
  vibeCodingRisk: string;
}

export interface Lesson {
  id: string;
  sectorId: SectorId;
  order: number;
  title: string;
  subtitle: string;
  durationMin: number;
  xpReward: number;
  analogy: LessonAnalogy;
  diagram: LessonDiagram;
  vulnerableCode: CodeBlockExample;
  patchedCode: CodeBlockExample;
  keyTakeaways: string[];
  vibePrompt: string;
}

export interface QuizQuestion {
  id: string;
  sectorId: SectorId;
  scenarioTitle: string;
  codeSnippet: string;
  question: string;
  options: {
    id: string;
    label: string;
    detail: string;
  }[];
  correctOptionId: string;
  explanation: string;
  xpReward: number;
}

export interface Sector {
  id: SectorId;
  number: string;
  districtName: string;
  title: string;
  subtitle: string;
  difficulty: 'Foundation' | 'Intermediate' | 'Advanced';
  imageUrl?: string;
  badgeName: string;
  badgeSummary: string;
  accentHex: string;
  lessons: Lesson[];
  quiz: QuizQuestion[];
  labTitle: string;
  labSummary: string;
  labXp: number;
  mapPosition: { x: number; y: number };
}

export interface AuditItem {
  id: string;
  sectorId: SectorId;
  category: string;
  title: string;
  severity: 'Critical' | 'High' | 'Medium';
  whyItMatters: string;
  howToVerify: string;
}

export interface CertificateRecord {
  learnerName: string;
  issuedDate: string;
  scorePercent: number;
  certificateId: string;
}

export interface PlayerProgress {
  completedLessonIds: string[];
  completedLabIds: SectorId[];
  passedQuizSectorIds: SectorId[];
  watchedVideoIds: string[];
  listenedPodcastIds: string[];
  checkedAuditIds: string[];
  xp: number;
  streakDays: number;
  lastActiveDate: string | null;
  activeSectorId: SectorId;
  activeLessonId: string;
  learnerName: string;
  capstoneBestScore: number;
  certificate: CertificateRecord | null;
}

export interface GlossaryTerm {
  id: string;
  term: string;
  plainEnglish: string;
  example: string;
  sectorId: SectorId;
}

export interface RescueStory {
  sectorId: SectorId;
  headline: string;
  costOrImpact: string;
  whatHappened: string;
  oneLineFix: string;
}

export interface VideoScene {
  id: string;
  title: string;
  durationSec: number;
  caption: string;
  visualType: 'title' | 'risk' | 'flow' | 'code' | 'standards' | 'summary';
  accentHex: string;
  bulletPoints: string[];
  codeSnippet?: string;
  frameworkCallout?: string;
}

export interface VideoBriefing {
  id: string;
  sectorId: SectorId;
  title: string;
  subtitle: string;
  durationLabel: string;
  presenterNote: string;
  imageUrl: string;
  scenes: VideoScene[];
}

export interface StandardCrosswalkRow {
  id: string;
  sectorId: SectorId;
  topic: string;
  vibeCodingRisk: string;
  iso27001: string;
  isoTitle: string;
  cisspDomain: string;
  cisaDomain: string;
  owaspRef: string;
}

export interface RankInfo {
  level: number;
  title: string;
  minXp: number;
  nextXp: number | null;
  progressPct: number;
}

export interface LabEvaluationResult {
  status: 'breached' | 'blocked' | 'safe' | 'partial';
  headline: string;
  summary: string;
  httpStatus: number;
  evidenceLines: string[];
  flowPath: string[];
  xpEligible: boolean;
}

export interface PodcastLine {
  id: string;
  speaker: 'maya' | 'devon';
  text: string;
  estimatedSec: number;
  callout?: string;
}

export interface PodcastEpisode {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  durationLabel: string;
  topicTag: string;
  imageUrl: string;
  showNotes: string[];
  relatedRefs: string[];
  lines: PodcastLine[];
}

export interface AiBreachCase {
  id: string;
  title: string;
  timeframe: string;
  category: 'Coding Agents' | 'MCP & Injection' | 'Databases' | 'Sandbox Escape';
  severity: 'Critical' | 'High';
  cveOrRef: string;
  impactSummary: string;
  story: string;
  howToPrevent: string;
  standardRef: string;
  sectorId: SectorId;
}

export interface SandboxEscapeVector {
  id: string;
  title: string;
  mechanism: string;
  realExample: string;
  defense: string;
  accentHex: string;
}
