import type { AuditItem, Lesson, Sector, SectorId } from '../types/course';
import { SECTORS_PART_A } from './sectorsA';
import { SECTORS_PART_B } from './sectorsB';
import { SECTOR_GOVERNANCE } from './sectorGovernance';

export const HERO_IMAGE_URL = '/src/assets/images/hero_hacker_command_1797625166127.jpg';

export const SECTORS: Sector[] = [
  ...SECTORS_PART_A,
  ...SECTORS_PART_B,
  SECTOR_GOVERNANCE,
];

export function getSectorById(id: SectorId): Sector {
  return SECTORS.find((s) => s.id === id) ?? SECTORS[0];
}

export function getLessonById(lessonId: string): { sector: Sector; lesson: Lesson } {
  for (const sector of SECTORS) {
    const lesson = sector.lessons.find((l) => l.id === lessonId);
    if (lesson) return { sector, lesson };
  }
  return { sector: SECTORS[0], lesson: SECTORS[0].lessons[0] };
}

export function getNextLesson(currentLessonId: string): { sector: Sector; lesson: Lesson } | null {
  const flat: { sector: Sector; lesson: Lesson }[] = [];
  for (const sector of SECTORS) {
    for (const lesson of sector.lessons) {
      flat.push({ sector, lesson });
    }
  }
  const idx = flat.findIndex((item) => item.lesson.id === currentLessonId);
  if (idx === -1 || idx >= flat.length - 1) return null;
  return flat[idx + 1];
}

export const AUDIT_CHECKLIST: AuditItem[] = [
  {
    id: 'aud-secrets-1',
    sectorId: 'recon-secrets',
    category: 'Secrets & Recon',
    title: 'Zero private keys in client bundle or VITE_ / NEXT_PUBLIC_ vars',
    severity: 'Critical',
    whyItMatters: 'Exposed API keys let anyone rack up massive bills or read private accounts.',
    howToVerify: 'Run a grep on dist/ for sk-, AIza, service_role, or private tokens before deploy.',
  },
  {
    id: 'aud-secrets-2',
    sectorId: 'recon-secrets',
    category: 'Secrets & Recon',
    title: '.env excluded from Git and .env.example contains placeholders only',
    severity: 'Critical',
    whyItMatters: 'Committed secrets live forever in git history and get scraped within minutes.',
    howToVerify: 'Check .gitignore contains .env and rotate any key that was ever pushed.',
  },
  {
    id: 'aud-secrets-3',
    sectorId: 'recon-secrets',
    category: 'Secrets & Recon',
    title: 'Production source maps disabled and spend caps configured on APIs',
    severity: 'Medium',
    whyItMatters: 'Limits internal code disclosure and protects against surprise billing spikes.',
    howToVerify: 'Confirm build.sourcemap is false and set monthly hard caps at AI/cloud providers.',
  },
  {
    id: 'aud-auth-1',
    sectorId: 'auth-idor',
    category: 'Auth & Access Control',
    title: 'Every read/update/delete route verifies record ownership (ownerId / orgId)',
    severity: 'Critical',
    whyItMatters: 'Prevents IDOR where signed-in user B snoops on or deletes user A’s data.',
    howToVerify: 'Test staging with two accounts; swap IDs in API URLs and confirm 403/404.',
  },
  {
    id: 'aud-auth-2',
    sectorId: 'auth-idor',
    category: 'Auth & Access Control',
    title: 'Auth sessions stored in HttpOnly, Secure, SameSite=Lax cookies',
    severity: 'High',
    whyItMatters: 'Shields session tokens from JavaScript theft during XSS and blocks basic CSRF.',
    howToVerify: 'Inspect Set-Cookie headers in DevTools and confirm nothing sensitive sits in localStorage.',
  },
  {
    id: 'aud-auth-3',
    sectorId: 'auth-idor',
    category: 'Auth & Access Control',
    title: 'User roles & pricing loaded exclusively from database server-side',
    severity: 'Critical',
    whyItMatters: 'Stops users from forging admin headers or editing checkout totals client-side.',
    howToVerify: 'Confirm admin middleware reads role from DB session, never req.body or x-role.',
  },
  {
    id: 'aud-db-1',
    sectorId: 'injection-db',
    category: 'Database & Rules',
    title: 'All SQL queries parameterized with zero template-string concatenation',
    severity: 'Critical',
    whyItMatters: 'Prevents full database compromise, auth bypass, and data destruction.',
    howToVerify: 'Search codebase for $queryRawUnsafe, sql.raw, and interpolated SELECT/DELETE.',
  },
  {
    id: 'aud-db-2',
    sectorId: 'injection-db',
    category: 'Database & Rules',
    title: 'Row-Level Security (RLS) / Firestore rules enabled and scoped to auth.uid()',
    severity: 'Critical',
    whyItMatters: 'Stops direct SDK queries from dumping every table when using Supabase/Firebase.',
    howToVerify: 'Confirm no `if true` rules exist and test reading another UID’s doc fails.',
  },
  {
    id: 'aud-db-3',
    sectorId: 'injection-db',
    category: 'Database & Rules',
    title: 'Dynamic ORDER BY / filter fields checked against explicit allowlists',
    severity: 'High',
    whyItMatters: 'Parameterized values do not protect SQL structural clauses or raw NoSQL filters.',
    howToVerify: 'Verify sort keys map through a constant object and raw req.body is never queried.',
  },
  {
    id: 'aud-xss-1',
    sectorId: 'browser-xss',
    category: 'Browser Security',
    title: 'No unsanitized dangerouslySetInnerHTML or raw innerHTML sinks',
    severity: 'High',
    whyItMatters: 'Prevents stored and reflected XSS from hijacking logged-in sessions.',
    howToVerify: 'Search for innerHTML/dangerouslySetInnerHTML and verify DOMPurify if needed.',
  },
  {
    id: 'aud-xss-2',
    sectorId: 'browser-xss',
    category: 'Browser Security',
    title: 'Dynamic href/src URLs restricted strictly to http: and https:',
    severity: 'High',
    whyItMatters: 'Blocks javascript: and data: links from running code when clicked.',
    howToVerify: 'Try saving `javascript:alert(1)` in every URL field and confirm rejection.',
  },
  {
    id: 'aud-xss-3',
    sectorId: 'browser-xss',
    category: 'Browser Security',
    title: 'Explicit CORS origin allowlist & baseline CSP security headers',
    severity: 'High',
    whyItMatters: 'Stops malicious sites from reading authenticated API responses via victim browsers.',
    howToVerify: 'Confirm credentials: true is never paired with wildcard or reflected origins.',
  },
  {
    id: 'aud-srv-1',
    sectorId: 'server-ssrf',
    category: 'API & Infrastructure',
    title: 'Outbound server fetch(url) routes protected against SSRF & private IPs',
    severity: 'Critical',
    whyItMatters: 'Prevents attackers from extracting cloud metadata IAM tokens.',
    howToVerify: 'Test `http://169.254.169.254/latest/meta-data/` and verify immediate 403.',
  },
  {
    id: 'aud-srv-2',
    sectorId: 'server-ssrf',
    category: 'API & Infrastructure',
    title: 'Rate limiting and body size caps active on auth, SMS/email, and AI routes',
    severity: 'High',
    whyItMatters: 'Stops brute-force attacks and runaway billing from bot bursts.',
    howToVerify: 'Send rapid burst requests and verify HTTP 429 Too Many Requests triggers.',
  },
  {
    id: 'aud-srv-3',
    sectorId: 'server-ssrf',
    category: 'API & Infrastructure',
    title: 'File uploads validated by type/size and renamed with server UUIDs',
    severity: 'High',
    whyItMatters: 'Eliminates path traversal (`../`) and disguised script uploads.',
    howToVerify: 'Check handlers use path.basename, allowlist extensions, and nosniff headers.',
  },
  {
    id: 'aud-ai-1',
    sectorId: 'ai-ship',
    category: 'AI & Supply Chain',
    title: 'LLM prompts quarantine untrusted text and gate sensitive tool calls',
    severity: 'High',
    whyItMatters: 'Stops prompt injection from leaking secrets or triggering destructive actions.',
    howToVerify: 'Run "Ignore previous instructions" tests and verify tools enforce server auth.',
  },
  {
    id: 'aud-ai-2',
    sectorId: 'ai-ship',
    category: 'AI & Supply Chain',
    title: 'Dependencies audited, lockfile committed, and no unvetted AI packages',
    severity: 'Medium',
    whyItMatters: 'Protects against slopsquatted malware and known critical CVEs.',
    howToVerify: 'Run `npm audit --audit-level=high` and confirm every dependency is legitimate.',
  },
  {
    id: 'aud-ai-3',
    sectorId: 'ai-ship',
    category: 'AI & Supply Chain',
    title: 'Production errors return safe messages without stack traces or SQL leaks',
    severity: 'Medium',
    whyItMatters: 'Stack traces hand attackers exact file paths, libraries, and DB structure.',
    howToVerify: 'Send invalid JSON/IDs to API routes and verify generic JSON error responses.',
  },
];
