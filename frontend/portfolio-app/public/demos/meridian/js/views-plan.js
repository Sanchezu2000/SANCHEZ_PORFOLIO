/* Meridian · Gantt, roadmap, resource planning */
const ZOOM = { day: 26, week: 13, month: 5 };
function scenarioRun(pid, fn) {
  if (!S.whatif || S.whatif.pid !== pid) return fn();
  const real = DB.tasks; DB.tasks = JSON.parse(JSON.stringify(real)); clearMemo();
  try { S.whatif.ops.forEach(o => { const t = T(o.id); if (t) { t.start = o.start; t.due = o.due; enforceSuccessors(t, new Set(), []); } }); clearMemo(); return fn(); } finally { DB.tasks = real; clearMemo(); }
}
function ganttOrder(pid) {
  const all = projTasks(pid).filter(t => t.status !== 'cancelled'), byParent = groupBy(all.filter(t => t.parentId), t => t.parentId);
  const key = t => t.start || t.due || '9999';
  const roots = all.filter(t => !t.parentId || !all.some(x => x.id === t.parentId)).sort((a, b) => key(a).localeCompare(key(b)) || a.order - b.order);
  const out = []; const walk = (t, d) => { out.push({ t, d }); (byParent[t.id] || []).sort((a, b) => key(a).localeCompare(key(b))).forEach(c => walk(c, d + 1)); };
  roots.forEach(r => walk(r, 0)); return out;
}
function ganttView(pid) {
  const p = P(pid), edit = can('tasks.edit', pid), zoom = fv('gz', 'week'), dw = ZOOM[zoom], rowH = 34, headH = 52;
  const baseSel = fv('gbl', p.baselines.length ? p.baselines[p.baselines.length - 1].id : '');
  const bl = p.baselines.find(b => b.id === baseSel), showBl = fv('gbo', '1') === '1' && bl, showCp = fv('gcp', '1') === '1', showDeps = fv('gdp', '1') === '1';
  const inScenario = S.whatif && S.whatif.pid === pid;
  const real = inScenario ? (() => { const h = health(p); return { finish: h.projFinish }; })() : null;
  return scenarioRun(pid, () => {
    const rows = ganttOrder(pid), cp = cpm(pid), ms = DB.milestones.filter(m => m.projectId === pid);
    const dated = rows.filter(r => r.t.start && r.t.due);
    const lo0 = [p.start, ...dated.map(r => r.t.start), TODAY].reduce((a, b) => (a < b ? a : b)), hi0 = [p.finish, ...dated.map(r => r.t.due), ...ms.map(m => m.date)].reduce((a, b) => (a > b ? a : b));
    const d0 = weekStart(addD(lo0, -3)), d1 = addD(hi0, 14), days = diffD(d1, d0) + 1, W = days * dw, X = d => diffD(d, d0) * dw;
    const kids = {}; rows.forEach(r => { if (r.t.parentId) (kids[r.t.parentId] ||= []).push(r.t); });
    const span = t => { const ks = kids[t.id]; if (t.start && t.due) return [t.start, t.due]; if (ks) { const s = ks.filter(k => k.start).map(k => k.start).sort(), e = ks.filter(k => k.due).map(k => k.due).sort(); if (s.length) return [s[0], e[e.length - 1]]; } return null; };
    const rowY = {}; rows.forEach((r, i) => { rowY[r.t.id] = headH + i * rowH; });
    const H = headH + (rows.length + ms.length + 1) * rowH;
    // header scale
    let head = '', mths = [];
    for (let d = d0; d <= d1; d = addD(d, 1)) { const dd = parseD(d); if (dd.getDate() === 1 || d === d0) mths.push(d); }
    mths.forEach((m, i) => { const nx = mths[i + 1] || addD(d1, 1); head += `<text x="${X(m) + 6}" y="18" class="g-m">${parseD(m).toLocaleDateString('en-US', { month: 'short', year: parseD(m).getMonth() === 0 || i === 0 ? 'numeric' : undefined })}</text><line x1="${X(m)}" x2="${X(m)}" y1="0" y2="${H}" class="g-ml"/>`; });
    for (let d = d0; d <= d1; d = addD(d, 1)) { const wk = isWeekend(d), dd = parseD(d).getDate(); if (zoom === 'day') head += `<text x="${X(d) + dw / 2}" y="42" text-anchor="middle" class="g-d">${dd}</text>`; else if (dow(d) === 1 && zoom === 'week') head += `<text x="${X(d) + 3}" y="42" class="g-d">${dd}</text>`; if (wk && zoom !== 'month') head += `<rect x="${X(d)}" y="${headH}" width="${dw}" height="${H - headH}" class="g-wk"/>`; }
    // rows
    let grid = '', bars = '', deps = '', left = '';
    rows.forEach((r, i) => {
      const t = r.t, y = rowY[t.id], sp = span(t), isParent = !!kids[t.id], crit = showCp && cp.map[t.id] && cp.map[t.id].critical, prog = taskProgress(t);
      grid += `<line x1="0" x2="${W}" y1="${y + rowH}" y2="${y + rowH}" class="g-rl"/>`;
      left += `<div class="g-row" style="height:${rowH}px;padding-left:${10 + r.d * 16}px" data-act="openTask" data-id="${t.id}"><span class="mono k">${esc(t.key)}</span><b class="${isParent ? 'par' : ''}">${esc(t.title)}</b><span class="g-as">${t.assignee ? avatar(t.assignee, 20) : ''}</span></div>`;
      if (!sp) return;
      const x1 = X(sp[0]), x2 = X(addD(sp[1], 1)), w = Math.max(6, x2 - x1), c = ST(t.status).color;
      if (showBl && bl.tasks[t.id]) { const b = bl.tasks[t.id]; bars += `<rect x="${X(b.start)}" y="${y + rowH - 9}" width="${Math.max(4, X(addD(b.due, 1)) - X(b.start))}" height="4" rx="2" class="g-bl"/>`; }
      if (isParent && t.type === 'epic') bars += `<path d="M${x1} ${y + 9}h${w}v12l-5 -4h${-w + 10}l-5 4z" class="g-par"/>`;
      else bars += `<g class="g-bar ${crit ? 'crit' : ''}" ${edit && t.start ? `data-gid="${t.id}"` : ''}><rect x="${x1}" y="${y + 8}" width="${w}" height="16" rx="4" fill="${c}" opacity=".22"/><rect x="${x1}" y="${y + 8}" width="${Math.max(0, w * prog / 100)}" height="16" rx="4" fill="${c}"/><rect x="${x1}" y="${y + 8}" width="${w}" height="16" rx="4" fill="none" stroke="${crit ? 'var(--signal)' : c}" stroke-width="${crit ? 2 : 1}"/><title>${esc(t.key + ' ' + t.title)}\n${fmtD(sp[0])} – ${fmtD(sp[1])} · ${Math.round(prog)}%${cp.map[t.id] ? `\nFloat ${cp.map[t.id].slack}d` : ''}</title></g>`;
      if (isOpen(t) && t.due < TODAY && t.type !== 'epic') bars += `<circle cx="${x2 + 8}" cy="${y + 16}" r="4" fill="var(--bad)"><title>Overdue</title></circle>`;
    });
    if (showDeps) rows.forEach(r => { const t = r.t; t.deps.forEach(d => { const q = T(d.id); if (!q || !rowY[q.id] || !q.start || !t.start || !(q.due && t.due)) return; const fin = d.type === 'FS' || d.type === 'FF', sstart = d.type === 'FS' || d.type === 'SS'; const x1 = fin ? X(addD(q.due, 1)) : X(q.start), x2 = sstart ? X(t.start) : X(addD(t.due, 1)), y1 = rowY[q.id] + rowH / 2, y2 = rowY[t.id] + rowH / 2, ym = y2 > y1 ? y1 + rowH / 2 : y1 - rowH / 2; const crit = showCp && cp.map[q.id] && cp.map[t.id] && cp.map[q.id].critical && cp.map[t.id].critical; const bad = q.due >= t.start && d.type === 'FS'; deps += `<path d="M${x1} ${y1}h6V${ym}H${x2 - 8}V${y2}h6" class="g-dep ${crit ? 'crit' : ''} ${bad ? 'bad' : ''}" marker-end="url(#arr)"/>`; }); });
    let mrows = ''; ms.sort((a, b) => a.date.localeCompare(b.date)).forEach((m, i) => { const y = headH + (rows.length + 1 + i) * rowH; grid += `<line x1="0" x2="${W}" y1="${y + rowH}" y2="${y + rowH}" class="g-rl"/>`; bars += `<path d="M${X(m.date) + dw / 2} ${y + 7}l9 9l-9 9l-9 -9z" class="g-ms ${m.status}"><title>${esc(m.name)} · ${fmtD(m.date)}</title></path><text x="${X(m.date) + dw / 2 + 16}" y="${y + 21}" class="g-mt">${esc(m.name)}</text>`; mrows += `<div class="g-row ms" style="height:${rowH}px"><i class="ms-d"></i><b>${esc(m.name)}</b><span class="mono">${fmtD(m.date)}</span></div>`; });
    const tx = X(TODAY) + dw / 2;
    const finishNow = health(p).projFinish;
    const svg = `<svg class="g-svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><marker id="arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" class="g-arr"/></marker></defs><rect x="0" y="0" width="${W}" height="${headH}" class="g-hd"/>${head}<line x1="0" x2="${W}" y1="${headH}" y2="${headH}" class="g-rl"/>${grid}${deps}${bars}<line x1="${tx}" x2="${tx}" y1="0" y2="${H}" class="g-today"/><text x="${tx + 5}" y="${headH - 6}" class="g-tl">Today</text></svg>`;
    const unsched = rows.filter(r => !span(r.t)).length;
    return `<div class="toolbar">${sel('gz', [['day', 'Day'], ['week', 'Week'], ['month', 'Month']], zoom, 'data-change="f" data-k="gz" aria-label="Zoom"')}<label class="chk"><input type="checkbox" data-change="f" data-k="gcp" ${showCp ? 'checked' : ''}><span>Critical path</span></label><label class="chk"><input type="checkbox" data-change="f" data-k="gdp" ${showDeps ? 'checked' : ''}><span>Dependencies</span></label>${p.baselines.length ? `<label class="chk"><input type="checkbox" data-change="f" data-k="gbo" ${showBl ? 'checked' : ''}><span>Baseline</span></label>${sel('gbl', p.baselines.map(b => [b.id, b.name]), baseSel, 'data-change="f" data-k="gbl" aria-label="Baseline"')}` : ''}<span class="grow"></span>${edit ? (inScenario ? btn('Discard scenario', 'whatifOff', { cls: 'ghost sm' }) + btn('Apply scenario', 'whatifApply', { cls: 'primary sm' }) : btn('What-if mode', 'whatifOn', { cls: 'ghost sm', icon: 'zap', data: { id: pid } })) : ''}${edit ? btn('Save baseline', 'saveBaseline', { cls: 'ghost sm', icon: 'flag', data: { id: pid } }) : ''}</div>
    ${inScenario ? `<div class="banner warn"><b>What-if mode.</b> Drag bars to model date changes. Nothing is saved until you apply the scenario. Projected finish <b>${fmtDY(finishNow)}</b> vs current plan <b>${fmtDY(real.finish)}</b> (${diffD(finishNow, real.finish) >= 0 ? '+' : ''}${diffD(finishNow, real.finish)} days). ${S.whatif.ops.length} change${S.whatif.ops.length === 1 ? '' : 's'}.</div>` : ''}
    <div class="g-sum"><span>${ico('target', 14)} Critical path: <b>${cp.critical.length}</b> tasks · earliest possible finish <b>${fmtDY(cp.finish)}</b></span><span>Plan finish <b>${fmtDY(p.finish)}</b></span>${unsched ? `<span>${unsched} task${unsched > 1 ? 's' : ''} not scheduled</span>` : ''}<span class="muted-s">${edit ? 'Drag a bar to reschedule. Successors move automatically.' : 'You can view but not change the schedule.'}</span></div>
    <section class="card g-card"><div class="gantt-scroll" data-keepscroll="gantt-${pid}"><div class="gantt-in"><div class="g-left"><div class="g-lh" style="height:${headH}px"><span>Task</span></div>${left}<div class="g-row ghd" style="height:${rowH}px"><b>Milestones</b></div>${mrows}</div>${svg}</div></div></section>
    ${ganttBaselines(p)}`;
  });
}
function ganttBaselines(p) {
  const h = health(p);
  return `<section class="card"><div class="card-h"><h3>Baselines</h3><span class="muted-s">Approved plans are kept separate from the current forecast</span></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Baseline</th><th>Saved</th><th>Finish</th><th>Budget</th><th>Finish variance</th><th>Budget variance</th></tr></thead><tbody>${p.baselines.map(b => `<tr><td><b>${esc(b.name)}</b></td><td>${fmtDY(b.date)}</td><td class="mono">${fmtDY(b.finish)}</td><td class="mono">${money(b.budget)}</td><td class="mono ${diffD(h.projFinish, b.finish) > 0 ? 'bad-t' : ''}">${diffD(h.projFinish, b.finish) > 0 ? '+' : ''}${diffD(h.projFinish, b.finish)} days</td><td class="mono">${money(projectCost(p).eac - b.budget)}</td></tr>`).join('') || '<tr><td colspan="6"><div class="menu-e">No baseline saved yet. Save one once the plan is approved.</div></td></tr>'}</tbody></table></div></section>`;
}
VIEWS.gantt = () => { const pp = pickProject('gproj'); if (!pp.cur) return pageHead('Gantt') + empty('No projects'); S.pid = pp.cur; return `${pageHead('Gantt & dependencies', P(pp.cur).name, pp.html)}${ganttView(pp.cur)}`; };
ACT.whatifOn = el => { S.whatif = { pid: el.dataset.id, ops: [] }; render(); toast('What-if mode on. Changes are not saved.'); };
ACT.whatifOff = () => { S.whatif = null; render(); };
ACT.whatifApply = () => confirmBox('Apply scenario', `Apply ${S.whatif.ops.length} date change(s) and their downstream effects to the live plan? Baselines stay untouched.`, () => { S.whatif.ops.forEach(o => rescheduleTask(o.id, o.start, o.due, 'Applied from what-if scenario')); S.whatif = null; commit(); toast('Scenario applied to the plan.', 'good'); }, 'Apply');
ACT.saveBaseline = el => { const p = P(el.dataset.id); openForm({ title: 'Save schedule baseline', sub: 'Captures current task dates, finish and budget. Earlier baselines are kept.', fields: [{ k: 'name', label: 'Baseline name', v: `Baseline ${p.baselines.length + 1}`, req: true }, { k: 'why', label: 'Reason', type: 'textarea', req: true, v: 'Approved plan.' }], onSubmit: v => { const snap = {}; projTasks(p.id).filter(t => t.start).forEach(t => { snap[t.id] = { start: t.start, due: t.due }; }); p.baselines.push({ id: uid('bl'), name: v.name, date: TODAY, finish: p.finish, budget: budgetTotal(p), tasks: snap }); audit('baseline', 'project', p.code, '', v.name, v.why); commit(); toast('Baseline saved.', 'good'); } }); };
/* drag-to-reschedule */
(function () {
  let drag = null;
  document.addEventListener('pointerdown', e => {
    const g = e.target.closest && e.target.closest('[data-gid]'); if (!g) return;
    const t = T(g.dataset.gid); if (!t) return; const dw = ZOOM[fv('gz', 'week')];
    drag = { g, id: t.id, x0: e.clientX, dw, moved: 0, startBox: g.getBoundingClientRect() }; g.setPointerCapture && g.setPointerCapture(e.pointerId); e.preventDefault();
  });
  document.addEventListener('pointermove', e => { if (!drag) return; const dd = Math.round((e.clientX - drag.x0) / drag.dw); drag.moved = dd; drag.g.setAttribute('transform', `translate(${dd * drag.dw} 0)`); drag.g.classList.add('moving'); });
  document.addEventListener('pointerup', () => {
    if (!drag) return; const d = drag; drag = null; d.g.removeAttribute('transform'); d.g.classList.remove('moving');
    if (!d.moved) return openTask(d.id);
    const t = scenarioRun(S.whatif ? S.whatif.pid : '', () => T(d.id)), ns = addD(t.start, d.moved), nd = addD(t.due, d.moved);
    if (S.whatif && S.whatif.pid === t.projectId) { const ex = S.whatif.ops.find(o => o.id === d.id); if (ex) { ex.start = ns; ex.due = nd; } else S.whatif.ops.push({ id: d.id, start: ns, due: nd }); render(); return; }
    openForm({ title: `Reschedule ${t.key}`, sub: `${fmtD(t.start)} – ${fmtD(t.due)}  →  ${fmtD(ns)} – ${fmtD(nd)}. Dependent tasks will be moved if they conflict.`, submit: 'Reschedule', fields: [{ k: 'why', label: 'Reason for the schedule change', type: 'textarea', req: true }], onSubmit: v => { const r = rescheduleTask(d.id, ns, nd, v.why); commit(); toast(r.shifted ? `${t.key} moved. ${r.shifted} downstream task${r.shifted > 1 ? 's' : ''} shifted (${r.log.join(', ')}).` : `${t.key} moved.`, 'good'); } });
  });
})();

/* ---------- Roadmap ---------- */
VIEWS.roadmap = () => {
  const ps = visibleProjects().filter(p => !['archived', 'cancelled'].includes(p.status)), ms = DB.milestones.filter(m => canSeeProject(m.projectId) && m.status !== 'achieved').sort((a, b) => a.date.localeCompare(b.date)).slice(0, 12);
  return `${pageHead('Roadmap', 'Project spans, progress and milestones across the portfolio. Dashed bars are proposals awaiting approval.')}<section class="card"><div class="card-h"><div class="legend"><span><i class="lg good"></i>On track</span><span><i class="lg warn"></i>Attention</span><span><i class="lg bad"></i>Off track</span><span><i class="lg ms"></i>Milestone</span></div></div>${roadmapStrip(ps)}</section>
  <section class="card"><div class="card-h"><h3>Upcoming milestones</h3></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Date</th><th>Milestone</th><th>Project</th><th>Owner</th><th>Status</th></tr></thead><tbody>${ms.map(m => `<tr class="click" data-act="goProject" data-id="${m.projectId}"><td class="mono">${fmtDY(m.date)}</td><td><b>${esc(m.name)}</b></td><td>${esc(P(m.projectId).name)}</td><td>${esc(uname(m.owner))}</td><td><span class="pill ${m.status === 'missed' || m.date < TODAY ? 'bad' : ''}">${m.date < TODAY && m.status === 'pending' ? 'overdue' : m.status}</span></td></tr>`).join('')}</tbody></table></div></section>`;
};

/* ---------- Resources ---------- */
VIEWS.resources = () => {
  const people = DB.users.filter(u => u.active && u.cap && !['client', 'exec', 'admin'].includes(u.role) && (u.role !== 'finance'));
  const q = (fv('peopleQ') || '').toLowerCase(), sk = fv('skill', 'all'), dp = fv('dept', 'all');
  const list = people.filter(u => (!q || (u.name + u.title + u.skills.join(' ')).toLowerCase().includes(q)) && (sk === 'all' || u.skills.includes(sk)) && (dp === 'all' || u.dept === dp));
  const wk0 = weekStart(TODAY), weeks = Array.from({ length: 8 }, (_, i) => addD(wk0, i * 7));
  const cell = (u, w) => { const cap = weekCapacity(u, w), dem = weekDemandMap(u)[w] || 0, pc = cap ? dem / cap * 100 : 0; return { cap, dem, pc }; };
  const allSkills = uniq(people.flatMap(u => u.skills)).sort(), depts = uniq(people.map(u => u.dept)).sort();
  const over = people.filter(u => allocPct(u.id) > 100 || weeks.slice(0, 4).some(w => cell(u, w).pc > 100));
  const teamDem = weeks.map(w => sum(people.map(u => weekDemandMap(u)[w] || 0))), teamCap = weeks.map(w => sum(people.map(u => weekCapacity(u, w))));
  const gap = sum(weeks.map((w, i) => Math.max(0, teamDem[i] - teamCap[i])));
  const avgU = sum(teamDem.slice(0, 4)) / (sum(teamCap.slice(0, 4)) || 1) * 100;
  const cls = pc => pc > 100 ? 'over' : pc > 90 ? 'high' : pc > 60 ? 'ok' : pc > 0 ? 'low' : 'none';
  const lastW = Array.from({ length: 4 }, (_, i) => addD(wk0, -7 * (i + 1)));
  return `${pageHead('Resource planning', 'Compare task demand with real capacity: working days, holidays and approved leave all reduce what a person can take on.', can('resources.manage') ? btn('Record leave', 'newLeave', { cls: 'primary', icon: 'plus' }) : '')}
  <section class="tiles">${tile('People', people.length, `${depts.length} departments`)}${tile('Demand vs capacity (4 wks)', Math.round(avgU) + '%', 'task estimates remaining', avgU > 100 ? 'bad' : avgU > 85 ? 'warn' : 'good')}${tile('Over-allocated', over.length, over.length ? over.slice(0, 3).map(u => u.name.split(' ')[0]).join(', ') : 'nobody', over.length ? 'bad' : 'good')}${tile('Staffing gap (8 wks)', Math.round(gap) + 'h', gap ? 'hours demand exceeds capacity' : 'capacity covers demand', gap > 40 ? 'bad' : gap ? 'warn' : 'good')}</section>
  <div class="toolbar"><div class="srch">${ico('search', 16)}<input id="peopleQ" class="inp" data-input="fin" data-k="peopleQ" placeholder="Search people or skills" value="${esc(fv('peopleQ'))}"></div>${sel('skill', [['all', 'Any skill'], ...allSkills.map(s => [s, s])], sk, 'data-change="f" data-k="skill" aria-label="Skill"')}${sel('dept', [['all', 'All departments'], ...depts.map(d => [d, d])], dp, 'data-change="f" data-k="dept" aria-label="Department"')}<div class="legend"><span><i class="lg heat low"></i>&lt;60%</span><span><i class="lg heat ok"></i>60–90</span><span><i class="lg heat high"></i>90–100</span><span><i class="lg heat over"></i>&gt;100%</span></div></div>
  <section class="card"><div class="tbl-wrap"><table class="tbl heat"><thead><tr><th>Person</th><th class="r">Allocated</th>${weeks.map(w => `<th class="r">${fmtD(w)}</th>`).join('')}</tr></thead><tbody>${list.map(u => { const al = allocPct(u.id); return `<tr><td>${avatar(u.id, 28)} <b>${esc(u.name)}</b><small class="sub">${esc(u.title)} · ${u.skills.slice(0, 3).join(', ')}</small></td><td class="r mono ${al > 100 ? 'bad-t' : ''}">${al}%${al > 100 ? ' ⚠' : ''}</td>${weeks.map(w => { const c = cell(u, w); return `<td class="hc ${cls(c.pc)}" title="${num(c.dem)}h demand of ${num(c.cap)}h capacity">${c.cap ? Math.round(c.pc) + '%' : 'off'}</td>`; }).join('')}</tr>`; }).join('') || `<tr><td colspan="10">${empty('No people match')}</td></tr>`}</tbody></table></div></section>
  <div class="cols c2"><section class="card"><div class="card-h"><h3>Team demand vs capacity</h3><span class="muted-s">hours per week</span></div>${barsV(weeks.map((w, i) => ({ label: fmtD(w).replace(' ', '\u00A0'), a: Math.round(teamDem[i]), b: Math.round(teamCap[i]), color: teamDem[i] > teamCap[i] ? 'var(--bad)' : 'var(--accent)' })), 150)}<p class="cap">Solid = demand from remaining estimates, pale = capacity after holidays and leave.</p></section>
  <section class="card"><div class="card-h"><h3>Workload by project</h3></div><div class="load">${list.slice(0, 9).map(u => { const ts = DB.tasks.filter(t => t.assignee === u.id && isOpen(t) && t.type !== 'epic'), by = groupBy(ts, t => t.projectId), tot = sum(ts.map(t => t.remaining)) || 1; return `<div class="load-r wide">${avatar(u.id, 22)}<span>${esc(u.name.split(' ')[0])}</span><div class="stk sm">${Object.entries(by).map(([pid, l]) => `<i style="flex:${sum(l.map(t => t.remaining))};background:hsl(${hashN(pid) % 360} 55% 52%)" title="${esc(P(pid).code)}: ${Math.round(sum(l.map(t => t.remaining)))}h"></i>`).join('')}</div><b class="mono">${Math.round(tot)}h</b></div>`; }).join('')}</div><ul class="key two">${visibleProjects(false).map(p => `<li><i class="lg" style="background:hsl(${hashN(p.id) % 360} 55% 52%)"></i>${esc(p.code)}</li>`).join('')}</ul></section></div>
  <div class="cols c2"><section class="card"><div class="card-h"><h3>Utilization, last 4 weeks</h3></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Person</th><th class="r">Planned</th><th class="r">Actual</th><th class="r">Billable</th><th class="r">Available</th></tr></thead><tbody>${list.map(u => { const ents = DB.time.filter(e => e.u === u.id && lastW.some(w => weekStart(e.date) === w)); const av = sum(lastW.map(w => weekCapacity(u, w))), act = sum(ents.map(e => e.hours)); return `<tr><td>${esc(u.name)}</td><td class="r mono">${Math.round(av * allocPct(u.id) / 100)}h</td><td class="r mono">${Math.round(act)}h</td><td class="r mono">${Math.round(sum(ents.filter(e => e.billable).map(e => e.hours)))}h</td><td class="r mono">${Math.round(av)}h</td></tr>`; }).join('')}</tbody></table></div></section>
  <section class="card"><div class="card-h"><h3>Leave & holidays</h3></div><div class="list">${DB.leave.sort((a, b) => a.from.localeCompare(b.from)).map(l => `<div class="sp-r"><div><b>${esc(uname(l.u))}</b><small>${esc(l.type)} · ${fmtD(l.from)} – ${fmtD(l.to)}</small></div>${can('resources.manage') || l.u === S.uid ? btn('', 'delLeave', { cls: 'icon-btn xs', icon: 'trash', data: { id: l.id }, title: 'Remove' }) : ''}</div>`).join('') || '<div class="menu-e">No leave recorded.</div>'}${DB.holidays.map(h => `<div class="sp-r"><div><b>${esc(h.name)}</b><small>Company holiday · ${fmtDY(h.date)}</small></div></div>`).join('')}</div></section></div>`;
};
ACT.newLeave = () => openForm({ title: 'Record leave', fields: [{ k: 'u', label: 'Person', type: 'select', opts: userOpts(DB.users.filter(u => u.cap).map(u => u.id)) }, { k: 'type', label: 'Type', type: 'select', opts: ['Annual leave', 'Sick leave', 'Training', 'Public duty'] }, { k: 'from', label: 'From', type: 'date', v: addD(TODAY, 7) }, { k: 'to', label: 'To', type: 'date', v: addD(TODAY, 9) }], onSubmit: v => { if (v.to < v.from) return 'End date must be on or after the start.'; DB.leave.push({ id: uid('l'), u: v.u, from: v.from, to: v.to, type: v.type }); audit('create', 'leave', uname(v.u), '', `${v.from}→${v.to}`); commit(); toast('Leave recorded. Capacity updated.', 'good'); } });
ACT.delLeave = el => { DB.leave = DB.leave.filter(l => l.id !== el.dataset.id); commit(); toast('Leave removed.'); };
