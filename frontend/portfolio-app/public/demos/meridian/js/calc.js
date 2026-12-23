/* Meridian · domain logic: permissions, workflow, scheduling, health, capacity, approvals */
const S = { uid: null, route: 'home', pid: null, ptab: 'overview', taskId: null, f: {}, draft: {}, theme: null, collapsed: false, cmdk: false, menu: null, tab: {}, drag: null };
try { Object.assign(S, JSON.parse(localStorage.getItem(LS_UI) || '{}')); } catch (e) { /* ignore */ }
function saveUI() { try { localStorage.setItem(LS_UI, JSON.stringify({ uid: S.uid, theme: S.theme, collapsed: S.collapsed })); } catch (e) { /* ignore */ } }

const MEMO = {};
const memo = (k, fn) => (k in MEMO ? MEMO[k] : (MEMO[k] = fn()));
const clearMemo = () => { for (const k in MEMO) delete MEMO[k]; };

/* ---------- Accessors ---------- */
const U = id => DB.users.find(u => u.id === id);
const P = id => DB.projects.find(p => p.id === id);
const T = id => DB.tasks.find(t => t.id === id);
const ST = id => DB.workflow.statuses.find(s => s.id === id) || { id, name: id, color: '#888', wip: 0 };
const PR = id => PRIORITIES.find(p => p.id === id) || PRIORITIES[2];
const me = () => U(S.uid);
const uname = id => (U(id) || { name: 'Unknown' }).name;
const children = t => memo('kids' + t.id, () => DB.tasks.filter(x => x.parentId === t.id));
const isOpen = t => !['done', 'cancelled'].includes(t.status);
const projTasks = pid => DB.tasks.filter(t => t.projectId === pid);

/* ---------- Access control ---------- */
function memberRole(p, uid) { const m = p.members.find(m => m.u === uid); return m ? m.role : null; }
function can(perm, pid) {
  const u = me(); if (!u) return false;
  const r = ROLES[u.role];
  if (r.caps.includes('*')) return true;
  if (perm === 'internal.view') return u.role !== 'client' && (r.scope === 'all' || pid == null || !!memberRole(P(pid) || { members: [] }, u.id) && memberRole(P(pid), u.id) !== 'Client');
  if (pid == null) {
    if (r.caps.includes(perm)) return true;
    if (r.scope === 'member') return DB.projects.some(p => { const mr = memberRole(p, u.id); return mr && PROLE_CAPS[mr].includes(perm); });
    return false;
  }
  if (r.scope === 'all') return r.caps.includes(perm);
  const p = P(pid); const mr = p && memberRole(p, u.id);
  return !!mr && PROLE_CAPS[mr].includes(perm);
}
function visibleProjects(includeProposed = true) {
  const u = me(); if (!u) return [];
  const r = ROLES[u.role];
  let list = r.scope === 'all' ? DB.projects : DB.projects.filter(p => memberRole(p, u.id) || p.manager === u.id || (p.intake && p.intake.by === u.id));
  if (!includeProposed) list = list.filter(p => p.status !== 'proposed');
  return list;
}
const canSeeProject = pid => visibleProjects().some(p => p.id === pid);
const canEditTask = t => can('tasks.edit', t.projectId) || (can('tasks.update.own', t.projectId) && (t.assignee === S.uid || t.collab.includes(S.uid) || t.reviewer === S.uid));
const visibleTasks = () => { const ids = new Set(visibleProjects(false).filter(p => can('internal.view', p.id)).map(p => p.id)); return DB.tasks.filter(t => ids.has(t.projectId)); };
const projectMembers = pid => (P(pid) ? P(pid).members.map(m => U(m.u)).filter(Boolean) : []);

/* ---------- Audit, notifications, activity ---------- */
function audit(action, entity, entityId, oldV, newV, reason = '') {
  DB.audit.unshift({ id: uid('au'), at: nowISO(), actor: S.uid, action, entity, entityId, old: oldV == null ? '' : String(oldV), new: newV == null ? '' : String(newV), reason, corr: uid('c-'), source: 'web' });
  if (DB.audit.length > 1500) DB.audit.length = 1500;
}
function notify(u, text, link, type = 'info') {
  if (!u || u === S.uid) return;
  DB.notifications.unshift({ id: uid('n'), u, text, link: link || 'home', at: nowISO(), read: false, type });
  if (DB.notifications.length > 600) DB.notifications.length = 600;
}
function logActivity(pid, text, link) {
  DB.activity.unshift({ id: uid('ac'), projectId: pid, u: S.uid, text, at: nowISO(), link: link || 'project-' + pid });
  if (DB.activity.length > 600) DB.activity.length = 600;
}

/* ---------- Time ---------- */
const sheetKey = (u, ws) => `${u}|${ws}`;
function sheet(u, ws) { const k = sheetKey(u, ws); return DB.timesheets[k] || { status: 'draft', log: [] }; }
function ensureSheet(u, ws) { const k = sheetKey(u, ws); return (DB.timesheets[k] ||= { status: 'draft', log: [] }); }
const sheetLocked = (u, date) => ['submitted', 'approved'].includes(sheet(u, weekStart(date)).status);
const loggedMap = () => memo('logged', () => { const m = {}; DB.time.forEach(e => { if (e.taskId) m[e.taskId] = (m[e.taskId] || 0) + e.hours; }); return m; });
const logged = tid => loggedMap()[tid] || 0;
function logTime(o) {
  const h = +o.hours;
  if (!(h > 0 && h <= 24)) return { ok: false, msg: 'Enter hours between 0 and 24.' };
  if (!o.projectId) return { ok: false, msg: 'Choose a project.' };
  if (sheetLocked(o.u, o.date)) return { ok: false, msg: 'That week is submitted or approved, so it is locked. Ask the approver to return it or request a controlled correction.' };
  const dayTotal = sum(DB.time.filter(e => e.u === o.u && e.date === o.date).map(e => e.hours));
  if (dayTotal + h > 16) return { ok: false, msg: `That would put ${num(dayTotal + h)}h on one day, over the 16h policy limit.` };
  if (DB.time.some(e => e.u === o.u && e.date === o.date && e.taskId === (o.taskId || null) && e.hours === h && e.desc === o.desc)) return { ok: false, msg: 'An identical entry already exists for that day.' };
  const e = { id: uid('te'), u: o.u, projectId: o.projectId, taskId: o.taskId || null, date: o.date, hours: h, desc: o.desc || '', billable: o.billable !== false };
  DB.time.push(e);
  if (e.taskId) { const t = T(e.taskId); if (t && t.remaining > 0) t.remaining = Math.max(0, +(t.remaining - h).toFixed(1)); }
  ensureSheet(o.u, weekStart(o.date));
  audit('create', 'time', e.id, '', `${h}h on ${o.date}`);
  return { ok: true, entry: e, msg: dayTotal + h > 10 ? `Logged. Note: ${num(dayTotal + h)}h on that day.` : 'Time logged.' };
}

/* ---------- Task progress, scheduling ---------- */
function taskProgress(t) {
  const kids = children(t).filter(k => k.status !== 'cancelled');
  if (kids.length) { const w = kids.map(k => [taskProgress(k), Math.max(k.est, 4)]); return sum(w.map(([p, e]) => p * e)) / sum(w.map(x => x[1])); }
  if (t.status === 'done') return 100;
  if (t.status === 'review') return 90;
  if (t.status === 'progress' || t.status === 'blocked') { const l = logged(t.id), tot = l + (t.remaining || 0); return tot ? clamp(l / tot * 100, 5, 85) : 10; }
  return 0;
}
function projectProgress(pid) {
  return memo('pp' + pid, () => {
    const ts = projTasks(pid).filter(t => t.status !== 'cancelled' && !children(t).length && t.type !== 'epic');
    if (!ts.length) return 0;
    const w = ts.map(t => [taskProgress(t), Math.max(t.est, t.points * 6, 4)]);
    return sum(w.map(([p, e]) => p * e)) / sum(w.map(x => x[1]));
  });
}
function wouldCycle(taskId, predId) {
  if (taskId === predId) return true;
  const seen = new Set(); const stack = [predId];
  while (stack.length) { const id = stack.pop(); if (id === taskId) return true; if (seen.has(id)) continue; seen.add(id); const t = T(id); if (t) t.deps.forEach(d => stack.push(d.id)); }
  return false;
}
const dur = t => Math.max(1, diffD(t.due, t.start) + 1);
function cpm(pid) {
  return memo('cpm' + pid, () => {
    const p = P(pid); const ts = projTasks(pid).filter(t => t.start && t.due && t.type !== 'epic' && t.status !== 'cancelled');
    const idx = Object.fromEntries(ts.map(t => [t.id, t]));
    const order = [], seen = {};
    const visit = t => { if (seen[t.id]) return; seen[t.id] = 1; t.deps.forEach(d => idx[d.id] && visit(idx[d.id])); order.push(t); };
    ts.forEach(visit);
    const ES = {}, EF = {};
    order.forEach(t => {
      let es = 0;
      t.deps.forEach(d => {
        const q = idx[d.id]; if (!q) return;
        const c = d.type === 'SS' ? ES[q.id] : d.type === 'FF' ? EF[q.id] - dur(t) : d.type === 'SF' ? ES[q.id] - dur(t) : EF[q.id];
        es = Math.max(es, c);
      });
      ES[t.id] = es; EF[t.id] = es + dur(t);
    });
    const end = Math.max(0, ...order.map(t => EF[t.id]));
    const succ = {}; order.forEach(t => t.deps.forEach(d => idx[d.id] && (succ[d.id] ||= []).push({ s: t, type: d.type })));
    const LF = {}, LS = {};
    [...order].reverse().forEach(t => {
      let lf = end;
      (succ[t.id] || []).forEach(({ s, type }) => {
        const c = type === 'SS' ? LS[s.id] + dur(t) : type === 'FF' ? LF[s.id] : type === 'SF' ? LF[s.id] + dur(t) : LS[s.id];
        lf = Math.min(lf, c);
      });
      LF[t.id] = lf; LS[t.id] = lf - dur(t);
    });
    const map = {}; order.forEach(t => { const slack = LS[t.id] - ES[t.id]; map[t.id] = { es: ES[t.id], ef: EF[t.id], ls: LS[t.id], lf: LF[t.id], slack, critical: slack <= 0 && end > 0 }; });
    return { map, end, finish: addD(p.start, Math.max(0, end - 1)), critical: order.filter(t => map[t.id].critical).map(t => t.id) };
  });
}
function enforceSuccessors(t, shifted, reasonLog) {
  DB.tasks.filter(s => s.deps.some(d => d.id === t.id) && s.start && s.due).forEach(s => {
    const d = s.deps.find(x => x.id === t.id); let delta = 0;
    if (d.type === 'FS') delta = diffD(addD(t.due, 1), s.start);
    else if (d.type === 'SS') delta = diffD(t.start, s.start);
    else if (d.type === 'FF') delta = diffD(t.due, s.due);
    else delta = diffD(t.start, s.due);
    if (delta > 0 && !shifted.has(s.id)) {
      s.start = addD(s.start, delta); s.due = addD(s.due, delta); shifted.add(s.id); reasonLog.push(`${s.key} +${delta}d`);
      enforceSuccessors(s, shifted, reasonLog);
    }
  });
}
function rescheduleTask(id, start, due, reason, cascade = true) {
  const t = T(id); const old = `${t.start}→${t.due}`;
  t.start = start; t.due = due; clearMemo();
  const shifted = new Set(), log = [];
  if (cascade) enforceSuccessors(t, shifted, log);
  audit('reschedule', 'task', t.key, old, `${start}→${due}${log.length ? ' · cascaded: ' + log.join(', ') : ''}`, reason);
  logActivity(t.projectId, `rescheduled ${t.key} to ${fmtD(start)} – ${fmtD(due)}${shifted.size ? ` (${shifted.size} downstream moved)` : ''}`);
  return { shifted: shifted.size, log };
}

/* ---------- Workflow transitions ---------- */
function transitionCheck(t, to, opts = {}) {
  const wf = DB.workflow;
  if (t.status === to) return { ok: false, msg: 'Already in that status.' };
  if (!(wf.transitions[t.status] || []).includes(to)) return { ok: false, msg: `The workflow does not allow ${ST(t.status).name} → ${ST(to).name}.` };
  if (!canEditTask(t)) return { ok: false, msg: 'You do not have permission to move this task.' };
  if (t.status === 'done' && wf.rules.reopenReason && !opts.reason) return { ok: false, needReason: true, msg: 'Reopening a completed task requires a reason.' };
  const needs = [];
  if (to === 'done') {
    if (wf.rules.requireChecklist && t.checklist.some(c => !c.done)) needs.push('Checklist has unfinished items.');
    if (wf.rules.blockOnDeps) { const open = t.deps.map(d => T(d.id)).filter(x => x && isOpen(x)); if (open.length) needs.push(`Unresolved blocking predecessors: ${open.map(x => x.key).join(', ')}.`); }
    if (children(t).some(isOpen)) needs.push('Subtasks are still open.');
  }
  if (needs.length && !(opts.override && can('tasks.edit', t.projectId) && opts.reason)) return { ok: false, needOverride: true, canOverride: can('tasks.edit', t.projectId), msg: needs.join(' ') };
  return { ok: true, overridden: needs.length > 0, needs };
}
function moveTask(id, to, opts = {}) {
  const t = T(id); const chk = transitionCheck(t, to, opts); if (!chk.ok) return chk;
  const from = t.status; t.status = to;
  if (to === 'done') { t.completedAt = TODAY; t.completedBy = S.uid; t.remaining = 0; }
  if (from === 'done') { t.completedAt = null; t.completedBy = null; if (!t.remaining) t.remaining = Math.max(2, Math.round(t.est * .1)); }
  clearMemo();
  audit('transition', 'task', t.key, ST(from).name, ST(to).name + (chk.overridden ? ' (override)' : ''), opts.reason || '');
  logActivity(t.projectId, `moved ${t.key} ${t.title} to ${ST(to).name}`);
  if (t.assignee && t.assignee !== S.uid) notify(t.assignee, `${t.key} moved to ${ST(to).name} by ${uname(S.uid)}`, 'tasks');
  if (to === 'done') { const par = t.parentId && T(t.parentId); if (par && children(par).every(k => !isOpen(k)) && par.status !== 'done') notify(par.assignee, `All subtasks of ${par.key} are complete`, 'tasks'); }
  if (to === 'done' && typeof spawnNext === 'function') spawnNext(t);
  runRules('status_changed', t, { n: 0 });
  return { ok: true, overridden: chk.overridden };
}
function runRules(trigger, t, ctx) {
  DB.rules.filter(r => r.enabled && r.trigger === trigger).forEach(r => {
    if (ctx.n > 20) return;
    const val = trigger === 'status_changed' ? t.status : t.priority;
    if (r.cond.to && r.cond.to !== val) return;
    ctx.n++;
    const run = { id: uid('rr'), ruleId: r.id, at: nowISO(), task: t.key, ok: true, msg: '' };
    try {
      const pr = P(t.projectId);
      if (r.action.type === 'assign_reviewer') {
        if (t.reviewer) run.msg = 'Reviewer already set, no change';
        else { const lead = pr.members.find(m => m.role === 'Team Lead' && m.u !== t.assignee) || pr.members.find(m => m.role === 'Project Manager' && m.u !== t.assignee); if (lead) { t.reviewer = lead.u; notify(lead.u, `You were assigned to review ${t.key}`, 'tasks'); run.msg = `Reviewer set to ${uname(lead.u)}`; } else run.msg = 'No eligible reviewer'; }
      } else if (r.action.type === 'notify_manager') { notify(pr.manager, `${t.key} ${r.action.text || 'changed'}`, 'project-' + pr.id, 'alert'); run.msg = `Notified ${uname(pr.manager)}`; }
      else run.msg = 'No action';
    } catch (e) { run.ok = false; run.msg = e.message; }
    DB.ruleRuns.unshift(run); if (DB.ruleRuns.length > 200) DB.ruleRuns.length = 200;
  });
}

/* ---------- Cost, health ---------- */
const budgetTotal = p => sum(p.budget.lines.map(l => l.amount));
const approvedChanges = pid => DB.changes.filter(c => c.projectId === pid && c.status === 'approved');
function projectCost(p) {
  return memo('cost' + p.id, () => {
    const entries = DB.time.filter(e => e.projectId === p.id);
    const labor = sum(entries.map(e => e.hours * ((U(e.u) || {}).rate || 0)));
    const exp = sum(DB.expenses.filter(e => e.projectId === p.id && e.status === 'approved').map(e => e.amount));
    const committed = sum(DB.expenses.filter(e => e.projectId === p.id && e.status === 'submitted').map(e => e.amount));
    const hours = sum(entries.map(e => e.hours));
    const bac = budgetTotal(p), ac = labor + exp, prog = projectProgress(p.id) / 100, ev = prog * bac;
    const cpi = ac > 0 && ev > 0 ? ev / ac : 1;
    const eac = prog < .05 ? bac : Math.max(ac, bac / Math.max(cpi, .2));
    return { labor, exp, committed, hours, bac, ac, ev, cpi, eac, variance: eac - bac, variancePct: bac ? (eac - bac) / bac * 100 : 0 };
  });
}
function health(p) {
  return memo('health' + p.id, () => {
    const ts = projTasks(p.id).filter(t => t.type !== 'epic' && t.status !== 'cancelled' && t.due);
    const open = ts.filter(isOpen), overdue = open.filter(t => t.due < TODAY);
    const overduePct = open.length ? overdue.length / open.length * 100 : 0;
    const projFinish = ts.length ? ts.reduce((m, t) => (t.due > m ? t.due : m), '0000') : p.finish;
    const slip = Math.max(0, diffD(projFinish, p.finish));
    const missed = DB.milestones.filter(m => m.projectId === p.id && (m.status === 'missed' || (m.status === 'pending' && m.date < TODAY)));
    const tolS = p.tolerance.schedule, tolB = p.tolerance.budget;
    const sState = slip > tolS || overduePct > 25 ? 'R' : slip > 0 || overduePct > 10 || missed.length ? 'A' : 'G';
    const sWhy = [slip ? `forecast finish ${slip}d after target (tolerance ${tolS}d)` : 'forecast finish within target', `${overdue.length} of ${open.length} open tasks overdue (${Math.round(overduePct)}%)`, missed.length ? `${missed.length} milestone${missed.length > 1 ? 's' : ''} missed` : null].filter(Boolean).join('; ');
    const c = projectCost(p);
    const bState = c.variancePct > tolB || c.ac > c.bac ? 'R' : c.variancePct > tolB / 2 ? 'A' : 'G';
    const bWhy = `forecast ${money(c.eac)} vs budget ${money(c.bac)} (${c.variancePct >= 0 ? '+' : ''}${num(c.variancePct)}%, tolerance ${tolB}%); CPI ${num(c.cpi, 2)}`;
    const risks = DB.risks.filter(r => r.projectId === p.id && r.status !== 'closed'), maxExp = Math.max(0, ...risks.map(r => r.prob * r.impact));
    const crit = DB.issues.filter(i => i.projectId === p.id && i.status !== 'closed' && i.sev === 'critical');
    const critLate = crit.filter(i => i.due < TODAY);
    const rState = maxExp >= 20 || critLate.length ? 'R' : maxExp >= 12 || crit.length ? 'A' : 'G';
    const rWhy = `${risks.length} open risks, top exposure ${maxExp}/25; ${crit.length} critical issue${crit.length === 1 ? '' : 's'}${critLate.length ? ' (overdue)' : ''}`;
    const orig = sum(p.baselines.length ? [p.baselines[0].budget] : [c.bac]);
    const growth = orig ? sum(approvedChanges(p.id).map(x => x.impact.cost)) / orig * 100 : 0;
    const pend = DB.changes.filter(x => x.projectId === p.id && x.status === 'submitted').length;
    const cState = growth > 15 ? 'R' : growth > 7 || pend >= 2 ? 'A' : 'G';
    const cWhy = `${approvedChanges(p.id).length} approved changes add ${num(growth)}% to the original budget; ${pend} pending`;
    const dims = [{ k: 'schedule', label: 'Schedule', state: sState, why: sWhy }, { k: 'budget', label: 'Budget', state: bState, why: bWhy }, { k: 'risk', label: 'Risk & issues', state: rState, why: rWhy }, { k: 'scope', label: 'Scope', state: cState, why: cWhy }];
    const pts = { G: 100, A: 60, R: 20 };
    const overall = dims.some(d => d.state === 'R') ? 'R' : dims.some(d => d.state === 'A') ? 'A' : 'G';
    return { overall, score: Math.round(sum(dims.map(d => pts[d.state])) / dims.length), dims, slip, projFinish, overdue: overdue.length, open: open.length };
  });
}
const HEALTH_LABEL = { G: 'On track', A: 'Needs attention', R: 'Off track' };

/* ---------- Capacity ---------- */
function isWorkday(date, u) {
  if (isWeekend(date)) return false;
  if (DB.holidays.some(h => h.date === date)) return false;
  if (u && DB.leave.some(l => l.u === u.id && date >= l.from && date <= l.to)) return false;
  return true;
}
function weekCapacity(u, ws) { let n = 0; for (let i = 0; i < 5; i++) if (isWorkday(addD(ws, i), u)) n++; return u.cap * n / 5; }
function weekDemandMap(u) {
  return memo('demand' + u.id, () => {
    const m = {};
    DB.tasks.filter(t => t.assignee === u.id && isOpen(t) && t.type !== 'epic' && t.due && t.remaining > 0).forEach(t => {
      let s = t.start && t.start > TODAY ? t.start : TODAY, e = t.due < s ? s : t.due;
      if (diffD(e, s) > 200) e = addD(s, 200);
      const days = []; for (let d = s; d <= e; d = addD(d, 1)) if (isWorkday(d, u)) days.push(d);
      const per = t.remaining / Math.max(1, days.length || 1);
      (days.length ? days : [s]).forEach(d => { const w = weekStart(d); m[w] = (m[w] || 0) + per; });
    });
    return m;
  });
}
const allocPct = (uid, date = TODAY) => sum(DB.allocations.filter(a => a.u === uid && a.from <= date && a.to >= date && P(a.projectId) && !['completed', 'cancelled', 'archived'].includes(P(a.projectId).status)).map(a => a.pct));

/* ---------- Sprints ---------- */
const sprintTasks = sid => DB.tasks.filter(t => t.sprintId === sid && t.type !== 'epic');
function burndown(sp) {
  const ts = sprintTasks(sp.id); const useP = sum(ts.map(t => t.points)) > 0; const w = t => (useP ? t.points : 1);
  const total = sum(ts.map(w)); const days = diffD(sp.end, sp.start) + 1; const out = [];
  for (let i = 0; i < days; i++) {
    const d = addD(sp.start, i);
    out.push({ d, ideal: total * (1 - i / (days - 1)), actual: d <= TODAY ? total - sum(ts.filter(t => t.status === 'done' && t.completedAt && t.completedAt <= d).map(w)) : null });
  }
  return { total, days: out, unit: useP ? 'points' : 'tasks' };
}
function velocity(pid) { return DB.sprints.filter(s => s.projectId === pid && s.status !== 'planned').map(s => { const ts = sprintTasks(s.id); return { name: s.name, committed: sum(ts.map(t => t.points)), done: sum(ts.filter(t => t.status === 'done').map(t => t.points)), status: s.status }; }); }

/* ---------- Approvals ---------- */
const firstWithRole = role => (DB.users.find(u => u.role === role && u.active) || {}).id;
function projectRoleUser(p, role) { const m = p.members.find(m => m.role === role); return m ? m.u : null; }
function dedupeSteps(list, requester) {
  const out = [];
  list.filter(Boolean).forEach(a => { if (a === requester) return; if (out[out.length - 1] !== a) out.push(a); });
  return out.length ? out : [firstWithRole('pmo') === requester ? firstWithRole('admin') : firstWithRole('pmo')];
}
function submitApproval(type, refId, projectId, title, requester, approvers, summary, amount = 0) {
  const a = { id: uid('ap'), type, refId, projectId, title, requester, created: nowISO(), steps: dedupeSteps(approvers, requester).map(x => ({ approver: x, state: 'pending', at: null, comment: '', delegatedFrom: null })), status: 'pending', summary, amount, log: [{ at: nowISO(), by: requester, action: 'submitted', comment: '' }] };
  DB.approvals.unshift(a);
  notify(a.steps[0].approver, `Approval needed: ${title}`, 'approvals');
  audit('submit', 'approval', a.id, '', title);
  return a;
}
const currentStep = a => a.steps.find(s => s.state === 'pending');
function canActOn(a) {
  const s = currentStep(a); if (!s || a.status !== 'pending') return { ok: false, msg: 'Already decided.' };
  if (a.requester === S.uid) return { ok: false, msg: 'Segregation of duties: you cannot approve your own request.' };
  const delegated = DB.delegations.some(d => d.from === s.approver && d.to === S.uid && d.until >= TODAY && d.from <= TODAY);
  if (s.approver !== S.uid && !delegated && ROLES[me().role].caps[0] !== '*') return { ok: false, msg: 'This step is assigned to ' + uname(s.approver) + '.' };
  return { ok: true };
}
function actOnApproval(id, action, comment = '') {
  const a = DB.approvals.find(x => x.id === id); const chk = canActOn(a); if (!chk.ok) return chk;
  const s = currentStep(a); s.at = nowISO(); s.comment = comment;
  s.state = action === 'approve' ? 'approved' : action === 'return' ? 'returned' : 'rejected';
  a.log.push({ at: s.at, by: S.uid, action: action === 'approve' ? 'approved' : action === 'return' ? 'returned for changes' : 'rejected', comment });
  audit(action, 'approval', a.id, 'pending', s.state, comment);
  if (action === 'approve') {
    const nxt = currentStep(a);
    if (nxt) { notify(nxt.approver, `Approval needed: ${a.title}`, 'approvals'); return { ok: true, msg: 'Approved. Sent to the next approver.' }; }
    a.status = 'approved'; finalizeApproval(a, true);
    notify(a.requester, `Approved: ${a.title}`, 'approvals'); return { ok: true, msg: 'Fully approved.' };
  }
  a.status = action === 'return' ? 'returned' : 'rejected'; finalizeApproval(a, false, action === 'return');
  notify(a.requester, `${action === 'return' ? 'Returned' : 'Rejected'}: ${a.title}${comment ? ' — ' + comment : ''}`, 'approvals', 'alert');
  return { ok: true, msg: action === 'return' ? 'Returned to the requester.' : 'Rejected.' };
}
function finalizeApproval(a, ok, returned) {
  if (a.type === 'expense') { const e = DB.expenses.find(x => x.id === a.refId); if (e) e.status = ok ? 'approved' : returned ? 'draft' : 'rejected'; }
  if (a.type === 'timesheet') { const s = DB.timesheets[a.refId]; if (s) { s.status = ok ? 'approved' : 'rejected'; s.log.push({ at: nowISO(), by: S.uid, action: s.status }); } }
  if (a.type === 'document') { const f = DB.files.find(x => x.id === a.refId); if (f) { f.status = ok ? 'approved' : 'rejected'; f.approved = ok; } }
  if (a.type === 'milestone') { const m = DB.milestones.find(x => x.id === a.refId); if (m) { m.approval = ok ? 'approved' : 'rejected'; if (ok) m.status = 'achieved'; } }
  if (a.type === 'change') {
    const c = DB.changes.find(x => x.id === a.refId); if (!c) return;
    c.status = ok ? 'approved' : returned ? 'draft' : 'rejected'; c.decided = TODAY; c.decision = a.log[a.log.length - 1].comment || (ok ? 'Approved.' : 'Not approved.');
    if (ok) applyChange(c);
  }
  clearMemo();
}
function applyChange(c) {
  const p = P(c.projectId);
  p.finish = addD(p.finish, c.impact.days);
  p.budget.lines.push({ cat: c.impact.cost > 20000 ? 'Services' : 'Labor', amount: c.impact.cost, note: c.id });
  const snap = {}; projTasks(p.id).filter(t => t.start).forEach(t => { snap[t.id] = { start: t.start, due: t.due }; });
  p.baselines.push({ id: uid('bl'), name: `Baseline ${p.baselines.length + 1} (after ${c.id})`, date: TODAY, finish: p.finish, budget: budgetTotal(p), tasks: snap });
  audit('baseline', 'project', p.code, '', `finish ${p.finish}, budget ${budgetTotal(p)}`, `Approved ${c.id}: +${c.impact.days}d, +${money(c.impact.cost)}`);
}
