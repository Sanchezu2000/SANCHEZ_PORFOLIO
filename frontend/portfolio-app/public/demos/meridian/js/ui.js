/* Meridian · UI toolkit */
const ICON = {
  home: 'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z', grid: 'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z',
  briefcase: 'M3 8h18v12H3zM8 8V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v3M3 13h18', check: 'M4 12l5 5L20 6',
  checksq: 'M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h11', kanban: 'M4 4h4v16H4zM10 4h4v10h-4zM16 4h4v13h-4z',
  calendar: 'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4', clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2',
  users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1M17 3.5a4 4 0 0 1 0 7.5M22 21v-1a6 6 0 0 0-4-5.6',
  gantt: 'M3 5h9M7 10h11M5 15h8M10 20h10', layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5', flag: 'M5 21V4M5 4h12l-2 4 2 4H5',
  alert: 'M12 3l10 18H2zM12 10v5M12 18v.01', shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
  wallet: 'M3 7h16a2 2 0 0 1 2 2v10H5a2 2 0 0 1-2-2zM3 7V6a2 2 0 0 1 2-2h12M16 14h2', receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  bars: 'M5 20V10M12 20V4M19 20v-7', sliders: 'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5', bell: 'M6 9a6 6 0 0 1 12 0c0 6 3 7 3 8H3c0-1 3-2 3-8zM10 21h4',
  plus: 'M12 5v14M5 12h14', x: 'M6 6l12 12M18 6L6 18', chevR: 'M9 6l6 6-6 6', chevD: 'M6 9l6 6 6-6', filter: 'M3 5h18l-7 8v6l-4 2v-8z',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  clip: 'M21 11l-9 9a5 5 0 0 1-7-7l9-9a3.5 3.5 0 0 1 5 5l-9 9a2 2 0 0 1-3-3l8-8', msg: 'M4 4h16v12H8l-4 4z',
  send: 'M22 2L11 13M22 2l-7 20-4-9-9-4z', trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14', edit: 'M4 20h4L20 8l-4-4L4 16zM14 6l4 4',
  play: 'M7 4l13 8-13 8z', pause: 'M7 4h3v16H7zM14 4h3v16h-3z', copy: 'M9 9h11v11H9zM5 15V4h11',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5',
  moon: 'M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z', activity: 'M3 12h4l3-8 4 16 3-8h4', zap: 'M13 2L4 14h7l-1 8 9-12h-7z',
  lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  target: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', trend: 'M3 17l6-6 4 4 8-8M15 7h6v6',
  inbox: 'M3 13l3-9h12l3 9v7H3zM3 13h5l1 3h6l1-3h5', list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01', undo: 'M3 8v5h5M3 13a9 9 0 1 0 3-6.7',
  menu: 'M4 6h16M4 12h16M4 18h16', flow: 'M5 4h6v5H5zM13 15h6v5h-6zM8 9v3a2 2 0 0 0 2 2h3', git: 'M6 3v12M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 9a9 9 0 0 1-9 9',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z', user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21v-1a7 7 0 0 1 16 0v1',
  logout: 'M9 21H5V3h4M16 17l5-5-5-5M21 12H9', dollar: 'M12 3v18M16 7H10a3 3 0 0 0 0 6h4a3 3 0 0 1 0 6H8', map: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14',
  repeat: 'M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3', file: 'M6 3h8l5 5v13H6zM14 3v5h5', book: 'M4 4h7a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H4zM20 4h-7a3 3 0 0 0-3 3',
};
const ico = (n, sz = 18) => `<svg class="ico" width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[n] || ''}"/></svg>`;

/* ---------- Atoms ---------- */
const avatar = (id, sz = 26) => { const u = U(id); if (!u) return `<span class="av" style="--s:${sz}px;--h:210"></span>`; return `<span class="av" style="--s:${sz}px;--h:${hashN(u.id) % 360}" title="${esc(u.name)}">${initials(u.name)}</span>`; };
const avatars = (ids, max = 4, sz = 24) => `<span class="avs">${ids.slice(0, max).map(i => avatar(i, sz)).join('')}${ids.length > max ? `<span class="av more" style="--s:${sz}px">+${ids.length - max}</span>` : ''}</span>`;
const pill = (t, cls = '') => `<span class="pill ${cls}">${esc(t)}</span>`;
const statusPill = id => `<span class="pill st" style="--c:${ST(id).color}"><i></i>${esc(ST(id).name)}</span>`;
const prioTag = id => `<span class="prio" style="--c:${PR(id).color}" title="${PR(id).name} priority"><i></i>${PR(id).name}</span>`;
const HCLASS = { G: 'good', A: 'warn', R: 'bad' };
const healthPill = (h, label = true) => `<span class="hl ${HCLASS[h]}" title="${HEALTH_LABEL[h]}"><i></i>${label ? HEALTH_LABEL[h] : ''}</span>`;
const bar = (p, cls = '') => `<span class="bar ${cls}"><i style="width:${clamp(p, 0, 100)}%"></i></span>`;
const empty = (title, sub = '', action = '') => `<div class="empty"><div class="empty-mark">${ico('layers', 22)}</div><h4>${esc(title)}</h4><p>${esc(sub)}</p>${action}</div>`;
const kbd = t => `<kbd>${esc(t)}</kbd>`;
const tagList = tags => (tags || []).map(t => `<span class="tag">${esc(t)}</span>`).join('');
const btn = (label, act, o = {}) => `<button class="btn ${o.cls || ''}" data-act="${act}" ${Object.entries(o.data || {}).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ')} ${o.title ? `title="${esc(o.title)}"` : ''}>${o.icon ? ico(o.icon, 16) : ''}${label ? `<span>${esc(label)}</span>` : ''}</button>`;
const sel = (id, opts, val, attr = '') => `<select class="inp" id="${id}" ${attr}>${opts.map(([v, l]) => `<option value="${esc(v)}" ${String(v) === String(val) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
const tile = (label, value, sub = '', tone = '', extra = '') => `<div class="tile ${tone}"><div class="tile-l">${esc(label)}</div><div class="tile-v">${value}</div>${sub ? `<div class="tile-s">${sub}</div>` : ''}${extra}</div>`;
const sectionHead = (title, right = '') => `<div class="sh"><h3>${esc(title)}</h3><div class="sh-r">${right}</div></div>`;
const dueLabel = t => { if (!t.due) return '<span class="muted">No date</span>'; const d = diffD(t.due, TODAY); const late = isOpen(t) && d < 0; return `<span class="due ${late ? 'late' : d <= 2 && isOpen(t) ? 'soon' : ''}">${fmtD(t.due)}${late ? ` · ${-d}d late` : ''}</span>`; };

/* ---------- Overlay roots ---------- */
function showModal(html, wide = false) { const m = $('#modal'); m.innerHTML = `<div class="ov" data-act="closeModalBg"><div class="dlg ${wide ? 'wide' : ''}" role="dialog" aria-modal="true">${html}</div></div>`; const f = $('input,select,textarea', m); if (f) setTimeout(() => f.focus(), 30); }
function closeModal() { $('#modal').innerHTML = ''; }
function toast(msg, type = 'info') {
  const el = document.createElement('div'); el.className = 'toast ' + type; el.setAttribute('role', 'status'); el.innerHTML = `<span>${esc(msg)}</span>`;
  $('#toasts').appendChild(el); setTimeout(() => el.classList.add('out'), 3600); setTimeout(() => el.remove(), 4000);
}

/* ---------- Forms ---------- */
function fieldHTML(f) {
  const v = f.v ?? '', id = 'ff_' + f.k, span = f.span === 2 ? 'span2' : '';
  let ctl;
  if (f.type === 'textarea') ctl = `<textarea class="inp" id="${id}" name="${f.k}" rows="${f.rows || 3}" ${f.req ? 'required' : ''} placeholder="${esc(f.ph || '')}">${esc(v)}</textarea>`;
  else if (f.type === 'select') ctl = `<select class="inp" id="${id}" name="${f.k}" ${f.req ? 'required' : ''}>${f.opts.map(o => { const [ov, ol] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(ov)}" ${String(ov) === String(v) ? 'selected' : ''}>${esc(ol)}</option>`; }).join('')}</select>`;
  else if (f.type === 'check') ctl = `<label class="chk"><input type="checkbox" id="${id}" name="${f.k}" ${v ? 'checked' : ''}><span>${esc(f.text || f.label)}</span></label>`;
  else if (f.type === 'file') ctl = `<input class="inp" type="file" id="${id}" name="${f.k}">`;
  else ctl = `<input class="inp" id="${id}" name="${f.k}" type="${f.type || 'text'}" value="${esc(v)}" ${f.req ? 'required' : ''} ${f.step ? `step="${f.step}"` : ''} ${f.min != null ? `min="${f.min}"` : ''} ${f.max != null ? `max="${f.max}"` : ''} placeholder="${esc(f.ph || '')}">`;
  return `<div class="fld ${span}">${f.type === 'check' ? '' : `<label for="${id}">${esc(f.label)}${f.req ? ' <b>*</b>' : ''}</label>`}${ctl}${f.hint ? `<small>${esc(f.hint)}</small>` : ''}</div>`;
}
let FORM_CB = null;
function openForm(o) {
  FORM_CB = o.onSubmit;
  showModal(`<form id="mform" novalidate><header class="dlg-h"><div><h3>${esc(o.title)}</h3>${o.sub ? `<p>${esc(o.sub)}</p>` : ''}</div><button type="button" class="icon-btn" data-act="closeModal" aria-label="Close">${ico('x')}</button></header>
  <div class="dlg-b"><div class="fgrid">${o.fields.map(fieldHTML).join('')}</div><div class="ferr" id="ferr" role="alert"></div></div>
  <footer class="dlg-f"><button type="button" class="btn ghost" data-act="closeModal">Cancel</button><button type="submit" class="btn ${o.danger ? 'danger' : 'primary'}">${esc(o.submit || 'Save')}</button></footer></form>`, o.wide);
}
document.addEventListener('submit', e => {
  if (e.target.id !== 'mform') return; e.preventDefault();
  const form = e.target, vals = {}; let bad = null;
  $$('input,select,textarea', form).forEach(el => {
    if (!el.name) return;
    if (el.type === 'checkbox') vals[el.name] = el.checked; else if (el.type === 'number') vals[el.name] = el.value === '' ? null : +el.value; else if (el.type === 'file') vals[el.name] = el.files[0] || null; else vals[el.name] = el.value.trim();
    if (el.required && (el.value.trim() === '') && !bad) bad = el;
  });
  if (bad) { $('#ferr').textContent = 'Fill in the required fields marked *.'; bad.focus(); return; }
  const r = FORM_CB && FORM_CB(vals);
  if (typeof r === 'string') { $('#ferr').textContent = r; return; }
  if (r !== false) closeModal();
});
function confirmBox(title, msg, onYes, label = 'Confirm', danger = false) {
  FORM_CB = () => { onYes(); };
  showModal(`<form id="mform"><header class="dlg-h"><div><h3>${esc(title)}</h3></div></header><div class="dlg-b"><p class="lead">${esc(msg)}</p></div><footer class="dlg-f"><button type="button" class="btn ghost" data-act="closeModal">Cancel</button><button type="submit" class="btn ${danger ? 'danger' : 'primary'}">${esc(label)}</button></footer></form>`);
}
const userOpts = (ids, blank) => (blank ? [['', blank]] : []).concat((ids || DB.users.filter(u => u.active).map(u => u.id)).map(i => [i, uname(i)]));
const projectOpts = (list = visibleProjects(false)) => list.map(p => [p.id, `${p.code} · ${p.name}`]);

/* ---------- Charts ---------- */
function spark(vals, w = 120, h = 34, color = 'var(--accent)') {
  if (!vals.length) return '';
  const mn = Math.min(...vals), mx = Math.max(...vals), r = mx - mn || 1, st = w / Math.max(1, vals.length - 1);
  const pts = vals.map((v, i) => [i * st, h - 3 - (v - mn) / r * (h - 8)]);
  const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');
  const last = pts[pts.length - 1];
  return `<svg class="spark" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="${d}L${w} ${h}L0 ${h}Z" fill="${color}" opacity=".12"/><path d="${d}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linejoin="round"/><circle cx="${last[0]}" cy="${last[1]}" r="3" fill="${color}"/></svg>`;
}
function donut(segs, size = 132, centerTop = '', centerBot = '') {
  const tot = sum(segs.map(s => s.v)) || 1, r = size / 2 - 11, c = 2 * Math.PI * r; let off = 0;
  const arcs = segs.filter(s => s.v > 0).map(s => { const len = s.v / tot * c; const a = `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${s.color}" stroke-width="14" stroke-dasharray="${Math.max(0, len - 2)} ${c - Math.max(0, len - 2)}" stroke-dashoffset="${-off}" transform="rotate(-90 ${size / 2} ${size / 2})"><title>${esc(s.label)}: ${s.v}</title></circle>`; off += len; return a; }).join('');
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--line-2)" stroke-width="14"/>${arcs}<text x="50%" y="${centerBot ? '47%' : '53%'}" text-anchor="middle" class="d-top">${centerTop}</text>${centerBot ? `<text x="50%" y="63%" text-anchor="middle" class="d-bot">${centerBot}</text>` : ''}</svg>`;
}
function lineChart({ series, labels, w = 560, h = 220, unit = '', today = null }) {
  const m = { l: 36, r: 12, t: 12, b: 26 }, iw = w - m.l - m.r, ih = h - m.t - m.b;
  const all = series.flatMap(s => s.pts.filter(p => p != null)), mx = Math.max(1, ...all), n = labels.length;
  const x = i => m.l + (n > 1 ? i / (n - 1) : .5) * iw, y = v => m.t + ih - v / mx * ih;
  const ticks = 4; let g = '';
  for (let i = 0; i <= ticks; i++) { const v = mx * i / ticks; g += `<line x1="${m.l}" x2="${w - m.r}" y1="${y(v)}" y2="${y(v)}" class="gl"/><text x="${m.l - 6}" y="${y(v) + 4}" text-anchor="end" class="ax">${num(v, 0)}</text>`; }
  const step = Math.ceil(n / 7); labels.forEach((l, i) => { if (i % step === 0 || i === n - 1) g += `<text x="${x(i)}" y="${h - 8}" text-anchor="middle" class="ax">${esc(l)}</text>`; });
  let tl = ''; if (today != null && today >= 0 && today < n) tl = `<line x1="${x(today)}" x2="${x(today)}" y1="${m.t}" y2="${m.t + ih}" class="today-l"/>`;
  const paths = series.map(s => {
    let d = '', pen = false; s.pts.forEach((p, i) => { if (p == null) { pen = false; return; } d += `${pen ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p).toFixed(1)}`; pen = true; });
    const lastI = s.pts.map((p, i) => (p != null ? i : -1)).reduce((a, b) => Math.max(a, b), -1);
    return `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="${s.dash ? 1.6 : 2.4}" ${s.dash ? 'stroke-dasharray="5 4"' : ''} stroke-linejoin="round" stroke-linecap="round"/>${!s.dash && lastI >= 0 ? `<circle cx="${x(lastI)}" cy="${y(s.pts[lastI])}" r="3.6" fill="${s.color}"/>` : ''}`;
  }).join('');
  return `<svg class="chart" viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="${esc(unit)} chart">${g}${tl}${paths}</svg>`;
}
function barsV(items, h = 140, color = 'var(--accent)') {
  const mx = Math.max(1, ...items.flatMap(i => [i.a, i.b || 0])), w = 100 / items.length;
  return `<div class="vbars" style="height:${h}px">${items.map(i => `<div class="vb" style="width:${w}%" title="${esc(i.label)}: ${i.a}${i.b != null ? ' / ' + i.b : ''}"><div class="vb-col">${i.b != null ? `<i class="ghost" style="height:${i.b / mx * 100}%"></i>` : ''}<i style="height:${i.a / mx * 100}%;background:${i.color || color}"></i></div><span>${esc(i.label)}</span></div>`).join('')}</div>`;
}

/* ---------- Events ---------- */
const ACT = {};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  const inMenu = e.target.closest('[data-menu]');
  if (S.menu && !inMenu && !(el && el.dataset.act === 'menu')) { S.menu = null; if (!el) render(); }
  if (!el) return;
  if (el.dataset.act === 'closeModalBg') { if (e.target === el) closeModal(); return; }
  const fn = ACT[el.dataset.act]; if (fn) { e.preventDefault(); fn(el, e); } else console.warn('No action', el.dataset.act);
});
document.addEventListener('change', e => { const el = e.target.closest('[data-change]'); if (el && ACT[el.dataset.change]) ACT[el.dataset.change](el, e); });
document.addEventListener('input', e => {
  const el = e.target;
  if (el.dataset && el.dataset.input && ACT[el.dataset.input]) ACT[el.dataset.input](el, e);
});
document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); ACT.openCmdk(); return; }
  if (e.key === 'Escape') { if (S.cmdk) { S.cmdk = false; renderCmdk(); } else if ($('#modal').innerHTML) closeModal(); else if (S.taskId) { S.taskId = null; renderDrawer(); } else if (S.menu) { S.menu = null; render(); } }
});
ACT.closeModal = closeModal;
