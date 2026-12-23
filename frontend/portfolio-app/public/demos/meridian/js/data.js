/* Meridian · data layer: configuration, seed data, persistence */
const LS_KEY = 'meridian.db.v2';
const LS_UI = 'meridian.ui.v2';
let DB;

/* ---------- Static configuration ---------- */
const PRIORITIES = [
  { id: 'critical', name: 'Critical', rank: 0, color: 'var(--bad)' },
  { id: 'high', name: 'High', rank: 1, color: '#E8702A' },
  { id: 'medium', name: 'Medium', rank: 2, color: 'var(--accent)' },
  { id: 'low', name: 'Low', rank: 3, color: 'var(--ink-3)' },
];
const TASK_TYPES = ['task', 'story', 'bug', 'epic'];
const PROJECT_STATUSES = ['draft', 'proposed', 'approved', 'planned', 'active', 'on_hold', 'at_risk', 'completed', 'cancelled', 'archived'];
const DEP_TYPES = { FS: 'Finish → Start', SS: 'Start → Start', FF: 'Finish → Finish', SF: 'Start → Finish' };
const PROJECT_ROLES = ['Project Manager', 'Team Lead', 'Contributor', 'Sponsor', 'Client'];
const EXPENSE_CATS = ['Labor', 'Licences', 'Services', 'Travel', 'Equipment', 'Materials', 'Contingency'];
const RISK_CATS = ['Schedule', 'Cost', 'Scope', 'Technical', 'People', 'Vendor', 'Security', 'Quality'];
const DOC_CATS = ['Requirements', 'Design', 'Plan', 'Minutes', 'Contract', 'Evidence', 'Deliverable'];

/* Permissions: role caps apply to every project for "all" scope roles; "member" scope roles
   get project-level capabilities from their project role (PROLE_CAPS) on projects they belong to. */
const ROLES = {
  admin: { label: 'System Administrator', scope: 'all', caps: ['*'] },
  pmo: { label: 'Portfolio / PMO Manager', scope: 'all', caps: ['projects.create', 'projects.manage', 'tasks.create', 'tasks.edit', 'tasks.assign', 'tasks.update.own', 'time.log', 'time.approve', 'finance.view', 'risks.manage', 'changes.submit', 'changes.approve', 'approvals.act', 'resources.view', 'resources.manage', 'reports.view', 'audit.view', 'portfolio.view', 'intake.review', 'comment', 'files.upload'] },
  pm: { label: 'Project Manager', scope: 'member', caps: ['projects.create', 'reports.view', 'portfolio.view', 'resources.view', 'approvals.act', 'intake.submit'] },
  lead: { label: 'Team Lead', scope: 'member', caps: ['reports.view', 'resources.view', 'approvals.act'] },
  member: { label: 'Team Member', scope: 'member', caps: ['intake.submit'] },
  client: { label: 'Client / External Stakeholder', scope: 'member', caps: [] },
  finance: { label: 'Finance Officer', scope: 'all', caps: ['finance.view', 'finance.approve', 'approvals.act', 'reports.view', 'resources.view', 'portfolio.view', 'comment'] },
  exec: { label: 'Executive / Viewer', scope: 'all', caps: ['portfolio.view', 'reports.view', 'finance.view', 'resources.view'] },
};
const PROLE_CAPS = {
  'Project Manager': ['projects.manage', 'tasks.create', 'tasks.edit', 'tasks.assign', 'tasks.update.own', 'time.log', 'time.approve', 'finance.view', 'risks.manage', 'changes.submit', 'changes.approve', 'approvals.act', 'resources.view', 'reports.view', 'comment', 'files.upload', 'internal.view'],
  'Team Lead': ['tasks.create', 'tasks.edit', 'tasks.assign', 'tasks.update.own', 'time.log', 'time.approve', 'risks.manage', 'changes.submit', 'resources.view', 'comment', 'files.upload', 'internal.view'],
  'Contributor': ['tasks.create', 'tasks.update.own', 'time.log', 'comment', 'files.upload', 'risks.raise', 'internal.view'],
  'Sponsor': ['finance.view', 'changes.approve', 'comment', 'milestones.approve', 'internal.view'],
  'Client': ['comment', 'milestones.approve', 'client.portal'],
};
const ALL_PERMS = ['projects.create', 'projects.manage', 'tasks.create', 'tasks.edit', 'tasks.assign', 'tasks.update.own', 'time.log', 'time.approve', 'finance.view', 'finance.approve', 'risks.manage', 'risks.raise', 'changes.submit', 'changes.approve', 'approvals.act', 'resources.view', 'resources.manage', 'reports.view', 'audit.view', 'portfolio.view', 'intake.review', 'intake.submit', 'milestones.approve', 'comment', 'files.upload', 'internal.view', 'client.portal', 'admin.manage'];

/* ---------- Persistence ---------- */
function loadDB() {
  try { const s = localStorage.getItem(LS_KEY); if (s) { DB = JSON.parse(s); migrateDB(); applyRoleOverrides(); return; } } catch (e) { /* storage unavailable */ }
  DB = seed(); saveDB();
}
function migrateDB() {
  const d = { meetings: [], retros: [], requirements: [], importJobs: [], delegations: [], views: [], scheduled: [] };
  Object.entries(d).forEach(([k, v]) => { DB[k] ||= v; });
  DB.org.approval ||= { expenseFinance: 5000, changePmo: 20000, slaHours: 48 }; DB.org.features ||= {}; DB.org.retention ||= { archiveDays: 90, deleteYears: 7, legalHold: false };
}
function applyRoleOverrides() {
  if (DB.roleCaps) Object.entries(DB.roleCaps).forEach(([k, v]) => { if (ROLES[k] && k !== 'admin') ROLES[k].caps = v; });
  if (DB.proleCaps) Object.entries(DB.proleCaps).forEach(([k, v]) => { if (PROLE_CAPS[k]) PROLE_CAPS[k] = v; });
}
function saveDB() { try { localStorage.setItem(LS_KEY, JSON.stringify(DB)); } catch (e) { /* ignore */ } }
function resetDB() { try { localStorage.removeItem(LS_KEY); } catch (e) { /* ignore */ } DB = seed(); saveDB(); location.reload(); }

/* ---------- Seed ---------- */
function seed() {
  const rnd = mulberry(20260);
  const db = {
    meta: { seeded: TODAY, taskSeq: 0 },
    org: { name: 'Northbridge Group', fiscalStart: '01', tz: 'UTC', workweek: [1, 2, 3, 4, 5], currency: 'USD', thresholds: { schedulePct: 10, budgetPct: 10 }, approval: { expenseFinance: 5000, changePmo: 20000, slaHours: 48 }, features: {}, retention: { archiveDays: 90, deleteYears: 7, legalHold: false } },
    users: [], portfolios: [], projects: [], tasks: [], milestones: [], sprints: [], time: [], timesheets: {},
    allocations: [], leave: [], holidays: [], risks: [], issues: [], assumptions: [], depsExt: [], changes: [], expenses: [],
    approvals: [], comments: [], activity: [], audit: [], notifications: [], announcements: [], files: [], rules: [], ruleRuns: [],
    views: [], templates: [], retros: [], integrations: [], customFields: [], scheduled: [], delegations: [], meetings: [], requirements: [], importJobs: [],
    workflow: {
      statuses: [
        { id: 'backlog', name: 'Backlog', color: '#8A94A3', wip: 0 },
        { id: 'todo', name: 'To Do', color: '#5B7BB5', wip: 0 },
        { id: 'progress', name: 'In Progress', color: '#2547E8', wip: 6 },
        { id: 'review', name: 'In Review', color: '#9B5DE5', wip: 4 },
        { id: 'blocked', name: 'Blocked', color: '#D23B3B', wip: 0 },
        { id: 'done', name: 'Done', color: '#17956A', wip: 0 },
        { id: 'cancelled', name: 'Cancelled', color: '#6B7280', wip: 0 },
      ],
      transitions: {
        backlog: ['todo', 'cancelled'], todo: ['backlog', 'progress', 'blocked', 'cancelled'],
        progress: ['todo', 'review', 'blocked', 'cancelled'], review: ['progress', 'done', 'blocked'],
        blocked: ['todo', 'progress', 'cancelled'], done: ['progress'], cancelled: ['backlog'],
      },
      rules: { requireChecklist: true, blockOnDeps: true, reopenReason: true },
    },
  };

  const USERS = [
    ['u1', 'Amara Okafor', 'admin', 'Systems Administrator', 'IT', 40, 85, ['Security', 'Azure']],
    ['u2', 'Diego Marín', 'pmo', 'Head of PMO', 'PMO', 40, 140, ['Governance', 'Portfolio']],
    ['u3', 'Priya Raman', 'pm', 'Senior Project Manager', 'PMO', 40, 125, ['Delivery', 'Budgeting']],
    ['u4', 'Tomás Lindqvist', 'pm', 'Project Manager', 'PMO', 40, 115, ['Agile', 'Stakeholders']],
    ['u5', 'Sofia Bianchi', 'lead', 'Engineering Lead', 'Engineering', 40, 130, ['Architecture', '.NET', 'Azure']],
    ['u6', 'Kenji Watanabe', 'member', 'Backend Engineer', 'Engineering', 40, 105, ['.NET', 'SQL', 'Azure']],
    ['u7', 'Lena Hoffmann', 'member', 'Frontend Engineer', 'Engineering', 40, 100, ['React', 'TypeScript', 'UX']],
    ['u8', 'Marcus Bell', 'member', 'QA Analyst', 'Quality', 40, 80, ['Testing', 'Automation']],
    ['u9', 'Hana Cho', 'finance', 'Finance Business Partner', 'Finance', 40, 110, ['Forecasting', 'Controls']],
    ['u10', 'Elliot Grant', 'exec', 'Chief Operating Officer', 'Executive', 40, 220, ['Strategy']],
    ['u11', 'Nadia Rossi', 'client', 'Client Sponsor, Northwind Co.', 'External', 40, 0, ['Product']],
    ['u12', 'Raj Patel', 'member', 'Data Engineer', 'Data', 40, 110, ['Python', 'SQL', 'Spark']],
    ['u13', 'Chloe Dubois', 'member', 'Business Analyst', 'Data', 40, 95, ['Analysis', 'SQL', 'UX']],
  ];
  USERS.forEach(([id, name, role, title, dept, cap, rate, skills]) => db.users.push({
    id, name, role, title, dept, cap, rate, skills, active: true, tz: 'UTC', email: name.toLowerCase().replace(/[^a-z ]/g, '').replace(' ', '.') + '@northbridge.example', hours: '09:00–17:30', mfa: ['u1', 'u2', 'u3'].includes(id),
  }));

  db.holidays = [{ date: `${TODAY.slice(0, 4)}-12-25`, name: 'Christmas Day' }, { date: `${+TODAY.slice(0, 4) + 1}-01-01`, name: "New Year's Day" }, { date: `${TODAY.slice(0, 4)}-12-26`, name: 'Boxing Day' }];
  db.leave = [{ id: 'l1', u: 'u7', from: addD(TODAY, 20), to: addD(TODAY, 27), type: 'Annual leave' }, { id: 'l2', u: 'u6', from: addD(TODAY, 9), to: addD(TODAY, 11), type: 'Training' }];

  db.portfolios = [
    { id: 'pf1', name: 'Core Systems Modernisation', owner: 'u2', theme: 'Operational excellence' },
    { id: 'pf2', name: 'Customer Experience', owner: 'u10', theme: 'Growth' },
  ];

  /* ----- projects ----- */
  const mkProject = o => {
    const p = { seq: 0, members: [], phases: [], objectives: '', assumptions: '', exclusions: '', category: 'Technology', confidentiality: 'Internal', tags: [], currency: 'USD', tolerance: { schedule: 10, budget: 10 }, baselines: [], budget: { lines: [] }, closure: null, intake: null, type: 'waterfall', ...o };
    db.projects.push(p); return p;
  };
  const PH = ['Initiation', 'Planning', 'Execution', 'Monitoring', 'Closure'];
  const phases = (s, f) => { const n = diffD(f, s); return PH.map((name, i) => ({ id: 'ph' + i, name, start: addD(s, Math.round(n * [0, .08, .18, .85, .93][i])), end: addD(s, Math.round(n * [.08, .18, .85, .93, 1][i])) })); };

  const atlas = mkProject({ id: 'p1', code: 'ATL', name: 'Atlas ERP Migration', client: 'Internal — Finance & Operations', sponsor: 'u10', manager: 'u3', start: addD(TODAY, -84), finish: addD(TODAY, 70), status: 'active', priority: 'high', dept: 'Finance', portfolioId: 'pf1', theme: 'Operational excellence', costCenter: 'CC-4410', location: 'Manila', type: 'waterfall',
    desc: 'Replace the legacy finance and payroll ERP with a cloud platform, migrating ten years of ledger history and integrating banking, payroll and reporting feeds.',
    objectives: 'Close books in 4 days (from 9). Retire three legacy systems. Zero unreconciled balances at cutover.',
    members: [['u3', 'Project Manager'], ['u5', 'Team Lead'], ['u6', 'Contributor'], ['u12', 'Contributor'], ['u13', 'Contributor'], ['u8', 'Contributor'], ['u10', 'Sponsor']].map(([u, role]) => ({ u, role })),
    budget: { lines: [{ cat: 'Labor', amount: 270000 }, { cat: 'Licences', amount: 90000 }, { cat: 'Services', amount: 70000 }, { cat: 'Travel', amount: 15000 }, { cat: 'Contingency', amount: 35000 }] }, tags: ['erp', 'finance'] });
  atlas.phases = phases(atlas.start, atlas.finish);
  const halo = mkProject({ id: 'p2', code: 'HLO', name: 'Halo Mobile App', client: 'Internal — Product', sponsor: 'u10', manager: 'u4', start: addD(TODAY, -62), finish: addD(TODAY, 49), status: 'active', priority: 'high', dept: 'Product', portfolioId: 'pf2', theme: 'Growth', costCenter: 'CC-5120', location: 'Remote', type: 'agile',
    desc: 'Native iOS and Android companion app that lets field teams capture, update and sync work offline.',
    objectives: '40k monthly active users in 90 days. 4.5★ store rating. Offline-first with under 2s cold start.',
    members: [['u4', 'Project Manager'], ['u6', 'Contributor'], ['u7', 'Contributor'], ['u8', 'Contributor'], ['u5', 'Team Lead'], ['u10', 'Sponsor']].map(([u, role]) => ({ u, role })),
    budget: { lines: [{ cat: 'Labor', amount: 190000 }, { cat: 'Licences', amount: 18000 }, { cat: 'Services', amount: 28000 }, { cat: 'Equipment', amount: 9000 }, { cat: 'Contingency', amount: 15000 }] }, tags: ['mobile', 'product'] });
  halo.phases = phases(halo.start, halo.finish);
  const beacon = mkProject({ id: 'p3', code: 'BCN', name: 'Beacon Data Platform', client: 'Internal — Data Office', sponsor: 'u10', manager: 'u3', start: addD(TODAY, -100), finish: addD(TODAY, 30), status: 'at_risk', priority: 'critical', dept: 'Data', portfolioId: 'pf1', theme: 'Operational excellence', costCenter: 'CC-6205', location: 'Singapore', type: 'hybrid', tolerance: { schedule: 10, budget: 8 },
    desc: 'Unified lakehouse for finance, operations and customer data with governed metrics and executive dashboards.',
    objectives: 'Single source of truth for 12 core metrics. Nightly refresh under 2 hours. Self-service semantic layer.',
    members: [['u3', 'Project Manager'], ['u5', 'Team Lead'], ['u12', 'Contributor'], ['u13', 'Contributor'], ['u6', 'Contributor'], ['u7', 'Contributor'], ['u8', 'Contributor'], ['u10', 'Sponsor']].map(([u, role]) => ({ u, role })),
    budget: { lines: [{ cat: 'Labor', amount: 230000 }, { cat: 'Licences', amount: 70000 }, { cat: 'Services', amount: 60000 }, { cat: 'Contingency', amount: 30000 }] }, tags: ['data', 'analytics'] });
  beacon.phases = phases(beacon.start, beacon.finish);
  const compass = mkProject({ id: 'p4', code: 'CMP', name: 'Compass Client Portal', client: 'Northwind Co.', sponsor: 'u10', manager: 'u4', start: addD(TODAY, -14), finish: addD(TODAY, 120), status: 'active', priority: 'medium', dept: 'Client Services', portfolioId: 'pf2', theme: 'Growth', costCenter: 'CC-7001', location: 'London', type: 'waterfall',
    desc: 'Branded self-service portal where Northwind staff track orders, approve deliverables and raise requests.',
    objectives: 'Cut inbound support email by 35%. Portal adoption above 80% of named users in 60 days.',
    members: [['u4', 'Project Manager'], ['u7', 'Contributor'], ['u13', 'Contributor'], ['u8', 'Contributor'], ['u11', 'Client'], ['u10', 'Sponsor']].map(([u, role]) => ({ u, role })),
    budget: { lines: [{ cat: 'Labor', amount: 95000 }, { cat: 'Licences', amount: 12000 }, { cat: 'Services', amount: 15000 }, { cat: 'Contingency', amount: 8000 }] }, tags: ['client', 'portal'] });
  compass.phases = phases(compass.start, compass.finish);
  // Two proposals in intake
  [
    { id: 'p5', code: 'VGA', name: 'Vega Supplier Portal', client: 'Internal — Procurement', sponsor: 'u9', manager: 'u3', start: addD(TODAY, 45), finish: addD(TODAY, 200), status: 'proposed', priority: 'medium', dept: 'Procurement', portfolioId: 'pf1', desc: 'Self-service onboarding and invoice tracking for 600 suppliers.', members: [], intake: { cost: 210000, benefits: 'Cuts supplier onboarding from 21 to 5 days; removes 1.5 FTE of manual invoice chasing.', case: 'Supplier onboarding is the top driver of late-payment penalties ($84k last year).', scores: { strategic: 4, value: 4, urgency: 3, effort: 3, risk: 2, capacity: 3 }, submitted: addD(TODAY, -9), by: 'u9' } },
    { id: 'p6', code: 'ORN', name: 'Orion Analytics Refresh', client: 'Internal — Data Office', sponsor: 'u10', manager: 'u4', start: addD(TODAY, 60), finish: addD(TODAY, 240), status: 'proposed', priority: 'low', dept: 'Data', portfolioId: 'pf2', desc: 'Re-platform legacy BI reports onto the Beacon semantic layer.', members: [], intake: { cost: 140000, benefits: 'Retire 140 legacy reports; one governed metric catalogue.', case: 'Depends on Beacon delivery; value realised only after the semantic layer is live.', scores: { strategic: 3, value: 3, urgency: 2, effort: 4, risk: 3, capacity: 2 }, submitted: addD(TODAY, -3), by: 'u4' } },
  ].forEach(o => { const p = mkProject(o); p.phases = phases(p.start, p.finish); });

  /* ----- tasks ----- */
  const rows = {
    p1: [
      ['Project charter & governance', 'task', 'done', 'high', 'u3', -84, 5, 24, '', 0, 'Initiation'],
      ['Current-state process mapping', 'task', 'done', 'medium', 'u13', -80, 14, 80, '1', 0, 'Planning'],
      ['Data migration strategy', 'task', 'done', 'high', 'u12', -70, 10, 60, '2', 0, 'Planning'],
      ['Target architecture design', 'task', 'done', 'high', 'u5', -66, 12, 90, '2', 0, 'Planning'],
      ['Environment provisioning', 'task', 'done', 'medium', 'u6', -50, 10, 70, '4', 0, 'Execution'],
      ['Finance module configuration', 'task', 'progress', 'high', 'u13', -38, 41, 160, '4', 0, 'Execution'],
      ['Master data cleansing', 'task', 'progress', 'critical', 'u12', -30, 45, 180, '3', 0, 'Execution'],
      ['Integration layer', 'epic', 'progress', 'high', 'u5', -28, 60, 0, '', 0, 'Execution'],
      ['Bank interface adapter', 'story', 'review', 'high', 'u6', -28, 25, 100, '5', 8, 'Execution'],
      ['Payroll connector', 'story', 'progress', 'high', 'u6', -10, 30, 120, '9', 8, 'Execution'],
      ['Reporting data-mart feeds', 'story', 'todo', 'medium', 'u12', 15, 14, 90, '7', 8, 'Execution'],
      ['User acceptance test plan', 'task', 'progress', 'medium', 'u8', -14, 30, 70, '', 0, 'Monitoring'],
      ['UAT execution', 'task', 'todo', 'high', 'u8', 20, 14, 120, '10,12', 0, 'Monitoring'],
      ['Cutover rehearsal', 'task', 'todo', 'critical', 'u5', 34, 8, 60, '13', 0, 'Monitoring'],
      ['Training programme', 'task', 'todo', 'medium', 'u13', 24, 20, 100, '6', 0, 'Monitoring'],
      ['Go-live & hypercare', 'task', 'todo', 'critical', 'u3', 50, 15, 120, '14,15', 0, 'Closure'],
      ['Legacy system decommission', 'task', 'backlog', 'low', 'u6', 60, 10, 40, '16', 0, 'Closure'],
      ['Project closure report', 'task', 'backlog', 'medium', 'u3', 64, 6, 20, '16', 0, 'Closure'],
      ['Vendor licence true-up', 'task', 'blocked', 'high', 'u3', -6, 14, 20, '', 0, 'Execution'],
    ],
    p3: [
      ['Requirements & data inventory', 'task', 'done', 'high', 'u13', -100, 15, 90, '', 0, 'Initiation'],
      ['Platform architecture', 'task', 'done', 'high', 'u5', -88, 15, 110, '1', 0, 'Planning'],
      ['Landing zone & networking', 'task', 'done', 'high', 'u6', -72, 20, 150, '2', 0, 'Execution'],
      ['Ingestion framework', 'epic', 'progress', 'critical', 'u12', -55, 60, 0, '', 0, 'Execution'],
      ['Batch connectors', 'story', 'review', 'high', 'u12', -55, 35, 200, '3', 4, 'Execution'],
      ['Streaming pipeline', 'story', 'progress', 'critical', 'u12', -30, 50, 260, '3', 4, 'Execution'],
      ['Data quality rules', 'task', 'progress', 'high', 'u13', -25, 30, 140, '5', 0, 'Execution'],
      ['Lakehouse modelling', 'task', 'blocked', 'critical', 'u12', -12, 30, 180, '5', 0, 'Execution'],
      ['Security & access controls', 'task', 'progress', 'high', 'u6', -20, 25, 120, '3', 0, 'Execution'],
      ['Semantic layer & metrics', 'task', 'todo', 'high', 'u13', 5, 25, 160, '8', 0, 'Monitoring'],
      ['Executive dashboards', 'task', 'todo', 'medium', 'u7', 20, 20, 120, '10', 0, 'Monitoring'],
      ['Performance testing', 'task', 'todo', 'medium', 'u8', 25, 10, 70, '6,8', 0, 'Monitoring'],
      ['Cutover & handover', 'task', 'todo', 'high', 'u5', 41, 10, 80, '11,12', 0, 'Closure'],
      ['Platform FinOps review', 'task', 'todo', 'medium', 'u6', -10, 7, 30, '', 0, 'Execution'],
    ],
    p4: [
      ['Discovery workshops', 'task', 'done', 'high', 'u13', -14, 7, 40, '', 0, 'Initiation'],
      ['Brand & UX direction', 'task', 'progress', 'high', 'u7', -6, 14, 70, '1', 0, 'Planning'],
      ['Portal information architecture', 'task', 'progress', 'medium', 'u13', -5, 10, 50, '1', 0, 'Planning'],
      ['Identity & SSO integration', 'task', 'todo', 'high', 'u6', 10, 20, 110, '2', 0, 'Execution'],
      ['Order tracking module', 'story', 'todo', 'high', 'u7', 15, 35, 190, '2,3', 0, 'Execution'],
      ['Deliverable approval workflow', 'story', 'todo', 'medium', 'u7', 40, 25, 120, '5', 0, 'Execution'],
      ['Client acceptance testing', 'task', 'backlog', 'high', 'u8', 80, 20, 120, '6', 0, 'Monitoring'],
      ['Launch & adoption campaign', 'task', 'backlog', 'medium', 'u4', 105, 15, 60, '7', 0, 'Closure'],
    ],
  };
  const addTask = (p, o) => {
    const t = { id: 't' + (++db.meta.taskSeq), key: `${p.code}-${++p.seq}`, projectId: p.id, parentId: null, title: '', desc: '', type: 'task', status: 'todo', priority: 'medium', assignee: null, reporter: p.manager, collab: [], reviewer: null, start: null, due: null, est: 0, remaining: 0, points: 0, sprintId: null, phase: null, tags: [], checklist: [], deps: [], created: addD(p.start, -2), completedAt: null, completedBy: null, order: db.meta.taskSeq, ...o };
    db.tasks.push(t); return t;
  };
  const bySeq = {};
  Object.entries(rows).forEach(([pid, list]) => {
    const p = db.projects.find(x => x.id === pid); bySeq[pid] = {};
    list.forEach(([title, type, status, priority, assignee, so, dur, est, deps, parent, phase], i) => {
      const start = addD(TODAY, so), due = addD(start, dur - 1);
      const t = addTask(p, { title, type, status, priority, assignee, start, due, est, phase, desc: `Deliver "${title}" to the agreed acceptance criteria and record evidence for sign-off.` });
      bySeq[pid][i + 1] = t;
      if (status === 'done') { t.completedAt = addD(due, -Math.floor(rnd() * 3)); t.completedBy = assignee; }
      if (deps) t.deps = deps.split(',').map(n => ({ id: bySeq[pid][+n].id, type: 'FS' }));
      if (parent) t.parentId = bySeq[pid][parent].id;
      if (type === 'epic') t.est = 0;
      if (est >= 60 && type !== 'epic') t.checklist = ['Scope confirmed with owner', 'Peer review complete', 'Documentation updated'].map((x, k) => ({ id: uid('c'), t: x, done: status === 'done' || (status === 'review' && k < 2) || (status === 'progress' && k < 1) }));
    });
  });
  // Halo: sprint-based work
  const sprintDefs = [[-62, -49, 'completed'], [-48, -35, 'completed'], [-34, -21, 'completed'], [-20, -7, 'completed'], [-6, 7, 'active'], [8, 21, 'planned']];
  const goals = ['Authentication foundation', 'Capture sheet & schema groundwork', 'Offline store and recovery', 'Push & stability', 'Sync engine and voice capture', 'Beta polish and accessibility'];
  sprintDefs.forEach(([s, e, st], i) => db.sprints.push({ id: 'sp' + (i + 1), projectId: 'p2', name: `Sprint ${i + 1}`, goal: goals[i], start: addD(TODAY, s), end: addD(TODAY, e), status: st, capacity: 120 }));
  const haloRows = [
    ['Onboarding & sign-in', 'epic', 'progress', 'high', 'u7', 0, 0, 0, 0], ['Email + SSO sign-in', 'story', 'done', 'high', 'u7', 1, 5, 30, 1], ['Biometric unlock', 'story', 'done', 'medium', 'u7', 2, 3, 18, 1], ['Account recovery flow', 'story', 'done', 'medium', 'u6', 3, 5, 28, 1],
    ['Quick task capture', 'epic', 'progress', 'high', 'u7', 0, 0, 0, 0], ['Create-task sheet', 'story', 'done', 'high', 'u7', 2, 5, 30, 5], ['Voice-to-task', 'story', 'progress', 'medium', 'u7', 5, 8, 48, 5], ['Share extension', 'story', 'todo', 'low', 'u7', 6, 5, 30, 5],
    ['Offline sync', 'epic', 'progress', 'critical', 'u6', 0, 0, 0, 0], ['Local store schema', 'story', 'done', 'high', 'u6', 3, 8, 48, 9], ['Conflict resolution engine', 'story', 'review', 'critical', 'u6', 5, 13, 80, 9], ['Background sync scheduler', 'story', 'progress', 'high', 'u6', 5, 8, 50, 9], ['Sync telemetry', 'task', 'todo', 'low', 'u6', 6, 3, 16, 9],
    ['Notifications', 'epic', 'todo', 'medium', 'u7', 0, 0, 0, 0], ['Push registration', 'story', 'done', 'medium', 'u6', 4, 3, 16, 14], ['Reminder scheduling', 'story', 'progress', 'medium', 'u7', 5, 5, 30, 14], ['Rich notifications', 'story', 'backlog', 'low', 'u7', 0, 5, 30, 14],
    ['Crash on rotate (iOS 17)', 'bug', 'done', 'high', 'u8', 4, 2, 8, 0], ['Login loop after token refresh', 'bug', 'progress', 'critical', 'u6', 5, 3, 10, 0], ['Accessibility audit fixes', 'task', 'todo', 'medium', 'u7', 6, 5, 24, 0], ['Store release checklist', 'task', 'backlog', 'medium', 'u4', 0, 2, 12, 0], ['Performance budget (cold start)', 'task', 'backlog', 'high', 'u6', 0, 5, 30, 0],
  ];
  bySeq.p2 = {};
  haloRows.forEach(([title, type, status, priority, assignee, sp, points, est, parent], i) => {
    const sprint = sp ? db.sprints[sp - 1] : null;
    const t = addTask(halo, { title, type, status, priority, assignee, est, points, sprintId: sprint ? sprint.id : null, phase: 'Execution', start: sprint ? sprint.start : (type === 'epic' ? halo.start : null), due: sprint ? sprint.end : (type === 'epic' ? halo.finish : null), desc: `Deliver "${title}" with acceptance criteria agreed in refinement.` });
    bySeq.p2[i + 1] = t;
    if (parent) t.parentId = bySeq.p2[parent].id;
    if (status === 'done') { const s = sprint ? sprint.start : halo.start; t.completedAt = addD(s, 3 + Math.floor(rnd() * 9)); if (t.completedAt > TODAY) t.completedAt = TODAY; t.completedBy = assignee; }
    if (est >= 40) t.checklist = ['Acceptance criteria met', 'Unit tests added', 'Reviewed on device'].map((x, k) => ({ id: uid('c'), t: x, done: status === 'done' || (status === 'review' && k < 2) || (status === 'progress' && k < 1) }));
  });
  // finalise remaining hours + extra tags
  db.tasks.forEach(t => {
    t.remaining = t.status === 'done' || t.status === 'cancelled' ? 0 : t.status === 'review' ? Math.round(t.est * .1) : t.status === 'progress' ? Math.round(t.est * .45) : t.est;
    t.tags = t.type === 'bug' ? ['bug'] : t.type === 'epic' ? ['epic'] : [];
  });
  // Task comments & watchers
  const c = (taskKey, by, text, off) => { const t = db.tasks.find(x => x.key === taskKey); if (t) db.comments.push({ id: uid('cm'), entity: 'task', refId: t.id, projectId: t.projectId, by, text, at: new Date(Date.now() - off * 3600e3).toISOString(), reactions: {} }); };
  c('ATL-9', 'u6', 'Adapter passes sandbox reconciliation. @Marcus Bell can you start regression on the statement-format edge cases?', 30);
  c('ATL-9', 'u8', 'On it. Found two rounding differences in multi-currency statements, logging in the checklist.', 22);
  c('ATL-7', 'u12', 'Duplicate vendor records are higher than the profile estimated (about 6%). Need a decision rule from Finance. @Hana Cho', 52);
  c('BCN-8', 'u12', 'Blocked: vendor has not shipped the catalog connector we need for lakehouse modelling. Escalated to the vendor account owner.', 40);
  c('BCN-8', 'u3', 'Logged as an external dependency and raised with @Elliot Grant for executive escalation.', 36);
  c('HLO-11', 'u6', 'Conflict resolution engine is ready for review: last-writer-wins plus field-level merge for checklists.', 16);
  c('HLO-19', 'u6', 'Reproduced on iOS 17.2. Refresh token race when two requests expire together.', 9);

  /* ----- milestones ----- */
  const ms = (pid, name, off, owner, status, criteria) => db.milestones.push({ id: uid('m'), projectId: pid, name, date: addD(TODAY, off), owner, status, criteria, approval: status === 'achieved' ? 'approved' : 'none' });
  ms('p1', 'Design sign-off', -52, 'u5', 'achieved', 'Target architecture approved by architecture board.');
  ms('p1', 'Build complete', 34, 'u5', 'pending', 'All integrations pass SIT; zero open critical defects.');
  ms('p1', 'UAT exit', 36, 'u8', 'pending', 'Business sign-off on UAT with fewer than 5 medium defects.');
  ms('p1', 'Go-live', 60, 'u3', 'pending', 'Cutover completed and hypercare entry criteria met.');
  ms('p2', 'Alpha build', -35, 'u4', 'achieved', 'Internal alpha installed on 20 devices.');
  ms('p2', 'Beta release', 7, 'u4', 'pending', 'Sprint 5 goals met; TestFlight and Play beta live.');
  ms('p2', 'Store submission', 35, 'u4', 'pending', 'Release candidate passes store policy review.');
  ms('p2', 'Public launch', 49, 'u4', 'pending', 'Rollout to 100% and launch comms live.');
  ms('p3', 'Architecture approved', -85, 'u5', 'achieved', 'Architecture review board sign-off.');
  ms('p3', 'Ingestion complete', -5, 'u12', 'missed', 'All 14 source systems ingested nightly.');
  ms('p3', 'Semantic layer live', 29, 'u13', 'pending', 'Twelve governed metrics published.');
  ms('p3', 'Executive dashboards', 38, 'u7', 'pending', 'Executive pack reviewed by COO.');
  ms('p4', 'Discovery complete', -7, 'u13', 'achieved', 'Discovery findings accepted by client.');
  ms('p4', 'UX direction approved', 12, 'u7', 'pending', 'Client approves the visual and interaction direction.');
  ms('p4', 'Client acceptance', 100, 'u11', 'pending', 'Client signs acceptance after UAT.');

  /* ----- baselines (original plan; lag created by slippage) ----- */
  db.projects.forEach(p => {
    const ts = db.tasks.filter(t => t.projectId === p.id && t.start);
    if (!ts.length) return;
    const slip = { p1: 6, p3: 18, p2: 2, p4: 0 }[p.id] || 0;
    p.baselines.push({ id: uid('bl'), name: 'Baseline 1 (approved plan)', date: addD(p.start, -1), finish: addD(p.finish, p.id === 'p1' ? -10 : p.id === 'p3' ? -14 : 0), budget: sum(p.budget.lines.map(l => l.amount)) - (p.id === 'p1' ? 25000 : p.id === 'p3' ? 40000 : 0), tasks: Object.fromEntries(ts.map(t => [t.id, { start: addD(t.start, t.status === 'done' ? 0 : -Math.min(slip, 4)), due: addD(t.due, t.status === 'done' ? 0 : -slip) }])) });
  });

  /* ----- time entries ----- */
  const logHours = (t, total) => {
    if (!t.assignee || total <= 0) return;
    const s = t.start, e = t.due < TODAY ? t.due : TODAY, span = Math.max(1, diffD(e, s) + 1);
    const n = Math.max(1, Math.ceil(total / 6));
    for (let k = 0; k < n; k++) {
      let d = addD(s, Math.floor(span * (k + .5) / n)); while (isWeekend(d)) d = addD(d, 1); if (d > TODAY) d = TODAY; while (isWeekend(d)) d = addD(d, -1);
      db.time.push({ id: uid('te'), u: t.assignee, projectId: t.projectId, taskId: t.id, date: d, hours: Math.round(total / n * 2) / 2, desc: `Work on ${t.title}`, billable: t.projectId !== 'p4' || true });
    }
  };
  db.tasks.forEach(t => {
    if (t.type === 'epic' || !t.est || !t.start) return;
    const f = t.status === 'done' ? 1.04 : t.status === 'review' ? .92 : t.status === 'progress' ? clamp((diffD(TODAY, t.start) + 1) / (diffD(t.due, t.start) + 1), .15, .95) * 1.08 : t.status === 'blocked' ? .35 : 0;
    logHours(t, t.est * f);
  });
  /* level loads: nobody logs more than 8h a day; overflow moves to earlier free weekdays */
  { const load = {}; const key = (u, d) => u + '|' + d;
    db.time.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
    db.time.forEach(e => {
      let d = e.date, guard = 0;
      while ((load[key(e.u, d)] || 0) + e.hours > 8 && guard++ < 120) { d = addD(d, -1); while (isWeekend(d)) d = addD(d, -1); }
      if (guard >= 120) d = e.date;
      e.date = d; load[key(e.u, d)] = (load[key(e.u, d)] || 0) + e.hours;
    }); }
  const wsNow = weekStart(TODAY);
  db.time.forEach(e => { const w = weekStart(e.date); const key = `${e.u}|${w}`; if (!db.timesheets[key]) db.timesheets[key] = { status: w < wsNow ? 'approved' : 'draft', log: [] }; });
  ['u6', 'u12'].forEach(u => { const k = `${u}|${wsNow}`; db.timesheets[k] = { status: 'draft', log: [] }; });

  /* ----- allocations ----- */
  [['u6', 'p1', 50], ['u6', 'p2', 40], ['u6', 'p3', 30], ['u12', 'p3', 70], ['u12', 'p1', 30], ['u7', 'p2', 70], ['u7', 'p4', 30], ['u7', 'p3', 20], ['u13', 'p1', 50], ['u13', 'p3', 30], ['u13', 'p4', 20], ['u5', 'p1', 40], ['u5', 'p3', 30], ['u5', 'p2', 20], ['u8', 'p1', 40], ['u8', 'p3', 20], ['u8', 'p2', 30], ['u8', 'p4', 10], ['u3', 'p1', 50], ['u3', 'p3', 50], ['u4', 'p2', 50], ['u4', 'p4', 40]].forEach(([u, p, pct]) => db.allocations.push({ id: uid('al'), u, projectId: p, pct, from: db.projects.find(x => x.id === p).start, to: db.projects.find(x => x.id === p).finish }));

  /* ----- governance ----- */
  const risk = (pid, title, cat, prob, impact, owner, status, plan, resp = 'Mitigate', dueOff = 14) => db.risks.push({ id: 'R' + (db.risks.length + 1), projectId: pid, title, cat, prob, impact, owner, status, response: resp, plan, due: addD(TODAY, dueOff), created: addD(TODAY, -30), actions: [{ id: uid('ra'), t: plan.split('. ')[0], owner, done: false }], history: [] });
  risk('p1', 'Duplicate vendor records exceed cleansing tolerance', 'Technical', 4, 4, 'u12', 'mitigating', 'Agree survivorship rules with Finance. Run weekly dedupe reports.', 'Mitigate', 6);
  risk('p1', 'Licence true-up delays environment access', 'Vendor', 3, 3, 'u3', 'open', 'Escalate to procurement. Pre-approve interim licence.', 'Mitigate', 3);
  risk('p1', 'Key-person dependency on payroll connector', 'People', 3, 4, 'u5', 'open', 'Pair a second engineer. Document the connector design.', 'Mitigate', 12);
  risk('p1', 'UAT window compressed by year-end close', 'Schedule', 3, 3, 'u8', 'open', 'Negotiate a freeze exception. Phase UAT by module.', 'Avoid', 20);
  risk('p2', 'Store policy rejection on background location', 'Scope', 2, 4, 'u4', 'open', 'Remove location use. Pre-review with policy checklist.', 'Avoid', 18);
  risk('p2', 'Sync conflicts corrupt checklists offline', 'Technical', 3, 4, 'u6', 'mitigating', 'Field-level merge with property tests. Add telemetry.', 'Mitigate', 9);
  risk('p3', 'Vendor catalog connector delivery slips again', 'Vendor', 5, 5, 'u12', 'open', 'Executive escalation. Build a stop-gap export job.', 'Mitigate', 4);
  risk('p3', 'Budget overrun from streaming compute costs', 'Cost', 4, 4, 'u6', 'mitigating', 'Autoscale caps. Reserved-capacity purchase.', 'Mitigate', 8);
  risk('p3', 'Semantic layer metric definitions contested', 'Scope', 3, 4, 'u13', 'open', 'Run metric council. Freeze definitions by milestone.', 'Mitigate', 10);
  risk('p3', 'Access controls fail security review', 'Security', 2, 5, 'u6', 'open', 'Early pen-test. Align with security architecture.', 'Mitigate', 15);
  risk('p4', 'Client SSO provider lacks SCIM', 'Technical', 3, 3, 'u6', 'open', 'Evaluate JIT provisioning.', 'Mitigate', 25);
  risk('p4', 'Client stakeholder availability for workshops', 'People', 2, 3, 'u4', 'open', 'Book workshops six weeks ahead.', 'Accept', 30);
  const issue = (pid, title, sev, owner, status, dueOff) => db.issues.push({ id: 'I' + (db.issues.length + 1), projectId: pid, title, sev, owner, status, escalated: sev === 'critical', created: addD(TODAY, -8), due: addD(TODAY, dueOff), desc: '' });
  issue('p1', 'Bank statement rounding differences in multi-currency', 'high', 'u6', 'open', 5);
  issue('p3', 'Lakehouse modelling blocked by missing vendor connector', 'critical', 'u12', 'open', -2);
  issue('p3', 'Nightly batch exceeds 4h window', 'high', 'u12', 'open', 6);
  issue('p2', 'Login loop after token refresh', 'critical', 'u6', 'open', 2);
  db.assumptions.push({ id: 'A1', projectId: 'p1', text: 'Legacy ledger exports remain available until go-live.', owner: 'u3', validate: addD(TODAY, 15), status: 'valid' }, { id: 'A2', projectId: 'p3', text: 'Vendor ships catalog connector by end of month.', owner: 'u3', validate: addD(TODAY, 3), status: 'at risk' }, { id: 'A3', projectId: 'p2', text: 'Design system tokens are stable from Sprint 3.', owner: 'u7', validate: addD(TODAY, 10), status: 'valid' });
  db.depsExt.push({ id: 'D1', projectId: 'p3', title: 'Catalog connector from DataVend', party: 'DataVend Ltd', required: addD(TODAY, -5), status: 'late', impact: 'Blocks lakehouse modelling and semantic layer' }, { id: 'D2', projectId: 'p1', title: 'Year-end freeze exception from Finance', party: 'Group Finance', required: addD(TODAY, 18), status: 'pending', impact: 'UAT window' }, { id: 'D3', projectId: 'p4', title: 'Client SSO metadata', party: 'Northwind IT', required: addD(TODAY, 8), status: 'pending', impact: 'SSO integration start' });

  /* ----- changes ----- */
  const cr = (pid, title, reason, by, status, days, cost, risk, off) => db.changes.push({ id: 'CR-' + (db.changes.filter(x => x.projectId === pid).length + 1) + '-' + db.projects.find(p => p.id === pid).code, projectId: pid, title, reason, desc: reason, requester: by, status, impact: { days, cost, risk, scope: 'Added scope', quality: 'No change', security: 'No change', resources: 'Existing team' }, created: addD(TODAY, off), decided: status === 'approved' || status === 'rejected' ? addD(TODAY, off + 4) : null, decision: status === 'approved' ? 'Approved by sponsor. Funded from contingency.' : '' });
  cr('p1', 'Add Singapore entity to migration scope', 'Acquired entity must report on the new ledger from day one.', 'u3', 'approved', 10, 25000, 'Medium', -40);
  cr('p1', 'Extend hypercare to six weeks', 'Finance requested longer hypercare around quarter close.', 'u13', 'submitted', 7, 18000, 'Low', -3);
  cr('p3', 'Add streaming source for IoT telemetry', 'Operations needs real-time asset telemetry in the platform.', 'u5', 'approved', 14, 40000, 'High', -45);
  cr('p3', 'Row-level security for finance datasets', 'Audit finding requires row-level controls.', 'u6', 'approved', 6, 12000, 'Medium', -22);
  cr('p3', 'Replace vendor catalog with open-source', 'Fallback if vendor connector slips further.', 'u12', 'submitted', 12, 30000, 'High', -2);
  db.changes.forEach(ch => { if (ch.status === 'approved') { /* applied below via baseline */ } });

  /* ----- expenses ----- */
  const ex = (pid, u, off, cat, amount, desc, status) => db.expenses.push({ id: uid('ex'), projectId: pid, u, date: addD(TODAY, off), cat, amount, desc, status, currency: 'USD', receipt: status === 'draft' ? '' : 'receipt.pdf', note: '' });
  [['p1', 'u3', -70, 'Licences', 52000, 'ERP platform subscription (year 1 deposit)', 'approved'], ['p1', 'u3', -45, 'Services', 38000, 'Migration partner: discovery & design', 'approved'], ['p1', 'u5', -30, 'Licences', 18000, 'Integration platform licences', 'approved'], ['p1', 'u3', -20, 'Travel', 4200, 'Manila workshop travel', 'approved'], ['p1', 'u3', -10, 'Services', 16000, 'Migration partner: build sprint', 'approved'], ['p1', 'u12', -3, 'Equipment', 1800, 'Data profiling workstation', 'submitted'], ['p1', 'u3', -1, 'Services', 9000, 'External security assessment', 'submitted'],
    ['p2', 'u4', -55, 'Licences', 6200, 'Device farm & CI minutes', 'approved'], ['p2', 'u4', -40, 'Equipment', 7400, 'Test devices (12 units)', 'approved'], ['p2', 'u7', -20, 'Services', 11000, 'UX research panel', 'approved'], ['p2', 'u4', -62, 'Services', 38000, 'Native mobile build partner: sprints 1–3', 'approved'], ['p2', 'u4', -33, 'Services', 34000, 'Native mobile build partner: sprints 4–5', 'approved'], ['p2', 'u7', -14, 'Services', 21000, 'Motion & illustration studio', 'approved'], ['p2', 'u4', -9, 'Licences', 5400, 'Analytics & crash reporting annual plan', 'approved'],['p2', 'u4', -4, 'Services', 4500, 'Accessibility audit vendor', 'submitted'],
    ['p3', 'u3', -95, 'Licences', 36000, 'Lakehouse platform commitment', 'approved'], ['p3', 'u3', -60, 'Services', 28000, 'Data architecture partner', 'approved'], ['p3', 'u6', -35, 'Licences', 21000, 'Streaming compute reservation', 'approved'], ['p3', 'u12', -18, 'Services', 24000, 'Connector build contractor', 'approved'], ['p3', 'u6', -6, 'Licences', 14500, 'Overage on streaming compute', 'submitted'], ['p3', 'u3', -2, 'Services', 12000, 'Pen-test early engagement', 'draft'],
    ['p4', 'u4', -12, 'Services', 6000, 'Brand discovery workshop facilitation', 'approved'], ['p4', 'u7', -5, 'Licences', 2400, 'Design tooling seats', 'approved']].forEach(a => ex(...a));

  /* Apply approved changes to budgets (kept separate from original baseline) */
  db.changes.filter(c2 => c2.status === 'approved').forEach(c2 => { const p = db.projects.find(x => x.id === c2.projectId); p.budget.lines.push({ cat: 'Contingency', amount: 0, note: c2.id }); p.budget.lines.push({ cat: c2.impact.cost > 20000 ? 'Services' : 'Labor', amount: c2.impact.cost, note: c2.id }); });

  /* ----- approvals (pending items) ----- */
  const apprLog = (by, action, comment = '') => ({ at: nowISO(), by, action, comment });
  const mkAppr = (type, refId, projectId, title, requester, approvers, summary, amount, off) => db.approvals.push({ id: uid('ap'), type, refId, projectId, title, requester, created: new Date(Date.now() - off * 3600e3).toISOString(), steps: approvers.map(a => ({ approver: a, state: 'pending', at: null, comment: '', delegatedFrom: null })), status: 'pending', summary, amount, log: [apprLog(requester, 'submitted')] });
  db.expenses.filter(e => e.status === 'submitted').forEach(e => mkAppr('expense', e.id, e.projectId, `Expense: ${e.desc}`, e.u, [db.projects.find(p => p.id === e.projectId).manager === e.u ? 'u2' : db.projects.find(p => p.id === e.projectId).manager, ...(e.amount >= 5000 ? ['u9'] : [])], `${e.cat} · ${money(e.amount)}`, e.amount, 20 + Math.floor(rnd() * 30)));
  db.changes.filter(c2 => c2.status === 'submitted').forEach(c2 => mkAppr('change', c2.id, c2.projectId, `Change request: ${c2.title}`, c2.requester, ['u10', 'u2'], `+${c2.impact.days} days · ${money(c2.impact.cost)} · risk ${c2.impact.risk}`, c2.impact.cost, 60));
  // submitted timesheets
  ['u6', 'u12'].forEach(u => {
    const k = `${u}|${wsNow}`; const hrs = sum(db.time.filter(e => e.u === u && weekStart(e.date) === wsNow).map(e => e.hours));
    if (hrs > 0) { db.timesheets[k].status = 'submitted'; mkAppr('timesheet', k, db.allocations.find(a => a.u === u).projectId, `Timesheet: ${db.users.find(x => x.id === u).name}, week of ${fmtD(wsNow)}`, u, ['u5'], `${num(hrs)} hours`, 0, 8); }
  });
  mkAppr('milestone', db.milestones.find(m => m.name === 'UX direction approved').id, 'p4', 'Milestone acceptance: UX direction approved', 'u4', ['u11'], 'Client acceptance requested', 0, 30);

  /* ----- notifications, activity, announcements ----- */
  const note = (u, text, link, off, type = 'info') => db.notifications.push({ id: uid('n'), u, text, link, at: new Date(Date.now() - off * 3600e3).toISOString(), read: off > 60, type });
  note('u6', 'Marcus Bell mentioned you on ATL-9', 'tasks', 22); note('u6', 'ATL-9 moved to In Review', 'tasks', 30); note('u6', 'HLO-19 is critical and due in 2 days', 'tasks', 5, 'alert');
  note('u3', 'Beacon: Ingestion complete milestone was missed', 'project-p3', 10, 'alert'); note('u3', 'Expense and change approvals are waiting on you', 'approvals', 3); note('u3', 'BCN-8 was marked Blocked by Raj Patel', 'project-p3', 40, 'alert');
  note('u2', 'Beacon health turned red', 'portfolio', 12, 'alert'); note('u10', 'Change request awaiting your approval: Replace vendor catalog', 'approvals', 60);
  note('u12', 'Hana Cho mentioned you about duplicate vendor records', 'tasks', 50); note('u9', '2 expenses over $5,000 need finance approval', 'approvals', 20); note('u11', 'Milestone acceptance requested: UX direction approved', 'project-p4', 30); note('u5', 'Two timesheets are waiting for your approval', 'approvals', 8);
  const act = (pid, u, text, off) => db.activity.push({ id: uid('ac'), projectId: pid, u, text, at: new Date(Date.now() - off * 3600e3).toISOString(), link: 'project-' + pid });
  act('p1', 'u6', 'moved ATL-9 Bank interface adapter to In Review', 30); act('p1', 'u8', 'commented on ATL-9', 22); act('p3', 'u12', 'marked BCN-8 Lakehouse modelling as Blocked', 40); act('p3', 'u3', 'logged external dependency D1 as late', 36); act('p2', 'u6', 'moved HLO-11 Conflict resolution engine to In Review', 16); act('p2', 'u4', 'started Sprint 5', 6 * 24); act('p4', 'u13', 'completed Discovery workshops', 14 * 24); act('p3', 'u2', 'flagged project health as Red', 12);
  db.announcements.push({ id: uid('an'), projectId: 'p1', by: 'u3', pinned: true, at: new Date(Date.now() - 90 * 3600e3).toISOString(), title: 'Year-end freeze exception requested', text: 'We are asking Group Finance for a UAT exception during the close freeze. Plan assumes a yes by Jan 8.' });
  db.announcements.push({ id: uid('an'), projectId: 'p3', by: 'u3', pinned: true, at: new Date(Date.now() - 40 * 3600e3).toISOString(), title: 'Vendor escalation in progress', text: 'Executive sponsor is engaging DataVend. A stop-gap export job is being built so modelling can resume.' });

  /* ----- automation rules ----- */
  db.rules = [
    { id: 'ru1', name: 'Assign reviewer when work enters review', enabled: true, trigger: 'status_changed', cond: { to: 'review' }, action: { type: 'assign_reviewer' }, scope: 'all' },
    { id: 'ru2', name: 'Alert manager on Blocked', enabled: true, trigger: 'status_changed', cond: { to: 'blocked' }, action: { type: 'notify_manager', text: 'was blocked' }, scope: 'all' },
    { id: 'ru3', name: 'Escalate priority when Critical task is overdue', enabled: true, trigger: 'priority_changed', cond: { to: 'critical' }, action: { type: 'notify_manager', text: 'was raised to Critical' }, scope: 'all' },
    { id: 'ru4', name: 'Move reviewed tasks into progress on reopen', enabled: false, trigger: 'status_changed', cond: { to: 'progress' }, action: { type: 'set_field', field: 'remaining', value: 'keep' }, scope: 'all' },
  ];

  /* ----- templates ----- */
  db.templates = [
    { id: 'tp1', name: 'Waterfall delivery', type: 'waterfall', desc: 'Five-phase delivery with approval gates, UAT and closure.', milestones: [['Charter approved', 7], ['Design sign-off', 35], ['Build complete', 90], ['Go-live', 130]], tasks: [['Project charter', 'Initiation', 0, 5, 24], ['Requirements workshops', 'Planning', 5, 14, 80], ['Solution design', 'Planning', 19, 12, 90], ['Build & configure', 'Execution', 31, 50, 320], ['System integration testing', 'Monitoring', 81, 12, 100], ['User acceptance testing', 'Monitoring', 93, 14, 110], ['Cutover & go-live', 'Closure', 120, 10, 80], ['Closure report & lessons learned', 'Closure', 131, 5, 20]] },
    { id: 'tp2', name: 'Agile product sprint', type: 'agile', desc: 'Backlog, six two-week sprints and a release milestone.', milestones: [['Alpha', 28], ['Beta', 56], ['Release', 84]], tasks: [['Product vision & backlog seeding', 'Planning', 0, 5, 20], ['Sprint 1 goals', 'Execution', 6, 14, 60], ['Sprint 2 goals', 'Execution', 20, 14, 60], ['Beta hardening', 'Execution', 56, 14, 60], ['Release readiness review', 'Closure', 80, 4, 16]] },
    { id: 'tp3', name: 'Client portal rollout', type: 'hybrid', desc: 'Discovery, UX, build, client acceptance and adoption.', milestones: [['Discovery complete', 14], ['UX direction approved', 35], ['Client acceptance', 110]], tasks: [['Discovery workshops', 'Initiation', 0, 10, 40], ['UX direction', 'Planning', 10, 20, 70], ['Identity & SSO', 'Execution', 30, 20, 100], ['Core modules', 'Execution', 50, 40, 200], ['Client acceptance testing', 'Monitoring', 90, 20, 110], ['Adoption campaign', 'Closure', 110, 15, 50]] },
  ];

  db.files = [
    { id: uid('f'), projectId: 'p1', entity: 'project', refId: 'p1', name: 'ATL-Architecture-v3.pdf', type: 'application/pdf', size: 2481000, by: 'u5', at: nowISO(), cat: 'Design', version: 3, approved: true, history: [{ v: 1, at: addD(TODAY, -66), by: 'u5' }, { v: 2, at: addD(TODAY, -58), by: 'u5' }, { v: 3, at: addD(TODAY, -53), by: 'u5' }], status: 'approved' },
    { id: uid('f'), projectId: 'p1', entity: 'project', refId: 'p1', name: 'Data-Migration-Strategy.docx', type: 'application/msword', size: 612000, by: 'u12', at: nowISO(), cat: 'Plan', version: 1, approved: true, history: [{ v: 1, at: addD(TODAY, -60), by: 'u12' }], status: 'approved' },
    { id: uid('f'), projectId: 'p3', entity: 'project', refId: 'p3', name: 'Vendor-escalation-minutes.pdf', type: 'application/pdf', size: 141000, by: 'u3', at: nowISO(), cat: 'Minutes', version: 1, approved: false, history: [{ v: 1, at: addD(TODAY, -2), by: 'u3' }], status: 'draft' },
    { id: uid('f'), projectId: 'p4', entity: 'project', refId: 'p4', name: 'Compass-UX-direction-v1.pdf', type: 'application/pdf', size: 5240000, by: 'u7', at: nowISO(), cat: 'Deliverable', version: 1, approved: false, history: [{ v: 1, at: addD(TODAY, -1), by: 'u7' }], status: 'in review' },
  ];
  db.integrations = [
    { id: 'github', name: 'GitHub', desc: 'Link tasks to repositories, branches, commits and pull requests.', on: true, last: nowISO(), health: 'healthy', events: 214, errors: 0 },
    { id: 'teams', name: 'Microsoft Teams', desc: 'Post alerts and approval prompts into project channels.', on: true, last: nowISO(), health: 'healthy', events: 88, errors: 1 },
    { id: 'calendar', name: 'Calendar (Outlook / Google)', desc: 'Sync milestones, due dates and meetings to calendars.', on: false, last: null, health: 'off', events: 0, errors: 0 },
    { id: 'email', name: 'Email', desc: 'Create tasks from email and send digests and stakeholder updates.', on: true, last: nowISO(), health: 'degraded', events: 51, errors: 6 },
    { id: 'azdo', name: 'Azure DevOps', desc: 'Two-way sync of work items and pipelines.', on: false, last: null, health: 'off', events: 0, errors: 0 },
    { id: 'storage', name: 'Cloud storage', desc: 'Store large attachments in approved document storage.', on: false, last: null, health: 'off', events: 0, errors: 0 },
  ];
  db.customFields = [
    { id: 'cf1', entity: 'task', name: 'Cost code', type: 'text', options: '' },
    { id: 'cf2', entity: 'task', name: 'Customer visible', type: 'checkbox', options: '' },
    { id: 'cf3', entity: 'project', name: 'Compliance regime', type: 'dropdown', options: 'None, SOX, GDPR, ISO 27001' },
  ];
  db.scheduled = [{ id: uid('sc'), name: 'Weekly portfolio health pack', report: 'portfolio', freq: 'Weekly · Monday 08:00', to: 'executive-team@northbridge.example', last: addD(TODAY, -(dow(TODAY) + 6) % 7) }];
  db.meetings.push({ id: uid('mt'), projectId: 'p3', title: 'Vendor escalation call', date: addD(TODAY, -2), attendees: ['u3', 'u12', 'u5', 'u10'], minutes: 'DataVend confirmed the catalog connector is two weeks late. Options reviewed: wait, build a stop-gap export, or replace the connector.', decisions: 'Build a stop-gap export job now; revisit replacement if the vendor misses the new date.', actions: [{ title: 'Build stop-gap catalog export', taskKey: 'BCN-8' }, { title: 'Confirm revised vendor delivery date in writing', taskKey: '' }] });
  db.meetings.push({ id: uid('mt'), projectId: 'p1', title: 'Weekly steering committee', date: addD(TODAY, -5), attendees: ['u3', 'u10', 'u5', 'u9'], minutes: 'Build is on plan. UAT window is the main schedule risk because of the year-end freeze.', decisions: 'Request a freeze exception from Group Finance.', actions: [{ title: 'Submit freeze exception request', taskKey: '' }] });
  const rt = (pid, kind, cat, text, by, owner) => db.retros.push({ id: uid('rt'), projectId: pid, kind, cat, text, by, date: addD(TODAY, -3), owner: owner || null, due: owner ? addD(TODAY, 10) : null });
  rt('p2', 'retro', 'well', 'Two-week demos with the field team caught usability issues early.', 'u4'); rt('p2', 'retro', 'improve', 'Sync edge cases were found late; add property tests earlier.', 'u6'); rt('p2', 'retro', 'action', 'Add offline conflict tests to the definition of done.', 'u4', 'u6');
  rt('p3', 'lesson', 'improve', 'Vendor dependencies need a named escalation owner from day one.', 'u3'); rt('p1', 'lesson', 'well', 'Early data profiling exposed duplicates before they became migration defects.', 'u12');
  const msId = n => (db.milestones.find(m => m.name === n) || {}).id || '';
  db.requirements.push(
    { id: 'REQ-ATL-1', projectId: 'p1', text: 'Month-end close completes in 4 working days or fewer.', accept: 'Three consecutive mock closes at or under 4 days.', priority: 'high', tasks: ['ATL-6', 'ATL-13'], milestone: msId('UAT exit'), changes: [] },
    { id: 'REQ-ATL-2', projectId: 'p1', text: 'Bank statements reconcile automatically for all supported formats.', accept: '98% auto-match in UAT, zero unmatched above $10,000.', priority: 'critical', tasks: ['ATL-9'], milestone: msId('Build complete'), changes: [] },
    { id: 'REQ-ATL-3', projectId: 'p1', text: 'Singapore entity reports on the new ledger from day one.', accept: 'Entity-level statements produced in UAT.', priority: 'medium', tasks: ['ATL-6'], milestone: '', changes: ['CR-1-ATL'] },
    { id: 'REQ-BCN-1', projectId: 'p3', text: 'Twelve core metrics are governed and published.', accept: 'Metric definitions signed off by the metric council.', priority: 'high', tasks: ['BCN-10'], milestone: msId('Semantic layer live'), changes: [] },
    { id: 'REQ-BCN-2', projectId: 'p3', text: 'Nightly refresh completes in under two hours.', accept: 'Performance test passes at production volume.', priority: 'high', tasks: ['BCN-6', 'BCN-12'], milestone: '', changes: [] });
  db.audit.push({ id: uid('au'), at: nowISO(), actor: 'u1', action: 'seed', entity: 'system', entityId: '-', old: '', new: 'Demo workspace created', reason: '', corr: uid('c-'), source: 'system' });
  return db;
}
