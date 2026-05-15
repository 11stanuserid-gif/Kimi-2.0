const STORAGE_KEYS = {
  history: 'nebula-forge-history',
  mode: 'nebula-forge-mode'
};

const defaultPrompt = 'Build me a food delivery app with admin dashboard';

const swarmAgents = [
  { id: 'planner', icon: '🧠', name: 'Planner Agent', short: 'Planner', status: 'Idle', progress: 0, log: 'Ready to analyze product intent and execution strategy.' },
  { id: 'ui', icon: '🎨', name: 'UI Agent', short: 'UI', status: 'Idle', progress: 0, log: 'Waiting for visual system instructions.' },
  { id: 'frontend', icon: '🧩', name: 'Frontend Agent', short: 'Frontend', status: 'Idle', progress: 0, log: 'Prepared to scaffold Next.js experience.' },
  { id: 'backend', icon: '⚙️', name: 'Backend Agent', short: 'Backend', status: 'Idle', progress: 0, log: 'Prepared to generate APIs and services.' },
  { id: 'database', icon: '🗃️', name: 'Database Agent', short: 'Database', status: 'Idle', progress: 0, log: 'Prepared to model entities and migrations.' },
  { id: 'debug', icon: '🛠', name: 'Debug Agent', short: 'Debug', status: 'Idle', progress: 0, log: 'Standing by for verification and error recovery.' },
  { id: 'deploy', icon: '🚀', name: 'Deploy Agent', short: 'Deploy', status: 'Idle', progress: 0, log: 'Ready to containerize and ship the app.' }
];

const singleAgent = [
  { id: 'fullstack', icon: '🤖', name: 'Fullstack Agent', short: 'Fullstack', status: 'Idle', progress: 0, log: 'Ready to plan, generate, debug, and deploy end-to-end.' }
];

const initialHistory = [
  { title: 'FoodFlow Commerce OS', subtitle: 'Next.js + Fastify + Postgres' },
  { title: 'Realtime CRM Workspace', subtitle: 'AI analytics + automation' },
  { title: 'Mobile Habit Companion', subtitle: 'Expo + Supabase orchestration' }
];

const baseFiles = [
  {
    path: '/apps/web/app/page.tsx',
    type: 'tsx',
    label: 'Customer landing page',
    content: `import { Hero } from '@/components/hero';
import { FeaturedRestaurants } from '@/components/featured-restaurants';
import { MobileNav } from '@/components/mobile-nav';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#050816] text-white">
      <Hero
        title="FoodFlow"
        subtitle="Order from the best local kitchens in minutes."
        primaryAction="Browse restaurants"
        secondaryAction="Open admin"
      />

      <section className="mx-auto max-w-7xl px-6 pb-16">
        <FeaturedRestaurants />
      </section>

      <MobileNav />
    </main>
  );
}`
  },
  {
    path: '/apps/web/app/admin/page.tsx',
    type: 'tsx',
    label: 'Admin dashboard',
    content: `import { RevenueChart } from '@/components/admin/revenue-chart';
import { OrdersTable } from '@/components/admin/orders-table';

export default function AdminDashboard() {
  return (
    <div className="space-y-8 p-8 text-slate-100">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Operations</p>
          <h1 className="text-3xl font-semibold tracking-tight">FoodFlow Admin Control</h1>
        </div>
        <button className="rounded-2xl bg-indigo-500 px-5 py-3 font-medium">Deploy Changes</button>
      </header>

      <RevenueChart />
      <OrdersTable />
    </div>
  );
}`
  },
  {
    path: '/apps/api/src/routes/orders.ts',
    type: 'ts',
    label: 'Orders API',
    content: `import { FastifyInstance } from 'fastify';
import { prisma } from '../services/prisma';

export async function orderRoutes(app: FastifyInstance) {
  app.get('/orders', async () => {
    const orders = await prisma.order.findMany({
      include: { customer: true, items: true, restaurant: true },
      orderBy: { createdAt: 'desc' }
    });

    return { orders };
  });

  app.post('/orders', async (request, reply) => {
    const payload = request.body as {
      customerId: string;
      restaurantId: string;
      items: Array<{ menuItemId: string; quantity: number }>;
    };

    const order = await prisma.order.create({
      data: {
        customerId: payload.customerId,
        restaurantId: payload.restaurantId,
        status: 'PENDING'
      }
    });

    return reply.code(201).send({ orderId: order.id });
  });
}`
  },
  {
    path: '/packages/db/schema.prisma',
    type: 'prisma',
    label: 'Database schema',
    content: `generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Restaurant {
  id          String   @id @default(cuid())
  name        String
  cuisine     String
  rating      Float    @default(5)
  menuItems   MenuItem[]
  orders      Order[]
  createdAt   DateTime @default(now())
}

model Customer {
  id          String   @id @default(cuid())
  fullName    String
  email       String   @unique
  orders      Order[]
}

model Order {
  id            String   @id @default(cuid())
  status        String
  restaurantId  String
  customerId    String
  createdAt     DateTime @default(now())

  restaurant    Restaurant @relation(fields: [restaurantId], references: [id])
  customer      Customer   @relation(fields: [customerId], references: [id])
  items         OrderItem[]
}

model MenuItem {
  id            String   @id @default(cuid())
  name          String
  price         Float
  restaurantId  String
  restaurant    Restaurant @relation(fields: [restaurantId], references: [id])
}

model OrderItem {
  id          String @id @default(cuid())
  quantity    Int
  orderId     String
  menuItemId  String
  order       Order @relation(fields: [orderId], references: [id])
}`
  },
  {
    path: '/apps/web/components/hero.tsx',
    type: 'tsx',
    label: 'Hero component',
    content: `type HeroProps = {
  title: string;
  subtitle: string;
  primaryAction: string;
  secondaryAction: string;
};

export function Hero({ title, subtitle, primaryAction, secondaryAction }: HeroProps) {
  return (
    <section className="relative overflow-hidden px-6 pt-24 pb-20">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(99,102,241,0.35),_transparent_40%)]" />
      <div className="relative mx-auto max-w-7xl rounded-[32px] border border-white/10 bg-white/5 p-10 backdrop-blur-xl">
        <p className="text-sm uppercase tracking-[0.32em] text-slate-400">AI generated commerce stack</p>
        <h1 className="mt-4 text-5xl font-semibold tracking-tight text-white">{title}</h1>
        <p className="mt-5 max-w-2xl text-lg text-slate-300">{subtitle}</p>
        <div className="mt-8 flex gap-4">
          <button className="rounded-2xl bg-indigo-500 px-6 py-3 font-semibold">{primaryAction}</button>
          <button className="rounded-2xl border border-white/10 px-6 py-3 text-slate-200">{secondaryAction}</button>
        </div>
      </div>
    </section>
  );
}`
  },
  {
    path: '/apps/api/src/index.ts',
    type: 'ts',
    label: 'API bootstrap',
    content: `import Fastify from 'fastify';
import cors from '@fastify/cors';
import { orderRoutes } from './routes/orders';

const app = Fastify({ logger: true });

await app.register(cors, { origin: true, credentials: true });
await app.register(orderRoutes, { prefix: '/api' });

app.get('/health', async () => ({ status: 'ok' }));

app.listen({ host: '0.0.0.0', port: 4000 })
  .then(() => app.log.info('FoodFlow API listening on http://localhost:4000'))
  .catch((error) => {
    app.log.error(error);
    process.exit(1);
  });`
  },
  {
    path: '/turbo.json',
    type: 'json',
    label: 'Monorepo pipeline',
    content: `{
  "$schema": "https://turbo.build/schema.json",
  "pipeline": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**", ".next/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "lint": {},
    "test": {}
  }
}`
  }
];

const previewTemplates = {
  loading: `<!DOCTYPE html><html><head><style>
    body{margin:0;font-family:Inter,Arial,sans-serif;background:#070b16;color:#fff;display:grid;place-items:center;height:100vh}
    .wrap{width:min(760px,90vw);padding:40px;border-radius:28px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);backdrop-filter:blur(20px)}
    .bar{height:12px;border-radius:999px;background:rgba(255,255,255,.08);overflow:hidden;margin-top:18px}
    .bar span{display:block;height:100%;width:56%;background:linear-gradient(90deg,#7aa3ff,#9b7cff,#52d5ff);animation:load 1.2s infinite alternate}
    @keyframes load{from{transform:translateX(-20%)}to{transform:translateX(30%)}}
    h1{margin:0 0 10px;font-size:42px;letter-spacing:-.04em}p{margin:0;color:rgba(255,255,255,.72);line-height:1.7}
  </style></head><body><div class="wrap"><small>Compiling runtime</small><h1>Building your application live</h1><p>Provisioning workspace, generating routes, wiring data models, and starting preview server.</p><div class="bar"><span></span></div></div></body></html>`,
  customer: `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"/><style>
    :root{--bg:#09101d;--panel:rgba(255,255,255,.08);--text:#eef3ff;--muted:rgba(238,243,255,.7);--accent:#7aa3ff;--accent2:#9b7cff}
    *{box-sizing:border-box}body{margin:0;font-family:Inter,Arial,sans-serif;color:var(--text);background:radial-gradient(circle at top right,rgba(122,163,255,.25),transparent 28%),radial-gradient(circle at top left,rgba(155,124,255,.22),transparent 28%),var(--bg)}
    .hero{padding:28px}.card{max-width:1120px;margin:0 auto;border-radius:32px;padding:32px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);backdrop-filter:blur(22px)}
    .top{display:flex;justify-content:space-between;gap:18px;align-items:center;flex-wrap:wrap}.pill{padding:10px 14px;border-radius:999px;background:rgba(255,255,255,.07);font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:var(--muted)}
    h1{margin:16px 0 10px;font-size:clamp(34px,5vw,64px);letter-spacing:-.05em}p{color:var(--muted);line-height:1.7;max-width:720px}.actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:24px}.btn{padding:14px 22px;border-radius:18px;border:0;font-weight:700}.btn.primary{background:linear-gradient(135deg,var(--accent),var(--accent2));color:#fff}.btn.secondary{background:rgba(255,255,255,.06);color:var(--text);border:1px solid rgba(255,255,255,.1)}
    .grid{max-width:1120px;margin:0 auto;padding:0 28px 28px;display:grid;grid-template-columns:1.3fr .7fr;gap:18px}.panel{border-radius:28px;padding:24px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08)}
    .restaurants{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:18px}.restaurant{padding:18px;border-radius:22px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08)}
    .restaurant strong,.stats strong{display:block;font-size:18px}.restaurant span,.stats span{display:block;margin-top:8px;color:var(--muted)}.map{height:100%;min-height:360px;background:linear-gradient(180deg,rgba(122,163,255,.15),rgba(82,213,255,.06));position:relative;overflow:hidden}.pin{position:absolute;width:16px;height:16px;border-radius:999px;background:#52d5ff;box-shadow:0 0 0 6px rgba(82,213,255,.15)}
    .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:20px}.stats div{padding:16px;border-radius:20px;background:rgba(255,255,255,.05)}
    @media(max-width:900px){.grid{grid-template-columns:1fr}.restaurants{grid-template-columns:1fr}.stats{grid-template-columns:1fr}}
  </style></head><body>
  <section class="hero"><div class="card"><div class="top"><div class="pill">FoodFlow AI Commerce</div><div class="pill">Live preview · customer experience</div></div><h1>Delicious meals, delivered with AI-powered speed.</h1><p>Discover curated restaurants, dynamic delivery ETAs, and personalized recommendations generated by your AI Developer OS.</p><div class="actions"><button class="btn primary">Browse Restaurants</button><button class="btn secondary">Open Admin Dashboard</button></div><div class="stats"><div><strong>1,280+</strong><span>Orders processed today</span></div><div><strong>14 min</strong><span>Average delivery time</span></div><div><strong>4.9 / 5</strong><span>Kitchen rating</span></div></div></div></section>
  <section class="grid"><div class="panel"><small>Featured restaurants</small><div class="restaurants"><div class="restaurant"><strong>Urban Bowl</strong><span>Healthy Asian bowls · 14 mins</span></div><div class="restaurant"><strong>Fire Crust Pizza</strong><span>Neapolitan pizza · 18 mins</span></div><div class="restaurant"><strong>Saffron Stories</strong><span>Indian comfort food · 22 mins</span></div></div></div><div class="panel map"><div class="pin" style="top:24%;left:30%"></div><div class="pin" style="top:52%;left:58%"></div><div class="pin" style="top:70%;left:36%"></div></div></section>
  </body></html>`,
  admin: `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"/><style>
    *{box-sizing:border-box}body{margin:0;font-family:Inter,Arial,sans-serif;background:#08111e;color:#eef4ff}main{padding:24px;display:grid;gap:18px}header,.panel{border-radius:28px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);padding:24px;backdrop-filter:blur(24px)}
    header{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}h1{margin:10px 0 0;font-size:clamp(30px,4vw,48px);letter-spacing:-.05em}p{color:rgba(238,244,255,.72)}.btn{padding:14px 20px;border-radius:18px;border:0;background:linear-gradient(135deg,#7aa3ff,#9b7cff);color:#fff;font-weight:700}
    .metrics{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}.metric,.row{padding:18px;border-radius:22px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08)}.metric strong{display:block;font-size:28px;margin-top:8px}.grid{display:grid;grid-template-columns:1.1fr .9fr;gap:18px}.chart{height:300px;display:flex;align-items:flex-end;gap:12px}.bar{flex:1;border-radius:16px 16px 8px 8px;background:linear-gradient(180deg,#52d5ff,#7aa3ff,#9b7cff)}table{width:100%;border-collapse:collapse}td,th{padding:14px 0;text-align:left;border-bottom:1px solid rgba(255,255,255,.06)}th{font-size:12px;text-transform:uppercase;letter-spacing:.18em;color:rgba(238,244,255,.46)}
    @media(max-width:900px){.metrics,.grid{grid-template-columns:1fr}}
  </style></head><body><main><header><div><small>AI Operations Center</small><h1>FoodFlow Admin Dashboard</h1><p>Monitor orders, dispatch riders, revenue, customer health, and store performance in one premium control room.</p></div><button class="btn">Ship release</button></header><section class="metrics"><div class="metric"><span>GMV</span><strong>$48.2k</strong></div><div class="metric"><span>Orders</span><strong>1,284</strong></div><div class="metric"><span>Active drivers</span><strong>146</strong></div><div class="metric"><span>NPS</span><strong>74</strong></div></section><section class="grid"><div class="panel"><small>Revenue trend</small><div class="chart"><div class="bar" style="height:38%"></div><div class="bar" style="height:55%"></div><div class="bar" style="height:72%"></div><div class="bar" style="height:68%"></div><div class="bar" style="height:88%"></div><div class="bar" style="height:96%"></div></div></div><div class="panel"><small>Operational alerts</small><div class="row">Driver allocation optimized in Downtown cluster</div><div class="row">Kitchen prep delay detected for Fire Crust Pizza</div><div class="row">Auto-launched retention campaign for high-value users</div></div></section><section class="panel"><small>Recent orders</small><table><thead><tr><th>Order</th><th>Customer</th><th>Status</th><th>Total</th></tr></thead><tbody><tr><td>#FF-1042</td><td>Aisha Khan</td><td>Preparing</td><td>$24.90</td></tr><tr><td>#FF-1041</td><td>Rohan Patel</td><td>Out for delivery</td><td>$18.40</td></tr><tr><td>#FF-1040</td><td>Sara Ahmed</td><td>Completed</td><td>$31.10</td></tr></tbody></table></section></main></body></html>`,
  deployed: `<!DOCTYPE html><html><head><style>
    body{margin:0;height:100vh;display:grid;place-items:center;font-family:Inter,Arial,sans-serif;background:#07111d;color:#eef4ff}
    .card{width:min(760px,90vw);padding:42px;border-radius:32px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);text-align:center;box-shadow:0 40px 80px rgba(0,0,0,.3)}
    .badge{display:inline-block;padding:10px 14px;border-radius:999px;background:rgba(86,242,180,.12);border:1px solid rgba(86,242,180,.2);color:#d7fff1;font-size:12px;letter-spacing:.18em;text-transform:uppercase}.check{width:72px;height:72px;border-radius:24px;background:linear-gradient(135deg,#56f2b4,#52d5ff);display:grid;place-items:center;margin:22px auto;font-size:32px;color:#021318}h1{margin:0;font-size:46px;letter-spacing:-.05em}p{margin:14px auto 0;max-width:560px;color:rgba(238,244,255,.72);line-height:1.75}
  </style></head><body><div class="card"><div class="badge">Deployment successful</div><div class="check">✓</div><h1>FoodFlow is live</h1><p>Your AI Developer Operating System completed planning, generation, debugging, preview validation, and cloud deployment. Production URL has been provisioned.</p></div></body></html>`
};

const state = {
  mode: localStorage.getItem(STORAGE_KEYS.mode) || 'swarm',
  history: loadHistory(),
  agents: [],
  files: [],
  streamItems: [],
  runId: 0,
  runtimeTimer: null,
  prompt: defaultPrompt,
  activeFilePath: '/apps/web/app/page.tsx'
};

const els = {
  promptInput: document.getElementById('promptInput'),
  conversationFeed: document.getElementById('conversationFeed'),
  agentsBoard: document.getElementById('agentsBoard'),
  agentMiniList: document.getElementById('agentMiniList'),
  fileList: document.getElementById('fileList'),
  streamList: document.getElementById('streamList'),
  codeEditor: document.getElementById('codeEditor'),
  editorBreadcrumb: document.getElementById('editorBreadcrumb'),
  historyList: document.getElementById('historyList'),
  historyCount: document.getElementById('historyCount'),
  fileCountBadge: document.getElementById('fileCountBadge'),
  metricFiles: document.getElementById('metricFiles'),
  metricAgents: document.getElementById('metricAgents'),
  metricRuntime: document.getElementById('metricRuntime'),
  metricDeploy: document.getElementById('metricDeploy'),
  terminalBody: document.getElementById('terminalBody'),
  terminalState: document.getElementById('terminalState'),
  previewFrame: document.getElementById('previewFrame'),
  previewOverlay: document.getElementById('previewOverlay'),
  routeLabel: document.getElementById('routeLabel'),
  browserUrl: document.getElementById('browserUrl'),
  systemStatusText: document.getElementById('systemStatusText'),
  mainGrid: document.getElementById('mainGrid'),
  previewBrowser: document.getElementById('previewBrowser'),
  sidebar: document.getElementById('sidebar'),
  appShell: document.getElementById('appShell')
};

function loadHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.history);
    if (!raw) return [...initialHistory];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length ? parsed : [...initialHistory];
  } catch {
    return [...initialHistory];
  }
}

function saveHistory() {
  localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(state.history.slice(0, 8)));
}

function init() {
  bindEvents();
  els.promptInput.value = state.prompt;
  applyMode(state.mode);
  renderHistory();
  renderFiles();
  renderEditor();
  appendTerminal('system', 'Nebula Forge initialized. Ready for orchestration.');
  setPreview('loading', '/boot', 'https://preview.local/bootstrap');
  setTimeout(() => runBuild(state.prompt), 500);
}

function bindEvents() {
  document.getElementById('runPromptBtn').addEventListener('click', () => runBuild(els.promptInput.value.trim() || defaultPrompt));
  document.getElementById('newProjectBtn').addEventListener('click', () => {
    els.promptInput.value = defaultPrompt;
    els.promptInput.focus();
    appendTerminal('system', 'New project canvas ready.');
  });
  document.getElementById('sidebarToggle').addEventListener('click', toggleSidebar);
  document.getElementById('clearTerminalBtn').addEventListener('click', () => {
    els.terminalBody.innerHTML = '';
    appendTerminal('system', 'Runtime console cleared.');
  });
  document.getElementById('refreshPreviewBtn').addEventListener('click', () => flashPreview('Refreshing preview runtime...'));
  document.getElementById('deployBtn').addEventListener('click', simulateManualDeploy);
  document.getElementById('exportBtn').addEventListener('click', exportWorkspace);

  document.querySelectorAll('#workspaceTabs .tab').forEach((tab) => {
    tab.addEventListener('click', () => switchTab(tab.dataset.tab));
  });

  document.querySelectorAll('#modeToggle .segment').forEach((segment) => {
    segment.addEventListener('click', () => applyMode(segment.dataset.mode));
  });

  document.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      els.promptInput.value = chip.textContent.trim().replace(' + ', ' with ');
      runBuild(els.promptInput.value);
    });
  });

  document.querySelectorAll('.device').forEach((deviceBtn) => {
    deviceBtn.addEventListener('click', () => setDevice(deviceBtn.dataset.device));
  });

  els.promptInput.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      runBuild(els.promptInput.value.trim() || defaultPrompt);
    }
  });

  initResizers();
}

function initResizers() {
  const verticalResizer = document.getElementById('verticalResizer');
  const terminalResizer = document.getElementById('terminalResizer');

  let draggingVertical = false;
  let draggingTerminal = false;

  verticalResizer.addEventListener('mousedown', () => { draggingVertical = true; document.body.style.userSelect = 'none'; });
  terminalResizer.addEventListener('mousedown', () => { draggingTerminal = true; document.body.style.userSelect = 'none'; });

  window.addEventListener('mousemove', (event) => {
    if (draggingVertical && window.innerWidth > 1180) {
      const rect = els.mainGrid.getBoundingClientRect();
      const rightWidth = Math.min(Math.max(window.innerWidth - event.clientX - 18, 320), window.innerWidth * 0.48);
      const percent = Math.round((rightWidth / rect.width) * 100);
      document.documentElement.style.setProperty('--preview-width', `${percent}%`);
    }

    if (draggingTerminal && window.innerWidth > 1180) {
      const height = Math.min(Math.max(window.innerHeight - event.clientY - 18, 180), 420);
      document.documentElement.style.setProperty('--terminal-height', `${height}px`);
    }
  });

  window.addEventListener('mouseup', () => {
    draggingVertical = false;
    draggingTerminal = false;
    document.body.style.userSelect = '';
  });
}

function toggleSidebar() {
  els.sidebar.classList.toggle('collapsed');
  els.appShell.classList.toggle('sidebar-collapsed');
}

function switchTab(tab) {
  document.querySelectorAll('#workspaceTabs .tab').forEach((button) => button.classList.toggle('active', button.dataset.tab === tab));
  document.querySelectorAll('.tab-panel').forEach((panel) => panel.classList.remove('active'));
  document.getElementById(`panel-${tab}`).classList.add('active');
}

function setDevice(device) {
  document.querySelectorAll('.device').forEach((button) => button.classList.toggle('active', button.dataset.device === device));
  els.previewBrowser.classList.remove('device-mobile', 'device-tablet');
  if (device === 'mobile') els.previewBrowser.classList.add('device-mobile');
  if (device === 'tablet') els.previewBrowser.classList.add('device-tablet');
}

function applyMode(mode) {
  state.mode = mode;
  localStorage.setItem(STORAGE_KEYS.mode, mode);
  document.querySelectorAll('#modeToggle .segment').forEach((segment) => segment.classList.toggle('active', segment.dataset.mode === mode));
  state.agents = clone(mode === 'swarm' ? swarmAgents : singleAgent);
  renderAgentMini();
  renderAgentsBoard();
  els.metricAgents.textContent = String(state.agents.length).padStart(2, '0');
}

function renderHistory() {
  els.historyCount.textContent = String(state.history.length).padStart(2, '0');
  els.historyList.innerHTML = state.history.map((item) => `
    <button class="history-item">
      <strong>${escapeHtml(item.title)}</strong>
      <span>${escapeHtml(item.subtitle)}</span>
    </button>
  `).join('');
}

function renderAgentMini() {
  els.agentMiniList.innerHTML = state.agents.map((agent) => `
    <div class="agent-mini ${agent.status !== 'Idle' ? 'online' : ''}">
      <div>
        <strong>${agent.icon} ${escapeHtml(agent.short)}</strong>
        <span>${escapeHtml(agent.status)}</span>
      </div>
      <div class="mini-indicator"></div>
    </div>
  `).join('');
}

function renderAgentsBoard() {
  els.agentsBoard.innerHTML = state.agents.map((agent) => `
    <article class="agent-card ${agent.status === 'Working' ? 'active' : ''} ${agent.status === 'Done' ? 'done' : ''} fade-in" data-agent-id="${agent.id}">
      <div class="agent-card-header">
        <div class="agent-id">
          <div class="agent-avatar">${agent.icon}</div>
          <div class="agent-meta">
            <strong>${escapeHtml(agent.name)}</strong>
            <span>${escapeHtml(agent.short)} pipeline</span>
          </div>
        </div>
        <div class="agent-status">${escapeHtml(agent.status)}</div>
      </div>
      <div class="agent-progress">
        <span>${agent.progress}% completed</span>
        <div class="progress-bar"><span style="width:${agent.progress}%"></span></div>
      </div>
      <div class="agent-log">${escapeHtml(agent.log)}</div>
    </article>
  `).join('');
}

function renderFiles() {
  els.fileCountBadge.textContent = String(state.files.length);
  els.metricFiles.textContent = String(state.files.length).padStart(2, '0');

  if (!state.files.length) {
    els.fileList.innerHTML = `<div class="stream-item"><div class="stream-dot">·</div><div><strong>No files yet</strong><small>Launch a build to watch files appear in real time.</small></div></div>`;
    els.streamList.innerHTML = `<div class="stream-item"><div class="stream-dot">∞</div><div><strong>Waiting for generation</strong><small>Architecture, code, and deployment events will stream here.</small></div></div>`;
    return;
  }

  els.fileList.innerHTML = state.files.map((file) => `
    <button class="file-item fade-in" data-file-path="${file.path}">
      <div class="file-icon">${file.type.toUpperCase().slice(0, 2)}</div>
      <div>
        <strong>${escapeHtml(file.path)}</strong>
        <small>${escapeHtml(file.label)}</small>
      </div>
    </button>
  `).join('');

  els.streamList.innerHTML = state.streamItems.map((item) => `
    <div class="stream-item fade-in">
      <div class="stream-dot">${escapeHtml(item.badge)}</div>
      <div>
        <strong>${escapeHtml(item.title)}</strong>
        <small>${escapeHtml(item.text)}</small>
      </div>
    </div>
  `).join('');

  els.fileList.querySelectorAll('[data-file-path]').forEach((button) => {
    button.addEventListener('click', () => {
      state.activeFilePath = button.dataset.filePath;
      switchTab('editor');
      renderEditor();
    });
  });
}

function renderEditor() {
  const file = state.files.find((entry) => entry.path === state.activeFilePath) || baseFiles.find((entry) => entry.path === state.activeFilePath) || { path: '/workspace/README', content: 'Run a build to inspect generated code.' };
  els.editorBreadcrumb.textContent = file.path;
  els.codeEditor.textContent = file.content;
}

function resetWorkspace(prompt) {
  state.runId += 1;
  state.prompt = prompt;
  state.files = [];
  state.streamItems = [];
  state.activeFilePath = baseFiles[0].path;
  state.agents = clone(state.mode === 'swarm' ? swarmAgents : singleAgent);
  els.conversationFeed.innerHTML = '';
  renderAgentMini();
  renderAgentsBoard();
  renderFiles();
  renderEditor();
  els.metricDeploy.textContent = 'Pending';
  els.terminalState.textContent = 'running';
  els.systemStatusText.textContent = 'Orchestration in progress';
  appendTerminal('system', '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  appendTerminal('command', `$ forge run --mode ${state.mode} --prompt "${prompt}"`);
  startRuntime();
  setPreview('loading', '/runtime/boot', 'https://preview.local/runtime/boot');
}

async function runBuild(prompt) {
  resetWorkspace(prompt);
  addUserPrompt(prompt);
  const aiBubble = addAiMessage('Autonomous Engineering Feed');

  const normalized = prompt.toLowerCase();
  const isFood = normalized.includes('food') || normalized.includes('delivery');
  const buildFiles = clone(baseFiles);
  const narrative = state.mode === 'swarm' ? buildSwarmTimeline(prompt, buildFiles, isFood) : buildSingleTimeline(prompt, buildFiles, isFood);
  const runId = state.runId;

  for (const event of narrative) {
    if (runId !== state.runId) return;
    if (event.delay) await wait(event.delay);
    if (runId !== state.runId) return;

    if (event.agentUpdates) {
      event.agentUpdates.forEach(updateAgent);
      renderAgentMini();
      renderAgentsBoard();
    }

    if (event.text) {
      await typeIntoBubble(aiBubble, event.title || 'System', event.text, runId);
    }

    if (event.files) {
      event.files.forEach((file) => addFile(file, event.fileBadge || 'ƒ'));
      renderFiles();
    }

    if (event.terminal) {
      event.terminal.forEach((line) => appendTerminal(line.type, line.text));
    }

    if (event.preview) {
      setPreview(event.preview.template, event.preview.route, event.preview.url);
    }

    if (event.deployState) {
      els.metricDeploy.textContent = event.deployState;
    }
  }

  finishRun(prompt, runId);
}

function buildSwarmTimeline(prompt, files, isFood) {
  return [
    {
      delay: 300,
      title: 'Planner Agent',
      text: `Mission received: “${prompt}”. Converting idea into requirements, execution graph, technical architecture, and user journeys.`,
      agentUpdates: [
        { id: 'planner', status: 'Working', progress: 18, log: 'Analyzing request, domain language, and delivery scope.' }
      ],
      terminal: [
        { type: 'system', text: 'planner> parsing goal, constraints, runtime targets' },
        { type: 'info', text: 'Detected stack preference: premium developer OS + realtime orchestration UI' }
      ]
    },
    {
      delay: 650,
      title: 'Planner Agent',
      text: 'Architecture established: Next.js app shell, Fastify API service, Prisma schema, monorepo pipeline, deployment workflow, and visual orchestration layer.',
      agentUpdates: [
        { id: 'planner', status: 'Done', progress: 100, log: 'Task graph approved. Launching specialized swarm agents in parallel.' },
        { id: 'ui', status: 'Working', progress: 20, log: 'Creating premium glassmorphism system and motion language.' },
        { id: 'frontend', status: 'Working', progress: 14, log: 'Scaffolding routes, layout shell, and live preview pipeline.' },
        { id: 'backend', status: 'Working', progress: 12, log: 'Generating Fastify server and modular API structure.' },
        { id: 'database', status: 'Working', progress: 16, log: 'Modeling restaurants, customers, orders, and menu items.' }
      ],
      terminal: [
        { type: 'command', text: 'pnpm create next-app apps/web --ts --tailwind --app' },
        { type: 'command', text: 'pnpm add fastify prisma @prisma/client framer-motion lucide-react' },
        { type: 'success', text: 'Workspace scaffolded successfully.' }
      ]
    },
    {
      delay: 650,
      title: 'UI + Frontend Agents',
      text: 'The UI system is generating cinematic panels, live agent cards, progressive streaming bubbles, drag-resizable panes, and a production-ready command center layout.',
      agentUpdates: [
        { id: 'ui', status: 'Working', progress: 54, log: 'Composing premium dark theme, gradients, blur, and kinetic panels.' },
        { id: 'frontend', status: 'Working', progress: 42, log: 'Generating Next.js routes, components, and responsive layouts.' }
      ],
      files: [files[0], files[1], files[4]],
      fileBadge: 'UI',
      terminal: [
        { type: 'info', text: 'frontend> creating app/page.tsx, app/admin/page.tsx, components/hero.tsx' },
        { type: 'info', text: 'ui> applying motion tokens, typography scale, glass shadows' }
      ],
      preview: { template: isFood ? 'customer' : 'loading', route: '/customer/home', url: 'https://preview.local/app/customer' }
    },
    {
      delay: 700,
      title: 'Backend + Database Agents',
      text: 'Data models, APIs, and operational services are being wired together. Orders, restaurants, menu items, customers, and health endpoints are now materializing.',
      agentUpdates: [
        { id: 'backend', status: 'Working', progress: 56, log: 'Wiring modular route handlers, service layer, and request validation.' },
        { id: 'database', status: 'Working', progress: 60, log: 'Prisma schema drafted and migration plan prepared.' }
      ],
      files: [files[2], files[3], files[5], files[6]],
      fileBadge: 'API',
      terminal: [
        { type: 'command', text: 'pnpm prisma generate && pnpm prisma migrate dev --name init' },
        { type: 'success', text: 'Database schema compiled and client generated.' },
        { type: 'info', text: 'backend> /api/orders and /health routes online' }
      ]
    },
    {
      delay: 700,
      title: 'Swarm Sync',
      text: 'Cross-agent synchronization complete. Frontend is consuming generated contracts, preview runtime is hot-reloading, and admin analytics widgets are streaming live.',
      agentUpdates: [
        { id: 'ui', status: 'Done', progress: 100, log: 'Premium interface system shipped with responsive behavior.' },
        { id: 'frontend', status: 'Working', progress: 86, log: 'Hydrating preview runtime and admin dashboard widgets.' },
        { id: 'backend', status: 'Done', progress: 100, log: 'API routes, server bootstrap, and health checks are stable.' },
        { id: 'database', status: 'Done', progress: 100, log: 'Schema locked. Seed strategy prepared for restaurants and orders.' },
        { id: 'debug', status: 'Working', progress: 32, log: 'Running type checks, linting, and hydration verification.' }
      ],
      terminal: [
        { type: 'command', text: 'pnpm turbo run build typecheck lint' },
        { type: 'warning', text: 'debug> minor hydration mismatch detected in dashboard stats widget' },
        { type: 'info', text: 'debug> auto-patching client component boundary' }
      ],
      preview: { template: 'admin', route: '/admin', url: 'https://preview.local/app/admin' }
    },
    {
      delay: 760,
      title: 'Debug Agent',
      text: 'TypeScript issues resolved, preview retested, and runtime logs cleared. The application is stable across desktop, tablet, and mobile breakpoints.',
      agentUpdates: [
        { id: 'frontend', status: 'Done', progress: 100, log: 'UI routes, components, and preview runtime all verified.' },
        { id: 'debug', status: 'Done', progress: 100, log: 'Type checks, linting, and preview smoke tests passed.' },
        { id: 'deploy', status: 'Working', progress: 42, log: 'Packaging production bundle and provisioning deployment target.' }
      ],
      terminal: [
        { type: 'success', text: '✓ TypeScript compilation passed' },
        { type: 'success', text: '✓ ESLint passed' },
        { type: 'success', text: '✓ Preview smoke tests passed on 3 breakpoints' }
      ]
    },
    {
      delay: 820,
      title: 'Deploy Agent',
      text: 'Production container built, environment secrets injected, preview promoted to live, and deployment metadata attached to project history.',
      agentUpdates: [
        { id: 'deploy', status: 'Done', progress: 100, log: 'Production release completed. URL and export bundle ready.' }
      ],
      terminal: [
        { type: 'command', text: 'docker build -t foodflow-app .' },
        { type: 'command', text: 'pnpm deploy --target production' },
        { type: 'success', text: 'Deployment completed: https://foodflow.preview.live' }
      ],
      preview: { template: 'deployed', route: '/deployment/success', url: 'https://foodflow.preview.live' },
      deployState: 'Live'
    }
  ];
}

function buildSingleTimeline(prompt, files, isFood) {
  return [
    {
      delay: 300,
      title: 'Fullstack Agent',
      text: `Analyzing request: “${prompt}”. Establishing product requirements, screens, APIs, entities, and deployment plan inside a unified execution thread.`,
      agentUpdates: [
        { id: 'fullstack', status: 'Working', progress: 18, log: 'Planning architecture, routes, and feature map.' }
      ],
      terminal: [
        { type: 'info', text: 'fullstack> planning architecture and selecting stack modules' }
      ]
    },
    {
      delay: 700,
      title: 'Fullstack Agent',
      text: 'Generating frontend shell, admin dashboard, Fastify API, Prisma schema, and monorepo automation in sequence while preserving shared contracts.',
      agentUpdates: [
        { id: 'fullstack', status: 'Working', progress: 52, log: 'Generating code across UI, backend, and data layers.' }
      ],
      files: files.slice(0, 5),
      fileBadge: 'FS',
      terminal: [
        { type: 'command', text: 'pnpm install && pnpm turbo run dev' },
        { type: 'success', text: 'Code generation pipeline active.' }
      ],
      preview: { template: isFood ? 'customer' : 'loading', route: '/customer/home', url: 'https://preview.local/app/customer' }
    },
    {
      delay: 760,
      title: 'Fullstack Agent',
      text: 'Running build validation, fixing generated errors, hydrating preview state, and preparing deployment manifest.',
      agentUpdates: [
        { id: 'fullstack', status: 'Working', progress: 84, log: 'Debugging and validating production build.' }
      ],
      files: files.slice(5),
      fileBadge: 'RUN',
      terminal: [
        { type: 'warning', text: 'build> resolving strict TypeScript constraint in API handler' },
        { type: 'success', text: 'build> fix applied automatically' }
      ],
      preview: { template: 'admin', route: '/admin', url: 'https://preview.local/app/admin' }
    },
    {
      delay: 850,
      title: 'Fullstack Agent',
      text: 'Production-ready application completed. Preview promoted, runtime verified, and export bundle prepared for download.',
      agentUpdates: [
        { id: 'fullstack', status: 'Done', progress: 100, log: 'Build, debug, preview, and deployment completed successfully.' }
      ],
      terminal: [
        { type: 'success', text: '✓ Build successful' },
        { type: 'success', text: '✓ Deployment successful: https://app.preview.live' }
      ],
      preview: { template: 'deployed', route: '/deployment/success', url: 'https://app.preview.live' },
      deployState: 'Live'
    }
  ];
}

function updateAgent(update) {
  const target = state.agents.find((agent) => agent.id === update.id);
  if (!target) return;
  Object.assign(target, update);
}

function addFile(file, badge) {
  if (state.files.some((entry) => entry.path === file.path)) return;
  state.files.push(file);
  state.streamItems.unshift({
    badge,
    title: `${file.path} generated`,
    text: file.label
  });
  state.activeFilePath = file.path;
  renderEditor();
}

function addUserPrompt(prompt) {
  const template = document.getElementById('conversationUserTemplate');
  const cloneNode = template.content.cloneNode(true);
  cloneNode.querySelector('h4').textContent = prompt;
  els.conversationFeed.appendChild(cloneNode);
  scrollToBottom(els.conversationFeed);
}

function addAiMessage(label) {
  const template = document.getElementById('conversationAgentTemplate');
  const cloneNode = template.content.cloneNode(true);
  cloneNode.querySelector('.eyebrow').textContent = label;
  const bubble = cloneNode.querySelector('.bubble-content');
  els.conversationFeed.appendChild(cloneNode);
  scrollToBottom(els.conversationFeed);
  return bubble;
}

async function typeIntoBubble(container, label, text, runId) {
  const paragraph = document.createElement('p');
  paragraph.className = 'fade-in';
  container.appendChild(paragraph);
  const header = container.parentElement.querySelector('.eyebrow');
  header.textContent = label;

  for (const char of text) {
    if (runId !== state.runId) return;
    paragraph.textContent += char;
    scrollToBottom(els.conversationFeed);
    await wait(char === ' ' ? 12 : 18);
  }
}

function appendTerminal(type, text) {
  const line = document.createElement('div');
  line.className = 'terminal-line';
  const prompt = document.createElement('span');
  prompt.className = 'prompt';
  prompt.textContent = terminalBadge(type);
  const content = document.createElement('span');
  content.innerHTML = colorTerminalText(type, text);
  line.append(prompt, content);
  els.terminalBody.appendChild(line);
  scrollToBottom(els.terminalBody);
}

function terminalBadge(type) {
  switch (type) {
    case 'command': return '❯';
    case 'success': return '✓';
    case 'warning': return '!';
    case 'system': return '●';
    default: return '›';
  }
}

function colorTerminalText(type, text) {
  const safe = escapeHtml(text);
  if (type === 'success') return `<span class="success">${safe}</span>`;
  if (type === 'warning') return `<span class="warning">${safe}</span>`;
  if (type === 'error') return `<span class="error">${safe}</span>`;
  if (type === 'command') return `<span>${safe}</span>`;
  return `<span class="dim">${safe}</span>`;
}

function setPreview(template, route, url) {
  flashPreview('Compiling preview...');
  setTimeout(() => {
    els.previewFrame.srcdoc = previewTemplates[template] || previewTemplates.loading;
    els.routeLabel.textContent = route;
    els.browserUrl.textContent = url;
  }, 180);
}

function flashPreview(message) {
  els.previewOverlay.querySelector('p').textContent = message;
  els.previewOverlay.classList.add('visible');
  clearTimeout(flashPreview.timer);
  flashPreview.timer = setTimeout(() => els.previewOverlay.classList.remove('visible'), 900);
}

function startRuntime() {
  clearInterval(state.runtimeTimer);
  const startedAt = performance.now();
  state.runtimeTimer = setInterval(() => {
    const elapsed = ((performance.now() - startedAt) / 1000).toFixed(1);
    els.metricRuntime.textContent = `${elapsed}s`;
  }, 120);
}

function finishRun(prompt, runId) {
  if (runId !== state.runId) return;
  clearInterval(state.runtimeTimer);
  els.terminalState.textContent = 'healthy';
  els.systemStatusText.textContent = 'Workspace ready · preview deployed';
  if (els.metricDeploy.textContent === 'Pending') {
    els.metricDeploy.textContent = 'Ready';
  }
  appendTerminal('system', 'Runtime console attached. Interactive preview is ready.');
  appendTerminal('info', `<span class="cursor"></span>`);
  pushHistory(prompt);
  renderHistory();
}

function pushHistory(prompt) {
  const concise = prompt.length > 30 ? `${prompt.slice(0, 30)}...` : prompt;
  const subtitle = state.mode === 'swarm' ? 'Swarm orchestration completed' : 'Single agent build completed';
  state.history.unshift({ title: concise, subtitle });
  state.history = state.history.slice(0, 8);
  saveHistory();
}

function simulateManualDeploy() {
  appendTerminal('command', 'forge deploy --manual --target production');
  appendTerminal('success', 'Manual deployment confirmed. Preview URL rotated successfully.');
  els.metricDeploy.textContent = 'Live';
  flashPreview('Re-validating production health...');
  setPreview('deployed', '/deployment/success', 'https://nebula-forge.live');
}

function exportWorkspace() {
  const payload = {
    project: state.prompt,
    mode: state.mode,
    generatedAt: new Date().toISOString(),
    files: state.files,
    agents: state.agents,
    previewUrl: els.browserUrl.textContent
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'nebula-forge-export.json';
  link.click();
  URL.revokeObjectURL(link.href);
  appendTerminal('success', 'Workspace exported as nebula-forge-export.json');
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function scrollToBottom(element) {
  element.scrollTop = element.scrollHeight;
}

function clone(data) {
  return JSON.parse(JSON.stringify(data));
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

init();
