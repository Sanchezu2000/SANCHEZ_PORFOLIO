/* Aurum – Finance & Expense Management (interactive demo, runs fully in the browser on sample data) */
(function () {
  'use strict';
  var KEY = 'aurum.demo.v1', $ = function (s, r) { return (r || document).querySelector(s); };
  var ICON = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    trend: '<path d="M3 17l6-6 4 4 8-9"/><path d="M15 6h6v6"/>',
    doc: '<path d="M7 3h8l4 4v14H7z"/><path d="M15 3v4h4M10 12h6M10 16h6"/>',
    down: '<path d="M12 4v12m0 0l-5-5m5 5l5-5M5 20h14"/>',
    up: '<path d="M12 20V8m0 0l-5 5m5-5l5 5M5 4h14"/>',
    repeat: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 013-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 01-3 3H3"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20"/>',
    pie: '<circle cx="12" cy="12" r="9"/><path d="M12 3v9l6.4 6.4"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    bars: '<path d="M5 20V10M12 20V4M19 20v-7"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    wallet: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16 14.5h2"/>'
  };
  var svg = function (n) { return '<svg class="i" viewBox="0 0 24 24">' + ICON[n] + '</svg>'; };

  var NAV = [
    ['OVERVIEW', [['dashboard', 'Dashboard', 'grid'], ['cashflow', 'Cash flow', 'trend']]],
    ['MONEY OUT', [['expenses', 'Expenses', 'doc'], ['payable', 'Accounts payable', 'down'], ['recurring', 'Recurring', 'repeat']]],
    ['MONEY IN', [['receivable', 'Accounts receivable', 'up'], ['invoices', 'Invoices', 'doc'], ['payments', 'Payments', 'card']]],
    ['CONTROL', [['budgets', 'Budgets', 'pie'], ['approvals', 'Approvals', 'check'], ['reports', 'Reports', 'bars'], ['audit', 'Audit log', 'clock']]]
  ];
  var TITLES = {
    dashboard: ['Dashboard', 'Welcome back, Raquel — here’s your financial position.'], cashflow: ['Cash flow', 'Inflow vs outflow across 2026.'],
    expenses: ['Expenses', 'Every submission, with its approval status.'], payable: ['Accounts payable', 'Bills you owe suppliers.'], recurring: ['Recurring', 'Scheduled expenses that post automatically.'],
    receivable: ['Accounts receivable', 'What customers owe you.'], invoices: ['Invoices', 'Issued to customers.'], payments: ['Payments', 'Money in and out.'],
    budgets: ['Budgets', 'Spend against budget this period.'], approvals: ['Approvals', 'Expenses waiting for a decision.'], reports: ['Reports', 'Summaries you can export.'], audit: ['Audit log', 'Every action is recorded and cannot be deleted.']
  };
  var CATCOL = { Marketing: '#ec4899', Software: '#14b8a6', Utilities: '#0d9488', Office: '#64748b', Travel: '#f59e0b' };

  /* ---------------- seed ---------------- */
  function seed() {
    return {
      cash: 21600000, role: 'Approver', theme: 'light', nextExp: 1047, nextPay: 9, nextAud: 12,
      inflow: [2600000, 2900000, 2700000, 3300000, 3500000, 3200000, 3800000, 3550000, 4100000, 4300000, 3950000, 3800000],
      outflow: [1450000, 1520000, 1810000, 2050000, 2200000, 2150000, 2480000, 2390000, 2780000, 3050000, 3772064, 3600000],
      expenses: [
        { id: 'EXP-1046', vendor: 'CCCC', cat: 'Software', date: '2026-12-22', status: 'Rejected', amt: 1200000000, by: 'Vincent L.', note: 'Duplicate of an existing licence.' },
        { id: 'EXP-1045', vendor: 'Amazon Web Services', cat: 'Software', date: '2026-12-21', status: 'Pending', amt: 84200, by: 'Mika T.', note: 'December cloud usage.' },
        { id: 'EXP-1044', vendor: 'Meta Ads', cat: 'Marketing', date: '2026-12-19', status: 'Approved', amt: 215000, by: 'Vincent L.', note: 'Holiday campaign.' },
        { id: 'EXP-1043', vendor: 'Google Workspace', cat: 'Software', date: '2026-12-18', status: 'Approved', amt: 38400, by: 'Mika T.', note: 'Seats renewal.' },
        { id: 'EXP-1042', vendor: 'Meralco', cat: 'Utilities', date: '2026-12-15', status: 'Approved', amt: 96300, by: 'Admin Ops', note: 'Electricity.' },
        { id: 'EXP-1041', vendor: 'PLDT Fiber', cat: 'Utilities', date: '2026-12-14', status: 'Approved', amt: 18900, by: 'Admin Ops', note: 'Internet.' },
        { id: 'EXP-1040', vendor: 'National Bookstore', cat: 'Office', date: '2026-12-12', status: 'Approved', amt: 42600, by: 'Mika T.', note: 'Office supplies.' },
        { id: 'EXP-1039', vendor: 'HubSpot', cat: 'Marketing', date: '2026-12-08', status: 'Approved', amt: 137000, by: 'Vincent L.', note: 'CRM annual plan.' }
      ],
      bills: [
        { id: 'BILL-310', vendor: 'Ayala Land Offices', due: '2026-12-15', amt: 340000, status: 'Open', ref: 'Office lease – December' },
        { id: 'BILL-309', vendor: 'Microsoft Azure', due: '2026-12-09', amt: 187000, status: 'Open', ref: 'Azure consumption' },
        { id: 'BILL-311', vendor: 'Sun Life Insurance', due: '2027-01-10', amt: 400000, status: 'Open', ref: 'Group insurance premium' },
        { id: 'BILL-312', vendor: 'Globe Telecom', due: '2027-01-05', amt: 96350, status: 'Open', ref: 'Postpaid plans' },
        { id: 'BILL-313', vendor: 'PLDT Enterprise', due: '2027-01-08', amt: 105000, status: 'Open', ref: 'Leased line' },
        { id: 'BILL-298', vendor: 'Meralco', due: '2026-11-15', amt: 91200, status: 'Paid', ref: 'Electricity – November' }
      ],
      invoices: [
        { id: 'INV-2051', cust: 'Northwind Traders', due: '2027-01-12', amt: 1250000, status: 'Open' },
        { id: 'INV-2050', cust: 'Contoso Retail', due: '2026-12-30', amt: 867600, status: 'Open' },
        { id: 'INV-2049', cust: 'Fabrikam Inc.', due: '2027-01-20', amt: 500000, status: 'Open' },
        { id: 'INV-2046', cust: 'Globex Corporation', due: '2026-12-05', amt: 980000, status: 'Paid' },
        { id: 'INV-2041', cust: 'Initech', due: '2026-11-28', amt: 1420000, status: 'Paid' },
        { id: 'INV-2037', cust: 'Umbrella Logistics', due: '2026-11-14', amt: 640000, status: 'Paid' }
      ],
      recurring: [
        { name: 'Amazon Web Services', cat: 'Software', amt: 84200, freq: 'Monthly', next: '2027-01-21' }, { name: 'Google Workspace', cat: 'Software', amt: 38400, freq: 'Monthly', next: '2027-01-18' },
        { name: 'Meralco', cat: 'Utilities', amt: 96300, freq: 'Monthly', next: '2027-01-15' }, { name: 'PLDT Fiber', cat: 'Utilities', amt: 18900, freq: 'Monthly', next: '2027-01-14' },
        { name: 'Meta Ads', cat: 'Marketing', amt: 215000, freq: 'Monthly', next: '2027-01-19' }, { name: 'HubSpot', cat: 'Marketing', amt: 137000, freq: 'Yearly', next: '2027-12-08' }
      ],
      payments: [
        { id: 'PAY-0008', dir: 'In', party: 'Globex Corporation', ref: 'INV-2046', date: '2026-12-05', amt: 980000 },
        { id: 'PAY-0007', dir: 'Out', party: 'Meralco', ref: 'EXP-1042', date: '2026-12-15', amt: 96300 },
        { id: 'PAY-0006', dir: 'Out', party: 'PLDT Fiber', ref: 'EXP-1041', date: '2026-12-14', amt: 18900 },
        { id: 'PAY-0005', dir: 'In', party: 'Initech', ref: 'INV-2041', date: '2026-11-28', amt: 1420000 },
        { id: 'PAY-0004', dir: 'Out', party: 'Meralco', ref: 'BILL-298', date: '2026-11-15', amt: 91200 },
        { id: 'PAY-0003', dir: 'In', party: 'Umbrella Logistics', ref: 'INV-2037', date: '2026-11-14', amt: 640000 }
      ],
      budgets: [{ cat: 'Marketing', budget: 400000 }, { cat: 'Software', budget: 150000 }, { cat: 'Utilities', budget: 120000 }, { cat: 'Office', budget: 60000 }, { cat: 'Travel', budget: 80000 }],
      audit: [
        { id: 11, who: 'Vincent L.', act: 'Submitted', ent: 'EXP-1046', at: '2026-12-22T09:12:00' }, { id: 10, who: 'Raquel Sanchez', act: 'Rejected', ent: 'EXP-1046', at: '2026-12-22T10:40:00', note: 'Duplicate of an existing licence.' },
        { id: 9, who: 'Mika T.', act: 'Submitted', ent: 'EXP-1045', at: '2026-12-21T14:05:00' }, { id: 8, who: 'Raquel Sanchez', act: 'Approved', ent: 'EXP-1044', at: '2026-12-19T16:20:00' },
        { id: 7, who: 'Raquel Sanchez', act: 'Approved', ent: 'EXP-1043', at: '2026-12-18T11:02:00' }, { id: 6, who: 'System', act: 'Recurring posted', ent: 'Meralco', at: '2026-12-15T06:00:00' },
        { id: 5, who: 'Raquel Sanchez', act: 'Approved', ent: 'EXP-1042', at: '2026-12-15T09:31:00' }, { id: 4, who: 'Finance Bot', act: 'Bill overdue', ent: 'BILL-310', at: '2026-12-16T00:05:00' },
        { id: 3, who: 'Finance Bot', act: 'Bill overdue', ent: 'BILL-309', at: '2026-12-10T00:05:00' }, { id: 2, who: 'Raquel Sanchez', act: 'Recorded payment', ent: 'PAY-0008', at: '2026-12-05T13:44:00' }, { id: 1, who: 'Raquel Sanchez', act: 'Signed in', ent: 'Aurum', at: '2026-12-01T08:02:00' }
      ]
    };
  }
  var S; try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; } if (!S) S = seed();
  var save = function () { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  var route = 'dashboard', tab = 'all', Q = '';

  /* ---------------- helpers ---------------- */
  var php = function (n) { return '₱' + Math.round(n).toLocaleString('en-US'); };
  var fmtDate = function (d) { var x = new Date(d.length === 10 ? d + 'T00:00:00' : d); return x.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); };
  var fmtDT = function (d) { var x = new Date(d); return x.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var TODAY = '2026-12-23';
  var isOverdue = function (b) { return b.status === 'Open' && b.due < TODAY; };
  var tint = function (s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360; return 'background:hsl(' + h + ' 70% 92%);color:hsl(' + h + ' 55% 32%)'; };
  var vend = function (n, sub) { return '<div class="vend"><i style="' + tint(n) + '">' + esc(n[0]) + '</i><div><b>' + esc(n) + '</b>' + (sub ? '<div class="mono">' + esc(sub) + '</div>' : '') + '</div></div>'; };
  var statusChip = function (s) { var m = { Approved: 'g', Paid: 'g', Pending: 'a', Open: 'b', Rejected: 'r', Overdue: 'r', Active: 'g', In: 'g', Out: 'k' }; return '<span class="chip dot ' + (m[s] || '') + '">' + s + '</span>'; };
  var match = function (o) { return !Q || JSON.stringify(o).toLowerCase().indexOf(Q.toLowerCase()) > -1; };
  var sum = function (a, f) { return a.reduce(function (t, x) { return t + f(x); }, 0); };
  function toast(t) { var e = document.createElement('div'); e.className = 'toast'; e.textContent = t; $('#toasts').appendChild(e); setTimeout(function () { e.remove(); }, 3200); }
  function log(act, ent, note) { S.audit.unshift({ id: S.nextAud++, who: 'Raquel Sanchez', act: act, ent: ent, at: new Date().toISOString(), note: note }); }
  var spendByCat = function () { var m = {}; S.expenses.forEach(function (e) { if (e.status !== 'Rejected') m[e.cat] = (m[e.cat] || 0) + e.amt; }); return m; };
  var pending = function () { return S.expenses.filter(function (e) { return e.status === 'Pending'; }); };

  /* ---------------- charts ---------------- */
  function barChart(a, b, h) {
    var W = 760, H = h || 300, L = 44, B = 28, T = 10, max = 5000000, step = 1000000, M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], o = '';
    for (var g = 0; g <= 5; g++) { var y = H - B - (H - B - T) * g / 5; o += '<line x1="' + L + '" x2="' + W + '" y1="' + y + '" y2="' + y + '" stroke="var(--line)"/><text x="' + (L - 8) + '" y="' + (y + 4) + '" text-anchor="end" font-size="11" fill="var(--mute)">' + g + 'M</text>'; }
    var cw = (W - L) / 12, bw = Math.min(26, cw / 2.6);
    for (var i = 0; i < 12; i++) {
      var x = L + cw * i + cw / 2, ha = (H - B - T) * a[i] / max, hb = (H - B - T) * b[i] / max;
      o += '<rect x="' + (x - bw - 1) + '" y="' + (H - B - ha) + '" width="' + bw + '" height="' + ha + '" rx="3" fill="#6d28d9"><title>' + M[i] + ' inflow ' + php(a[i]) + '</title></rect><rect x="' + (x + 1) + '" y="' + (H - B - hb) + '" width="' + bw + '" height="' + hb + '" rx="3" fill="#14b8a6"><title>' + M[i] + ' outflow ' + php(b[i]) + '</title></rect><text x="' + x + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11.5" fill="var(--mute)">' + M[i] + '</text>';
    }
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto">' + o + '</svg>';
  }
  function donut(map, size) {
    var cats = Object.keys(map).filter(function (k) { return map[k] > 0; }), tot = sum(cats, function (k) { return map[k]; }), r = 54, c = 2 * Math.PI * r, off = 0, o = '';
    cats.forEach(function (k) { var len = c * map[k] / tot; o += '<circle r="' + r + '" cx="70" cy="70" fill="none" stroke="' + (CATCOL[k] || '#999') + '" stroke-width="22" stroke-dasharray="' + len + ' ' + (c - len) + '" stroke-dashoffset="' + (-off) + '" transform="rotate(-90 70 70)"><title>' + k + ' ' + php(map[k]) + '</title></circle>'; off += len; });
    var comp = tot >= 1e6 ? (tot / 1e6).toFixed(1) + 'M' : (tot / 1e3).toFixed(1) + 'K';
    return '<svg viewBox="0 0 140 140" style="width:' + (size || 190) + 'px;height:' + (size || 190) + 'px">' + o + '<text x="70" y="66" text-anchor="middle" font-size="8" fill="var(--mute)">Total</text><text x="70" y="82" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">₱' + comp + '</text></svg>';
  }
  function spark(pts, col) {
    var mn = Math.min.apply(0, pts), mx = Math.max.apply(0, pts), w = 96, h = 34, d = pts.map(function (p, i) { return (i ? 'L' : 'M') + (i * w / (pts.length - 1)) + ' ' + (h - (p - mn) / (mx - mn || 1) * (h - 4) - 2); }).join('');
    return '<svg class="spark" viewBox="0 0 ' + w + ' ' + h + '" style="width:' + w + 'px;height:' + h + 'px"><path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="2" stroke-linejoin="round"/></svg>';
  }
  var legend = function (m) { return '<div class="legend">' + Object.keys(m).filter(function (k) { return m[k] > 0; }).map(function (k) { return '<span style="--c:' + (CATCOL[k] || '#999') + '">' + k + '</span>'; }).join('') + '</div>'; };

  /* ---------------- views ---------------- */
  var V = {};
  V.dashboard = function () {
    var rec = sum(S.invoices.filter(function (i) { return i.status === 'Open'; }), function (i) { return i.amt; }),
      pay = sum(S.bills.filter(function (b) { return b.status === 'Open'; }), function (b) { return b.amt; }),
      net = S.inflow[11] - S.outflow[11], prev = S.inflow[10] - S.outflow[10], ch = ((net - prev) / prev * 100).toFixed(1),
      nOpen = S.invoices.filter(function (i) { return i.status === 'Open'; }).length, nOver = S.bills.filter(isOverdue).length, sp = spendByCat();
    var recent = S.expenses.slice(0, 4).map(function (e) { return '<tr class="hov"><td>' + vend(e.vendor, e.id + '  ·  ' + e.by) + '</td><td><span class="chip t dot">' + e.cat + '</span></td><td>' + fmtDate(e.date) + '</td><td>' + statusChip(e.status) + '</td><td class="r"><b>' + php(e.amt) + '</b></td></tr>'; }).join('');
    var attn = S.bills.filter(isOverdue).map(function (b) { return '<div class="attn"><div class="ic">' + svg('down') + '</div><div><b>' + esc(b.vendor) + '</b> bill overdue<br><small>' + php(b.amt) + ' · due ' + fmtDate(b.due) + '</small></div></div>'; }).join('') +
      (pending().length ? '<div class="attn"><div class="ic" style="background:#fef3c7;color:#b45309">' + svg('check') + '</div><div><b>' + pending().length + ' expense' + (pending().length > 1 ? 's' : '') + '</b> waiting for approval<br><small><a href="#/approvals" style="color:var(--pri2)">Review now</a></small></div></div>' : '');
    return '<div class="grid g4">' +
      '<div class="card kpi hero"><div class="lbl"><span class="ico">' + svg('wallet') + '</span>Cash balance</div><div class="val">' + php(S.cash) + '</div><span class="chip">▲ 8.2% vs last month</span>' + spark([4, 5, 4.6, 6, 5.8, 7, 8, 8.6], '#fff') + '</div>' +
      '<div class="card kpi"><div class="lbl"><span class="ico" style="background:#dcfce7;color:#15803d">' + svg('up') + '</span>Receivables</div><div class="val">' + php(rec) + '</div><span class="chip r dot">▼ ' + nOpen + ' invoices open</span>' + spark([2, 3, 2.6, 4, 3.4, 5, 4.4, 6], '#16a34a') + '</div>' +
      '<div class="card kpi"><div class="lbl"><span class="ico" style="background:#fee2e2;color:#b91c1c">' + svg('down') + '</span>Payables</div><div class="val">' + php(pay) + '</div><span class="chip r dot">▼ ' + nOver + ' overdue</span>' + spark([5, 3, 6, 2, 5, 3, 6, 4], '#e5484d') + '</div>' +
      '<div class="card kpi"><div class="lbl"><span class="ico">' + svg('trend') + '</span>Net income · Dec</div><div class="val">' + php(net) + '</div><span class="chip g dot">▲ ' + ch + '% vs Nov</span>' + spark([3, 5, 2, 6, 3, 7, 4, 6], '#5b21d6') + '</div></div>' +
      '<div class="grid g2" style="margin-top:16px"><div class="card"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><div><h3>Cash flow</h3><p class="sub">Inflow vs outflow · 2026</p></div><div class="legend"><span style="--c:#6d28d9">Inflow</span><span style="--c:#14b8a6">Outflow</span></div></div>' + barChart(S.inflow, S.outflow) + '</div>' +
      '<div class="card"><h3>Spend by category</h3><p class="sub">Approved &amp; pending, this period</p><div style="display:grid;place-items:center;margin:14px 0">' + donut(sp) + '</div>' + legend(sp) + '</div></div>' +
      '<div class="grid g2" style="margin-top:16px"><div class="card"><div style="display:flex;justify-content:space-between;align-items:center"><div><h3>Recent expenses</h3><p class="sub">Latest submissions</p></div><a class="btn sm" href="#/expenses">View all</a></div><div class="scroll"><table class="tbl"><tr><th>VENDOR</th><th>CATEGORY</th><th>DATE</th><th>STATUS</th><th class="r">AMOUNT</th></tr>' + recent + '</table></div></div>' +
      '<div class="card"><h3>Needs attention</h3><p class="sub">Action required</p><div style="margin-top:8px">' + (attn || '<div class="empty">All clear 🎉</div>') + '</div></div></div>';
  };
  V.cashflow = function () {
    var M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], ti = sum(S.inflow, function (x) { return x; }), to = sum(S.outflow, function (x) { return x; });
    var rows = M.map(function (m, i) { var n = S.inflow[i] - S.outflow[i]; return '<tr class="hov"><td><b>' + m + ' 2026</b></td><td class="r">' + php(S.inflow[i]) + '</td><td class="r">' + php(S.outflow[i]) + '</td><td class="r"><b style="color:' + (n >= 0 ? 'var(--green)' : 'var(--red)') + '">' + php(n) + '</b></td></tr>'; }).join('');
    return '<div class="grid g3"><div class="card kpi"><div class="lbl">Total inflow</div><div class="val">' + php(ti) + '</div></div><div class="card kpi"><div class="lbl">Total outflow</div><div class="val">' + php(to) + '</div></div><div class="card kpi"><div class="lbl">Net cash generated</div><div class="val" style="color:var(--green)">' + php(ti - to) + '</div></div></div>' +
      '<div class="card" style="margin-top:16px"><div class="legend" style="justify-content:flex-end"><span style="--c:#6d28d9">Inflow</span><span style="--c:#14b8a6">Outflow</span></div>' + barChart(S.inflow, S.outflow, 320) + '</div>' +
      '<div class="card" style="margin-top:16px"><h3>Monthly breakdown</h3><div class="scroll"><table class="tbl"><tr><th>MONTH</th><th class="r">INFLOW</th><th class="r">OUTFLOW</th><th class="r">NET</th></tr>' + rows + '</table></div></div>';
  };
  V.expenses = function () {
    var f = S.expenses.filter(function (e) { return (tab === 'all' || e.status === tab) && match(e); });
    var tabs = ['all', 'Pending', 'Approved', 'Rejected'].map(function (t) { return '<button class="' + (tab === t ? 'on' : '') + '" data-tab="' + t + '">' + (t === 'all' ? 'All' : t) + '</button>'; }).join('');
    var rows = f.map(function (e) { return '<tr class="hov"><td>' + vend(e.vendor, e.id + '  ·  ' + e.by) + '</td><td><span class="chip t dot">' + e.cat + '</span></td><td>' + fmtDate(e.date) + '</td><td>' + statusChip(e.status) + '</td><td class="r"><b>' + php(e.amt) + '</b></td></tr>'; }).join('');
    return '<div class="tabs">' + tabs + '</div><div class="card" style="padding:6px 8px"><div class="scroll"><table class="tbl" style="margin:0"><tr><th>VENDOR</th><th>CATEGORY</th><th>DATE</th><th>STATUS</th><th class="r">AMOUNT</th></tr>' + (rows || '<tr><td colspan="5" class="empty">No expenses match.</td></tr>') + '</table></div></div>';
  };
  V.payable = function () {
    var f = S.bills.filter(match), open = sum(S.bills.filter(function (b) { return b.status === 'Open'; }), function (b) { return b.amt; });
    var rows = f.map(function (b) { var st = isOverdue(b) ? 'Overdue' : b.status; return '<tr class="hov"><td>' + vend(b.vendor, b.id + '  ·  ' + b.ref) + '</td><td>' + fmtDate(b.due) + '</td><td>' + statusChip(st) + '</td><td class="r"><b>' + php(b.amt) + '</b></td><td class="r">' + (b.status === 'Open' ? '<button class="btn sm primary" data-pay="' + b.id + '">Pay</button>' : '') + '</td></tr>'; }).join('');
    return '<div class="note">Total outstanding: <b>' + php(open) + '</b> · paying a bill reduces your cash balance and posts a payment.</div><div class="card" style="padding:6px 8px"><div class="scroll"><table class="tbl" style="margin:0"><tr><th>SUPPLIER</th><th>DUE</th><th>STATUS</th><th class="r">AMOUNT</th><th></th></tr>' + (rows || '<tr><td colspan="5" class="empty">Nothing here.</td></tr>') + '</table></div></div>';
  };
  V.recurring = function () {
    var rows = S.recurring.filter(match).map(function (r) { return '<tr class="hov"><td>' + vend(r.name) + '</td><td><span class="chip t dot">' + r.cat + '</span></td><td>' + r.freq + '</td><td>' + fmtDate(r.next) + '</td><td>' + statusChip('Active') + '</td><td class="r"><b>' + php(r.amt) + '</b></td></tr>'; }).join('');
    return '<div class="card" style="padding:6px 8px"><div class="scroll"><table class="tbl" style="margin:0"><tr><th>NAME</th><th>CATEGORY</th><th>FREQUENCY</th><th>NEXT RUN</th><th>STATUS</th><th class="r">AMOUNT</th></tr>' + rows + '</table></div></div>';
  };
  function aging() {
    var b = { cur: 0, d30: 0, d60: 0 }; S.invoices.filter(function (i) { return i.status === 'Open'; }).forEach(function (i) { var d = (new Date(i.due) - new Date(TODAY)) / 864e5; if (d <= 7) b.cur += i.amt; else if (d <= 30) b.d30 += i.amt; else b.d60 += i.amt; }); return b;
  }
  V.receivable = function () {
    var op = S.invoices.filter(function (i) { return i.status === 'Open'; }), tot = sum(op, function (i) { return i.amt; }), ag = aging();
    var rows = op.filter(match).map(function (i) { return '<tr class="hov"><td>' + vend(i.cust, i.id) + '</td><td>' + fmtDate(i.due) + '</td><td class="r"><b>' + php(i.amt) + '</b></td><td class="r"><button class="btn sm primary" data-recv="' + i.id + '">Record payment</button></td></tr>'; }).join('');
    return '<div class="grid g3"><div class="card kpi"><div class="lbl">Total receivable</div><div class="val">' + php(tot) + '</div></div><div class="card kpi"><div class="lbl">Due within 7 days</div><div class="val">' + php(ag.cur) + '</div></div><div class="card kpi"><div class="lbl">Due later</div><div class="val">' + php(ag.d30 + ag.d60) + '</div></div></div><div class="card" style="margin-top:16px;padding:6px 8px"><div class="scroll"><table class="tbl" style="margin:0"><tr><th>CUSTOMER</th><th>DUE</th><th class="r">AMOUNT</th><th></th></tr>' + (rows || '<tr><td colspan="4" class="empty">No open invoices.</td></tr>') + '</table></div></div>';
  };
  V.invoices = function () {
    var rows = S.invoices.filter(match).map(function (i) { return '<tr class="hov"><td>' + vend(i.cust, i.id) + '</td><td>' + fmtDate(i.due) + '</td><td>' + statusChip(i.status) + '</td><td class="r"><b>' + php(i.amt) + '</b></td></tr>'; }).join('');
    return '<div class="card" style="padding:6px 8px"><div class="scroll"><table class="tbl" style="margin:0"><tr><th>CUSTOMER</th><th>DUE</th><th>STATUS</th><th class="r">AMOUNT</th></tr>' + rows + '</table></div></div>';
  };
  V.payments = function () {
    var rows = S.payments.filter(match).map(function (p) { return '<tr class="hov"><td><span class="mono">' + p.id + '</span></td><td>' + vend(p.party, p.ref) + '</td><td>' + fmtDate(p.date) + '</td><td>' + statusChip(p.dir) + '</td><td class="r"><b style="color:' + (p.dir === 'In' ? 'var(--green)' : 'var(--ink)') + '">' + (p.dir === 'In' ? '+' : '−') + php(p.amt) + '</b></td></tr>'; }).join('');
    return '<div class="card" style="padding:6px 8px"><div class="scroll"><table class="tbl" style="margin:0"><tr><th>ID</th><th>PARTY</th><th>DATE</th><th>DIRECTION</th><th class="r">AMOUNT</th></tr>' + rows + '</table></div></div>';
  };
  V.budgets = function () {
    var sp = spendByCat(), cards = S.budgets.map(function (b) { var s = sp[b.cat] || 0, p = s / b.budget * 100, cls = p > 100 ? 'over' : p > 85 ? 'warn' : ''; return '<div class="card"><div style="display:flex;justify-content:space-between"><h3>' + b.cat + '</h3><span class="chip ' + (p > 100 ? 'r' : p > 85 ? 'a' : 'g') + '">' + p.toFixed(0) + '% used</span></div><p class="sub">' + php(s) + ' of ' + php(b.budget) + '</p><div class="bar"><i class="' + cls + '" style="width:' + Math.min(p, 100) + '%"></i></div><p class="sub" style="margin-top:10px">' + (b.budget - s >= 0 ? php(b.budget - s) + ' remaining' : '<b style="color:var(--red)">' + php(s - b.budget) + ' over budget</b>') + '</p></div>'; }).join('');
    return '<div class="grid g3">' + cards + '</div>';
  };
  V.approvals = function () {
    var p = pending(), can = S.role === 'Approver';
    var rows = p.map(function (e) {
      var own = e.by === 'Raquel Sanchez', dis = !can || own, tip = own ? 'You cannot approve your own expense' : !can ? 'Only approvers can decide' : '';
      return '<div class="card" style="margin-bottom:14px"><div style="display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;align-items:center">' + vend(e.vendor, e.id + '  ·  submitted by ' + e.by) + '<div style="text-align:right"><div style="font-size:22px;font-weight:800">' + php(e.amt) + '</div><span class="chip t dot">' + e.cat + '</span></div></div><p class="sub" style="margin:10px 0 0">' + esc(e.note || '') + '</p><div class="mf" style="margin-top:14px"><button class="btn bad" data-rej="' + e.id + '" ' + (dis ? 'disabled title="' + tip + '"' : '') + '>Reject</button><button class="btn ok" data-app="' + e.id + '" ' + (dis ? 'disabled title="' + tip + '"' : '') + '>Approve</button></div></div>';
    }).join('');
    return (can ? '' : '<div class="note">You are viewing as <b>Accountant</b> — approvals are read-only. Click your profile (bottom left) to switch back to Approver.</div>') + (rows || '<div class="card empty">Nothing waiting for approval. 🎉</div>');
  };
  V.reports = function () {
    var ti = sum(S.inflow, function (x) { return x; }), to = sum(S.outflow, function (x) { return x; }), sp = spendByCat(), ag = aging();
    var cat = Object.keys(sp).map(function (k) { return '<tr><td>' + k + '</td><td class="r">' + php(sp[k]) + '</td></tr>'; }).join('');
    return '<div class="grid g2e"><div class="card"><h3>Profit &amp; loss · 2026</h3><table class="tbl"><tr><td>Revenue (inflow)</td><td class="r"><b>' + php(ti) + '</b></td></tr><tr><td>Operating costs (outflow)</td><td class="r"><b>' + php(to) + '</b></td></tr><tr><td><b>Net income</b></td><td class="r"><b style="color:var(--green)">' + php(ti - to) + '</b></td></tr></table></div>' +
      '<div class="card"><h3>Receivables aging</h3><table class="tbl"><tr><td>Due within 7 days</td><td class="r">' + php(ag.cur) + '</td></tr><tr><td>Due in 8–30 days</td><td class="r">' + php(ag.d30) + '</td></tr><tr><td>Due after 30 days</td><td class="r">' + php(ag.d60) + '</td></tr></table></div>' +
      '<div class="card"><h3>Expenses by category</h3><table class="tbl">' + cat + '</table></div>' +
      '<div class="card"><h3>Export</h3><p class="sub">Download the data behind these reports.</p><div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px"><button class="btn primary" data-csv="expenses">Expenses CSV</button><button class="btn" data-csv="invoices">Invoices CSV</button><button class="btn" data-csv="bills">Bills CSV</button></div></div></div>';
  };
  V.audit = function () {
    var rows = S.audit.filter(match).map(function (a) { return '<tr class="hov"><td>' + fmtDT(a.at) + '</td><td><b>' + esc(a.who) + '</b></td><td>' + esc(a.act) + '</td><td><span class="mono">' + esc(a.ent) + '</span></td><td class="mute" style="color:var(--mute)">' + esc(a.note || '') + '</td></tr>'; }).join('');
    return '<div class="card" style="padding:6px 8px"><div class="scroll"><table class="tbl" style="margin:0"><tr><th>WHEN</th><th>WHO</th><th>ACTION</th><th>ITEM</th><th>NOTE</th></tr>' + rows + '</table></div></div>';
  };

  /* ---------------- shell ---------------- */
  function renderSide() {
    var p = pending().length;
    $('#side').innerHTML = '<div class="brand"><span class="logo">' + svg('trend') + '</span>Aurum</div>' + NAV.map(function (g) {
      return '<div class="grp">' + g[0] + '</div>' + g[1].map(function (n) { return '<button class="nav ' + (route === n[0] ? 'on' : '') + '" data-go="' + n[0] + '">' + svg(n[2]) + n[1] + (n[0] === 'approvals' && p ? '<span class="badge">' + p + '</span>' : '') + '</button>'; }).join('');
    }).join('') + '<button class="me" id="meBtn"><span class="av">RS</span><span><b>Raquel Sanchez</b><small>' + S.role + ' · switch</small></span></button>';
  }
  function render() {
    document.documentElement.setAttribute('data-theme', S.theme);
    var t = TITLES[route] || TITLES.dashboard; $('#pageTitle').textContent = t[0]; $('#pageSub').textContent = t[1];
    $('#view').innerHTML = (V[route] || V.dashboard)(); renderSide(); document.title = t[0] + ' · Aurum';
  }
  function go(r) { location.hash = '#/' + r; }
  function onHash() { var r = location.hash.replace('#/', ''); route = V[r] ? r : 'dashboard'; tab = 'all'; $('#app').classList.remove('open'); render(); window.scrollTo(0, 0); }

  /* ---------------- modals / actions ---------------- */
  function modal(html) { var m = $('#modal'); m.innerHTML = '<div class="modal">' + html + '</div>'; m.classList.add('open'); }
  function closeModal() { $('#modal').classList.remove('open'); $('#modal').innerHTML = ''; }
  function addExpenseModal() {
    modal('<h3>Add expense</h3><p>Submit an expense for approval.</p><form id="expForm" novalidate><div class="field"><label>Vendor</label><input name="vendor" placeholder="e.g. Lazada Business"><div class="err" id="e_vendor"></div></div><div class="field"><label>Category</label><select name="cat">' + Object.keys(CATCOL).map(function (c) { return '<option>' + c + '</option>'; }).join('') + '</select></div><div class="field"><label>Amount (PHP)</label><input name="amt" type="number" min="1" step="0.01" placeholder="0.00"><div class="err" id="e_amt"></div></div><div class="field"><label>Date</label><input name="date" type="date" value="' + TODAY + '"></div><div class="field"><label>Notes</label><textarea name="note" placeholder="What is this for?"></textarea></div><div class="mf"><button type="button" class="btn" data-close>Cancel</button><button class="btn primary" type="submit">Submit expense</button></div></form>');
  }
  function csv(name) {
    var rows = name === 'expenses' ? [['ID', 'Vendor', 'Category', 'Date', 'Status', 'Amount', 'Submitted by']].concat(S.expenses.map(function (e) { return [e.id, e.vendor, e.cat, e.date, e.status, e.amt, e.by]; })) :
      name === 'invoices' ? [['ID', 'Customer', 'Due', 'Status', 'Amount']].concat(S.invoices.map(function (i) { return [i.id, i.cust, i.due, i.status, i.amt]; })) :
        [['ID', 'Supplier', 'Due', 'Status', 'Amount']].concat(S.bills.map(function (b) { return [b.id, b.vendor, b.due, b.status, b.amt]; }));
    var txt = rows.map(function (r) { return r.map(function (c) { c = String(c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + txt], { type: 'text/csv' })); a.download = 'aurum-' + name + '.csv'; a.click(); toast(name + ' exported');
  }
  function decide(id, ok, reason) {
    var e = S.expenses.filter(function (x) { return x.id === id; })[0]; if (!e) return;
    if (S.role !== 'Approver') return toast('Only approvers can decide.'); if (e.by === 'Raquel Sanchez') return toast('You cannot approve your own expense.');
    e.status = ok ? 'Approved' : 'Rejected'; if (!ok) e.note = reason; log(ok ? 'Approved' : 'Rejected', id, reason); save(); render(); toast(id + (ok ? ' approved' : ' rejected'));
  }

  document.addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-go],[data-tab],[data-pay],[data-recv],[data-app],[data-rej],[data-csv],[data-close],#meBtn,#themeBtn,#addBtn,#menuBtn,#scrim,.modal-wrap'); if (!t) return;
    if (t.classList.contains('modal-wrap')) { if (ev.target === t) closeModal(); return; }
    if (t.dataset.go) return go(t.dataset.go);
    if (t.dataset.tab) { tab = t.dataset.tab; return render(); }
    if (t.hasAttribute('data-close')) return closeModal();
    if (t.id === 'themeBtn') { S.theme = S.theme === 'dark' ? 'light' : 'dark'; save(); return render(); }
    if (t.id === 'addBtn') return addExpenseModal();
    if (t.id === 'menuBtn' || t.id === 'scrim') return $('#app').classList.toggle('open');
    if (t.id === 'meBtn') { S.role = S.role === 'Approver' ? 'Accountant' : 'Approver'; save(); render(); return toast('Now viewing as ' + S.role); }
    if (t.dataset.csv) return csv(t.dataset.csv);
    if (t.dataset.app) return decide(t.dataset.app, true);
    if (t.dataset.rej) { var id = t.dataset.rej; modal('<h3>Reject ' + id + '</h3><p>A reason is required and is recorded in the audit log.</p><form id="rejForm" data-id="' + id + '"><div class="field"><textarea name="reason" placeholder="Why is this being rejected?"></textarea><div class="err" id="e_reason"></div></div><div class="mf"><button type="button" class="btn" data-close>Cancel</button><button class="btn bad" type="submit">Reject</button></div></form>'); return; }
    if (t.dataset.pay) { var b = S.bills.filter(function (x) { return x.id === t.dataset.pay; })[0]; if (b.amt > S.cash) return toast('Insufficient cash balance.'); b.status = 'Paid'; S.cash -= b.amt; S.payments.unshift({ id: 'PAY-' + String(S.nextPay++).padStart(4, '0'), dir: 'Out', party: b.vendor, ref: b.id, date: TODAY, amt: b.amt }); log('Paid bill', b.id); save(); render(); return toast(b.id + ' paid — ' + php(b.amt)); }
    if (t.dataset.recv) { var i = S.invoices.filter(function (x) { return x.id === t.dataset.recv; })[0]; i.status = 'Paid'; S.cash += i.amt; S.payments.unshift({ id: 'PAY-' + String(S.nextPay++).padStart(4, '0'), dir: 'In', party: i.cust, ref: i.id, date: TODAY, amt: i.amt }); log('Recorded payment', i.id); save(); render(); return toast(php(i.amt) + ' received from ' + i.cust); }
  });
  document.addEventListener('submit', function (ev) {
    ev.preventDefault(); var f = ev.target;
    if (f.id === 'expForm') {
      var v = f.vendor.value.trim(), a = parseFloat(f.amt.value), bad = false; $('#e_vendor').textContent = ''; $('#e_amt').textContent = '';
      if (!v) { $('#e_vendor').textContent = 'Vendor is required.'; bad = true; } if (!(a > 0)) { $('#e_amt').textContent = 'Enter an amount greater than zero.'; bad = true; } if (bad) return;
      var id = 'EXP-' + S.nextExp++; S.expenses.unshift({ id: id, vendor: v, cat: f.cat.value, date: f.date.value || TODAY, status: 'Pending', amt: a, by: 'Raquel Sanchez', note: f.note.value.trim() }); log('Submitted', id); save(); closeModal(); go('expenses'); render(); toast(id + ' submitted for approval');
    }
    if (f.id === 'rejForm') { var r = f.reason.value.trim(); if (!r) { $('#e_reason').textContent = 'A reason is required.'; return; } var rid = f.dataset.id; closeModal(); decide(rid, false, r); }
  });
  $('#q').addEventListener('input', function (e) { Q = e.target.value; var v = $('#view'); var y = window.scrollY; v.innerHTML = (V[route] || V.dashboard)(); window.scrollTo(0, y); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });
  window.addEventListener('hashchange', onHash);
  var sc = document.createElement('div'); sc.id = 'scrim'; sc.className = 'scrim'; $('#scrim').replaceWith(sc);
  onHash();
})();
