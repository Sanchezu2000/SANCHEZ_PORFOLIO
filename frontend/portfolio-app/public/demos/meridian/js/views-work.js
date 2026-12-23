/* Meridian · tasks, board, sprints, calendar, timesheets */
const openStatusIds = () => DB.workflow.statuses.filter(s => !['done', 'cancelled'].includes(s.id)).map(s => s.id);
function filterTasks(list, ns = 'tk') {
  const q = fv(ns + 'q').toLowerCase(), st = fv(ns + 'st', 'open'), as = fv(ns + 'as', 'all'), pr = fv(ns + 'pr', 'all'), pj = fv(ns + 'pj', 'all');
  return list.filter(t => (!q || (t.key + t.title + t.tags.join(' ')).toLowerCase().includes(q)) && (st === 'all' || (st === 'open' ? isOpen(t) : t.status === st)) && (as === 'all' || (as === 'me' ? t.assignee === S.uid : as === 'none' ? !t.assignee : t.assignee === as)) && (pr === 'all' || t.priority === pr) && (pj === 'all' || t.projectId === pj));
}
function taskFilters(ns, o = {}) {
  const users = uniq(visibleTasks().map(t => t.assignee).filter(Boolean));
  const saved = DB.views.filter(v => v.scope === ns && (v.owner === S.uid || v.shared));
  return `<div class="toolbar"><div class="srch">${ico('search', 16)}<input id="${ns}q" class="inp" data-input="fin" data-k="${ns}q" placeholder="Filter tasks" value="${esc(fv(ns + 'q'))}"></div>
  ${sel(ns + 'st', [['open', 'Open'], ['all', 'Any status'], ...DB.workflow.statuses.map(s => [s.id, s.name])], fv(ns + 'st', 'open'), `data-change="f" data-k="${ns}st" aria-label="Status"`)}
  ${sel(ns + 'as', [['all', 'Anyone'], ['me', 'Assigned to me'], ['none', 'Unassigned'], ...users.map(u => [u, uname(u)])], fv(ns + 'as', 'all'), `data-change="f" data-k="${ns}as" aria-label="Assignee"`)}
  ${sel(ns + 'pr', [['all', 'Any priority'], ...PRIORITIES.map(p => [p.id, p.name])], fv(ns + 'pr', 'all'), `data-change="f" data-k="${ns}pr" aria-label="Priority"`)}
  ${o.projects ? sel(ns + 'pj', [['all', 'All projects'], ...projectOpts()], fv(ns + 'pj', 'all'), `data-change="f" data-k="${ns}pj" aria-label="Project"`) : ''}
  ${sel(ns + 'gb', [['none', 'No grouping'], ['status', 'Group by status'], ['assignee', 'Group by assignee'], ['project', 'Group by project'], ['priority', 'Group by priority']], fv(ns + 'gb', 'none'), `data-change="f" data-k="${ns}gb" aria-label="Group"`)}
  <span class="grow"></span>${saved.length ? sel(ns + 'sv', [['', 'Saved views'], ...saved.map(v => [v.id, v.name + (v.shared ? ' (shared)' : '')])], '', `data-change="applyView" data-ns="${ns}" aria-label="Saved views"`) : ''}${btn('Save view', 'saveView', { cls: 'ghost sm', data: { ns } })}</div>`;
}
ACT.saveView = el => openForm({ title: 'Save this view', fields: [{ k: 'name', label: 'View name', req: true }, { k: 'shared', label: '', type: 'check', text: 'Share with everyone', v: false }], onSubmit: v => { const ns = el.dataset.ns, f = {}; ['q', 'st', 'as', 'pr', 'pj', 'gb'].forEach(k => { if (S.f[ns + k] !== undefined) f[k] = S.f[ns + k]; }); DB.views.push({ id: uid('v'), scope: ns, name: v.name, owner: S.uid, shared: v.shared, filters: f }); commit(); toast('View saved.', 'good'); } });
ACT.applyView = el => { const v = DB.views.find(x => x.id === el.value); if (!v) return; ['q', 'st', 'as', 'pr', 'pj', 'gb'].forEach(k => { delete S.f[el.dataset.ns + k]; }); Object.entries(v.filters).forEach(([k, val]) => S.f[el.dataset.ns + k] = val); render(); toast(`Applied “${v.name}”.`); };

function taskTable(list, o = {}) {
  const ns = o.ns || 'tk', gb = fv(ns + 'gb', 'none');
  const sorted = [...list].sort((a, b) => (PR(a.priority).rank - PR(b.priority).rank) || (a.due || '9999').localeCompare(b.due || '9999'));
  const groups = gb === 'none' ? [['', sorted]] : Object.entries(groupBy(sorted, t => gb === 'status' ? ST(t.status).name : gb === 'assignee' ? (t.assignee ? uname(t.assignee) : 'Unassigned') : gb === 'project' ? P(t.projectId).name : PR(t.priority).name));
  const sel2 = new Set(S.sel || []), canBulk = can('tasks.edit');
  const row = t => { const kids = children(t), prog = Math.round(taskProgress(t)), par = t.parentId && T(t.parentId); return `<tr class="click" data-act="openTask" data-id="${t.id}">${canBulk ? `<td class="chk-c" data-stop><input type="checkbox" data-change="selTask" data-id="${t.id}" ${sel2.has(t.id) ? 'checked' : ''} aria-label="Select ${esc(t.key)}"></td>` : ''}<td class="mono k">${esc(t.key)}</td><td class="tt"><b>${t.type === 'epic' ? '<span class="tp epic">epic</span>' : t.type === 'bug' ? '<span class="tp bug">bug</span>' : ''}${esc(t.title)}</b>${par ? `<small class="sub">↳ ${esc(par.key)} ${esc(par.title)}</small>` : kids.length ? `<small class="sub">${kids.length} subtasks</small>` : ''}</td>${o.project ? `<td>${esc(P(t.projectId).code)}</td>` : ''}<td>${t.assignee ? `${avatar(t.assignee, 22)} ${esc(uname(t.assignee).split(' ')[0])}` : '<span class="muted">Unassigned</span>'}</td><td>${statusPill(t.status)}</td><td>${prioTag(t.priority)}</td><td>${dueLabel(t)}</td><td class="r mono">${t.est ? `${Math.round(logged(t.id))}/${t.est}h` : '—'}</td><td class="pcol">${bar(prog)}</td></tr>`; };
  if (!list.length) return empty('No tasks match', 'Adjust the filters or create a new task.');
  const cols = (canBulk ? 1 : 0) + 8 + (o.project ? 1 : 0);
  return `${sel2.size ? bulkBar(sel2.size) : ''}<section class="card"><div class="tbl-wrap"><table class="tbl tasks"><thead><tr>${canBulk ? '<th class="chk-c"><input type="checkbox" data-change="selAll" aria-label="Select all"></th>' : ''}<th>ID</th><th>Task</th>${o.project ? '<th>Project</th>' : ''}<th>Assignee</th><th>Status</th><th>Priority</th><th>Due</th><th class="r">Logged / est.</th><th>Progress</th></tr></thead><tbody>${groups.map(([g, ts]) => `${g ? `<tr class="grp"><td colspan="${cols}">${esc(g)} <em>${ts.length}</em></td></tr>` : ''}${ts.map(row).join('')}`).join('')}</tbody></table></div></section>`;
}
function bulkBar(n) {
  return `<div class="bulk"><b>${n} selected</b>${sel('bst', [['', 'Set status…'], ...DB.workflow.statuses.map(s => [s.id, s.name])], '', 'data-change="bulk" data-op="status"')}${sel('bas', [['', 'Assign to…'], ...userOpts()], '', 'data-change="bulk" data-op="assignee"')}${sel('bpr', [['', 'Set priority…'], ...PRIORITIES.map(p => [p.id, p.name])], '', 'data-change="bulk" data-op="priority"')}<input type="date" class="inp" id="bdue" data-change="bulk" data-op="due" aria-label="Set due date">${btn('Cancel selected', 'bulkCancel', { cls: 'ghost sm' })}${btn('Clear', 'bulkClear', { cls: 'ghost sm' })}</div>`;
}
ACT.selTask = el => { S.sel = S.sel || []; if (el.checked) S.sel.push(el.dataset.id); else S.sel = S.sel.filter(i => i !== el.dataset.id); render(); };
ACT.selAll = el => { const ids = $$('.tasks tbody tr[data-id]').map(r => r.dataset.id); S.sel = el.checked ? ids : []; render(); };
ACT.bulkClear = () => { S.sel = []; render(); };
ACT.bulk = el => {
  if (!el.value) return; const op = el.dataset.op; let n = 0, skipped = [];
  (S.sel || []).forEach(id => {
    const t = T(id); if (!t) return;
    if (op === 'status') { const r = moveTask(id, el.value, {}); if (r.ok) n++; else skipped.push(t.key); }
    else if (!can('tasks.edit', t.projectId)) skipped.push(t.key);
    else { if (op === 'assignee') { t.assignee = el.value; notify(el.value, `${t.key} assigned to you`, 'tasks'); } if (op === 'priority') { t.priority = el.value; runRules('priority_changed', t, { n: 0 }); } if (op === 'due') t.due = el.value; audit('bulk', 'task', t.key, '', `${op}=${el.value}`); n++; }
  });
  S.sel = []; commit(); toast(`${n} updated${skipped.length ? `, ${skipped.length} skipped (${skipped.slice(0, 3).join(', ')}): workflow or permission rules` : ''}.`, skipped.length ? 'warn' : 'good');
};
ACT.bulkCancel = () => { let n = 0; (S.sel || []).forEach(id => { if (moveTask(id, 'cancelled', {}).ok) n++; }); S.sel = []; commit(); toast(`${n} cancelled.`); };

document.addEventListener('click', e => { if (e.target.closest('[data-stop]')) e.stopPropagation(); }, true);

VIEWS['my-tasks'] = () => {
  const mine = visibleTasks().filter(t => t.assignee === S.uid || t.reviewer === S.uid || t.collab.includes(S.uid));
  const list = filterTasks(mine, 'mt');
  const over = mine.filter(t => isOpen(t) && t.due && t.due < TODAY).length;
  return `${pageHead('My tasks', `${mine.filter(isOpen).length} open · ${over} overdue`, can('tasks.create') ? btn('New task', 'newTask', { cls: 'primary', icon: 'plus' }) : '')}${taskFilters('mt', { projects: true })}${taskTable(list, { ns: 'mt', project: true })}`;
};
VIEWS.tasks = () => `${pageHead('All tasks', 'Every task you can access across projects.', can('tasks.create') ? btn('New task', 'newTask', { cls: 'primary', icon: 'plus' }) : '')}${taskFilters('tk', { projects: true })}${taskTable(filterTasks(visibleTasks(), 'tk'), { ns: 'tk', project: true })}`;
function tabTasks(p) {
  const list = filterTasks(projTasks(p.id), 'pt');
  return `${sectionHead('Tasks', can('tasks.create', p.id) ? btn('New task', 'newTask', { cls: 'primary sm', icon: 'plus', data: { pid: p.id } }) : '')}
  ${can('tasks.create', p.id) ? `<form class="qa" data-qa="${p.id}">${ico('plus', 16)}<input class="inp" id="qa_${p.id}" placeholder="Quick add: type a task title and press Enter" autocomplete="off"></form>` : ''}${taskFilters('pt')}${taskTable(list, { ns: 'pt' })}`;
}
document.addEventListener('submit', e => {
  const pid = e.target.dataset && e.target.dataset.qa; if (!pid) return; e.preventDefault();
  const inp = $('input', e.target), title = inp.value.trim(); if (!title) return;
  const t = newTaskRecord({ projectId: pid, title, assignee: can('tasks.assign', pid) ? null : S.uid, status: 'todo' });
  audit('create', 'task', t.key, '', title); logActivity(pid, `created ${t.key} ${title}`); commit(); toast(`${t.key} created.`, 'good'); setTimeout(() => { const i = document.getElementById('qa_' + pid); i && i.focus(); }, 20);
});

/* ---------- Create / edit task ---------- */
ACT.newTask = el => {
  const pid0 = (el && el.dataset && el.dataset.pid) || (parseRoute().pid) || S.f.lastProj;
  const projs = visibleProjects(false).filter(p => can('tasks.create', p.id)); if (!projs.length) return toast('You cannot create tasks in any project.', 'bad');
  const pid = projs.some(p => p.id === pid0) ? pid0 : projs[0].id;
  openForm({
    title: 'New task', wide: true, submit: 'Create task', fields: [
      { k: 'projectId', label: 'Project', type: 'select', opts: projectOpts(projs), v: pid, req: true }, { k: 'type', label: 'Type', type: 'select', opts: TASK_TYPES.map(x => [x, x[0].toUpperCase() + x.slice(1)]) },
      { k: 'title', label: 'Title', req: true, span: 2 }, { k: 'desc', label: 'Description', type: 'textarea', span: 2 },
      { k: 'assignee', label: 'Assignee', type: 'select', opts: userOpts(null, 'Unassigned'), v: can('tasks.assign', pid) ? '' : S.uid }, { k: 'priority', label: 'Priority', type: 'select', opts: PRIORITIES.map(p => [p.id, p.name]), v: 'medium' },
      { k: 'start', label: 'Start date', type: 'date', v: TODAY }, { k: 'due', label: 'Due date', type: 'date', v: addD(TODAY, 7) }, { k: 'est', label: 'Estimate (hours)', type: 'number', min: 0, step: .5, v: 8 }, { k: 'points', label: 'Story points', type: 'number', min: 0, v: 0 },
      { k: 'parent', label: 'Parent task (optional key)', ph: 'e.g. ATL-8', hint: 'Creates this as a subtask.' }, { k: 'tags', label: 'Tags (comma separated)' },
    ],
    onSubmit: v => {
      if (!can('tasks.create', v.projectId)) return 'You cannot create tasks in that project.';
      if (v.due && v.start && v.due < v.start) return 'Due date cannot be before the start date.';
      let parent = null; if (v.parent) { parent = DB.tasks.find(t => t.key.toLowerCase() === v.parent.toLowerCase() && t.projectId === v.projectId); if (!parent) return `No task ${v.parent} in that project.`; }
      if (v.assignee && !projectMembers(v.projectId).some(u => u.id === v.assignee)) return 'Assignee must be a member of the project. Add them to the team first.';
      const t = newTaskRecord({ projectId: v.projectId, type: v.type, title: v.title, desc: v.desc, assignee: v.assignee || null, priority: v.priority, start: v.start || null, due: v.due || null, est: v.est || 0, remaining: v.est || 0, points: v.points || 0, parentId: parent ? parent.id : null, tags: v.tags ? v.tags.split(',').map(s => s.trim()).filter(Boolean) : [] });
      S.f.lastProj = v.projectId; audit('create', 'task', t.key, '', t.title); logActivity(t.projectId, `created ${t.key} ${t.title}`); if (t.assignee) notify(t.assignee, `${t.key} was assigned to you by ${uname(S.uid)}`, 'tasks');
      commit(); toast(`${t.key} created.`, 'good'); openTask(t.id);
    },
  });
};
ACT.newTime = () => timeForm({});

/* ---------- Board ---------- */
function attemptMove(id, to) {
  const t = T(id), chk = transitionCheck(t, to);
  if (chk.ok) {
    const col = ST(to), n = DB.tasks.filter(x => x.projectId === t.projectId && x.status === to).length;
    moveTask(id, to); commit(); toast(`${t.key} → ${col.name}`, 'good'); if (col.wip && n + 1 > col.wip) toast(`${col.name} is over its WIP limit (${n + 1}/${col.wip}).`, 'warn'); return;
  }
  if (chk.needReason) return openForm({ title: `Reopen ${t.key}`, sub: 'Policy requires a reason to reopen completed work.', fields: [{ k: 'reason', label: 'Reason', type: 'textarea', req: true }], submit: 'Reopen', onSubmit: v => { const r = moveTask(id, to, { reason: v.reason }); commit(); toast(r.ok ? `${t.key} reopened.` : r.msg, r.ok ? 'good' : 'bad'); } });
  if (chk.needOverride) {
    if (!chk.canOverride) return toast(`${chk.msg} A project manager or lead must override.`, 'bad');
    return openForm({ title: `Complete ${t.key} with override?`, sub: chk.msg, danger: true, submit: 'Override and complete', fields: [{ k: 'reason', label: 'Override reason (recorded in the audit log)', type: 'textarea', req: true }], onSubmit: v => { const r = moveTask(id, to, { override: true, reason: v.reason }); commit(); toast(r.ok ? `${t.key} completed (override recorded).` : r.msg, r.ok ? 'warn' : 'bad'); } });
  }
  toast(chk.msg, 'bad');
}
ACT.moveTask = el => attemptMove(el.dataset.id, el.dataset.to);
ACT.statusSel = el => attemptMove(el.dataset.id, el.value);
document.addEventListener('dragstart', e => { const c = e.target.closest && e.target.closest('[data-drag]'); if (!c) return; S.drag = c.dataset.drag; e.dataTransfer.setData('text/plain', S.drag); e.dataTransfer.effectAllowed = 'move'; c.classList.add('dragging'); });
document.addEventListener('dragend', e => { const c = e.target.closest && e.target.closest('[data-drag]'); if (c) c.classList.remove('dragging'); $$('.col-drop').forEach(x => x.classList.remove('col-drop')); });
document.addEventListener('dragover', e => { const c = e.target.closest && e.target.closest('[data-drop]'); if (!c) return; e.preventDefault(); c.classList.add('col-drop'); });
document.addEventListener('dragleave', e => { const c = e.target.closest && e.target.closest('[data-drop]'); if (c && !c.contains(e.relatedTarget)) c.classList.remove('col-drop'); });
document.addEventListener('drop', e => { const c = e.target.closest && e.target.closest('[data-drop]'); if (!c) return; e.preventDefault(); c.classList.remove('col-drop'); const id = S.drag || e.dataTransfer.getData('text/plain'); S.drag = null; const t = T(id); if (!t || t.status === c.dataset.drop) return; attemptMove(id, c.dataset.drop); });

function pickProject(key, filterFn = () => true, withAll = false) {
  const list = visibleProjects(false).filter(p => can('internal.view', p.id) && filterFn(p));
  let cur = fv(key, withAll ? 'all' : (S.pid && list.some(p => p.id === S.pid) ? S.pid : (list[0] || {}).id));
  if (cur !== 'all' && !list.some(p => p.id === cur)) cur = (list[0] || {}).id;
  return { list, cur, html: sel(key, [...(withAll ? [['all', 'All projects']] : []), ...list.map(p => [p.id, `${p.code} · ${p.name}`])], cur, `data-change="f" data-k="${key}" aria-label="Project"`) };
}
function cardHTML(t) {
  const kids = children(t), blocked = t.deps.some(d => { const q = T(d.id); return q && isOpen(q); }), ck = t.checklist.length ? `${t.checklist.filter(c => c.done).length}/${t.checklist.length}` : '';
  const late = isOpen(t) && t.due && t.due < TODAY;
  return `<article class="kcard" draggable="${canEditTask(t)}" data-drag="${t.id}" data-act="openTask" data-id="${t.id}" style="--pc:${PR(t.priority).color}"><div class="kc-top"><span class="mono k">${esc(t.key)}</span>${t.type !== 'task' ? `<span class="tp ${t.type}">${t.type}</span>` : ''}${blocked ? `<span class="kc-b" title="Has unresolved predecessors">${ico('lock', 12)}</span>` : ''}</div><h5>${esc(t.title)}</h5><div class="kc-f">${t.assignee ? avatar(t.assignee, 22) : '<span class="av ghost" style="--s:22px"></span>'}${late ? `<span class="due late">${fmtD(t.due)}</span>` : t.due ? `<span class="due">${fmtD(t.due)}</span>` : ''}${t.points ? `<span class="pts">${t.points}</span>` : ''}${ck ? `<span class="kc-i">${ico('checksq', 12)}${ck}</span>` : ''}${kids.length ? `<span class="kc-i">${ico('layers', 12)}${kids.length}</span>` : ''}</div></article>`;
}
function boardView(pid) {
  const p = P(pid); const cols = DB.workflow.statuses.filter(s => fv('showc') === '1' || s.id !== 'cancelled');
  let ts = projTasks(pid).filter(t => t.type !== 'epic'); const as = fv('bas', 'all'); if (as !== 'all') ts = ts.filter(t => as === 'me' ? t.assignee === S.uid : t.assignee === as);
  const sp = DB.sprints.find(s => s.projectId === pid && s.status === 'active'); if (sp && fv('bsp', 'all') === 'sprint') ts = ts.filter(t => t.sprintId === sp.id);
  const lane = fv('blane', 'none'), people = uniq(ts.map(t => t.assignee || ''));
  const colHTML = (list) => cols.map(c => { const items = list.filter(t => t.status === c.id), over = c.wip && items.length > c.wip; return `<div class="kcol ${over ? 'over' : ''}" data-drop="${c.id}"><header><i style="background:${c.color}"></i><b>${esc(c.name)}</b><em>${items.length}${c.wip ? ` / ${c.wip}` : ''}</em>${over ? '<span class="wip">WIP limit exceeded</span>' : ''}</header><div class="kbody">${items.sort((a, b) => PR(a.priority).rank - PR(b.priority).rank).map(cardHTML).join('')}</div></div>`; }).join('');
  return `<div class="toolbar">${sel('bas', [['all', 'Everyone'], ['me', 'Only me'], ...uniq(projTasks(pid).map(t => t.assignee).filter(Boolean)).map(u => [u, uname(u)])], as, 'data-change="f" data-k="bas" aria-label="Assignee"')}${sp ? sel('bsp', [['all', 'All work'], ['sprint', `Active sprint: ${sp.name}`]], fv('bsp', 'all'), 'data-change="f" data-k="bsp" aria-label="Scope"') : ''}${sel('blane', [['none', 'No swimlanes'], ['assignee', 'Swimlanes by person']], lane, 'data-change="f" data-k="blane" aria-label="Swimlanes"')}<label class="chk"><input type="checkbox" data-change="f" data-k="showc" ${fv('showc') === '1' ? 'checked' : ''}><span>Show cancelled</span></label><span class="grow"></span><span class="muted-s">Drag cards between columns. Transitions follow the workflow rules.</span></div>
  <div class="board" data-keepscroll="board-${pid}">${lane === 'assignee' ? `<div class="lanes">${people.map(u => `<section class="lane"><h4>${u ? avatar(u, 22) + ' ' + esc(uname(u)) : 'Unassigned'}<em>${ts.filter(t => (t.assignee || '') === u).length}</em></h4><div class="kcols">${colHTML(ts.filter(t => (t.assignee || '') === u))}</div></section>`).join('')}</div>` : `<div class="kcols">${colHTML(ts)}</div>`}</div>`;
}
VIEWS.board = () => { const pp = pickProject('bproj'); if (!pp.cur) return pageHead('Board') + empty('No projects'); S.pid = pp.cur; return `${pageHead('Board', P(pp.cur).name, pp.html)}${boardView(pp.cur)}`; };

/* ---------- Sprints ---------- */
function sprintsView(pid) {
  const p = P(pid), sps = DB.sprints.filter(s => s.projectId === pid), active = sps.find(s => s.status === 'active'), edit = can('tasks.edit', pid);
  const backlog = projTasks(pid).filter(t => !t.sprintId && isOpen(t) && t.type !== 'epic').sort((a, b) => (a.order - b.order) || PR(a.priority).rank - PR(b.priority).rank);
  const vel = velocity(pid), avgV = vel.filter(v => v.status === 'completed').length ? sum(vel.filter(v => v.status === 'completed').map(v => v.done)) / vel.filter(v => v.status === 'completed').length : 0;
  let activeHTML = empty('No active sprint', 'Start a planned sprint to begin tracking burndown.');
  if (active) {
    const bd = burndown(active), ts = sprintTasks(active.id), done = ts.filter(t => t.status === 'done');
    const tdx = diffD(TODAY, active.start), labels = bd.days.map(d => fmtD(d.d));
    const doneV = sum(done.map(t => t.points)), tot = sum(ts.map(t => t.points)), hrs = sum(ts.map(t => t.remaining));
    activeHTML = `<div class="sp-head"><div><h3>${esc(active.name)} <span class="pill good">Active</span></h3><p>${esc(active.goal)}</p><small>${fmtD(active.start)} – ${fmtD(active.end)} · day ${clamp(tdx + 1, 1, bd.days.length)} of ${bd.days.length}</small></div><div class="sp-k"><div><b>${doneV}/${tot}</b><small>points done</small></div><div><b>${Math.round(hrs)}h</b><small>remaining</small></div><div><b>${ts.filter(t => t.status === 'blocked').length}</b><small>blocked</small></div></div></div>
    <div class="cols c2"><div>${lineChart({ series: [{ name: 'Ideal', color: 'var(--ink-3)', dash: true, pts: bd.days.map(d => d.ideal) }, { name: 'Remaining', color: 'var(--accent)', pts: bd.days.map(d => d.actual) }], labels, today: tdx, unit: bd.unit })}<p class="cap"><i class="lg" style="background:var(--accent)"></i>Remaining ${bd.unit} <i class="lg dash"></i>Ideal · vermilion line is today</p></div>
    <div><div class="mini-b">${DB.workflow.statuses.filter(s => !['cancelled', 'backlog'].includes(s.id)).map(s => { const items = ts.filter(t => t.status === s.id); return `<div class="mb-c"><b>${esc(s.name)} <em>${items.length}</em></b>${items.slice(0, 6).map(t => `<button class="mb-t" data-act="openTask" data-id="${t.id}"><span class="mono">${esc(t.key)}</span>${esc(t.title)}${t.points ? `<i>${t.points}</i>` : ''}</button>`).join('')}</div>`; }).join('')}</div></div></div>
    ${edit ? `<div class="pad">${btn('Complete sprint', 'completeSprint', { cls: 'primary', data: { id: active.id } })}</div>` : ''}`;
  }
  return `<div class="cols c32"><div class="stack"><section class="card pad">${activeHTML}</section>
  <section class="card"><div class="card-h"><h3>Product backlog</h3><span class="muted-s">${backlog.length} items · ${sum(backlog.map(t => t.points))} points · drag priority with the arrows</span></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th></th><th>ID</th><th>Item</th><th>Type</th><th>Priority</th><th class="r">Pts</th><th>Sprint</th></tr></thead><tbody>${backlog.map((t, i) => `<tr><td class="r nowrap">${edit ? `<button class="icon-btn xs" data-act="reorder" data-id="${t.id}" data-d="-1" ${i === 0 ? 'disabled' : ''} aria-label="Move up">▲</button><button class="icon-btn xs" data-act="reorder" data-id="${t.id}" data-d="1" ${i === backlog.length - 1 ? 'disabled' : ''} aria-label="Move down">▼</button>` : ''}</td><td class="mono k">${esc(t.key)}</td><td><a data-act="openTask" data-id="${t.id}" href="#"><b>${esc(t.title)}</b></a></td><td><span class="tp ${t.type}">${t.type}</span></td><td>${prioTag(t.priority)}</td><td class="r mono">${t.points || '—'}</td><td>${edit ? sel('bsp' + t.id, [['', 'Backlog'], ...sps.filter(s => s.status !== 'completed').map(s => [s.id, s.name])], '', `data-change="toSprint" data-id="${t.id}"`) : ''}</td></tr>`).join('') || `<tr><td colspan="7">${empty('Backlog is empty')}</td></tr>`}</tbody></table></div></section></div>
  <div class="stack"><section class="card"><div class="card-h"><h3>Velocity</h3><span class="muted-s">avg ${num(avgV)} pts</span></div>${vel.length ? barsV(vel.map(v => ({ label: v.name.replace('Sprint ', 'S'), a: v.done, b: v.committed, color: v.status === 'active' ? 'var(--accent)' : 'var(--good)' })), 130) : empty('No sprints yet')}<p class="cap">Solid = completed points, pale = committed. Unfinished work is counted as not delivered.</p></section>
  <section class="card"><div class="card-h"><h3>Sprints</h3>${edit ? btn('New sprint', 'newSprint', { cls: 'ghost sm', icon: 'plus', data: { id: pid } }) : ''}</div><div class="list">${sps.map(s => { const ts = sprintTasks(s.id), cap = sum(ts.map(t => t.est)); return `<div class="sp-r"><div><b>${esc(s.name)}</b><small>${fmtD(s.start)} – ${fmtD(s.end)} · ${ts.length} items · ${Math.round(cap)}h of ${s.capacity}h capacity</small></div><span class="pill ${s.status === 'active' ? 'good' : s.status === 'planned' ? '' : 'muted'}">${s.status}</span>${edit && s.status === 'planned' ? btn('Start', 'startSprint', { cls: 'ghost sm', data: { id: s.id } }) : ''}</div>`; }).join('') || '<div class="menu-e">No sprints.</div>'}</div></section>
  <section class="card"><div class="card-h"><h3>Retrospective</h3>${can('comment', pid) ? btn('Add', 'addRetro', { cls: 'ghost sm', icon: 'plus', data: { id: pid } }) : ''}</div><div class="lessons">${DB.retros.filter(r => r.projectId === pid && r.kind === 'retro').map(r => `<div class="ls"><span class="pill ${r.cat === 'well' ? 'good' : r.cat === 'improve' ? 'warn' : ''}">${r.cat === 'well' ? 'Went well' : r.cat === 'improve' ? 'Did not go well' : 'Action'}</span><p>${esc(r.text)}</p><small>${esc(uname(r.by))}${r.owner ? ' · owner ' + esc(uname(r.owner)) : ''}${r.due ? ' · due ' + fmtD(r.due) : ''}</small></div>`).join('') || '<div class="menu-e">No retrospective notes yet.</div>'}</div></section></div></div>`;
}
VIEWS.sprints = () => { const pp = pickProject('sproj', p => p.type !== 'waterfall' || DB.sprints.some(s => s.projectId === p.id)); if (!pp.cur) return pageHead('Sprints') + empty('No agile projects'); S.pid = pp.cur; return `${pageHead('Sprints & backlog', P(pp.cur).name, pp.html)}${sprintsView(pp.cur)}`; };
ACT.toSprint = el => { const t = T(el.dataset.id); t.sprintId = el.value || null; if (el.value) { const s = DB.sprints.find(x => x.id === el.value); t.start = t.start || s.start; t.due = s.end; } audit('sprint', 'task', t.key, '', el.value); commit(); toast(`${t.key} moved.`); };
ACT.reorder = el => { const t = T(el.dataset.id), list = projTasks(t.projectId).filter(x => !x.sprintId && isOpen(x) && x.type !== 'epic').sort((a, b) => a.order - b.order), i = list.findIndex(x => x.id === t.id), j = i + +el.dataset.d; if (j < 0 || j >= list.length) return; [list[i].order, list[j].order] = [list[j].order, list[i].order]; if (list[i].order === list[j].order) list[j].order++; commit(); };
ACT.newSprint = el => { const pid = el.dataset.id, last = DB.sprints.filter(s => s.projectId === pid).sort((a, b) => b.end.localeCompare(a.end))[0]; const st = last ? addD(last.end, 1) : TODAY; openForm({ title: 'Plan a sprint', fields: [{ k: 'name', label: 'Name', v: `Sprint ${DB.sprints.filter(s => s.projectId === pid).length + 1}`, req: true }, { k: 'goal', label: 'Sprint goal', type: 'textarea', req: true }, { k: 'start', label: 'Start', type: 'date', v: st }, { k: 'end', label: 'End', type: 'date', v: addD(st, 13) }, { k: 'capacity', label: 'Team capacity (hours)', type: 'number', v: 120, min: 0 }], onSubmit: v => { if (v.end <= v.start) return 'End must be after start.'; DB.sprints.push({ id: uid('sp'), projectId: pid, name: v.name, goal: v.goal, start: v.start, end: v.end, status: 'planned', capacity: v.capacity || 0 }); audit('create', 'sprint', v.name, '', v.goal); commit(); toast('Sprint planned.', 'good'); } }); };
ACT.startSprint = el => { const s = DB.sprints.find(x => x.id === el.dataset.id); if (DB.sprints.some(x => x.projectId === s.projectId && x.status === 'active')) return toast('Complete the active sprint before starting another.', 'warn'); s.status = 'active'; audit('start', 'sprint', s.name, 'planned', 'active'); logActivity(s.projectId, `started ${s.name}`); commit(); toast(`${s.name} started.`, 'good'); };
ACT.completeSprint = el => {
  const s = DB.sprints.find(x => x.id === el.dataset.id), open = sprintTasks(s.id).filter(isOpen), next = DB.sprints.filter(x => x.projectId === s.projectId && x.status === 'planned').sort((a, b) => a.start.localeCompare(b.start))[0];
  openForm({ title: `Complete ${s.name}`, sub: `${open.length} unfinished item${open.length === 1 ? '' : 's'} will not count toward velocity.`, submit: 'Complete sprint', fields: [{ k: 'to', label: 'Move unfinished items to', type: 'select', opts: [['', 'Product backlog'], ...(next ? [[next.id, next.name]] : [])], v: next ? next.id : '' }], onSubmit: v => { open.forEach(t => { t.sprintId = v.to || null; }); s.status = 'completed'; audit('complete', 'sprint', s.name, 'active', 'completed', `${open.length} carried over`); logActivity(s.projectId, `completed ${s.name}`); commit(); toast(`${s.name} completed.`, 'good'); } });
};
ACT.addRetro = el => openForm({ title: 'Retrospective note', fields: [{ k: 'cat', label: 'Type', type: 'select', opts: [['well', 'What went well'], ['improve', 'What did not'], ['action', 'Improvement action']] }, { k: 'text', label: 'Note', type: 'textarea', req: true }, { k: 'owner', label: 'Owner', type: 'select', opts: userOpts(projectMembers(el.dataset.id).map(u => u.id), 'None') }, { k: 'due', label: 'Due (actions)', type: 'date' }], onSubmit: v => { DB.retros.push({ id: uid('rt'), projectId: el.dataset.id, kind: 'retro', cat: v.cat, text: v.text, by: S.uid, date: TODAY, owner: v.owner || null, due: v.due || null }); commit(); toast('Saved.', 'good'); } });

/* ---------- Calendar ---------- */
VIEWS.calendar = () => {
  const m0 = fv('calM', TODAY.slice(0, 8) + '01'), first = parseD(m0), pj = fv('calP', 'all');
  const gridStart = weekStart(m0), days = []; for (let i = 0; i < 42; i++) days.push(addD(gridStart, i));
  const ts = visibleTasks().filter(t => t.due && t.type !== 'epic' && (pj === 'all' || t.projectId === pj) && (fv('calMine') !== '1' || t.assignee === S.uid));
  const ms = DB.milestones.filter(m => canSeeProject(m.projectId) && (pj === 'all' || m.projectId === pj));
  const sp = DB.sprints.filter(s => canSeeProject(s.projectId) && (pj === 'all' || s.projectId === pj));
  const nav = d => iso(new Date(first.getFullYear(), first.getMonth() + d, 1));
  return `${pageHead('Calendar', first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }), `<div class="seg nav"><button data-act="setf" data-k="calM" data-v="${nav(-1)}" aria-label="Previous month">‹</button><button data-act="setf" data-k="calM" data-v="${TODAY.slice(0, 8)}01">Today</button><button data-act="setf" data-k="calM" data-v="${nav(1)}" aria-label="Next month">›</button></div>`)}
  <div class="toolbar">${sel('calP', [['all', 'All projects'], ...projectOpts(visibleProjects(false).filter(p => can('internal.view', p.id)))], pj, 'data-change="f" data-k="calP" aria-label="Project"')}<label class="chk"><input type="checkbox" data-change="f" data-k="calMine" ${fv('calMine') === '1' ? 'checked' : ''}><span>Only my tasks</span></label><div class="legend"><span><i class="lg" style="background:var(--accent)"></i>Task due</span><span><i class="lg ms"></i>Milestone</span><span><i class="lg" style="background:var(--good)"></i>Sprint end</span></div></div>
  <section class="card cal"><div class="cal-h">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<span>${d}</span>`).join('')}</div><div class="cal-g">${days.map(d => {
    const items = [...ms.filter(m => m.date === d).map(m => ({ k: 'ms', l: m.name, a: `data-act="goProject" data-id="${m.projectId}"` })), ...sp.filter(s => s.end === d).map(s => ({ k: 'sp', l: `${s.name} ends`, a: `data-act="goProject" data-id="${s.projectId}"` })), ...ts.filter(t => t.due === d).map(t => ({ k: 'tk', l: `${t.key} ${t.title}`, late: isOpen(t) && d < TODAY, done: t.status === 'done', a: `data-act="openTask" data-id="${t.id}"` }))];
    const hol = DB.holidays.find(h => h.date === d), out = parseD(d).getMonth() !== first.getMonth();
    return `<div class="cal-c ${out ? 'out' : ''} ${d === TODAY ? 'today' : ''} ${isWeekend(d) ? 'wknd' : ''}"><b>${parseD(d).getDate()}</b>${hol ? `<em class="hol">${esc(hol.name)}</em>` : ''}${items.slice(0, 3).map(i => `<button class="cal-i ${i.k} ${i.late ? 'late' : ''} ${i.done ? 'done' : ''}" ${i.a} title="${esc(i.l)}">${esc(i.l)}</button>`).join('')}${items.length > 3 ? `<small>+${items.length - 3} more</small>` : ''}</div>`;
  }).join('')}</div></section>`;
};

/* ---------- Timesheets ---------- */
function timeForm(o) {
  const myProjects = visibleProjects(false).filter(p => can('time.log', p.id)); if (!myProjects.length) return toast('You cannot log time on any project.', 'bad');
  const pid = o.projectId || (o.taskId && T(o.taskId).projectId) || myProjects[0].id;
  const tasks = projTasks(pid).filter(t => t.type !== 'epic' && isOpen(t));
  openForm({
    title: 'Log time', sub: 'Entries on submitted or approved weeks are locked.', submit: 'Log time', fields: [
      { k: 'projectId', label: 'Project', type: 'select', opts: projectOpts(myProjects), v: pid }, { k: 'taskId', label: 'Task', type: 'select', opts: [['', 'No specific task'], ...DB.tasks.filter(t => myProjects.some(p => p.id === t.projectId) && t.type !== 'epic' && isOpen(t)).map(t => [t.id, `${t.key} ${t.title}`])], v: o.taskId || '', hint: 'Choose the task; its project is used.' },
      { k: 'date', label: 'Date', type: 'date', v: o.date || TODAY, max: TODAY }, { k: 'hours', label: 'Hours', type: 'number', step: .25, min: .25, max: 24, v: o.hours || 1, req: true }, { k: 'desc', label: 'Work description', type: 'textarea', span: 2, v: o.desc || '' }, { k: 'billable', label: '', type: 'check', text: 'Billable', v: true }],
    onSubmit: v => {
      if (v.date > TODAY) return 'You cannot log time in the future.';
      const t = v.taskId ? T(v.taskId) : null; const projectId = t ? t.projectId : v.projectId;
      const r = logTime({ u: S.uid, projectId, taskId: v.taskId || null, date: v.date, hours: v.hours, desc: v.desc, billable: v.billable });
      if (!r.ok) return r.msg; commit(); toast(r.msg, 'good');
    },
  });
}
function timerChip() {
  const t = S.timer; if (!t) return '';
  return `<div class="timer"><i class="rec"></i><b>${esc(t.key || 'Timer')}</b><span id="timerTxt" class="mono">${fmtTimer()}</span>${btn('', 'timerStop', { cls: 'icon-btn xs', icon: 'pause', title: 'Stop and log' })}</div>`;
}
const timerMs = () => (S.timer ? S.timer.acc + (S.timer.start ? Date.now() - S.timer.start : 0) : 0);
const fmtTimer = () => { const s = Math.floor(timerMs() / 1000); return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s % 3600 / 60))}:${pad(s % 60)}`; };
setInterval(() => { const el = $('#timerTxt'); if (el) el.textContent = fmtTimer(); }, 1000);
ACT.timerStart = el => {
  if (S.timer) return toast(`A timer is already running on ${S.timer.key}. Stop it first.`, 'warn');
  const t = el.dataset.id ? T(el.dataset.id) : null; S.timer = { taskId: t ? t.id : null, projectId: t ? t.projectId : null, key: t ? t.key : 'Timer', acc: 0, start: Date.now() }; render(); toast(`Timer started on ${S.timer.key}.`);
};
ACT.timerStop = () => { const t = S.timer; if (!t) return; const h = Math.max(.25, Math.round(timerMs() / 3600e3 * 4) / 4); S.timer = null; render(); timeForm({ taskId: t.taskId, projectId: t.projectId, hours: h, desc: '' }); };

VIEWS.timesheets = () => {
  const off = +fv('tsOff', 0), ws = addD(weekStart(TODAY), off * 7), days = [0, 1, 2, 3, 4, 5, 6].map(i => addD(ws, i));
  const ents = DB.time.filter(e => e.u === S.uid && e.date >= ws && e.date <= addD(ws, 6)), sh = sheet(S.uid, ws), locked = ['submitted', 'approved'].includes(sh.status), total = sum(ents.map(e => e.hours));
  const rows = {}; ents.forEach(e => { const k = e.projectId + '|' + (e.taskId || ''); (rows[k] ||= { projectId: e.projectId, taskId: e.taskId, cells: {} }).cells[e.date] = (rows[k].cells[e.date] || 0) + e.hours; });
  const cap = weekCapacity(me(), ws), byDay = d => sum(ents.filter(e => e.date === d).map(e => e.hours));
  const pend = DB.approvals.find(a => a.type === 'timesheet' && a.refId === sheetKey(S.uid, ws) && a.status === 'pending');
  const mineTasks = uniq(DB.time.filter(e => e.u === S.uid && e.taskId).map(e => e.taskId)).map(T).filter(Boolean).filter(t => t.est).slice(0, 10);
  return `${pageHead('Timesheets', `Week of ${fmtDY(ws)}`, `${S.timer ? '' : btn('Start timer', 'timerStart', { cls: 'ghost', icon: 'play' })}${btn('Log time', 'newTime', { cls: 'primary', icon: 'plus' })}`)}
  <div class="toolbar"><div class="seg nav"><button data-act="tsWeek" data-d="-1" aria-label="Previous week">‹</button><button data-act="tsWeek" data-d="0">This week</button><button data-act="tsWeek" data-d="1" aria-label="Next week">›</button></div><span class="pill ${sh.status === 'approved' ? 'good' : sh.status === 'submitted' ? 'warn' : sh.status === 'rejected' ? 'bad' : ''}">${sh.status}</span><span class="grow"></span>${!locked && total > 0 ? btn('Submit for approval', 'submitSheet', { cls: 'primary', data: { ws } }) : ''}${sh.status === 'approved' ? btn('Request correction', 'sheetCorrect', { cls: 'ghost', data: { ws } }) : ''}</div>
  ${sh.status === 'rejected' ? `<div class="banner bad">This timesheet was returned: ${esc((sh.log[sh.log.length - 1] || {}).note || 'see approver comments')}. Fix the entries and resubmit.</div>` : ''}${locked ? `<div class="banner">${sh.status === 'submitted' ? `Submitted${pend ? ' and waiting on ' + esc(uname(currentStep(pend).approver)) : ''}. Entries are locked.` : 'Approved and locked. Use “Request correction” for controlled changes.'}</div>` : ''}
  <section class="tiles">${tile('Hours this week', num(total), `of ${num(cap)}h capacity`, total > cap * 1.15 ? 'warn' : '', bar(total / (cap || 1) * 100))}${tile('Billable', num(sum(ents.filter(e => e.billable).map(e => e.hours))) + 'h', `${pct(sum(ents.filter(e => e.billable).map(e => e.hours)), total)}% of logged`)}${tile('Entries', ents.length, 'this week')}${S.timer ? tile('Timer running', `<span id="timerTxt" class="mono">${fmtTimer()}</span>`, S.timer.key, 'warn', btn('Stop & log', 'timerStop', { cls: 'primary sm' })) : ''}</section>
  <section class="card"><div class="tbl-wrap"><table class="tbl ts"><thead><tr><th>Project / task</th>${days.map(d => `<th class="r ${d === TODAY ? 'tdy' : ''} ${isWeekend(d) ? 'wk' : ''}">${fmtDow(d)}<small>${parseD(d).getDate()}</small></th>`).join('')}<th class="r">Total</th></tr></thead><tbody>${Object.values(rows).map(r => `<tr><td><b>${esc(P(r.projectId).code)}</b> ${r.taskId ? esc(T(r.taskId).key + ' ' + T(r.taskId).title) : '<span class="muted">General</span>'}</td>${days.map(d => `<td class="r mono ${r.cells[d] ? 'has' : ''}">${r.cells[d] ? num(r.cells[d]) : ''}</td>`).join('')}<td class="r mono"><b>${num(sum(Object.values(r.cells)))}</b></td></tr>`).join('') || `<tr><td colspan="9">${empty('No time logged this week', 'Log time or start a timer from a task.')}</td></tr>`}</tbody><tfoot><tr><td>Daily total</td>${days.map(d => `<td class="r mono ${byDay(d) > 10 ? 'bad-t' : ''}">${byDay(d) ? num(byDay(d)) : ''}</td>`).join('')}<td class="r mono"><b>${num(total)}</b></td></tr></tfoot></table></div></section>
  <section class="card"><div class="card-h"><h3>Entries</h3></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Date</th><th>Project / task</th><th>Description</th><th class="r">Hours</th><th></th></tr></thead><tbody>${[...ents].sort((a, b) => b.date.localeCompare(a.date)).map(e => `<tr><td class="mono">${fmtD(e.date)}</td><td><b>${esc(P(e.projectId).code)}</b> ${e.taskId ? esc(T(e.taskId).key) : ''}</td><td class="wrap">${esc(e.desc)} ${e.billable ? '' : '<span class="pill">non-billable</span>'}</td><td class="r mono">${num(e.hours)}</td><td class="r">${!locked ? btn('', 'delTime', { cls: 'icon-btn xs', icon: 'trash', title: 'Delete entry', data: { id: e.id } }) : ico('lock', 14)}</td></tr>`).join('') || '<tr><td colspan="5"><div class="menu-e">No entries.</div></td></tr>'}</tbody></table></div></section>
  <section class="card"><div class="card-h"><h3>Estimates versus actuals</h3><span class="muted-s">Tasks you have worked on</span></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Task</th><th class="r">Original estimate</th><th class="r">Logged</th><th class="r">Remaining</th><th class="r">Forecast</th><th>Variance</th></tr></thead><tbody>${mineTasks.map(t => { const l = logged(t.id), fc = l + t.remaining, v = fc - t.est; return `<tr class="click" data-act="openTask" data-id="${t.id}"><td><b class="mono">${esc(t.key)}</b> ${esc(t.title)}</td><td class="r mono">${t.est}h</td><td class="r mono">${num(l)}h</td><td class="r mono">${num(t.remaining)}h</td><td class="r mono">${num(fc)}h</td><td><span class="pill ${v > t.est * .15 ? 'bad' : v > 0 ? 'warn' : 'good'}">${v > 0 ? '+' : ''}${num(v)}h</span></td></tr>`; }).join('') || '<tr><td colspan="6"><div class="menu-e">Log time against tasks to compare with estimates.</div></td></tr>'}</tbody></table></div></section>`;
};
ACT.tsWeek = el => { S.f.tsOff = el.dataset.d === '0' ? 0 : +fv('tsOff', 0) + +el.dataset.d; render(); };
ACT.delTime = el => { const e = DB.time.find(x => x.id === el.dataset.id); if (!e || e.u !== S.uid) return; if (sheetLocked(e.u, e.date)) return toast('This week is locked.', 'bad'); DB.time = DB.time.filter(x => x.id !== e.id); if (e.taskId && T(e.taskId)) T(e.taskId).remaining += e.hours; audit('delete', 'time', e.id, `${e.hours}h`, '', 'Entry removed by owner'); commit(); toast('Entry removed.'); };
ACT.submitSheet = el => {
  const ws = el.dataset.ws, ents = DB.time.filter(e => e.u === S.uid && weekStart(e.date) === ws); if (!ents.length) return;
  const top = ents.reduce((m, e) => { m[e.projectId] = (m[e.projectId] || 0) + e.hours; return m; }, {}), pid = Object.keys(top).sort((a, b) => top[b] - top[a])[0], p = P(pid);
  const lead = projectRoleUser(p, 'Team Lead'), approver = lead && lead !== S.uid ? lead : p.manager;
  const s = ensureSheet(S.uid, ws); s.status = 'submitted'; s.log.push({ at: nowISO(), by: S.uid, action: 'submitted' });
  submitApproval('timesheet', sheetKey(S.uid, ws), pid, `Timesheet: ${uname(S.uid)}, week of ${fmtD(ws)}`, S.uid, [approver], `${num(sum(ents.map(e => e.hours)))} hours`, 0);
  commit(); toast('Timesheet submitted for approval.', 'good');
};
ACT.sheetCorrect = el => openForm({ title: 'Request a timesheet correction', sub: 'The approver is notified and the sheet reopens for edits. The request is recorded in the audit trail.', fields: [{ k: 'why', label: 'Reason', type: 'textarea', req: true }], submit: 'Reopen timesheet', onSubmit: v => { const s = ensureSheet(S.uid, el.dataset.ws); s.status = 'draft'; s.log.push({ at: nowISO(), by: S.uid, action: 'correction requested', note: v.why }); audit('correction', 'timesheet', sheetKey(S.uid, el.dataset.ws), 'approved', 'draft', v.why); const a = DB.approvals.find(x => x.type === 'timesheet' && x.refId === sheetKey(S.uid, el.dataset.ws)); if (a) notify(a.steps[0].approver, `${uname(S.uid)} reopened a timesheet: ${v.why}`, 'approvals'); commit(); toast('Timesheet reopened.', 'warn'); } });
