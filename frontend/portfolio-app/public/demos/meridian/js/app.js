/* Meridian · application shell */
const VIEWS = {};
const NAV = [
  { g: 'Overview', items: [['home', 'Home', 'home', ''], ['portfolio', 'Portfolio', 'target', 'portfolio.view'], ['activity', 'Activity', 'activity', 'internal.view']] },
  { g: 'Work', items: [['my-tasks', 'My tasks', 'checksq', 'internal.view'], ['tasks', 'All tasks', 'list', 'internal.view'], ['board', 'Board', 'kanban', 'internal.view'], ['sprints', 'Sprints', 'repeat', 'internal.view'], ['calendar', 'Calendar', 'calendar', 'internal.view'], ['timesheets', 'Timesheets', 'clock', 'time.log']] },
  { g: 'Projects', items: [['projects', 'Projects', 'briefcase', ''], ['intake', 'Intake', 'inbox', 'internal.view'], ['templates', 'Templates', 'layers', 'projects.create']] },
  { g: 'Planning', items: [['gantt', 'Gantt', 'gantt', 'internal.view'], ['roadmap', 'Roadmap', 'map', 'portfolio.view'], ['resources', 'Resources', 'users', 'resources.view']] },
  { g: 'Governance', items: [['approvals', 'Approvals', 'shield', ''], ['risks', 'Risks & issues', 'alert', 'internal.view'], ['changes', 'Change requests', 'flow', 'internal.view']] },
  { g: 'Financials', items: [['budgets', 'Budgets', 'wallet', 'finance.view'], ['expenses', 'Expenses', 'receipt', 'internal.view']] },
  { g: 'Insights', items: [['reports', 'Reports', 'bars', 'reports.view']] },
  { g: 'Administration', items: [['users', 'Users & roles', 'user', 'admin.manage'], ['workflows', 'Workflows', 'sliders', 'admin.manage'], ['automation', 'Automation', 'zap', 'admin.manage'], ['integrations', 'Integrations', 'git', 'admin.manage'], ['audit', 'Audit log', 'book', 'audit.view'], ['org-settings', 'Settings', 'sliders', 'admin.manage']] },
];
const ROUTE_FEATURE = { sprints: 'agile', budgets: 'finance', expenses: 'finance', resources: 'resources', automation: 'automation', intake: 'intake' };
const featureOn = id => !ROUTE_FEATURE[id] || DB.org.features[ROUTE_FEATURE[id]] !== false;
const navVisible = (perm, id) => (!perm || can(perm)) && (!id || featureOn(id));
const routeAllowed = name => { for (const g of NAV) for (const it of g.items) if (it[0] === name) return navVisible(it[3], name); return true; };

function parseRoute() {
  const h = (location.hash || '').slice(1);
  if (h.startsWith('project-')) return { name: 'project', pid: h.slice(8) };
  return { name: h || 'home', pid: null };
}
function go(name) { if (location.hash.slice(1) === name) render(); else location.hash = name; }
function commit() { clearMemo(); saveDB(); render(); renderDrawer(); }
window.addEventListener('hashchange', () => { S.menu = null; render(); $('#main') && ($('#main').scrollTop = 0); });

function pageHead(title, sub = '', actions = '', crumb = '') {
  return `<header class="ph"><div>${crumb ? `<div class="crumb">${crumb}</div>` : ''}<h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div><div class="ph-a">${actions}</div></header>`;
}
const pendingForMe = () => DB.approvals.filter(a => a.status === 'pending' && currentStep(a) && (currentStep(a).approver === S.uid || DB.delegations.some(d => d.from === currentStep(a).approver && d.to === S.uid && d.until >= TODAY)) && a.requester !== S.uid);
const unreadCount = () => DB.notifications.filter(n => n.u === S.uid && !n.read).length;

function sidebar(route) {
  const badge = { approvals: pendingForMe().length };
  return `<aside class="side" aria-label="Primary">
    <a class="brand" href="#home" aria-label="Meridian home"><svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="var(--accent)"/><circle cx="16" cy="16" r="8.2" fill="none" stroke="#fff" stroke-width="1.8"/><path d="M16 5.5v21" stroke="#fff" stroke-width="1.8"/><path d="M8.5 12.5c4 2 11 2 15 0M8.5 19.5c4-2 11-2 15 0" stroke="#fff" stroke-width="1.4" fill="none" opacity=".7"/><circle cx="23.6" cy="9" r="2.2" fill="var(--signal)"/></svg><span><b>Meridian</b><small>Project &amp; work management</small></span></a>
    <nav>${NAV.map(g => { const items = g.items.filter(i => navVisible(i[3], i[0])); if (!items.length) return ''; return `<div class="ng"><div class="ng-t">${g.g}</div>${items.map(([id, label, ic]) => `<a class="ni ${route.name === id || (id === 'projects' && route.name === 'project') ? 'on' : ''}" href="#${id}">${ico(ic, 18)}<span>${label}</span>${badge[id] ? `<em>${badge[id]}</em>` : ''}</a>`).join('')}</div>`; }).join('')}</nav>
    <div class="side-f"><div class="org">${esc(DB.org.name)}</div><div class="muted-s">${fmtDY(TODAY)}</div></div></aside>`;
}
function topbar() {
  const u = me(), un = unreadCount();
  const notes = DB.notifications.filter(n => n.u === S.uid).slice(0, 10);
  return `<header class="top"><button class="icon-btn navtoggle" data-act="toggleNav" aria-label="Menu">${ico('menu')}</button>
    <button class="search" data-act="openCmdk" aria-label="Search and quick actions">${ico('search', 16)}<span>Search projects, tasks, people…</span>${kbd('Ctrl K')}</button>
    <div class="top-r">
      ${timerChip()}${can('tasks.create') ? btn('New task', 'newTask', { cls: 'primary sm', icon: 'plus' }) : ''}
      <button class="icon-btn" data-act="toggleTheme" aria-label="Toggle theme" title="Toggle theme">${ico(isDark() ? 'sun' : 'moon')}</button>
      <div class="mwrap" data-menu><button class="icon-btn bellb" data-act="menu" data-id="notes" aria-label="Notifications">${ico('bell')}${un ? `<i class="dot">${un > 9 ? '9+' : un}</i>` : ''}</button>
        ${S.menu === 'notes' ? `<div class="menu notes"><div class="menu-h"><b>Notifications</b><button class="link" data-act="readAll">Mark all read</button></div>${notes.length ? notes.map(n => `<button class="note ${n.read ? '' : 'unread'} ${n.type}" data-act="openNote" data-id="${n.id}"><span>${esc(n.text)}</span><small>${ago(n.at)}</small></button>`).join('') : '<div class="menu-e">You are all caught up.</div>'}<div class="menu-f"><a href="#notifications" class="link">View all</a></div></div>` : ''}</div>
      <div class="mwrap" data-menu><button class="who" data-act="menu" data-id="who" aria-label="Switch user">${avatar(u.id, 30)}<span><b>${esc(u.name)}</b><small>${esc(ROLES[u.role].label)}</small></span>${ico('chevD', 14)}</button>
        ${S.menu === 'who' ? `<div class="menu who-m"><div class="menu-h"><b>Switch demo user</b></div><div class="menu-s">Each persona sees only what its role allows.</div>${DB.users.filter(x => x.active).map(x => `<button class="mi ${x.id === S.uid ? 'on' : ''}" data-act="switchUser" data-id="${x.id}">${avatar(x.id, 26)}<span><b>${esc(x.name)}</b><small>${esc(ROLES[x.role].label)}</small></span></button>`).join('')}<div class="menu-f"><button class="link" data-act="openProfile">My profile</button> <button class="link" data-act="signOut">${ico('logout', 14)} Sign out</button> <button class="link" data-act="resetData">Reset demo data</button></div></div>` : ''}</div>
    </div></header>`;
}
const isDark = () => (S.theme ? S.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches);
function applyTheme() { if (S.theme) document.documentElement.dataset.theme = S.theme; else delete document.documentElement.dataset.theme; }

function loginView() {
  const order = ['admin', 'pmo', 'pm', 'lead', 'member', 'finance', 'exec', 'client'];
  const pick = Object.fromEntries(order.map(r => [r, DB.users.find(u => u.role === r)]));
  return `<div class="login"><div class="login-art" aria-hidden="true"><svg viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice"><defs><pattern id="g" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0v40" fill="none" stroke="rgba(255,255,255,.07)"/></pattern></defs><rect width="600" height="600" fill="url(#g)"/>
    <g fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.5"><circle cx="300" cy="300" r="210"/><circle cx="300" cy="300" r="150" opacity=".5"/><ellipse cx="300" cy="300" rx="80" ry="210"/><ellipse cx="300" cy="300" rx="150" ry="210" opacity=".5"/><path d="M300 90v420M90 300h420" opacity=".6"/></g>
    <line x1="388" y1="60" x2="388" y2="560" stroke="var(--signal)" stroke-width="2"/><circle cx="388" cy="300" r="7" fill="var(--signal)"/></svg>
    <div class="login-copy"><h2>Every project,<br>one line of sight.</h2><p>Plan, assign, approve, track time and cost, and see health across the portfolio. All in one place.</p></div></div>
    <div class="login-form"><div class="brand lb"><svg width="34" height="34" viewBox="0 0 32 32"><rect width="32" height="32" rx="9" fill="var(--accent)"/><circle cx="16" cy="16" r="8.2" fill="none" stroke="#fff" stroke-width="1.8"/><path d="M16 5.5v21" stroke="#fff" stroke-width="1.8"/><circle cx="23.6" cy="9" r="2.2" fill="var(--signal)"/></svg><span><b>Meridian</b><small>Project &amp; work management</small></span></div>
    <h1>Sign in to a demo workspace</h1><p class="muted">Pick a persona to see the system through that role. Permissions, menus and data access change with each one. Everything you do is saved in this browser.</p>
    <div class="personas">${order.map(r => { const u = pick[r]; return u ? `<button class="persona" data-act="signIn" data-id="${u.id}">${avatar(u.id, 38)}<span><b>${esc(u.name)}</b><small>${esc(ROLES[r].label)}</small></span>${ico('chevR', 16)}</button>` : ''; }).join('')}</div>
    <p class="fine">Demo credentials are not required. Data is sample data for ${esc(DB.org.name)}.</p></div></div>`;
}
ACT.signIn = el => { S.uid = el.dataset.id; audit('sign-in', 'security', uname(S.uid), '', 'Signed in'); saveDB(); saveUI(); if (!routeAllowed(parseRoute().name)) location.hash = 'home'; render(); };
ACT.signOut = () => { S.uid = null; S.menu = null; S.taskId = null; saveUI(); render(); renderDrawer(); };
ACT.switchUser = el => { S.uid = el.dataset.id; S.menu = null; S.taskId = null; saveUI(); const r = parseRoute(); if (!routeAllowed(r.name) || (r.pid && !canSeeProject(r.pid))) location.hash = 'home'; render(); renderDrawer(); toast(`Now viewing as ${uname(S.uid)}`); };
ACT.resetData = () => confirmBox('Reset demo data', 'This restores the original sample workspace and discards every change made in this browser.', () => { resetDB(); clearMemo(); S.taskId = null; S.menu = null; commit(); toast('Demo data restored.'); }, 'Reset', true);
ACT.menu = el => { S.menu = S.menu === el.dataset.id ? null : el.dataset.id; render(); };
ACT.toggleTheme = () => { S.theme = isDark() ? 'light' : 'dark'; applyTheme(); saveUI(); render(); };
ACT.toggleNav = () => { document.body.classList.toggle('navopen'); };
ACT.readAll = () => { DB.notifications.filter(n => n.u === S.uid).forEach(n => n.read = true); commit(); };
ACT.openNote = el => { const n = DB.notifications.find(x => x.id === el.dataset.id); if (n) { n.read = true; saveDB(); } S.menu = null; const l = n && n.link; if (l === 'tasks' || !l) location.hash = 'my-tasks'; else location.hash = l; render(); };

function errorView(e) { return `<div class="card pad"><h3>Something went wrong rendering this page</h3><p class="muted">${esc(e.message)}</p><pre class="mono-s">${esc((e.stack || '').split('\n').slice(0, 4).join('\n'))}</pre></div>`; }

function render() {
  const root = $('#app');
  if (!me()) { root.innerHTML = loginView(); return; }
  const route = parseRoute();
  const keep = (() => { const a = document.activeElement; return a && a.id && /INPUT|TEXTAREA|SELECT/.test(a.tagName) ? { id: a.id, s: a.selectionStart, e: a.selectionEnd } : null; })();
  const sc = $('#main') ? $('#main').scrollTop : 0;
  const hs = {}; $$('[data-keepscroll]').forEach(el => { hs[el.dataset.keepscroll] = [el.scrollLeft, el.scrollTop]; });
  let body;
  if (!routeAllowed(route.name) || (route.name === 'project' && !canSeeProject(route.pid))) body = `<div class="card pad lockbox">${ico('lock', 28)}<h2>You don't have access to this page</h2><p class="muted">Your role (${esc(ROLES[me().role].label)}) cannot open it. Access is enforced by role, project membership and record-level checks.</p><a class="btn primary" href="#home">Back to home</a></div>`;
  else { try { body = (VIEWS[route.name] || VIEWS.home)(route); } catch (e) { console.error(e); body = errorView(e); window.__lastError = e; } }
  root.innerHTML = `<div class="app ${S.collapsed ? 'collapsed' : ''}">${sidebar(route)}<div class="col">${topbar()}<main class="main" id="main" tabindex="-1">${body}</main></div></div>`;
  $('#main').scrollTop = sc;
  $$('[data-keepscroll]').forEach(el => { const v = hs[el.dataset.keepscroll]; if (v) { el.scrollLeft = v[0]; el.scrollTop = v[1]; } });
  if (keep) { const el = document.getElementById(keep.id); if (el) { el.focus(); try { el.setSelectionRange(keep.s, keep.e); } catch (e) { /* not text */ } } }
  document.body.classList.remove('navopen');
  document.title = ({ home: 'Home', portfolio: 'Portfolio', project: P(route.pid) ? P(route.pid).name : 'Project' }[route.name] || (route.name.charAt(0).toUpperCase() + route.name.slice(1).replace(/-/g, ' '))) + ' · Meridian';
}

/* ---------- Command palette ---------- */
function searchAll(q) {
  q = q.trim().toLowerCase(); if (!q) return [];
  const out = [], has = s => String(s || '').toLowerCase().includes(q);
  visibleProjects().forEach(p => { if (has(p.name) || has(p.code) || has(p.client)) out.push({ t: 'Project', l: `${p.code} · ${p.name}`, s: ROLES[U(p.manager).role] && `Managed by ${uname(p.manager)}`, a: 'project', id: p.id }); });
  if (can('internal.view')) {
    visibleTasks().forEach(t => { if (has(t.key) || has(t.title) || has(t.desc)) out.push({ t: 'Task', l: `${t.key} ${t.title}`, s: `${ST(t.status).name} · ${t.assignee ? uname(t.assignee) : 'Unassigned'}`, a: 'task', id: t.id }); });
    DB.users.forEach(u => { if (has(u.name) || has(u.title)) out.push({ t: 'Person', l: u.name, s: u.title, a: 'person', id: u.id }); });
    DB.milestones.filter(m => canSeeProject(m.projectId)).forEach(m => { if (has(m.name)) out.push({ t: 'Milestone', l: m.name, s: `${P(m.projectId).code} · ${fmtD(m.date)}`, a: 'project', id: m.projectId }); });
    DB.risks.filter(r => canSeeProject(r.projectId)).forEach(r => { if (has(r.title)) out.push({ t: 'Risk', l: r.title, s: `${P(r.projectId).code} · exposure ${r.prob * r.impact}`, a: 'route', id: 'risks' }); });
    DB.comments.filter(c => canSeeProject(c.projectId)).forEach(c => { if (has(c.text)) out.push({ t: 'Comment', l: c.text.slice(0, 80), s: `${uname(c.by)} on ${(T(c.refId) || {}).key || ''}`, a: 'task', id: c.refId }); });
    DB.files.filter(f => canSeeProject(f.projectId)).forEach(f => { if (has(f.name)) out.push({ t: 'File', l: f.name, s: f.cat, a: 'project', id: f.projectId }); });
  }
  return out.slice(0, 30);
}
function quickActions() {
  const a = [];
  if (can('tasks.create')) a.push({ t: 'Action', l: 'Create task', s: 'Add work to a project', a: 'do', id: 'newTask' });
  if (can('time.log')) a.push({ t: 'Action', l: 'Log time', s: 'Add a time entry', a: 'do', id: 'newTime' });
  if (can('projects.create')) a.push({ t: 'Action', l: 'New project', s: 'Create from scratch or a template', a: 'do', id: 'newProject' });
  a.push({ t: 'Go to', l: 'Approvals inbox', s: `${pendingForMe().length} waiting`, a: 'route', id: 'approvals' });
  if (can('internal.view')) a.push({ t: 'Go to', l: 'My tasks', s: 'Assigned to you', a: 'route', id: 'my-tasks' });
  a.push({ t: 'Go to', l: 'Projects', s: 'All accessible projects', a: 'route', id: 'projects' });
  return a;
}
let CMD_RES = [];
function renderCmdk() {
  const el = $('#cmdk'); if (!S.cmdk) { el.innerHTML = ''; return; }
  const q = S.cmdq || ''; CMD_RES = q ? searchAll(q) : quickActions(); S.cmdSel = clamp(S.cmdSel || 0, 0, Math.max(0, CMD_RES.length - 1));
  el.innerHTML = `<div class="ov cmd-ov" data-act="closeCmdk"><div class="cmd" role="dialog" aria-label="Search"><div class="cmd-i">${ico('search', 18)}<input id="cmdq" data-input="cmdq" autocomplete="off" placeholder="Search projects, tasks, people, comments…" value="${esc(q)}"><kbd>Esc</kbd></div><div class="cmd-l">${CMD_RES.length ? CMD_RES.map((r, i) => `<button class="cmd-r ${i === S.cmdSel ? 'on' : ''}" data-act="cmdPick" data-i="${i}"><span class="cmd-t">${esc(r.t)}</span><span class="cmd-m"><b>${esc(r.l)}</b><small>${esc(r.s || '')}</small></span></button>`).join('') : `<div class="menu-e">${q ? 'No matches. Try a task key like ATL-9 or a person’s name.' : ''}</div>`}</div></div></div>`;
  const i = $('#cmdq'); if (i) { i.focus(); i.setSelectionRange(q.length, q.length); }
}
ACT.openCmdk = () => { S.cmdk = true; S.cmdq = ''; S.cmdSel = 0; renderCmdk(); };
ACT.closeCmdk = (el, e) => { if (e.target === el) { S.cmdk = false; renderCmdk(); } };
ACT.cmdq = el => { S.cmdq = el.value; S.cmdSel = 0; renderCmdk(); };
ACT.cmdPick = el => pickResult(CMD_RES[+el.dataset.i]);
function pickResult(r) {
  if (!r) return; S.cmdk = false; renderCmdk();
  if (r.a === 'project') location.hash = 'project-' + r.id;
  else if (r.a === 'route') location.hash = r.id;
  else if (r.a === 'task') openTask(r.id);
  else if (r.a === 'person') { S.f.peopleQ = r.s; location.hash = 'resources'; }
  else if (r.a === 'do') ACT[r.id]();
}
document.addEventListener('keydown', e => {
  if (!S.cmdk) return;
  if (e.key === 'ArrowDown') { e.preventDefault(); S.cmdSel = Math.min(CMD_RES.length - 1, (S.cmdSel || 0) + 1); renderCmdk(); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); S.cmdSel = Math.max(0, (S.cmdSel || 0) - 1); renderCmdk(); }
  else if (e.key === 'Enter') { e.preventDefault(); pickResult(CMD_RES[S.cmdSel || 0]); }
});

/* ---------- Filters (generic) ---------- */
ACT.f = el => { S.f[el.dataset.k] = el.type === 'checkbox' ? (el.checked ? '1' : '0') : el.value; render(); };
ACT.setf = el => { S.f[el.dataset.k] = el.dataset.v; render(); };
ACT.tabset = el => { S.tab[el.dataset.k] = el.dataset.v; render(); };
const fv = (k, d = '') => (S.f[k] === undefined ? d : S.f[k]);
const tabv = (k, d) => S.tab[k] || d;
const segHTML = (k, opts, cur) => `<div class="seg" role="tablist">${opts.map(([v, l, n]) => `<button role="tab" aria-selected="${v === cur}" class="${v === cur ? 'on' : ''}" data-act="tabset" data-k="${k}" data-v="${v}">${esc(l)}${n != null ? `<em>${n}</em>` : ''}</button>`).join('')}</div>`;

/* ---------- Boot ---------- */
function boot() {
  loadDB(); applyTheme();
  const as = new URLSearchParams(location.search).get('as'); if (as && U(as)) S.uid = as;
  if (S.uid && !U(S.uid)) S.uid = null;
  window.addEventListener('storage', e => {
    if (e.key !== LS_KEY || !e.newValue) return;
    try { DB = JSON.parse(e.newValue); clearMemo(); render(); renderDrawer(); toast('Updated live from another tab', 'info'); } catch (x) { /* ignore */ }
  });
  render(); renderDrawer();
  if (/selftest/.test(location.search)) setTimeout(selfTest, 50);
}

/* Self-test: renders every route as every persona and records errors */
function selfTest() {
  const out = []; const routes = NAV.flatMap(g => g.items.map(i => i[0])).concat(['notifications', ...DB.projects.map(p => 'project-' + p.id)]);
  const tabs = ['overview', 'tasks', 'board', 'sprints', 'gantt', 'milestones', 'risks', 'changes', 'budget', 'team', 'files', 'activity', 'closure'];
  const origErr = console.error; let errs = []; console.error = (...a) => { errs.push(a.map(String).join(' ')); };
  DB.users.forEach(u => {
    S.uid = u.id;
    routes.forEach(r => {
      location.hash = r; errs = [];
      if (r.startsWith('project-')) { if (!canSeeProject(r.slice(8))) return; tabs.forEach(t => { S.ptab = t; render(); if (window.__lastError || errs.length) { out.push(`${u.name} ${r}/${t}: ${errs[0] || window.__lastError.message}`); window.__lastError = null; } }); return; }
      if (!routeAllowed(r)) return;
      render(); if (window.__lastError || errs.length) { out.push(`${u.name} ${r}: ${errs[0] || window.__lastError.message}`); window.__lastError = null; }
    });
  });
  S.uid = 'u3'; location.hash = 'home'; render();
  DB.tasks.slice(0, 5).forEach(t => { S.taskId = t.id; try { renderDrawer(); } catch (e) { out.push('drawer ' + t.key + ': ' + e.message); } });
  S.taskId = null; renderDrawer(); console.error = origErr;
  const pre = document.createElement('pre'); pre.id = 'selftest'; pre.textContent = out.length ? 'FAIL\n' + out.join('\n') : 'PASS ' + routes.length + ' routes x ' + DB.users.length + ' users';
  document.body.appendChild(pre);
}
