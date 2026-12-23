/* Meridian · home, portfolio, projects, project workspace */
const PSTAT = { draft: 'Draft', proposed: 'Proposed', approved: 'Approved', planned: 'Planned', active: 'Active', on_hold: 'On hold', at_risk: 'At risk', completed: 'Completed', cancelled: 'Cancelled', archived: 'Archived' };
const mentionsMe = c => c.text.includes('@' + me().name) || c.text.includes('@' + me().name.split(' ')[0]);
const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };
const myOpenTasks = () => visibleTasks().filter(t => isOpen(t) && t.type !== 'epic' && (t.assignee === S.uid || t.reviewer === S.uid || t.collab.includes(S.uid)));
function weekHours(u) { const ws = weekStart(TODAY); return sum(DB.time.filter(e => e.u === u && weekStart(e.date) === ws).map(e => e.hours)); }

/* ---------- Home ---------- */
VIEWS.home = () => {
  const u = me(), mine = myOpenTasks().sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999'));
  const overdue = mine.filter(t => t.due && t.due < TODAY), week = mine.filter(t => t.due && t.due >= TODAY && t.due <= addD(TODAY, 7));
  const appr = pendingForMe();
  const ment = DB.comments.filter(c => canSeeProject(c.projectId) && c.by !== S.uid && mentionsMe(c)).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 4);
  const projs = visibleProjects(false).filter(p => !['completed', 'archived', 'cancelled'].includes(p.status));
  const ms = DB.milestones.filter(m => canSeeProject(m.projectId) && m.status === 'pending' && m.date >= TODAY).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
  const isClient = u.role === 'client', hrs = weekHours(u.id);
  return `${pageHead(`${greeting()}, ${esc(u.name.split(' ')[0])}`, `${fmtDow(TODAY)}, ${fmtDY(TODAY)}${isClient ? '' : ` · ${mine.length} open tasks on your plate`}`, can('tasks.create') ? btn('New task', 'newTask', { cls: 'primary', icon: 'plus' }) : '')}
  ${isClient ? '' : `<section class="tiles">${tile('Open tasks', mine.length, 'assigned to you or awaiting your review')}${tile('Overdue', overdue.length, overdue.length ? 'oldest ' + fmtD(overdue[0].due) : 'nothing late', overdue.length ? 'bad' : 'good')}${tile('Due in 7 days', week.length, week.length ? 'next ' + fmtD(week[0].due) : 'clear week')}${tile('Awaiting your decision', appr.length, appr.length ? '<a href="#approvals">Open approvals</a>' : 'inbox zero', appr.length ? 'warn' : '')}${can('time.log') ? tile('Hours this week', num(hrs), `of ${u.cap}h capacity`, '', bar(hrs / u.cap * 100)) : ''}</section>`}
  <div class="cols c32">
    <div class="stack">
      ${isClient ? '' : `<section class="card"><div class="card-h"><h3>My work</h3><a class="link" href="#my-tasks">All my tasks</a></div>${mine.length ? `<div class="list">${mine.slice(0, 8).map(taskLine).join('')}</div>` : empty('No open tasks', 'Anything assigned to you will show up here.')}</section>`}
      <section class="card"><div class="card-h"><h3>${isClient ? 'Your projects' : 'Project snapshot'}</h3><a class="link" href="#projects">All projects</a></div><div class="list">${projs.slice(0, 6).map(p => { const h = health(p); return `<a class="row-p" href="#project-${p.id}"><div><b>${esc(p.name)}</b><small>${esc(p.code)} · due ${fmtD(p.finish)} · ${uname(p.manager)}</small></div><div class="rp-r">${bar(projectProgress(p.id))}<span class="mono">${Math.round(projectProgress(p.id))}%</span>${healthPill(h.overall, false)}</div></a>`; }).join('') || empty('No projects yet', 'You will see projects you are a member of.')}</div></section>
    </div>
    <div class="stack">
      <section class="card"><div class="card-h"><h3>Needs your decision</h3></div>${appr.length ? `<div class="list">${appr.slice(0, 4).map(a => `<a class="row-a" href="#approvals"><span class="ico-c ${a.type}">${ico(a.type === 'expense' ? 'receipt' : a.type === 'timesheet' ? 'clock' : a.type === 'change' ? 'flow' : 'flag', 16)}</span><div><b>${esc(a.title)}</b><small>${esc(a.summary)} · ${uname(a.requester)} · ${ago(a.created)}</small></div></a>`).join('')}</div>` : empty('Nothing waiting', 'Approvals assigned to you appear here.')}</section>
      <section class="card"><div class="card-h"><h3>Upcoming milestones</h3></div><div class="list">${ms.map(m => `<a class="row-m" href="#project-${m.projectId}"><span class="mdate"><b>${parseD(m.date).getDate()}</b>${parseD(m.date).toLocaleDateString('en-US', { month: 'short' })}</span><div><b>${esc(m.name)}</b><small>${esc(P(m.projectId).name)} · in ${diffD(m.date, TODAY)} days</small></div></a>`).join('') || '<div class="menu-e">No upcoming milestones.</div>'}</div></section>
      ${isClient ? '' : `<section class="card"><div class="card-h"><h3>Mentions</h3></div><div class="list">${ment.map(c => `<button class="row-c" data-act="openTask" data-id="${c.refId}">${avatar(c.by, 28)}<div><b>${esc(uname(c.by))}</b> <small>on ${esc((T(c.refId) || {}).key || '')} · ${ago(c.at)}</small><p>${mentionHTML(c.text)}</p></div></button>`).join('') || '<div class="menu-e">No mentions yet.</div>'}</div></section>`}
    </div></div>`;
};
const mentionHTML = t => esc(t).replace(/@([A-Z][\wéáíóúñ]+(?: [A-Z][\wéáíóúñ]+)?)/g, '<span class="mention">@$1</span>');
function taskLine(t) {
  const p = P(t.projectId);
  return `<button class="row-t" data-act="openTask" data-id="${t.id}"><span class="tk-key mono">${esc(t.key)}</span><span class="tk-title"><b>${esc(t.title)}</b><small>${esc(p.name)}</small></span>${prioTag(t.priority)}${statusPill(t.status)}${dueLabel(t)}</button>`;
}

/* ---------- Roadmap strip ---------- */
function roadmapStrip(projects) {
  const list = projects.filter(p => p.start && p.finish);
  if (!list.length) return empty('No projects to show');
  const s0 = list.reduce((m, p) => (p.start < m ? p.start : m), list[0].start), f0 = list.reduce((m, p) => (p.finish > m ? p.finish : m), list[0].finish);
  const a = addD(s0, -7), b = addD(f0, 14), tot = diffD(b, a), X = d => clamp(diffD(d, a) / tot * 100, 0, 100);
  const months = []; for (let d = a.slice(0, 8) + '01'; d <= b; d = iso(new Date(parseD(d).getFullYear(), parseD(d).getMonth() + 1, 1))) months.push(d);
  return `<div class="rm" data-keepscroll="rm"><div class="rm-in"><div class="rm-axis"><span class="rm-l"></span><div class="rm-track">${months.map(m => `<span style="left:${X(m)}%">${parseD(m).toLocaleDateString('en-US', { month: 'short', year: parseD(m).getMonth() === 0 || m === months[0] ? '2-digit' : undefined })}</span>`).join('')}</div></div>
  ${list.map(p => { const h = health(p), pr = projectProgress(p.id), ms = DB.milestones.filter(m => m.projectId === p.id); return `<a class="rm-row" href="#project-${p.id}"><span class="rm-l"><b>${esc(p.name)}</b><small>${esc(PSTAT[p.status])} · ${uname(p.manager)}</small></span><div class="rm-track">${months.map(m => `<i class="gridl" style="left:${X(m)}%"></i>`).join('')}<div class="rm-bar ${HCLASS[h.overall]} ${p.status === 'proposed' ? 'prop' : ''}" style="left:${X(p.start)}%;width:${Math.max(1.5, X(p.finish) - X(p.start))}%"><i style="width:${pr}%"></i><span>${Math.round(pr)}%</span></div>${ms.map(m => `<em class="rm-ms ${m.status}" style="left:${X(m.date)}%" title="${esc(m.name)} · ${fmtD(m.date)}"></em>`).join('')}</div></a>`; }).join('')}
  <div class="rm-today" style="left:calc(var(--rm-l) + (100% - var(--rm-l)) * ${X(TODAY) / 100})"><span>Today</span></div></div></div>`;
}

/* ---------- Portfolio ---------- */
VIEWS.portfolio = () => {
  const ps = visibleProjects(false).filter(p => !['archived', 'cancelled'].includes(p.status)), hs = ps.map(p => ({ p, h: health(p), c: projectCost(p) }));
  const cnt = { G: 0, A: 0, R: 0 }; hs.forEach(x => cnt[x.h.overall]++);
  const bac = sum(hs.map(x => x.c.bac)), eac = sum(hs.map(x => x.c.eac)), ac = sum(hs.map(x => x.c.ac));
  const risks = DB.risks.filter(r => ps.some(p => p.id === r.projectId) && r.status !== 'closed');
  const high = risks.filter(r => r.prob * r.impact >= 15).length;
  const users = DB.users.filter(x => x.cap && x.role !== 'client' && x.role !== 'exec');
  const wk = weekStart(addD(TODAY, 7)), util = users.length ? sum(users.map(x => weekDemandMap(x)[wk] || 0)) / sum(users.map(x => weekCapacity(x, wk))) * 100 : 0;
  const exc = hs.flatMap(x => x.h.dims.filter(d => d.state !== 'G').map(d => ({ p: x.p, d }))).sort((a, b) => (b.d.state === 'R') - (a.d.state === 'R'));
  return `${pageHead('Portfolio', `${ps.length} projects across ${DB.portfolios.length} portfolios. Health combines schedule, budget, risk and scope, never task completion alone.`, btn('Schedule weekly pack', 'schedPack', { cls: 'ghost', icon: 'repeat' }))}
  <section class="tiles">${tile('Projects on track', `${cnt.G}<span class="of"> / ${ps.length}</span>`, `${cnt.A} need attention · ${cnt.R} off track`, cnt.R ? 'bad' : cnt.A ? 'warn' : 'good')}${tile('Investment', compact(bac).replace(/^/, '$'), `${compact(ac)} spent · ${num(ac / bac * 100, 0)}% of budget`, '', bar(ac / bac * 100))}${tile('Forecast at completion', '$' + compact(eac), `${eac >= bac ? '+' : ''}${compact(eac - bac)} vs approved`, eac > bac * 1.05 ? 'bad' : eac > bac ? 'warn' : 'good')}${tile('High exposure risks', high, `${risks.length} open risks in total`, high > 2 ? 'bad' : high ? 'warn' : 'good')}${tile('Capacity next week', Math.round(util) + '%', 'task demand vs team capacity', util > 100 ? 'bad' : util > 85 ? 'warn' : 'good')}</section>
  <section class="card"><div class="card-h"><h3>Delivery timeline</h3><div class="legend"><span><i class="lg good"></i>On track</span><span><i class="lg warn"></i>Attention</span><span><i class="lg bad"></i>Off track</span><span><i class="lg ms"></i>Milestone</span></div></div>${roadmapStrip(ps)}</section>
  <div class="cols c32">
    <section class="card"><div class="card-h"><h3>Health by project</h3></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Project</th><th>Schedule</th><th>Budget</th><th>Risk</th><th>Scope</th><th class="r">Progress</th><th class="r">Forecast</th></tr></thead><tbody>${hs.map(({ p, h, c }) => `<tr class="click" data-act="goProject" data-id="${p.id}"><td><b>${esc(p.name)}</b><small class="sub">${esc(p.code)} · ${uname(p.manager)}</small></td>${h.dims.map(d => `<td><span class="hdot ${HCLASS[d.state]}" title="${esc(d.label)}: ${esc(d.why)}"></span></td>`).join('')}<td class="r mono">${Math.round(projectProgress(p.id))}%</td><td class="r mono ${c.variancePct > p.tolerance.budget ? 'bad-t' : ''}">${money(c.eac)}<small class="sub">${c.variancePct >= 0 ? '+' : ''}${num(c.variancePct)}%</small></td></tr>`).join('')}</tbody></table></div></section>
    <div class="stack"><section class="card"><div class="card-h"><h3>Portfolio health</h3></div><div class="donut-row">${donut([{ v: cnt.G, color: 'var(--good)', label: 'On track' }, { v: cnt.A, color: 'var(--warn)', label: 'Attention' }, { v: cnt.R, color: 'var(--bad)', label: 'Off track' }], 136, ps.length, 'projects')}<ul class="key"><li><i class="lg good"></i>On track <b>${cnt.G}</b></li><li><i class="lg warn"></i>Attention <b>${cnt.A}</b></li><li><i class="lg bad"></i>Off track <b>${cnt.R}</b></li></ul></div></section>
    <section class="card"><div class="card-h"><h3>Spend vs approved budget</h3></div>${barsV(hs.map(x => ({ label: x.p.code, a: Math.round(x.c.ac / 1000), b: Math.round(x.c.bac / 1000), color: x.c.ac > x.c.bac ? 'var(--bad)' : 'var(--accent)' })), 130)}<p class="cap">Solid = actual cost ($k), pale = approved budget.</p></section></div>
  </div>
  <section class="card"><div class="card-h"><h3>Exceptions</h3><span class="muted-s">Why each project is not green</span></div>${exc.length ? `<div class="exc">${exc.map(({ p, d }) => `<a class="exc-r" href="#project-${p.id}"><span class="hdot ${HCLASS[d.state]}"></span><b>${esc(p.code)}</b><span class="exc-k">${esc(d.label)}</span><span class="exc-w">${esc(d.why)}</span></a>`).join('')}</div>` : empty('Everything is green', 'No exceptions across the portfolio.')}</section>
  ${DB.portfolios.map(pf => { const list = ps.filter(p => p.portfolioId === pf.id); return `<section class="card"><div class="card-h"><div><h3>${esc(pf.name)}</h3><span class="muted-s">Theme: ${esc(pf.theme)} · Owner: ${esc(uname(pf.owner))}</span></div></div><div class="pgrid">${list.map(projectCard).join('') || '<div class="menu-e">No projects.</div>'}</div></section>`; }).join('')}`;
};
ACT.schedPack = () => { toast('Weekly portfolio pack is scheduled (demo: no email server connected).'); };
ACT.goProject = el => { location.hash = 'project-' + el.dataset.id; };

function projectCard(p) {
  const h = health(p), pr = projectProgress(p.id), c = projectCost(p);
  return `<a class="pcard" href="#project-${p.id}"><div class="pc-top"><span class="code mono">${esc(p.code)}</span>${healthPill(h.overall)}</div><h4>${esc(p.name)}</h4><p>${esc(p.desc.slice(0, 96))}${p.desc.length > 96 ? '…' : ''}</p><div class="pc-prog">${bar(pr)}<b class="mono">${Math.round(pr)}%</b></div><div class="pc-meta"><span>${ico('calendar', 14)} ${fmtD(p.start)} – ${fmtD(p.finish)}</span><span>${ico('dollar', 14)} ${compact(c.ac)} / ${compact(c.bac)}</span></div><div class="pc-f">${avatars(p.members.map(m => m.u), 4, 24)}<span class="pill ${p.status === 'at_risk' ? 'bad' : ''}">${PSTAT[p.status]}</span></div></a>`;
}

/* ---------- Activity & notifications ---------- */
VIEWS.activity = () => {
  const items = DB.activity.filter(a => canSeeProject(a.projectId)).slice(0, 80);
  return `${pageHead('Activity', 'Everything that changed across your projects, newest first.')}<section class="card"><div class="feed">${items.map(feedItem).join('') || empty('No activity yet')}</div></section>`;
};
const feedItem = a => `<a class="fi" href="#${a.link || 'project-' + a.projectId}">${avatar(a.u, 30)}<div><p><b>${esc(uname(a.u))}</b> ${esc(a.text)}</p><small>${esc((P(a.projectId) || {}).name || '')} · ${ago(a.at)}</small></div></a>`;
VIEWS.notifications = () => {
  const items = DB.notifications.filter(n => n.u === S.uid);
  return `${pageHead('Notifications', `${unreadCount()} unread`, btn('Mark all read', 'readAll', { cls: 'ghost' }))}<section class="card"><div class="feed">${items.map(n => `<button class="fi note ${n.read ? '' : 'unread'} ${n.type}" data-act="openNote" data-id="${n.id}"><span class="ndot"></span><div><p>${esc(n.text)}</p><small>${ago(n.at)}</small></div></button>`).join('') || empty('No notifications')}</div></section>`;
};

/* ---------- Projects list ---------- */
VIEWS.projects = () => {
  const q = fv('pq').toLowerCase(), st = fv('pst', 'all');
  let list = visibleProjects().filter(p => (!q || (p.name + p.code + p.client).toLowerCase().includes(q)) && (st === 'all' || (st === 'live' ? ['active', 'at_risk', 'planned', 'approved', 'on_hold'].includes(p.status) : p.status === st)));
  return `${pageHead('Projects', `${list.length} of ${visibleProjects().length} you can access`, can('projects.create') ? btn('New project', 'newProject', { cls: 'primary', icon: 'plus' }) : '')}
  <div class="toolbar"><div class="srch">${ico('search', 16)}<input id="pq" class="inp" data-input="fin" data-k="pq" placeholder="Filter by name, code or client" value="${esc(fv('pq'))}"></div>${sel('pst', [['all', 'All statuses'], ['live', 'In flight'], ...PROJECT_STATUSES.map(s => [s, PSTAT[s]])], st, 'data-change="f" data-k="pst"')}</div>
  <div class="pgrid big">${list.map(projectCard).join('') || empty('No projects match', 'Try clearing the filters.')}</div>`;
};
ACT.fin = el => { S.f[el.dataset.k] = el.value; render(); };

function newProjectForm(tplId) {
  const mgrs = DB.users.filter(u => ['pm', 'pmo', 'admin'].includes(u.role) && u.active).map(u => u.id);
  openForm({
    title: 'New project', sub: 'Set up the essentials. You can refine everything afterwards.', wide: true, submit: 'Create project',
    fields: [
      { k: 'name', label: 'Project name', req: true, span: 2 }, { k: 'code', label: 'Code', req: true, ph: 'e.g. ATL', hint: 'Prefix for task IDs (3–5 letters).' },
      { k: 'template', label: 'Start from template', type: 'select', opts: [['', 'Blank project'], ...DB.templates.map(t => [t.id, t.name])], v: tplId || '' },
      { k: 'desc', label: 'Description', type: 'textarea', span: 2 }, { k: 'client', label: 'Client / business owner', v: 'Internal' }, { k: 'dept', label: 'Department', v: 'Technology' },
      { k: 'manager', label: 'Project manager', type: 'select', opts: userOpts(mgrs), v: mgrs.includes(S.uid) ? S.uid : mgrs[0], req: true }, { k: 'sponsor', label: 'Sponsor', type: 'select', opts: userOpts(DB.users.filter(u => ['exec', 'pmo', 'finance'].includes(u.role)).map(u => u.id)) },
      { k: 'start', label: 'Start date', type: 'date', v: TODAY, req: true }, { k: 'finish', label: 'Target finish', type: 'date', v: addD(TODAY, 120), req: true },
      { k: 'type', label: 'Delivery mode', type: 'select', opts: [['waterfall', 'Waterfall'], ['agile', 'Agile'], ['hybrid', 'Hybrid']] }, { k: 'portfolio', label: 'Portfolio', type: 'select', opts: [['', 'None'], ...DB.portfolios.map(p => [p.id, p.name])] },
      { k: 'budget', label: 'Approved budget (USD)', type: 'number', v: 100000, min: 0 }, { k: 'priority', label: 'Priority', type: 'select', opts: PRIORITIES.map(p => [p.id, p.name]), v: 'medium' },
    ],
    onSubmit: v => {
      if (v.finish <= v.start) return 'Target finish must be after the start date.';
      const code = v.code.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5); if (code.length < 2) return 'Code needs at least 2 letters or digits.';
      if (DB.projects.some(p => p.code === code)) return `Code ${code} is already used.`;
      const id = 'p' + (DB.projects.length + 1 + Math.floor(Math.random() * 90));
      const members = [{ u: v.manager, role: 'Project Manager' }]; if (v.sponsor && v.sponsor !== v.manager) members.push({ u: v.sponsor, role: 'Sponsor' });
      const p = { id, code, name: v.name, desc: v.desc, client: v.client, dept: v.dept, manager: v.manager, sponsor: v.sponsor, start: v.start, finish: v.finish, status: 'planned', type: v.type, portfolioId: v.portfolio || null, theme: '', priority: v.priority, seq: 0, members, phases: [], objectives: '', category: 'Technology', confidentiality: 'Internal', tags: [], tolerance: { schedule: 10, budget: 10 }, baselines: [], budget: { lines: [{ cat: 'Labor', amount: Math.round((v.budget || 0) * .7) }, { cat: 'Services', amount: Math.round((v.budget || 0) * .2) }, { cat: 'Contingency', amount: Math.round((v.budget || 0) * .1) }] }, intake: null, closure: null, costCenter: '', location: '' };
      const n = diffD(v.finish, v.start); p.phases = ['Initiation', 'Planning', 'Execution', 'Monitoring', 'Closure'].map((name, i) => ({ id: 'ph' + i, name, start: addD(v.start, Math.round(n * [0, .08, .18, .85, .93][i])), end: addD(v.start, Math.round(n * [.08, .18, .85, .93, 1][i])) }));
      DB.projects.push(p);
      const tpl = DB.templates.find(t => t.id === v.template);
      if (tpl) {
        tpl.milestones.forEach(([name, off]) => DB.milestones.push({ id: uid('m'), projectId: id, name, date: addD(v.start, off), owner: v.manager, status: 'pending', criteria: 'Defined during planning.', approval: 'none' }));
        tpl.tasks.forEach(([title, phase, so, d, est]) => newTaskRecord({ projectId: id, title, phase, start: addD(v.start, so), due: addD(v.start, so + d - 1), est, remaining: est, assignee: null, status: 'todo' }));
      }
      audit('create', 'project', code, '', v.name); logActivity(id, `created project ${v.name}`);
      commit(); toast(`Project ${v.name} created${tpl ? ' from template' : ''}.`, 'good'); location.hash = 'project-' + id;
    },
  });
}
ACT.newProject = () => { if (!can('projects.create')) return toast('You cannot create projects.', 'bad'); newProjectForm(); };
function newTaskRecord(o) {
  const p = P(o.projectId);
  const t = { id: 't' + (++DB.meta.taskSeq), key: `${p.code}-${++p.seq}`, projectId: p.id, parentId: null, title: '', desc: '', type: 'task', status: 'todo', priority: 'medium', assignee: null, reporter: S.uid, collab: [], reviewer: null, start: null, due: null, est: 0, remaining: 0, points: 0, sprintId: null, phase: null, tags: [], checklist: [], deps: [], created: TODAY, completedAt: null, completedBy: null, order: DB.meta.taskSeq, ...o };
  DB.tasks.push(t); return t;
}

/* ---------- Intake & prioritisation ---------- */
const INTAKE_W = { strategic: .25, value: .25, urgency: .15, effort: .15, risk: .10, capacity: .10 };
const intakeScore = s => Math.round(((s.strategic * INTAKE_W.strategic + s.value * INTAKE_W.value + s.urgency * INTAKE_W.urgency + (6 - s.effort) * INTAKE_W.effort + (6 - s.risk) * INTAKE_W.risk + s.capacity * INTAKE_W.capacity) / 5) * 100);
VIEWS.intake = () => {
  const props = DB.projects.filter(p => p.status === 'proposed' && p.intake).filter(p => canSeeProject(p.id)).sort((a, b) => intakeScore(b.intake.scores) - intakeScore(a.intake.scores));
  const review = can('intake.review');
  return `${pageHead('Project intake', 'Proposals are scored on strategic fit, value, urgency, effort, risk and available capacity, then ranked.', can('intake.submit') || review ? btn('Submit proposal', 'newProposal', { cls: 'primary', icon: 'plus' }) : '')}
  <section class="card"><div class="card-h"><h3>Ranked proposals</h3><span class="muted-s">Score = weighted 0–100 (effort and risk count in reverse)</span></div>${props.length ? `<div class="intake">${props.map((p, i) => { const sc = intakeScore(p.intake.scores); return `<div class="in-card"><div class="in-rank mono">${i + 1}</div><div class="in-main"><div class="in-top"><h4>${esc(p.name)}</h4><span class="pill">${esc(p.dept)}</span><span class="muted-s">Sponsor ${esc(uname(p.sponsor))} · requested ${fmtD(p.start)} – ${fmtD(p.finish)} · est. ${money(p.intake.cost)}</span></div><p>${esc(p.desc)}</p><div class="in-case"><b>Business case.</b> ${esc(p.intake.case)} <b>Benefits.</b> ${esc(p.intake.benefits)}</div><div class="crit">${Object.keys(INTAKE_W).map(k => `<div class="crit-i"><small>${k}</small><div class="dots">${[1, 2, 3, 4, 5].map(n => `<button class="dot-b ${n <= p.intake.scores[k] ? 'on' : ''} ${review ? '' : 'ro'}" ${review ? `data-act="score" data-id="${p.id}" data-k="${k}" data-v="${n}"` : 'disabled'} aria-label="${k} ${n}"></button>`).join('')}</div></div>`).join('')}</div></div><div class="in-score"><div class="big mono">${sc}</div><small>priority score</small>${review ? `<div class="in-act">${btn('Approve', 'intakeDecide', { cls: 'primary sm', data: { id: p.id, v: 'approve' } })}${btn('Decline', 'intakeDecide', { cls: 'ghost sm', data: { id: p.id, v: 'decline' } })}</div>` : ''}</div></div>`; }).join('')}</div>` : empty('No proposals waiting', 'Submit a proposal to start the intake process.')}</section>`;
};
ACT.score = el => { if (!can('intake.review')) return; const p = P(el.dataset.id); p.intake.scores[el.dataset.k] = +el.dataset.v; audit('score', 'project', p.code, '', `${el.dataset.k}=${el.dataset.v}`); commit(); };
ACT.intakeDecide = el => {
  const p = P(el.dataset.id), ok = el.dataset.v === 'approve';
  openForm({ title: ok ? `Approve ${p.name}` : `Decline ${p.name}`, submit: ok ? 'Approve' : 'Decline', danger: !ok, fields: [{ k: 'why', label: 'Decision rationale', type: 'textarea', req: true, v: ok ? 'Approved for planning.' : '' }], onSubmit: v => { p.status = ok ? 'approved' : 'cancelled'; if (ok && !p.members.length) p.members = [{ u: p.manager, role: 'Project Manager' }]; audit(ok ? 'approve' : 'decline', 'project', p.code, 'proposed', p.status, v.why); notify(p.intake.by, `${p.name} was ${ok ? 'approved' : 'declined'}: ${v.why}`, 'intake'); commit(); toast(ok ? 'Proposal approved. It now appears in Projects.' : 'Proposal declined.'); } });
};
ACT.newProposal = () => openForm({
  title: 'Submit a project proposal', wide: true, submit: 'Submit proposal', fields: [
    { k: 'name', label: 'Proposed project name', req: true, span: 2 }, { k: 'desc', label: 'What will it deliver?', type: 'textarea', span: 2, req: true }, { k: 'case', label: 'Business case', type: 'textarea', span: 2, req: true }, { k: 'benefits', label: 'Expected benefits', type: 'textarea', span: 2 },
    { k: 'cost', label: 'Estimated cost (USD)', type: 'number', min: 0, req: true }, { k: 'dept', label: 'Department', v: me().dept }, { k: 'start', label: 'Requested start', type: 'date', v: addD(TODAY, 30) }, { k: 'finish', label: 'Requested finish', type: 'date', v: addD(TODAY, 180) },
    { k: 'strategic', label: 'Strategic alignment (1–5)', type: 'number', min: 1, max: 5, v: 3 }, { k: 'value', label: 'Value (1–5)', type: 'number', min: 1, max: 5, v: 3 }, { k: 'urgency', label: 'Urgency (1–5)', type: 'number', min: 1, max: 5, v: 3 }, { k: 'effort', label: 'Effort (1–5)', type: 'number', min: 1, max: 5, v: 3 }, { k: 'risk', label: 'Risk (1–5)', type: 'number', min: 1, max: 5, v: 3 },
  ], onSubmit: v => {
    const id = 'p' + (DB.projects.length + 1 + Math.floor(Math.random() * 90)); const code = (v.name.replace(/[^A-Za-z]/g, '').slice(0, 3) || 'NEW').toUpperCase() + '';
    const sc = k => clamp(Math.round(v[k] || 3), 1, 5);
    DB.projects.push({ id, code: DB.projects.some(p => p.code === code) ? code.slice(0, 2) + id.slice(-1) : code, name: v.name, desc: v.desc, client: 'Internal', dept: v.dept, manager: S.uid, sponsor: S.uid, start: v.start, finish: v.finish, status: 'proposed', priority: 'medium', portfolioId: null, theme: '', seq: 0, members: [], phases: [], objectives: '', category: 'Technology', confidentiality: 'Internal', tags: [], tolerance: { schedule: 10, budget: 10 }, baselines: [], budget: { lines: [] }, closure: null, costCenter: '', location: '', type: 'waterfall', intake: { cost: v.cost, benefits: v.benefits, case: v.case, scores: { strategic: sc('strategic'), value: sc('value'), urgency: sc('urgency'), effort: sc('effort'), risk: sc('risk'), capacity: 3 }, submitted: TODAY, by: S.uid } });
    audit('create', 'intake', v.name, '', 'Proposal submitted'); notify(firstWithRole('pmo'), `New project proposal: ${v.name}`, 'intake'); commit(); toast('Proposal submitted for review.', 'good');
  },
});

/* ---------- Templates ---------- */
VIEWS.templates = () => `${pageHead('Project templates', 'Reusable phases, milestones and task structures. New projects can start from any of these.')}<div class="pgrid big">${DB.templates.map(t => `<article class="card pad tpl"><div class="pc-top"><span class="pill">${esc(t.type)}</span><span class="muted-s">${t.tasks.length} tasks · ${t.milestones.length} milestones</span></div><h4>${esc(t.name)}</h4><p>${esc(t.desc)}</p><ol class="tpl-l">${t.milestones.map(([n, o]) => `<li><i class="ms-d"></i>${esc(n)} <small>day ${o}</small></li>`).join('')}</ol><div class="tpl-f">${btn('Use this template', 'useTemplate', { cls: 'primary sm', data: { id: t.id } })}</div></article>`).join('')}</div>`;
ACT.useTemplate = el => { if (!can('projects.create')) return toast('You cannot create projects.', 'bad'); newProjectForm(el.dataset.id); };

/* ---------- Project workspace ---------- */
const PTABS = [['overview', 'Overview'], ['tasks', 'Tasks'], ['board', 'Board'], ['sprints', 'Sprints'], ['gantt', 'Gantt'], ['milestones', 'Milestones'], ['risks', 'Risks & issues'], ['changes', 'Changes'], ['budget', 'Budget'], ['team', 'Team'], ['files', 'Files'], ['activity', 'Activity'], ['closure', 'Closure']];
function projectTabs(p) {
  if (!can('internal.view', p.id)) return PTABS.filter(t => ['overview', 'milestones', 'files', 'activity'].includes(t[0]));
  return PTABS.filter(([k]) => (k !== 'budget' || can('finance.view', p.id)) && (k !== 'sprints' || p.type !== 'waterfall' || DB.sprints.some(s => s.projectId === p.id)));
}
VIEWS.project = ({ pid }) => {
  const p = P(pid); if (!p) return empty('Project not found');
  const tabs = projectTabs(p), tab = tabs.some(t => t[0] === S.ptab) ? S.ptab : 'overview', h = health(p);
  const body = { overview: tabOverview, tasks: tabTasks, board: p => boardView(p.id), sprints: p => sprintsView(p.id), gantt: p => ganttView(p.id), milestones: tabMilestones, risks: p => risksView(p.id), changes: p => changesView(p.id), budget: p => budgetView(p.id), team: tabTeam, files: tabFiles, activity: tabActivity, closure: tabClosure }[tab](p);
  const canMgr = can('projects.manage', p.id);
  return `<header class="phd"><div class="phd-top"><a class="crumb" href="#projects">Projects</a><span class="crumb-s">/</span><span class="mono code">${esc(p.code)}</span></div>
  <div class="phd-main"><div><h1>${esc(p.name)}</h1><p>${esc(p.client)} · ${esc(p.dept)} · ${PSTAT[p.status]} · ${esc(p.type)}</p></div><div class="phd-r">${healthPill(h.overall)}${canMgr ? sel('pstat', PROJECT_STATUSES.map(s => [s, PSTAT[s]]), p.status, `data-change="pstatus" data-id="${p.id}" aria-label="Project status"`) : ''}${canMgr ? btn('Edit', 'editProject', { cls: 'ghost', icon: 'edit', data: { id: p.id } }) : ''}</div></div>
  <nav class="tabs" role="tablist">${tabs.map(([k, l]) => `<button role="tab" aria-selected="${k === tab}" class="${k === tab ? 'on' : ''}" data-act="ptab" data-v="${k}">${l}</button>`).join('')}</nav></header><div class="ptab-body">${body}</div>`;
};
ACT.ptab = el => { S.ptab = el.dataset.v; render(); };
ACT.pstatus = el => { const p = P(el.dataset.id), old = p.status; p.status = el.value; audit('status', 'project', p.code, PSTAT[old], PSTAT[p.status]); logActivity(p.id, `changed project status to ${PSTAT[p.status]}`); commit(); toast(`Project status: ${PSTAT[p.status]}`); };
ACT.editProject = el => {
  const p = P(el.dataset.id);
  openForm({ title: 'Edit project', wide: true, fields: [{ k: 'name', label: 'Name', v: p.name, req: true, span: 2 }, { k: 'desc', label: 'Description', type: 'textarea', v: p.desc, span: 2 }, { k: 'objectives', label: 'Objectives & success criteria', type: 'textarea', v: p.objectives, span: 2 }, { k: 'start', label: 'Start', type: 'date', v: p.start }, { k: 'finish', label: 'Target finish', type: 'date', v: p.finish }, { k: 'manager', label: 'Project manager', type: 'select', opts: userOpts(), v: p.manager }, { k: 'priority', label: 'Priority', type: 'select', opts: PRIORITIES.map(x => [x.id, x.name]), v: p.priority }, { k: 'tolS', label: 'Schedule tolerance (days)', type: 'number', v: p.tolerance.schedule, min: 0 }, { k: 'tolB', label: 'Budget tolerance (%)', type: 'number', v: p.tolerance.budget, min: 0 }, { k: 'confidentiality', label: 'Confidentiality', type: 'select', opts: ['Public', 'Internal', 'Confidential', 'Restricted'], v: p.confidentiality }, { k: 'costCenter', label: 'Cost center', v: p.costCenter }],
    onSubmit: v => { if (v.finish < v.start) return 'Finish must be after start.'; Object.assign(p, { name: v.name, desc: v.desc, objectives: v.objectives, start: v.start, finish: v.finish, manager: v.manager, priority: v.priority, confidentiality: v.confidentiality, costCenter: v.costCenter }); p.tolerance = { schedule: v.tolS ?? 10, budget: v.tolB ?? 10 }; if (!memberRole(p, v.manager)) p.members.push({ u: v.manager, role: 'Project Manager' }); audit('update', 'project', p.code, '', 'Project details edited'); commit(); toast('Project updated.', 'good'); },
  });
};

function tabOverview(p) {
  const h = health(p), c = projectCost(p), pr = projectProgress(p.id), cp = cpm(p.id);
  const ms = DB.milestones.filter(m => m.projectId === p.id).sort((a, b) => a.date.localeCompare(b.date));
  const ann = DB.announcements.filter(a => a.projectId === p.id).sort((a, b) => (b.pinned - a.pinned) || b.at.localeCompare(a.at));
  const internal = can('internal.view', p.id), fin = can('finance.view', p.id);
  const risks = DB.risks.filter(r => r.projectId === p.id && r.status !== 'closed').sort((a, b) => b.prob * b.impact - a.prob * a.impact);
  const act = DB.activity.filter(a => a.projectId === p.id).slice(0, 6);
  const ts = projTasks(p.id), cnt = {}; ts.forEach(t => cnt[t.status] = (cnt[t.status] || 0) + 1);
  const teamLoad = p.members.map(m => ({ u: m.u, role: m.role, open: sum(ts.filter(t => t.assignee === m.u && isOpen(t)).map(t => t.remaining)) })).filter(x => x.open > 0).sort((a, b) => b.open - a.open);
  const mx = Math.max(1, ...teamLoad.map(x => x.open));
  return `<section class="tiles">${tile('Progress', Math.round(pr) + '%', `${ts.filter(t => t.status === 'done').length} of ${ts.filter(t => t.type !== 'epic').length} tasks done`, '', bar(pr))}${tile('Forecast finish', fmtD(h.projFinish), h.slip ? `${h.slip}d after target ${fmtD(p.finish)}` : `target ${fmtD(p.finish)}`, HCLASS[h.dims[0].state])}${fin && internal ? tile('Budget forecast', '$' + compact(c.eac), `of ${money(c.bac)} · CPI ${num(c.cpi, 2)}`, HCLASS[h.dims[1].state]) : ''}${internal ? tile('Open risks / issues', `${risks.length} / ${DB.issues.filter(i => i.projectId === p.id && i.status !== 'closed').length}`, risks[0] ? `top exposure ${risks[0].prob * risks[0].impact}/25` : 'none open', HCLASS[h.dims[2].state]) : ''}${internal ? tile('Overdue work', h.overdue, `${h.open} open tasks`, h.overdue ? 'warn' : 'good') : ''}</section>
  <div class="cols c32"><div class="stack">
    <section class="card"><div class="card-h"><h3>Why this health status</h3><span class="muted-s">Score ${h.score}/100 · thresholds are configurable per project</span></div><div class="hx">${h.dims.map(d => `<div class="hx-r"><span class="hdot ${HCLASS[d.state]}"></span><b>${d.label}</b><span class="hx-s ${HCLASS[d.state]}">${HEALTH_LABEL[d.state]}</span><p>${esc(d.why)}</p></div>`).join('')}</div></section>
    <section class="card"><div class="card-h"><h3>Plan</h3><span class="muted-s">${fmtD(p.start)} – ${fmtD(p.finish)}${internal && cp.critical.length ? ` · ${cp.critical.length} tasks on the critical path` : ''}</span></div><div class="phases">${p.phases.map(ph => { const cur = ph.start <= TODAY && TODAY <= ph.end; return `<div class="ph-s ${cur ? 'cur' : ''} ${ph.end < TODAY ? 'past' : ''}"><b>${esc(ph.name)}</b><small>${fmtD(ph.start)} – ${fmtD(ph.end)}</small></div>`; }).join('')}</div>
      <div class="ms-list">${ms.map(m => `<div class="ms-i ${m.status}"><i class="ms-d"></i><b>${esc(m.name)}</b><small>${esc(m.criteria)}</small><span class="mono">${fmtD(m.date)}</span><span class="pill ${m.status === 'achieved' ? 'good' : m.status === 'missed' || (m.status === 'pending' && m.date < TODAY) ? 'bad' : ''}">${m.status === 'pending' && m.date < TODAY ? 'overdue' : m.status}</span></div>`).join('') || '<div class="menu-e">No milestones.</div>'}</div></section>
    <section class="card"><div class="card-h"><h3>About</h3></div><div class="about"><p>${esc(p.desc)}</p>${p.objectives ? `<p><b>Objectives.</b> ${esc(p.objectives)}</p>` : ''}<dl><dt>Sponsor</dt><dd>${esc(uname(p.sponsor))}</dd><dt>Manager</dt><dd>${esc(uname(p.manager))}</dd><dt>Cost center</dt><dd>${esc(p.costCenter || '—')}</dd><dt>Classification</dt><dd>${esc(p.confidentiality)}</dd><dt>Tolerances</dt><dd>${p.tolerance.schedule} days · ${p.tolerance.budget}% budget</dd></dl></div></section>
  </div><div class="stack">
    <section class="card"><div class="card-h"><h3>Announcements</h3>${can('comment', p.id) && internal ? btn('Post', 'newAnnouncement', { cls: 'ghost sm', icon: 'plus', data: { id: p.id } }) : ''}</div><div class="list">${ann.map(a => `<div class="ann ${a.pinned ? 'pin' : ''}"><b>${a.pinned ? ico('star', 13) : ''} ${esc(a.title)}</b><p>${esc(a.text)}</p><small>${esc(uname(a.by))} · ${ago(a.at)}</small></div>`).join('') || '<div class="menu-e">No announcements.</div>'}</div></section>
    ${internal ? `<section class="card"><div class="card-h"><h3>Open work by status</h3></div><div class="stk">${DB.workflow.statuses.filter(s => cnt[s.id]).map(s => `<i style="flex:${cnt[s.id]};background:${s.color}" title="${s.name}: ${cnt[s.id]}"></i>`).join('')}</div><ul class="key two">${DB.workflow.statuses.filter(s => cnt[s.id]).map(s => `<li><i class="lg" style="background:${s.color}"></i>${s.name} <b>${cnt[s.id]}</b></li>`).join('')}</ul></section>
    <section class="card"><div class="card-h"><h3>Remaining effort by person</h3></div><div class="load">${teamLoad.map(x => `<div class="load-r">${avatar(x.u, 24)}<span>${esc(uname(x.u).split(' ')[0])}</span>${bar(x.open / mx * 100)}<b class="mono">${Math.round(x.open)}h</b></div>`).join('') || '<div class="menu-e">No assigned work.</div>'}</div></section>
    <section class="card"><div class="card-h"><h3>Top risks</h3></div><div class="list">${risks.slice(0, 3).map(r => `<div class="rk"><span class="rk-s ${r.prob * r.impact >= 15 ? 'bad' : r.prob * r.impact >= 8 ? 'warn' : ''}">${r.prob * r.impact}</span><div><b>${esc(r.title)}</b><small>${esc(r.cat)} · ${esc(uname(r.owner))}</small></div></div>`).join('') || '<div class="menu-e">No open risks.</div>'}</div></section>` : ''}
    <section class="card"><div class="card-h"><h3>Recent activity</h3></div><div class="feed sm">${act.map(feedItem).join('') || '<div class="menu-e">Nothing yet.</div>'}</div></section>
    ${internal ? `<section class="card pad"><h3>Stakeholder update</h3><p class="muted">Draft a status summary from live project data, then edit it before you send it.</p>${btn('Draft update', 'draftUpdate', { cls: 'primary', icon: 'send', data: { id: p.id } })}</section>` : ''}
  </div></div>
  ${internal ? meetingsCard(p) : ''}`;
}
ACT.newAnnouncement = el => openForm({ title: 'Post an announcement', fields: [{ k: 'title', label: 'Title', req: true }, { k: 'text', label: 'Message', type: 'textarea', req: true }, { k: 'pinned', label: '', type: 'check', text: 'Pin to the top', v: false }], onSubmit: v => { DB.announcements.unshift({ id: uid('an'), projectId: el.dataset.id, by: S.uid, pinned: v.pinned, at: nowISO(), title: v.title, text: v.text }); P(el.dataset.id).members.forEach(m => notify(m.u, `Announcement in ${P(el.dataset.id).code}: ${v.title}`, 'project-' + el.dataset.id)); logActivity(el.dataset.id, `posted “${v.title}”`); commit(); toast('Announcement posted.', 'good'); } });
ACT.draftUpdate = el => {
  const p = P(el.dataset.id), h = health(p), c = projectCost(p), pr = Math.round(projectProgress(p.id));
  const done7 = projTasks(p.id).filter(t => t.completedAt && t.completedAt >= addD(TODAY, -7)), over = projTasks(p.id).filter(t => isOpen(t) && t.due && t.due < TODAY && t.type !== 'epic'), nextMs = DB.milestones.filter(m => m.projectId === p.id && m.status === 'pending').sort((a, b) => a.date.localeCompare(b.date))[0];
  const rk = DB.risks.filter(r => r.projectId === p.id && r.status !== 'closed').sort((a, b) => b.prob * b.impact - a.prob * a.impact).slice(0, 2);
  const text = `${p.name} — status for week of ${fmtD(weekStart(TODAY))}\nOverall: ${HEALTH_LABEL[h.overall]} (health ${h.score}/100)\n\nProgress: ${pr}% complete. ${done7.length} task${done7.length === 1 ? '' : 's'} finished in the last 7 days. ${over.length} open task${over.length === 1 ? ' is' : 's are'} overdue${over.length ? ` (${over.slice(0, 3).map(t => t.key).join(', ')})` : ''}.\nSchedule: ${h.dims[0].why}.\nBudget: ${h.dims[1].why}.\nNext milestone: ${nextMs ? `${nextMs.name} on ${fmtDY(nextMs.date)}` : 'none scheduled'}.\nTop risks: ${rk.map(r => `${r.title} (exposure ${r.prob * r.impact})`).join('; ') || 'none open'}.\n\nSources: live Meridian data for ${p.code}, generated ${fmtDY(TODAY)}. Review before sending.`;
  openForm({ title: 'Draft stakeholder update', sub: 'Generated from approved project data. Edit freely, then copy.', wide: true, submit: 'Copy to clipboard', fields: [{ k: 'text', label: 'Update', type: 'textarea', rows: 14, v: text, span: 2 }], onSubmit: v => { copyText(v.text); logActivity(p.id, 'drafted a stakeholder update'); saveDB(); } });
};
function copyText(t) { try { navigator.clipboard.writeText(t).then(() => toast('Copied to clipboard.', 'good'), () => toast('Copy was blocked. Select the text and copy manually.', 'warn')); } catch (e) { toast('Copy was blocked. Select the text and copy manually.', 'warn'); } }
ACT.copy = el => copyText(el.dataset.text || '');

/* ---------- Meetings ---------- */
function meetingsCard(p) {
  const list = (DB.meetings || []).filter(m => m.projectId === p.id).sort((a, b) => b.date.localeCompare(a.date));
  return `<section class="card"><div class="card-h"><h3>Meetings & decisions</h3>${can('comment', p.id) ? btn('Record meeting', 'newMeeting', { cls: 'ghost sm', icon: 'plus', data: { id: p.id } }) : ''}</div>${list.length ? `<div class="mtgs">${list.map(m => `<article class="mtg"><div class="mtg-d"><b>${parseD(m.date).getDate()}</b>${parseD(m.date).toLocaleDateString('en-US', { month: 'short' })}</div><div><h4>${esc(m.title)}</h4><small>${m.attendees.map(uname).join(', ')}</small><p>${esc(m.minutes)}</p>${m.decisions ? `<p class="dec"><b>Decisions.</b> ${esc(m.decisions)}</p>` : ''}${m.actions.length ? `<ul class="acts">${m.actions.map(a => `<li>${ico('checksq', 14)} ${esc(a.title)}${a.taskKey ? ` <span class="mono">${esc(a.taskKey)}</span>` : ''}</li>`).join('')}</ul>` : ''}</div></article>`).join('')}</div>` : empty('No meetings recorded', 'Capture minutes, decisions and action items. Actions become tasks.')}</section>`;
}
ACT.newMeeting = el => {
  const p = P(el.dataset.id);
  openForm({ title: 'Record a meeting', wide: true, submit: 'Save meeting', fields: [{ k: 'title', label: 'Title', req: true, span: 2 }, { k: 'date', label: 'Date', type: 'date', v: TODAY }, { k: 'att', label: 'Attendees', type: 'select', opts: [['all', 'Whole project team'], ['me', 'Only me']] }, { k: 'minutes', label: 'Minutes', type: 'textarea', rows: 4, span: 2, req: true }, { k: 'decisions', label: 'Decisions', type: 'textarea', span: 2 }, { k: 'acts', label: 'Action items (one per line)', type: 'textarea', span: 2, hint: 'Each line becomes a task due in 7 days.' }],
    onSubmit: v => { DB.meetings ||= []; const actions = v.acts.split('\n').map(s => s.trim()).filter(Boolean).map(title => { const t = newTaskRecord({ projectId: p.id, title, due: addD(v.date, 7), start: v.date, tags: ['action-item'], desc: `Action from meeting “${v.title}”.` }); return { title, taskKey: t.key }; }); DB.meetings.unshift({ id: uid('mt'), projectId: p.id, title: v.title, date: v.date, attendees: v.att === 'me' ? [S.uid] : p.members.map(m => m.u), minutes: v.minutes, decisions: v.decisions, actions }); logActivity(p.id, `recorded meeting “${v.title}”`); audit('create', 'meeting', v.title, '', `${actions.length} actions`); commit(); toast(`Meeting saved${actions.length ? ` and ${actions.length} tasks created` : ''}.`, 'good'); } });
};

/* ---------- Milestones ---------- */
function tabMilestones(p) {
  const ms = DB.milestones.filter(m => m.projectId === p.id).sort((a, b) => a.date.localeCompare(b.date)), edit = can('projects.manage', p.id);
  return `${sectionHead('Milestones', edit ? btn('Add milestone', 'newMilestone', { cls: 'primary sm', icon: 'plus', data: { id: p.id } }) : '')}<section class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Milestone</th><th>Date</th><th>Owner</th><th>Acceptance criteria</th><th>Linked tasks</th><th>Status</th><th></th></tr></thead><tbody>${ms.map(m => { const linked = projTasks(p.id).filter(t => t.due && t.due <= m.date && t.due > addD(m.date, -14) && t.type !== 'epic'); const late = m.status === 'pending' && m.date < TODAY; return `<tr><td><b>${esc(m.name)}</b></td><td class="mono">${fmtDY(m.date)}</td><td>${avatar(m.owner, 22)} ${esc(uname(m.owner))}</td><td class="wrap">${esc(m.criteria)}</td><td><span class="pill">${linked.length} due ≤ 2 wks before</span></td><td><span class="pill ${m.status === 'achieved' ? 'good' : m.status === 'missed' || late ? 'bad' : ''}">${late ? 'overdue' : m.status}${m.approval === 'approved' ? ' · accepted' : ''}</span></td><td class="r">${m.status === 'pending' && (can('milestones.approve', p.id) || edit) ? btn('Request acceptance', 'msAccept', { cls: 'ghost sm', data: { id: m.id } }) : ''}${edit && m.status === 'pending' ? btn('Mark missed', 'msMiss', { cls: 'ghost sm', data: { id: m.id } }) : ''}</td></tr>`; }).join('')}</tbody></table></div></section>`;
}
ACT.newMilestone = el => openForm({ title: 'New milestone', fields: [{ k: 'name', label: 'Name', req: true }, { k: 'date', label: 'Date', type: 'date', v: addD(TODAY, 30), req: true }, { k: 'owner', label: 'Owner', type: 'select', opts: userOpts(projectMembers(el.dataset.id).map(u => u.id)) }, { k: 'criteria', label: 'Acceptance criteria', type: 'textarea' }], onSubmit: v => { DB.milestones.push({ id: uid('m'), projectId: el.dataset.id, name: v.name, date: v.date, owner: v.owner, status: 'pending', criteria: v.criteria, approval: 'none' }); audit('create', 'milestone', v.name, '', v.date); commit(); toast('Milestone added.', 'good'); } });
ACT.msAccept = el => {
  const m = DB.milestones.find(x => x.id === el.dataset.id), p = P(m.projectId), client = projectRoleUser(p, 'Client') || p.sponsor;
  if (DB.approvals.some(a => a.refId === m.id && a.status === 'pending')) return toast('Acceptance is already requested.', 'warn');
  if (client === S.uid) { const a = submitApproval('milestone', m.id, p.id, `Milestone acceptance: ${m.name}`, p.manager, [client], 'Acceptance requested', 0); actOnApproval(a.id, 'approve', 'Accepted'); commit(); return toast('Milestone accepted.', 'good'); }
  submitApproval('milestone', m.id, p.id, `Milestone acceptance: ${m.name}`, S.uid, [client], 'Acceptance requested', 0); m.approval = 'pending'; commit(); toast(`Acceptance requested from ${uname(client)}.`, 'good');
};
ACT.msMiss = el => { const m = DB.milestones.find(x => x.id === el.dataset.id); m.status = 'missed'; audit('status', 'milestone', m.name, 'pending', 'missed'); commit(); toast('Milestone marked as missed.', 'warn'); };

/* ---------- Team, files, activity, closure ---------- */
function tabTeam(p) {
  const edit = can('projects.manage', p.id), ts = projTasks(p.id);
  return `${sectionHead('Project team', edit ? btn('Add member', 'addMember', { cls: 'primary sm', icon: 'plus', data: { id: p.id } }) : '')}<section class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Member</th><th>Project role</th><th>Job title</th><th class="r">Allocation</th><th class="r">Open tasks</th><th class="r">Remaining</th><th class="r">Logged</th><th></th></tr></thead><tbody>${p.members.map(m => { const u = U(m.u), al = DB.allocations.find(a => a.u === m.u && a.projectId === p.id), open = ts.filter(t => t.assignee === m.u && isOpen(t)); return `<tr><td>${avatar(m.u, 28)} <b>${esc(u.name)}</b></td><td>${edit ? sel('mr' + m.u, PROJECT_ROLES.map(r => [r, r]), m.role, `data-change="setMemberRole" data-id="${p.id}" data-u="${m.u}"`) : esc(m.role)}</td><td>${esc(u.title)}</td><td class="r mono">${al ? al.pct + '%' : '—'}</td><td class="r mono">${open.length}</td><td class="r mono">${Math.round(sum(open.map(t => t.remaining)))}h</td><td class="r mono">${Math.round(sum(DB.time.filter(e => e.u === m.u && e.projectId === p.id).map(e => e.hours)))}h</td><td class="r">${edit && m.u !== p.manager ? btn('', 'removeMember', { cls: 'icon-btn', icon: 'trash', title: 'Remove', data: { id: p.id, u: m.u } }) : ''}</td></tr>`; }).join('')}</tbody></table></div></section>
  <p class="muted-s pad-s">A person can hold a different role on each project. Their effective permissions on this project come from the role shown here.</p>`;
}
ACT.setMemberRole = el => { const p = P(el.dataset.id), m = p.members.find(x => x.u === el.dataset.u); const old = m.role; m.role = el.value; audit('role', 'project', p.code, `${uname(m.u)}: ${old}`, el.value); commit(); toast(`${uname(m.u)} is now ${el.value} on ${p.code}.`); };
ACT.removeMember = el => confirmBox('Remove member', `Remove ${uname(el.dataset.u)} from ${P(el.dataset.id).name}? Their assigned tasks stay assigned until you reassign them.`, () => { const p = P(el.dataset.id); p.members = p.members.filter(m => m.u !== el.dataset.u); audit('remove', 'project', p.code, uname(el.dataset.u), ''); commit(); toast('Member removed.'); }, 'Remove', true);
ACT.addMember = el => { const p = P(el.dataset.id); const avail = DB.users.filter(u => u.active && !p.members.some(m => m.u === u.id)).map(u => u.id); openForm({ title: 'Add project member', fields: [{ k: 'u', label: 'Person', type: 'select', opts: userOpts(avail), req: true }, { k: 'role', label: 'Project role', type: 'select', opts: PROJECT_ROLES.map(r => [r, r]), v: 'Contributor' }, { k: 'pct', label: 'Planned allocation (%)', type: 'number', v: 25, min: 0, max: 100 }], onSubmit: v => { p.members.push({ u: v.u, role: v.role }); if (v.pct) DB.allocations.push({ id: uid('al'), u: v.u, projectId: p.id, pct: v.pct, from: p.start, to: p.finish }); notify(v.u, `You were added to ${p.name} as ${v.role}`, 'project-' + p.id); audit('add', 'project', p.code, '', `${uname(v.u)} as ${v.role}`); logActivity(p.id, `added ${uname(v.u)} as ${v.role}`); commit(); toast('Member added.', 'good'); } }); };

function tabFiles(p) {
  const files = DB.files.filter(f => f.projectId === p.id), up = can('files.upload', p.id), cat = fv('fcat', 'all');
  const list = files.filter(f => cat === 'all' || f.cat === cat);
  return `${sectionHead('Documents', up ? btn('Upload file', 'uploadFile', { cls: 'primary sm', icon: 'clip', data: { id: p.id } }) : '')}<div class="toolbar">${sel('fcat', [['all', 'All categories'], ...DOC_CATS.map(c => [c, c])], cat, 'data-change="f" data-k="fcat"')}</div>
  <section class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>File</th><th>Category</th><th>Version</th><th>Size</th><th>Uploaded by</th><th>Status</th><th></th></tr></thead><tbody>${list.map(f => `<tr><td>${ico('file', 16)} <b>${esc(f.name)}</b></td><td>${esc(f.cat)}</td><td class="mono">v${f.version}${f.history.length > 1 ? `<small class="sub">${f.history.length} versions</small>` : ''}</td><td class="mono">${f.size > 1e6 ? num(f.size / 1e6) + ' MB' : Math.round(f.size / 1e3) + ' KB'}</td><td>${esc(uname(f.by))}<small class="sub">${ago(f.at)}</small></td><td><span class="pill ${f.status === 'approved' ? 'good' : f.status === 'rejected' ? 'bad' : f.status === 'in review' ? 'warn' : ''}">${f.status}</span></td><td class="r">${up ? btn('New version', 'newVersion', { cls: 'ghost sm', data: { id: f.id } }) : ''}${up && f.status === 'draft' ? btn('Submit for approval', 'submitDoc', { cls: 'ghost sm', data: { id: f.id } }) : ''}</td></tr>`).join('') || `<tr><td colspan="7">${empty('No documents', 'Upload requirements, designs, plans and evidence.')}</td></tr>`}</tbody></table></div></section>
  <p class="muted-s pad-s">Demo note: file contents stay in your browser and only metadata is stored. Access follows project membership.</p>`;
}
ACT.uploadFile = el => openForm({ title: 'Upload a document', fields: [{ k: 'file', label: 'File', type: 'file', req: true }, { k: 'cat', label: 'Category', type: 'select', opts: DOC_CATS.map(c => [c, c]), v: 'Plan' }], onSubmit: v => { if (!v.file) return 'Choose a file.'; if (v.file.size > 10e6) return 'Files over 10 MB are not allowed here.'; if (/\.(exe|bat|cmd|js|vbs|scr|msi)$/i.test(v.file.name)) return 'This file type is blocked for safety.'; DB.files.push({ id: uid('f'), projectId: el.dataset.id, entity: 'project', refId: el.dataset.id, name: v.file.name, type: v.file.type, size: v.file.size, by: S.uid, at: nowISO(), cat: v.cat, version: 1, history: [{ v: 1, at: TODAY, by: S.uid }], status: 'draft' }); logActivity(el.dataset.id, `uploaded ${v.file.name}`); audit('upload', 'file', v.file.name, '', v.cat); commit(); toast('File uploaded.', 'good'); } });
ACT.newVersion = el => openForm({ title: 'Upload a new version', fields: [{ k: 'file', label: 'File', type: 'file', req: true }], onSubmit: v => { if (!v.file) return 'Choose a file.'; const f = DB.files.find(x => x.id === el.dataset.id); f.version++; f.history.push({ v: f.version, at: TODAY, by: S.uid }); f.size = v.file.size; f.by = S.uid; f.at = nowISO(); f.status = 'draft'; audit('version', 'file', f.name, `v${f.version - 1}`, `v${f.version}`); logActivity(f.projectId, `uploaded v${f.version} of ${f.name}`); commit(); toast(`Version ${f.version} saved. Prior versions are kept.`, 'good'); } });
ACT.submitDoc = el => { const f = DB.files.find(x => x.id === el.dataset.id), p = P(f.projectId); f.status = 'in review'; submitApproval('document', f.id, p.id, `Document approval: ${f.name}`, S.uid, [p.manager, p.sponsor], `${f.cat} · v${f.version}`, 0); commit(); toast('Submitted for approval.', 'good'); };

function tabActivity(p) {
  const internal = can('internal.view', p.id), items = DB.activity.filter(a => a.projectId === p.id).slice(0, 60);
  return `${sectionHead('Activity feed')}<section class="card"><div class="feed">${items.map(feedItem).join('') || empty('No activity yet')}</div></section>${internal ? `<section class="card"><div class="card-h"><h3>Project comments</h3></div>${commentsBlock('project', p.id, p.id)}</section>` : ''}`;
}

function tabClosure(p) {
  const ts = projTasks(p.id).filter(t => t.type !== 'epic' && t.status !== 'cancelled'), c = projectCost(p);
  const checks = [['All deliverable tasks are done', ts.every(t => t.status === 'done'), `${ts.filter(isOpen).length} open`], ['No open issues', !DB.issues.some(i => i.projectId === p.id && i.status !== 'closed'), `${DB.issues.filter(i => i.projectId === p.id && i.status !== 'closed').length} open`], ['All milestones achieved', DB.milestones.filter(m => m.projectId === p.id).every(m => m.status === 'achieved'), ''], ['No pending approvals', !DB.approvals.some(a => a.projectId === p.id && a.status === 'pending'), ''], ['All expenses decided', !DB.expenses.some(e => e.projectId === p.id && ['submitted', 'draft'].includes(e.status)), ''], ['Final acceptance captured', !!(p.closure && p.closure.accepted), ''], ['Lessons learned recorded', DB.retros.some(r => r.projectId === p.id && r.kind === 'lesson'), '']];
  const base = p.baselines[0], lessons = DB.retros.filter(r => r.projectId === p.id && r.kind === 'lesson'), canMgr = can('projects.manage', p.id);
  return `${sectionHead('Project closure', canMgr && !p.closure?.closed ? btn('Close project', 'closeProject', { cls: 'primary sm', data: { id: p.id } }) : '')}<div class="cols c2"><section class="card"><div class="card-h"><h3>Closure checklist</h3></div><div class="cl">${checks.map(([t, ok, n]) => `<div class="cl-r ${ok ? 'ok' : ''}"><span>${ok ? ico('check', 14) : ''}</span><b>${t}</b><small>${ok ? 'done' : n}</small></div>`).join('')}</div>${canMgr && !p.closure?.accepted ? `<div class="pad">${btn('Capture final acceptance', 'finalAccept', { cls: 'ghost', data: { id: p.id } })}</div>` : p.closure?.accepted ? `<p class="pad muted">Accepted by ${esc(uname(p.closure.by))} on ${fmtDY(p.closure.date)}: ${esc(p.closure.note)}</p>` : ''}</section>
  <section class="card"><div class="card-h"><h3>Actual vs baseline</h3></div><table class="tbl"><tbody><tr><td>Finish</td><td class="r mono">${base ? fmtDY(base.finish) : '—'} → ${fmtDY(health(p).projFinish)}</td></tr><tr><td>Budget</td><td class="r mono">${base ? money(base.budget) : '—'} → ${money(c.eac)}</td></tr><tr><td>Scope changes approved</td><td class="r mono">${approvedChanges(p.id).length}</td></tr><tr><td>Hours logged</td><td class="r mono">${num(c.hours, 0)}h</td></tr><tr><td>Defects raised</td><td class="r mono">${projTasks(p.id).filter(t => t.type === 'bug').length}</td></tr></tbody></table>${p.closure?.closed ? `<div class="pad"><b>Closed ${fmtDY(p.closure.closed)}.</b> Allocations released.</div>` : ''}</section></div>
  <section class="card"><div class="card-h"><h3>Lessons learned & retrospectives</h3>${can('comment', p.id) ? btn('Add', 'addLesson', { cls: 'ghost sm', icon: 'plus', data: { id: p.id } }) : ''}</div><div class="lessons">${DB.retros.filter(r => r.projectId === p.id).map(r => `<div class="ls ${r.cat}"><span class="pill ${r.cat === 'well' ? 'good' : r.cat === 'improve' ? 'warn' : ''}">${r.cat === 'well' ? 'Went well' : r.cat === 'improve' ? 'Improve' : 'Action'}</span><p>${esc(r.text)}</p><small>${esc(uname(r.by))} · ${fmtD(r.date)}${r.owner ? ' · owner ' + esc(uname(r.owner)) : ''}</small></div>`).join('') || empty('Nothing captured yet', 'Record what worked, what did not and improvement actions.')}</div></section>`;
}
ACT.addLesson = el => openForm({ title: 'Add to lessons & retrospective', fields: [{ k: 'cat', label: 'Type', type: 'select', opts: [['well', 'What went well'], ['improve', 'What to improve'], ['action', 'Improvement action']] }, { k: 'text', label: 'Description', type: 'textarea', req: true }, { k: 'owner', label: 'Owner (for actions)', type: 'select', opts: userOpts(projectMembers(el.dataset.id).map(u => u.id), 'None') }], onSubmit: v => { DB.retros.push({ id: uid('rt'), projectId: el.dataset.id, kind: 'lesson', cat: v.cat, text: v.text, by: S.uid, date: TODAY, owner: v.owner || null }); commit(); toast('Saved.', 'good'); } });
ACT.finalAccept = el => openForm({ title: 'Capture final acceptance', fields: [{ k: 'note', label: 'Acceptance evidence / comments', type: 'textarea', req: true }], onSubmit: v => { const p = P(el.dataset.id); p.closure = { ...(p.closure || {}), accepted: true, by: S.uid, date: TODAY, note: v.note }; audit('accept', 'project', p.code, '', 'Final acceptance', v.note); commit(); toast('Final acceptance recorded.', 'good'); } });
ACT.closeProject = el => { const p = P(el.dataset.id); confirmBox('Close project', `Mark ${p.name} as completed, release all team allocations and archive it per retention policy?`, () => { p.status = 'completed'; p.closure = { ...(p.closure || {}), closed: TODAY }; DB.allocations.filter(a => a.projectId === p.id).forEach(a => { if (a.to > TODAY) a.to = TODAY; }); audit('close', 'project', p.code, '', 'Completed', 'Closure report generated'); logActivity(p.id, 'closed the project'); commit(); toast('Project closed and capacity released.', 'good'); }, 'Close project'); };
