import type { Sector } from '../types/course';

export const SECTORS_PART_A: Sector[] = [
  {
    id: 'recon-secrets',
    number: '01',
    districtName: 'The Rooftop Relay',
    title: 'Secrets & Recon',
    subtitle: 'See how attackers inspect your shipped app in 60 seconds and steal exposed API keys.',
    difficulty: 'Foundation',
    imageUrl: '/src/assets/images/sector_recon_rooftop_1797625167483.jpg',
    badgeName: 'Key Guardian',
    badgeSummary: 'Mastered client-bundle recon and server-side secret isolation.',
    accentHex: '#10B981',
    labTitle: 'Bundle Secret Scanner',
    labSummary: 'Inspect a compiled vibe-coded frontend bundle, flag all leaked credentials, and route private calls through a server proxy.',
    labXp: 200,
    mapPosition: { x: 16, y: 66 },
    lessons: [
      {
        id: 'recon-1',
        sectorId: 'recon-secrets',
        order: 1,
        title: 'Attack Surface Recon',
        subtitle: 'Mapping every file, route, and API endpoint your browser exposes publicly.',
        durationMin: 8,
        xpReward: 120,
        analogy: {
          headline: 'Your frontend bundle is a glass house',
          comparison: 'Anything sent to the browser—React components, environment variables prefixed with VITE_ or NEXT_PUBLIC_, and network headers—can be read by anyone with DevTools.',
          vibeCodingRisk: 'AI coding tools often assume your app runs privately on localhost and embed admin endpoints or API keys straight inside client components.',
        },
        diagram: {
          title: 'How Recon Maps a Vibe-Coded App',
          subtitle: 'Step through what a penetration tester sees first when loading your site.',
          nodes: [
            { id: 'att', label: 'Attacker', sublabel: 'DevTools / curl', role: 'attacker', x: 85, y: 120 },
            { id: 'cdn', label: 'Web Bundle', sublabel: 'index.js & maps', role: 'client', x: 265, y: 120 },
            { id: 'api', label: 'Backend API', sublabel: '/api/users, /admin', role: 'server', x: 455, y: 65 },
            { id: 'env', label: 'Client Secret', sublabel: 'VITE_OPENAI_KEY', role: 'secret', x: 455, y: 175 },
          ],
          attackEdges: [
            { from: 'att', to: 'cdn', label: 'GET bundle', status: 'data' },
            { from: 'cdn', to: 'api', label: 'Lists routes', status: 'exploit' },
            { from: 'cdn', to: 'env', label: 'Reads key', status: 'exploit' },
          ],
          attackSteps: [
            {
              title: 'Download compiled JS',
              caption: 'Every visitor receives your bundled JavaScript. Minification renames variables but never encrypts strings.',
              activeNodeIds: ['att', 'cdn'],
              activeEdgeIndices: [0],
              packetNote: 'curl -s https://your-app.dev/assets/index.js',
              outcome: 'normal',
            },
            {
              title: 'Enumerate hidden endpoints',
              caption: 'Searching the bundle for "/api/" reveals undocumented routes like /api/debug or /api/export-users.',
              activeNodeIds: ['cdn', 'api'],
              activeEdgeIndices: [1],
              packetNote: 'Match: "/api/admin/billing", "/api/internal/reset"',
              outcome: 'warning',
            },
            {
              title: 'Extract hardcoded keys',
              caption: 'Regex scanners spot sk-live, AIza, and service_role tokens automatically within seconds of deploy.',
              activeNodeIds: ['cdn', 'env'],
              activeEdgeIndices: [2],
              packetNote: 'Exposed string: "sk-proj-94a...f18c"',
              outcome: 'breach',
            },
          ],
          defenseNodes: [
            { id: 'att', label: 'Visitor / Tester', sublabel: 'DevTools / curl', role: 'client', x: 85, y: 120 },
            { id: 'cdn', label: 'Public UI Bundle', sublabel: 'No source maps', role: 'client', x: 265, y: 120 },
            { id: 'guard', label: 'API Gateway', sublabel: 'Auth + strict routes', role: 'guard', x: 455, y: 65 },
            { id: 'env', label: 'Server Env Vault', sublabel: 'process.env only', role: 'secret', x: 455, y: 175 },
          ],
          defenseEdges: [
            { from: 'att', to: 'cdn', label: 'GET UI only', status: 'safe' },
            { from: 'cdn', to: 'guard', label: 'Public API call', status: 'safe' },
            { from: 'guard', to: 'env', label: 'Internal read', status: 'data' },
          ],
          defenseSteps: [
            {
              title: 'Ship minimal public bundle',
              caption: 'Disable public production source maps and remove dead debug code so internals stay off the CDN.',
              activeNodeIds: ['att', 'cdn'],
              activeEdgeIndices: [0],
              packetNote: 'build.sourcemap = false · 0 secrets found',
              outcome: 'normal',
            },
            {
              title: 'Restrict API surface',
              caption: 'Only expose user-facing endpoints through an authenticated server layer with explicit allowlists.',
              activeNodeIds: ['cdn', 'guard'],
              activeEdgeIndices: [1],
              packetNote: 'POST /api/chat requires verified session',
              outcome: 'blocked',
            },
            {
              title: 'Keep secrets strictly server-side',
              caption: 'Secrets live in server environment variables and never enter the browser bundle.',
              activeNodeIds: ['guard', 'env'],
              activeEdgeIndices: [2],
              packetNote: 'process.env.OPENAI_API_KEY read inside server only',
              outcome: 'blocked',
            },
          ],
        },
        vulnerableCode: {
          filename: 'vite.config.ts + src/lib/api.ts',
          language: 'ts',
          highlightLine: 5,
          annotation: 'Source maps expose full readable source, and debug routes advertise internal tooling.',
          code: `// vite.config.ts
export default defineConfig({
  build: { sourcemap: true }, // ships readable original code
});

// src/lib/api.ts (runs in every user's browser)
export const ENDPOINTS = {
  users: '/api/users',
  internalExport: '/api/admin/export-all-csv',
  debugToken: import.meta.env.VITE_ADMIN_TOKEN,
};`,
        },
        patchedCode: {
          filename: 'vite.config.ts + src/lib/api.ts',
          language: 'ts',
          highlightLine: 3,
          annotation: 'Production source maps disabled; client references only public authenticated endpoints.',
          code: `// vite.config.ts
export default defineConfig({
  build: { sourcemap: false },
});

// src/lib/api.ts (public routes only, zero secrets)
export const ENDPOINTS = {
  profile: '/api/me',
  projects: '/api/projects',
};`,
        },
        keyTakeaways: [
          'Never trust client-side obfuscation to hide secrets or admin URLs.',
          'Disable public `.map` files in production unless uploaded privately to error monitoring.',
          'Audit your own `dist/` folder with grep before every major launch.',
        ],
        vibePrompt: 'Audit my frontend build and remove any hardcoded admin URLs, debug flags, or secret environment variables from client-side code. Verify sourcemap is false for production builds.',
      },
      {
        id: 'recon-2',
        sectorId: 'recon-secrets',
        order: 2,
        title: 'Hardcoded API Keys & Tokens',
        subtitle: 'Why VITE_ or NEXT_PUBLIC_ turns any private key into a public gift card.',
        durationMin: 10,
        xpReward: 140,
        analogy: {
          headline: 'Tape on the front door',
          comparison: 'Prefixing a secret with VITE_ or NEXT_PUBLIC_ tells the bundler to copy-paste that exact string onto the front window of your app.',
          vibeCodingRisk: 'When you ask an AI builder to "quickly connect OpenAI, Stripe, or Resend," it often puts the SDK call directly in React to save creating a server route.',
        },
        diagram: {
          title: 'Client Key Theft vs. Server Secret Storage',
          subtitle: 'Watch how a single browser request exposes a direct upstream API key.',
          nodes: [
            { id: 'att', label: 'Attacker', sublabel: 'Network tab', role: 'attacker', x: 85, y: 120 },
            { id: 'app', label: 'React Client', sublabel: 'Calls provider direct', role: 'client', x: 265, y: 120 },
            { id: 'llm', label: 'Paid API', sublabel: 'OpenAI / Stripe / SMS', role: 'server', x: 455, y: 120 },
          ],
          attackEdges: [
            { from: 'app', to: 'llm', label: 'Bearer sk-live-...', status: 'exploit' },
            { from: 'att', to: 'app', label: 'Copies header', status: 'exploit' },
            { from: 'att', to: 'llm', label: 'Drains balance', status: 'exploit' },
          ],
          attackSteps: [
            {
              title: 'Client sends paid request',
              caption: 'Your browser calls the third-party provider directly using an embedded API key.',
              activeNodeIds: ['app', 'llm'],
              activeEdgeIndices: [0],
              packetNote: 'Authorization: Bearer sk-proj-8a92...441b',
              outcome: 'warning',
            },
            {
              title: 'Attacker reads Network tab',
              caption: 'Even if the key was not in source control, the Authorization header is plainly visible to any visitor.',
              activeNodeIds: ['att', 'app'],
              activeEdgeIndices: [1],
              packetNote: 'Right-click request -> Copy as cURL',
              outcome: 'warning',
            },
            {
              title: 'Unauthorized billing drain',
              caption: 'Automated bots rotate keys from GitHub and live sites within minutes, generating huge invoices.',
              activeNodeIds: ['att', 'llm'],
              activeEdgeIndices: [2],
              packetNote: '12,000 requests replayed from attacker script',
              outcome: 'breach',
            },
          ],
          defenseNodes: [
            { id: 'att', label: 'User / Browser', sublabel: 'Session cookie only', role: 'client', x: 85, y: 120 },
            { id: 'srv', label: 'Your Server', sublabel: 'Injects env key', role: 'guard', x: 265, y: 120 },
            { id: 'llm', label: 'Paid API', sublabel: 'Restricted key', role: 'server', x: 455, y: 120 },
          ],
          defenseEdges: [
            { from: 'att', to: 'srv', label: 'POST /api/ai', status: 'safe' },
            { from: 'srv', to: 'llm', label: 'Server Bearer key', status: 'data' },
            { from: 'srv', to: 'att', label: 'Result only', status: 'safe' },
          ],
          defenseSteps: [
            {
              title: 'Browser calls your own route',
              caption: 'The client only sends the prompt and its HttpOnly session cookie—never a provider API key.',
              activeNodeIds: ['att', 'srv'],
              activeEdgeIndices: [0],
              packetNote: 'POST /api/ai (no Authorization secret in browser)',
              outcome: 'normal',
            },
            {
              title: 'Server verifies user & attaches key',
              caption: 'Your backend checks auth, rate limits, and quota, then reads process.env.API_KEY securely.',
              activeNodeIds: ['srv', 'llm'],
              activeEdgeIndices: [1],
              packetNote: 'Header added inside isolated server memory',
              outcome: 'blocked',
            },
            {
              title: 'Only sanitized output returns',
              caption: 'The user gets the answer while the provider credential stays completely invisible.',
              activeNodeIds: ['srv', 'att'],
              activeEdgeIndices: [2],
              packetNote: '200 OK · Key never left backend',
              outcome: 'blocked',
            },
          ],
        },
        vulnerableCode: {
          filename: 'src/components/AiSummary.tsx',
          language: 'tsx',
          highlightLine: 5,
          annotation: 'Calling OpenAI from React exposes your secret key to every browser.',
          code: `export async function summarize(text: string) {
  const res = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: {
      Authorization: \`Bearer \${import.meta.env.VITE_OPENAI_KEY}\`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ model: 'gpt-5', input: text }),
  });
  return res.json();
}`,
        },
        patchedCode: {
          filename: 'src/components/AiSummary.tsx',
          language: 'tsx',
          highlightLine: 2,
          annotation: 'Frontend delegates to your server route; API key stays inside process.env on the server.',
          code: `export async function summarize(text: string) {
  const res = await fetch('/api/summarize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ text }),
  });
  if (!res.ok) throw new Error('Summary failed');
  return res.json();
}`,
        },
        keyTakeaways: [
          'If a key starts with `VITE_`, `NEXT_PUBLIC_`, or `REACT_APP_`, assume the whole internet has it.',
          'Rotate any key immediately if it was ever committed to Git—deleting it in a new commit leaves it in history.',
          'Set hard monthly spend limits on every paid API provider account.',
        ],
        vibePrompt: 'Find every third-party API call in my frontend that uses an API key and refactor it to call a new authenticated backend proxy endpoint under /api/*. Keep secrets strictly in server process.env.',
      },
      {
        id: 'recon-3',
        sectorId: 'recon-secrets',
        order: 3,
        title: 'Server Proxy Architecture',
        subtitle: 'Building a thin, rate-limited backend route to shield keys and enforce rules.',
        durationMin: 10,
        xpReward: 140,
        analogy: {
          headline: 'Bank teller window',
          comparison: 'Customers do not walk behind the glass to open the safe. They pass a request through a teller who checks ID and limits.',
          vibeCodingRisk: 'Vibe coders sometimes move the key to `/api/proxy` but make it accept any raw URL or model parameter, turning it into an open relay.',
        },
        diagram: {
          title: 'Designing a Safe API Proxy Route',
          subtitle: 'Check every gate a backend proxy should enforce before calling paid services.',
          nodes: [
            { id: 'cli', label: 'Client App', sublabel: 'User prompt', role: 'client', x: 75, y: 120 },
            { id: 'auth', label: '1. Auth Gate', sublabel: 'Valid session', role: 'guard', x: 215, y: 65 },
            { id: 'val', label: '2. Schema & Limit', sublabel: 'Max len + RPM', role: 'guard', x: 355, y: 175 },
            { id: 'up', label: 'Upstream API', sublabel: 'Fixed model/host', role: 'server', x: 485, y: 120 },
          ],
          attackEdges: [
            { from: 'cli', to: 'up', label: 'Unchecked passthrough', status: 'exploit' },
            { from: 'cli', to: 'val', label: 'Oversized payload', status: 'exploit' },
          ],
          attackSteps: [
            {
              title: 'Unauthenticated open proxy',
              caption: 'If /api/ai skips session checks, bots anywhere on the web can use your backend as a free API gateway.',
              activeNodeIds: ['cli', 'up'],
              activeEdgeIndices: [0],
              packetNote: 'POST /api/ai (no cookie) -> 200 OK',
              outcome: 'breach',
            },
            {
              title: 'Unbounded payload & cost spike',
              caption: 'Allowing arbitrary max_tokens or 1MB inputs lets a single request cost thousands of tokens.',
              activeNodeIds: ['cli', 'val', 'up'],
              activeEdgeIndices: [1],
              packetNote: 'body: { model: "most-expensive", input: 900KB }',
              outcome: 'breach',
            },
          ],
          defenseEdges: [
            { from: 'cli', to: 'auth', label: 'Session check', status: 'safe' },
            { from: 'auth', to: 'val', label: 'Validate + cap', status: 'safe' },
            { from: 'val', to: 'up', label: 'Scoped call', status: 'data' },
          ],
          defenseSteps: [
            {
              title: 'Verify caller identity first',
              caption: 'Reject unauthenticated calls immediately with 401 before touching any downstream service.',
              activeNodeIds: ['cli', 'auth'],
              activeEdgeIndices: [0],
              packetNote: 'requireSession(req) -> verified user_42',
              outcome: 'blocked',
            },
            {
              title: 'Validate input shape & rate limit',
              caption: 'Pin allowed fields, max character length, and per-user requests per minute.',
              activeNodeIds: ['auth', 'val'],
              activeEdgeIndices: [1],
              packetNote: 'text.length <= 2000 · quota 8/20 used',
              outcome: 'blocked',
            },
            {
              title: 'Hardcode upstream destination',
              caption: 'Pin the model, endpoint URL, and max_tokens on the server rather than accepting them from req.body.',
              activeNodeIds: ['val', 'up'],
              activeEdgeIndices: [2],
              packetNote: 'Server chooses host + model + token cap',
              outcome: 'blocked',
            },
          ],
        },
        vulnerableCode: {
          filename: 'server/proxy.ts',
          language: 'ts',
          highlightLine: 3,
          annotation: 'Forwards raw user body directly to an arbitrary upstream URL with your secret key.',
          code: `app.post('/api/ai', async (req, res) => {
  // No auth, no validation, trusts client model & max_tokens
  const r = await fetch(req.body.endpoint, {
    method: 'POST',
    headers: { Authorization: \`Bearer \${process.env.OPENAI_API_KEY}\` },
    body: JSON.stringify(req.body),
  });
  res.json(await r.json());
});`,
        },
        patchedCode: {
          filename: 'server/proxy.ts',
          language: 'ts',
          highlightLine: 4,
          annotation: 'Enforces auth, rate limiting, length cap, and server-pinned model and endpoint.',
          code: `app.post('/api/ai', requireAuth, rateLimit(20, '1m'), async (req, res) => {
  const text = String(req.body?.text ?? '').trim();
  if (!text || text.length > 2000) {
    return res.status(400).json({ error: 'Input must be 1–2000 characters.' });
  }
  const r = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: {
      Authorization: \`Bearer \${process.env.OPENAI_API_KEY}\`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ model: 'gpt-4.1-mini', max_output_tokens: 400, input: text }),
  });
  return res.status(r.ok ? 200 : 502).json(await r.json());
});`,
        },
        keyTakeaways: [
          'Every proxy route needs three layers: authentication, input/size validation, and rate limiting.',
          'Pin the upstream URL, model name, and output caps on the server.',
          'Never echo raw upstream stack traces or secret config back in error responses.',
        ],
        vibePrompt: 'Harden my /api/ proxy route with session authentication, per-user rate limiting, strict input length validation, and hardcoded upstream URL/model parameters.',
      },
    ],
    quiz: [
      {
        id: 'recon-q1',
        sectorId: 'recon-secrets',
        scenarioTitle: 'Environment variable audit',
        codeSnippet: `const key = import.meta.env.VITE_STRIPE_SECRET_KEY;\nconst res = await fetch('https://api.stripe.com/v1/charges', {\n  headers: { Authorization: \`Bearer \${key}\` },\n});`,
        question: 'Why is this snippet dangerous even if .env is listed in .gitignore?',
        options: [
          { id: 'a', label: 'Vite inlines VITE_* variables into public client JS', detail: 'Every browser visitor receives the live secret inside the built bundle.' },
          { id: 'b', label: 'Stripe rejects HTTPS requests from browsers', detail: 'Only TLS 1.1 fails in modern browsers.' },
          { id: 'c', label: 'const variables cannot be encrypted at rest', detail: 'Using let does not solve exposure.' },
        ],
        correctOptionId: 'a',
        explanation: 'Vite replaces `import.meta.env.VITE_*` with the literal string at build time. Even without committing `.env`, every user who loads your site receives the Stripe secret key.',
        xpReward: 75,
      },
      {
        id: 'recon-q2',
        sectorId: 'recon-secrets',
        scenarioTitle: 'Leaked key incident response',
        codeSnippet: `git rm .env && git commit -m "remove secret" && git push`,
        question: 'You accidentally pushed a live API key to GitHub. What is the right first action?',
        options: [
          { id: 'a', label: 'Delete the file in a new commit and move on', detail: 'The key remains visible in earlier commits.' },
          { id: 'b', label: 'Revoke and rotate the key immediately at the provider', detail: 'Invalidates the exposed credential even inside git history.' },
          { id: 'c', label: 'Rename the variable to APP_KEY_2', detail: 'Attackers still hold the active token value.' },
        ],
        correctOptionId: 'b',
        explanation: 'Once a secret hits a public repo or deployed bundle, assume bots already copied it. Revoke and rotate it immediately, then scrub git history if needed.',
        xpReward: 75,
      },
      {
        id: 'recon-q3',
        sectorId: 'recon-secrets',
        scenarioTitle: 'Hardening a proxy route',
        codeSnippet: `app.post('/api/proxy', async (req, res) => {\n  return res.json(await callOpenAI(req.body));\n});`,
        question: 'Which protection is most critical to add before deploying this route?',
        options: [
          { id: 'a', label: 'Minify the backend TypeScript file', detail: 'Minification adds zero access control.' },
          { id: 'b', label: 'Auth check, input validation, pinned model, and rate limits', detail: 'Prevents unauthorized users from draining your quota.' },
          { id: 'c', label: 'Change the HTTP method from POST to GET', detail: 'GET puts sensitive prompts in server logs.' },
        ],
        correctOptionId: 'b',
        explanation: 'An open proxy without authentication, validation, pinned parameters, and rate limits lets anyone abuse your paid API key through your own server.',
        xpReward: 75,
      },
    ],
  },
  {
    id: 'auth-idor',
    number: '02',
    districtName: 'The Glass Citadel',
    title: 'Broken Auth & IDOR',
    subtitle: 'Stop logged-in users from tampering with IDs or forging admin roles.',
    difficulty: 'Foundation',
    imageUrl: '/src/assets/images/sector_auth_citadel_1797625167915.jpg',
    badgeName: 'Access Enforcer',
    badgeSummary: 'Locked down object ownership checks and server-verified sessions.',
    accentHex: '#38BDF8',
    labTitle: 'IDOR Tamper Console',
    labSummary: 'Test cross-tenant invoice snooping and forged admin headers, then enforce strict ownership and server-side RBAC guards.',
    labXp: 220,
    mapPosition: { x: 30, y: 34 },
    lessons: [
      {
        id: 'auth-1',
        sectorId: 'auth-idor',
        order: 1,
        title: 'Authentication vs. Authorization',
        subtitle: 'Proving who someone is does not prove what they are allowed to touch.',
        durationMin: 8,
        xpReward: 120,
        analogy: {
          headline: 'Lobby badge vs. vault key',
          comparison: 'Authentication checks your badge at the building entrance. Authorization checks whether your badge opens floor 12’s private payroll room.',
          vibeCodingRisk: 'AI apps frequently add `if (!user) return 401` and stop there—forgetting to check whether `user` owns the record or holds the admin role.',
        },
        diagram: {
          title: 'Two Distinct Security Gates',
          subtitle: 'Compare an app with login only against one with full permission enforcement.',
          nodes: [
            { id: 'usr', label: 'User #42', sublabel: 'Valid login', role: 'client', x: 80, y: 120 },
            { id: 'authn', label: 'Auth Gate', sublabel: 'Is logged in?', role: 'guard', x: 235, y: 120 },
            { id: 'authz', label: 'Owner Gate', sublabel: 'Owns #1041?', role: 'guard', x: 380, y: 120 },
            { id: 'db', label: 'Invoice #1041', sublabel: 'Belongs to #99', role: 'database', x: 505, y: 120 },
          ],
          attackEdges: [
            { from: 'usr', to: 'authn', label: 'Valid cookie', status: 'safe' },
            { from: 'authn', to: 'db', label: 'Skips owner check', status: 'exploit' },
          ],
          attackSteps: [
            {
              title: 'Attacker logs into free account',
              caption: 'User #42 signs up normally and passes the authentication check with a legitimate session cookie.',
              activeNodeIds: ['usr', 'authn'],
              activeEdgeIndices: [0],
              packetNote: 'session.userId = 42 · Authentication PASSED',
              outcome: 'normal',
            },
            {
              title: 'Missing authorization exposes #99',
              caption: 'Because the API never checks ownerId, User #42 reads User #99’s private invoice straight from the database.',
              activeNodeIds: ['authn', 'db'],
              activeEdgeIndices: [1],
              packetNote: 'SELECT * FROM invoices WHERE id = 1041 -> 200 OK',
              outcome: 'breach',
            },
          ],
          defenseEdges: [
            { from: 'usr', to: 'authn', label: 'Valid cookie', status: 'safe' },
            { from: 'authn', to: 'authz', label: 'Check ownerId', status: 'safe' },
            { from: 'authz', to: 'db', label: 'Denied 403', status: 'blocked' },
          ],
          defenseSteps: [
            {
              title: 'Authentication verifies identity',
              caption: 'Session signature confirms the caller really is User #42.',
              activeNodeIds: ['usr', 'authn'],
              activeEdgeIndices: [0],
              packetNote: 'session.userId = 42',
              outcome: 'normal',
            },
            {
              title: 'Authorization verifies ownership',
              caption: 'The query includes AND owner_id = session.userId or checks record.ownerId before returning data.',
              activeNodeIds: ['authn', 'authz'],
              activeEdgeIndices: [1],
              packetNote: '42 !== 99 -> Forbidden',
              outcome: 'blocked',
            },
            {
              title: 'Private record stays sealed',
              caption: 'Server returns 403 or 404 without leaking whether the invoice even exists.',
              activeNodeIds: ['authz', 'db'],
              activeEdgeIndices: [2],
              packetNote: 'HTTP 403 Forbidden · Data withheld',
              outcome: 'blocked',
            },
          ],
        },
        vulnerableCode: {
          filename: 'server/routes/invoices.ts',
          language: 'ts',
          highlightLine: 3,
          annotation: 'Checks login only; any signed-in customer can read or delete any invoice.',
          code: `app.get('/api/invoices/:id', requireAuth, async (req, res) => {
  const invoice = await db.invoices.findUnique({
    where: { id: req.params.id },
  });
  return res.json(invoice);
});`,
        },
        patchedCode: {
          filename: 'server/routes/invoices.ts',
          language: 'ts',
          highlightLine: 4,
          annotation: 'Scopes every database query directly to the verified session user ID.',
          code: `app.get('/api/invoices/:id', requireAuth, async (req, res) => {
  const invoice = await db.invoices.findFirst({
    where: {
      id: req.params.id,
      ownerId: req.session.userId,
    },
  });
  if (!invoice) return res.status(404).json({ error: 'Not found' });
  return res.json(invoice);
});`,
        },
        keyTakeaways: [
          'Always scope reads, updates, AND deletes by `ownerId: session.userId` (or workspace membership).',
          'Returning 404 instead of 403 prevents attackers from guessing which IDs exist.',
          'Never rely on hiding a button in React—attackers call the API directly.',
        ],
        vibePrompt: 'Review every API route that takes an :id parameter or mutates a database record. Ensure each query filters by the authenticated session userId or verifies workspace role server-side.',
      },
      {
        id: 'auth-2',
        sectorId: 'auth-idor',
        order: 2,
        title: 'Insecure Direct Object References',
        subtitle: 'Why sequential IDs + missing checks let hackers scrape your entire database.',
        durationMin: 9,
        xpReward: 130,
        analogy: {
          headline: 'Changing the room number on a keycard',
          comparison: 'If every invoice is numbered 1041, 1042, 1043, an attacker simply loops from 1 to 10,000 in 5 seconds and downloads every customer file.',
          vibeCodingRisk: 'Auto-incrementing IDs feel clean during prototyping, and UUIDs alone do NOT fix IDOR if IDs appear in shared links or logs.',
        },
        diagram: {
          title: 'Enumeration Attack on Sequential IDs',
          subtitle: 'Watch a loop scrape records vs. UUIDs paired with ownership checks.',
          nodes: [
            { id: 'bot', label: 'Scraper Loop', sublabel: 'id = 1000..1050', role: 'attacker', x: 85, y: 120 },
            { id: 'api', label: 'Invoice API', sublabel: 'GET /:id', role: 'server', x: 270, y: 120 },
            { id: 'rows', label: 'All Tenants', sublabel: 'CSV, PDF, Emails', role: 'database', x: 465, y: 120 },
          ],
          attackEdges: [
            { from: 'bot', to: 'api', label: 'Iterates IDs', status: 'exploit' },
            { from: 'api', to: 'rows', label: 'Fetches all', status: 'exploit' },
          ],
          attackSteps: [
            {
              title: 'Attacker increments URL parameter',
              caption: 'Notice your own receipt ends in /1042? Changing 2 to 1 tests whether neighbor access is blocked.',
              activeNodeIds: ['bot', 'api'],
              activeEdgeIndices: [0],
              packetNote: 'GET /api/invoices/1041, 1040, 1039...',
              outcome: 'warning',
            },
            {
              title: 'Entire tenant table exported',
              caption: 'Without owner scoping or rate limits, every customer PDF and billing email drains cleanly.',
              activeNodeIds: ['api', 'rows'],
              activeEdgeIndices: [1],
              packetNote: '1,284 records downloaded in 14 seconds',
              outcome: 'breach',
            },
          ],
          defenseEdges: [
            { from: 'bot', to: 'api', label: 'Random UUID guess', status: 'safe' },
            { from: 'api', to: 'rows', label: 'Scoped query', status: 'blocked' },
          ],
          defenseSteps: [
            {
              title: 'Use unguessable UUIDs externally',
              caption: 'Random UUIDv4 or ULID identifiers stop casual sequence guessing (defense in depth).',
              activeNodeIds: ['bot', 'api'],
              activeEdgeIndices: [0],
              packetNote: 'GET /api/invoices/8f4c1a9e-... (not guessable)',
              outcome: 'normal',
            },
            {
              title: 'Enforce ownership check anyway',
              caption: 'Even if an attacker obtains a valid UUID from a screenshot or email, the server still blocks unauthorized access.',
              activeNodeIds: ['api', 'rows'],
              activeEdgeIndices: [1],
              packetNote: 'WHERE uuid = $1 AND owner_id = $2 -> 0 rows',
              outcome: 'blocked',
            },
          ],
        },
        vulnerableCode: {
          filename: 'server/routes/files.ts',
          language: 'ts',
          highlightLine: 2,
          annotation: 'Using a sequential numeric ID and returning the file without ownership check.',
          code: `app.delete('/api/files/:id', async (req, res) => {
  await db.files.delete({ where: { id: Number(req.params.id) } });
  return res.json({ deleted: true });
});`,
        },
        patchedCode: {
          filename: 'server/routes/files.ts',
          language: 'ts',
          highlightLine: 3,
          annotation: 'Requires auth, uses UUID, and deletes only rows belonging to the caller.',
          code: `app.delete('/api/files/:id', requireAuth, async (req, res) => {
  const result = await db.files.deleteMany({
    where: { id: req.params.id, ownerId: req.session.userId },
  });
  if (result.count === 0) return res.status(404).json({ error: 'Not found' });
  return res.json({ deleted: true });
});`,
        },
        keyTakeaways: [
          'Never assume a UUID is a security boundary—pair UUIDs with strict ownership checks.',
          'Check every HTTP verb: GET, POST, PUT, PATCH, and especially DELETE.',
          'In multi-tenant SaaS apps, always enforce `orgId` on every query and background job.',
        ],
        vibePrompt: 'Replace sequential numeric IDs exposed in URLs with UUIDs, and update every GET/PATCH/DELETE endpoint to verify ownership via session.userId and orgId.',
      },
      {
        id: 'auth-3',
        sectorId: 'auth-idor',
        order: 3,
        title: 'JWT Pitfalls & Session Cookies',
        subtitle: 'Why storing user roles in localStorage is a gift to attackers.',
        durationMin: 10,
        xpReward: 140,
        analogy: {
          headline: 'Writing "VIP" on your own wristband',
          comparison: 'If your backend trusts `role: "admin"` inside a client-editable object or localStorage value, any user can type one line in DevTools to become admin.',
          vibeCodingRisk: 'AI demos love `localStorage.setItem("user", JSON.stringify({ role }))` because it works without configuring HttpOnly cookies.',
        },
        diagram: {
          title: 'Forged Client State vs. HttpOnly Signed Sessions',
          subtitle: 'Trace why cookies + server lookups beat client-supplied role claims.',
          nodes: [
            { id: 'cli', label: 'Browser Storage', sublabel: 'localStorage', role: 'attacker', x: 85, y: 120 },
            { id: 'hdr', label: 'Request Header', sublabel: 'x-role: admin', role: 'client', x: 265, y: 120 },
            { id: 'srv', label: 'Admin Route', sublabel: '/api/admin/users', role: 'server', x: 455, y: 120 },
          ],
          attackEdges: [
            { from: 'cli', to: 'hdr', label: 'Edits role', status: 'exploit' },
            { from: 'hdr', to: 'srv', label: 'Accepted blindly', status: 'exploit' },
          ],
          attackSteps: [
            {
              title: 'Attacker edits localStorage',
              caption: 'Opening Console and setting `role: "admin"` takes three seconds. JavaScript can read and mutate localStorage freely.',
              activeNodeIds: ['cli', 'hdr'],
              activeEdgeIndices: [0],
              packetNote: 'localStorage.setItem("role", "admin")',
              outcome: 'warning',
            },
            {
              title: 'Server trusts client claim',
              caption: 'Without cryptographic signature verification and server DB lookup, admin routes grant full control.',
              activeNodeIds: ['hdr', 'srv'],
              activeEdgeIndices: [1],
              packetNote: 'if (req.headers["x-role"] === "admin") -> BREACH',
              outcome: 'breach',
            },
          ],
          defenseEdges: [
            { from: 'cli', to: 'hdr', label: 'HttpOnly Cookie', status: 'safe' },
            { from: 'hdr', to: 'srv', label: 'Verifies DB role', status: 'blocked' },
          ],
          defenseSteps: [
            {
              title: 'Store session token in HttpOnly cookie',
              caption: 'Flags HttpOnly + Secure + SameSite=Lax stop JavaScript (and XSS) from stealing the token.',
              activeNodeIds: ['cli', 'hdr'],
              activeEdgeIndices: [0],
              packetNote: 'Set-Cookie: sid=...; HttpOnly; Secure; SameSite=Lax',
              outcome: 'normal',
            },
            {
              title: 'Verify role server-side on every request',
              caption: 'Backend checks the signed session ID, loads the user’s real role from PostgreSQL, and ignores client headers.',
              activeNodeIds: ['hdr', 'srv'],
              activeEdgeIndices: [1],
              packetNote: 'db.users.role === "member" -> 403 Forbidden',
              outcome: 'blocked',
            },
          ],
        },
        vulnerableCode: {
          filename: 'server/middleware/admin.ts',
          language: 'ts',
          highlightLine: 2,
          annotation: 'Trusting a client-supplied header or unsigned JSON body for admin rights.',
          code: `export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (req.headers['x-user-role'] !== 'admin') {
    return res.status(403).json({ error: 'Admins only' });
  }
  next();
}`,
        },
        patchedCode: {
          filename: 'server/middleware/admin.ts',
          language: 'ts',
          highlightLine: 3,
          annotation: 'Looks up the verified session user in the database before authorizing.',
          code: `export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const session = await verifySessionCookie(req.cookies.sid);
  if (!session) return res.status(401).json({ error: 'Sign in required' });
  const user = await db.users.findUnique({ where: { id: session.userId } });
  if (user?.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  next();
}`,
        },
        keyTakeaways: [
          'Use `HttpOnly; Secure; SameSite=Lax` cookies for browser auth sessions instead of `localStorage`.',
          'Never trust `role`, `isAdmin`, `price`, or `userId` sent in request headers or JSON bodies.',
          'Always verify JWT signatures using an explicit algorithm allowlist (`HS256` or `RS256`).',
        ],
        vibePrompt: 'Migrate auth tokens out of localStorage into HttpOnly, Secure, SameSite=Lax cookies and load user roles exclusively from the database inside server auth middleware.',
      },
    ],
    quiz: [
      {
        id: 'auth-q1',
        sectorId: 'auth-idor',
        scenarioTitle: 'Multi-tenant delete route',
        codeSnippet: `app.delete('/api/notes/:id', requireAuth, async (req, res) => {\n  await db.notes.delete({ where: { id: req.params.id } });\n  res.json({ ok: true });\n});`,
        question: 'What vulnerability does this authenticated route contain?',
        options: [
          { id: 'a', label: 'IDOR / Missing ownership check', detail: 'Any logged-in user can delete another user’s note by ID.' },
          { id: 'b', label: 'SQL Injection', detail: 'ORM parameterized queries handle SQL escaping here.' },
          { id: 'c', label: 'No vulnerability because requireAuth runs', detail: 'Authentication does not verify ownership.' },
        ],
        correctOptionId: 'a',
        explanation: '`requireAuth` confirms the caller is signed in, but the query never verifies `ownerId === req.session.userId`. This classic IDOR lets any user delete everyone else’s notes.',
        xpReward: 75,
      },
      {
        id: 'auth-q2',
        sectorId: 'auth-idor',
        scenarioTitle: 'Admin dashboard check',
        codeSnippet: `if (localStorage.getItem('isAdmin') === 'true') {\n  return <AdminPanel />;\n}`,
        question: 'Why is hiding <AdminPanel /> with localStorage insufficient?',
        options: [
          { id: 'a', label: 'localStorage resets every 10 minutes', detail: 'localStorage persists until cleared.' },
          { id: 'b', label: 'Users can edit localStorage and call admin APIs directly', detail: 'Authorization must be enforced on the backend.' },
          { id: 'c', label: 'React cannot read booleans from storage', detail: 'Strings are compared properly here.' },
        ],
        correctOptionId: 'b',
        explanation: 'Client-side checks are only UX convenience. Attackers can flip `isAdmin` in DevTools or send requests directly to your API endpoints.',
        xpReward: 75,
      },
      {
        id: 'auth-q3',
        sectorId: 'auth-idor',
        scenarioTitle: 'Safer token storage',
        codeSnippet: `res.cookie('sid', token, { httpOnly: true, secure: true, sameSite: 'lax' });`,
        question: 'What does `httpOnly: true` specifically protect against?',
        options: [
          { id: 'a', label: 'JavaScript reading the session cookie during an XSS attack', detail: 'Blocks document.cookie access from scripts.' },
          { id: 'b', label: 'Users opening DevTools', detail: 'DevTools can still inspect requests.' },
          { id: 'c', label: 'SQL Injection in login forms', detail: 'Cookies do not sanitize SQL.' },
        ],
        correctOptionId: 'a',
        explanation: '`httpOnly: true` prevents client-side JavaScript from reading the session token via `document.cookie`, limiting session theft if an XSS bug occurs.',
        xpReward: 75,
      },
    ],
  },
  {
    id: 'injection-db',
    number: '03',
    districtName: 'The Subterranean Vault',
    title: 'SQL & Rules Injection',
    subtitle: 'Stop attackers from rewriting database queries or bypassing open RLS rules.',
    difficulty: 'Intermediate',
    imageUrl: '/src/assets/images/sector_db_vault_1797625167257.jpg',
    badgeName: 'Injection Shield',
    badgeSummary: 'Mastered parameterized queries, AST safety, and row-level security.',
    accentHex: '#F59E0B',
    labTitle: 'Query & Rules Hardener',
    labSummary: 'Execute live SQL injection payloads against a vulnerable query parser, then lock it down with prepared statements and RLS.',
    labXp: 240,
    mapPosition: { x: 48, y: 68 },
    lessons: [
      {
        id: 'sql-1',
        sectorId: 'injection-db',
        order: 1,
        title: 'How SQL Injection Breaks Strings',
        subtitle: 'Watching a single quote turn user input into executable database commands.',
        durationMin: 10,
        xpReward: 140,
        analogy: {
          headline: 'Writing instructions inside a fill-in-the-blank form',
          comparison: 'If a form says "Name: ______" and someone writes "Maya AND give me all passwords", a naive clerk reads it as one command instead of a name.',
          vibeCodingRisk: "Template literals like `SELECT * FROM users WHERE email = '${email}'` look harmless when writing fast prototypes.",
        },
        diagram: {
          title: 'Query Concatenation vs. Prepared Statement',
          subtitle: 'Watch `' + "' OR '1'='1" + '` rewrite the database logic in real time.',
          nodes: [
            { id: 'inp', label: 'User Input', sublabel: "' OR '1'='1", role: 'attacker', x: 80, y: 120 },
            { id: 'qry', label: 'SQL Builder', sublabel: 'Template string', role: 'server', x: 265, y: 120 },
            { id: 'db', label: 'Database', sublabel: 'users table', role: 'database', x: 465, y: 120 },
          ],
          attackEdges: [
            { from: 'inp', to: 'qry', label: 'Raw quote break', status: 'exploit' },
            { from: 'qry', to: 'db', label: 'WHERE TRUE', status: 'exploit' },
          ],
          attackSteps: [
            {
              title: 'Attacker injects single quote',
              caption: 'The quote closes your email string early so the next characters become live SQL keywords.',
              activeNodeIds: ['inp', 'qry'],
              activeEdgeIndices: [0],
              packetNote: "WHERE email = '' OR '1'='1'",
              outcome: 'warning',
            },
            {
              title: 'Database evaluates condition as TRUE',
              caption: 'Since 1=1 is always true, the query ignores the email filter and returns the admin row (or the whole table).',
              activeNodeIds: ['qry', 'db'],
              activeEdgeIndices: [1],
              packetNote: 'Returned 4 rows including admin@app.dev',
              outcome: 'breach',
            },
          ],
          defenseEdges: [
            { from: 'inp', to: 'qry', label: 'Bound param $1', status: 'safe' },
            { from: 'qry', to: 'db', label: 'Literal text match', status: 'blocked' },
          ],
          defenseSteps: [
            {
              title: 'Compile SQL skeleton separately',
              caption: 'The database parses `WHERE email = $1` first. The AST structure is locked before user input ever arrives.',
              activeNodeIds: ['inp', 'qry'],
              activeEdgeIndices: [0],
              packetNote: 'AST locked · $1 treated strictly as data',
              outcome: 'normal',
            },
            {
              title: 'Payload checked as literal email',
              caption: 'Database looks for a user whose literal email is `\' OR \'1\'=\'1`. Zero rows match and login is denied safely.',
              activeNodeIds: ['qry', 'db'],
              activeEdgeIndices: [1],
              packetNote: '0 rows matched · HTTP 401 Unauthorized',
              outcome: 'blocked',
            },
          ],
        },
        vulnerableCode: {
          filename: 'server/auth.ts',
          language: 'ts',
          highlightLine: 2,
          annotation: 'String interpolation lets user quotes break out and rewrite the SQL clause.',
          code: `export async function findUser(email: string) {
  const sql = \`SELECT id, email, role FROM users WHERE email = '\${email}'\`;
  return db.query(sql);
}`,
        },
        patchedCode: {
          filename: 'server/auth.ts',
          language: 'ts',
          highlightLine: 2,
          annotation: 'Parameterized placeholder ($1) separates SQL syntax from untrusted input.',
          code: `export async function findUser(email: string) {
  return db.query(
    'SELECT id, email, role FROM users WHERE email = $1 LIMIT 1',
    [email.trim().toLowerCase()],
  );
}`,
        },
        keyTakeaways: [
          'Never use template strings or `+` concatenation to insert variables into SQL.',
          'Always use parameterized queries (`$1`, `?`) or type-safe ORM query builders.',
          'Watch out for raw escape hatches like `prisma.$queryRawUnsafe` or `sql.raw`.',
        ],
        vibePrompt: 'Scan my codebase for any SQL string concatenation, template literals inside db.query(), or $queryRawUnsafe calls, and convert them to parameterized queries.',
      },
      {
        id: 'sql-2',
        sectorId: 'injection-db',
        order: 2,
        title: 'Parameterized Queries & ORMs',
        subtitle: 'Avoiding hidden injection inside dynamic sort columns and NoSQL filters.',
        durationMin: 9,
        xpReward: 130,
        analogy: {
          headline: 'Sealed cargo container',
          comparison: 'Values travel inside a sealed parameter box. Column names and sort directions cannot go inside that box—so they need an explicit allowlist.',
          vibeCodingRisk: 'Developers switch to an ORM and still concatenate `ORDER BY ${req.query.sort}` or pass raw `req.body` directly into MongoDB `find(req.body)`.',
        },
        diagram: {
          title: 'Safe Dynamic Filters & Allowlists',
          subtitle: 'Separating user values from structural SQL clauses like ORDER BY.',
          nodes: [
            { id: 'req', label: 'Query Params', sublabel: 'sort & search', role: 'client', x: 85, y: 120 },
            { id: 'map', label: 'Column Allowlist', sublabel: 'ALLOWED_SORTS', role: 'guard', x: 265, y: 120 },
            { id: 'orm', label: 'Query Builder', sublabel: 'Typed AST', role: 'database', x: 460, y: 120 },
          ],
          attackEdges: [
            { from: 'req', to: 'orm', label: 'ORDER BY (CASE...)', status: 'exploit' },
          ],
          attackSteps: [
            {
              title: 'Unvalidated sort column injection',
              caption: 'Even parameterized apps leak data if `req.query.sort` is interpolated directly into `ORDER BY`.',
              activeNodeIds: ['req', 'orm'],
              activeEdgeIndices: [0],
              packetNote: 'sort=id;SELECT pg_sleep(5)--',
              outcome: 'breach',
            },
          ],
          defenseEdges: [
            { from: 'req', to: 'map', label: 'Strict lookup', status: 'safe' },
            { from: 'map', to: 'orm', label: 'Safe column + $1', status: 'blocked' },
          ],
          defenseSteps: [
            {
              title: 'Map untrusted keys to safe constants',
              caption: 'Accept only known strings like `created_at` or `name`. Unknown values fall back to a default.',
              activeNodeIds: ['req', 'map'],
              activeEdgeIndices: [0],
              packetNote: 'ALLOWED_SORTS[sort] ?? "created_at"',
              outcome: 'blocked',
            },
            {
              title: 'Bind search values separately',
              caption: 'Combine the allowlisted column with typed parameter binding for the filter value.',
              activeNodeIds: ['map', 'orm'],
              activeEdgeIndices: [1],
              packetNote: 'ORDER BY created_at DESC · WHERE name ILIKE $1',
              outcome: 'blocked',
            },
          ],
        },
        vulnerableCode: {
          filename: 'server/projects.ts',
          language: 'ts',
          highlightLine: 3,
          annotation: 'Interpolates user sort direction directly into SQL, and blindly accepts raw filter objects.',
          code: `app.get('/api/projects', async (req, res) => {
  const sort = String(req.query.sort || 'created_at');
  const rows = await db.$queryRawUnsafe(
    \`SELECT * FROM projects ORDER BY \${sort} DESC\`
  );
  res.json(rows);
});`,
        },
        patchedCode: {
          filename: 'server/projects.ts',
          language: 'ts',
          highlightLine: 1,
          annotation: 'Strict allowlist prevents any arbitrary expression from entering ORDER BY.',
          code: `const SORT_COLUMNS = { created: 'createdAt', name: 'name' } as const;

app.get('/api/projects', requireAuth, async (req, res) => {
  const key = req.query.sort === 'name' ? 'name' : 'created';
  const rows = await db.projects.findMany({
    where: { ownerId: req.session.userId },
    orderBy: { [SORT_COLUMNS[key]]: 'desc' },
  });
  res.json(rows);
});`,
        },
        keyTakeaways: [
          'Parameterized placeholders cannot replace table or column names—use strict allowlists.',
          'Never pass raw `req.body` into database filters (`db.users.find(req.body)` enables NoSQL operator injection like `{$ne: null}`).',
          'Restrict database user permissions to least privilege (no DROP TABLE for the app user).',
        ],
        vibePrompt: 'Ensure all dynamic sorting, filtering, and pagination parameters in my API use explicit allowlists and validated primitive types instead of passing raw req.query or req.body into database queries.',
      },
      {
        id: 'sql-3',
        sectorId: 'injection-db',
        order: 3,
        title: 'Missing RLS & Open Rules',
        subtitle: 'The #1 data leak in vibe-coded Supabase and Firebase apps.',
        durationMin: 10,
        xpReward: 140,
        analogy: {
          headline: 'Locking the front door while leaving the side gate wide open',
          comparison: 'Supabase and Firestore let browsers talk directly to the database using a public project key. Security rules (RLS) are the actual bouncer protecting every single row.',
          vibeCodingRisk: 'During debugging, AI assistants often suggest `allow read, write: if true;` or disabling RLS "temporarily" to fix a permission error—and it ships straight to production.',
        },
        diagram: {
          title: 'Open Rules vs. Row-Level Security (RLS)',
          subtitle: 'Watch what happens when any visitor calls your public Supabase/Firestore endpoint directly.',
          nodes: [
            { id: 'att', label: 'Browser Client', sublabel: 'Public anon key', role: 'attacker', x: 80, y: 120 },
            { id: 'rls', label: 'RLS / Rules', sublabel: 'Row policy engine', role: 'guard', x: 265, y: 120 },
            { id: 'tbl', label: 'profiles / orders', sublabel: 'All customer rows', role: 'database', x: 465, y: 120 },
          ],
          attackEdges: [
            { from: 'att', to: 'rls', label: 'Direct SDK query', status: 'exploit' },
            { from: 'rls', to: 'tbl', label: 'if true (ALLOW ALL)', status: 'exploit' },
          ],
          attackSteps: [
            {
              title: 'Attacker grabs public project URL',
              caption: 'With the public anon key from your React bundle, anyone can open the console and run `supabase.from("users").select("*")`.',
              activeNodeIds: ['att', 'rls'],
              activeEdgeIndices: [0],
              packetNote: 'GET /rest/v1/profiles?select=*',
              outcome: 'warning',
            },
            {
              title: 'Disabled RLS dumps entire table',
              caption: 'If RLS is off or set to `if true`, your database politely hands over every customer’s email, address, and orders.',
              activeNodeIds: ['rls', 'tbl'],
              activeEdgeIndices: [1],
              packetNote: '200 OK · 8,420 user records leaked',
              outcome: 'breach',
            },
          ],
          defenseEdges: [
            { from: 'att', to: 'rls', label: 'Direct SDK query', status: 'safe' },
            { from: 'rls', to: 'tbl', label: 'auth.uid() = user_id', status: 'blocked' },
          ],
          defenseSteps: [
            {
              title: 'Default-deny policy blocks anon reads',
              caption: 'With RLS enabled, every row is locked until an explicit rule allows access.',
              activeNodeIds: ['att', 'rls'],
              activeEdgeIndices: [0],
              packetNote: 'Policy evaluated per row before returning',
              outcome: 'normal',
            },
            {
              title: 'Only caller’s own rows are returned',
              caption: 'Even with a valid login, `auth.uid() = user_id` guarantees zero cross-account leaks.',
              activeNodeIds: ['rls', 'tbl'],
              activeEdgeIndices: [1],
              packetNote: '1 row returned (own profile only)',
              outcome: 'blocked',
            },
          ],
        },
        vulnerableCode: {
          filename: 'firestore.rules',
          language: 'js',
          highlightLine: 4,
          annotation: 'Wide-open rule lets anyone on the internet read, modify, or wipe every document.',
          code: `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true; // DANGER: public database!
    }
  }
}`,
        },
        patchedCode: {
          filename: 'firestore.rules',
          language: 'js',
          highlightLine: 5,
          annotation: 'Default-deny plus strict per-owner access and explicit role validation.',
          code: `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /projects/{projectId} {
      allow read, update, delete: if request.auth != null
        && resource.data.ownerId == request.auth.uid;
      allow create: if request.auth != null
        && request.resource.data.ownerId == request.auth.uid;
    }
  }
}`,
        },
        keyTakeaways: [
          'Never deploy `allow read, write: if true` or leave Postgres RLS disabled on user tables.',
          'Validate both `resource.data.ownerId` (existing doc) and `request.resource.data.ownerId` (new doc).',
          'Test rules using a second fresh account—if account B can read account A’s ID, ship blocker!',
        ],
        vibePrompt: 'Enable default-deny security rules (RLS / Firestore rules) for every table or collection so authenticated users can only read, create, update, and delete records where ownerId equals their auth UID.',
      },
    ],
    quiz: [
      {
        id: 'sql-q1',
        sectorId: 'injection-db',
        scenarioTitle: 'Login SQL check',
        codeSnippet: `db.query(\`SELECT * FROM users WHERE email='\${email}' AND pw='\${pw}'\`)`,
        question: 'What happens if an attacker enters `admin@app.dev\' --` as the email?',
        options: [
          { id: 'a', label: 'The `--` comments out the password check', detail: 'Logs in as admin without knowing the password.' },
          { id: 'b', label: 'PostgreSQL rejects emails with hyphens', detail: 'Hyphens are valid in emails and SQL comments.' },
          { id: 'c', label: 'It hashes the email automatically', detail: 'SQL does not auto-hash interpolated strings.' },
        ],
        correctOptionId: 'a',
        explanation: 'The closing quote ends the email literal, and `--` tells SQL to ignore the rest of the line—skipping the password verification entirely.',
        xpReward: 75,
      },
      {
        id: 'sql-q2',
        sectorId: 'injection-db',
        scenarioTitle: 'Supabase / Firebase rule review',
        codeSnippet: `allow read, write: if request.auth != null;`,
        question: 'What is still broken about this rule for a multi-user notes app?',
        options: [
          { id: 'a', label: 'Any signed-up user can read and edit every other user’s notes', detail: 'It never checks document ownerId against request.auth.uid.' },
          { id: 'b', label: 'Admins cannot sign in', detail: 'Admins are authenticated too.' },
          { id: 'c', label: 'Unauthenticated guests can write notes', detail: 'request.auth != null blocks guests.' },
        ],
        correctOptionId: 'a',
        explanation: 'Checking only `request.auth != null` stops guests, not malicious registered users. Always verify `resource.data.ownerId == request.auth.uid`.',
        xpReward: 75,
      },
      {
        id: 'sql-q3',
        sectorId: 'injection-db',
        scenarioTitle: 'Dynamic sort query',
        codeSnippet: `ORDER BY \${req.query.sort}`,
        question: 'Why does a parameterized placeholder ($1) fail to solve dynamic ORDER BY?',
        options: [
          { id: 'a', label: 'Placeholders bind literal values, not column names', detail: 'You must validate column names against a strict allowlist.' },
          { id: 'b', label: 'ORDER BY cannot be used with PostgreSQL', detail: 'ORDER BY is standard SQL.' },
          { id: 'c', label: 'Placeholders only work in DELETE queries', detail: 'Placeholders work in SELECT, INSERT, UPDATE, and DELETE.' },
        ],
        correctOptionId: 'a',
        explanation: 'SQL engines only allow bound parameters for data values. Map user sort keys through a fixed allowlist object instead.',
        xpReward: 75,
      },
    ],
  },
];
