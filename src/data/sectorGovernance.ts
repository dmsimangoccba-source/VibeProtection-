import type { Sector } from '../types/course';
import { GOVERNANCE_IMAGE_URL } from './academyExtras';

export const SECTOR_GOVERNANCE: Sector = {
  id: 'governance-iso',
  number: '07',
  districtName: 'The Compliance Spire',
  title: 'ISO 27001, CISSP & CISA',
  subtitle: 'Translate your technical fixes into enterprise-grade standards, audit evidence, and buyer trust.',
  difficulty: 'Advanced',
  imageUrl: GOVERNANCE_IMAGE_URL,
  badgeName: 'Governance Architect',
  badgeSummary: 'Mapped real-world app defenses to ISO/IEC 27001:2022, CISSP, CISA, and OWASP 2025.',
  accentHex: '#F59E0B',
  labTitle: 'Compliance Control Mapper',
  labSummary: 'Match four real vibe-coding security incidents to their exact ISO/IEC 27001:2022 Annex A control IDs and audit domain.',
  labXp: 280,
  mapPosition: { x: 50, y: 18 },
  lessons: [
    {
      id: 'gov-1',
      sectorId: 'governance-iso',
      order: 1,
      title: 'ISO/IEC 27001:2022 for Builders',
      subtitle: 'Mapping everyday vibe-coding fixes directly to official Annex A controls.',
      durationMin: 10,
      xpReward: 140,
      analogy: {
        headline: 'A building code for software businesses',
        comparison: 'ISO 27001 does not ask you to write exotic crypto. It checks that your locks (A.8.3), keys (A.5.17), safe wiring (A.8.28), and inspections (A.8.29) exist consistently.',
        vibeCodingRisk: 'Indie founders build awesome products, then stall for months when their first enterprise buyer asks for ISO 27001 readiness evidence.',
      },
      diagram: {
        title: 'From Code Fix to Enterprise Audit Evidence',
        subtitle: 'See how technical controls in Sectors 01–06 satisfy official ISO/IEC 27001:2022 Annex A clauses.',
        nodes: [
          { id: 'fix', label: 'Code Fix', sublabel: 'Proxy, RLS, $1', role: 'client', x: 85, y: 120 },
          { id: 'ctl', label: 'Annex A Control', sublabel: 'A.5.17 / A.8.3', role: 'guard', x: 270, y: 120 },
          { id: 'evd', label: 'Audit Evidence', sublabel: 'Checklist & logs', role: 'database', x: 465, y: 120 },
        ],
        attackEdges: [
          { from: 'fix', to: 'evd', label: 'Ad-hoc / no proof', status: 'exploit' },
        ],
        attackSteps: [
          {
            title: 'Informal security fails buyer review',
            caption: 'Even if your app is coded decently, having zero written controls, test logs, or separation of environments blocks enterprise contracts.',
            activeNodeIds: ['fix', 'evd'],
            activeEdgeIndices: [0],
            packetNote: 'Questionnaire: "Provide evidence for A.8.29" -> Missing',
            outcome: 'warning',
          },
        ],
        defenseEdges: [
          { from: 'fix', to: 'ctl', label: 'Maps to clause', status: 'safe' },
          { from: 'ctl', to: 'evd', label: 'Exportable proof', status: 'blocked' },
        ],
        defenseSteps: [
          {
            title: 'Tag every safeguard to Annex A',
            caption: 'Secrets isolation maps to A.5.17; RLS and owner checks map to A.8.3; SQLi/XSS defenses map to A.8.28.',
            activeNodeIds: ['fix', 'ctl'],
            activeEdgeIndices: [0],
            packetNote: 'Control matrix linked to live codebase',
            outcome: 'blocked',
          },
          {
            title: 'Keep lightweight reproducible evidence',
            caption: 'Save npm audit output, staging two-user test notes, and your signed VibeShield Markdown checklist per release.',
            activeNodeIds: ['ctl', 'evd'],
            activeEdgeIndices: [1],
            packetNote: 'Evidence verified -> Enterprise buyer approved',
            outcome: 'blocked',
          },
        ],
      },
      vulnerableCode: {
        filename: 'security-questionnaire.md (Unprepared)',
        language: 'md',
        highlightLine: 2,
        annotation: 'Vague assurances without mapped controls or reproducible evidence stall enterprise deals.',
        code: `Q: How do you satisfy ISO 27001 A.8.28 Secure Coding?
A: "We try to be careful and ask AI to make it secure."

Q: How do you prove A.8.31 Environment Separation?
A: "We test directly on the live production database."`,
      },
      patchedCode: {
        filename: 'security-questionnaire.md (Audit-Ready)',
        language: 'md',
        highlightLine: 2,
        annotation: 'Clear, specific controls linked to objective, repeatable evidence.',
        code: `Q: How do you satisfy ISO 27001 A.8.28 Secure Coding?
A: Parameterized SQL, JSX escaping, URL allowlists, npm audit, and PR checklist.

Q: How do you prove A.8.31 Environment Separation?
A: Isolated staging DB with synthetic test accounts; prod secrets restricted to deploy env.`,
      },
      keyTakeaways: [
        'A.5.17 covers secrets/keys, A.8.3 covers access restriction, A.8.28 covers secure coding, and A.5.21 covers ICT supply chain.',
        'A.8.29 requires security testing during development and acceptance—your pre-launch pen-test fulfills this spirit.',
        'A.8.31 separates dev, test, and production so experiments never expose live customer data.',
      ],
      vibePrompt: 'Create a SECURITY.md summary in my repo mapping our implemented controls (server-side secrets, auth ownership checks, parameterized queries, rate limits, and npm audit) to ISO/IEC 27001:2022 Annex A control IDs.',
    },
    {
      id: 'gov-2',
      sectorId: 'governance-iso',
      order: 2,
      title: 'CISSP & CISA Mental Models',
      subtitle: 'Understanding the exact 8 CISSP domains (2024) and 5 CISA domains (2024) in plain English.',
      durationMin: 9,
      xpReward: 140,
      analogy: {
        headline: 'Architect vs. Inspector',
        comparison: 'CISSP thinks like the master security architect designing all 8 layers of the building. CISA thinks like the independent auditor verifying every blueprint and alarm actually works.',
        vibeCodingRisk: 'Builders often jump straight into patching random bugs without learning how risk management, operations, and objective auditing fit together.',
      },
      diagram: {
        title: 'How Architecture (CISSP) Meets Assurance (CISA)',
        subtitle: 'Design controls broadly, then test them objectively with evidence.',
        nodes: [
          { id: 'rsk', label: 'Risk & Gov', sublabel: 'CISSP D1 · CISA D2', role: 'client', x: 80, y: 120 },
          { id: 'eng', label: 'Build Controls', sublabel: 'CISSP D3–D8', role: 'guard', x: 265, y: 120 },
          { id: 'aud', label: 'Audit & Evidence', sublabel: 'CISA D1 · D4–D5', role: 'database', x: 465, y: 120 },
        ],
        attackEdges: [
          { from: 'rsk', to: 'eng', label: 'No testing', status: 'warning' },
          { from: 'eng', to: 'aud', label: 'Unverified claims', status: 'exploit' },
        ],
        attackSteps: [
          {
            title: 'Controls decay silently',
            caption: 'A policy written once means nothing if a quick vibe-coded hotfix accidentally disables auth middleware or logging.',
            activeNodeIds: ['eng', 'aud'],
            activeEdgeIndices: [1],
            packetNote: 'Drift detected: route shipped without requireAuth',
            outcome: 'warning',
          },
        ],
        defenseEdges: [
          { from: 'rsk', to: 'eng', label: 'Prioritize threats', status: 'safe' },
          { from: 'eng', to: 'aud', label: 'Continuous proof', status: 'blocked' },
        ],
        defenseSteps: [
          {
            title: 'Risk guides where you spend time',
            caption: 'Protect secrets, payments, and PII first (CISSP Domain 1 & Domain 2) before minor cosmetic hardening.',
            activeNodeIds: ['rsk', 'eng'],
            activeEdgeIndices: [0],
            packetNote: 'High-impact assets mapped & prioritized',
            outcome: 'blocked',
          },
          {
            title: 'Auditing verifies reality',
            caption: 'Automated unit tests, two-account staging checks, and release logs satisfy CISA Domain 1 & Domain 4 assurance.',
            activeNodeIds: ['eng', 'aud'],
            activeEdgeIndices: [1],
            packetNote: 'Automated tests + checklist signed off',
            outcome: 'blocked',
          },
        ],
      },
      vulnerableCode: {
        filename: 'release-workflow (Unchecked)',
        language: 'sh',
        highlightLine: 2,
        annotation: 'No tests, no dependency check, no staging gate before pushing live.',
        code: `git add .
git commit -m "quick fix"
git push origin main  # straight to production customers`,
      },
      patchedCode: {
        filename: 'release-workflow (Assured)',
        language: 'sh',
        highlightLine: 3,
        annotation: 'Repeatable automated gates provide objective CISA-style audit evidence.',
        code: `npm run lint && npx tsx --test src/**/*.test.ts
npm audit --audit-level=high
npm run build   # deploy to staging -> verify -> promote to prod`,
      },
      keyTakeaways: [
        'CISSP (2024): Risk Management (16%) is the heaviest domain—always tie security back to business impact.',
        'CISA (2024): Operations & Resilience (26%) and Protection of Assets (26%) account for over half the exam.',
        'Even solo founders benefit hugely from combining builder speed with an auditor’s "show me the proof" habit.',
      ],
      vibePrompt: 'Add a lightweight pre-release verification script to package.json that runs type checking, unit tests, and npm audit so every deploy produces repeatable assurance evidence.',
    },
    {
      id: 'gov-3',
      sectorId: 'governance-iso',
      order: 3,
      title: 'OWASP Top 10 & LLM Top 10 (2025)',
      subtitle: 'What changed in 2025—and why vibe-coded AI apps sit right at the center of it.',
      durationMin: 9,
      xpReward: 150,
      analogy: {
        headline: 'The annual weather report for real-world breaches',
        comparison: 'OWASP ranks the actual ways attackers break live software today. The 2025 edition highlights supply chain failures and error mishandling alongside access control and prompt injection.',
        vibeCodingRisk: 'Every single risk in OWASP Top 10 (2025) and LLM Top 10 (2025) shows up routinely in unchecked AI-generated web apps.',
      },
      diagram: {
        title: 'Dual Shield: Web (A01–A10) + AI (LLM01–LLM10)',
        subtitle: 'Modern full-stack apps need both web and model-layer defenses.',
        nodes: [
          { id: 'usr', label: 'Untrusted Traffic', sublabel: 'Web + Prompts', role: 'attacker', x: 80, y: 120 },
          { id: 'web', label: 'Web Guardrails', sublabel: 'A01–A10 (2025)', role: 'guard', x: 265, y: 72 },
          { id: 'llm', label: 'AI Guardrails', sublabel: 'LLM01–10 (2025)', role: 'guard', x: 265, y: 168 },
          { id: 'app', label: 'Hardened App', sublabel: 'Safe & Resilient', role: 'database', x: 465, y: 120 },
        ],
        attackEdges: [
          { from: 'usr', to: 'web', label: 'IDOR / SSRF / SQLi', status: 'exploit' },
          { from: 'usr', to: 'llm', label: 'Prompt / Tool Abuse', status: 'exploit' },
        ],
        attackSteps: [
          {
            title: 'Web layer gaps expose core APIs',
            caption: 'Broken Access Control (A01:2025, now merging SSRF), Misconfiguration (A02), and Supply Chain Failures (A03) lead real breaches.',
            activeNodeIds: ['usr', 'web'],
            activeEdgeIndices: [0],
            packetNote: 'OWASP Web A01–A03 account for top breach impact',
            outcome: 'warning',
          },
          {
            title: 'AI layer gaps amplify damage',
            caption: 'Prompt Injection (LLM01), Excessive Agency (LLM06), and Unbounded Consumption (LLM10) turn helpful agents into liabilities.',
            activeNodeIds: ['usr', 'llm'],
            activeEdgeIndices: [1],
            packetNote: 'LLM01 + LLM06 combine to execute unsafe tools',
            outcome: 'breach',
          },
        ],
        defenseEdges: [
          { from: 'web', to: 'app', label: 'Verified controls', status: 'blocked' },
          { from: 'llm', to: 'app', label: 'Scoped & capped', status: 'blocked' },
        ],
        defenseSteps: [
          {
            title: 'Layered defense across both stacks',
            caption: 'Explore the interactive Standards Crosswalk tab to filter every lesson against exact 2025 OWASP, ISO 27001, CISSP, and CISA controls.',
            activeNodeIds: ['web', 'llm', 'app'],
            activeEdgeIndices: [0, 1],
            packetNote: 'Full Web + LLM 2025 coverage active',
            outcome: 'blocked',
          },
        ],
      },
      vulnerableCode: {
        filename: 'server/error-handler.ts',
        language: 'ts',
        highlightLine: 2,
        annotation: 'OWASP A10:2025 risk: leaking raw internal exceptions exposes paths, SQL, and versions.',
        code: `app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  res.status(500).json({ message: err.message, stack: err.stack });
});`,
      },
      patchedCode: {
        filename: 'server/error-handler.ts',
        language: 'ts',
        highlightLine: 3,
        annotation: 'Logs full details safely on the server while returning a clean generic error to clients.',
        code: `app.use((err: Error, req: Request, res: Response, _next: NextFunction) => {
  const ref = crypto.randomUUID().slice(0, 8);
  console.error({ ref, path: req.path, message: err.message });
  res.status(500).json({ error: 'Something went wrong.', referenceId: ref });
});`,
      },
      keyTakeaways: [
        'OWASP Top 10 (2025) introduced Software Supply Chain Failures (A03) and Mishandling of Exceptional Conditions (A10), and merged SSRF into A01.',
        'OWASP LLM Top 10 (2025) spotlighted System Prompt Leakage (LLM07), Vector/Embedding Weaknesses (LLM08), and Unbounded Consumption (LLM10).',
        'Head to the Standards tab to browse the full crosswalk and sit the Capstone Exam for your Practitioner Certificate.',
      ],
      vibePrompt: 'Add a centralized Express/API error handler that logs structured errors internally with a short reference ID and returns clean generic JSON messages to the client without stack traces.',
    },
  ],
  quiz: [
    {
      id: 'gov-q1',
      sectorId: 'governance-iso',
      scenarioTitle: 'ISO/IEC 27001:2022 Mapping',
      codeSnippet: `Finding: Live Stripe secret key baked into frontend bundle.`,
      question: 'Which ISO 27001:2022 Annex A control directly addresses secrets & authentication info?',
      options: [
        { id: 'a', label: 'A.5.17 Authentication information', detail: 'Covers handling of passwords, API keys, and tokens.' },
        { id: 'b', label: 'A.8.31 Separation of environments', detail: 'Covers dev, test, and production isolation.' },
        { id: 'c', label: 'A.5.19 Supplier relationships', detail: 'Covers third-party vendor governance.' },
      ],
      correctOptionId: 'a',
      explanation: 'A.5.17 governs the allocation and management of authentication information including API keys and credentials.',
      xpReward: 75,
    },
    {
      id: 'gov-q2',
      sectorId: 'governance-iso',
      scenarioTitle: 'OWASP Top 10 (2025) Update',
      codeSnippet: `Category spotlight: A03:2025`,
      question: 'Which new category highlights risks like slopsquatting and vulnerable npm dependencies?',
      options: [
        { id: 'a', label: 'A03:2025 Software Supply Chain Failures', detail: 'Directly covers dependencies, lockfiles, and build pipelines.' },
        { id: 'b', label: 'A09:2025 Security Logging and Alerting Failures', detail: 'Covers detection and alerting.' },
        { id: 'c', label: 'A07:2025 Authentication Failures', detail: 'Covers login and session management.' },
      ],
      correctOptionId: 'a',
      explanation: 'OWASP 2025 elevated Software Supply Chain Failures to A03 to reflect widespread dependency and CI/CD compromises.',
      xpReward: 75,
    },
    {
      id: 'gov-q3',
      sectorId: 'governance-iso',
      scenarioTitle: 'CISSP & CISA Weights (2024)',
      codeSnippet: `CISA Exam Content Outline (Aug 2024)`,
      question: 'Which two CISA domains together make up 52% of the exam?',
      options: [
        { id: 'a', label: 'Operations & Resilience (26%) + Protection of Assets (26%)', detail: 'Core operational & defensive assurance.' },
        { id: 'b', label: 'Auditing Process (18%) + IT Governance (18%)', detail: 'Together these are 36%.' },
        { id: 'c', label: 'Development (12%) + Auditing Process (18%)', detail: 'Together these are 30%.' },
      ],
      correctOptionId: 'a',
      explanation: 'Both Domain 4 (IS Operations and Business Resilience) and Domain 5 (Protection of Information Assets) carry 26% weight each.',
      xpReward: 75,
    },
  ],
};
