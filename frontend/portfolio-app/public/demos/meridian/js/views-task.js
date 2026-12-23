/* Meridian · task drawer, comments, dependencies */
function openTask(id) {
  const t = T(id);
  if (!t || !canSeeProject(t.projectId) || !can('internal.view', t.projectId)) return toast('You do not have access to that task.', 'bad');
  S.taskId = id; S.dtab = S.dtab || 'comments'; renderDrawer(); setTimeout(() => { const b = $('.drw-b'); if (b) b.scrollTop = 0; }, 0);
}
ACT.openTask = el => openTask(el.dataset.id);
ACT.closeDrawer = () => { S.taskId = null; renderDrawer(); };
ACT.closeDrawerBg = (el, e) => { if (e.target === el) ACT.closeDrawer(); };
ACT.dtab = el => { S.dtab = el.dataset.v; renderDrawer(); };

function extractMentions(text, pid) {
  const people = projectMembers(pid), out = [];
  people.forEach(u => { const first = u.name.split(' ')[0]; if (text.includes('@' + u.name) || (text.includes('@' + first) && people.filter(x => x.name.startsWith(first + ' ')).length === 1)) out.push(u.id); });
  return uniq(out);
}
const REACTS = ['👍', '✅', '👀', '🎉'];
function commentsBlock(entity, refId, pid) {
  const list = DB.comments.filter(c => c.entity === entity && c.refId === refId).sort((a, b) => a.at.localeCompare(b.at));
  const top = list.filter(c => !c.parent), key = entity + refId;
  const one = c => `<div class="cm" id="cm_${c.id}">${avatar(c.by, 30)}<div class="cm-b"><div class="cm-h"><b>${esc(uname(c.by))}</b><small>${ago(c.at)}${c.edited ? ' · edited' : ''}</small>${c.by === S.uid || ROLES[me().role].caps[0] === '*' ? `<span class="cm-a"><button class="link" data-act="editComment" data-id="${c.id}">Edit</button><button class="link" data-act="delComment" data-id="${c.id}">Delete</button></span>` : ''}</div><p>${mentionHTML(c.text)}</p><div class="rx">${REACTS.map(r => { const n = (c.reactions[r] || []).length, mine = (c.reactions[r] || []).includes(S.uid); return n || true ? `<button class="rx-b ${mine ? 'on' : ''} ${n ? '' : 'dim'}" data-act="react" data-id="${c.id}" data-r="${r}" aria-label="React ${r}">${r}${n ? `<em>${n}</em>` : ''}</button>` : ''; }).join('')}${can('comment', pid) && !c.parent ? `<button class="link" data-act="replyTo" data-id="${c.id}" data-k="${key}">Reply</button>` : ''}</div></div></div>`;
  return `<div class="cms">${top.map(c => `${one(c)}${list.filter(r => r.parent === c.id).map(r => `<div class="reply">${one(r)}</div>`).join('')}`).join('') || '<div class="menu-e">No comments yet. Start the discussion.</div>'}</div>
  ${can('comment', pid) ? `<form class="cm-new" data-cm="${entity}|${refId}|${pid}">${S.replyTo && S.replyTo.key === key ? `<div class="replying">Replying to ${esc(uname(DB.comments.find(c => c.id === S.replyTo.id).by))} <button type="button" class="link" data-act="cancelReply">cancel</button></div>` : ''}<textarea class="inp" id="cmt_${key}" data-input="draft" data-k="${key}" rows="2" placeholder="Write a comment. Use @Name to mention a teammate.">${esc(S.draft[key] || '')}</textarea><div class="cm-f">${sel('mention_' + key, [['', 'Mention…'], ...projectMembers(pid).map(u => [u.name, u.name])], '', `data-change="insMention" data-k="${key}"`)}<button class="btn primary sm" type="submit">${ico('send', 14)}<span>Comment</span></button></div></form>` : ''}`;
}
ACT.draft = el => { S.draft[el.dataset.k] = el.value; };
ACT.insMention = el => { if (!el.value) return; const k = el.dataset.k; S.draft[k] = (S.draft[k] || '') + (S.draft[k] && !/\s$/.test(S.draft[k]) ? ' ' : '') + '@' + el.value + ' '; S.taskId ? renderDrawer() : render(); setTimeout(() => { const i = document.getElementById('cmt_' + k); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 10); };
ACT.replyTo = el => { S.replyTo = { id: el.dataset.id, key: el.dataset.k }; S.taskId ? renderDrawer() : render(); };
ACT.cancelReply = () => { S.replyTo = null; S.taskId ? renderDrawer() : render(); };
document.addEventListener('submit', e => {
  const f = e.target.dataset && e.target.dataset.cm; if (!f) return; e.preventDefault();
  const [entity, refId, pid] = f.split('|'), key = entity + refId, text = (S.draft[key] || '').trim();
  if (!text) return toast('Write something first.', 'warn');
  if (!can('comment', pid)) return toast('You cannot comment here.', 'bad');
  const c = { id: uid('cm'), entity, refId, projectId: pid, by: S.uid, text, at: nowISO(), reactions: {}, parent: S.replyTo && S.replyTo.key === key ? S.replyTo.id : null };
  DB.comments.push(c); S.draft[key] = ''; S.replyTo = null;
  const t = entity === 'task' ? T(refId) : null, label = t ? t.key : P(pid).code;
  const ment = extractMentions(text, pid); ment.forEach(u => notify(u, `${uname(S.uid)} mentioned you on ${label}`, t ? 'tasks' : 'project-' + pid));
  if (t) { [t.assignee, t.reporter, ...t.collab, t.reviewer].filter(u => u && !ment.includes(u)).forEach(u => notify(u, `${uname(S.uid)} commented on ${t.key}`, 'tasks')); logActivity(pid, `commented on ${t.key}`); } else logActivity(pid, 'commented on the project');
  commit(); toast(ment.length ? `Comment posted. ${ment.length} mentioned.` : 'Comment posted.', 'good');
});
ACT.react = el => { const c = DB.comments.find(x => x.id === el.dataset.id), r = el.dataset.r; const l = (c.reactions[r] ||= []); const i = l.indexOf(S.uid); if (i >= 0) l.splice(i, 1); else l.push(S.uid); commit(); };
ACT.delComment = el => confirmBox('Delete comment', 'This removes the comment and its replies.', () => { const id = el.dataset.id; DB.comments = DB.comments.filter(c => c.id !== id && c.parent !== id); audit('delete', 'comment', id, '', ''); commit(); }, 'Delete', true);
ACT.editComment = el => { const c = DB.comments.find(x => x.id === el.dataset.id); openForm({ title: 'Edit comment', fields: [{ k: 'text', label: 'Comment', type: 'textarea', v: c.text, req: true }], onSubmit: v => { c.text = v.text; c.edited = true; commit(); } }); };

/* ---------- Drawer ---------- */
function renderDrawer() {
  const root = $('#drawer'); const t = S.taskId && me() ? T(S.taskId) : null;
  if (!t) { root.innerHTML = ''; document.body.classList.remove('dopen'); return; }
  const prevScroll = $('.drw-b') ? $('.drw-b').scrollTop : 0;
  const p = P(t.projectId), mgr = can('tasks.edit', t.projectId), own = canEditTask(t), kids = children(t), prog = Math.round(taskProgress(t));
  const l = logged(t.id), next = DB.workflow.transitions[t.status] || [], members = projectMembers(t.projectId).map(u => u.id);
  const succ = DB.tasks.filter(x => x.deps.some(d => d.id === t.id)), cpmI = cpm(t.projectId).map[t.id];
  const conflicts = succ.filter(s => { const d = s.deps.find(x => x.id === t.id); return s.start && t.due && d.type === 'FS' && s.start <= t.due; });
  const ents = DB.time.filter(e => e.taskId === t.id).sort((a, b) => b.date.localeCompare(a.date));
  const hist = DB.audit.filter(a => a.entity === 'task' && a.entityId === t.key).slice(0, 40);
  const cl = t.checklist, clp = cl.length ? Math.round(cl.filter(c => c.done).length / cl.length * 100) : 0;
  const fld = (label, html) => `<div class="mf"><label>${label}</label>${html}</div>`;
  const dis = mgr ? '' : 'disabled';
  const inp = (f, type = 'text', extra = '') => `<input class="inp" type="${type}" value="${esc(t[f] ?? '')}" data-change="setField" data-id="${t.id}" data-f="${f}" ${dis} ${extra} aria-label="${f}">`;
  const files = DB.files.filter(f => f.entity === 'task' && f.refId === t.id);
  root.innerHTML = `<div class="dov" data-act="closeDrawerBg"><aside class="drw" role="dialog" aria-label="Task ${esc(t.key)}">
  <header class="drw-h"><div class="drw-t"><span class="mono k">${esc(t.key)}</span><span class="tp ${t.type}">${t.type}</span><a href="#project-${p.id}" data-act="closeDrawer" class="link">${esc(p.name)}</a></div><div class="drw-ha">${S.timer && S.timer.taskId === t.id ? btn('Stop timer', 'timerStop', { cls: 'ghost sm', icon: 'pause' }) : btn('Timer', 'timerStart', { cls: 'ghost sm', icon: 'play', data: { id: t.id } })}${can('time.log', t.projectId) ? btn('Log time', 'logOn', { cls: 'ghost sm', icon: 'clock', data: { id: t.id } }) : ''}${own || mgr ? btn('', 'taskMenu', { cls: 'icon-btn', icon: 'sliders', title: 'More actions', data: { id: t.id } }) : ''}<button class="icon-btn" data-act="closeDrawer" aria-label="Close">${ico('x')}</button></div></header>
  <div class="drw-b">
    <input class="drw-title" value="${esc(t.title)}" data-change="setField" data-id="${t.id}" data-f="title" ${dis} aria-label="Title">
    <div class="drw-st">${statusPill(t.status)}<span class="muted-s">Move to</span>${next.map(n => `<button class="chip" data-act="moveTask" data-id="${t.id}" data-to="${n}" style="--c:${ST(n).color}" ${own ? '' : 'disabled'}><i></i>${esc(ST(n).name)}</button>`).join('')}</div>
    <div class="prog-s"><div><b>${prog}%</b><small>complete${kids.length ? ' (rolled up from subtasks, weighted by estimate)' : ''}</small></div>${bar(prog)}<div class="ps-n"><span>${num(l)}h logged</span><span>${num(t.remaining)}h remaining</span><span>${t.est}h estimate</span></div></div>
    ${conflicts.length ? `<div class="banner warn">Schedule impact: ${conflicts.length} successor${conflicts.length > 1 ? 's start' : ' starts'} before this task finishes (${conflicts.map(c => c.key).join(', ')}). ${mgr ? btn('Shift successors', 'shiftSucc', { cls: 'ghost sm', data: { id: t.id } }) : ''}</div>` : ''}
    ${t.deps.some(d => T(d.id) && isOpen(T(d.id))) ? `<div class="banner">${ico('lock', 14)} Waiting on ${t.deps.filter(d => T(d.id) && isOpen(T(d.id))).map(d => T(d.id).key).join(', ')}. Completion needs an authorized override until they are done.</div>` : ''}
    <div class="mgrid">
      ${fld('Assignee', sel('f_as', userOpts(members, 'Unassigned'), t.assignee || '', `data-change="setField" data-id="${t.id}" data-f="assignee" ${can('tasks.assign', t.projectId) ? '' : 'disabled'}`))}
      ${fld('Reviewer', sel('f_rv', userOpts(members, 'None'), t.reviewer || '', `data-change="setField" data-id="${t.id}" data-f="reviewer" ${dis}`))}
      ${fld('Priority', sel('f_pr', PRIORITIES.map(x => [x.id, x.name]), t.priority, `data-change="setField" data-id="${t.id}" data-f="priority" ${dis}`))}
      ${fld('Type', sel('f_ty', TASK_TYPES.map(x => [x, x]), t.type, `data-change="setField" data-id="${t.id}" data-f="type" ${dis}`))}
      ${fld('Start', inp('start', 'date'))}${fld('Due', inp('due', 'date'))}
      ${fld('Estimate (h)', inp('est', 'number', 'min="0" step="0.5"'))}${fld('Remaining (h)', `<input class="inp" type="number" min="0" step="0.5" value="${t.remaining}" data-change="setField" data-id="${t.id}" data-f="remaining" ${own ? '' : 'disabled'} aria-label="remaining">`)}
      ${fld('Story points', inp('points', 'number', 'min="0"'))}${fld('Sprint', sel('f_sp', [['', 'None'], ...DB.sprints.filter(s => s.projectId === t.projectId && s.status !== 'completed').map(s => [s.id, s.name])], t.sprintId || '', `data-change="setField" data-id="${t.id}" data-f="sprintId" ${dis}`))}
      ${fld('Phase', sel('f_ph', [['', 'None'], ...p.phases.map(x => [x.name, x.name])], t.phase || '', `data-change="setField" data-id="${t.id}" data-f="phase" ${dis}`))}
      ${fld('Repeats', sel('f_rc', [['', 'Does not repeat'], ['daily', 'Daily'], ['weekly', 'Weekly'], ['monthly', 'Monthly']], (t.recur || {}).every || '', `data-change="setRecur" data-id="${t.id}" ${dis}`))}
      ${fld('Tags', `<input class="inp" value="${esc(t.tags.join(', '))}" data-change="setField" data-id="${t.id}" data-f="tags" ${dis} aria-label="tags">`)}
      ${DB.customFields.filter(f => f.entity === 'task').map(f => fld(esc(f.name), f.type === 'checkbox' ? `<label class="chk"><input type="checkbox" data-change="setCF" data-id="${t.id}" data-cf="${f.id}" ${(t.cf || {})[f.id] ? 'checked' : ''} ${dis}><span>Yes</span></label>` : f.type === 'dropdown' ? sel('cf_' + f.id, [['', '—'], ...f.options.split(',').map(o => [o.trim(), o.trim()])], (t.cf || {})[f.id] || '', `data-change="setCF" data-id="${t.id}" data-cf="${f.id}" ${dis}`) : `<input class="inp" type="${f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text'}" value="${esc((t.cf || {})[f.id] ?? '')}" data-change="setCF" data-id="${t.id}" data-cf="${f.id}" ${dis}>`)).join('')}
      ${fld('Reporter', `<div class="ro">${avatar(t.reporter, 22)} ${esc(uname(t.reporter))}</div>`)}
    </div>
    ${cpmI ? `<div class="cp-note ${cpmI.critical ? 'crit' : ''}">${cpmI.critical ? 'On the critical path: any delay moves the project finish.' : `Schedule float: ${cpmI.slack} day${cpmI.slack === 1 ? '' : 's'} before it affects the finish.`}</div>` : ''}
    <section class="dsec"><h4>Description</h4><textarea class="inp" rows="3" data-change="setField" data-id="${t.id}" data-f="desc" ${dis} placeholder="Describe the work and acceptance criteria">${esc(t.desc)}</textarea></section>
    <section class="dsec"><h4>Checklist <em>${cl.length ? clp + '%' : ''}</em></h4>${cl.length ? bar(clp) : ''}<div class="ckl">${cl.map(c => `<label class="ck"><input type="checkbox" data-change="ckToggle" data-id="${t.id}" data-c="${c.id}" ${c.done ? 'checked' : ''} ${own ? '' : 'disabled'}><span class="${c.done ? 'done' : ''}">${esc(c.t)}</span>${mgr ? `<button class="icon-btn xs" data-act="ckDel" data-id="${t.id}" data-c="${c.id}" aria-label="Remove item">${ico('x', 12)}</button>` : ''}</label>`).join('')}</div>${own ? `<form class="inl" data-ck="${t.id}"><input class="inp" id="ckadd" placeholder="Add checklist item" autocomplete="off"><button class="btn ghost sm" type="submit">Add</button></form>` : ''}</section>
    <section class="dsec"><h4>Subtasks <em>${kids.length ? `${kids.filter(k => k.status === 'done').length}/${kids.length}` : ''}</em></h4><div class="subs">${kids.map(k => `<button class="sub-r" data-act="openTask" data-id="${k.id}"><span class="mono k">${esc(k.key)}</span><b>${esc(k.title)}</b>${k.assignee ? avatar(k.assignee, 20) : ''}${statusPill(k.status)}</button>`).join('')}</div>${can('tasks.create', t.projectId) ? `<form class="inl" data-sub="${t.id}"><input class="inp" id="subadd" placeholder="Add a subtask and press Enter" autocomplete="off"><button class="btn ghost sm" type="submit">Add</button></form>` : ''}</section>
    <section class="dsec"><h4>Dependencies & relations</h4><div class="deps">${t.deps.map(d => { const q = T(d.id); return q ? `<div class="dep"><span class="pill">${esc(d.type)}</span><button class="link" data-act="openTask" data-id="${q.id}"><span class="mono">${esc(q.key)}</span> ${esc(q.title)}</button><small>waits for · ${esc(ST(q.status).name)}</small>${statusPill(q.status)}${mgr ? `<button class="icon-btn xs" data-act="depDel" data-id="${t.id}" data-d="${q.id}" aria-label="Remove">${ico('x', 12)}</button>` : ''}</div>` : ''; }).join('')}${succ.map(s => `<div class="dep"><span class="pill muted">blocks</span><button class="link" data-act="openTask" data-id="${s.id}"><span class="mono">${esc(s.key)}</span> ${esc(s.title)}</button>${statusPill(s.status)}</div>`).join('')}${(t.rels || []).map(r => { const q = T(r.id); return q ? `<div class="dep"><span class="pill muted">${esc(r.type)}</span><button class="link" data-act="openTask" data-id="${q.id}"><span class="mono">${esc(q.key)}</span> ${esc(q.title)}</button></div>` : ''; }).join('')}${!t.deps.length && !succ.length && !(t.rels || []).length ? '<div class="menu-e">No dependencies or relations.</div>' : ''}</div>${mgr ? `<form class="inl" data-dep="${t.id}">${sel('depT', [...Object.entries(DEP_TYPES).map(([k, v]) => [k, v]), ['related', 'Related to'], ['duplicate', 'Duplicate of']], 'FS')}${sel('depP', [['', 'Choose task…'], ...projTasks(t.projectId).filter(x => x.id !== t.id && x.type !== 'epic').map(x => [x.id, `${x.key} ${x.title}`])], '')}<button class="btn ghost sm" type="submit">Link</button></form>` : ''}</section>
    <section class="dsec"><h4>Time <em>${num(l)}h</em></h4>${ents.slice(0, 5).map(e => `<div class="te"><span class="mono">${fmtD(e.date)}</span>${avatar(e.u, 20)}<span>${esc(e.desc)}</span><b class="mono">${num(e.hours)}h</b></div>`).join('') || '<div class="menu-e">No time logged yet.</div>'}</section>
    <section class="dsec"><h4>Attachments</h4>${files.map(f => `<div class="te">${ico('file', 14)}<span>${esc(f.name)}</span><small>${esc(uname(f.by))} · v${f.version}</small></div>`).join('') || '<div class="menu-e">No attachments.</div>'}${can('files.upload', t.projectId) ? btn('Attach file', 'attachFile', { cls: 'ghost sm', icon: 'clip', data: { id: t.id } }) : ''}</section>
    <div class="dtabs">${['comments', 'history'].map(k => `<button class="${S.dtab === k ? 'on' : ''}" data-act="dtab" data-v="${k}">${k === 'comments' ? `Comments <em>${DB.comments.filter(c => c.entity === 'task' && c.refId === t.id).length}</em>` : `History <em>${hist.length}</em>`}</button>`).join('')}</div>
    ${S.dtab === 'history' ? `<div class="hist">${hist.map(a => `<div class="h-r"><i></i><div><b>${esc(uname(a.actor))}</b> ${esc(a.action)} ${a.old || a.new ? `<span class="mono-s">${esc(a.old)} → ${esc(a.new)}</span>` : ''}${a.reason ? `<p class="reason">“${esc(a.reason)}”</p>` : ''}<small>${ago(a.at)} · ${esc(a.corr)}</small></div></div>`).join('') || '<div class="menu-e">No recorded changes.</div>'}</div>` : commentsBlock('task', t.id, t.projectId)}
  </div></aside></div>`;
  document.body.classList.add('dopen');
  const b = $('.drw-b'); if (b) b.scrollTop = prevScroll;
}
ACT.logOn = el => timeForm({ taskId: el.dataset.id });
ACT.taskMenu = el => {
  const t = T(el.dataset.id), mgr = can('tasks.edit', t.projectId);
  showModal(`<header class="dlg-h"><div><h3>${esc(t.key)} actions</h3></div><button class="icon-btn" data-act="closeModal" aria-label="Close">${ico('x')}</button></header><div class="dlg-b menu-list">
  <button class="mi" data-act="dupTask" data-id="${t.id}">${ico('copy', 18)}<span><b>Duplicate task</b><small>Copy with checklist, dependencies and comments (you choose)</small></span></button>
  <button class="mi" data-act="copyLink" data-id="${t.id}">${ico('link', 18)}<span><b>Copy reference</b><small>${esc(t.key)} · ${esc(t.title)}</small></span></button>
  ${mgr ? `<button class="mi" data-act="splitTask" data-id="${t.id}">${ico('layers', 18)}<span><b>Convert to epic</b><small>Group subtasks under this item</small></span></button><button class="mi danger" data-act="delTask" data-id="${t.id}">${ico('trash', 18)}<span><b>Delete task</b><small>Removes it and clears dependencies. Prefer Cancel for history.</small></span></button>` : ''}</div>`);
};
ACT.copyLink = el => { closeModal(); const t = T(el.dataset.id); copyText(`${t.key} ${t.title}`); };
ACT.splitTask = el => { closeModal(); const t = T(el.dataset.id); audit('update', 'task', t.key, t.type, 'epic'); t.type = 'epic'; commit(); toast('Converted to an epic.'); };
ACT.delTask = el => { closeModal(); const t = T(el.dataset.id); confirmBox('Delete task', `Delete ${t.key} “${t.title}”? Logged time stays on the project.`, () => { DB.tasks.forEach(x => { x.deps = x.deps.filter(d => d.id !== t.id); if (x.parentId === t.id) x.parentId = null; }); DB.tasks = DB.tasks.filter(x => x.id !== t.id); DB.time.forEach(e => { if (e.taskId === t.id) e.taskId = null; }); audit('delete', 'task', t.key, t.title, '', 'Deleted'); S.taskId = null; commit(); toast(`${t.key} deleted.`, 'warn'); }, 'Delete', true); };
ACT.dupTask = el => {
  closeModal(); const t = T(el.dataset.id);
  openForm({ title: `Duplicate ${t.key}`, submit: 'Duplicate', fields: [{ k: 'title', label: 'New title', v: t.title + ' (copy)', req: true }, { k: 'checklist', label: '', type: 'check', text: 'Copy checklist (reset to unchecked)', v: true }, { k: 'deps', label: '', type: 'check', text: 'Copy dependencies', v: true }, { k: 'comments', label: '', type: 'check', text: 'Copy comments', v: false }], onSubmit: v => {
    const n = newTaskRecord({ ...t, id: undefined, key: undefined, title: v.title, status: 'todo', completedAt: null, completedBy: null, checklist: v.checklist ? t.checklist.map(c => ({ id: uid('c'), t: c.t, done: false })) : [], deps: v.deps ? t.deps.map(d => ({ ...d })) : [], tags: [...t.tags], collab: [...t.collab], remaining: t.est, created: TODAY, reporter: S.uid });
    if (v.comments) DB.comments.filter(c => c.entity === 'task' && c.refId === t.id).forEach(c => DB.comments.push({ ...c, id: uid('cm'), refId: n.id, reactions: {} }));
    audit('duplicate', 'task', n.key, t.key, n.key); commit(); toast(`${n.key} created.`, 'good'); openTask(n.id);
  } });
};
ACT.setField = el => {
  const t = T(el.dataset.id), f = el.dataset.f; let v = el.value; const old = t[f]; if (!t) return;
  const own = canEditTask(t), mgr = can('tasks.edit', t.projectId);
  if (!(mgr || (own && f === 'remaining'))) return toast('You do not have permission to edit that field.', 'bad');
  if (f === 'assignee' && !can('tasks.assign', t.projectId)) return toast('You cannot assign work on this project.', 'bad');
  if (['est', 'remaining', 'points'].includes(f)) { v = +v; if (!(v >= 0)) { toast('Enter a number of zero or more.', 'warn'); return renderDrawer(); } }
  if (f === 'title' && !v.trim()) { toast('Title cannot be empty.', 'warn'); return renderDrawer(); }
  if (f === 'tags') v = v.split(',').map(s => s.trim()).filter(Boolean);
  if (['start', 'due'].includes(f)) { const s = f === 'start' ? v : t.start, d = f === 'due' ? v : t.due; if (s && d && d < s) { toast('Due date cannot be before the start date.', 'warn'); return renderDrawer(); } }
  if (['assignee', 'reviewer'].includes(f)) v = v || null;
  if (f === 'sprintId') v = v || null;
  if (String(old) === String(v)) return;
  t[f] = v;
  if (f === 'est' && !logged(t.id) && isOpen(t)) t.remaining = v;
  audit('update', 'task', t.key, Array.isArray(old) ? old.join(', ') : old, Array.isArray(v) ? v.join(', ') : v, ['start', 'due'].includes(f) ? 'Date change' : '');
  if (f === 'assignee' && v) notify(v, `${t.key} was assigned to you by ${uname(S.uid)}`, 'tasks');
  if (f === 'priority') runRules('priority_changed', t, { n: 0 });
  if (['start', 'due'].includes(f)) logActivity(t.projectId, `changed ${f === 'due' ? 'the due date' : 'the start date'} of ${t.key} to ${fmtD(v)}`);
  commit();
};
ACT.setCF = el => { const t = T(el.dataset.id); if (!can('tasks.edit', t.projectId)) return; (t.cf ||= {})[el.dataset.cf] = el.type === 'checkbox' ? el.checked : el.value; audit('update', 'task', t.key, '', 'custom field'); commit(); };
ACT.setRecur = el => { const t = T(el.dataset.id); t.recur = el.value ? { every: el.value, until: addD(TODAY, 180) } : null; audit('update', 'task', t.key, '', 'recurrence ' + (el.value || 'none')); commit(); toast(el.value ? `Repeats ${el.value}. A new copy appears when this one is done.` : 'Recurrence removed.'); };
function spawnNext(t) {
  if (!t.recur) return; const step = { daily: 1, weekly: 7, monthly: 30 }[t.recur.every] || 7; const nd = addD(t.due || TODAY, step); if (nd > t.recur.until) return;
  const n = newTaskRecord({ ...t, id: undefined, key: undefined, status: 'todo', start: t.start ? addD(t.start, step) : null, due: nd, completedAt: null, completedBy: null, checklist: t.checklist.map(c => ({ id: uid('c'), t: c.t, done: false })), remaining: t.est, created: TODAY, deps: [] });
  t.recur = null; audit('recur', 'task', n.key, t.key, n.key, 'Recurring task generated'); notify(n.assignee, `${n.key} (recurring) is scheduled for ${fmtD(nd)}`, 'tasks');
}
ACT.shiftSucc = el => { const t = T(el.dataset.id), shifted = new Set(), log = []; enforceSuccessors(t, shifted, log); audit('reschedule', 'task', t.key, '', 'Shifted successors: ' + log.join(', '), 'Resolve schedule conflict'); commit(); toast(`${shifted.size} downstream task${shifted.size === 1 ? '' : 's'} moved.`, 'good'); };
ACT.ckToggle = el => { const t = T(el.dataset.id), c = t.checklist.find(x => x.id === el.dataset.c); if (!canEditTask(t)) return toast('You cannot change this checklist.', 'bad'); c.done = el.checked; audit('check', 'task', t.key, '', `${c.t}: ${c.done ? 'done' : 'open'}`); commit(); };
ACT.ckDel = el => { const t = T(el.dataset.id); t.checklist = t.checklist.filter(c => c.id !== el.dataset.c); commit(); };
ACT.depDel = el => { const t = T(el.dataset.id); t.deps = t.deps.filter(d => d.id !== el.dataset.d); clearMemo(); audit('unlink', 'task', t.key, T(el.dataset.d).key, ''); commit(); };
ACT.attachFile = el => openForm({ title: 'Attach a file', fields: [{ k: 'file', label: 'File', type: 'file', req: true }, { k: 'cat', label: 'Category', type: 'select', opts: DOC_CATS.map(c => [c, c]), v: 'Evidence' }], onSubmit: v => { if (!v.file) return 'Choose a file.'; if (/\.(exe|bat|cmd|vbs|scr|msi)$/i.test(v.file.name)) return 'This file type is blocked for safety.'; const t = T(el.dataset.id); DB.files.push({ id: uid('f'), projectId: t.projectId, entity: 'task', refId: t.id, name: v.file.name, type: v.file.type, size: v.file.size, by: S.uid, at: nowISO(), cat: v.cat, version: 1, history: [{ v: 1, at: TODAY, by: S.uid }], status: 'draft' }); audit('attach', 'task', t.key, '', v.file.name); commit(); toast('File attached.', 'good'); } });
document.addEventListener('submit', e => {
  const d = e.target.dataset || {};
  if (d.ck) { e.preventDefault(); const i = $('input', e.target), v = i.value.trim(); if (!v) return; const t = T(d.ck); t.checklist.push({ id: uid('c'), t: v, done: false }); commit(); setTimeout(() => { const x = $('#ckadd'); x && x.focus(); }, 20); }
  if (d.sub) { e.preventDefault(); const i = $('input', e.target), v = i.value.trim(); if (!v) return; const t = T(d.sub); const n = newTaskRecord({ projectId: t.projectId, parentId: t.id, title: v, assignee: t.assignee, start: t.start, due: t.due, priority: t.priority, sprintId: t.sprintId, phase: t.phase, type: 'task' }); audit('create', 'task', n.key, '', `Subtask of ${t.key}`); commit(); toast(`${n.key} added.`, 'good'); setTimeout(() => { const x = $('#subadd'); x && x.focus(); }, 20); }
  if (d.dep) {
    e.preventDefault(); const t = T(d.dep), type = $('#depT', e.target).value, pid = $('#depP', e.target).value; if (!pid) return toast('Choose a task to link.', 'warn');
    if (['related', 'duplicate'].includes(type)) { (t.rels ||= []).push({ id: pid, type }); audit('link', 'task', t.key, '', `${type} ${T(pid).key}`); return commit(); }
    if (wouldCycle(t.id, pid)) return toast('That link would create a circular dependency, so it was blocked.', 'bad');
    if (t.deps.some(x => x.id === pid)) return toast('Already linked.', 'warn');
    t.deps.push({ id: pid, type }); clearMemo(); audit('link', 'task', t.key, '', `${type} after ${T(pid).key}`); commit(); toast('Dependency added.', 'good');
  }
});
