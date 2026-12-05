/* LIFE OS · app.js · gerado por build.sh a partir de src/ */
(function () {
'use strict';
/* --- core.js --- */
/* ===== LIFE OS · core: datas, moeda, ids, texto ===== */
const DAY_MS = 864e5;
const MESES = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const MESES_C = ['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const DIAS = ['domingo','segunda-feira','terça-feira','quarta-feira','quinta-feira','sexta-feira','sábado'];
const DIAS_C = ['dom','seg','ter','qua','qui','sex','sáb'];
const DIAS_L = ['D','S','T','Q','Q','S','S'];

function pad2(n) { return (n < 10 ? '0' : '') + n; }
function ymd(y, m, d) { return y + '-' + pad2(m) + '-' + pad2(d); }
function splitKey(k) { return [+k.slice(0, 4), +k.slice(5, 7), +k.slice(8, 10)]; }
function isKey(k) { return typeof k === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(k); }
function dayNum(k) { const p = splitKey(k); return Math.round(Date.UTC(p[0], p[1] - 1, p[2]) / DAY_MS); }
function fromDayNum(n) { const d = new Date(n * DAY_MS); return ymd(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()); }
function keyOfDate(d) { return ymd(d.getFullYear(), d.getMonth() + 1, d.getDate()); }
function todayKey() { return keyOfDate(new Date()); }
function nowMin() { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); }
function addDays(k, n) { return fromDayNum(dayNum(k) + n); }
function diffDays(a, b) { return dayNum(b) - dayNum(a); }
function weekday(k) { return (((dayNum(k) % 7) + 7) % 7 + 4) % 7; }
function dim(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }
function mkParts(mk) { return [+mk.slice(0, 4), +mk.slice(5, 7)]; }
function mkAdd(mk, n) {
  let y = +mk.slice(0, 4), m = +mk.slice(5, 7) + n;
  y += Math.floor((m - 1) / 12); m = (((m - 1) % 12) + 12) % 12 + 1;
  return y + '-' + pad2(m);
}
function mkDiff(a, b) { return (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + (+b.slice(5, 7) - +a.slice(5, 7)); }
function addMonths(k, n) {
  const p = splitKey(k); const mk = mkAdd(k.slice(0, 7), n); const [y, m] = mkParts(mk);
  return ymd(y, m, Math.min(p[2], dim(y, m)));
}
function monthKey(k) { return k.slice(0, 7); }
function dayInMonth(mk, day) { const [y, m] = mkParts(mk); return ymd(y, m, Math.min(day, dim(y, m))); }
function startOfWeek(k, ws) { return addDays(k, -((weekday(k) - (ws || 0) + 7) % 7)); }
function tmin(t) { if (!t || typeof t !== 'string' || t.indexOf(':') < 0) return null; const p = t.split(':'); return (+p[0]) * 60 + (+p[1]); }
function fmtMin(min) { min = ((Math.round(min) % 1440) + 1440) % 1440; return pad2(Math.floor(min / 60)) + ':' + pad2(min % 60); }
function fmtDur(min) { min = Math.round(min); const h = Math.floor(min / 60), m = min % 60; return h ? (h + 'h' + (m ? pad2(m) : '')) : (m + ' min'); }
function fmtDate(k) { return k ? k.slice(8, 10) + '/' + k.slice(5, 7) + '/' + k.slice(0, 4) : ''; }
function fmtDM(k) { return k ? k.slice(8, 10) + '/' + k.slice(5, 7) : ''; }
function fmtMonth(mk) { return MESES[+mk.slice(5, 7) - 1] + ' de ' + mk.slice(0, 4); }
function fmtMonthShort(mk) { return MESES_C[+mk.slice(5, 7) - 1] + '/' + mk.slice(2, 4); }
function fmtLong(k) { const p = splitKey(k); return DIAS[weekday(k)] + ', ' + p[2] + ' de ' + MESES[p[1] - 1]; }
function relDay(k, today) {
  today = today || todayKey(); const d = diffDays(today, k);
  if (d === 0) return 'hoje'; if (d === 1) return 'amanhã'; if (d === -1) return 'ontem';
  if (d > 1 && d < 7) return DIAS_C[weekday(k)] + ', ' + fmtDM(k);
  return fmtDate(k);
}
function inDays(k, today) {
  const d = diffDays(today || todayKey(), k);
  if (d === 0) return 'hoje'; if (d === 1) return 'amanhã'; if (d === -1) return 'ontem';
  return d > 0 ? 'em ' + d + ' dias' : 'há ' + (-d) + ' dias';
}

/* ----- dinheiro (sempre em centavos inteiros) ----- */
const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
function money(c) { return BRL.format((c || 0) / 100); }
function moneySigned(c, type) { return (type === 'receita' ? '+ ' : '− ') + BRL.format(Math.abs(c || 0) / 100); }
function moneyShort(c) {
  const v = (c || 0) / 100, a = Math.abs(v);
  if (a >= 1e6) return 'R$ ' + (v / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mi';
  if (a >= 1e4) return 'R$ ' + (v / 1e3).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mil';
  return BRL.format(v);
}
function reais(v) { return BRL.format(+v || 0); }
function parseNum(s) {
  if (typeof s === 'number') return isFinite(s) ? s : null;
  s = String(s == null ? '' : s).replace(/[R$\s %]/g, '');
  if (!s) return null;
  let neg = false; if (s[0] === '-' || s[0] === '−') { neg = true; s = s.slice(1); }
  if (s.indexOf(',') >= 0) s = s.replace(/\./g, '').replace(',', '.');
  else if ((s.match(/\./g) || []).length > 1) s = s.replace(/\./g, '');
  else if (/^\d{1,3}\.\d{3}$/.test(s)) s = s.replace('.', '');
  const v = Number(s); if (!isFinite(v)) return null;
  return neg ? -v : v;
}
function parseMoney(s) { const v = parseNum(s); return v == null ? null : Math.round(v * 100); }
function centsToInput(c) { return c == null ? '' : ((c / 100).toFixed(2)).replace('.', ','); }
function numToInput(v) { return v == null || v === '' ? '' : String(+(+v).toFixed(4)).replace('.', ','); }
function round2(v) { return Math.round((v + (v >= 0 ? 1e-9 : -1e-9)) * 100) / 100; }
function fmtNum(v, dec) { return (+v || 0).toLocaleString('pt-BR', { minimumFractionDigits: dec || 0, maximumFractionDigits: dec == null ? 2 : dec }); }
function fmtPct(v, dec) { return (+v || 0).toLocaleString('pt-BR', { maximumFractionDigits: dec == null ? 0 : dec }) + '%'; }

/* ----- utilidades gerais ----- */
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function sum(arr, f) { let s = 0; for (const x of arr) s += f ? (f(x) || 0) : (x || 0); return s; }
function byKey(arr, f) { const m = {}; for (const x of arr) { const k = f(x); (m[k] || (m[k] = [])).push(x); } return m; }
function plural(n, s, p) { return n + ' ' + (n === 1 ? s : (p || s + 's')); }
function norm(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
function safeUrl(u) { u = String(u || '').trim(); return /^https:\/\/[^\s<>"']+$/i.test(u) ? u : ''; }
function clone(o) { return o == null ? o : JSON.parse(JSON.stringify(o)); }
function cap(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }

/* --- logic.js --- */
/* ===== LIFE OS · motor de regras (agenda, finanças, metas, hábitos, estudos, alertas) ===== */

/* ----- memo por versão dos dados ----- */
let DATA_VERSION = 0;
let _memoV = -1; const _memo = new Map();
function memo(key, fn) {
  if (_memoV !== DATA_VERSION) { _memo.clear(); _memoV = DATA_VERSION; }
  if (_memo.has(key)) return _memo.get(key);
  const v = fn(); _memo.set(key, v); return v;
}

/* ----- categorias e configurações ----- */
const CATS = {
  evt: [
    { id: 'trabalho', n: 'Trabalho', c: '#3b82f6' }, { id: 'estudos', n: 'Estudos', c: '#8b5cf6' },
    { id: 'pessoal', n: 'Pessoal', c: '#10b981' }, { id: 'saude', n: 'Saúde', c: '#ef4444' },
    { id: 'financas', n: 'Finanças', c: '#f59e0b' }, { id: 'lazer', n: 'Lazer', c: '#ec4899' },
    { id: 'outros', n: 'Outros', c: '#64748b' }
  ],
  exp: [
    { id: 'moradia', n: 'Moradia' }, { id: 'alimentacao', n: 'Alimentação' }, { id: 'transporte', n: 'Transporte' },
    { id: 'combustivel', n: 'Combustível' }, { id: 'educacao', n: 'Educação' }, { id: 'saude', n: 'Saúde' },
    { id: 'lazer', n: 'Lazer' }, { id: 'assinaturas', n: 'Assinaturas' }, { id: 'compras', n: 'Compras' },
    { id: 'impostos', n: 'Impostos e taxas' }, { id: 'investimentos', n: 'Investimentos e poupança' }, { id: 'outros', n: 'Outros' }
  ],
  inc: [
    { id: 'salario', n: 'Salário' }, { id: 'renda_extra', n: 'Renda extra' }, { id: 'reembolso', n: 'Reembolso' },
    { id: 'bolsa', n: 'Bolsa ou auxílio' }, { id: 'rendimentos', n: 'Rendimentos' }, { id: 'outros', n: 'Outros' }
  ]
};
const PALETTE = ['#3b82f6', '#8b5cf6', '#10b981', '#ef4444', '#f59e0b', '#ec4899', '#14b8a6', '#64748b'];
const PRIOS = { alta: 'Alta', media: 'Média', baixa: 'Baixa' };

const DEFAULT_TAX = {
  ano: 2026,
  inss: [{ ate: 1621.00, aliq: 7.5 }, { ate: 2902.84, aliq: 9 }, { ate: 4354.27, aliq: 12 }, { ate: 8475.55, aliq: 14 }],
  ir: [
    { ate: 2428.80, aliq: 0, ded: 0 }, { ate: 2826.65, aliq: 7.5, ded: 182.16 }, { ate: 3751.05, aliq: 15, ded: 394.16 },
    { ate: 4664.68, aliq: 22.5, ded: 675.49 }, { ate: null, aliq: 27.5, ded: 908.73 }
  ],
  dep: 189.59, simplificado: 607.20,
  red: { lim1: 5000, max1: 312.89, lim2: 7350, a: 978.62, b: 0.133145 }
};
const DEFAULT_SETTINGS = {
  id: 'main', name: '', theme: 'auto', weekStart: 0, defaultReminder: 30, dayStart: '07:00', dayEnd: '22:00',
  notif: { inapp: true, quietFrom: '22:00', quietTo: '07:00', agenda: true, financas: true, tarefas: true, metas: true, estudos: true, habitos: true },
  cats: { evt: [], exp: [], inc: [] }, tax: null, aiTier: 'quick', onboarded: false, demo: false
};
function settings() {
  const s = getRec('settings', 'main') || {};
  const o = Object.assign({}, DEFAULT_SETTINGS, s);
  o.notif = Object.assign({}, DEFAULT_SETTINGS.notif, s.notif || {});
  o.cats = Object.assign({ evt: [], exp: [], inc: [] }, s.cats || {});
  o.tax = s.tax || DEFAULT_TAX;
  return o;
}
function catList(type) { return CATS[type].concat((settings().cats[type]) || []); }
function catName(type, id) { const c = catList(type).find(x => x.id === id); return c ? c.n : (id ? cap(id) : 'Sem categoria'); }
function catColor(id) { const c = catList('evt').find(x => x.id === id); return (c && c.c) || '#64748b'; }

/* ===================== AGENDA ===================== */
function evSpan(ev) { return ev.endDate && ev.date && ev.endDate > ev.date ? diffDays(ev.date, ev.endDate) : 0; }
function nthWeekday(y, m, wd, n) {
  if (n > 0) {
    const off = (wd - weekday(ymd(y, m, 1)) + 7) % 7; const d = 1 + off + (n - 1) * 7;
    return d <= dim(y, m) ? ymd(y, m, d) : null;
  }
  const ld = dim(y, m); const off = (weekday(ymd(y, m, ld)) - wd + 7) % 7; return ymd(y, m, ld - off);
}
/* datas de início das ocorrências que tocam [from, to] (inclusive) */
function evOccs(ev, from, to) {
  const res = []; if (!ev || !isKey(ev.date)) return res;
  const span = evSpan(ev); const lo = addDays(from, -span);
  const r = ev.rrule;
  if (!r || !r.freq) { if (ev.date <= to && addDays(ev.date, span) >= from) res.push(ev.date); return res; }
  const ex = new Set(ev.exdates || []); const iv = Math.max(1, (r.interval | 0) || 1);
  const until = isKey(r.until) ? r.until : null; const count = (r.count | 0) > 0 ? (r.count | 0) : 0;
  const start = ev.date; let n = 0, guard = 0;
  const stop = k => (until && k > until) || (count && n >= count) || k > to;
  const push = k => { n++; if (k >= lo && !ex.has(k)) res.push(k); };
  if (r.freq === 'daily') {
    let k = start;
    if (!count && lo > start) k = addDays(start, Math.floor(diffDays(start, lo) / iv) * iv);
    while (!stop(k) && guard++ < 20000) { push(k); k = addDays(k, iv); }
  } else if (r.freq === 'weekly') {
    const days = (r.byDay && r.byDay.length ? r.byDay.map(Number) : [weekday(start)]).slice().sort((a, b) => a - b);
    let wk = startOfWeek(start, 0);
    if (!count && lo > start) { const w = Math.floor(diffDays(wk, startOfWeek(lo, 0)) / (7 * iv)); if (w > 0) wk = addDays(wk, w * 7 * iv); }
    outer: while (guard++ < 10000) {
      for (const wd of days) { const k = addDays(wk, wd); if (k < start) continue; if (stop(k)) break outer; push(k); }
      wk = addDays(wk, 7 * iv);
    }
  } else if (r.freq === 'monthly') {
    const p = splitKey(start); const nth = r.monthMode === 'nth'; const wd = weekday(start);
    const last = nth && (p[2] + 7 > dim(p[0], p[1])); const nIdx = Math.ceil(p[2] / 7);
    for (let i = 0; guard++ < 5000; i += iv) {
      const mk = mkAdd(start.slice(0, 7), i); const [y, m] = mkParts(mk);
      if (mk > to.slice(0, 7) || (until && mk > until.slice(0, 7))) break;
      const k = nth ? nthWeekday(y, m, wd, last ? -1 : nIdx) : (p[2] <= dim(y, m) ? ymd(y, m, p[2]) : null);
      if (!k) continue; if (stop(k)) break; push(k);
    }
  } else if (r.freq === 'yearly') {
    const p = splitKey(start);
    for (let y = p[0]; guard++ < 500; y += iv) {
      if (ymd(y, p[1], 1) > to) break;
      if (p[2] > dim(y, p[1])) continue;
      const k = ymd(y, p[1], p[2]); if (stop(k)) break; push(k);
    }
  }
  return res;
}
function ordinal(n, wd) { const masc = wd === 0 || wd === 6; return n === -1 ? (masc ? 'último' : 'última') : n + (masc ? 'º' : 'ª'); }
function rruleLabel(ev) {
  const r = ev && ev.rrule; if (!r || !r.freq) return 'Não se repete';
  const iv = Math.max(1, (r.interval | 0) || 1); let s = '';
  if (r.freq === 'daily') s = iv === 1 ? 'Todos os dias' : 'A cada ' + iv + ' dias';
  else if (r.freq === 'weekly') {
    const days = (r.byDay && r.byDay.length ? r.byDay : [weekday(ev.date)]).slice().sort((a, b) => a - b).map(d => DIAS_C[d]);
    s = (iv === 1 ? 'Toda semana' : 'A cada ' + iv + ' semanas') + ': ' + days.join(', ');
  } else if (r.freq === 'monthly') {
    const p = splitKey(ev.date);
    if (r.monthMode === 'nth') { const wd = weekday(ev.date); const last = p[2] + 7 > dim(p[0], p[1]); s = (iv === 1 ? 'Todo mês' : 'A cada ' + iv + ' meses') + (wd === 0 || wd === 6 ? ' no ' : ' na ') + ordinal(last ? -1 : Math.ceil(p[2] / 7), wd) + ' ' + DIAS[wd]; }
    else s = (iv === 1 ? 'Todo mês' : 'A cada ' + iv + ' meses') + ' no dia ' + p[2];
  } else if (r.freq === 'yearly') { const p = splitKey(ev.date); s = (iv === 1 ? 'Todo ano' : 'A cada ' + iv + ' anos') + ' em ' + p[2] + ' de ' + MESES[p[1] - 1]; }
  if (isKey(r.until)) s += ', até ' + fmtDate(r.until); else if ((r.count | 0) > 0) s += ', ' + r.count + ' vezes';
  return s;
}

/* itens da agenda: compromissos + tarefas com prazo/horário + contas + faturas + provas + entrevistas */
function agendaItems(from, to, opts) {
  opts = opts || {};
  return memo('ag:' + from + to + JSON.stringify(opts), () => {
    const out = [];
    for (const ev of all('event')) {
      const span = evSpan(ev);
      for (const d of evOccs(ev, from, to)) {
        const done = ev.rrule ? (ev.doneDates || []).includes(d) : !!ev.done;
        out.push({ k: 'ev:' + ev.id + ':' + d, type: 'event', id: ev.id, occ: d, title: ev.title || '(sem título)', date: d, endDate: addDays(d, span),
          allDay: !!ev.allDay, start: ev.allDay ? null : tmin(ev.startTime), end: ev.allDay ? null : tmin(ev.endTime),
          color: ev.color || catColor(ev.category), cat: ev.category, prio: ev.priority || 'media', done, rec: !!ev.rrule, loc: ev.location || '', reminders: ev.reminders || [] });
      }
    }
    if (opts.tasks !== false) for (const t of all('task')) {
      const done = t.status === 'done';
      if (t.sched && isKey(t.sched.date) && t.sched.date >= from && t.sched.date <= to) {
        out.push({ k: 'tk:' + t.id, type: 'task', id: t.id, title: t.title, date: t.sched.date, endDate: t.sched.date, allDay: false,
          start: tmin(t.sched.start), end: tmin(t.sched.end) || ((tmin(t.sched.start) || 0) + 60), color: 'var(--ink)', prio: t.priority, done });
      } else if (t.due && t.due >= from && t.due <= to) {
        const tm = tmin(t.dueTime);
        out.push({ k: 'tk:' + t.id, type: 'task', id: t.id, title: t.title, date: t.due, endDate: t.due, allDay: tm == null, start: tm, end: tm == null ? null : tm + 30, color: 'var(--ink)', prio: t.priority, done, due: true });
      }
    }
    if (opts.money !== false) {
      for (const t of txByDate(from, to)) {
        if (t.type !== 'despesa' || (txPaid(t) && !isFixed(t) && !t.inst)) continue;
        out.push({ k: 'bill:' + t.id, type: 'bill', id: t.id, title: (t.desc || catName('exp', t.category)), amount: t.amount, date: t.date, endDate: t.date, allDay: true, color: '#d92d20', done: txPaid(t), virtual: !!t.virtual });
      }
      for (const c of cards()) {
        for (let mk = monthKey(from); mk <= monthKey(to); mk = mkAdd(mk, 1)) {
          const due = invoiceDueDate(c, mk); if (due < from || due > to) continue;
          const inv = cardInvoice(c, mk); if (inv.total <= 0) continue;
          out.push({ k: 'inv:' + c.id + ':' + mk, type: 'invoice', id: c.id, mk, title: 'Fatura ' + c.name, amount: inv.total, date: due, endDate: due, allDay: true, color: '#d92d20', done: !!inv.paid });
        }
      }
    }
    if (opts.study !== false) {
      for (const e of all('exam')) {
        if (!e.date || e.date < from || e.date > to) continue; const st = tmin(e.time);
        out.push({ k: 'ex:' + e.id, type: 'exam', id: e.id, title: (e.type === 'trabalho' ? 'Entrega: ' : e.type === 'seminario' ? 'Seminário: ' : 'Prova: ') + e.title, date: e.date, endDate: e.date, allDay: st == null, start: st, end: st == null ? null : st + 120, color: '#8b5cf6', done: e.grade != null });
      }
      for (const o of all('opp')) for (const iv of (o.interviews || [])) {
        if (!iv.date || iv.date < from || iv.date > to) continue; const st = tmin(iv.time);
        out.push({ k: 'iv:' + iv.id, type: 'interview', id: o.id, title: 'Entrevista: ' + (o.org || o.title), date: iv.date, endDate: iv.date, allDay: st == null, start: st, end: st == null ? null : st + 60, color: '#14b8a6', done: false });
      }
    }
    out.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : (a.allDay === b.allDay ? (a.start || 0) - (b.start || 0) : (a.allDay ? -1 : 1)));
    return out;
  });
}
function absRange(i) {
  const s = dayNum(i.date) * 1440 + (i.start || 0);
  let e = dayNum(i.endDate || i.date) * 1440 + (i.end != null ? i.end : (i.start || 0) + 60);
  if (e <= s) e = s + 30; return [s, e];
}
function markConflicts(items) {
  const t = items.filter(i => !i.allDay && i.start != null && !i.done).map(i => ({ i, r: absRange(i) })).sort((a, b) => a.r[0] - b.r[0]);
  for (const x of items) x.conflict = null;
  for (let a = 0; a < t.length; a++) for (let b = a + 1; b < t.length && t[b].r[0] < t[a].r[1]; b++) {
    (t[a].i.conflict || (t[a].i.conflict = [])).push(t[b].i.title);
    (t[b].i.conflict || (t[b].i.conflict = [])).push(t[a].i.title);
  }
  return items;
}
/* conflitos de um compromisso em edição contra a agenda */
function conflictsFor(draft, ignoreId) {
  if (draft.allDay || !isKey(draft.date) || tmin(draft.startTime) == null) return [];
  const me = { date: draft.date, endDate: draft.endDate || draft.date, start: tmin(draft.startTime), end: tmin(draft.endTime) };
  const r = absRange(me);
  return agendaItems(addDays(draft.date, -1), me.endDate, { money: false })
    .filter(i => !i.allDay && i.start != null && !i.done && i.id !== ignoreId)
    .filter(i => { const q = absRange(i); return q[0] < r[1] && r[0] < q[1]; });
}
function freeSlots(date, fromMin, toMin, minDur) {
  fromMin = fromMin == null ? tmin(settings().dayStart) : fromMin; toMin = toMin == null ? tmin(settings().dayEnd) : toMin; minDur = minDur || 30;
  const busy = agendaItems(addDays(date, -1), date, { money: false }).filter(i => !i.allDay && i.start != null && !i.done).map(i => {
    const r = absRange(i), base = dayNum(date) * 1440; return [clamp(r[0] - base, 0, 1440), clamp(r[1] - base, 0, 1440)];
  }).filter(b => b[1] > fromMin && b[0] < toMin).sort((a, b) => a[0] - b[0]);
  const free = []; let cur = fromMin;
  for (const b of busy) { if (b[0] - cur >= minDur) free.push([cur, Math.min(b[0], toMin)]); cur = Math.max(cur, b[1]); }
  if (toMin - cur >= minDur) free.push([cur, toMin]);
  return free;
}

/* ===================== FINANÇAS (valores em centavos) ===================== */
function accounts() { return all('account').filter(a => a.kind !== 'cartao' && !a.archived); }
function cards() { return all('account').filter(a => a.kind === 'cartao' && !a.archived); }
function cardOf(id) { const a = id && getRec('account', id); return a && a.kind === 'cartao' ? a : null; }
function regTx() { return memo('regTx', () => all('tx').filter(t => !t.recur)); }
function tplTx() { return memo('tplTx', () => all('tx').filter(t => t.recur)); }
/* mês de vencimento da fatura em que cai uma compra feita na data k */
function invoiceMonth(c, k) {
  const p = splitKey(k); let mk = k.slice(0, 7);
  const close = Math.min(c.closingDay || 1, dim(p[0], p[1]));
  if (p[2] >= close) mk = mkAdd(mk, 1);
  if ((c.dueDay || 10) <= (c.closingDay || 1)) mk = mkAdd(mk, 1);
  return mk;
}
function invoiceCloseDate(c, mk) { return dayInMonth((c.dueDay || 10) <= (c.closingDay || 1) ? mkAdd(mk, -1) : mk, c.closingDay || 1); }
function invoiceDueDate(c, mk) { return dayInMonth(mk, c.dueDay || 10); }
function invoicePaid(c, mk) { return !!(c && c.paid && c.paid[mk]); }
function txEffMonth(t) {
  if (t.cardId) { const c = cardOf(t.cardId); if (c) { let mk = invoiceMonth(c, t.date); if (t.inst && t.inst.k > 1) mk = mkAdd(mk, t.inst.k - 1); return mk; } }
  return monthKey(t.date);
}
function txDue(t) { if (t.cardId) { const c = cardOf(t.cardId); if (c) return invoiceDueDate(c, txEffMonth(t)); } return t.date; }
function txPaid(t) {
  if (t.cardId) { const c = cardOf(t.cardId); if (c) return invoicePaid(c, txEffMonth(t)); }
  if (t.virtual) return false; return t.status === 'pago';
}
function tplActive(tpl, mk) { return monthKey(tpl.date) <= mk && (!tpl.recur.until || mk <= tpl.recur.until) && !(tpl.skips || []).includes(mk); }
function materialized() { return memo('mat', () => { const m = new Map(); for (const t of all('tx')) if (t.fromRecur) m.set(t.fromRecur + '@' + t.occ, t); return m; }); }
function virtualOcc(tpl, mk) {
  return Object.assign({}, tpl, { id: tpl.id + '@' + mk, virtual: true, tplId: tpl.id, occ: mk, date: dayInMonth(mk, +tpl.date.slice(8, 10)), status: 'pendente', paidDate: null, recur: null, skips: null });
}
function txForMonth(mk) {
  return memo('txm:' + mk, () => {
    const out = []; for (const t of regTx()) if (txEffMonth(t) === mk) out.push(t);
    const mat = materialized();
    for (const tpl of tplTx()) {
      for (let i = tpl.cardId ? 2 : 0; i >= 0; i--) {
        const om = mkAdd(mk, -i); if (!tplActive(tpl, om) || mat.has(tpl.id + '@' + om)) continue;
        const v = virtualOcc(tpl, om); if (txEffMonth(v) === mk) out.push(v);
      }
    }
    return out;
  });
}
/* lançamentos fora do cartão por data (inclui ocorrências previstas das recorrências) */
function txByDate(from, to) {
  return memo('txd:' + from + to, () => {
    const out = regTx().filter(t => !t.cardId && t.date >= from && t.date <= to); const mat = materialized();
    for (const tpl of tplTx()) {
      if (tpl.cardId) continue;
      for (let mk = monthKey(from); mk <= monthKey(to); mk = mkAdd(mk, 1)) {
        if (!tplActive(tpl, mk) || mat.has(tpl.id + '@' + mk)) continue;
        const v = virtualOcc(tpl, mk); if (v.date >= from && v.date <= to) out.push(v);
      }
    }
    return out.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
  });
}
function isFixed(t) { return !!(t.fixed || t.virtual || t.fromRecur || t.recur); }
function monthSummary(mk, today) {
  today = today || todayKey();
  return memo('sum:' + mk + today, () => {
    const s = { mk, inc: 0, incPaid: 0, exp: 0, expPaid: 0, expPending: 0, expOverdue: 0, fixed: 0, variable: 0, card: 0, byCat: {}, incByCat: {}, list: txForMonth(mk) };
    for (const t of s.list) {
      const paid = txPaid(t);
      if (t.type === 'receita') { s.inc += t.amount; if (paid) s.incPaid += t.amount; s.incByCat[t.category] = (s.incByCat[t.category] || 0) + t.amount; continue; }
      s.exp += t.amount; if (paid) s.expPaid += t.amount; else { s.expPending += t.amount; if (txDue(t) < today) s.expOverdue += t.amount; }
      if (t.cardId) s.card += t.amount;
      if (isFixed(t)) s.fixed += t.amount; else s.variable += t.amount;
      s.byCat[t.category] = (s.byCat[t.category] || 0) + t.amount;
    }
    s.balance = s.inc - s.exp; s.balancePaid = s.incPaid - s.expPaid;
    return s;
  });
}
function cardInvoice(c, mk) {
  const items = txForMonth(mk).filter(t => t.cardId === c.id && t.type === 'despesa');
  const total = sum(items, t => t.amount), close = invoiceCloseDate(c, mk), due = invoiceDueDate(c, mk), today = todayKey();
  const paid = c.paid && c.paid[mk];
  const status = paid ? 'paga' : (today > due ? 'vencida' : (today >= close ? 'fechada' : 'aberta'));
  return { mk, items, total, close, due, paid: paid || null, status };
}
function cardUsed(c) { let u = 0; for (const t of regTx()) if (t.cardId === c.id && t.type === 'despesa' && !invoicePaid(c, txEffMonth(t))) u += t.amount; return u; }
function accountBalance(a) {
  let b = a.initial || 0;
  for (const t of regTx()) if (t.accountId === a.id && !t.cardId && t.status === 'pago') b += t.type === 'receita' ? t.amount : -t.amount;
  for (const c of all('account')) if (c.kind === 'cartao') for (const mk in (c.paid || {})) { const p = c.paid[mk]; if (p && p.accountId === a.id) b -= (p.amount || 0); }
  return b;
}
function budgetStatus(mk) {
  const s = monthSummary(mk);
  return all('budget').filter(b => b.limit > 0).map(b => { const spent = s.byCat[b.category] || 0; return { id: b.id, cat: b.category, limit: b.limit, spent, pct: spent / b.limit, remaining: b.limit - spent }; })
    .sort((a, b) => b.pct - a.pct);
}
/* Capacidade de poupança = receitas previstas − despesas lançadas − saldo ainda reservado nos orçamentos */
function savingsCapacity(mk) {
  const s = monthSummary(mk); const reserved = sum(budgetStatus(mk), b => Math.max(0, b.remaining));
  return { inc: s.inc, exp: s.exp, reserved, free: s.inc - s.exp - reserved };
}
function monthSeries(center, back, fwd) { const out = []; for (let i = -back; i <= fwd; i++) { const mk = mkAdd(center, i); const s = monthSummary(mk); out.push({ mk, inc: s.inc, exp: s.exp, bal: s.balance, future: i > 0 }); } return out; }
/* média de saldo livre (receitas − despesas) dos últimos n meses fechados que têm lançamentos — em reais */
function avgFree(n, today) {
  const cur = monthKey(today || todayKey()); const vals = [];
  for (let i = 1; i <= n; i++) { const s = monthSummary(mkAdd(cur, -i)); if (s.list.length) vals.push(s.inc - s.exp); }
  return vals.length ? sum(vals) / vals.length / 100 : null;
}
function upcomingBills(today, days) {
  today = today || todayKey(); const out = [];
  for (const t of txByDate(addDays(today, -60), addDays(today, days || 10))) if (t.type === 'despesa' && !txPaid(t)) out.push({ kind: 'bill', t, title: t.desc || catName('exp', t.category), amount: t.amount, due: t.date, late: t.date < today });
  for (const c of cards()) for (let i = -1; i <= 1; i++) {
    const mk = mkAdd(monthKey(today), i); const inv = cardInvoice(c, mk);
    if (inv.paid || inv.total <= 0 || inv.due > addDays(today, days || 10)) continue;
    out.push({ kind: 'invoice', c, mk, title: 'Fatura ' + c.name, amount: inv.total, due: inv.due, late: inv.due < today });
  }
  return out.sort((a, b) => a.due < b.due ? -1 : 1);
}
/* gera as parcelas de uma compra: valor total dividido; centavos que sobram vão para a 1ª parcela */
function splitInstallments(total, n) {
  n = Math.max(1, n | 0); const base = Math.floor(total / n); const rest = total - base * n;
  const arr = []; for (let k = 1; k <= n; k++) arr.push(base + (k === 1 ? rest : 0)); return arr;
}

/* ===================== CALCULADORAS (valores em reais) ===================== */
function monthlyRate(pct, per, compound) { const i = (+pct || 0) / 100; if (per !== 'a') return i; return compound ? Math.pow(1 + i, 1 / 12) - 1 : i / 12; }
function calcSimple(C, pct, per, n, nPer) {
  const months = nPer === 'a' ? n * 12 : n; const im = monthlyRate(pct, per, false);
  const J = C * im * months; return { M: C + J, J, im, months };
}
function calcCompound(C, pct, per, n, nPer, A) {
  const months = nPer === 'a' ? n * 12 : n; const im = monthlyRate(pct, per, true); A = A || 0;
  const f = Math.pow(1 + im, months); const M = C * f + (im === 0 ? A * months : A * (f - 1) / im);
  const invested = C + A * months; return { M, J: M - invested, invested, im, months };
}
/* meses para chegar ao alvo T partindo de P com aporte A e rendimento i (a.m.) */
function calcSavings(T, P, A, pct, months) {
  const i = (+pct || 0) / 100; P = P || 0; A = A || 0; let n = null;
  if (P >= T) n = 0;
  else if (i === 0) n = A > 0 ? Math.ceil((T - P) / A - 1e-9) : null;
  else { const x = (T * i + A) / (P * i + A); n = (A > 0 || P > 0) && x > 0 ? Math.ceil(Math.log(x) / Math.log(1 + i) - 1e-9) : null; }
  let need = null;
  if (months > 0) { const f = Math.pow(1 + i, months); need = i === 0 ? (T - P) / months : (T - P * f) * i / (f - 1); need = Math.max(0, need); }
  return { months: n, need };
}
function calcEmergency(monthly, nMonths, current, A) {
  const target = monthly * nMonths; const missing = Math.max(0, target - (current || 0));
  return { target, missing, months: A > 0 ? Math.ceil(missing / A - 1e-9) : null };
}
/* Tabela Price: parcela P = V·i / (1 − (1+i)^−n); com 1ª parcela no ato: P = V·i / ((1 − (1+i)^−n)(1+i)) */
function pricePmt(V, i, n, firstNow) { if (i === 0) return V / n; const a = (1 - Math.pow(1 + i, -n)) / i; return V / (a * (firstNow ? 1 + i : 1)); }
function rateFromPmt(V, P, n, firstNow) {
  if (P * n <= V + 1e-9) return 0; let lo = 0, hi = 1;
  for (let k = 0; k < 200; k++) { const mid = (lo + hi) / 2; if (pricePmt(V, mid, n, firstNow) > P) hi = mid; else lo = mid; }
  return (lo + hi) / 2;
}
function calcInstallment(o) {
  const V = +o.V || 0, n = Math.max(1, o.n | 0);
  let P, i;
  if (o.mode === 'taxa') { i = (+o.pct || 0) / 100; P = pricePmt(V, i, n, o.firstNow); }
  else { P = +o.P || 0; i = rateFromPmt(V, P, n, o.firstNow); }
  const total = P * n; const r = (+o.invest || 0) / 100;
  const pv = r > 0 ? P * (1 - Math.pow(1 + r, -n)) / r * (o.firstNow ? 1 + r : 1) : total;
  return { P, i, total, interest: total - V, iYear: Math.pow(1 + i, 12) - 1, pvAtInvest: pv };
}
function calcCommute(kmDay, kmL, price, days, extraDay) {
  const liters = kmL > 0 ? kmDay / kmL : 0; const day = liters * price + (extraDay || 0);
  return { litersDay: liters, costDay: day, costMonth: day * days, litersMonth: liters * days };
}
function calcINSS(gross, faixas) {
  let prev = 0, total = 0; const top = faixas[faixas.length - 1].ate; const base = Math.min(gross, top);
  for (const f of faixas) { if (base > prev) { total += (Math.min(base, f.ate) - prev) * f.aliq / 100; prev = f.ate; } }
  return round2(total);
}
function calcIRRF(gross, inss, deps, alimony, T) {
  const legal = inss + (deps || 0) * T.dep + (alimony || 0);
  const usedSimpl = T.simplificado > legal; const ded = Math.max(legal, T.simplificado);
  const base = Math.max(0, gross - ded); let tax = 0;
  for (const f of T.ir) { if (f.ate == null || base <= f.ate) { tax = base * f.aliq / 100 - f.ded; break; } }
  tax = Math.max(0, round2(tax));
  let red = 0; const R = T.red;
  if (R) { if (gross <= R.lim1) red = Math.min(tax, R.max1); else if (gross <= R.lim2) red = Math.min(tax, Math.max(0, R.a - R.b * gross)); }
  red = round2(red);
  return { ded, usedSimpl, base: round2(base), tax, red, ir: round2(Math.max(0, tax - red)) };
}
function calcNetSalary(gross, deps, others, alimony, T) {
  T = T || DEFAULT_TAX; const inss = calcINSS(gross, T.inss); const ir = calcIRRF(gross, inss, deps, alimony, T);
  const net = round2(gross - inss - ir.ir - (others || 0) - (alimony || 0));
  return { inss, ir, net };
}

/* ===================== METAS ===================== */
function goalEntries(g) { return (g.entries || []).slice().sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : (a.ts || 0) - (b.ts || 0)); }
function goalAuto(g) { if (!g.auto) return 0; return sum(regTx().filter(t => t.goalId === g.id && txPaid(t)), t => (t.type === 'despesa' ? 1 : -1) * t.amount) / 100; }
function goalCurrent(g) { let v = +g.start || 0; for (const e of goalEntries(g)) v = e.mode === 'set' ? +e.value : v + (+e.value || 0); return v + goalAuto(g); }
function goalPct(g) {
  const s = +g.start || 0, t = +g.target || 0, c = goalCurrent(g);
  if (t === s) return c >= t ? 1 : 0; return clamp((c - s) / (t - s), 0, 1);
}
function goalStartKey(g) { return g.startDate || (g.createdAt ? keyOfDate(new Date(g.createdAt)) : todayKey()); }
function goalPace(g, today) {
  today = today || todayKey(); const pct = goalPct(g);
  if (g.status === 'concluida' || pct >= 1) return { pct, state: 'concluida', daysLeft: g.deadline ? diffDays(today, g.deadline) : null };
  if (!g.deadline) return { pct, state: 'sem_prazo', daysLeft: null };
  const st = goalStartKey(g); const total = Math.max(1, diffDays(st, g.deadline)); const el = clamp(diffDays(st, today), 0, total);
  const expected = el / total; const daysLeft = diffDays(today, g.deadline);
  return { pct, expected, daysLeft, state: daysLeft < 0 ? 'atrasada' : (pct + 0.1 < expected ? 'atencao' : 'no_ritmo') };
}
function goalViability(g, today) {
  if (g.unit !== 'R$' || !g.deadline) return null; today = today || todayKey();
  const remaining = Math.max(0, (+g.target || 0) - goalCurrent(g));
  const monthsLeft = Math.max(1, mkDiff(monthKey(today), monthKey(g.deadline)) + 1);
  const need = remaining / monthsLeft; const avg = avgFree(3, today);
  return { remaining, monthsLeft, need, avg, ok: avg == null ? null : avg >= need };
}
const GOAL_STATE = { concluida: 'Concluída', no_ritmo: 'No ritmo', atencao: 'Abaixo do ritmo', atrasada: 'Prazo vencido', sem_prazo: 'Sem prazo' };
function fmtGoalVal(v, unit) { if (unit === 'R$') return reais(v); if (unit === '%') return fmtNum(v, 1) + '%'; return fmtNum(v) + (unit ? ' ' + unit : ''); }

/* ===================== HÁBITOS ===================== */
function habitStart(h) { return h.startDate || (h.createdAt ? keyOfDate(new Date(h.createdAt)) : todayKey()); }
function habitScheduledOn(h, k) {
  if (k < habitStart(h)) return false; const f = h.freq || { type: 'daily' };
  if (f.type === 'weekdays') return (f.days || []).map(Number).includes(weekday(k));
  return true;
}
function habitDone(h, k) { return !!(h.log && h.log[k]); }
function weekCount(h, wkStart) { let n = 0; for (let i = 0; i < 7; i++) if (habitDone(h, addDays(wkStart, i))) n++; return n; }
function habitStreak(h, today) {
  today = today || todayKey(); const f = h.freq || { type: 'daily' }; const st = habitStart(h);
  if (f.type === 'perWeek') {
    const need = Math.max(1, f.n | 0); let wk = startOfWeek(today, 0), s = 0;
    if (weekCount(h, wk) >= need) s++; wk = addDays(wk, -7);
    while (wk >= startOfWeek(st, 0) && weekCount(h, wk) >= need && s < 600) { s++; wk = addDays(wk, -7); }
    return { n: s, unit: s === 1 ? 'semana' : 'semanas' };
  }
  let k = today, s = 0; if (habitScheduledOn(h, k) && !habitDone(h, k)) k = addDays(k, -1);
  for (let i = 0; i < 4000 && k >= st; i++) { if (habitScheduledOn(h, k)) { if (habitDone(h, k)) s++; else break; } k = addDays(k, -1); }
  return { n: s, unit: s === 1 ? 'dia' : 'dias' };
}
function habitBest(h, today) {
  today = today || todayKey(); const f = h.freq || { type: 'daily' }; let best = 0, cur = 0;
  if (f.type === 'perWeek') { const need = Math.max(1, f.n | 0); for (let wk = startOfWeek(habitStart(h), 0); wk <= today; wk = addDays(wk, 7)) { if (weekCount(h, wk) >= need) { cur++; best = Math.max(best, cur); } else if (wk < startOfWeek(today, 0)) cur = 0; } return best; }
  for (let k = habitStart(h), i = 0; k <= today && i < 4000; k = addDays(k, 1), i++) { if (!habitScheduledOn(h, k)) continue; if (habitDone(h, k)) { cur++; best = Math.max(best, cur); } else if (k < today) cur = 0; }
  return best;
}
function habitRate(h, today, days) {
  today = today || todayKey(); days = days || 30; const f = h.freq || { type: 'daily' };
  if (f.type === 'perWeek') { let done = 0, need = 0; for (let i = 0; i < Math.ceil(days / 7); i++) { const wk = addDays(startOfWeek(today, 0), -7 * i); if (wk < startOfWeek(habitStart(h), 0)) break; need += Math.max(1, f.n | 0); done += Math.min(weekCount(h, wk), Math.max(1, f.n | 0)); } return need ? done / need : 0; }
  let sch = 0, done = 0; for (let i = 0; i < days; i++) { const k = addDays(today, -i); if (!habitScheduledOn(h, k)) continue; sch++; if (habitDone(h, k)) done++; }
  return sch ? done / sch : 0;
}
function freqLabel(h) {
  const f = h.freq || { type: 'daily' };
  if (f.type === 'weekdays') return (f.days || []).slice().sort((a, b) => a - b).map(d => DIAS_C[d]).join(', ') || 'Nenhum dia';
  if (f.type === 'perWeek') return (f.n | 0) + 'x por semana';
  return 'Todos os dias';
}
const ROUTINES = { manha: 'Manhã', tarde: 'Tarde', noite: 'Noite', livre: 'Qualquer horário' };

/* ===================== ESTUDOS ===================== */
const REVIEW_OFFSETS = [1, 7, 30];
function reviewsDue(today, horizon) {
  today = today || todayKey(); const lim = addDays(today, horizon || 0); const out = [];
  for (const s of all('session')) {
    if (!s.review) continue;
    for (const off of REVIEW_OFFSETS) { const d = addDays(s.date, off); if (d > lim || (s.revDone || []).includes(off)) continue; out.push({ s, off, date: d, late: d < today }); }
  }
  return out.sort((a, b) => a.date < b.date ? -1 : 1);
}
function studyMinutes(subjectId, from, to) { return sum(all('session').filter(s => (!subjectId || s.subjectId === subjectId) && s.date >= from && s.date <= to), s => s.minutes); }
function subjectAvg(subjectId) {
  const ex = all('exam').filter(e => e.subjectId === subjectId && e.grade != null && (+e.max || 10) > 0);
  const w = sum(ex, e => +e.weight || 1); if (!w) return null;
  return sum(ex, e => (e.grade / (+e.max || 10)) * 10 * (+e.weight || 1)) / w;
}
const OPP_STAGES = { interesse: 'Interesse', inscrito: 'Inscrito', andamento: 'Em andamento', entrevista: 'Entrevista', aprovado: 'Aprovado', recusado: 'Não seguiu', desistiu: 'Desisti' };

/* ===================== ALERTAS ===================== */
function computeAlerts(today, nowM) {
  today = today || todayKey(); nowM = nowM == null ? nowMin() : nowM;
  return memo('alerts:' + today + ':' + Math.floor(nowM / 5), () => {
    const N = settings().notif; const out = [];
    const add = (key, cat, level, title, detail, route, sort) => out.push({ key, cat, level, title, detail, route, sort: sort || '' });
    if (N.tarefas) for (const t of all('task')) {
      if (t.status === 'done' || !t.due) continue;
      if (t.due < today) add('tlate:' + t.id + ':' + t.due, 'tarefas', 'alta', 'Tarefa atrasada', t.title + ' · venceu ' + relDay(t.due, today), 'tarefas', t.due);
      else if (t.due === today) add('ttoday:' + t.id + ':' + today, 'tarefas', 'media', 'Tarefa para hoje', t.title + (t.dueTime ? ' · até ' + t.dueTime : ''), 'tarefas', today + (t.dueTime || ''));
    }
    if (N.agenda) {
      for (const i of agendaItems(today, addDays(today, 1))) {
        if (i.type !== 'event' || i.done || i.allDay || i.start == null) continue;
        const mins = diffDays(today, i.date) * 1440 + i.start - nowM; if (mins < -10) continue;
        const rem = i.reminders && i.reminders.length ? Math.max.apply(null, i.reminders) : 0;
        if (rem > 0 && mins <= rem) add('evsoon:' + i.k, 'agenda', mins <= 15 ? 'alta' : 'media', mins <= 0 ? 'Acontecendo agora' : 'Começa em ' + fmtDur(mins), i.title + ' · ' + fmtMin(i.start) + (i.date !== today ? ' de amanhã' : ''), 'agenda', i.date + fmtMin(i.start));
      }
      const wk = markConflicts(agendaItems(today, addDays(today, 7), { money: false }).filter(i => i.endDate >= today)); const days = {};
      for (const i of wk) if (i.conflict) (days[i.date] || (days[i.date] = new Set())).add(i.title);
      for (const d in days) add('conf:' + d + ':' + [...days[d]].sort().join('|'), 'agenda', 'media', 'Conflito de horário ' + relDay(d, today), [...days[d]].join(' × '), 'agenda', d);
    }
    if (N.financas) {
      for (const b of upcomingBills(today, 3)) {
        const key = b.kind === 'bill' ? 'bill:' + b.t.id : 'inv:' + b.c.id + ':' + b.mk;
        add(key, 'financas', b.late ? 'alta' : 'media', (b.kind === 'bill' ? (b.late ? 'Conta vencida' : 'Conta a vencer') : (b.late ? 'Fatura vencida' : 'Fatura a vencer')),
          b.title + ' · ' + money(b.amount) + ' · ' + (b.late ? 'venceu ' : 'vence ') + relDay(b.due, today), 'financas', b.due);
      }
      const mk = monthKey(today);
      for (const b of budgetStatus(mk)) {
        if (b.pct >= 1) add('bud100:' + b.cat + ':' + mk, 'financas', 'alta', 'Orçamento ultrapassado', catName('exp', b.cat) + ' · ' + money(b.spent) + ' de ' + money(b.limit), 'financas', '');
        else if (b.pct >= 0.8) add('bud80:' + b.cat + ':' + mk, 'financas', 'media', 'Orçamento em ' + fmtPct(b.pct * 100), catName('exp', b.cat) + ' · restam ' + money(b.remaining), 'financas', '');
      }
    }
    if (N.metas) for (const g of all('goal')) {
      if (g.status === 'concluida' || g.status === 'pausada') continue; const p = goalPace(g, today);
      if (p.state === 'atrasada') add('glate:' + g.id, 'metas', 'media', 'Prazo da meta passou', g.title + ' · ' + fmtPct(p.pct * 100) + ' concluída', 'metas', g.deadline);
      else if (p.daysLeft != null && p.daysLeft <= 7 && p.state !== 'concluida') add('gsoon:' + g.id, 'metas', 'media', 'Prazo de meta ' + inDays(g.deadline, today), g.title + ' · ' + fmtPct(p.pct * 100) + ' concluída', 'metas', g.deadline);
      else if (p.state === 'atencao') add('gbehind:' + g.id + ':' + monthKey(today), 'metas', 'info', 'Meta abaixo do ritmo', g.title + ' · ' + fmtPct(p.pct * 100) + ' (o esperado hoje seria ' + fmtPct(p.expected * 100) + ')', 'metas', '');
    }
    if (N.estudos) {
      for (const e of all('exam')) {
        if (!e.date || e.date < today || e.grade != null) continue; const d = diffDays(today, e.date);
        if (d <= 7) add('exam:' + e.id + ':' + e.date, 'estudos', d <= 2 ? 'alta' : 'media', (e.type === 'prova' ? 'Prova ' : 'Entrega ') + inDays(e.date, today), e.title + (e.time ? ' · ' + e.time : ''), 'estudos', e.date);
      }
      const rv = reviewsDue(today); if (rv.length) add('rev:' + today + ':' + rv.length, 'estudos', 'info', 'Revisões para hoje', plural(rv.length, 'revisão pendente', 'revisões pendentes'), 'estudos', today);
      for (const o of all('opp')) for (const iv of (o.interviews || [])) { const d = iv.date ? diffDays(today, iv.date) : -1; if (d >= 0 && d <= 3) add('iv:' + iv.id, 'estudos', 'media', 'Entrevista ' + inDays(iv.date, today), (o.title || '') + (o.org ? ' · ' + o.org : '') + (iv.time ? ' · ' + iv.time : ''), 'estudos', iv.date); }
    }
    if (N.habitos && nowM >= 18 * 60) {
      const pend = all('habit').filter(h => !h.archived && (h.freq || {}).type !== 'perWeek' && habitScheduledOn(h, today) && !habitDone(h, today));
      if (pend.length) add('hab:' + today, 'habitos', 'info', 'Hábitos de hoje em aberto', pend.slice(0, 3).map(h => h.title).join(', ') + (pend.length > 3 ? ' e mais ' + (pend.length - 3) : ''), 'habitos', today);
    }
    const L = { alta: 0, media: 1, info: 2 };
    out.sort((a, b) => L[a.level] - L[b.level] || (a.sort < b.sort ? -1 : a.sort > b.sort ? 1 : 0));
    return out;
  });
}

/* ===================== CALENDÁRIO .ICS ===================== */
const ICS_DAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
function icsText(s) { return String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n'); }
function utf8len(ch) { const c = ch.codePointAt(0); return c < 0x80 ? 1 : c < 0x800 ? 2 : c < 0x10000 ? 3 : 4; }
function icsFold(line) {
  const out = []; let cur = '', bytes = 0;
  for (const ch of line) { const b = utf8len(ch); if (bytes + b > 74) { out.push(cur); cur = ' ' + ch; bytes = 1 + b; } else { cur += ch; bytes += b; } }
  out.push(cur); return out.join('\r\n');
}
function icsDate(k) { return k.replace(/-/g, ''); }
function icsDT(k, min) { return icsDate(k) + 'T' + pad2(Math.floor(min / 60)) + pad2(min % 60) + '00'; }
function icsStamp() { const d = new Date(); return d.getUTCFullYear() + pad2(d.getUTCMonth() + 1) + pad2(d.getUTCDate()) + 'T' + pad2(d.getUTCHours()) + pad2(d.getUTCMinutes()) + pad2(d.getUTCSeconds()) + 'Z'; }
function icsRRule(ev) {
  const r = ev.rrule; const parts = ['FREQ=' + r.freq.toUpperCase()]; const iv = (r.interval | 0) || 1; if (iv > 1) parts.push('INTERVAL=' + iv);
  if (r.freq === 'weekly') parts.push('BYDAY=' + (r.byDay && r.byDay.length ? r.byDay : [weekday(ev.date)]).map(d => ICS_DAYS[d]).join(','));
  if (r.freq === 'monthly') {
    const p = splitKey(ev.date);
    if (r.monthMode === 'nth') parts.push('BYDAY=' + (p[2] + 7 > dim(p[0], p[1]) ? '-1' : Math.ceil(p[2] / 7)) + ICS_DAYS[weekday(ev.date)]);
    else parts.push('BYMONTHDAY=' + p[2]);
  }
  if (isKey(r.until)) parts.push('UNTIL=' + (ev.allDay ? icsDate(r.until) : icsDate(r.until) + 'T235959'));
  else if ((r.count | 0) > 0) parts.push('COUNT=' + (r.count | 0));
  return 'RRULE:' + parts.join(';');
}
/* o: {uid,title,desc,loc,date,endDate,allDay,start,end,rrule,exdates,alarms} */
function icsEvent(o) {
  const L = ['BEGIN:VEVENT', 'UID:' + o.uid, 'DTSTAMP:' + icsStamp(), 'SUMMARY:' + icsText(o.title)];
  if (o.allDay || o.start == null) { L.push('DTSTART;VALUE=DATE:' + icsDate(o.date), 'DTEND;VALUE=DATE:' + icsDate(addDays(o.endDate || o.date, 1))); }
  else {
    let endK = o.endDate || o.date, end = o.end != null ? o.end : o.start + 60; if (end <= o.start && endK === o.date) endK = addDays(o.date, 1);
    if (end >= 1440) { end -= 1440; endK = addDays(endK, 1); }
    L.push('DTSTART:' + icsDT(o.date, o.start), 'DTEND:' + icsDT(endK, end));
  }
  if (o.rrule) L.push(icsRRule(o.rrule));
  if (o.exdates && o.exdates.length) L.push(o.allDay || o.start == null ? 'EXDATE;VALUE=DATE:' + o.exdates.map(icsDate).join(',') : 'EXDATE:' + o.exdates.map(k => icsDT(k, o.start)).join(','));
  if (o.desc) L.push('DESCRIPTION:' + icsText(o.desc)); if (o.loc) L.push('LOCATION:' + icsText(o.loc));
  for (const m of (o.alarms || [])) {
    let trig; if (o.allDay || o.start == null) { const off = 540 - m; trig = off >= 0 ? 'PT' + off + 'M' : '-PT' + (-off) + 'M'; } else trig = m > 0 ? '-PT' + m + 'M' : 'PT0M';
    L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsText(o.title), 'TRIGGER:' + trig, 'END:VALARM');
  }
  L.push('END:VEVENT'); return L;
}
function buildICS(entries, name) {
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//LIFE OS//Agenda pessoal//PT-BR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:' + icsText(name || 'LIFE OS')];
  for (const e of entries) L.push.apply(L, icsEvent(e));
  L.push('END:VCALENDAR'); return L.map(icsFold).join('\r\n') + '\r\n';
}
function eventToIcs(ev) {
  return { uid: 'ev-' + ev.id + '@lifeos', title: ev.title, desc: ev.description, loc: ev.location, date: ev.date, endDate: ev.endDate || ev.date, allDay: !!ev.allDay,
    start: ev.allDay ? null : tmin(ev.startTime), end: ev.allDay ? null : tmin(ev.endTime), rrule: ev.rrule && ev.rrule.freq ? ev : null, exdates: ev.exdates || [], alarms: ev.reminders || [] };
}
function exportIcsEntries(opts, today) {
  today = today || todayKey(); const until = addDays(today, 186); const out = [];
  if (opts.events) for (const ev of all('event')) { if (!ev.rrule && (ev.endDate || ev.date) < addDays(today, -30)) continue; out.push(eventToIcs(ev)); }
  if (opts.tasks) for (const t of all('task')) { if (t.status === 'done' || !t.due || t.due < today) continue; const tm = tmin(t.dueTime); out.push({ uid: 'task-' + t.id + '@lifeos', title: 'Tarefa: ' + t.title, desc: t.notes, date: t.due, allDay: tm == null, start: tm, end: tm == null ? null : tm + 30, alarms: [tm == null ? 0 : 30] }); }
  if (opts.bills) {
    for (const t of txByDate(today, until)) if (t.type === 'despesa' && !txPaid(t)) out.push({ uid: 'bill-' + String(t.id).replace(/@/g, '-') + '@lifeos', title: 'Conta: ' + (t.desc || catName('exp', t.category)) + ' (' + money(t.amount) + ')', date: t.date, allDay: true, alarms: [0, 1440] });
    for (const c of cards()) for (let mk = monthKey(today); mk <= monthKey(until); mk = mkAdd(mk, 1)) { const inv = cardInvoice(c, mk); if (inv.paid || inv.total <= 0 || inv.due < today) continue; out.push({ uid: 'inv-' + c.id + '-' + mk + '@lifeos', title: 'Fatura ' + c.name + ' (' + money(inv.total) + ')', date: inv.due, allDay: true, alarms: [0, 1440] }); }
  }
  if (opts.study) {
    for (const e of all('exam')) { if (!e.date || e.date < today) continue; const tm = tmin(e.time); out.push({ uid: 'exam-' + e.id + '@lifeos', title: (e.type === 'prova' ? 'Prova: ' : 'Entrega: ') + e.title, date: e.date, allDay: tm == null, start: tm, end: tm == null ? null : tm + 120, alarms: [1440] }); }
    for (const o of all('opp')) for (const iv of (o.interviews || [])) { if (!iv.date || iv.date < today) continue; const tm = tmin(iv.time); out.push({ uid: 'iv-' + iv.id + '@lifeos', title: 'Entrevista: ' + (o.org || o.title), desc: iv.notes, date: iv.date, allDay: tm == null, start: tm, end: tm == null ? null : tm + 60, alarms: [60, 1440] }); }
  }
  return out;
}

/* --- store.js --- */
/* ===== LIFE OS · dados: memória + nuvem (db do Claude) ou aparelho (IndexedDB) ===== */
const KINDS = ['settings', 'event', 'task', 'project', 'note', 'tx', 'account', 'budget', 'goal', 'habit', 'subject', 'session', 'exam', 'opp', 'alertstate', 'ailog', 'chat'];
const DB = {}; for (const k of KINDS) DB[k] = new Map();
const _allCache = {};
function all(kind) { let a = _allCache[kind]; if (!a) a = _allCache[kind] = Array.from((DB[kind] || new Map()).values()); return a; }
function getRec(kind, id) { const m = DB[kind]; return (m && m.get(id)) || null; }
function touchData() { DATA_VERSION++; for (const k in _allCache) delete _allCache[k]; }
function updatedAtOf(json) { const m = /"updatedAt":(\d+)/.exec(json || ''); return m ? +m[1] : 0; }

const Store = {
  mode: 'memory', status: 'loading', backend: null, listeners: new Set(), _parsed: new Map(), error: null,
  use(backend) { this.backend = backend; this.mode = backend.kind; },
  apply(map, remote) {
    const next = {}; for (const k of KINDS) next[k] = new Map();
    for (const [key, v] of map) {
      const i = key.indexOf('|'); const kind = key.slice(0, i), id = key.slice(i + 1); if (!next[kind] || !v || !v.json) continue;
      let p = this._parsed.get(key);
      if (!p || p.json !== v.json) { try { p = { json: v.json, rec: JSON.parse(v.json) }; } catch (e) { continue; } this._parsed.set(key, p); }
      if (p.rec && typeof p.rec === 'object') next[kind].set(id, p.rec);
    }
    for (const key of Array.from(this._parsed.keys())) if (!map.has(key)) this._parsed.delete(key);
    for (const k of KINDS) DB[k] = next[k];
    touchData(); this.emit(!!remote);
  },
  put(kind, rec) {
    if (!rec.id) rec.id = uid(); const now = Date.now(); rec.updatedAt = now; if (!rec.createdAt) rec.createdAt = now;
    const json = JSON.stringify(rec); const key = kind + '|' + rec.id;
    this._parsed.set(key, { json, rec }); DB[kind].set(rec.id, rec); touchData();
    if (this.backend) this.backend.write(kind, rec.id, json);
    this.emit(false); return rec;
  },
  putMany(kind, recs) { for (const r of recs) this.put(kind, r); },
  del(kind, id) {
    if (!DB[kind].has(id)) return; this._parsed.delete(kind + '|' + id); DB[kind].delete(id); touchData();
    if (this.backend) this.backend.write(kind, id, null);
    this.emit(false);
  },
  emit(remote) { for (const f of this.listeners) { try { f(remote); } catch (e) { console.error(e); } } },
  allJson() { const o = {}; for (const [k, p] of this._parsed) o[k] = p.json; return o; },
  exportObj() { const data = {}; for (const k of KINDS) { if (k === 'chat') continue; data[k] = all(k); } return { app: 'LIFE OS', version: 1, exportedAt: new Date().toISOString(), data }; },
  pending() { return this.backend && this.backend.pendingCount ? this.backend.pendingCount() : 0; }
};

/* ----- nuvem: documentos-pedaço em data/users/<id>/c-<tipo>-<aleatório>, cada um com {k, items:{id: json|null}} ----- */
function CloudBackend(db, uidv) {
  const SOFT = 80000, HARD = 150000; /* folga para o limite de 256 KiB por documento */
  const col = db.collection('data/users/' + uidv);
  const self = { kind: 'cloud', ready: false, docs: new Map(), sizes: new Map(), where: new Map(), chunkKind: new Map(), created: new Set() };
  const pend = new Map();      // chunkId -> Map(key -> json|null)
  const latest = new Map();    // key -> {json, acked}
  const flushing = new Set(); const retries = new Map();
  let onData = null, onStatus = null;
  function recompute() {
    const best = new Map(); self.sizes = new Map();
    for (const [cid, b] of self.docs) {
      let size = 0; self.chunkKind.set(cid, b.k); self.created.add(cid);
      for (const id in (b.items || {})) {
        const j = b.items[id]; size += id.length + (j ? j.length : 4) + 6; if (j == null) continue;
        const key = b.k + '|' + id; const prev = best.get(key); const u = updatedAtOf(j);
        if (!prev || u > prev.u) best.set(key, { json: j, chunk: cid, u });
      }
      self.sizes.set(cid, size);
    }
    for (const [key, v] of latest) {
      const srv = best.get(key);
      if (v.acked && ((v.json == null && !srv) || (srv && srv.json === v.json))) { latest.delete(key); continue; }
      if (v.json == null) best.delete(key); else best.set(key, { json: v.json, chunk: self.where.get(key) || (srv && srv.chunk), u: Infinity });
    }
    for (const [key, v] of best) if (v.chunk) self.where.set(key, v.chunk);
    for (const key of Array.from(self.where.keys())) if (!best.has(key) && !latest.has(key)) self.where.delete(key);
    return best;
  }
  function chunkSize(cid) { let s = self.sizes.get(cid) || 0; const m = pend.get(cid); if (m) for (const [k, j] of m) s += k.length + (j ? j.length : 4); return s; }
  function pickChunk(kind, len) {
    for (const [cid, k] of self.chunkKind) if (k === kind && chunkSize(cid) + len < SOFT) return cid;
    const cid = 'c-' + kind + '-' + Math.random().toString(36).slice(2, 10); self.chunkKind.set(cid, kind); return cid;
  }
  function queue(cid, key, json) { let m = pend.get(cid); if (!m) pend.set(cid, m = new Map()); m.set(key, json); }
  self.write = (kind, id, json) => {
    const key = kind + '|' + id; const len = (json ? json.length : 4) + id.length + 6;
    let cid = self.where.get(key);
    if (json == null) { if (!cid) { latest.delete(key); return; } queue(cid, key, null); }
    else if (cid && chunkSize(cid) + len < HARD) queue(cid, key, json);
    else { const n = pickChunk(kind, len); if (cid && cid !== n) queue(cid, key, null); queue(n, key, json); cid = n; self.where.set(key, n); }
    latest.set(key, { json, acked: false });
    if (self.ready) for (const c of pend.keys()) flush(c);
    if (onStatus) onStatus('saving');
  };
  async function flush(cid) {
    if (flushing.has(cid) || !self.ready) return;
    const m = pend.get(cid); if (!m || !m.size) return;
    const batch = new Map(m); const items = {};
    for (const [key, j] of batch) items[key.slice(key.indexOf('|') + 1)] = j;
    flushing.add(cid);
    const exists = self.created.has(cid);
    try {
      if (exists) await col.doc(cid).update({ items, t: Date.now() });
      else { await col.doc(cid).set({ k: self.chunkKind.get(cid), items, t: Date.now() }); self.created.add(cid); }
      for (const [key, j] of batch) { if (m.get(key) === j) m.delete(key); }
      for (const key of batch.keys()) { let still = false; for (const mm of pend.values()) if (mm.has(key)) { still = true; break; } const l = latest.get(key); if (!still && l) l.acked = true; }
      retries.delete(cid); Store.error = null;
    } catch (e) {
      const code = e && e.code; const n = (retries.get(cid) || 0) + 1; retries.set(cid, n); flushing.delete(cid);
      if (code === 'invalid_argument' && exists) {
        /* update exige documento existente: só recria o pedaço se ele realmente sumiu (nunca sobrescreve dados) */
        let gone = false; try { const sn = await col.doc(cid).get(); gone = !sn.exists; } catch (e2) { /* sem resposta */ }
        if (gone && n <= 2) { self.created.delete(cid); setTimeout(() => flush(cid), 50); return; }
        Store.error = 'save'; if (onStatus) onStatus('error', e); return;
      }
      if (code === 'revoked' || code === 'not_granted') Store.error = 'revoked';
      else if (code === 'quota_exceeded') Store.error = 'quota';
      else Store.error = 'save';
      if (n <= 4 && Store.error === 'save') setTimeout(() => flush(cid), 800 * n + Math.random() * 500);
      if (onStatus) onStatus('error', e); return;
    }
    flushing.delete(cid);
    if (m.size) setTimeout(() => flush(cid), 30);
    else if (onStatus && !self.pendingCount()) onStatus('saved');
  }
  self.pendingCount = () => { let n = 0; for (const m of pend.values()) n += m.size; return n; };
  self.start = (dataCb, statusCb) => {
    onData = dataCb; onStatus = statusCb;
    let timer = setTimeout(() => { timer = null; onStatus('slow'); }, 10000);
    self.unsub = col.onSnapshot(snap => {
      self.docs = new Map(); for (const d of snap.docs) { const b = d.data(); if (b && b.items && b.k) self.docs.set(d.id, b); }
      const best = recompute();
      if (!snap.metadata.fromCache && !self.ready) { self.ready = true; if (timer) { clearTimeout(timer); timer = null; } onStatus('ready'); for (const c of pend.keys()) flush(c); }
      else if (!snap.metadata.fromCache && timer) { clearTimeout(timer); timer = null; }
      onData(best, true, snap.metadata);
    }, err => { if (timer) { clearTimeout(timer); timer = null; } Store.error = (err && err.code) === 'revoked' ? 'revoked' : 'load'; onStatus('error', err); });
  };
  self.wipe = async () => {
    pend.clear(); latest.clear(); const ids = Array.from(new Set([...self.docs.keys(), ...self.created]));
    for (const cid of ids) { try { await col.doc(cid).delete(); } catch (e) { /* segue */ } }
    self.created.clear(); self.chunkKind.clear(); self.where.clear();
  };
  return self;
}

/* ----- aparelho: IndexedDB, com localStorage e memória como reserva ----- */
function LocalBackend() {
  const self = { kind: 'local', ready: false }; let idb = null, ls = false; const q = new Map(); let timer = null;
  function open() { return new Promise((res, rej) => { const r = indexedDB.open('lifeos', 1); r.onupgradeneeded = () => r.result.createObjectStore('records'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); r.onblocked = () => rej(new Error('blocked')); }); }
  function readAll(d) { return new Promise((res, rej) => { const tx = d.transaction('records', 'readonly'); const st = tx.objectStore('records'); const out = new Map(); const rq = st.openCursor(); rq.onsuccess = () => { const c = rq.result; if (c) { out.set(String(c.key), { json: c.value }); c.continue(); } else res(out); }; rq.onerror = () => rej(rq.error); }); }
  function flush() {
    timer = null; if (!q.size) return; const batch = new Map(q); q.clear();
    if (idb) { try { const tx = idb.transaction('records', 'readwrite'); const st = tx.objectStore('records'); for (const [k, j] of batch) { if (j == null) st.delete(k); else st.put(j, k); } tx.onerror = () => { Store.error = 'save'; }; } catch (e) { Store.error = 'save'; } }
    else if (ls) { try { localStorage.setItem('lifeos-data', JSON.stringify(Store.allJson())); } catch (e) { Store.error = 'save'; } }
  }
  self.flushNow = flush;
  self.write = (kind, id, json) => { q.set(kind + '|' + id, json); if (!timer) timer = setTimeout(flush, 50); };
  self.pendingCount = () => q.size;
  self.start = async (onData, onStatus) => {
    try { if (!window.indexedDB) throw new Error('sem indexedDB'); idb = await open(); const m = await readAll(idb); self.ready = true; onData(m, false); onStatus('ready'); }
    catch (e) {
      try { const raw = localStorage.getItem('lifeos-data'); ls = true; const o = raw ? JSON.parse(raw) : {}; self.ready = true; onData(new Map(Object.keys(o).map(k => [k, { json: o[k] }])), false); onStatus('ready'); }
      catch (e2) { self.kind = 'memory'; Store.mode = 'memory'; self.ready = true; onData(new Map(), false); onStatus('ready'); }
    }
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* opcional */ }
    try { document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); }); window.addEventListener('pagehide', flush); } catch (e) { /* ok */ }
  };
  self.wipe = async () => { q.clear(); if (idb) { await new Promise(res => { const tx = idb.transaction('records', 'readwrite'); tx.objectStore('records').clear(); tx.oncomplete = res; tx.onerror = res; }); } if (ls) { try { localStorage.removeItem('lifeos-data'); } catch (e) { /* ok */ } } };
  return self;
}

/* --- ui.js --- */
/* ===== LIFE OS · interface: ícones, casca, folhas, diálogos, avisos e campos ===== */
const ICONS = {
  home: '<path d="M3.5 10.5 12 3.5l8.5 7V20a1 1 0 0 1-1 1H15v-6H9v6H4.5a1 1 0 0 1-1-1z"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/>',
  wallet: '<path d="M3.5 7.5A2.5 2.5 0 0 1 6 5h12.5a2 2 0 0 1 2 2v11.5a2 2 0 0 1-2 2H6a2.5 2.5 0 0 1-2.5-2.5z"/><path d="M3.5 8.5h17M15.5 14h2"/>',
  checkSquare: '<rect x="3.5" y="3.5" width="17" height="17" rx="3.5"/><path d="m8 12.2 2.8 2.8L16.2 9"/>',
  grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.8"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  chevL: '<path d="m15 18-6-6 6-6"/>', chevR: '<path d="m9 18 6-6-6-6"/>', chevD: '<path d="m6 9 6 6 6-6"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
  repeat: '<path d="M17 2.5 20.5 6 17 9.5"/><path d="M3.5 11V9.5a3.5 3.5 0 0 1 3.5-3.5h13.5"/><path d="M7 21.5 3.5 18 7 14.5"/><path d="M20.5 13v1.5a3.5 3.5 0 0 1-3.5 3.5H3.5"/>',
  book: '<path d="M4 19V5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5 2.5 2.5 0 0 0 6.5 23H20"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M8.5 7V5.5a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2V7M3 12.5h18"/>',
  sparkle: '<path d="M12 3.5 13.9 9a2 2 0 0 0 1.2 1.2l5.4 1.8-5.4 1.8a2 2 0 0 0-1.2 1.2L12 20.5 10.1 15a2 2 0 0 0-1.2-1.2L3.5 12l5.4-1.8A2 2 0 0 0 10.1 9z"/>',
  bell: '<path d="M6 16.5V11a6 6 0 1 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M5.5 7l1 12.5a2 2 0 0 0 2 1.5h7a2 2 0 0 0 2-1.5l1-12.5M9 7V4.5h6V7"/>',
  edit: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  card: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6.5 15h4"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  note: '<path d="M5 3.5h10l4 4V20a.5.5 0 0 1-.5.5h-13A.5.5 0 0 1 5 20z"/><path d="M15 3.5V8h4M8.5 12.5h7M8.5 16h5"/>',
  folder: '<path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4.3l2 2.5h8.7A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z"/>',
  download: '<path d="M12 3.5v12M7 11l5 5 5-5M4.5 20.5h15"/>', upload: '<path d="M12 16V4M7 8.5l5-5 5 5M4.5 20.5h15"/>',
  send: '<path d="M4.5 12 20 4.5 15.5 20l-3.5-6.5z"/><path d="m12 13.5 8-9"/>', stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="2"/>',
  play: '<path d="M7.5 5v14l11-7z"/>', pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z"/><circle cx="12" cy="10" r="2.3"/>',
  warn: '<path d="M12 3.5 21.5 20h-19z"/><path d="M12 10v4.5M12 17.4v.1"/>', info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8v.1"/>',
  calc: '<rect x="5" y="2.5" width="14" height="19" rx="2.5"/><path d="M8.5 6.5h7M8.5 11h.1M12 11h.1M15.5 11h.1M8.5 14.5h.1M12 14.5h.1M15.5 14.5h.1M8.5 18h.1M12 18h3.5"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>', down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  filter: '<path d="M4 5h16l-6 7.5V19l-4 1.5v-8z"/>', undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  flame: '<path d="M12 21.5c3.6 0 6.5-2.6 6.5-6.3 0-4.4-3.7-6.6-4.6-10.7-2 1.3-3.4 3.6-3.6 6-1-.8-1.6-2-1.8-3.2C6.8 9.2 5.5 11.4 5.5 15.2c0 3.7 2.9 6.3 6.5 6.3z"/>',
  dots: '<circle cx="5.5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18.5" cy="12" r="1.4"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  cloud: '<path d="M7 18.5a4.5 4.5 0 0 1-.4-9A6 6 0 0 1 18 8.6a4 4 0 0 1-.5 9.9z"/>', phone: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
  inbox: '<path d="M3.5 13.5 6 5.5h12l2.5 8V19a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19z"/><path d="M3.5 13.5H8l1.5 2.5h5l1.5-2.5h4.5"/>',
  list: '<path d="M8.5 6.5h12M8.5 12h12M8.5 17.5h12M4 6.5h.1M4 12h.1M4 17.5h.1"/>'
};
function ico(n, cls) { return '<svg class="ico' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (ICONS[n] || '') + '</svg>'; }
function $(s, r) { return (r || document).querySelector(s); }
function $$(s, r) { return Array.from((r || document).querySelectorAll(s)); }

const UI = {
  route: 'hoje',
  ag: { mode: 'dia', date: todayKey(), show: { event: true, task: true, bill: true, invoice: true, exam: true, interview: true }, cats: [] },
  fin: { tab: 'resumo', mk: monthKey(todayKey()), type: 'todos', status: 'todos', cat: '', q: '', card: '' },
  tk: { tab: 'tarefas', filter: 'abertas', project: '', prio: '', q: '' },
  goals: { filter: 'ativas' }, st: { tab: 'estudos' }, al: { hist: false }
};
const ACT = {}, FORMS = {}, CHG = {}, INP = {}, VIEWS = {};
const NAV = [
  { r: 'hoje', l: 'Hoje', i: 'home', tab: 1 }, { r: 'agenda', l: 'Agenda', i: 'calendar', tab: 1 },
  { r: 'financas', l: 'Finanças', i: 'wallet', tab: 1 }, { r: 'tarefas', l: 'Tarefas', i: 'checkSquare', tab: 1 },
  { r: 'metas', l: 'Metas', i: 'target' }, { r: 'habitos', l: 'Hábitos', i: 'repeat' },
  { r: 'estudos', l: 'Estudos e carreira', i: 'book' }, { r: 'assistente', l: 'Assistente', i: 'sparkle' },
  { r: 'alertas', l: 'Alertas', i: 'bell' }, { r: 'ajustes', l: 'Ajustes', i: 'gear' }
];
const ROUTES = NAV.map(n => n.r).concat(['mais']);

/* ----- casca do app ----- */
function shellHtml() {
  return `<aside class="side" aria-label="Seções"><div class="brand">${logoSvg(28)}<b>LIFE OS</b></div><nav class="side-nav">${NAV.map(n => `<a href="#${n.r}" data-nav="${n.r}">${ico(n.i)}<span>${esc(n.l)}</span>${n.r === 'alertas' ? '<i class="badge" data-badge hidden></i>' : ''}</a>`).join('')}</nav><div class="side-foot" id="side-foot"></div></aside>
  <div class="main"><header class="top"><div class="top-in"><button type="button" class="icon-btn back" data-a="back" aria-label="Voltar" hidden>${ico('chevL')}</button><h1 id="title">LIFE OS</h1><div class="top-act"><span class="sync" id="sync" aria-live="polite"></span><a href="#alertas" class="icon-btn bell" aria-label="Alertas">${ico('bell')}<i class="badge" data-badge hidden></i></a><button type="button" class="icon-btn add" data-a="quick-add" aria-label="Adicionar">${ico('plus')}</button></div></div></header>
  <div id="banner"></div><main id="view" tabindex="-1"></main></div>
  <nav class="tabs" aria-label="Navegação">${NAV.filter(n => n.tab).map(n => `<a href="#${n.r}" data-nav="${n.r}">${ico(n.i)}<span>${esc(n.l)}</span></a>`).join('')}<a href="#mais" data-nav="mais">${ico('grid')}<span>Mais</span></a></nav>`;
}
function logoSvg(s) { return `<svg width="${s}" height="${s}" viewBox="0 0 512 512" aria-hidden="true"><rect width="512" height="512" rx="112" fill="#0b0b0c"/><circle cx="256" cy="256" r="150" fill="none" stroke="#2a2a2e" stroke-width="56"/><path d="M256 106a150 150 0 1 1-150 150" fill="none" stroke="#b8f5d0" stroke-width="56" stroke-linecap="round"/><circle cx="256" cy="256" r="38" fill="#fff"/></svg>`; }

/* ----- folhas (modais) ----- */
const SHEETS = [];
function openSheet(title, html, opts) {
  opts = opts || {}; const root = $('#sheets'); const w = document.createElement('div'); w.className = 'sheet-wrap' + (opts.wide ? ' wide' : '');
  w.innerHTML = `<div class="sheet-bg" data-a="sheet-close"></div><section class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}"><header class="sheet-head"><span class="grab"></span><h2>${esc(title)}</h2><button type="button" class="icon-btn" data-a="sheet-close" aria-label="Fechar">${ico('x')}</button></header><div class="sheet-body">${html}</div></section>`;
  root.appendChild(w); SHEETS.push({ w, opts }); document.documentElement.classList.add('locked');
  requestAnimationFrame(() => requestAnimationFrame(() => w.classList.add('on')));
  if (opts.focus) setTimeout(() => { const f = w.querySelector(opts.focus); if (f) f.focus(); }, 280);
  if (opts.after) opts.after(w);
  return w;
}
function closeSheet(all) {
  do { const s = SHEETS.pop(); if (!s) break; s.w.classList.remove('on'); setTimeout(() => s.w.remove(), 230); if (s.opts.onClose) s.opts.onClose(); } while (all && SHEETS.length);
  if (!SHEETS.length) document.documentElement.classList.remove('locked');
}
function topSheet() { const s = SHEETS[SHEETS.length - 1]; return s ? s.w : null; }
ACT['sheet-close'] = () => closeSheet();

/* ----- diálogo de confirmação (substitui confirm/alert) ----- */
function ask(msg, o) {
  o = o || {};
  return new Promise(res => {
    const ch = o.choices || [{ v: true, l: o.ok || 'Confirmar', danger: o.danger }];
    const w = document.createElement('div'); w.className = 'dlg-wrap';
    w.innerHTML = `<div class="dlg" role="alertdialog" aria-modal="true">${o.title ? '<h3>' + esc(o.title) + '</h3>' : ''}<p>${esc(msg)}</p>${o.input ? `<input class="dlg-in" type="text" autocomplete="off" placeholder="${esc(o.input)}">` : ''}<div class="dlg-acts">${ch.map((c, i) => `<button type="button" class="btn ${c.danger ? 'danger' : i === 0 ? 'primary' : 'soft'}" data-k="${i}">${esc(c.l)}</button>`).join('')}<button type="button" class="btn ghost" data-k="-1">${esc(o.cancel || 'Cancelar')}</button></div></div>`;
    document.body.appendChild(w); requestAnimationFrame(() => w.classList.add('on'));
    const done = v => { w.classList.remove('on'); setTimeout(() => w.remove(), 180); document.removeEventListener('keydown', key); res(v); };
    const key = e => { if (e.key === 'Escape') done(null); };
    document.addEventListener('keydown', key);
    w.addEventListener('click', e => {
      const b = e.target.closest('button[data-k]'); if (!b) { if (e.target === w) done(null); return; }
      const i = +b.dataset.k; if (i < 0) return done(null);
      if (o.input) { const val = w.querySelector('.dlg-in').value.trim(); if (o.expect && val.toUpperCase() !== o.expect) { w.querySelector('.dlg-in').classList.add('bad'); return; } }
      done(ch[i].v);
    });
  });
}

/* ----- avisos rápidos ----- */
function toast(msg, action, ms) {
  const root = $('#toasts'); if (!root) return; const el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status');
  el.innerHTML = '<span>' + esc(msg) + '</span>' + (action ? '<button type="button">' + esc(action.label) + '</button>' : '');
  root.appendChild(el); requestAnimationFrame(() => el.classList.add('on'));
  const olds = root.querySelectorAll('.toast'); if (olds.length > 2) olds[0].remove();
  const close = () => { el.classList.remove('on'); setTimeout(() => el.remove(), 250); };
  const t = setTimeout(close, ms || (action ? 6500 : 3000));
  if (action) el.querySelector('button').onclick = () => { clearTimeout(t); close(); action.fn(); };
}
function removeWithUndo(kind, ids, msg, extra) {
  const recs = ids.map(id => clone(getRec(kind, id))).filter(Boolean); if (!recs.length) return;
  for (const r of recs) Store.del(kind, r.id); if (extra) extra.del();
  toast(msg || 'Excluído', { label: 'Desfazer', fn: () => { for (const r of recs) Store.put(kind, r); if (extra) extra.undo(); render(); } });
  render();
}

/* ----- campos de formulário ----- */
function attrs(o) { let s = ''; for (const k in (o || {})) { const v = o[k]; if (v === false || v == null) continue; s += ' ' + k + (v === true ? '' : '="' + esc(v) + '"'); } return s; }
function fText(name, label, val, o) { o = o || {}; return `<label class="fld${o.cls ? ' ' + o.cls : ''}"><span>${esc(label)}</span><input type="${o.type || 'text'}" name="${name}" value="${esc(val == null ? '' : val)}"${attrs(o.a)}></label>`; }
function fArea(name, label, val, o) { o = o || {}; return `<label class="fld"><span>${esc(label)}</span><textarea name="${name}" rows="${o.rows || 3}"${attrs(o.a)}>${esc(val || '')}</textarea></label>`; }
function fSelect(name, label, opts, val, o) { o = o || {}; return `<label class="fld${o.cls ? ' ' + o.cls : ''}"><span>${esc(label)}</span><select name="${name}"${attrs(o.a)}>${opts.map(x => `<option value="${esc(x.v)}"${String(x.v) === String(val == null ? '' : val) ? ' selected' : ''}>${esc(x.l)}</option>`).join('')}</select></label>`; }
function fDate(name, label, val, o) { return fText(name, label, val, Object.assign({ type: 'date' }, o || {})); }
function fTime(name, label, val, o) { return fText(name, label, val, Object.assign({ type: 'time' }, o || {})); }
function fMoney(name, label, cents, o) { o = o || {}; return `<label class="fld money${o.cls ? ' ' + o.cls : ''}"><span>${esc(label)}</span><div class="pre"><i>R$</i><input type="text" inputmode="decimal" name="${name}" value="${esc(cents == null ? '' : centsToInput(cents))}" placeholder="0,00" autocomplete="off"${attrs(o.a)}></div></label>`; }
function fNum(name, label, val, o) { o = o || {}; return `<label class="fld${o.cls ? ' ' + o.cls : ''}"><span>${esc(label)}</span><div class="pre${o.suf ? ' suf' : ''}">${o.pre ? '<i>' + esc(o.pre) + '</i>' : ''}<input type="text" inputmode="decimal" name="${name}" value="${esc(val == null ? '' : numToInput(val))}" placeholder="${esc(o.ph || '0')}" autocomplete="off"${attrs(o.a)}>${o.suf ? '<b>' + esc(o.suf) + '</b>' : ''}</div></label>`; }
function fCheck(name, label, on, o) { o = o || {}; return `<label class="chk${o.cls ? ' ' + o.cls : ''}"><input type="checkbox" name="${name}"${on ? ' checked' : ''}${attrs(o.a)}><span>${esc(label)}</span></label>`; }
function fSeg(name, opts, val, o) { o = o || {}; return `<div class="seg${o.cls ? ' ' + o.cls : ''}" role="radiogroup"${o.label ? ' aria-label="' + esc(o.label) + '"' : ''}>${opts.map(x => `<label><input type="radio" name="${name}" value="${esc(x.v)}"${String(x.v) === String(val) ? ' checked' : ''}${attrs(o.a)}><span>${esc(x.l)}</span></label>`).join('')}</div>`; }
function fDays(name, sel, a) { sel = (sel || []).map(Number); return `<div class="days">${DIAS_C.map((d, i) => `<label title="${DIAS[i]}"><input type="checkbox" name="${name}" value="${i}" data-multi="1" aria-label="${DIAS[i]}"${sel.includes(i) ? ' checked' : ''}${attrs(a)}><span>${DIAS_L[i]}</span></label>`).join('')}</div>`; }
function row2(a, b) { return '<div class="row2">' + a + b + '</div>'; }
function formVals(f) {
  const o = {};
  for (const el of f.elements) {
    if (!el.name) continue;
    if (el.type === 'checkbox') { if (el.dataset.multi) { o[el.name] = o[el.name] || []; if (el.checked) o[el.name].push(el.value); } else o[el.name] = el.checked; }
    else if (el.type === 'radio') { if (el.checked) o[el.name] = el.value; else if (!(el.name in o)) o[el.name] = ''; }
    else o[el.name] = el.value.trim ? el.value.trim() : el.value;
  }
  return o;
}
function formActions(save, extra) { return `<div class="form-acts">${extra || ''}<button type="submit" class="btn primary grow">${esc(save || 'Salvar')}</button></div>`; }
function fieldError(f, name, msg) { const el = f.elements[name]; toast(msg); if (el && el.focus) { el.focus(); const l = el.closest('.fld'); if (l) { l.classList.add('bad'); setTimeout(() => l.classList.remove('bad'), 2500); } } }

/* ----- pedaços visuais ----- */
function bar(pct, cls) { const p = clamp(pct || 0, 0, 1) * 100; return `<div class="bar ${cls || ''}" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(p)}"><i style="width:${p.toFixed(1)}%"></i></div>`; }
function empty(icon, title, text, btn) { return `<div class="empty">${ico(icon)}<b>${esc(title)}</b>${text ? '<p>' + esc(text) + '</p>' : ''}${btn || ''}</div>`; }
function prioDot(p) { return p ? `<i class="pdot p-${esc(p)}" title="Prioridade ${esc(PRIOS[p] || p)}"></i>` : ''; }
function tag(label, cls) { return `<span class="tag ${cls || ''}">${esc(label)}</span>`; }
function sec(title, right, body, cls) { return `<section class="sec ${cls || ''}"><div class="sec-h"><h2>${esc(title)}</h2>${right || ''}</div>${body}</section>`; }
function tabsBar(cur, list, act) { return `<div class="subtabs" role="tablist">${list.map(t => `<button type="button" role="tab" aria-selected="${cur === t.v}" class="${cur === t.v ? 'on' : ''}" data-a="${act}" data-v="${t.v}">${esc(t.l)}</button>`).join('')}</div>`; }
function monthNav(mk, act) { return `<div class="mnav"><button type="button" class="icon-btn" data-a="${act}" data-d="-1" aria-label="Mês anterior">${ico('chevL')}</button><b>${esc(cap(fmtMonth(mk)))}</b><button type="button" class="icon-btn" data-a="${act}" data-d="1" aria-label="Próximo mês">${ico('chevR')}</button></div>`; }
function kindLabel(k) { return { cloud: 'Na nuvem da sua conta Claude', local: 'Neste aparelho', memory: 'Só nesta sessão (não salva)' }[k] || k; }

/* ----- tema ----- */
function applyTheme() {
  const pref = settings().theme; let t = pref;
  if (t === 'auto') { const vt = document.documentElement.getAttribute('data-theme'); t = vt === 'dark' || vt === 'light' ? vt : (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); }
  document.documentElement.setAttribute('data-lo-theme', t);
  try { localStorage.setItem('lifeos-theme', pref); } catch (e) { /* opcional */ }
  const m = $('meta[name="theme-color"]'); if (m) m.setAttribute('content', t === 'dark' ? '#0b0b0c' : '#ffffff');
}

/* ----- roteamento e renderização ----- */
function routeFromHash() { const h = (location.hash || '').replace('#', ''); return ROUTES.includes(h) ? h : 'hoje'; }
function go(r) { if (location.hash !== '#' + r) location.hash = r; else render(); }
let _renderQueued = false, _deferred = false;
function render() {
  _renderQueued = false; const v = VIEWS[UI.route] || VIEWS.hoje; const view = $('#view'); if (!view) return;
  if (!settings().onboarded) { document.body.classList.add('onb-mode'); view.innerHTML = onboardingHtml(); $('#title').textContent = 'Bem-vindo'; renderBanner(); renderSync(); return; }
  document.body.classList.remove('onb-mode');
  let html = ''; try { html = v.render(); } catch (e) { console.error(e); html = empty('warn', 'Não foi possível mostrar esta tela', String(e && e.message || e)); }
  view.innerHTML = html; document.title = (v.title ? v.title() + ' · ' : '') + 'LIFE OS';
  $('#title').textContent = v.title ? v.title() : 'LIFE OS';
  const back = $('.back'); if (back) back.hidden = !(NAV.find(n => n.r === UI.route && !n.tab) && UI.route !== 'mais');
  for (const a of $$('[data-nav]')) { const on = a.dataset.nav === UI.route || (a.dataset.nav === 'mais' && !NAV.find(n => n.r === UI.route && n.tab)); a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }
  updateBadge(); renderBanner(); renderSync(); if (v.after) try { v.after(); } catch (e) { console.error(e); }
}
function scheduleRender(remote) {
  if (remote) { const a = document.activeElement; if (a && a.closest && a.closest('#view') && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) { if (!_deferred) { _deferred = true; a.addEventListener('blur', () => { _deferred = false; scheduleRender(false); }, { once: true }); } return; } }
  if (_renderQueued) return; _renderQueued = true; requestAnimationFrame(render);
}
ACT.back = () => { if (history.length > 1) history.back(); else go('mais'); };

function activeAlerts() { const st = getRec('alertstate', 'main') || {}; const dis = st.dismissed || {}; return computeAlerts().filter(a => !dis[a.key]); }
function updateBadge() {
  let n = 0; try { const st = getRec('alertstate', 'main') || {}; const seen = st.seen || {}; n = activeAlerts().filter(a => !seen[a.key] && a.level !== 'info').length; } catch (e) { n = 0; }
  for (const b of $$('[data-badge]')) { b.hidden = !n; b.textContent = n > 9 ? '9+' : String(n); }
}
function renderSync() {
  const el = $('#sync'); if (!el) return; const p = Store.pending();
  let t = '', cls = '';
  if (Store.error === 'revoked') { t = 'Somente leitura'; cls = 'bad'; }
  else if (Store.error) { t = 'Erro ao salvar'; cls = 'bad'; }
  else if (Store.mode === 'cloud' && Store.status !== 'ready') { t = 'Conectando…'; }
  else if (Store.mode === 'cloud' && p) { t = 'Salvando…'; }
  el.textContent = t; el.className = 'sync ' + cls;
  const f = $('#side-foot'); if (f) f.innerHTML = ico(Store.mode === 'cloud' ? 'cloud' : 'phone') + '<span>' + esc(kindLabel(Store.mode)) + '</span>';
}
function renderBanner() {
  const b = $('#banner'); if (!b) return; const s = settings(); let h = '';
  if (Store.mode === 'memory') h += `<div class="banner warn">${ico('warn')}<span>Não foi possível guardar dados neste navegador. O que você cadastrar agora some ao fechar.</span></div>`;
  if (Store.status === 'slow') h += `<div class="banner warn">${ico('warn')}<span>Seus dados ainda não chegaram da nuvem. Confira a conexão; o app continua tentando.</span></div>`;
  if (Store.error === 'quota') h += `<div class="banner warn">${ico('warn')}<span>O espaço de dados deste app acabou. Exporte um backup e apague registros antigos.</span></div>`;
  if (Store.error === 'revoked') h += `<div class="banner warn">${ico('warn')}<span>O acesso aos dados foi encerrado nesta tela. Recarregue para continuar editando.</span></div>`;
  if (s.demo && all('task').some(t => t.demo) && UI.route !== 'ajustes') h += `<div class="banner">${ico('info')}<span>Você está vendo dados de exemplo.</span><button type="button" class="btn sm" data-a="demo-clear">Remover exemplos</button></div>`;
  b.innerHTML = h;
}

/* --- v_home.js --- */
/* ===== LIFE OS · Hoje (painel), Mais, Alertas, atalhos e boas-vindas ===== */
function greeting() { const h = new Date().getHours(); return h < 5 ? 'Boa noite' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; }
function firstName() { const n = (settings().name || '').trim(); return n ? n.split(/\s+/)[0] : ''; }

function dayTitle(k, today) { const rd = relDay(k, today || todayKey()); return cap(['hoje', 'amanhã', 'ontem'].includes(rd) ? rd + ', ' + fmtDM(k) : DIAS[weekday(k)] + ', ' + fmtDM(k)); }
function itemRow(i, ref) {
  const today = todayKey(); ref = ref || today; const t = i.start != null && !i.allDay;
  const cont = i.date < ref, later = i.endDate > ref;
  const hr = t ? (cont ? '…' : fmtMin(i.start)) + '<small>' + (later ? 'até ' + (diffDays(ref, i.endDate) === 1 ? 'amanhã' : fmtDM(i.endDate)) : i.end != null ? fmtMin(i.end) : '') + '</small>' : '';
  const meta = [];
  if (i.type === 'task') meta.push(tag('Tarefa'));
  if (i.type === 'exam') meta.push(tag('Estudos'));
  if (i.type === 'interview') meta.push(tag('Carreira'));
  if (i.rec) meta.push('<span>' + ico('repeat', 'xs') + '</span>');
  if (i.loc) meta.push('<span>' + esc(i.loc) + '</span>');
  if (i.conflict) meta.push('<span class="conf">Conflito com ' + esc(i.conflict.join(', ')) + '</span>');
  const nm = nowMin(); const now = t && ref === today && !cont && i.start <= nm && (later || (i.end != null ? i.end : i.start + 60) > nm);
  return `<button type="button" class="ev${i.done ? ' done' : ''}${now ? ' now' : ''}" style="--c:${esc(i.color)}" data-a="open-item" data-k="${esc(i.k)}"><div class="hr">${hr}</div><div class="bd"><b>${esc(i.title)}</b>${meta.length ? '<small>' + meta.join('') + '</small>' : ''}</div><div></div></button>`;
}
function alldayRow(i) {
  const amt = i.amount != null ? '<em>' + esc(money(i.amount)) + '</em>' : '';
  const pre = i.type === 'bill' ? 'Conta: ' : i.type === 'task' ? 'Tarefa: ' : '';
  return `<button type="button" class="${i.done ? 'done' : ''}" style="--c:${esc(i.color)}" data-a="open-item" data-k="${esc(i.k)}"><i></i><span>${esc(pre + i.title)}</span>${amt}</button>`;
}
function taskRow(t, today) {
  const meta = [];
  if (t.due) { const late = t.due < today && t.status !== 'done'; meta.push(`<span class="${late ? 'red' : ''}">${late ? 'Atrasada · ' : ''}${esc(cap(relDay(t.due, today)))}${t.dueTime ? ' ' + esc(t.dueTime) : ''}</span>`); }
  if (t.projectId) { const p = getRec('project', t.projectId); if (p) meta.push('<span>' + esc(p.name) + '</span>'); }
  if ((t.subtasks || []).length) meta.push('<span>' + t.subtasks.filter(s => s.done).length + '/' + t.subtasks.length + '</span>');
  if (t.sched && t.sched.date) meta.push('<span>' + ico('calendar', 'xs') + ' ' + esc(fmtDM(t.sched.date) + ' ' + (t.sched.start || '')) + '</span>');
  if (t.priority === 'alta') meta.push(tag('Alta', 'red'));
  return `<div class="item${t.status === 'done' ? ' done' : ''}"><button type="button" class="tick${t.status === 'done' ? ' on' : ''}${t.priority === 'alta' ? ' p-alta' : ''}" data-a="task-toggle" data-id="${esc(t.id)}" aria-label="${t.status === 'done' ? 'Reabrir' : 'Concluir'}: ${esc(t.title)}"><span>${ico('check')}</span></button><button type="button" class="t" data-a="task-open" data-id="${esc(t.id)}"><b>${esc(t.title)}</b>${meta.length ? '<small>' + meta.join('') + '</small>' : ''}</button></div>`;
}
function habitRow(h, today) {
  const done = habitDone(h, today); const st = habitStreak(h, today);
  const dots = []; for (let i = 6; i >= 0; i--) { const k = addDays(today, -i); const sch = habitScheduledOn(h, k); dots.push(`<i class="${habitDone(h, k) ? 'on' : sch ? '' : 'off'}"></i>`); }
  return `<div class="hab"><button type="button" class="hcheck${done ? ' on' : ''}" data-a="habit-toggle" data-id="${esc(h.id)}" data-d="${today}" aria-pressed="${done}" aria-label="${esc(h.title)}">${ico('check')}</button><button type="button" class="t" data-a="habit-open" data-id="${esc(h.id)}"><b>${esc(h.title)}</b><small><span class="wdots" aria-hidden="true">${dots.join('')}</span><span>${esc(h.time ? h.time + ' · ' : '')}${esc(freqLabel(h))}</span></small></button>${st.n ? `<span class="streak" title="Sequência">${ico('flame')}${st.n}</span>` : ''}</div>`;
}
function goalRow(g, today) {
  const p = goalPace(g, today); const cls = p.state === 'concluida' ? 'g' : p.state === 'atencao' || p.state === 'atrasada' ? 'warn' : 'g';
  return `<button type="button" class="goal" data-a="goal-open" data-id="${esc(g.id)}"><div class="h"><b>${esc(g.title)}</b><span>${fmtPct(p.pct * 100)}</span></div>${bar(p.pct, cls)}<small><span>${esc(fmtGoalVal(goalCurrent(g), g.unit))} de ${esc(fmtGoalVal(+g.target || 0, g.unit))}</span><span>${esc(GOAL_STATE[p.state])}${g.deadline ? ' · ' + esc(p.daysLeft >= 0 ? inDays(g.deadline, today) : 'venceu ' + fmtDate(g.deadline)) : ''}</span></small></button>`;
}
function billRow(b, today) {
  return `<button type="button" class="item" data-a="${b.kind === 'bill' ? 'tx-open' : 'card-open'}" data-id="${esc(b.kind === 'bill' ? b.t.id : b.c.id)}" data-mk="${esc(b.mk || '')}"><span class="ib">${ico(b.kind === 'bill' ? 'wallet' : 'card')}</span><span class="t"><b>${esc(b.title)}</b><small><span class="${b.late ? 'red' : ''}">${b.late ? 'Venceu ' : 'Vence '}${esc(relDay(b.due, today))}</span>${b.t && b.t.virtual ? '<span>prevista</span>' : ''}</small></span><span class="v">${esc(money(b.amount))}</span></button>`;
}
function ringSvg(pct) {
  const r = 52, c = 2 * Math.PI * r, p = clamp(pct, 0, 1);
  return `<svg class="ring" viewBox="0 0 150 150" aria-hidden="true"><circle cx="75" cy="75" r="${r}" fill="none" stroke="currentColor" stroke-opacity=".14" stroke-width="18"/><circle cx="75" cy="75" r="${r}" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-dasharray="${(c * p).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 75 75)"/></svg>`;
}

VIEWS.hoje = {
  title: () => 'Hoje',
  render() {
    const today = todayKey(), mk = monthKey(today), s = monthSummary(mk);
    const items = markConflicts(agendaItems(today, today).filter(i => i.endDate >= today));
    const timed = items.filter(i => !i.allDay && i.start != null), allday = items.filter(i => i.allDay);
    const open = all('task').filter(t => t.status !== 'done');
    const pri = open.filter(t => (t.due && t.due <= today) || (!t.due && t.priority === 'alta')).sort((a, b) => (a.due || '9') < (b.due || '9') ? -1 : (a.due || '9') > (b.due || '9') ? 1 : (a.priority === 'alta' ? -1 : 1)).slice(0, 6);
    const RO = { manha: 0, tarde: 1, noite: 2, livre: 3 };
    const habs = all('habit').filter(h => !h.archived && habitScheduledOn(h, today)).sort((a, b) => (RO[a.routine || 'livre'] - RO[b.routine || 'livre']) || ((a.time || '99') < (b.time || '99') ? -1 : 1));
    const bills = upcomingBills(today, 7).slice(0, 5);
    const goals = all('goal').filter(g => g.status !== 'concluida' && g.status !== 'pausada').sort((a, b) => (a.deadline || '9') < (b.deadline || '9') ? -1 : 1).slice(0, 3);
    const al = activeAlerts().filter(a => a.level !== 'info').slice(0, 3);
    const fn = firstName(); const paidPct = s.exp ? s.expPaid / s.exp : 0;
    const hero = `<a class="hero" href="#financas" style="display:block;text-decoration:none" aria-label="Abrir finanças">${ringSvg(paidPct)}<div class="lbl">Saldo previsto de ${esc(MESES[+mk.slice(5) - 1])}</div><div class="big${s.balance < 0 ? ' red' : ''}">${esc(money(s.balance))}</div><div class="sub"><div><small>Receitas</small><b>${esc(money(s.inc))}</b></div><div><small>Despesas</small><b>${esc(money(s.exp))}</b></div><div><small>Já pago</small><b>${fmtPct(paidPct * 100)}</b></div>${s.expOverdue ? `<div><small>Vencido</small><b class="red">${esc(money(s.expOverdue))}</b></div>` : ''}</div></a>`;
    const qa = `<div class="qa" style="margin-top:12px">${[['new-event', 'calendar', 'Compromisso'], ['new-expense', 'down', 'Despesa'], ['new-income', 'up', 'Receita'], ['new-task', 'checkSquare', 'Tarefa'], ['new-note', 'note', 'Nota'], ['new-goal', 'target', 'Meta']].map(x => `<button type="button" data-a="${x[0]}">${ico(x[1])}<span>${x[2]}</span></button>`).join('')}</div>`;
    const ag = sec('Agenda de hoje', '<a class="link" href="#agenda">Ver agenda</a>', (allday.length ? '<div class="allday">' + allday.map(alldayRow).join('') + '</div>' : '') + (timed.length ? '<div class="tl card">' + timed.map(i => itemRow(i, today)).join('') + '</div>' : (allday.length ? '' : empty('calendar', 'Nada marcado para hoje', 'Aproveite para adiantar uma tarefa ou descansar.', '<button type="button" class="btn sm" data-a="new-event">Novo compromisso</button>'))));
    const tk = sec('Tarefas prioritárias', '<a class="link" href="#tarefas">Todas</a>', pri.length ? '<div class="card list">' + pri.map(t => taskRow(t, today)).join('') + '</div>' : empty('checkSquare', 'Nenhuma tarefa urgente', open.length ? 'Você tem ' + plural(open.length, 'tarefa aberta', 'tarefas abertas') + ', nenhuma vencendo hoje.' : 'Anote o que precisa fazer e o app lembra para você.', '<button type="button" class="btn sm" data-a="new-task">Nova tarefa</button>'));
    const als = al.length ? sec('Alertas', '<a class="link" href="#alertas">Central</a>', '<div class="card list">' + al.map(alertRow).join('') + '</div>') : '';
    const hb = habs.length ? sec('Hábitos de hoje', '<a class="link" href="#habitos">' + habs.filter(h => habitDone(h, today)).length + ' de ' + habs.length + '</a>', '<div class="card">' + habs.map(h => habitRow(h, today)).join('') + '</div>') : '';
    const bl = bills.length ? sec('Contas e prazos', '<a class="link" href="#financas">Finanças</a>', '<div class="card list">' + bills.map(b => billRow(b, today)).join('') + '</div>') : '';
    const gl = goals.length ? sec('Metas em andamento', '<a class="link" href="#metas">Todas</a>', '<div class="card">' + goals.map(g => goalRow(g, today)).join('') + '</div>') : '';
    const sug = ['Quais são meus compromissos desta semana?', 'Quanto posso guardar este mês sem estourar o orçamento?', 'Quais tarefas estão atrasadas?'];
    const asst = sec('Assistente', '<a class="link" href="#assistente">Abrir</a>', `<div class="sugg">${sug.map(q => `<button type="button" data-a="ask-ai" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>`);
    return `<div class="greet"><h2>${esc(greeting() + (fn ? ', ' + fn : ''))}</h2><p>${esc(cap(fmtLong(today)))} · ${fmtDate(today)}</p></div>
      <div class="cols"><div>${hero}${qa}${ag}${tk}</div><div>${als}${hb}${bl}${gl}${asst}</div></div>`;
  }
};

/* ----- abrir qualquer item da agenda ----- */
ACT['open-item'] = el => {
  const k = el.dataset.k || ''; const p = k.split(':');
  if (p[0] === 'ev') return openEventDetail(p[1], p[2]);
  if (p[0] === 'tk') return openTaskDetail(p[1]);
  if (p[0] === 'bill') return openTxDetail(k.slice(5));
  if (p[0] === 'inv') return openCardDetail(p[1], p[2]);
  if (p[0] === 'ex') return openExamForm(getRec('exam', p[1]));
  if (p[0] === 'iv') { const o = all('opp').find(x => (x.interviews || []).some(i => i.id === p[1])); if (o) return openOppForm(o); }
};

/* ----- Mais ----- */
VIEWS.mais = {
  title: () => 'Mais',
  render() {
    const today = todayKey();
    const g = all('goal').filter(x => x.status !== 'concluida' && x.status !== 'pausada').length;
    const habs = all('habit').filter(h => !h.archived && habitScheduledOn(h, today));
    const ex = all('exam').filter(e => e.date >= today && e.grade == null).length;
    const al = activeAlerts().length;
    const tiles = [
      ['metas', 'target', 'Metas', plural(g, 'meta ativa', 'metas ativas')],
      ['habitos', 'repeat', 'Hábitos', habs.length ? habs.filter(h => habitDone(h, today)).length + ' de ' + habs.length + ' hoje' : 'Crie sua rotina'],
      ['estudos', 'book', 'Estudos e carreira', ex ? plural(ex, 'prova ou entrega', 'provas ou entregas') + ' à frente' : 'Disciplinas, provas e vagas'],
      ['assistente', 'sparkle', 'Assistente', Store.mode === 'cloud' ? 'Pergunte sobre seus dados' : 'Respostas rápidas sobre seus dados'],
      ['alertas', 'bell', 'Alertas', al ? plural(al, 'alerta ativo', 'alertas ativos') : 'Tudo em dia'],
      ['ajustes', 'gear', 'Ajustes', 'Perfil, backup e privacidade']
    ];
    return `<div class="more">${tiles.map(t => `<a href="#${t[0]}">${ico(t[1])}<div><b>${t[2]}</b><small>${esc(t[3])}</small></div>${t[0] === 'alertas' ? '<i class="badge" data-badge hidden></i>' : ''}</a>`).join('')}</div>
    <div class="note" style="margin-top:18px">${ico(Store.mode === 'cloud' ? 'cloud' : 'phone')} Seus dados: ${esc(kindLabel(Store.mode))}.</div>`;
  }
};

/* ----- Alertas ----- */
const LVL_ICO = { alta: 'warn', media: 'bell', info: 'info' };
function alertRow(a) {
  return `<div class="item"><span class="ib" style="${a.level === 'alta' ? 'color:var(--red)' : ''}">${ico(LVL_ICO[a.level])}</span><a class="t" href="#${esc(a.route)}" style="text-decoration:none"><b>${esc(a.title)}</b><small>${esc(a.detail)}</small></a><button type="button" class="icon-btn" data-a="alert-dismiss" data-key="${esc(a.key)}" aria-label="Dispensar alerta">${ico('x')}</button></div>`;
}
function alertState() { return clone(getRec('alertstate', 'main')) || { id: 'main', dismissed: {}, seen: {}, history: [] }; }
function pruneAlertState(st) {
  const cut = Date.now() - 60 * DAY_MS; for (const m of ['dismissed', 'seen']) { const o = st[m] || {}; for (const k in o) if (o[k] < cut) delete o[k]; st[m] = o; }
  st.history = (st.history || []).slice(0, 80); return st;
}
VIEWS.alertas = {
  title: () => 'Alertas',
  render() {
    const list = activeAlerts(); const st = getRec('alertstate', 'main') || {};
    const groups = [['alta', 'Importantes'], ['media', 'Próximos'], ['info', 'Para acompanhar']];
    let h = `<div class="toolbar"><span class="fill muted small">${list.length ? plural(list.length, 'alerta ativo', 'alertas ativos') : 'Nenhum alerta ativo'}</span>${list.length ? '<button type="button" class="btn sm soft" data-a="alert-dismiss-all">Dispensar todos</button>' : ''}<button type="button" class="btn sm ${UI.al.hist ? 'primary' : 'soft'}" data-a="alert-hist">Histórico</button></div>`;
    if (UI.al.hist) {
      const hs = st.history || [];
      return h + (hs.length ? '<div class="card list">' + hs.map(x => `<div class="item"><span class="ib">${ico('check')}</span><span class="t"><b>${esc(x.title)}</b><small>${esc(x.detail)} · dispensado em ${esc(fmtDate(keyOfDate(new Date(x.ts))))}</small></span></div>`).join('') + '</div>' : empty('bell', 'Histórico vazio', 'Alertas dispensados aparecem aqui.'));
    }
    if (!list.length) return h + empty('check', 'Tudo em dia', 'Quando houver contas, prazos, provas ou compromissos próximos, eles aparecem aqui.');
    for (const g of groups) { const l = list.filter(a => a.level === g[0]); if (l.length) h += sec(g[1], '', '<div class="card list">' + l.map(alertRow).join('') + '</div>'); }
    h += `<p class="hint" style="margin-top:12px">Os alertas são calculados a partir dos seus dados toda vez que você abre o app. Para lembretes com o app fechado, exporte a agenda para o Calendário do iPhone em Ajustes.</p>`;
    return h;
  },
  after() {
    const list = activeAlerts(); const cur = getRec('alertstate', 'main') || {}; const seen = cur.seen || {};
    const fresh = list.filter(a => !seen[a.key]); if (!fresh.length) return;
    const st = pruneAlertState(alertState()); for (const a of fresh) st.seen[a.key] = Date.now(); Store.put('alertstate', st); updateBadge();
  }
};
ACT['alert-dismiss'] = el => {
  const key = el.dataset.key; const a = computeAlerts().find(x => x.key === key); const st = pruneAlertState(alertState());
  st.dismissed[key] = Date.now(); if (a) st.history.unshift({ key, title: a.title, detail: a.detail, ts: Date.now() });
  Store.put('alertstate', st); render();
  toast('Alerta dispensado', { label: 'Desfazer', fn: () => { const s2 = alertState(); delete s2.dismissed[key]; s2.history = (s2.history || []).filter(x => x.key !== key); Store.put('alertstate', s2); render(); } });
};
ACT['alert-dismiss-all'] = () => { const st = pruneAlertState(alertState()); for (const a of activeAlerts()) { st.dismissed[a.key] = Date.now(); st.history.unshift({ key: a.key, title: a.title, detail: a.detail, ts: Date.now() }); } st.history = st.history.slice(0, 80); Store.put('alertstate', st); render(); };
ACT['alert-hist'] = () => { UI.al.hist = !UI.al.hist; render(); };

/* ----- atalho "+" ----- */
ACT['quick-add'] = () => {
  const opts = [['new-event', 'calendar', 'Compromisso'], ['new-task', 'checkSquare', 'Tarefa'], ['new-expense', 'down', 'Despesa'], ['new-income', 'up', 'Receita'], ['new-note', 'note', 'Nota'], ['new-goal', 'target', 'Meta'], ['new-habit', 'repeat', 'Hábito'], ['new-session', 'clock', 'Estudo'], ['new-exam', 'book', 'Prova ou trabalho']];
  openSheet('Adicionar', `<div class="qa">${opts.map(o => `<button type="button" data-a="qa-pick" data-v="${o[0]}">${ico(o[1])}<span>${o[2]}</span></button>`).join('')}</div>`);
};
ACT['qa-pick'] = el => { closeSheet(); setTimeout(() => ACT[el.dataset.v](el), 120); };
ACT['ask-ai'] = el => { UI.pendingAsk = el.dataset.q; go('assistente'); };

/* ----- boas-vindas ----- */
function onboardingHtml() {
  return `<div class="onb">${logoSvg(64)}<h2>Sua vida organizada em um só lugar.</h2><p>Agenda, finanças, tarefas, metas, estudos e hábitos conversando entre si. Cadastre uma vez e use em todo o app.</p>
  <form data-f="onboard" class="card pad" style="margin-top:18px">${fText('name', 'Como quer ser chamado?', '', { a: { autocomplete: 'given-name', placeholder: 'Seu nome (opcional)' } })}
  <fieldset class="grp"><legend>Como prefere começar?</legend>${fSeg('start', [{ v: 'zero', l: 'Do zero' }, { v: 'demo', l: 'Com exemplos' }], 'zero')}</fieldset>
  <p class="hint">Os exemplos mostram o app funcionando e podem ser removidos com um toque.</p>
  <div class="note">${ico(Store.mode === 'cloud' ? 'cloud' : 'phone')} Onde seus dados ficam: <b>${esc(kindLabel(Store.mode))}</b>. ${Store.mode === 'cloud' ? 'Eles aparecem no iPhone e no computador quando você abre este app pelo Claude.' : 'Faça backups em Ajustes de vez em quando.'}</div>
  <button type="submit" class="btn primary full">Começar</button></form></div>`;
}
FORMS.onboard = v => {
  const s = clone(getRec('settings', 'main')) || { id: 'main' }; s.name = (v.name || '').slice(0, 60); s.onboarded = true;
  if (v.start === 'demo') { s.demo = true; Store.put('settings', s); seedDemo(); toast('Exemplos carregados. Remova quando quiser.'); }
  else Store.put('settings', s);
  go('hoje'); render();
};

/* --- v_agenda.js --- */
/* ===== LIFE OS · Agenda (dia, semana, mês, ano) e compromissos ===== */
function agFilter(items) {
  const A = UI.ag;
  return items.filter(i => {
    const ty = i.type === 'interview' ? 'exam' : i.type === 'invoice' ? 'bill' : i.type;
    if (A.show[ty] === false) return false;
    if (A.cats.length && i.type === 'event' && !A.cats.includes(i.cat)) return false;
    if (A.prio && (i.type === 'event' || i.type === 'task') && i.prio !== A.prio) return false;
    if (A.status === 'pend' && i.done) return false; if (A.status === 'done' && !i.done) return false;
    return true;
  });
}
function agRange() {
  const A = UI.ag, ws = settings().weekStart;
  if (A.mode === 'dia') return [A.date, A.date];
  if (A.mode === 'semana') { const s = startOfWeek(A.date, ws); return [s, addDays(s, 6)]; }
  if (A.mode === 'mes') { const mk = monthKey(A.date); const [y, m] = mkParts(mk); return [ymd(y, m, 1), ymd(y, m, dim(y, m))]; }
  const y = A.date.slice(0, 4); return [y + '-01-01', y + '-12-31'];
}
function agLabel() {
  const A = UI.ag, r = agRange(), today = todayKey();
  if (A.mode === 'dia') return dayTitle(A.date, today) + (A.date.slice(0, 4) !== today.slice(0, 4) ? '/' + A.date.slice(0, 4) : '');
  if (A.mode === 'semana') return fmtDM(r[0]) + ' – ' + fmtDate(r[1]);
  if (A.mode === 'mes') return cap(fmtMonth(monthKey(A.date)));
  return A.date.slice(0, 4);
}
function dayItems(items, d) { return items.filter(i => i.date <= d && i.endDate >= d); }

VIEWS.agenda = {
  title: () => 'Agenda',
  render() {
    const A = UI.ag, today = todayKey(), r = agRange();
    const items = markConflicts(agFilter(agendaItems(r[0], r[1])));
    const nf = A.cats.length + (A.prio ? 1 : 0) + (A.status ? 1 : 0);
    const types = [['event', 'Compromissos'], ['task', 'Tarefas'], ['bill', 'Contas'], ['exam', 'Estudos']];
    let h = tabsBar(A.mode, [{ v: 'dia', l: 'Dia' }, { v: 'semana', l: 'Semana' }, { v: 'mes', l: 'Mês' }, { v: 'ano', l: 'Ano' }], 'ag-mode');
    h += `<div class="mnav"><button type="button" class="icon-btn" data-a="ag-nav" data-d="-1" aria-label="Anterior">${ico('chevL')}</button><b>${esc(agLabel())}</b><button type="button" class="icon-btn" data-a="ag-nav" data-d="1" aria-label="Próximo">${ico('chevR')}</button></div>`;
    h += `<div class="chips"><button type="button" class="chip${A.date === today ? ' on' : ''}" data-a="ag-today">Hoje</button>${types.map(t => `<button type="button" class="chip${A.show[t[0]] !== false ? ' on' : ''}" data-a="ag-type" data-v="${t[0]}" aria-pressed="${A.show[t[0]] !== false}">${t[1]}</button>`).join('')}<button type="button" class="chip${nf ? ' on' : ''}" data-a="ag-filters">${ico('filter', 'xs')} Filtros${nf ? ' (' + nf + ')' : ''}</button></div>`;
    if (A.mode === 'dia') h += agDay(items, A.date, today);
    else if (A.mode === 'semana') h += agWeek(items, r, today);
    else if (A.mode === 'mes') h += agMonth(items, r, today);
    else h += agYear(items, today);
    return h;
  }
};
function weekStrip(sel, today) {
  const ws = settings().weekStart, s = startOfWeek(sel, ws); const items = agFilter(agendaItems(s, addDays(s, 6)));
  let h = '<div class="cal" style="margin-bottom:10px">';
  for (let i = 0; i < 7; i++) { const d = addDays(s, i); const n = dayItems(items, d).length; h += `<button type="button" class="${d === today ? 'today' : ''}${d === sel ? ' sel' : ''}" data-a="ag-pick" data-v="${d}" style="min-height:62px" aria-label="${esc(fmtLong(d))}"><small class="muted" style="font:600 11px var(--f)">${DIAS_C[weekday(d)]}</small><span>${+d.slice(8)}</span><div class="dots">${n ? '<i style="--c:var(--ink3)"></i>' : ''}</div></button>`; }
  return h + '</div>';
}
function agDay(items, d, today) {
  const list = dayItems(items, d); const allday = list.filter(i => i.allDay), timed = list.filter(i => !i.allDay && i.start != null);
  let h = weekStrip(d, today);
  if (allday.length) h += '<div class="allday">' + allday.map(alldayRow).join('') + '</div>';
  h += timed.length ? '<div class="tl card">' + timed.map(i => itemRow(i, d)).join('') + '</div>' : (allday.length ? '' : empty('calendar', 'Dia livre', 'Nenhum compromisso neste dia.', `<button type="button" class="btn sm" data-a="new-event" data-date="${d}">Novo compromisso</button>`));
  const free = freeSlots(d); const s = settings();
  if (free.length) h += `<p class="hint" style="margin-top:12px">${ico('clock', 'xs')} Livre entre ${esc(s.dayStart)} e ${esc(s.dayEnd)}: ${free.map(f => fmtMin(f[0]) + '–' + fmtMin(f[1])).join(', ')}</p>`;
  if (UI.ag.show.task !== false) {
    const pend = all('task').filter(t => t.status !== 'done' && !(t.sched && t.sched.date) && (!t.due || (d === today && t.due < today)))
      .sort((a, b) => (a.due || '9') < (b.due || '9') ? -1 : 1).slice(0, 12);
    if (pend.length) h += sec('Pendências sem horário', '<a class="link" href="#tarefas">Tarefas</a>', '<div class="card list">' + pend.map(t => `<div class="item"><button type="button" class="tick${t.priority === 'alta' ? ' p-alta' : ''}" data-a="task-toggle" data-id="${esc(t.id)}" aria-label="Concluir: ${esc(t.title)}"><span>${ico('check')}</span></button><button type="button" class="t" data-a="task-open" data-id="${esc(t.id)}"><b>${esc(t.title)}</b><small>${t.due ? '<span class="red">Atrasada · ' + esc(relDay(t.due, today)) + '</span>' : '<span>Sem prazo</span>'}</small></button><button type="button" class="btn sm soft" data-a="task-schedule" data-id="${esc(t.id)}" data-date="${d}">Agendar</button></div>`).join('') + '</div>');
  }
  return h;
}
function agWeek(items, r, today) {
  let h = '';
  for (let i = 0; i < 7; i++) {
    const d = addDays(r[0], i); const l = dayItems(items, d); const ad = l.filter(x => x.allDay), tm = l.filter(x => !x.allDay && x.start != null);
    h += `<div class="wk-day${d === today ? ' today' : ''}"><h3><button type="button" class="link" style="font:inherit;color:inherit;padding:0" data-a="ag-open-day" data-v="${d}">${esc(cap(DIAS[weekday(d)]))}</button><small>${fmtDM(d)}${d === today ? ' · hoje' : ''}</small></h3>${ad.length ? '<div class="allday">' + ad.map(alldayRow).join('') + '</div>' : ''}${tm.length ? '<div class="tl card">' + tm.map(x => itemRow(x, d)).join('') + '</div>' : (ad.length ? '' : '<p class="muted small" style="margin:2px 0 0">Livre</p>')}</div>`;
  }
  return h;
}
function agMonth(items, r, today) {
  const ws = settings().weekStart; const A = UI.ag; let start = startOfWeek(r[0], ws); const mk = monthKey(A.date);
  let h = '<div class="cal">' + [0, 1, 2, 3, 4, 5, 6].map(i => `<div class="wd">${DIAS_L[(i + ws) % 7]}</div>`).join('');
  const all6 = agFilter(agendaItems(start, addDays(start, 41)));
  for (let i = 0; i < 42; i++) {
    const d = addDays(start, i); if (i === 35 && d.slice(0, 7) !== mk) break;
    const l = dayItems(all6, d); const cols = []; for (const x of l) { if (!cols.includes(x.color)) cols.push(x.color); if (cols.length >= 3) break; }
    h += `<button type="button" class="${d.slice(0, 7) !== mk ? 'out' : ''}${d === today ? ' today' : ''}${d === A.date ? ' sel' : ''}" data-a="ag-pick" data-v="${d}" aria-label="${esc(fmtLong(d))}${l.length ? ', ' + plural(l.length, 'item', 'itens') : ''}"><span>${+d.slice(8)}</span><div class="dots">${cols.map(c => `<i style="--c:${esc(c)}"></i>`).join('')}</div></button>`;
  }
  h += '</div>';
  const markd = dayItems(items, A.date);
  const ad = markd.filter(x => x.allDay), tm = markd.filter(x => !x.allDay && x.start != null);
  h += sec(dayTitle(A.date, today), `<button type="button" class="link" data-a="new-event" data-date="${A.date}">+ Novo</button>`,
    (ad.length ? '<div class="allday">' + ad.map(alldayRow).join('') + '</div>' : '') + (tm.length ? '<div class="tl card">' + tm.map(x => itemRow(x, A.date)).join('') + '</div>' : (ad.length ? '' : '<p class="muted small">Nada neste dia.</p>')));
  return h;
}
function agYear(items, today) {
  const y = +UI.ag.date.slice(0, 4); const ws = settings().weekStart; const has = new Set();
  for (const i of items) { for (let d = i.date, n = 0; d <= i.endDate && n < 40; d = addDays(d, 1), n++) has.add(d); }
  let h = '<div class="yr">';
  for (let m = 1; m <= 12; m++) {
    const first = ymd(y, m, 1); const off = (weekday(first) - ws + 7) % 7; let g = '';
    for (let i = 0; i < off; i++) g += '<i class="e"></i>';
    for (let d = 1; d <= dim(y, m); d++) { const k = ymd(y, m, d); g += `<i class="${has.has(k) ? 'has' : ''}${k === today ? ' t' : ''}"></i>`; }
    h += `<button type="button" class="mo" data-a="ag-open-month" data-v="${first}"><b>${cap(MESES[m - 1])}</b><div class="g">${g}</div></button>`;
  }
  return h + '</div><p class="hint" style="margin-top:14px">Dias em destaque têm compromissos, prazos ou contas.</p>';
}
ACT['ag-mode'] = el => { UI.ag.mode = el.dataset.v; render(); };
ACT['ag-today'] = () => { UI.ag.date = todayKey(); render(); };
ACT['ag-pick'] = el => { UI.ag.date = el.dataset.v; render(); };
ACT['ag-open-day'] = el => { UI.ag.date = el.dataset.v; UI.ag.mode = 'dia'; render(); };
ACT['ag-open-month'] = el => { UI.ag.date = el.dataset.v; UI.ag.mode = 'mes'; render(); };
ACT['ag-type'] = el => { const k = el.dataset.v; UI.ag.show[k] = UI.ag.show[k] === false; render(); };
ACT['ag-nav'] = el => {
  const d = +el.dataset.d, A = UI.ag;
  A.date = A.mode === 'dia' ? addDays(A.date, d) : A.mode === 'semana' ? addDays(A.date, 7 * d) : A.mode === 'mes' ? addMonths(A.date, d) : addMonths(A.date, 12 * d);
  render();
};
ACT['ag-filters'] = () => {
  const A = UI.ag;
  openSheet('Filtros da agenda', `<form data-f="ag-filters"><fieldset class="grp"><legend>Categorias de compromisso</legend>${catList('evt').map(c => `<label class="chk"><input type="checkbox" name="cats" value="${esc(c.id)}" data-multi="1"${A.cats.includes(c.id) ? ' checked' : ''}><span><i class="pdot" style="background:${esc(c.c)}"></i> ${esc(c.n)}</span></label>`).join('')}<p class="hint">Nenhuma marcada mostra todas.</p></fieldset>
  ${fSelect('prio', 'Prioridade', [{ v: '', l: 'Todas' }, { v: 'alta', l: 'Alta' }, { v: 'media', l: 'Média' }, { v: 'baixa', l: 'Baixa' }], A.prio || '')}
  ${fSelect('status', 'Situação', [{ v: '', l: 'Todos' }, { v: 'pend', l: 'Pendentes' }, { v: 'done', l: 'Concluídos' }], A.status || '')}
  ${formActions('Aplicar', '<button type="button" class="btn soft" data-a="ag-filters-clear">Limpar</button>')}</form>`);
};
FORMS['ag-filters'] = v => { UI.ag.cats = v.cats || []; UI.ag.prio = v.prio; UI.ag.status = v.status; closeSheet(); render(); };
ACT['ag-filters-clear'] = () => { UI.ag.cats = []; UI.ag.prio = ''; UI.ag.status = ''; closeSheet(); render(); };

/* ----- detalhe do compromisso ----- */
function evWhen(ev, occ) {
  const d = occ || ev.date; const span = evSpan(ev); const end = addDays(d, span);
  if (ev.allDay) return cap(fmtLong(d)) + (span ? ' até ' + fmtLong(end) : '') + ' · dia inteiro';
  return cap(fmtLong(d)) + ' · ' + (ev.startTime || '') + (ev.endTime ? '–' + ev.endTime : '') + (span ? ' (termina ' + fmtDM(end) + ')' : '');
}
function remLabel(m) { m = +m; if (m === 0) return 'na hora'; if (m % 1440 === 0) return plural(m / 1440, 'dia') + ' antes'; if (m % 60 === 0) return plural(m / 60, 'hora') + ' antes'; return m + ' min antes'; }
function openEventDetail(id, occ) {
  const ev = getRec('event', id); if (!ev) return toast('Compromisso não encontrado');
  occ = occ || ev.date; const done = ev.rrule ? (ev.doneDates || []).includes(occ) : !!ev.done;
  const draft = Object.assign({}, ev, { date: occ, endDate: addDays(occ, evSpan(ev)) });
  const conf = conflictsFor(draft, ev.id);
  const rows = [];
  rows.push(`<p style="margin:0 0 6px;font-weight:600">${esc(evWhen(ev, occ))}</p>`);
  if (ev.rrule) rows.push(`<p class="muted" style="margin:0 0 6px">${ico('repeat', 'xs')} ${esc(rruleLabel(ev))}</p>`);
  if (ev.location) rows.push(`<p style="margin:0 0 6px">${ico('pin', 'xs')} ${esc(ev.location)}</p>`);
  rows.push(`<div class="btns" style="margin:8px 0 12px">${tag(catName('evt', ev.category))}${tag('Prioridade ' + (PRIOS[ev.priority] || 'Média').toLowerCase(), ev.priority === 'alta' ? 'red' : '')}${(ev.reminders || []).map(m => tag('Lembrete ' + remLabel(m))).join('')}${done ? tag('Concluído', 'grow') : ''}</div>`);
  if (conf.length) rows.push(`<div class="note warn">Conflito de horário com ${esc(conf.map(c => c.title + (c.start != null ? ' (' + fmtMin(c.start) + ')' : '')).join(', '))}.</div>`);
  if (ev.description) rows.push(`<p style="white-space:pre-wrap">${esc(ev.description)}</p>`);
  if (ev.seriesId) rows.push(`<p class="hint">Ocorrência alterada separadamente de uma série.</p>`);
  rows.push(`<div class="stack" style="margin-top:10px"><button type="button" class="btn primary" data-a="ev-done" data-id="${esc(id)}" data-occ="${occ}">${ico('check')} ${done ? 'Marcar como não concluído' : 'Concluir'}</button><div class="row2"><button type="button" class="btn" data-a="ev-edit" data-id="${esc(id)}" data-occ="${occ}">${ico('edit')} Editar</button><button type="button" class="btn" data-a="ev-del" data-id="${esc(id)}" data-occ="${occ}">${ico('trash')} Excluir</button></div><div class="row2"><button type="button" class="btn soft" data-a="ev-dup" data-id="${esc(id)}" data-occ="${occ}">Duplicar</button><button type="button" class="btn soft" data-a="ev-ics" data-id="${esc(id)}">${ico('download')} Calendário</button></div></div>`);
  openSheet(ev.title || 'Compromisso', rows.join(''));
}
ACT['ev-done'] = el => {
  const ev = clone(getRec('event', el.dataset.id)); if (!ev) return; const occ = el.dataset.occ;
  if (ev.rrule) { const s = new Set(ev.doneDates || []); if (s.has(occ)) s.delete(occ); else s.add(occ); ev.doneDates = [...s].sort().slice(-400); } else ev.done = !ev.done;
  Store.put('event', ev); closeSheet(); render(); toast((ev.rrule ? (ev.doneDates || []).includes(occ) : ev.done) ? 'Concluído' : 'Reaberto');
};
ACT['ev-edit'] = async el => {
  const ev = getRec('event', el.dataset.id); if (!ev) return; const occ = el.dataset.occ;
  if (ev.rrule) {
    const v = await ask('Este compromisso se repete. O que você quer alterar?', { title: 'Editar repetição', choices: [{ v: 'single', l: 'Só esta ocorrência (' + fmtDM(occ) + ')' }, { v: 'series', l: 'Toda a série' }] });
    if (!v) return; closeSheet(); openEventForm(ev, { mode: v, occ });
  } else { closeSheet(); openEventForm(ev, { mode: 'series' }); }
};
ACT['ev-del'] = async el => {
  const ev = getRec('event', el.dataset.id); if (!ev) return; const occ = el.dataset.occ;
  if (!ev.rrule) { closeSheet(); return removeWithUndo('event', [ev.id], 'Compromisso excluído'); }
  const v = await ask('Este compromisso se repete. O que excluir?', { title: 'Excluir', choices: [{ v: 'one', l: 'Só esta ocorrência', danger: true }, { v: 'next', l: 'Esta e as próximas', danger: true }, { v: 'all', l: 'Toda a série', danger: true }] });
  if (!v) return; closeSheet();
  if (v === 'all') return removeWithUndo('event', [ev.id], 'Série excluída');
  const before = clone(ev); const e = clone(ev);
  if (v === 'one') e.exdates = Array.from(new Set((e.exdates || []).concat(occ))).sort();
  else { if (occ <= e.date) return removeWithUndo('event', [ev.id], 'Série excluída'); e.rrule = Object.assign({}, e.rrule, { until: addDays(occ, -1), count: 0 }); }
  Store.put('event', e); render(); toast(v === 'one' ? 'Ocorrência excluída' : 'Próximas ocorrências excluídas', { label: 'Desfazer', fn: () => { Store.put('event', before); render(); } });
};
ACT['ev-dup'] = el => { const ev = clone(getRec('event', el.dataset.id)); if (!ev) return; closeSheet(); delete ev.id; delete ev.createdAt; ev.done = false; ev.doneDates = []; ev.exdates = []; ev.title = ev.title + ' (cópia)'; openEventForm(ev, { mode: 'new', date: el.dataset.occ }); };
ACT['ev-ics'] = el => { const ev = getRec('event', el.dataset.id); if (!ev) return; saveFile(slug(ev.title || 'compromisso') + '.ics', buildICS([eventToIcs(ev)], 'LIFE OS'), 'text/calendar'); };

/* ----- formulário de compromisso ----- */
const REM_OPTS = [[0, 'Na hora'], [5, '5 min'], [15, '15 min'], [30, '30 min'], [60, '1 hora'], [1440, '1 dia']];
function openEventForm(ev, o) {
  o = o || {}; const s = settings(); const isNew = !ev || !ev.id || o.mode === 'new';
  ev = ev ? clone(ev) : {}; const occ = o.occ || o.date || ev.date || UI.ag.date || todayKey();
  const date = o.mode === 'single' ? occ : (isNew ? (o.date || ev.date || occ) : ev.date);
  const span = evSpan(ev); const endDate = ev.endDate ? addDays(date, span) : date;
  let st = ev.startTime || o.start || ''; if (!st && isNew) { const nm = nowMin(); st = date === todayKey() ? fmtMin(Math.min(1380, Math.ceil((nm + 30) / 30) * 30)) : '09:00'; }
  const et = ev.endTime || (st ? fmtMin(tmin(st) + 60) : '');
  const r = ev.rrule || {}; const rep = o.mode === 'single' ? 'none' : (r.freq || 'none');
  const rems = ev.reminders || (isNew ? [s.defaultReminder] : []);
  const ends = isKey(r.until) ? 'until' : (r.count ? 'count' : 'never');
  const title = o.mode === 'single' ? 'Editar esta ocorrência' : isNew ? 'Novo compromisso' : 'Editar compromisso';
  const html = `<form data-f="event" data-id="${esc(isNew ? '' : ev.id)}" data-mode="${esc(o.mode || (isNew ? 'new' : 'series'))}" data-occ="${esc(occ)}">
    ${fText('title', 'Título', ev.title || '', { a: { required: true, maxlength: 140, placeholder: 'Ex.: Reunião, aula, consulta', autocomplete: 'off' } })}
    ${fCheck('allDay', 'Dia inteiro', !!ev.allDay, { a: { 'data-c': 'ev-allday' } })}
    ${row2(fDate('date', 'Início', date, { a: { required: true, 'data-c': 'ev-check' } }), `<div data-time>${fTime('startTime', 'Hora', st, { a: { 'data-c': 'ev-check' } })}</div>`)}
    ${row2(fDate('endDate', 'Fim', endDate, { a: { 'data-c': 'ev-check' } }), `<div data-time>${fTime('endTime', 'Hora', et, { a: { 'data-c': 'ev-check' } })}</div>`)}
    <div data-conf></div>
    ${fText('location', 'Local (opcional)', ev.location || '', { a: { maxlength: 140 } })}
    ${row2(fSelect('category', 'Categoria', catList('evt').map(c => ({ v: c.id, l: c.n })), ev.category || 'pessoal'), fSelect('priority', 'Prioridade', [{ v: 'baixa', l: 'Baixa' }, { v: 'media', l: 'Média' }, { v: 'alta', l: 'Alta' }], ev.priority || 'media'))}
    ${o.mode === 'single' ? '<p class="hint">Alterações valem só para ' + esc(fmtDate(occ)) + '. A série continua igual.</p>' : `
    ${fSelect('rep', 'Repetir', [{ v: 'none', l: 'Não se repete' }, { v: 'daily', l: 'Diariamente' }, { v: 'weekly', l: 'Semanalmente' }, { v: 'monthly', l: 'Mensalmente' }, { v: 'yearly', l: 'Anualmente' }], rep, { a: { 'data-c': 'ev-rep' } })}
    <div data-rep${rep === 'none' ? ' hidden' : ''}>
      ${fNum('interval', 'Repetir a cada', r.interval || 1, { suf: REP_UNIT[rep] || 'dia(s)', a: { inputmode: 'numeric' } })}
      <div data-weekly${rep === 'weekly' ? '' : ' hidden'}><div class="lbl2">Dias da semana</div>${fDays('byDay', r.byDay && r.byDay.length ? r.byDay : [weekday(date)], { 'data-c': 'ev-days' })}</div>
      <div data-monthly${rep === 'monthly' ? '' : ' hidden'}>${fSeg('monthMode', [{ v: 'day', l: 'No mesmo dia do mês' }, { v: 'nth', l: 'Na mesma semana e dia' }], r.monthMode || 'day')}</div>
      ${fSelect('ends', 'Termina', [{ v: 'never', l: 'Nunca' }, { v: 'until', l: 'Em uma data' }, { v: 'count', l: 'Depois de algumas vezes' }], ends, { a: { 'data-c': 'ev-ends' } })}
      <div data-until${ends === 'until' ? '' : ' hidden'}>${fDate('until', 'Última data', isKey(r.until) ? r.until : addMonths(date, 3))}</div>
      <div data-count${ends === 'count' ? '' : ' hidden'}>${fNum('count', 'Número de vezes', r.count || 10, { a: { inputmode: 'numeric' } })}</div>
    </div>`}
    <fieldset class="grp"><legend>Lembretes</legend><div class="days" style="gap:8px">${REM_OPTS.map(x => `<label><input type="checkbox" name="rem" value="${x[0]}" data-multi="1"${rems.map(Number).includes(x[0]) ? ' checked' : ''}><span style="width:auto;padding:0 12px;border-radius:12px;font-size:13px">${x[1]}</span></label>`).join('')}</div></fieldset>
    ${fArea('description', 'Observações', ev.description || '', { a: { maxlength: 4000 } })}
    ${formActions(isNew ? 'Criar compromisso' : 'Salvar')}</form>`;
  openSheet(title, html, { focus: isNew ? 'input[name=title]' : null, after: w => { toggleAllDay(w.querySelector('form')); evCheck(w.querySelector('form')); } });
}
function toggleAllDay(f) { const on = f.elements.allDay.checked; for (const d of f.querySelectorAll('[data-time]')) d.hidden = on; }
function evDraft(f) {
  const v = formVals(f); return { allDay: v.allDay, date: v.date, endDate: v.endDate || v.date, startTime: v.startTime, endTime: v.endTime };
}
function evCheck(f) {
  const box = f.querySelector('[data-conf]'); if (!box) return; const d = evDraft(f);
  if (!d.allDay && d.endDate === d.date && tmin(d.endTime) != null && tmin(d.startTime) != null && tmin(d.endTime) < tmin(d.startTime)) d.endDate = addDays(d.date, 1);
  const c = conflictsFor(d, f.dataset.id || '__new');
  box.innerHTML = c.length ? `<div class="note warn">Conflita com ${esc(c.slice(0, 3).map(x => x.title + (x.start != null ? ' (' + fmtMin(x.start) + ')' : '')).join(', '))}${c.length > 3 ? ' e mais ' + (c.length - 3) : ''}. Você pode salvar mesmo assim.</div>` : '';
}
CHG['ev-allday'] = el => toggleAllDay(el.form);
CHG['ev-days'] = el => { el.form.dataset.daysTouched = '1'; };
CHG['ev-check'] = el => { const f = el.form; if (el.name === 'date') { const ed = f.elements.endDate; if (!ed.value || ed.value < el.value) ed.value = el.value; if (isKey(el.value) && !f.dataset.daysTouched) for (const c of f.querySelectorAll('input[name=byDay]')) c.checked = +c.value === weekday(el.value); } if (el.name === 'startTime' && f.elements.endTime) { const s = tmin(el.value); if (s != null) f.elements.endTime.value = fmtMin(Math.min(s + 60, 1439)); } evCheck(f); };
const REP_UNIT = { daily: 'dia(s)', weekly: 'semana(s)', monthly: 'mês(es)', yearly: 'ano(s)' };
CHG['ev-rep'] = el => { const f = el.form, v = el.value; f.querySelector('[data-rep]').hidden = v === 'none'; const u = f.querySelector('[data-rep] .pre b'); if (u) u.textContent = REP_UNIT[v] || ''; f.querySelector('[data-weekly]').hidden = v !== 'weekly'; f.querySelector('[data-monthly]').hidden = v !== 'monthly'; };
CHG['ev-ends'] = el => { const f = el.form; f.querySelector('[data-until]').hidden = el.value !== 'until'; f.querySelector('[data-count]').hidden = el.value !== 'count'; };
FORMS.event = (v, f) => {
  if (!v.title) return fieldError(f, 'title', 'Dê um título ao compromisso');
  if (!isKey(v.date)) return fieldError(f, 'date', 'Informe a data');
  if (!v.allDay && tmin(v.startTime) == null) return fieldError(f, 'startTime', 'Informe o horário de início ou marque "Dia inteiro"');
  const id = f.dataset.id, mode = f.dataset.mode, occ = f.dataset.occ;
  const base = id ? clone(getRec('event', id)) || {} : {};
  const ev = mode === 'single' ? { id: uid(), seriesId: id, origDate: occ } : base;
  ev.title = v.title; ev.allDay = !!v.allDay; ev.date = v.date; ev.endDate = isKey(v.endDate) && v.endDate > v.date ? v.endDate : v.date;
  ev.location = v.location; ev.category = v.category; ev.priority = v.priority; ev.description = v.description;
  ev.color = catColor(v.category); ev.reminders = (v.rem || []).map(Number).sort((a, b) => a - b);
  if (ev.allDay) { ev.startTime = ''; ev.endTime = ''; }
  else {
    ev.startTime = v.startTime; ev.endTime = tmin(v.endTime) != null ? v.endTime : fmtMin(Math.min(tmin(v.startTime) + 60, 1439));
    if (ev.endDate === ev.date && tmin(ev.endTime) <= tmin(ev.startTime)) ev.endDate = addDays(ev.date, 1);
  }
  if (mode !== 'single') {
    if (!v.rep || v.rep === 'none') ev.rrule = null;
    else {
      const rr = { freq: v.rep, interval: Math.max(1, Math.round(parseNum(v.interval) || 1)) };
      if (v.rep === 'weekly') {
        rr.byDay = (v.byDay || []).map(Number).length ? (v.byDay || []).map(Number) : [weekday(v.date)];
        if (!rr.byDay.includes(weekday(ev.date))) { const span = evSpan(ev); let k = ev.date; for (let i = 0; i < 7 && !rr.byDay.includes(weekday(k)); i++) k = addDays(k, 1); ev.date = k; ev.endDate = addDays(k, span); }
      }
      if (v.rep === 'monthly') rr.monthMode = v.monthMode === 'nth' ? 'nth' : 'day';
      if (v.ends === 'until' && isKey(v.until)) { if (v.until < v.date) return fieldError(f, 'until', 'A última data deve ser depois do início'); rr.until = v.until; }
      if (v.ends === 'count') rr.count = Math.max(1, Math.round(parseNum(v.count) || 1));
      ev.rrule = rr; ev.exdates = (ev.exdates || []).filter(d => d >= v.date);
    }
  }
  if (mode === 'single') {
    const series = clone(getRec('event', id)); if (series) { series.exdates = Array.from(new Set((series.exdates || []).concat(occ))).sort(); Store.put('event', series); }
  }
  Store.put('event', ev);
  const conf = conflictsFor(ev, ev.id); closeSheet(); render();
  toast(conf.length ? 'Salvo. Atenção: conflita com ' + conf[0].title : (id && mode !== 'new' ? 'Compromisso atualizado' : 'Compromisso criado'));
};
ACT['new-event'] = el => openEventForm(null, { mode: 'new', date: (el && el.dataset && el.dataset.date) || (UI.route === 'agenda' ? UI.ag.date : todayKey()) });
function slug(s) { return norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'arquivo'; }

/* --- v_tasks.js --- */
/* ===== LIFE OS · Tarefas, projetos e notas ===== */
const TK_FILTERS = [{ v: 'abertas', l: 'Abertas' }, { v: 'hoje', l: 'Hoje' }, { v: 'atrasadas', l: 'Atrasadas' }, { v: 'semana', l: 'Próximos 7 dias' }, { v: 'semprazo', l: 'Sem prazo' }, { v: 'concluidas', l: 'Concluídas' }];
function taskSort(a, b) { const da = a.due || '9999', db = b.due || '9999'; if (da !== db) return da < db ? -1 : 1; const P = { alta: 0, media: 1, baixa: 2 }; return (P[a.priority] ?? 1) - (P[b.priority] ?? 1) || (a.createdAt || 0) - (b.createdAt || 0); }
VIEWS.tarefas = {
  title: () => 'Tarefas',
  render() {
    const T = UI.tk;
    let h = tabsBar(T.tab, [{ v: 'tarefas', l: 'Tarefas' }, { v: 'projetos', l: 'Projetos' }, { v: 'notas', l: 'Notas' }], 'tk-tab');
    if (T.tab === 'projetos') return h + tkProjects();
    if (T.tab === 'notas') return h + tkNotes();
    return h + tkTasks();
  }
};
function tkTasks() {
  const T = UI.tk, today = todayKey(), wk = addDays(today, 7);
  let list = all('task').slice();
  if (T.project) list = list.filter(t => t.projectId === T.project);
  if (T.prio) list = list.filter(t => t.priority === T.prio);
  if (T.q) { const q = norm(T.q); list = list.filter(t => norm(t.title + ' ' + (t.notes || '')).includes(q)); }
  const open = list.filter(t => t.status !== 'done');
  const f = T.filter;
  let shown = f === 'concluidas' ? list.filter(t => t.status === 'done').sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0)).slice(0, 100)
    : f === 'hoje' ? open.filter(t => t.due === today || (t.sched && t.sched.date === today))
    : f === 'atrasadas' ? open.filter(t => t.due && t.due < today)
    : f === 'semana' ? open.filter(t => t.due && t.due >= today && t.due <= wk)
    : f === 'semprazo' ? open.filter(t => !t.due) : open;
  if (f !== 'concluidas') shown.sort(taskSort);
  const projs = all('project').filter(p => p.status !== 'concluido');
  let h = `<form data-f="task-quick" class="toolbar"><label class="search">${ico('plus')}<input name="title" placeholder="Nova tarefa…" autocomplete="off" maxlength="160" aria-label="Nova tarefa"></label><button type="submit" class="btn primary" aria-label="Adicionar">${ico('plus')}</button></form><p class="hint" style="margin:-6px 0 12px">Termine com “hoje” ou “amanhã” para dar prazo, e com “!” para prioridade alta.</p>`;
  h += `<div class="chips">${TK_FILTERS.map(x => `<button type="button" class="chip${T.filter === x.v ? ' on' : ''}" data-a="tk-filter" data-v="${x.v}">${x.l}${x.v === 'atrasadas' ? (() => { const n = open.filter(t => t.due && t.due < today).length; return n ? ' · ' + n : ''; })() : ''}</button>`).join('')}</div>`;
  h += `<div class="toolbar"><label class="search">${ico('search')}<input data-in="tk-q" value="${esc(T.q)}" placeholder="Buscar" aria-label="Buscar tarefas"></label><select class="btn sm" data-c="tk-proj" aria-label="Projeto"><option value="">Todos os projetos</option>${all('project').map(p => `<option value="${esc(p.id)}"${T.project === p.id ? ' selected' : ''}>${esc(p.name)}</option>`).join('')}</select><select class="btn sm" data-c="tk-prio" aria-label="Prioridade"><option value="">Prioridade</option>${Object.keys(PRIOS).map(k => `<option value="${k}"${T.prio === k ? ' selected' : ''}>${PRIOS[k]}</option>`).join('')}</select></div>`;
  if (!shown.length) return h + empty('checkSquare', f === 'concluidas' ? 'Nada concluído ainda' : 'Nenhuma tarefa aqui', f === 'abertas' ? 'Use o campo acima para anotar algo rápido.' : 'Experimente outro filtro.');
  if (f === 'abertas') {
    const groups = [['Atrasadas', t => t.due && t.due < today], ['Hoje', t => t.due === today], ['Próximos 7 dias', t => t.due && t.due > today && t.due <= wk], ['Mais adiante', t => t.due && t.due > wk], ['Sem prazo', t => !t.due]];
    for (const g of groups) { const l = shown.filter(g[1]); if (l.length) h += sec(g[0] + ' · ' + l.length, '', '<div class="card list">' + l.map(t => taskRow(t, today)).join('') + '</div>'); }
    if (!projs.length) h += `<p class="hint" style="margin-top:12px">Dica: agrupe tarefas em projetos na aba Projetos.</p>`;
    return h;
  }
  return h + '<div class="card list">' + shown.map(t => taskRow(t, today)).join('') + '</div>';
}
ACT['tk-tab'] = el => { UI.tk.tab = el.dataset.v; render(); };
ACT['tk-filter'] = el => { UI.tk.filter = el.dataset.v; render(); };
CHG['tk-proj'] = el => { UI.tk.project = el.value; render(); };
CHG['tk-prio'] = el => { UI.tk.prio = el.value; render(); };
let _tkq = null; INP['tk-q'] = el => { UI.tk.q = el.value; clearTimeout(_tkq); _tkq = setTimeout(() => { const pos = el.selectionStart; render(); const n = $('[data-in="tk-q"]'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) { /* ok */ } } }, 250); };
FORMS['task-quick'] = (v, f) => {
  let title = (v.title || '').trim(); if (!title) return; const today = todayKey(); const t = { status: 'todo', priority: 'media', category: 'pessoal' };
  if (/!\s*$/.test(title)) { t.priority = 'alta'; title = title.replace(/!\s*$/, '').trim(); }
  const n = norm(title);
  if (/\shoje$/.test(n)) { t.due = today; title = title.replace(/\s+hoje$/i, ''); }
  else if (/\samanha$/.test(n)) { t.due = addDays(today, 1); title = title.replace(/\s+amanh[ãa]$/i, ''); }
  if (UI.tk.project) t.projectId = UI.tk.project;
  t.title = title.slice(0, 160); Store.put('task', t); f.reset(); render();
  const inp = $('form[data-f="task-quick"] input'); if (inp) inp.focus();
  toast('Tarefa adicionada' + (t.due ? ' para ' + relDay(t.due, today) : ''));
};
ACT['task-toggle'] = el => {
  const t = clone(getRec('task', el.dataset.id)); if (!t) return; const before = clone(t);
  if (t.status === 'done') { t.status = 'todo'; t.completedAt = null; } else { t.status = 'done'; t.completedAt = Date.now(); }
  Store.put('task', t); render();
  if (t.status === 'done') toast('Tarefa concluída', { label: 'Desfazer', fn: () => { Store.put('task', before); render(); } });
};
ACT['task-open'] = el => openTaskDetail(el.dataset.id);
ACT['new-task'] = el => openTaskForm(null, { due: el && el.dataset && el.dataset.date, projectId: el && el.dataset && el.dataset.project, goalId: el && el.dataset && el.dataset.goal, subjectId: el && el.dataset && el.dataset.subject });
function openTaskDetail(id) { const t = getRec('task', id); if (!t) return toast('Tarefa não encontrada'); openTaskForm(t); }

function subRow(s) { return `<div class="sub" style="display:flex;gap:8px;align-items:center;margin:0 0 8px"><input type="checkbox" name="subDone" data-multi="1" value="${esc(s.id)}"${s.done ? ' checked' : ''} aria-label="Concluída" style="width:22px;height:22px;accent-color:var(--ink);flex:none"><input type="hidden" name="subId" value="${esc(s.id)}"><input name="subTitle" value="${esc(s.title)}" placeholder="Subtarefa" maxlength="140" style="flex:1;min-height:42px;border:1px solid var(--line2);border-radius:10px;padding:0 10px;background:var(--card)"><button type="button" class="icon-btn" data-a="sub-del" aria-label="Remover subtarefa">${ico('x')}</button></div>`; }
function openTaskForm(t, d) {
  d = d || {}; const isNew = !t || !t.id; t = t ? clone(t) : { priority: 'media', status: 'todo', category: 'pessoal', due: d.due || '', projectId: d.projectId || '', goalId: d.goalId || '', subjectId: d.subjectId || '' };
  const projects = [{ v: '', l: 'Sem projeto' }].concat(all('project').map(p => ({ v: p.id, l: p.name })));
  const goals = [{ v: '', l: 'Nenhuma' }].concat(all('goal').filter(g => g.status !== 'concluida').map(g => ({ v: g.id, l: g.title })));
  const subjects = [{ v: '', l: 'Nenhuma' }].concat(all('subject').map(s => ({ v: s.id, l: s.name })));
  const sc = t.sched || {};
  const html = `<form data-f="task" data-id="${esc(isNew ? '' : t.id)}">
    ${fText('title', 'Tarefa', t.title || '', { a: { required: true, maxlength: 160, placeholder: 'O que precisa ser feito?', autocomplete: 'off' } })}
    ${row2(fDate('due', 'Prazo', t.due || ''), fTime('dueTime', 'Até que horas (opcional)', t.dueTime || ''))}
    <div class="lbl2">Prioridade</div>${fSeg('priority', [{ v: 'baixa', l: 'Baixa' }, { v: 'media', l: 'Média' }, { v: 'alta', l: 'Alta' }], t.priority || 'media')}
    <div class="lbl2">Situação</div>${fSeg('status', [{ v: 'todo', l: 'A fazer' }, { v: 'doing', l: 'Fazendo' }, { v: 'done', l: 'Concluída' }], t.status || 'todo')}
    ${row2(fSelect('projectId', 'Projeto', projects, t.projectId || ''), fSelect('category', 'Categoria', catList('evt').map(c => ({ v: c.id, l: c.n })), t.category || 'pessoal'))}
    <fieldset class="grp"><legend>Subtarefas</legend><div data-subs>${(t.subtasks || []).map(subRow).join('')}</div><button type="button" class="btn sm soft" data-a="sub-add">${ico('plus')} Subtarefa</button></fieldset>
    ${fArea('notes', 'Descrição', t.notes || '', { a: { maxlength: 4000 } })}
    <div class="more-opts">${fCheck('hasSched', 'Reservar horário na agenda', !!sc.date, { a: { 'data-c': 'tk-sched' } })}
    <div data-sched${sc.date ? '' : ' hidden'}>${row2(fDate('sDate', 'Dia', sc.date || t.due || todayKey()), fTime('sStart', 'Início', sc.start || '09:00'))}${fTime('sEnd', 'Fim', sc.end || '10:00')}</div>
    ${row2(fSelect('goalId', 'Ligada à meta', goals, t.goalId || ''), fSelect('subjectId', 'Disciplina', subjects, t.subjectId || ''))}</div>
    ${formActions(isNew ? 'Criar tarefa' : 'Salvar', isNew ? '' : `<button type="button" class="btn icon-only" data-a="task-more" data-id="${esc(t.id)}" aria-label="Mais ações">${ico('dots')}</button>`)}</form>`;
  openSheet(isNew ? 'Nova tarefa' : 'Tarefa', html, { focus: isNew ? 'input[name=title]' : null });
}
ACT['sub-add'] = el => { const box = el.closest('form').querySelector('[data-subs]'); box.insertAdjacentHTML('beforeend', subRow({ id: uid(), title: '', done: false })); const ins = box.querySelectorAll('input[name=subTitle]'); ins[ins.length - 1].focus(); };
ACT['sub-del'] = el => el.closest('.sub').remove();
CHG['tk-sched'] = el => { el.form.querySelector('[data-sched]').hidden = !el.checked; };
FORMS.task = (v, f) => {
  if (!v.title) return fieldError(f, 'title', 'Escreva a tarefa');
  const id = f.dataset.id; const t = id ? clone(getRec('task', id)) || {} : {};
  const wasDone = t.status === 'done';
  Object.assign(t, { title: v.title, due: isKey(v.due) ? v.due : '', dueTime: isKey(v.due) ? v.dueTime : '', priority: v.priority || 'media', status: v.status || 'todo', projectId: v.projectId, category: v.category, notes: v.notes, goalId: v.goalId, subjectId: v.subjectId });
  if (t.status === 'done' && !wasDone) t.completedAt = Date.now(); if (t.status !== 'done') t.completedAt = null;
  const ids = $$('input[name=subId]', f).map(i => i.value), titles = $$('input[name=subTitle]', f).map(i => i.value.trim()), done = v.subDone || [];
  t.subtasks = ids.map((sid, i) => ({ id: sid, title: titles[i], done: done.includes(sid) })).filter(s => s.title);
  if (v.hasSched && isKey(v.sDate) && tmin(v.sStart) != null) { const s = tmin(v.sStart), e = tmin(v.sEnd); t.sched = { date: v.sDate, start: v.sStart, end: e != null && e > s ? v.sEnd : fmtMin(Math.min(s + 60, 1439)) }; } else t.sched = null;
  Store.put('task', t); closeSheet(); render(); toast(id ? 'Tarefa salva' : 'Tarefa criada');
};
ACT['task-more'] = async el => {
  const id = el.dataset.id; const v = await ask('O que fazer com esta tarefa?', { choices: [{ v: 'event', l: 'Converter em compromisso' }, { v: 'dup', l: 'Duplicar' }, { v: 'del', l: 'Excluir tarefa', danger: true }] });
  if (!v) return; const t = getRec('task', id); if (!t) return;
  if (v === 'del') { closeSheet(); return removeWithUndo('task', [id], 'Tarefa excluída'); }
  if (v === 'dup') { const c = clone(t); delete c.id; delete c.createdAt; c.title += ' (cópia)'; c.status = 'todo'; c.completedAt = null; Store.put('task', c); closeSheet(); render(); return toast('Tarefa duplicada'); }
  if (v === 'event') convertTaskToEvent(id);
};
function convertTaskToEvent(id) {
  const t = clone(getRec('task', id)); if (!t) return; const sc = t.sched || {};
  const ev = { title: t.title, description: [t.notes, (t.subtasks || []).map(s => (s.done ? '[x] ' : '[ ] ') + s.title).join('\n')].filter(Boolean).join('\n\n'), date: sc.date || t.due || todayKey(), allDay: !(sc.start || t.dueTime), startTime: sc.start || t.dueTime || '', endTime: sc.end || (t.dueTime ? fmtMin(tmin(t.dueTime) + 60) : ''), category: t.category || 'pessoal', priority: t.priority || 'media', reminders: [settings().defaultReminder], fromTask: t.id };
  ev.color = catColor(ev.category); ev.endDate = ev.date;
  const saved = Store.put('event', ev); Store.del('task', t.id); closeSheet(); render();
  toast('Virou compromisso em ' + fmtDate(ev.date), { label: 'Desfazer', fn: () => { Store.del('event', saved.id); Store.put('task', t); render(); } });
}
ACT['task-schedule'] = el => {
  const t = getRec('task', el.dataset.id); if (!t) return; const d = el.dataset.date || t.due || todayKey(); const fr = freeSlots(d)[0];
  const st = fr ? fmtMin(fr[0]) : '09:00', en = fr ? fmtMin(Math.min(fr[0] + 60, fr[1])) : '10:00';
  openSheet('Agendar tarefa', `<form data-f="task-sched" data-id="${esc(t.id)}"><p style="margin:0 0 12px;font-weight:600">${esc(t.title)}</p>${fDate('date', 'Dia', d)}${row2(fTime('start', 'Início', st), fTime('end', 'Fim', en))}<p class="hint">Sugestão: o primeiro horário livre do dia. A tarefa aparece na agenda sem virar um registro duplicado.</p>${formActions('Agendar')}</form>`);
};
FORMS['task-sched'] = (v, f) => {
  const t = clone(getRec('task', f.dataset.id)); if (!t) return; if (!isKey(v.date) || tmin(v.start) == null) return fieldError(f, 'start', 'Informe dia e horário');
  const s = tmin(v.start), e = tmin(v.end); t.sched = { date: v.date, start: v.start, end: e != null && e > s ? v.end : fmtMin(Math.min(s + 60, 1439)) };
  Store.put('task', t); closeSheet(); render(); toast('Horário reservado em ' + fmtDM(v.date) + ' às ' + v.start);
};

/* ----- projetos ----- */
function projStats(p) { const ts = all('task').filter(t => t.projectId === p.id); const d = ts.filter(t => t.status === 'done').length; return { total: ts.length, done: d, pct: ts.length ? d / ts.length : 0, ts }; }
function tkProjects() {
  const ps = all('project').slice().sort((a, b) => ((a.status === 'concluido') - (b.status === 'concluido')) || ((a.deadline || '9') < (b.deadline || '9') ? -1 : 1)); const today = todayKey();
  let h = `<div class="toolbar"><span class="fill muted small">${plural(ps.filter(p => p.status !== 'concluido').length, 'projeto ativo', 'projetos ativos')}</span><button type="button" class="btn sm primary" data-a="proj-new">${ico('plus')} Projeto</button></div>`;
  if (!ps.length) return h + empty('folder', 'Nenhum projeto', 'Projetos agrupam tarefas de um mesmo objetivo, como uma viagem, um trabalho da faculdade ou uma mudança.', '<button type="button" class="btn sm" data-a="proj-new">Criar projeto</button>');
  return h + '<div class="card">' + ps.map(p => { const s = projStats(p); return `<button type="button" class="goal" data-a="proj-open" data-id="${esc(p.id)}"><div class="h"><b>${esc(p.name)}${p.status === 'concluido' ? ' ' + tag('Concluído', 'grow') : ''}</b><span>${s.done}/${s.total}</span></div>${bar(s.pct, 'g')}<small><span>${s.total ? fmtPct(s.pct * 100) + ' das tarefas' : 'Sem tarefas'}</span><span>${p.deadline ? 'Prazo ' + esc(fmtDate(p.deadline)) + (p.deadline < today && p.status !== 'concluido' ? ' · vencido' : '') : ''}</span></small></button>`; }).join('') + '</div>';
}
ACT['proj-new'] = () => openProjectForm();
function openProjectForm(p) {
  const isNew = !p; p = p ? clone(p) : { status: 'ativo' };
  openSheet(isNew ? 'Novo projeto' : 'Editar projeto', `<form data-f="project" data-id="${esc(isNew ? '' : p.id)}">${fText('name', 'Nome', p.name || '', { a: { required: true, maxlength: 100 } })}${fArea('description', 'Descrição', p.description || '')}${row2(fDate('deadline', 'Prazo (opcional)', p.deadline || ''), fSelect('status', 'Situação', [{ v: 'ativo', l: 'Ativo' }, { v: 'concluido', l: 'Concluído' }], p.status))}${formActions(isNew ? 'Criar projeto' : 'Salvar')}</form>`, { focus: isNew ? 'input[name=name]' : null });
}
FORMS.project = (v, f) => { if (!v.name) return fieldError(f, 'name', 'Dê um nome ao projeto'); const id = f.dataset.id; const p = id ? clone(getRec('project', id)) : {}; Object.assign(p, { name: v.name, description: v.description, deadline: v.deadline, status: v.status }); Store.put('project', p); closeSheet(); render(); };
ACT['proj-open'] = el => {
  const p = getRec('project', el.dataset.id); if (!p) return; const s = projStats(p); const today = todayKey();
  openSheet(p.name, `${p.description ? '<p style="white-space:pre-wrap;margin-top:0">' + esc(p.description) + '</p>' : ''}<div class="kpis" style="margin-bottom:14px"><div class="kpi"><small>Concluídas</small><b>${s.done} de ${s.total}</b></div><div class="kpi"><small>Prazo</small><b>${p.deadline ? esc(fmtDate(p.deadline)) : '—'}</b></div></div>${bar(s.pct, 'g thick')}
  <div class="sec-h" style="margin-top:16px"><h2>Tarefas</h2><button type="button" class="link" data-a="new-task" data-project="${esc(p.id)}">+ Tarefa</button></div>${s.ts.length ? '<div class="list">' + s.ts.sort(taskSort).map(t => taskRow(t, today)).join('') + '</div>' : '<p class="muted small">Nenhuma tarefa neste projeto.</p>'}
  <div class="row2" style="margin-top:16px"><button type="button" class="btn" data-a="proj-edit" data-id="${esc(p.id)}">${ico('edit')} Editar</button><button type="button" class="btn" data-a="proj-del" data-id="${esc(p.id)}">${ico('trash')} Excluir</button></div>`);
};
ACT['proj-edit'] = el => { const p = getRec('project', el.dataset.id); closeSheet(); openProjectForm(p); };
ACT['proj-del'] = async el => {
  const id = el.dataset.id; const ok = await ask('As tarefas do projeto continuam existindo, só ficam sem projeto.', { title: 'Excluir projeto?', ok: 'Excluir', danger: true }); if (!ok) return;
  const linked = all('task').filter(t => t.projectId === id).map(t => t.id); closeSheet();
  removeWithUndo('project', [id], 'Projeto excluído', { del: () => { for (const tid of linked) { const t = clone(getRec('task', tid)); t.projectId = ''; Store.put('task', t); } }, undo: () => { for (const tid of linked) { const t = clone(getRec('task', tid)); if (t) { t.projectId = id; Store.put('task', t); } } } });
};

/* ----- notas e caixa de entrada ----- */
function tkNotes() {
  const T = UI.tk; T.nf = T.nf || 'inbox';
  let ns = all('note').slice().sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || (b.updatedAt || 0) - (a.updatedAt || 0));
  const inboxN = ns.filter(n => n.inbox).length;
  if (T.nf === 'inbox') ns = ns.filter(n => n.inbox); else if (T.nf === 'fix') ns = ns.filter(n => n.pinned);
  if (T.nq) { const q = norm(T.nq); ns = ns.filter(n => norm(n.text).includes(q)); }
  let h = `<form data-f="note-quick" class="card pad" style="margin-bottom:14px"><label class="sr" for="nq">Nota rápida</label><textarea id="nq" name="text" rows="2" maxlength="20000" placeholder="Anote uma ideia… ela vai para a caixa de entrada" style="width:100%;border:0;background:none;resize:vertical;font-size:16px;outline:none;min-height:56px"></textarea><div style="display:flex;justify-content:flex-end"><button type="submit" class="btn sm primary">Guardar</button></div></form>`;
  h += `<div class="chips"><button type="button" class="chip${T.nf === 'inbox' ? ' on' : ''}" data-a="note-filter" data-v="inbox">${ico('inbox', 'xs')} Caixa de entrada${inboxN ? ' · ' + inboxN : ''}</button><button type="button" class="chip${T.nf === 'all' ? ' on' : ''}" data-a="note-filter" data-v="all">Todas</button><button type="button" class="chip${T.nf === 'fix' ? ' on' : ''}" data-a="note-filter" data-v="fix">Fixadas</button></div>`;
  h += `<div class="toolbar"><label class="search">${ico('search')}<input data-in="note-q" value="${esc(T.nq || '')}" placeholder="Buscar nas notas" aria-label="Buscar notas"></label></div>`;
  if (!ns.length) return h + empty('note', T.nf === 'inbox' ? 'Caixa de entrada vazia' : 'Nenhuma nota', T.nf === 'inbox' ? 'Ideias soltas ficam aqui até você organizar ou transformar em tarefa.' : '');
  return h + '<div class="stack">' + ns.map(n => { const lines = String(n.text || '').split('\n'); const ttl = lines[0].slice(0, 120); const rest = lines.slice(1).join('\n').trim(); return `<div class="card pad"><button type="button" class="rowbtn" data-a="note-edit" data-id="${esc(n.id)}"><b style="display:block;overflow-wrap:anywhere">${n.pinned ? ico('pin', 'xs') + ' ' : ''}${esc(ttl || '(vazia)')}</b>${rest ? `<p class="muted small" style="margin:4px 0 0;white-space:pre-wrap;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden">${esc(rest.slice(0, 600))}</p>` : ''}</button><div class="btns" style="margin-top:10px"><button type="button" class="btn sm soft" data-a="note-task" data-id="${esc(n.id)}">Virar tarefa</button>${n.inbox ? `<button type="button" class="btn sm soft" data-a="note-file" data-id="${esc(n.id)}">Organizar</button>` : ''}<button type="button" class="btn sm ghost" data-a="note-pin" data-id="${esc(n.id)}">${n.pinned ? 'Desafixar' : 'Fixar'}</button><span class="muted small" style="margin-left:auto;align-self:center">${esc(fmtDM(keyOfDate(new Date(n.updatedAt || Date.now()))))}</span></div></div>`; }).join('') + '</div>';
}
ACT['note-filter'] = el => { UI.tk.nf = el.dataset.v; render(); };
let _nq = null; INP['note-q'] = el => { UI.tk.nq = el.value; clearTimeout(_nq); _nq = setTimeout(() => { render(); const n = $('[data-in="note-q"]'); if (n) { n.focus(); const l = n.value.length; try { n.setSelectionRange(l, l); } catch (e) { /* ok */ } } }, 250); };
FORMS['note-quick'] = (v, f) => { if (!v.text) return; Store.put('note', { text: v.text.slice(0, 20000), inbox: true, pinned: false }); f.reset(); render(); toast('Nota guardada na caixa de entrada'); };
ACT['new-note'] = () => openNoteForm();
function openNoteForm(n) {
  const isNew = !n; n = n ? clone(n) : { inbox: true };
  openSheet(isNew ? 'Nova nota' : 'Nota', `<form data-f="note" data-id="${esc(isNew ? '' : n.id)}"><label class="fld"><span>Texto (a primeira linha vira o título)</span><textarea name="text" rows="9" maxlength="20000" required>${esc(n.text || '')}</textarea></label>${fCheck('inbox', 'Manter na caixa de entrada', !!n.inbox)}${fCheck('pinned', 'Fixar no topo', !!n.pinned)}${formActions(isNew ? 'Guardar nota' : 'Salvar', isNew ? '' : `<button type="button" class="btn" data-a="note-del" data-id="${esc(n.id)}" aria-label="Excluir nota">${ico('trash')}</button>`)}</form>`, { focus: isNew ? 'textarea' : null });
}
FORMS.note = (v, f) => { if (!v.text) return fieldError(f, 'text', 'A nota está vazia'); const id = f.dataset.id; const n = id ? clone(getRec('note', id)) : {}; Object.assign(n, { text: v.text.slice(0, 20000), inbox: !!v.inbox, pinned: !!v.pinned }); Store.put('note', n); closeSheet(); render(); };
ACT['note-edit'] = el => openNoteForm(getRec('note', el.dataset.id));
ACT['note-del'] = el => { closeSheet(); removeWithUndo('note', [el.dataset.id], 'Nota excluída'); };
ACT['note-pin'] = el => { const n = clone(getRec('note', el.dataset.id)); if (!n) return; n.pinned = !n.pinned; Store.put('note', n); render(); };
ACT['note-file'] = el => { const n = clone(getRec('note', el.dataset.id)); if (!n) return; n.inbox = false; Store.put('note', n); render(); toast('Nota organizada'); };
ACT['note-task'] = el => {
  const n = clone(getRec('note', el.dataset.id)); if (!n) return; const lines = String(n.text || '').split('\n');
  const t = Store.put('task', { title: lines[0].slice(0, 160) || 'Tarefa', notes: lines.slice(1).join('\n').trim(), status: 'todo', priority: 'media', category: 'pessoal', fromNote: n.id });
  Store.del('note', n.id); render(); toast('Nota virou tarefa', { label: 'Desfazer', fn: () => { Store.del('task', t.id); Store.put('note', n); render(); } });
};

/* --- v_fin.js --- */
/* ===== LIFE OS · Finanças: resumo, lançamentos, cartões e contas, orçamento e calculadoras ===== */
const FIN_TABS = [{ v: 'resumo', l: 'Resumo' }, { v: 'lanc', l: 'Lançamentos' }, { v: 'cartoes', l: 'Cartões e contas' }, { v: 'orc', l: 'Orçamento' }, { v: 'calc', l: 'Calculadoras' }];
VIEWS.financas = {
  title: () => 'Finanças',
  render() {
    const F = UI.fin; let h = tabsBar(F.tab, FIN_TABS, 'fin-tab');
    if (F.tab === 'lanc') return h + finList();
    if (F.tab === 'cartoes') return h + finCards();
    if (F.tab === 'orc') return h + finBudget();
    if (F.tab === 'calc') return h + finCalc();
    return h + finResumo();
  }
};
ACT['fin-tab'] = el => { UI.fin.tab = el.dataset.v; render(); };
ACT['fin-month'] = el => { UI.fin.mk = mkAdd(UI.fin.mk, +el.dataset.d); render(); };
ACT['new-expense'] = el => openTxForm('despesa', null, { card: el && el.dataset && el.dataset.card });
ACT['new-income'] = () => openTxForm('receita');
function txIcon(t) { return t.type === 'receita' ? 'up' : t.cardId ? 'card' : 'down'; }
function payLabel(t) { if (t.cardId) { const c = cardOf(t.cardId); return c ? 'Cartão ' + c.name : 'Cartão'; } if (t.accountId) { const a = getRec('account', t.accountId); return a ? a.name : ''; } return ''; }
function txStatusTag(t, today) {
  if (t.cardId) { const c = cardOf(t.cardId); const mk = txEffMonth(t); return invoicePaid(c, mk) ? tag('Fatura paga', 'grow') : tag('Fatura ' + fmtMonthShort(mk)); }
  if (txPaid(t)) return tag(t.type === 'receita' ? 'Recebido' : 'Pago', 'grow');
  if (t.date < today) return tag(t.type === 'receita' ? 'Atrasado' : 'Vencido', 'red');
  return tag(t.type === 'receita' ? 'A receber' : 'A pagar', 'amber');
}
function txRow(t, today) {
  const meta = [esc(catName(t.type === 'receita' ? 'inc' : 'exp', t.category))]; const pl = payLabel(t); if (pl) meta.push(esc(pl));
  if (t.inst) meta.push('Parcela ' + t.inst.k + '/' + t.inst.n); if (t.virtual || t.fromRecur) meta.push(ico('repeat', 'xs'));
  const canPay = !t.cardId && !txPaid(t);
  return `<div class="item"><span class="ib" style="${t.type === 'receita' ? 'color:var(--grow)' : ''}">${ico(txIcon(t))}</span><button type="button" class="t" data-a="tx-open" data-id="${esc(t.id)}"><b>${esc(t.desc || catName(t.type === 'receita' ? 'inc' : 'exp', t.category))}</b><small>${meta.map(m => '<span>' + m + '</span>').join('')}${txStatusTag(t, today)}</small></button><span class="v${t.type === 'receita' ? ' grow' : ''}">${esc(moneySigned(t.amount, t.type))}${canPay ? `<small><button type="button" class="link" style="padding:2px 0;font-size:12px" data-a="tx-pay" data-id="${esc(t.id)}">${t.type === 'receita' ? 'Recebi' : 'Paguei'}</button></small>` : ''}</span></div>`;
}

/* ----- resumo ----- */
function finResumo() {
  const F = UI.fin, today = todayKey(), s = monthSummary(F.mk), prev = monthSummary(mkAdd(F.mk, -1)), sc = savingsCapacity(F.mk);
  let h = monthNav(F.mk, 'fin-month');
  h += `<div class="hero small"><div class="lbl">Saldo previsto do mês</div><div class="big${s.balance < 0 ? ' red' : ''}">${esc(money(s.balance))}</div><div class="sub"><div><small>Receitas</small><b>${esc(money(s.inc))}</b><small>${esc(money(s.incPaid))} recebido</small></div><div><small>Despesas</small><b>${esc(money(s.exp))}</b><small>${esc(money(s.expPaid))} pago</small></div><div><small>Saldo realizado</small><b>${esc(money(s.balancePaid))}</b><small>recebido − pago</small></div>${s.expOverdue ? `<div><small>Vencido</small><b class="red">${esc(money(s.expOverdue))}</b></div>` : ''}</div></div>`;
  h += `<div class="btns" style="margin:12px 0 4px"><button type="button" class="btn grow" data-a="new-income">${ico('up')} Receita</button><button type="button" class="btn grow" data-a="new-expense">${ico('down')} Despesa</button></div>`;
  const delta = prev.exp ? (s.exp - prev.exp) / prev.exp : null;
  h += `<div class="kpis" style="margin-top:12px"><div class="kpi"><small>Despesas fixas</small><b>${esc(money(s.fixed))}</b><em>recorrentes e parcelas</em></div><div class="kpi"><small>Variáveis</small><b>${esc(money(s.variable))}</b><em>gastos do dia a dia</em></div><div class="kpi"><small>No cartão</small><b>${esc(money(s.card))}</b><em>pelas faturas do mês</em></div><div class="kpi"><small>Pode guardar</small><b class="${sc.free < 0 ? 'red' : 'grow'}">${esc(money(sc.free))}</b><em>cálculo do sistema</em></div></div>`;
  if (delta != null) h += `<p class="hint" style="margin:10px 0 0">Despesas ${delta >= 0 ? fmtPct(delta * 100) + ' maiores' : fmtPct(-delta * 100) + ' menores'} que em ${esc(MESES[+mkAdd(F.mk, -1).slice(5) - 1])} (${esc(money(prev.exp))}).</p>`;
  h += `<details class="how"><summary>Como calculamos o "pode guardar"</summary><p>Receitas previstas do mês − despesas lançadas (pagas e a pagar) − o que ainda resta nos limites de orçamento. Compras no cartão entram no mês de vencimento da fatura; o pagamento da fatura não conta como nova despesa.</p></details>`;
  const ser = monthSeries(F.mk, 3, 2); const mx = Math.max(1, ...ser.map(x => Math.max(x.inc, x.exp)));
  h += sec('Comparação e projeção', '<span class="legend"><span><i style="--c:var(--grow)"></i>Receitas</span><span><i style="--c:var(--ink)"></i>Despesas</span></span>', `<div class="card pad"><div class="mbars">${ser.map(x => `<button type="button" class="col${x.future ? ' fut' : ''}${x.mk === F.mk ? ' cur' : ''}" data-a="fin-goto" data-v="${x.mk}" aria-label="${esc(fmtMonth(x.mk))}: receitas ${esc(money(x.inc))}, despesas ${esc(money(x.exp))}"><div class="pair"><i class="in" style="height:${(x.inc / mx * 100).toFixed(1)}%"></i><i style="height:${(x.exp / mx * 100).toFixed(1)}%"></i></div><small>${esc(fmtMonthShort(x.mk))}</small></button>`).join('')}</div><p class="hint" style="margin:8px 0 0">Meses à frente mostram só o que já está previsto: fixos, parcelas e lançamentos agendados.</p></div>`);
  const cats = Object.keys(s.byCat).map(k => ({ k, v: s.byCat[k] })).sort((a, b) => b.v - a.v);
  const buds = {}; for (const b of all('budget')) buds[b.category] = b.limit;
  if (cats.length) { const top = cats[0].v; h += sec('Gastos por categoria', '', '<div class="card pad">' + cats.map(c => { const lim = buds[c.k]; const p = lim ? c.v / lim : c.v / top; return `<div class="catrow"><div class="l"><b>${esc(catName('exp', c.k))}<em>${fmtPct(c.v / s.exp * 100)}</em></b><span>${esc(money(c.v))}${lim ? ' <em>de ' + esc(money(lim)) + '</em>' : ''}</span></div>${bar(p, lim ? (p >= 1 ? 'bad' : p >= 0.8 ? 'warn' : 'g') : '')}</div>`; }).join('') + '</div>'); }
  else h += sec('Gastos por categoria', '', empty('wallet', 'Sem despesas neste mês', 'Lance uma despesa para ver para onde vai seu dinheiro.'));
  const accs = accounts(); if (accs.length) h += sec('Saldos das contas', '<button type="button" class="link" data-a="fin-tabgo" data-v="cartoes">Gerenciar</button>', '<div class="card list">' + accs.map(a => { const b = accountBalance(a); return `<button type="button" class="item" data-a="acc-edit" data-id="${esc(a.id)}"><span class="ib">${ico('wallet')}</span><span class="t"><b>${esc(a.name)}</b><small>saldo atual registrado</small></span><span class="v${b < 0 ? ' red' : ''}">${esc(money(b))}</span></button>`; }).join('') + '</div>');
  const bills = upcomingBills(today, 10); if (bills.length) h += sec('Próximos vencimentos', '', '<div class="card list">' + bills.map(b => billRow(b, today)).join('') + '</div>');
  return h;
}
ACT['fin-goto'] = el => { UI.fin.mk = el.dataset.v; render(); };
ACT['fin-tabgo'] = el => { UI.fin.tab = el.dataset.v; render(); };

/* ----- lançamentos ----- */
function finList() {
  const F = UI.fin, today = todayKey(); let l = txForMonth(F.mk).slice();
  if (F.type !== 'todos') l = l.filter(t => t.type === F.type);
  if (F.status === 'pagos') l = l.filter(t => txPaid(t)); else if (F.status === 'pendentes') l = l.filter(t => !txPaid(t)); else if (F.status === 'vencidos') l = l.filter(t => !txPaid(t) && txDue(t) < today);
  if (F.cat) l = l.filter(t => t.category === F.cat);
  if (F.q) { const q = norm(F.q); l = l.filter(t => norm((t.desc || '') + ' ' + catName(t.type === 'receita' ? 'inc' : 'exp', t.category) + ' ' + (t.notes || '')).includes(q)); }
  l.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : (a.type === 'receita' ? -1 : 1));
  let h = monthNav(F.mk, 'fin-month');
  h += `<div class="chips">${[['todos', 'Tudo'], ['receita', 'Receitas'], ['despesa', 'Despesas']].map(x => `<button type="button" class="chip${F.type === x[0] ? ' on' : ''}" data-a="fin-type" data-v="${x[0]}">${x[1]}</button>`).join('')}<span style="width:8px;flex:none"></span>${[['todos', 'Qualquer situação'], ['pagos', 'Pagos'], ['pendentes', 'Pendentes'], ['vencidos', 'Vencidos']].map(x => `<button type="button" class="chip${F.status === x[0] ? ' on' : ''}" data-a="fin-status" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>`;
  const cats = [{ v: '', l: 'Todas as categorias' }].concat(catList('exp').map(c => ({ v: c.id, l: c.n })), catList('inc').filter(c => !catList('exp').some(e => e.id === c.id)).map(c => ({ v: c.id, l: c.n })));
  h += `<div class="toolbar"><label class="search">${ico('search')}<input data-in="fin-q" value="${esc(F.q)}" placeholder="Buscar lançamentos" aria-label="Buscar lançamentos"></label><select class="btn sm" data-c="fin-cat" aria-label="Categoria">${cats.map(c => `<option value="${esc(c.v)}"${F.cat === c.v ? ' selected' : ''}>${esc(c.l)}</option>`).join('')}</select></div>`;
  h += `<div class="btns" style="margin:0 0 12px"><button type="button" class="btn sm" data-a="new-income">${ico('up')} Receita</button><button type="button" class="btn sm" data-a="new-expense">${ico('down')} Despesa</button></div>`;
  if (!l.length) return h + empty('wallet', 'Nenhum lançamento', 'Nada encontrado com esses filtros neste mês.');
  const groups = byKey(l, t => t.date); const keys = Object.keys(groups).sort();
  for (const k of keys) h += `<div class="wk-day${k === today ? ' today' : ''}"><h3>${esc(dayTitle(k, today))}<small>${k.slice(0, 7) !== F.mk ? 'compra no cartão' : ''}</small></h3><div class="card list">${groups[k].map(t => txRow(t, today)).join('')}</div></div>`;
  const inc = sum(l.filter(t => t.type === 'receita'), t => t.amount), exp = sum(l.filter(t => t.type === 'despesa'), t => t.amount);
  h += `<div class="kpis" style="margin-top:8px;grid-template-columns:repeat(3,minmax(0,1fr))"><div class="kpi"><small>Entradas</small><b class="grow">${esc(money(inc))}</b></div><div class="kpi"><small>Saídas</small><b>${esc(money(exp))}</b></div><div class="kpi"><small>Saldo</small><b class="${inc - exp < 0 ? 'red' : ''}">${esc(money(inc - exp))}</b></div></div>`;
  return h;
}
ACT['fin-type'] = el => { UI.fin.type = el.dataset.v; render(); };
ACT['fin-status'] = el => { UI.fin.status = el.dataset.v; render(); };
CHG['fin-cat'] = el => { UI.fin.cat = el.value; render(); };
let _fq = null; INP['fin-q'] = el => { UI.fin.q = el.value; clearTimeout(_fq); _fq = setTimeout(() => { render(); const n = $('[data-in="fin-q"]'); if (n) { n.focus(); const l = n.value.length; try { n.setSelectionRange(l, l); } catch (e) { /* ok */ } } }, 250); };

/* ----- lançamento: localizar, detalhar, pagar ----- */
function findTx(id) {
  if (String(id).includes('@')) { const [tid, mk] = id.split('@'); const tpl = getRec('tx', tid); if (!tpl) return null; const mat = materialized().get(tid + '@' + mk); return mat || virtualOcc(tpl, mk); }
  return getRec('tx', id);
}
function openTxDetail(id) {
  const t = findTx(id); if (!t) return toast('Lançamento não encontrado'); const today = todayKey(); const tpl = t.virtual ? getRec('tx', t.tplId) : t.fromRecur ? getRec('tx', t.fromRecur) : null;
  const rows = [`<div class="bigpct${t.type === 'receita' ? ' grow' : ''}" style="font-size:clamp(34px,10vw,46px);margin:2px 0 8px">${esc(moneySigned(t.amount, t.type))}</div>`, `<div class="btns" style="margin:0 0 12px">${txStatusTag(t, today)}${tag(catName(t.type === 'receita' ? 'inc' : 'exp', t.category))}${isFixed(t) ? tag('Fixa') : ''}</div>`];
  const info = [];
  info.push([t.cardId ? 'Data da compra' : t.type === 'receita' ? 'Data prevista' : 'Vencimento', fmtDate(t.date)]);
  if (t.cardId) info.push(['Entra na fatura', fmtMonth(txEffMonth(t)) + ' · vence ' + fmtDate(txDue(t))]);
  if (payLabel(t)) info.push([t.cardId ? 'Cartão' : 'Conta', payLabel(t)]);
  if (t.paidDate && txPaid(t) && !t.cardId) info.push([t.type === 'receita' ? 'Recebido em' : 'Pago em', fmtDate(t.paidDate)]);
  if (t.inst) info.push(['Parcelamento', 'Parcela ' + t.inst.k + ' de ' + t.inst.n + (t.inst.total ? ' · total ' + money(t.inst.total) : '')]);
  if (tpl) info.push(['Repetição', 'Todo mês desde ' + fmtMonthShort(monthKey(tpl.date)) + (tpl.recur && tpl.recur.until ? ' até ' + fmtMonthShort(tpl.recur.until) : '')]);
  if (t.goalId) { const g = getRec('goal', t.goalId); if (g) info.push(['Aporte para a meta', g.title]); }
  rows.push('<table class="t"><tbody>' + info.map(r => `<tr><th style="font-weight:600;color:var(--ink2)">${esc(r[0])}</th><td>${esc(r[1])}</td></tr>`).join('') + '</tbody></table>');
  if (t.notes) rows.push(`<p style="white-space:pre-wrap">${esc(t.notes)}</p>`);
  const acts = [];
  if (!t.cardId) acts.push(`<button type="button" class="btn primary" data-a="tx-pay" data-id="${esc(t.id)}" data-close="1">${ico('check')} ${txPaid(t) ? 'Marcar como pendente' : t.type === 'receita' ? 'Marcar como recebido' : 'Marcar como pago'}</button>`);
  else acts.push(`<button type="button" class="btn primary" data-a="card-open" data-id="${esc(t.cardId)}" data-mk="${esc(txEffMonth(t))}">${ico('card')} Ver fatura</button>`);
  acts.push(`<div class="row2"><button type="button" class="btn" data-a="tx-edit" data-id="${esc(t.id)}">${ico('edit')} Editar</button><button type="button" class="btn" data-a="tx-del" data-id="${esc(t.id)}">${ico('trash')} Excluir</button></div>`);
  rows.push('<div class="stack" style="margin-top:14px">' + acts.join('') + '</div>');
  openSheet(t.desc || catName(t.type === 'receita' ? 'inc' : 'exp', t.category), rows.join(''));
}
ACT['tx-open'] = el => openTxDetail(el.dataset.id);
function materialize(v, changes) {
  const r = Object.assign({}, v, changes || {}); delete r.virtual; delete r.tplId; delete r.recur; delete r.skips;
  r.id = uid(); r.fromRecur = v.tplId; r.occ = v.occ; delete r.createdAt; delete r.updatedAt; return Store.put('tx', r);
}
ACT['tx-pay'] = el => {
  const t = findTx(el.dataset.id); if (!t || t.cardId) return; const today = todayKey(); let undo;
  if (t.virtual) { const m = materialize(t, { status: 'pago', paidDate: today }); undo = () => Store.del('tx', m.id); }
  else { const before = clone(t); const r = clone(t); const paid = r.status === 'pago'; r.status = paid ? 'pendente' : 'pago'; r.paidDate = paid ? null : today; Store.put('tx', r); undo = () => Store.put('tx', before); }
  if (el.dataset.close) closeSheet(); render();
  const nowPaid = txPaid(findTx(el.dataset.id) || {}) || t.virtual;
  toast(nowPaid ? (t.type === 'receita' ? 'Marcado como recebido' : 'Marcado como pago') : 'Marcado como pendente', { label: 'Desfazer', fn: () => { undo(); render(); } });
};
ACT['tx-edit'] = async el => {
  const t = findTx(el.dataset.id); if (!t) return; let mode = 'one';
  if (t.virtual || t.fromRecur) {
    const tplId = t.virtual ? t.tplId : t.fromRecur;
    if (getRec('tx', tplId)) { mode = await ask('Este lançamento se repete todo mês. O que alterar?', { title: 'Editar lançamento fixo', choices: [{ v: 'one', l: 'Só ' + fmtMonth(t.occ) }, { v: 'next', l: 'Este e os próximos meses' }] }); if (!mode) return; }
  } else if (t.inst) { mode = await ask('Esta compra é parcelada. O que alterar?', { title: 'Editar parcelamento', choices: [{ v: 'one', l: 'Só esta parcela' }, { v: 'all', l: 'A compra inteira (refaz as parcelas)' }] }); if (!mode) return; }
  closeSheet(); openTxForm(t.type, t, { mode });
};
ACT['tx-del'] = async el => {
  const t = findTx(el.dataset.id); if (!t) return;
  if (t.virtual || t.fromRecur) {
    const tplId = t.virtual ? t.tplId : t.fromRecur; const tpl = getRec('tx', tplId);
    const v = await ask('Este lançamento se repete todo mês.', { title: 'Excluir', choices: [{ v: 'one', l: 'Só ' + fmtMonth(t.occ), danger: true }, { v: 'next', l: 'Este e os próximos meses', danger: true }] }); if (!v) return; closeSheet();
    const bt = tpl && clone(tpl); const mats = all('tx').filter(x => x.fromRecur === tplId).map(clone);
    if (tpl) { const nt = clone(tpl); if (v === 'one') nt.skips = Array.from(new Set((nt.skips || []).concat(t.occ))); else nt.recur = Object.assign({}, nt.recur, { until: mkAdd(t.occ, -1) }); if (v === 'next' && mkAdd(t.occ, -1) < monthKey(nt.date)) Store.del('tx', nt.id); else Store.put('tx', nt); }
    for (const m of mats) if (m.occ === t.occ || (v === 'next' && m.occ > t.occ)) Store.del('tx', m.id);
    render(); return toast(v === 'one' ? 'Lançamento do mês excluído' : 'Repetição encerrada', { label: 'Desfazer', fn: () => { if (bt) Store.put('tx', bt); for (const m of mats) Store.put('tx', m); render(); } });
  }
  if (t.inst) {
    const v = await ask('Esta compra é parcelada.', { title: 'Excluir', choices: [{ v: 'one', l: 'Só esta parcela', danger: true }, { v: 'all', l: 'Todas as ' + t.inst.n + ' parcelas', danger: true }] }); if (!v) return; closeSheet();
    if (v === 'all') return removeWithUndo('tx', all('tx').filter(x => x.inst && x.inst.g === t.inst.g).map(x => x.id), 'Compra parcelada excluída');
  } else closeSheet();
  removeWithUndo('tx', [t.id], 'Lançamento excluído');
};

/* ----- formulário de lançamento ----- */
function payOpts(type) {
  const o = [{ v: '', l: 'Sem conta definida' }]; for (const a of accounts()) o.push({ v: 'acc:' + a.id, l: 'Conta · ' + a.name });
  if (type === 'despesa') for (const c of cards()) o.push({ v: 'card:' + c.id, l: 'Cartão de crédito · ' + c.name }); return o;
}
function openTxForm(type, t, o) {
  o = o || {}; const isNew = !t || !!o.draft; t = t ? clone(t) : {}; type = type || t.type || 'despesa'; const mode = o.mode || (isNew ? 'new' : 'one');
  if (mode === 'all' && t.inst) { const g = all('tx').filter(x => x.inst && x.inst.g === t.inst.g).sort((a, b) => a.inst.k - b.inst.k); if (g.length) { t = clone(g[0]); t.amount = t.inst.total || sum(g, x => x.amount); } }
  if (mode === 'next' && (t.virtual || t.fromRecur)) { const tpl = getRec('tx', t.virtual ? t.tplId : t.fromRecur); if (tpl) { const k = Object.assign(clone(tpl), { amount: t.amount, desc: t.desc, category: t.category, cardId: t.cardId, accountId: t.accountId }); k.date = t.date; t = Object.assign(k, { _occ: t.occ, _tpl: tpl.id, _next: true }); } }
  const pay = t.cardId ? 'card:' + t.cardId : t.accountId ? 'acc:' + t.accountId : (o.card ? 'card:' + o.card : (accounts()[0] ? 'acc:' + accounts()[0].id : ''));
  const isCard = pay.startsWith('card:'); const ex = type === 'despesa';
  const goals = all('goal').filter(g => g.unit === 'R$' && g.status !== 'concluida');
  const showRec = mode === 'new' || mode === 'next';
  const st = t.status || (isNew ? (t.date && t.date > todayKey() ? 'pendente' : 'pago') : 'pendente');
  const ttl = isNew ? (ex ? 'Nova despesa' : 'Nova receita') : mode === 'next' ? 'Alterar daqui em diante' : mode === 'all' ? 'Editar compra parcelada' : 'Editar lançamento';
  const html = `<form data-f="tx" data-id="${esc(isNew || t._next ? '' : t.id || '')}" data-mode="${mode}" data-occ="${esc(t._occ || t.occ || '')}" data-tpl="${esc(t._tpl || t.tplId || '')}" data-vid="${esc(t.virtual ? t.id : '')}" data-g="${esc(mode === 'all' && t.inst ? t.inst.g : '')}">
    ${isNew ? fSeg('type', [{ v: 'despesa', l: 'Despesa' }, { v: 'receita', l: 'Receita' }], type, { a: { 'data-c': 'tx-type' } }) : `<input type="hidden" name="type" value="${type}">`}
    ${fMoney('amount', mode === 'all' || (isNew && ex) ? 'Valor (total, se for parcelado)' : 'Valor', t.amount, { a: { required: true, 'data-in': 'tx-amt' } })}
    ${fText('desc', 'Descrição', t.desc || '', { a: { maxlength: 120, placeholder: ex ? 'Ex.: Mercado, aluguel, gasolina' : 'Ex.: Salário, freela', autocomplete: 'off' } })}
    ${row2(fSelect('category', 'Categoria', catList(ex ? 'exp' : 'inc').map(c => ({ v: c.id, l: c.n })), t.category || (ex ? 'alimentacao' : 'salario')), fDate('date', isCard ? 'Data da compra' : ex ? 'Vencimento' : 'Data', t.date || (o.date || todayKey()), { a: { required: true, 'data-c': 'tx-pay' } }))}
    ${fSelect('pay', ex ? 'Forma de pagamento' : 'Recebido na conta', payOpts(type), pay, { a: { 'data-c': 'tx-pay' } })}
    <div data-cardinfo class="hint"${isCard ? '' : ' hidden'}></div>
    <div data-status${isCard || mode === 'next' || mode === 'all' ? ' hidden' : ''}>${fSeg('status', ex ? [{ v: 'pago', l: 'Pago' }, { v: 'pendente', l: 'A pagar' }] : [{ v: 'pago', l: 'Recebido' }, { v: 'pendente', l: 'A receber' }], st)}</div>
    ${ex && (mode === 'new' || mode === 'all') ? `${fCheck('parc', 'Compra parcelada', mode === 'all', { a: { 'data-c': 'tx-parc' } })}<div data-parc${mode === 'all' ? '' : ' hidden'}>${fNum('n', 'Número de parcelas', t.inst ? t.inst.n : 2, { a: { inputmode: 'numeric', 'data-in': 'tx-amt' } })}<p class="hint" data-parcinfo></p></div>` : ''}
    ${showRec ? `${fCheck('rec', 'Repetir todo mês', mode === 'next', { a: { 'data-c': 'tx-rec' } })}<div data-rec${mode === 'next' ? '' : ' hidden'}>${fText('until', 'Até (mês, opcional)', t.recur && t.recur.until ? t.recur.until : '', { type: 'month' })}<p class="hint">Use para salário, aluguel, assinaturas e outras contas fixas. Cada mês aparece como previsto até você marcar como pago.</p></div>` : ''}
    ${ex && !(showRec) ? fCheck('fixed', 'Despesa fixa', !!t.fixed) : (ex && mode === 'new' ? fCheck('fixed', 'Despesa fixa (mesmo sem repetir)', !!t.fixed) : '')}
    ${goals.length ? fSelect('goalId', ex ? 'Contar como aporte para a meta' : 'Resgate de uma meta', [{ v: '', l: 'Nenhuma' }].concat(goals.map(g => ({ v: g.id, l: g.title }))), t.goalId || '') : ''}
    ${fArea('notes', 'Observações', t.notes || '', { rows: 2, a: { maxlength: 2000 } })}
    ${formActions(isNew ? 'Salvar lançamento' : 'Salvar')}</form>`;
  if (o.refill && topSheet()) { topSheet().querySelector('.sheet-body').innerHTML = html; topSheet().querySelector('.sheet-head h2').textContent = ttl; txFormSync(topSheet().querySelector('form')); return; }
  openSheet(ttl, html, { focus: isNew ? 'input[name=amount]' : null, after: w => txFormSync(w.querySelector('form')) });
}
function txFormSync(f) {
  if (!f) return; const pay = f.elements.pay.value; const isCard = pay.startsWith('card:'); const box = f.querySelector('[data-cardinfo]'); const stBox = f.querySelector('[data-status]');
  if (stBox && f.dataset.mode !== 'next' && f.dataset.mode !== 'all') stBox.hidden = isCard;
  if (box) { box.hidden = !isCard; if (isCard) { const c = cardOf(pay.slice(5)); const d = f.elements.date.value; if (c && isKey(d)) { const mk = invoiceMonth(c, d); box.textContent = 'Entra na fatura que vence em ' + fmtDate(invoiceDueDate(c, mk)) + '. O status acompanha o pagamento da fatura.'; } } }
  const lbl = f.elements.date && f.elements.date.closest('.fld'); if (lbl && f.elements.type) { const ex = (f.elements.type.value || 'despesa') === 'despesa'; lbl.querySelector('span').textContent = isCard ? 'Data da compra' : ex ? 'Vencimento' : 'Data'; }
  const pi = f.querySelector('[data-parcinfo]'); if (pi) { const amt = parseMoney(f.elements.amount.value) || 0, n = Math.max(1, Math.round(parseNum(f.elements.n.value) || 1)); const parts = splitInstallments(amt, n); pi.textContent = amt ? n + '× de ' + money(parts[n - 1]) + (parts[0] !== parts[n - 1] ? ' (1ª de ' + money(parts[0]) + ')' : '') + (isCard ? ', uma em cada fatura.' : ', uma por mês a partir do vencimento.') : ''; }
}
CHG['tx-type'] = el => { const f = el.form; const v = formVals(f); openTxForm(el.value, { amount: parseMoney(v.amount), desc: v.desc, date: v.date }, { mode: 'new', refill: true, draft: true }); };
CHG['tx-pay'] = el => txFormSync(el.form);
CHG['tx-parc'] = el => { el.form.querySelector('[data-parc]').hidden = !el.checked; if (el.checked && el.form.elements.rec) { el.form.elements.rec.checked = false; el.form.querySelector('[data-rec]').hidden = true; } txFormSync(el.form); };
CHG['tx-rec'] = el => { el.form.querySelector('[data-rec]').hidden = !el.checked; if (el.checked && el.form.elements.parc) { el.form.elements.parc.checked = false; el.form.querySelector('[data-parc]').hidden = true; } };
INP['tx-amt'] = el => txFormSync(el.form);
FORMS.tx = (v, f) => {
  const amount = parseMoney(v.amount); if (!amount || amount <= 0) return fieldError(f, 'amount', 'Informe um valor maior que zero');
  if (!isKey(v.date)) return fieldError(f, 'date', 'Informe a data');
  const mode = f.dataset.mode, type = v.type || 'despesa', today = todayKey();
  const isCard = (v.pay || '').startsWith('card:');
  const base = { type, desc: (v.desc || '').slice(0, 120), category: v.category, date: v.date, cardId: isCard ? v.pay.slice(5) : '', accountId: (v.pay || '').startsWith('acc:') ? v.pay.slice(4) : '', goalId: v.goalId || '', notes: v.notes, fixed: !!v.fixed };
  const status = isCard ? 'pendente' : (v.status || 'pendente'); const paidDate = status === 'pago' ? (v.date <= today ? v.date : today) : null;
  if (v.parc && type === 'despesa') {
    const n = Math.round(parseNum(v.n) || 1); if (n < 2 || n > 72) return fieldError(f, 'n', 'Parcelas entre 2 e 72');
    let keep = {}; const g = f.dataset.g || uid();
    if (mode === 'all') { for (const x of all('tx').filter(x => x.inst && x.inst.g === g)) { keep[x.inst.k] = { status: x.status, paidDate: x.paidDate }; Store.del('tx', x.id); } }
    const parts = splitInstallments(amount, n);
    for (let k = 1; k <= n; k++) { const r = Object.assign({}, base, { amount: parts[k - 1], date: isCard ? v.date : addMonths(v.date, k - 1), inst: { g, k, n, total: amount }, fixed: true }); const kp = keep[k]; r.status = kp ? kp.status : (k === 1 ? status : 'pendente'); r.paidDate = kp ? kp.paidDate : (k === 1 ? paidDate : null); Store.put('tx', r); }
    closeSheet(); render(); return toast('Compra em ' + n + ' parcelas salva');
  }
  if (v.rec && (mode === 'new' || mode === 'next')) {
    const until = /^\d{4}-\d{2}$/.test(v.until || '') ? v.until : null; if (until && until < monthKey(v.date)) return fieldError(f, 'until', 'O mês final deve ser depois do início');
    const tpl = Object.assign({}, base, { amount, recur: { freq: 'monthly', until }, skips: [], fixed: true });
    if (mode === 'next') {
      const oldId = f.dataset.tpl, occ = f.dataset.occ; const old = clone(getRec('tx', oldId));
      if (old && occ > monthKey(old.date)) { old.recur = Object.assign({}, old.recur, { until: mkAdd(occ, -1) }); Store.put('tx', old); tpl.skips = (old.skips || []).filter(s => s >= occ); tpl.date = dayInMonth(occ, +v.date.slice(8, 10)); const nt = Store.put('tx', tpl); for (const m of all('tx').filter(x => x.fromRecur === oldId && x.occ >= occ)) { const mm = clone(m); mm.fromRecur = nt.id; Store.put('tx', mm); } }
      else if (old) { Object.assign(old, base, { amount, recur: { freq: 'monthly', until } }); Store.put('tx', old); }
      closeSheet(); render(); return toast('Alterado a partir de ' + fmtMonth(occ));
    }
    const saved = Store.put('tx', tpl);
    if (status === 'pago') materialize(virtualOcc(saved, monthKey(v.date)), { status: 'pago', paidDate });
    closeSheet(); render(); return toast('Lançamento fixo criado');
  }
  if (mode === 'next') {
    const old = clone(getRec('tx', f.dataset.tpl)); const occ = f.dataset.occ;
    if (old) { old.recur = Object.assign({}, old.recur, { until: mkAdd(occ, -1) }); if (old.recur.until < monthKey(old.date)) Store.del('tx', old.id); else Store.put('tx', old); }
    for (const m of all('tx').filter(x => x.fromRecur === f.dataset.tpl && x.occ >= occ)) Store.del('tx', m.id);
    Store.put('tx', Object.assign({}, base, { amount, status, paidDate })); closeSheet(); render(); return toast('Repetição encerrada; lançamento único salvo');
  }
  if (mode === 'all' && f.dataset.g) {
    for (const x of all('tx').filter(x => x.inst && x.inst.g === f.dataset.g)) Store.del('tx', x.id);
    Store.put('tx', Object.assign({}, base, { amount, status, paidDate })); closeSheet(); render(); return toast('Compra salva sem parcelamento');
  }
  const vid = f.dataset.vid;
  if (vid) { const vt = findTx(vid); if (vt && vt.virtual) { materialize(vt, Object.assign({}, base, { amount, status, paidDate })); closeSheet(); render(); return toast('Alterado só em ' + fmtMonth(vt.occ)); } }
  const id = f.dataset.id && !vid ? f.dataset.id : '';
  const r = id ? clone(getRec('tx', id)) || {} : {};
  Object.assign(r, base, { amount, status, paidDate: status === 'pago' ? (r.paidDate || paidDate) : null });
  if (mode === 'next') { delete r.fromRecur; delete r.occ; }
  Store.put('tx', r); closeSheet(); render(); toast(id ? 'Lançamento salvo' : (type === 'receita' ? 'Receita lançada' : 'Despesa lançada'));
};

/* ----- cartões e contas ----- */
function finCards() {
  const today = todayKey(); let h = '';
  const cs = cards(); const as = accounts();
  h += sec('Cartões de crédito', '<button type="button" class="link" data-a="card-new">+ Cartão</button>', cs.length ? '<div class="stack">' + cs.map(c => {
    const mk = invoiceMonth(c, today); const inv = cardInvoice(c, mk); const used = cardUsed(c); const lim = c.limit || 0; const p = lim ? used / lim : 0;
    const prevMk = mkAdd(mk, -1); const prev = cardInvoice(c, prevMk);
    return `<button type="button" class="card pad" style="text-align:left;cursor:pointer;width:100%;color:inherit" data-a="card-open" data-id="${esc(c.id)}" data-mk="${mk}"><div style="display:flex;justify-content:space-between;gap:12px;align-items:baseline"><b style="font:700 17px var(--d)">${esc(c.name)}</b><span class="muted small">fecha dia ${c.closingDay} · vence dia ${c.dueDay}</span></div>
      <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:12px;margin:10px 0"><div><small class="muted" style="font-weight:600">Fatura atual (${esc(fmtMonthShort(mk))})</small><div class="num" style="font-size:26px;font-weight:700">${esc(money(inv.total))}</div></div>${tag(cap(inv.status), inv.status === 'paga' ? 'grow' : inv.status === 'vencida' ? 'red' : '')}</div>
      ${lim ? bar(p, p >= 0.9 ? 'bad' : p >= 0.7 ? 'warn' : '') + `<small class="muted" style="display:flex;justify-content:space-between;margin-top:6px"><span>Usado ${esc(money(used))}</span><span>Disponível ${esc(money(lim - used))}</span></small>` : ''}
      ${prev.total && !prev.paid ? `<p class="small ${prev.status === 'vencida' ? 'red' : 'amber'}" style="margin:8px 0 0">Fatura de ${esc(fmtMonthShort(prevMk))} em aberto: ${esc(money(prev.total))}, vence ${esc(fmtDate(prev.due))}</p>` : ''}</button>`;
  }).join('') + '</div>' : empty('card', 'Nenhum cartão', 'Cadastre seus cartões para acompanhar faturas, limite e parcelas.', '<button type="button" class="btn sm" data-a="card-new">Adicionar cartão</button>'));
  h += sec('Contas', '<button type="button" class="link" data-a="acc-new">+ Conta</button>', as.length ? '<div class="card list">' + as.map(a => { const b = accountBalance(a); return `<button type="button" class="item" data-a="acc-edit" data-id="${esc(a.id)}"><span class="ib">${ico('wallet')}</span><span class="t"><b>${esc(a.name)}</b><small>${esc(a.sub || 'Conta')}</small></span><span class="v${b < 0 ? ' red' : ''}">${esc(money(b))}</span></button>`; }).join('') + '</div><p class="hint" style="margin-top:8px">Saldo = saldo inicial + receitas recebidas − despesas pagas − faturas pagas com a conta.</p>' : empty('wallet', 'Nenhuma conta', 'Cadastre conta corrente, poupança ou carteira para ver o saldo.', '<button type="button" class="btn sm" data-a="acc-new">Adicionar conta</button>'));
  return h;
}
function openCardDetail(id, mk) {
  const c = getRec('account', id); if (!c) return; mk = mk || invoiceMonth(c, todayKey()); const inv = cardInvoice(c, mk); const today = todayKey();
  const html = `<div class="mnav"><button type="button" class="icon-btn" data-a="card-nav" data-id="${esc(id)}" data-mk="${mkAdd(mk, -1)}" aria-label="Fatura anterior">${ico('chevL')}</button><b>Fatura de ${esc(fmtMonth(mk))}</b><button type="button" class="icon-btn" data-a="card-nav" data-id="${esc(id)}" data-mk="${mkAdd(mk, 1)}" aria-label="Próxima fatura">${ico('chevR')}</button></div>
    <div class="kpis" style="margin-bottom:12px"><div class="kpi"><small>Total</small><b>${esc(money(inv.total))}</b></div><div class="kpi"><small>Situação</small><b>${esc(cap(inv.status))}</b></div><div class="kpi"><small>Fecha em</small><b>${esc(fmtDM(inv.close))}</b></div><div class="kpi"><small>Vence em</small><b>${esc(fmtDM(inv.due))}</b></div></div>
    ${inv.paid ? `<div class="note">Paga em ${esc(fmtDate(inv.paid.date))}${inv.paid.accountId && getRec('account', inv.paid.accountId) ? ' com ' + esc(getRec('account', inv.paid.accountId).name) : ''} · ${esc(money(inv.paid.amount))}. <button type="button" class="link" data-a="card-unpay" data-id="${esc(id)}" data-mk="${mk}">Desfazer pagamento</button></div>` : (inv.total ? `<button type="button" class="btn primary full" style="margin-bottom:12px" data-a="card-pay" data-id="${esc(id)}" data-mk="${mk}">${ico('check')} Registrar pagamento da fatura</button>` : '')}
    ${inv.items.length ? '<div class="list">' + inv.items.sort((a, b) => a.date < b.date ? -1 : 1).map(t => `<button type="button" class="item" data-a="tx-open" data-id="${esc(t.id)}"><span class="t"><b>${esc(t.desc || catName('exp', t.category))}</b><small><span>${esc(fmtDate(t.date))}</span><span>${esc(catName('exp', t.category))}</span>${t.inst ? '<span>' + t.inst.k + '/' + t.inst.n + '</span>' : ''}${t.virtual || t.fromRecur ? '<span>fixa</span>' : ''}</small></span><span class="v">${esc(money(t.amount))}</span></button>`).join('') + '</div>' : '<p class="muted small">Nenhuma compra nesta fatura.</p>'}
    <div class="stack" style="margin-top:14px"><button type="button" class="btn" data-a="new-expense" data-card="${esc(id)}">${ico('plus')} Compra neste cartão</button><div class="row2"><button type="button" class="btn soft" data-a="card-edit" data-id="${esc(id)}">${ico('edit')} Editar cartão</button><button type="button" class="btn soft" data-a="card-del" data-id="${esc(id)}">${ico('trash')} Excluir</button></div></div>`;
  if (topSheet() && topSheet().dataset.card === id) { topSheet().querySelector('.sheet-body').innerHTML = html; return; }
  const w = openSheet(c.name, html); w.dataset.card = id;
}
ACT['card-open'] = el => openCardDetail(el.dataset.id, el.dataset.mk);
ACT['card-nav'] = el => openCardDetail(el.dataset.id, el.dataset.mk);
ACT['card-pay'] = el => {
  const c = getRec('account', el.dataset.id); const mk = el.dataset.mk; const inv = cardInvoice(c, mk);
  openSheet('Pagar fatura', `<form data-f="card-pay" data-id="${esc(c.id)}" data-mk="${mk}"><p style="margin-top:0">${esc(c.name)} · fatura de ${esc(fmtMonth(mk))}</p>${fMoney('amount', 'Valor pago', inv.total)}${fDate('date', 'Data do pagamento', todayKey() < inv.due ? todayKey() : inv.due)}${fSelect('accountId', 'Pago com a conta', [{ v: '', l: 'Não informar' }].concat(accounts().map(a => ({ v: a.id, l: a.name }))), accounts()[0] ? accounts()[0].id : '')}<p class="hint">O pagamento marca as compras da fatura como pagas e desconta da conta, sem lançar uma nova despesa.</p>${formActions('Confirmar pagamento')}</form>`);
};
FORMS['card-pay'] = (v, f) => {
  const c = clone(getRec('account', f.dataset.id)); const mk = f.dataset.mk; const amount = parseMoney(v.amount); if (!amount) return fieldError(f, 'amount', 'Informe o valor pago');
  c.paid = Object.assign({}, c.paid || {}); c.paid[mk] = { date: isKey(v.date) ? v.date : todayKey(), accountId: v.accountId || '', amount }; Store.put('account', c); closeSheet(); openCardDetail(c.id, mk); render(); toast('Fatura paga');
};
ACT['card-unpay'] = el => { const c = clone(getRec('account', el.dataset.id)); const mk = el.dataset.mk; const before = clone(c); if (c.paid) delete c.paid[mk]; Store.put('account', c); openCardDetail(c.id, mk); render(); toast('Pagamento desfeito', { label: 'Refazer', fn: () => { Store.put('account', before); render(); } }); };
ACT['card-new'] = () => openCardForm();
ACT['card-edit'] = el => { const c = getRec('account', el.dataset.id); closeSheet(); openCardForm(c); };
ACT['card-del'] = async el => {
  const id = el.dataset.id; const n = all('tx').filter(t => t.cardId === id).length;
  const ok = await ask(n ? 'Há ' + plural(n, 'lançamento') + ' neste cartão. O cartão será arquivado e os lançamentos continuam no histórico.' : 'Excluir este cartão?', { title: 'Excluir cartão', ok: n ? 'Arquivar' : 'Excluir', danger: true }); if (!ok) return; closeSheet();
  if (n) { const c = clone(getRec('account', id)); c.archived = true; Store.put('account', c); render(); toast('Cartão arquivado'); } else removeWithUndo('account', [id], 'Cartão excluído');
};
function openCardForm(c) {
  const isNew = !c; c = c ? clone(c) : { closingDay: 1, dueDay: 10 };
  openSheet(isNew ? 'Novo cartão' : 'Editar cartão', `<form data-f="card" data-id="${esc(isNew ? '' : c.id)}">${fText('name', 'Nome do cartão', c.name || '', { a: { required: true, maxlength: 40, placeholder: 'Ex.: Nubank, Itaú' } })}${fMoney('limit', 'Limite', c.limit)}${row2(fNum('closingDay', 'Dia de fechamento', c.closingDay, { a: { inputmode: 'numeric' } }), fNum('dueDay', 'Dia de vencimento', c.dueDay, { a: { inputmode: 'numeric' } }))}<p class="hint">Compras feitas no dia do fechamento ou depois entram na fatura seguinte.</p>${formActions(isNew ? 'Adicionar cartão' : 'Salvar')}</form>`, { focus: isNew ? 'input[name=name]' : null });
}
FORMS.card = (v, f) => {
  if (!v.name) return fieldError(f, 'name', 'Dê um nome ao cartão'); const cd = Math.round(parseNum(v.closingDay)), dd = Math.round(parseNum(v.dueDay));
  if (!(cd >= 1 && cd <= 31)) return fieldError(f, 'closingDay', 'Dia de fechamento entre 1 e 31'); if (!(dd >= 1 && dd <= 31)) return fieldError(f, 'dueDay', 'Dia de vencimento entre 1 e 31');
  const id = f.dataset.id; const c = id ? clone(getRec('account', id)) : { kind: 'cartao', paid: {} }; Object.assign(c, { name: v.name, limit: parseMoney(v.limit) || 0, closingDay: cd, dueDay: dd, kind: 'cartao' }); Store.put('account', c); closeSheet(); render(); toast('Cartão salvo');
};
ACT['acc-new'] = () => openAccForm();
ACT['acc-edit'] = el => openAccForm(getRec('account', el.dataset.id));
function openAccForm(a) {
  const isNew = !a; a = a ? clone(a) : { kind: 'conta' };
  openSheet(isNew ? 'Nova conta' : a.name, `<form data-f="acc" data-id="${esc(isNew ? '' : a.id)}">${fText('name', 'Nome', a.name || '', { a: { required: true, maxlength: 40, placeholder: 'Ex.: Conta corrente, Poupança, Carteira' } })}${fSelect('sub', 'Tipo', ['Conta corrente', 'Poupança', 'Carteira', 'Investimentos', 'Outra'].map(x => ({ v: x, l: x })), a.sub || 'Conta corrente')}${fMoney('initial', 'Saldo inicial (no dia em que começou a usar o app)', a.initial || 0)}${isNew ? '' : `<p class="hint">Saldo atual calculado: <b>${esc(money(accountBalance(a)))}</b></p>`}${formActions(isNew ? 'Adicionar conta' : 'Salvar', isNew ? '' : `<button type="button" class="btn" data-a="acc-del" data-id="${esc(a.id)}" aria-label="Excluir conta">${ico('trash')}</button>`)}</form>`, { focus: isNew ? 'input[name=name]' : null });
}
FORMS.acc = (v, f) => { if (!v.name) return fieldError(f, 'name', 'Dê um nome à conta'); const id = f.dataset.id; const a = id ? clone(getRec('account', id)) : { kind: 'conta' }; Object.assign(a, { name: v.name, sub: v.sub, initial: parseMoney(v.initial) || 0 }); Store.put('account', a); closeSheet(); render(); toast('Conta salva'); };
ACT['acc-del'] = async el => { const id = el.dataset.id; const n = all('tx').filter(t => t.accountId === id).length; const ok = await ask(n ? 'Os ' + plural(n, 'lançamento') + ' desta conta continuam, mas ficam sem conta.' : 'Excluir esta conta?', { title: 'Excluir conta', ok: 'Excluir', danger: true }); if (!ok) return; closeSheet(); const a = clone(getRec('account', id)); a.archived = true; Store.put('account', a); render(); toast('Conta removida', { label: 'Desfazer', fn: () => { a.archived = false; Store.put('account', a); render(); } }); };

/* ----- orçamento ----- */
function finBudget() {
  const F = UI.fin, s = monthSummary(F.mk), prev = monthSummary(mkAdd(F.mk, -1)), bs = budgetStatus(F.mk), sc = savingsCapacity(F.mk);
  let h = monthNav(F.mk, 'fin-month');
  const tl = sum(bs, b => b.limit), ts = sum(bs, b => b.spent);
  h += `<div class="kpis"><div class="kpi"><small>Limites somados</small><b>${esc(money(tl))}</b></div><div class="kpi"><small>Gasto nessas categorias</small><b>${esc(money(ts))}</b></div><div class="kpi"><small>Comprometido</small><b class="${tl && ts / tl >= 1 ? 'red' : ''}">${tl ? fmtPct(ts / tl * 100) : '—'}</b></div><div class="kpi"><small>Pode guardar</small><b class="${sc.free < 0 ? 'red' : 'grow'}">${esc(money(sc.free))}</b></div></div>`;
  h += `<div class="toolbar" style="margin-top:14px"><span class="fill muted small">Limite mensal por categoria, válido todos os meses.</span><button type="button" class="btn sm primary" data-a="bud-new">${ico('plus')} Limite</button></div>`;
  if (bs.length) h += '<div class="card pad">' + bs.map(b => { const pv = prev.byCat[b.cat] || 0; return `<button type="button" class="catrow rowbtn" style="padding:10px 0;border-bottom:1px solid var(--line)" data-a="bud-edit" data-id="${esc(b.id)}"><div class="l"><b>${esc(catName('exp', b.cat))}</b><span>${esc(money(b.spent))} <em>de ${esc(money(b.limit))}</em></span></div>${bar(b.pct, b.pct >= 1 ? 'bad' : b.pct >= 0.8 ? 'warn' : 'g')}<small class="muted" style="display:flex;justify-content:space-between;margin-top:6px;font-size:13px"><span class="${b.remaining < 0 ? 'red' : ''}">${b.remaining >= 0 ? 'Restam ' + esc(money(b.remaining)) : 'Passou ' + esc(money(-b.remaining))}</span><span>mês anterior: ${esc(money(pv))}</span></small></button>`; }).join('') + '</div>';
  else h += empty('target', 'Nenhum limite definido', 'Defina quanto quer gastar por categoria e acompanhe o percentual comprometido.');
  const without = Object.keys(s.byCat).filter(k => !all('budget').some(b => b.category === k));
  if (without.length) h += sec('Gastos sem limite', '', '<div class="card list">' + without.map(k => `<div class="item"><span class="t"><b>${esc(catName('exp', k))}</b><small>${esc(money(s.byCat[k]))} neste mês</small></span><button type="button" class="btn sm soft" data-a="bud-new" data-cat="${esc(k)}" data-amt="${s.byCat[k]}">Definir limite</button></div>`).join('') + '</div>');
  return h;
}
function openBudgetForm(b, d) {
  d = d || {}; const isNew = !b; b = b ? clone(b) : { category: d.cat || 'alimentacao', limit: d.amt ? Math.ceil(d.amt / 10000) * 10000 : null };
  openSheet(isNew ? 'Novo limite' : 'Editar limite', `<form data-f="budget" data-id="${esc(isNew ? '' : b.id)}">${fSelect('category', 'Categoria', catList('exp').map(c => ({ v: c.id, l: c.n })), b.category)}${fMoney('limit', 'Limite por mês', b.limit, { a: { required: true } })}${formActions(isNew ? 'Criar limite' : 'Salvar', isNew ? '' : `<button type="button" class="btn" data-a="bud-del" data-id="${esc(b.id)}" aria-label="Excluir limite">${ico('trash')}</button>`)}</form>`);
}
ACT['bud-new'] = el => openBudgetForm(null, { cat: el.dataset.cat, amt: +el.dataset.amt || 0 });
ACT['bud-edit'] = el => openBudgetForm(getRec('budget', el.dataset.id));
ACT['bud-del'] = el => { closeSheet(); removeWithUndo('budget', [el.dataset.id], 'Limite excluído'); };
FORMS.budget = (v, f) => {
  const lim = parseMoney(v.limit); if (!lim || lim <= 0) return fieldError(f, 'limit', 'Informe o limite'); const id = f.dataset.id;
  const dup = all('budget').find(b => b.category === v.category && b.id !== id); const b = id ? clone(getRec('budget', id)) : (dup ? clone(dup) : {});
  Object.assign(b, { category: v.category, limit: lim }); Store.put('budget', b); closeSheet(); render(); toast('Limite salvo');
};

/* ----- calculadoras ----- */
function calcCard(id, title, icon, fields, how) { return `<form class="card pad" data-in="calc" data-c="calc" data-calc="${id}"><h3>${ico(icon)} ${esc(title)}</h3>${fields}<div class="res" data-res></div><details class="how"><summary>Como calculamos</summary>${how}</details></form>`; }
function finCalc() {
  const today = todayKey(), mk = monthKey(today), s = monthSummary(mk), avg = avgFree(3, today);
  const avgExp = (() => { const v = []; for (let i = 1; i <= 3; i++) { const x = monthSummary(mkAdd(mk, -i)); if (x.list.length) v.push(x.exp); } return v.length ? sum(v) / v.length : s.exp; })();
  const T = settings().tax;
  return `<p class="hint" style="margin:0 0 12px">Os resultados são cálculos do sistema com fórmulas fixas, não estimativas da IA. ${avg != null ? 'Sua média de sobra nos últimos meses: ' + esc(reais(avg)) + '.' : ''}</p><div class="calcs">
  ${calcCard('orc', 'Orçamento e saldo livre', 'wallet', fMoney('renda', 'Renda do mês', s.inc) + row2(fMoney('fixas', 'Despesas fixas', s.fixed), fMoney('var', 'Despesas variáveis', s.variable)) + `<button type="button" class="btn sm soft" data-a="calc-fill" style="margin:-4px 0 12px">Usar meus números de ${esc(MESES[+mk.slice(5) - 1])}</button>`, '<p>Saldo livre = renda − despesas fixas − despesas variáveis. Comprometido = despesas ÷ renda.</p>')}
  ${calcCard('meta', 'Meta de economia', 'target', row2(fMoney('alvo', 'Quanto quer juntar', 1000000), fMoney('tenho', 'Quanto já tem', 0)) + row2(fMoney('aporte', 'Aporte por mês', 50000), fNum('taxa', 'Rendimento ao mês', 0.8, { suf: '%' })) + fNum('prazo', 'Prazo desejado (meses, opcional)', 12), '<p>Meses: o menor n em que P·(1+i)ⁿ + A·((1+i)ⁿ − 1)/i ≥ alvo. Aporte para o prazo: A = (alvo − P·(1+i)ⁿ)·i ÷ ((1+i)ⁿ − 1). Sem rendimento, divisão simples.</p>')}
  ${calcCard('juros', 'Juros simples e compostos', 'up', fSeg('reg', [{ v: 'c', l: 'Compostos' }, { v: 's', l: 'Simples' }], 'c') + row2(fMoney('cap', 'Valor inicial', 100000), fMoney('ap', 'Aporte mensal (compostos)', 0)) + row2(fNum('taxa', 'Taxa', 1, { suf: '%' }), fSelect('tper', 'Taxa por', [{ v: 'm', l: 'Mês' }, { v: 'a', l: 'Ano' }], 'm')) + row2(fNum('n', 'Período', 12), fSelect('nper', 'Em', [{ v: 'm', l: 'Meses' }, { v: 'a', l: 'Anos' }], 'm')), '<p>Simples: M = C·(1 + i·n), com taxa anual ÷ 12 ao mês. Compostos: M = C·(1+i)ⁿ + A·((1+i)ⁿ − 1)/i, com taxa anual convertida em mensal equivalente: (1 + i_ano)^(1/12) − 1.</p>')}
  ${calcCard('reserva', 'Reserva de emergência', 'warn', fMoney('gasto', 'Despesa mensal média', Math.round(avgExp)) + fSeg('meses', [{ v: '3', l: '3 meses' }, { v: '6', l: '6 meses' }, { v: '12', l: '12 meses' }], '6') + row2(fMoney('tenho', 'Quanto já tem', 0), fMoney('aporte', 'Aporte por mês', 30000)), '<p>Reserva = despesa mensal × meses escolhidos. Falta = reserva − o que já tem. Meses para completar = falta ÷ aporte (arredondado para cima). A despesa média vem dos seus últimos 3 meses com lançamentos.</p>')}
  ${calcCard('parc', 'Parcelamento', 'card', row2(fMoney('vista', 'Preço à vista', 300000), fNum('n', 'Parcelas', 10)) + fSeg('modo', [{ v: 'p', l: 'Sei o valor da parcela' }, { v: 't', l: 'Sei a taxa (CET)' }], 'p') + row2(fMoney('parc', 'Valor da parcela', 32000), fNum('taxa', 'Taxa ao mês', 1.99, { suf: '%' })) + fCheck('ato', 'Primeira parcela no ato da compra', false) + fNum('inv', 'Quanto seu dinheiro rende ao mês', 0.8, { suf: '%' }), '<p>Tabela Price: parcela = V·i ÷ (1 − (1+i)^−n) (com a 1ª no ato, divide também por (1+i)). Com a parcela conhecida, a taxa efetiva é achada por aproximação numérica. "Valor presente" traz as parcelas para hoje usando o rendimento informado: se for menor que o preço à vista, parcelar compensa.</p>')}
  ${calcCard('desl', 'Custo de deslocamento', 'pin', row2(fNum('km', 'Km por dia (ida e volta)', 30), fNum('cons', 'Consumo (km por litro)', 11)) + row2(fMoney('preco', 'Preço do litro', 629), fNum('dias', 'Dias por mês', 22)) + fMoney('extra', 'Pedágio e estacionamento por dia', 0), '<p>Litros por dia = km ÷ consumo. Custo diário = litros × preço + extras. Custo mensal = custo diário × dias.</p>')}
  ${calcCard('sal', 'Salário líquido (simulação)', 'calc', fMoney('bruto', 'Salário bruto', 500000) + row2(fNum('dep', 'Dependentes', 0), fMoney('pensao', 'Pensão alimentícia', 0)) + fMoney('outros', 'Outros descontos (plano, VT…)', 0), `<p>INSS progressivo pelas faixas de ${T.ano || 2026} (teto ${esc(reais(T.inss[T.inss.length - 1].ate))}). IRRF: base = bruto − maior valor entre (INSS + ${esc(reais(T.dep))} por dependente + pensão) e o desconto simplificado de ${esc(reais(T.simplificado))}; aplica a tabela progressiva e depois a redução da Lei 15.270/2025 (zera até ${esc(reais(T.red.lim1))} e diminui até ${esc(reais(T.red.lim2))}). Simulação: confira o holerite. As tabelas podem ser editadas em Ajustes.</p>`)}
  </div>`;
}
VIEWS.financas.after = () => { if (UI.fin.tab === 'calc') for (const f of $$('form[data-calc]')) runCalc(f); };
INP.calc = el => runCalc(el.closest ? el.closest('form[data-calc]') || el : el);
CHG.calc = INP.calc;
ACT['calc-fill'] = el => { const f = el.closest('form'); const s = monthSummary(monthKey(todayKey())); f.elements.renda.value = centsToInput(s.inc); f.elements.fixas.value = centsToInput(s.fixed); f.elements.var.value = centsToInput(s.variable); runCalc(f); };
function runCalc(f) {
  if (!f || !f.dataset) return; const v = formVals(f); const box = f.querySelector('[data-res]'); if (!box) return;
  const M = k => (parseMoney(v[k]) || 0) / 100, N = k => parseNum(v[k]) || 0;
  const cell = (l, val, main) => `<div${main ? ' class="main"' : ''}><small>${esc(l)}</small><b>${esc(val)}</b></div>`; let r = '';
  try {
    switch (f.dataset.calc) {
      case 'orc': { const renda = M('renda'), d = M('fixas') + M('var'), free = renda - d; r = cell('Saldo livre', reais(free), 1) + cell('Comprometido', renda ? fmtPct(d / renda * 100, 1) : '—') + cell('Despesas', reais(d)); break; }
      case 'meta': { const x = calcSavings(M('alvo'), M('tenho'), M('aporte'), N('taxa'), Math.round(N('prazo'))); const when = x.months != null ? (x.months === 0 ? 'Já alcançou' : plural(x.months, 'mês', 'meses') + ' · ' + fmtMonthShort(mkAdd(monthKey(todayKey()), x.months))) : 'Aumente o aporte'; r = cell('Tempo até a meta', when, 1) + (x.need != null ? cell('Aporte para o prazo', reais(x.need) + '/mês') : ''); break; }
      case 'juros': { const C = M('cap'), n = N('n'); if (v.reg === 's') { const x = calcSimple(C, N('taxa'), v.tper, n, v.nper); r = cell('Montante', reais(x.M), 1) + cell('Juros', reais(x.J)) + cell('Taxa mensal', fmtPct(x.im * 100, 3)); } else { const x = calcCompound(C, N('taxa'), v.tper, n, v.nper, M('ap')); r = cell('Montante', reais(x.M), 1) + cell('Juros ganhos', reais(x.J)) + cell('Total investido', reais(x.invested)) + cell('Taxa mensal equivalente', fmtPct(x.im * 100, 3)); } break; }
      case 'reserva': { const x = calcEmergency(M('gasto'), +v.meses || 6, M('tenho'), M('aporte')); r = cell('Reserva ideal', reais(x.target), 1) + cell('Falta juntar', reais(x.missing)) + cell('Para completar', x.missing <= 0 ? 'Completa' : x.months != null ? plural(x.months, 'mês', 'meses') : 'Defina um aporte'); break; }
      case 'parc': { const x = calcInstallment({ V: M('vista'), n: Math.round(N('n')), mode: v.modo === 't' ? 'taxa' : 'parcela', P: M('parc'), pct: N('taxa'), firstNow: !!v.ato, invest: N('inv') }); const worth = x.pvAtInvest < M('vista'); r = cell(v.modo === 't' ? 'Parcela' : 'Taxa efetiva', v.modo === 't' ? reais(x.P) : fmtPct(x.i * 100, 2) + ' a.m.', 1) + cell('Total pago', reais(x.total)) + cell('Juros embutidos', reais(Math.max(0, x.interest))) + cell('Taxa ao ano', fmtPct(x.iYear * 100, 1)) + cell('Valor presente das parcelas', reais(x.pvAtInvest)) + cell('Conclusão', worth ? 'Parcelar compensa' : 'À vista compensa'); break; }
      case 'desl': { const x = calcCommute(N('km'), N('cons'), M('preco'), N('dias'), M('extra')); r = cell('Por mês', reais(x.costMonth), 1) + cell('Por dia', reais(x.costDay)) + cell('Litros por mês', fmtNum(x.litersMonth, 1) + ' L'); break; }
      case 'sal': { const x = calcNetSalary(M('bruto'), Math.round(N('dep')), M('outros'), M('pensao'), settings().tax); r = cell('Líquido estimado', reais(x.net), 1) + cell('INSS', reais(x.inss)) + cell('IRRF', reais(x.ir.ir)) + cell('Base do IR', reais(x.ir.base) + (x.ir.usedSimpl ? ' (simplificado)' : '')) + (x.ir.red > 0 ? cell('Redução 2026 aplicada', reais(x.ir.red)) : ''); break; }
    }
  } catch (e) { r = '<div><small>Confira os valores</small><b>—</b></div>'; }
  box.innerHTML = r;
}

/* --- v_life.js --- */
/* ===== LIFE OS · Metas, hábitos, estudos e carreira ===== */
const GOAL_CATS = { pessoal: 'Pessoal', financeira: 'Financeira', academica: 'Acadêmica', profissional: 'Profissional' };
const UNITS = ['R$', '%', 'unidades', 'horas', 'livros', 'kg', 'km', 'aulas'];

/* ----- metas ----- */
VIEWS.metas = {
  title: () => 'Metas',
  render() {
    const G = UI.goals, today = todayKey(); let gs = all('goal').slice();
    if (G.filter === 'ativas') gs = gs.filter(g => g.status !== 'concluida' && goalPct(g) < 1); else if (G.filter === 'concluidas') gs = gs.filter(g => g.status === 'concluida' || goalPct(g) >= 1);
    if (G.cat) gs = gs.filter(g => g.category === G.cat);
    gs.sort((a, b) => (a.status === 'pausada') - (b.status === 'pausada') || ((a.deadline || '9') < (b.deadline || '9') ? -1 : 1));
    let h = `<div class="chips">${[['ativas', 'Ativas'], ['concluidas', 'Concluídas'], ['todas', 'Todas']].map(x => `<button type="button" class="chip${G.filter === x[0] ? ' on' : ''}" data-a="goal-filter" data-v="${x[0]}">${x[1]}</button>`).join('')}<span style="width:8px;flex:none"></span>${Object.keys(GOAL_CATS).map(k => `<button type="button" class="chip${G.cat === k ? ' on' : ''}" data-a="goal-cat" data-v="${k}">${GOAL_CATS[k]}</button>`).join('')}</div>`;
    h += `<div class="toolbar"><span class="fill muted small">${plural(gs.length, 'meta')}</span><button type="button" class="btn sm primary" data-a="new-goal">${ico('plus')} Meta</button></div>`;
    if (!gs.length) return h + empty('target', 'Nenhuma meta aqui', 'Metas podem ser financeiras (juntar dinheiro), acadêmicas, profissionais ou pessoais. Defina um alvo mensurável e um prazo.', '<button type="button" class="btn sm" data-a="new-goal">Criar meta</button>');
    return h + '<div class="card">' + gs.map(g => goalRow(g, today)).join('') + '</div>';
  }
};
ACT['goal-filter'] = el => { UI.goals.filter = el.dataset.v; render(); };
ACT['goal-cat'] = el => { UI.goals.cat = UI.goals.cat === el.dataset.v ? '' : el.dataset.v; render(); };
ACT['new-goal'] = () => openGoalForm();
ACT['goal-open'] = el => openGoalDetail(el.dataset.id);
function openGoalForm(g) {
  const isNew = !g; g = g ? clone(g) : { category: 'financeira', unit: 'R$', start: 0, priority: 'media', status: 'ativa', startDate: todayKey(), auto: true };
  const unitSel = UNITS.includes(g.unit) ? g.unit : (g.unit ? '_' : 'R$');
  const html = `<form data-f="goal" data-id="${esc(isNew ? '' : g.id)}">${fText('title', 'Meta', g.title || '', { a: { required: true, maxlength: 120, placeholder: 'Ex.: Reserva de emergência, ler 12 livros' } })}
    <div class="lbl2">Tipo</div>${fSeg('category', Object.keys(GOAL_CATS).map(k => ({ v: k, l: GOAL_CATS[k] })), g.category)}
    ${row2(fSelect('unit', 'Unidade de medida', UNITS.map(u => ({ v: u, l: u === 'R$' ? 'Reais (R$)' : cap(u) })).concat([{ v: '_', l: 'Outra…' }]), unitSel, { a: { 'data-c': 'goal-unit' } }), `<div data-custom${unitSel === '_' ? '' : ' hidden'}>${fText('unitCustom', 'Qual unidade?', unitSel === '_' ? g.unit : '', { a: { maxlength: 16 } })}</div>`)}
    ${row2(fNum('start', 'Valor inicial', g.start || 0), fNum('target', 'Alvo', g.target, { a: { required: true } }))}
    ${row2(fDate('startDate', 'Começa em', g.startDate || todayKey()), fDate('deadline', 'Prazo', g.deadline || ''))}
    <div data-auto${g.unit === 'R$' ? '' : ' hidden'}>${fCheck('auto', 'Somar automaticamente os aportes lançados em Finanças', !!g.auto)}<p class="hint">Ao lançar uma despesa (ex.: investimento) e escolher esta meta, o valor entra no progresso.</p></div>
    ${row2(fSelect('priority', 'Prioridade', [{ v: 'baixa', l: 'Baixa' }, { v: 'media', l: 'Média' }, { v: 'alta', l: 'Alta' }], g.priority), fSelect('status', 'Situação', [{ v: 'ativa', l: 'Ativa' }, { v: 'pausada', l: 'Pausada' }, { v: 'concluida', l: 'Concluída' }], g.status))}
    ${fArea('description', 'Por que essa meta importa? (opcional)', g.description || '', { rows: 2 })}
    ${formActions(isNew ? 'Criar meta' : 'Salvar')}</form>`;
  openSheet(isNew ? 'Nova meta' : 'Editar meta', html, { focus: isNew ? 'input[name=title]' : null });
}
CHG['goal-unit'] = el => { const f = el.form; f.querySelector('[data-custom]').hidden = el.value !== '_'; f.querySelector('[data-auto]').hidden = el.value !== 'R$'; };
FORMS.goal = (v, f) => {
  if (!v.title) return fieldError(f, 'title', 'Dê um nome à meta'); const target = parseNum(v.target); if (target == null) return fieldError(f, 'target', 'Informe o alvo');
  const start = parseNum(v.start) || 0; if (target === start) return fieldError(f, 'target', 'O alvo precisa ser diferente do valor inicial');
  if (isKey(v.deadline) && isKey(v.startDate) && v.deadline < v.startDate) return fieldError(f, 'deadline', 'O prazo deve ser depois do início');
  const id = f.dataset.id; const g = id ? clone(getRec('goal', id)) : { entries: [], milestones: [] };
  Object.assign(g, { title: v.title, category: v.category, unit: v.unit === '_' ? (v.unitCustom || 'unidades') : v.unit, start, target, startDate: v.startDate, deadline: isKey(v.deadline) ? v.deadline : '', auto: v.unit === 'R$' && !!v.auto, priority: v.priority, status: v.status, description: v.description });
  Store.put('goal', g); closeSheet(); render(); if (!id) openGoalDetail(g.id); toast(id ? 'Meta salva' : 'Meta criada');
};
function openGoalDetail(id) {
  const g = getRec('goal', id); if (!g) return; const today = todayKey(); const p = goalPace(g, today); const cur = goalCurrent(g); const vi = goalViability(g, today);
  const tasks = all('task').filter(t => t.goalId === id).sort(taskSort); const ms = g.milestones || []; const ents = goalEntries(g).reverse();
  const auto = g.auto ? regTx().filter(t => t.goalId === id && txPaid(t)).sort((a, b) => a.date < b.date ? 1 : -1) : [];
  let h = `<div style="display:flex;align-items:flex-end;justify-content:space-between;gap:12px"><div class="bigpct">${fmtPct(p.pct * 100)}</div><div style="text-align:right">${tag(GOAL_STATE[p.state], p.state === 'concluida' || p.state === 'no_ritmo' ? 'grow' : p.state === 'sem_prazo' ? '' : 'amber')}<div class="muted small" style="margin-top:6px">${g.deadline ? (p.daysLeft >= 0 ? 'Prazo ' + esc(fmtDate(g.deadline)) + ' · ' + esc(inDays(g.deadline, today)) : 'Prazo venceu em ' + esc(fmtDate(g.deadline))) : 'Sem prazo'}</div></div></div>
    <div style="margin:12px 0 6px">${bar(p.pct, 'g thick')}</div><p class="muted small" style="margin:0 0 14px">${esc(fmtGoalVal(cur, g.unit))} de ${esc(fmtGoalVal(+g.target, g.unit))}${p.expected != null && p.state !== 'concluida' ? ' · o esperado hoje seria ' + fmtPct(p.expected * 100) : ''}</p>`;
  if (vi) h += `<div class="note">${vi.remaining > 0 ? `Faltam <b>${esc(reais(vi.remaining))}</b> em ${plural(vi.monthsLeft, 'mês', 'meses')}: cerca de <b>${esc(reais(vi.need))}</b> por mês (cálculo do sistema). ` + (vi.avg != null ? `Sua sobra média nos últimos meses foi ${esc(reais(vi.avg))} (estimativa a partir dos lançamentos): ${vi.ok ? 'dá para manter o ritmo.' : 'abaixo do necessário; reveja o orçamento ou o prazo.'}` : 'Lance receitas e despesas por alguns meses para o app avaliar a viabilidade.') : 'Valor atingido.'}</div>`;
  if (g.description) h += `<p style="white-space:pre-wrap">${esc(g.description)}</p>`;
  h += `<form data-f="goal-entry" data-id="${esc(id)}" class="card pad" style="margin:6px 0 14px"><div class="lbl2">Registrar progresso</div><div class="row2">${fNum('value', g.unit === 'R$' ? 'Valor (R$)' : 'Valor', '', { a: { required: true } })}${fDate('date', 'Data', today)}</div>${fSeg('mode', [{ v: 'add', l: 'Somar ao atual' }, { v: 'set', l: 'Atualizar total para' }], 'add')}<button type="submit" class="btn primary full">Registrar</button></form>`;
  h += `<div class="sec-h"><h2>Etapas</h2></div><div class="list">${ms.map(m => `<div class="item${m.done ? ' done' : ''}"><button type="button" class="tick${m.done ? ' on' : ''}" data-a="ms-toggle" data-id="${esc(id)}" data-m="${esc(m.id)}" aria-label="Etapa ${esc(m.title)}"><span>${ico('check')}</span></button><span class="t"><b>${esc(m.title)}</b></span><button type="button" class="icon-btn" data-a="ms-del" data-id="${esc(id)}" data-m="${esc(m.id)}" aria-label="Remover etapa">${ico('x')}</button></div>`).join('')}</div><form data-f="ms-add" data-id="${esc(id)}" class="toolbar" style="margin-top:6px"><label class="search"><input name="title" placeholder="Nova etapa ou marco" maxlength="120" aria-label="Nova etapa"></label><button type="submit" class="btn sm">Adicionar</button></form>`;
  h += `<div class="sec-h" style="margin-top:14px"><h2>Tarefas ligadas</h2><button type="button" class="link" data-a="new-task" data-goal="${esc(id)}">+ Tarefa</button></div>${tasks.length ? '<div class="list">' + tasks.map(t => taskRow(t, today)).join('') + '</div>' : '<p class="muted small">Nenhuma tarefa ligada a esta meta.</p>'}`;
  if (ents.length || auto.length) h += `<div class="sec-h" style="margin-top:14px"><h2>Histórico</h2></div><div class="list">${ents.map(e => `<div class="item"><span class="t"><b>${e.mode === 'set' ? '= ' : (+e.value >= 0 ? '+ ' : '')}${esc(fmtGoalVal(+e.value, g.unit))}</b><small>${esc(fmtDate(e.date))}${e.mode === 'set' ? ' · total atualizado' : ''}</small></span><button type="button" class="icon-btn" data-a="entry-del" data-id="${esc(id)}" data-e="${esc(e.id)}" aria-label="Remover registro">${ico('x')}</button></div>`).join('')}${auto.map(t => `<button type="button" class="item" data-a="tx-open" data-id="${esc(t.id)}"><span class="t"><b>${t.type === 'despesa' ? '+ ' : '− '}${esc(money(t.amount))}</b><small>${esc(fmtDate(t.date))} · lançamento em Finanças</small></span></button>`).join('')}</div>`;
  h += `<div class="row2" style="margin-top:16px"><button type="button" class="btn" data-a="goal-edit" data-id="${esc(id)}">${ico('edit')} Editar</button><button type="button" class="btn" data-a="goal-del" data-id="${esc(id)}">${ico('trash')} Excluir</button></div>`;
  if (topSheet() && topSheet().dataset.goal === id) { topSheet().querySelector('.sheet-body').innerHTML = h; return; }
  const w = openSheet(g.title, h); w.dataset.goal = id;
}
FORMS['goal-entry'] = (v, f) => {
  const val = parseNum(v.value); if (val == null) return fieldError(f, 'value', 'Informe um valor'); const g = clone(getRec('goal', f.dataset.id)); if (!g) return;
  g.entries = (g.entries || []).concat({ id: uid(), date: isKey(v.date) ? v.date : todayKey(), value: val, mode: v.mode === 'set' ? 'set' : 'add', ts: Date.now() });
  if (goalPct(g) >= 1 && g.status !== 'concluida') { g.status = 'concluida'; toast('Meta alcançada!'); } else toast('Progresso registrado');
  Store.put('goal', g); openGoalDetail(g.id); render();
};
FORMS['ms-add'] = (v, f) => { if (!v.title) return; const g = clone(getRec('goal', f.dataset.id)); g.milestones = (g.milestones || []).concat({ id: uid(), title: v.title, done: false }); Store.put('goal', g); openGoalDetail(g.id); };
ACT['ms-toggle'] = el => { const g = clone(getRec('goal', el.dataset.id)); const m = (g.milestones || []).find(x => x.id === el.dataset.m); if (m) { m.done = !m.done; m.doneDate = m.done ? todayKey() : null; } Store.put('goal', g); openGoalDetail(g.id); render(); };
ACT['ms-del'] = el => { const g = clone(getRec('goal', el.dataset.id)); g.milestones = (g.milestones || []).filter(x => x.id !== el.dataset.m); Store.put('goal', g); openGoalDetail(g.id); };
ACT['entry-del'] = el => { const g = clone(getRec('goal', el.dataset.id)); const before = clone(g); g.entries = (g.entries || []).filter(x => x.id !== el.dataset.e); Store.put('goal', g); openGoalDetail(g.id); render(); toast('Registro removido', { label: 'Desfazer', fn: () => { Store.put('goal', before); openGoalDetail(before.id); render(); } }); };
ACT['goal-edit'] = el => { const g = getRec('goal', el.dataset.id); closeSheet(); openGoalForm(g); };
ACT['goal-del'] = async el => { const ok = await ask('O histórico da meta será apagado. Tarefas e lançamentos ligados continuam.', { title: 'Excluir meta?', ok: 'Excluir', danger: true }); if (!ok) return; closeSheet(); removeWithUndo('goal', [el.dataset.id], 'Meta excluída'); };

/* ----- hábitos ----- */
VIEWS.habitos = {
  title: () => 'Hábitos',
  render() {
    const today = todayKey(); const hs = all('habit').filter(h => !h.archived);
    const todayL = hs.filter(h => habitScheduledOn(h, today)); const done = todayL.filter(h => habitDone(h, today)).length;
    let h = `<div class="toolbar"><span class="fill"><b class="num" style="font-size:22px">${done}/${todayL.length}</b> <span class="muted small">feitos hoje</span></span><button type="button" class="btn sm primary" data-a="new-habit">${ico('plus')} Hábito</button></div>`;
    if (!hs.length) return h + empty('repeat', 'Nenhum hábito ainda', 'Comece com algo pequeno: beber água, ler 10 minutos, alongar. Marque cada dia e acompanhe a sequência.', '<button type="button" class="btn sm" data-a="new-habit">Criar hábito</button>');
    h += todayL.length ? '' : '<p class="muted">Nenhum hábito programado para hoje.</p>';
    for (const r of Object.keys(ROUTINES)) { const l = todayL.filter(x => (x.routine || 'livre') === r).sort((a, b) => (a.time || '99') < (b.time || '99') ? -1 : 1); if (l.length) h += sec(ROUTINES[r], '', '<div class="card">' + l.map(x => habitRow(x, today)).join('') + '</div>'); }
    const others = hs.filter(x => !habitScheduledOn(x, today)); if (others.length) h += sec('Em outros dias', '', '<div class="card">' + others.map(x => `<div class="hab"><button type="button" class="t" data-a="habit-open" data-id="${esc(x.id)}"><b>${esc(x.title)}</b><small>${esc(freqLabel(x))}</small></button></div>`).join('') + '</div>');
    const arch = all('habit').filter(x => x.archived).length; if (arch) h += `<p class="hint" style="margin-top:12px">${plural(arch, 'hábito arquivado', 'hábitos arquivados')}. Abra um hábito para arquivar ou restaurar.</p><button type="button" class="btn sm soft" data-a="habit-archived">Ver arquivados</button>`;
    h += `<p class="hint" style="margin-top:14px">Dias sem marcação são só dias sem registro; o app não faz avaliação disso.</p>`;
    return h;
  }
};
ACT['habit-toggle'] = el => {
  const hb = clone(getRec('habit', el.dataset.id)); if (!hb) return; const d = el.dataset.d || todayKey(); hb.log = Object.assign({}, hb.log || {});
  if (hb.log[d]) delete hb.log[d]; else hb.log[d] = 1; Store.put('habit', hb); render();
  if (topSheet() && topSheet().dataset.habit === hb.id) openHabitDetail(hb.id);
  if (hb.log[d]) { const st = habitStreak(hb); if (st.n > 1 && [3, 7, 14, 21, 30, 50, 100].includes(st.n)) toast('Sequência de ' + st.n + ' ' + st.unit + '!'); }
};
ACT['habit-open'] = el => openHabitDetail(el.dataset.id);
ACT['new-habit'] = () => openHabitForm();
ACT['habit-archived'] = () => { const l = all('habit').filter(x => x.archived); openSheet('Hábitos arquivados', '<div class="list">' + l.map(x => `<div class="item"><span class="t"><b>${esc(x.title)}</b><small>${esc(freqLabel(x))}</small></span><button type="button" class="btn sm soft" data-a="habit-restore" data-id="${esc(x.id)}">Restaurar</button></div>`).join('') + '</div>'); };
ACT['habit-restore'] = el => { const x = clone(getRec('habit', el.dataset.id)); x.archived = false; Store.put('habit', x); closeSheet(); render(); toast('Hábito restaurado'); };
function openHabitForm(hb) {
  const isNew = !hb; hb = hb ? clone(hb) : { freq: { type: 'daily' }, routine: 'livre', startDate: todayKey() }; const f = hb.freq || { type: 'daily' };
  openSheet(isNew ? 'Novo hábito' : 'Editar hábito', `<form data-f="habit" data-id="${esc(isNew ? '' : hb.id)}">${fText('title', 'Hábito', hb.title || '', { a: { required: true, maxlength: 80, placeholder: 'Ex.: Beber 2 L de água, ler 20 minutos' } })}
    <div class="lbl2">Frequência</div>${fSeg('ftype', [{ v: 'daily', l: 'Todo dia' }, { v: 'weekdays', l: 'Dias da semana' }, { v: 'perWeek', l: 'Vezes por semana' }], f.type, { a: { 'data-c': 'habit-freq' } })}
    <div data-wd${f.type === 'weekdays' ? '' : ' hidden'}>${fDays('days', f.days || [1, 2, 3, 4, 5])}</div>
    <div data-pw${f.type === 'perWeek' ? '' : ' hidden'}>${fNum('n', 'Quantas vezes por semana', f.n || 3, { a: { inputmode: 'numeric' } })}</div>
    <div class="lbl2">Rotina</div>${fSeg('routine', Object.keys(ROUTINES).map(k => ({ v: k, l: ROUTINES[k] })), hb.routine || 'livre')}
    ${row2(fTime('time', 'Horário (opcional)', hb.time || ''), fDate('startDate', 'Começa em', hb.startDate || todayKey()))}
    ${formActions(isNew ? 'Criar hábito' : 'Salvar')}</form>`, { focus: isNew ? 'input[name=title]' : null });
}
CHG['habit-freq'] = el => { const f = el.form; f.querySelector('[data-wd]').hidden = el.value !== 'weekdays'; f.querySelector('[data-pw]').hidden = el.value !== 'perWeek'; };
FORMS.habit = (v, f) => {
  if (!v.title) return fieldError(f, 'title', 'Dê um nome ao hábito'); const id = f.dataset.id; const hb = id ? clone(getRec('habit', id)) : { log: {} };
  const fr = { type: v.ftype || 'daily' }; if (fr.type === 'weekdays') { fr.days = (v.days || []).map(Number); if (!fr.days.length) return toast('Escolha pelo menos um dia'); } if (fr.type === 'perWeek') fr.n = clamp(Math.round(parseNum(v.n) || 1), 1, 7);
  Object.assign(hb, { title: v.title, freq: fr, routine: v.routine || 'livre', time: v.time, startDate: isKey(v.startDate) ? v.startDate : todayKey() }); Store.put('habit', hb); closeSheet(); render(); toast(id ? 'Hábito salvo' : 'Hábito criado');
};
function openHabitDetail(id) {
  const hb = getRec('habit', id); if (!hb) return; const today = todayKey(); const st = habitStreak(hb, today), best = habitBest(hb, today), rate = habitRate(hb, today, 30);
  const start = startOfWeek(addDays(today, -7 * 15), 0); let cells = '';
  for (let d = start; d <= addDays(startOfWeek(today, 0), 6); d = addDays(d, 1)) cells += `<i class="${d > today || d < habitStart(hb) ? 'na' : habitDone(hb, d) ? 'on' : ''}" title="${esc(fmtDate(d))}"></i>`;
  const h = `<div class="kpis" style="margin-bottom:14px"><div class="kpi"><small>Sequência atual</small><b>${st.n} ${esc(st.unit)}</b></div><div class="kpi"><small>Melhor sequência</small><b>${best}</b></div><div class="kpi"><small>Últimos 30 dias</small><b>${fmtPct(rate * 100)}</b></div><div class="kpi"><small>Frequência</small><b style="font-size:15px">${esc(freqLabel(hb))}</b></div></div>
    <div class="lbl2">Últimas 16 semanas</div><div class="heat" aria-label="Mapa de dias feitos">${cells}</div>
    <form data-f="habit-day" data-id="${esc(id)}" class="toolbar" style="margin-top:14px">${fDate('date', 'Marcar ou desmarcar outro dia', addDays(today, -1), { cls: 'fill', a: { max: today } })}<button type="submit" class="btn" style="margin-top:8px">Alternar</button></form>
    <div class="row3" style="margin-top:8px"><button type="button" class="btn" data-a="habit-edit" data-id="${esc(id)}">${ico('edit')} Editar</button><button type="button" class="btn" data-a="habit-arch" data-id="${esc(id)}">Arquivar</button><button type="button" class="btn" data-a="habit-del" data-id="${esc(id)}">${ico('trash')}</button></div>`;
  if (topSheet() && topSheet().dataset.habit === id) { topSheet().querySelector('.sheet-body').innerHTML = h; return; }
  const w = openSheet(hb.title, h); w.dataset.habit = id;
}
FORMS['habit-day'] = (v, f) => { if (!isKey(v.date) || v.date > todayKey()) return toast('Escolha um dia até hoje'); const hb = clone(getRec('habit', f.dataset.id)); hb.log = Object.assign({}, hb.log || {}); if (hb.log[v.date]) delete hb.log[v.date]; else hb.log[v.date] = 1; Store.put('habit', hb); openHabitDetail(hb.id); render(); toast(hb.log[v.date] ? 'Marcado em ' + fmtDate(v.date) : 'Desmarcado em ' + fmtDate(v.date)); };
ACT['habit-edit'] = el => { const hb = getRec('habit', el.dataset.id); closeSheet(); openHabitForm(hb); };
ACT['habit-arch'] = el => { const hb = clone(getRec('habit', el.dataset.id)); hb.archived = true; Store.put('habit', hb); closeSheet(); render(); toast('Hábito arquivado', { label: 'Desfazer', fn: () => { hb.archived = false; Store.put('habit', hb); render(); } }); };
ACT['habit-del'] = async el => { const ok = await ask('Todo o histórico do hábito será apagado.', { title: 'Excluir hábito?', ok: 'Excluir', danger: true }); if (!ok) return; closeSheet(); removeWithUndo('habit', [el.dataset.id], 'Hábito excluído'); };

/* ----- estudos e carreira ----- */
const EXAM_TYPES = { prova: 'Prova', trabalho: 'Trabalho', seminario: 'Seminário', outro: 'Outro' };
const OPP_TYPES = { emprego: 'Emprego', estagio: 'Estágio', concurso: 'Concurso', bolsa: 'Bolsa', mestrado: 'Pós-graduação', outro: 'Outro' };
function timerState() { if (UI.timer !== undefined) return UI.timer; try { UI.timer = JSON.parse(localStorage.getItem('lifeos-timer') || 'null'); } catch (e) { UI.timer = null; } return UI.timer; }
function setTimer(t) { UI.timer = t; try { if (t) localStorage.setItem('lifeos-timer', JSON.stringify(t)); else localStorage.removeItem('lifeos-timer'); } catch (e) { /* só em memória */ } }
VIEWS.estudos = {
  title: () => 'Estudos e carreira',
  render() {
    let h = tabsBar(UI.st.tab, [{ v: 'estudos', l: 'Estudos' }, { v: 'provas', l: 'Provas e trabalhos' }, { v: 'carreira', l: 'Carreira' }], 'st-tab');
    if (UI.st.tab === 'provas') return h + stExams(); if (UI.st.tab === 'carreira') return h + stCareer(); return h + stStudy();
  },
  after() { clearInterval(UI._tick); const el = $('[data-timer]'); const t = timerState(); if (el && t) { const upd = () => { const s = Math.max(0, Math.floor((Date.now() - t.start) / 1000)); el.textContent = pad2(Math.floor(s / 3600)) + ':' + pad2(Math.floor(s / 60) % 60) + ':' + pad2(s % 60); }; upd(); UI._tick = setInterval(() => { if (!document.body.contains(el)) return clearInterval(UI._tick); upd(); }, 1000); } }
};
ACT['st-tab'] = el => { UI.st.tab = el.dataset.v; render(); };
function stStudy() {
  const today = todayKey(), ws = startOfWeek(today, settings().weekStart), subs = all('subject').slice().sort((a, b) => (a.name || '').localeCompare(b.name || '')); const t = timerState();
  let h = '';
  h += `<div class="card pad">${t ? `<div class="lbl2">Estudando ${esc((getRec('subject', t.subjectId) || {}).name || '')}</div><div class="timer" data-timer>00:00:00</div><div class="btns" style="margin-top:12px"><button type="button" class="btn primary grow" data-a="timer-stop">${ico('stop')} Parar e salvar</button><button type="button" class="btn ghost" data-a="timer-cancel">Descartar</button></div>` : subs.length ? `<div class="lbl2">Cronômetro de estudo</div><div class="toolbar" style="margin:0"><select class="btn" data-timer-subj aria-label="Disciplina" style="flex:1">${subs.map(s => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('')}</select><button type="button" class="btn primary" data-a="timer-start">${ico('play')} Iniciar</button></div>` : '<p class="muted small" style="margin:0">Cadastre uma disciplina para usar o cronômetro.</p>'}</div>`;
  h += `<div class="btns" style="margin:12px 0"><button type="button" class="btn grow" data-a="new-session">${ico('clock')} Registrar estudo</button><button type="button" class="btn grow" data-a="subj-new">${ico('plus')} Disciplina</button></div>`;
  const rv = reviewsDue(today, 0);
  if (rv.length) h += sec('Revisões para fazer', '', '<div class="card list">' + rv.slice(0, 12).map(r => { const s = getRec('subject', r.s.subjectId); return `<div class="item"><span class="ib">${ico('repeat')}</span><span class="t"><b>${esc((s && s.name) || 'Estudo')}${r.s.topic ? ' · ' + esc(r.s.topic) : ''}</b><small><span class="${r.late ? 'red' : ''}">Revisão de ${r.off} ${r.off === 1 ? 'dia' : 'dias'} · ${esc(relDay(r.date, today))}</span></small></span><button type="button" class="btn sm soft" data-a="rev-done" data-id="${esc(r.s.id)}" data-off="${r.off}">Feita</button></div>`; }).join('') + '</div>');
  const wkMin = studyMinutes('', ws, today);
  h += sec('Esta semana', `<span class="muted small">${esc(fmtDur(wkMin))} no total</span>`, subs.length ? '<div class="card">' + subs.map(s => { const m = studyMinutes(s.id, ws, today); const goal = +s.weeklyGoal || 0; const tp = s.topics || []; const avg = subjectAvg(s.id); return `<button type="button" class="goal" data-a="subj-open" data-id="${esc(s.id)}"><div class="h"><b><i class="pdot" style="background:${esc(s.color || '#8b5cf6')}"></i> ${esc(s.name)}</b><span>${esc(fmtDur(m))}${goal ? ' <em class="muted small" style="font-style:normal">de ' + esc(fmtDur(goal)) + '</em>' : ''}</span></div>${goal ? bar(m / goal, 'g') : ''}<small><span>${tp.length ? tp.filter(x => x.done).length + '/' + tp.length + ' conteúdos' : 'Sem conteúdos cadastrados'}</span><span>${avg != null ? 'Média ' + fmtNum(avg, 1) : ''}</span></small></button>`; }).join('') + '</div>' : empty('book', 'Nenhuma disciplina', 'Cadastre cursos, matérias, concursos ou idiomas para planejar estudos e registrar o tempo.', '<button type="button" class="btn sm" data-a="subj-new">Cadastrar disciplina</button>'));
  const last = all('session').slice().sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 8);
  if (last.length) h += sec('Últimos registros', '', '<div class="card list">' + last.map(s => { const sb = getRec('subject', s.subjectId); return `<button type="button" class="item" data-a="session-edit" data-id="${esc(s.id)}"><span class="t"><b>${esc((sb && sb.name) || 'Estudo')}${s.topic ? ' · ' + esc(s.topic) : ''}</b><small><span>${esc(relDay(s.date, today))}</span>${s.review ? '<span>com revisões</span>' : ''}</small></span><span class="v">${esc(fmtDur(s.minutes))}</span></button>`; }).join('') + '</div>');
  return h;
}
ACT['timer-start'] = () => { const sel = $('[data-timer-subj]'); if (!sel || !sel.value) return; setTimer({ subjectId: sel.value, start: Date.now() }); render(); };
ACT['timer-cancel'] = async () => { const ok = await ask('O tempo cronometrado será descartado.', { title: 'Descartar?', ok: 'Descartar', danger: true }); if (!ok) return; setTimer(null); render(); };
ACT['timer-stop'] = () => { const t = timerState(); if (!t) return; const min = Math.max(1, Math.round((Date.now() - t.start) / 60000)); setTimer(null); render(); openSessionForm(null, { subjectId: t.subjectId, minutes: min }); };
ACT['new-session'] = () => openSessionForm();
ACT['session-edit'] = el => openSessionForm(getRec('session', el.dataset.id));
ACT['rev-done'] = el => { const s = clone(getRec('session', el.dataset.id)); if (!s) return; s.revDone = Array.from(new Set((s.revDone || []).concat(+el.dataset.off))); Store.put('session', s); render(); toast('Revisão registrada'); };
function openSessionForm(s, d) {
  d = d || {}; const isNew = !s; s = s ? clone(s) : { subjectId: d.subjectId || (all('subject')[0] || {}).id || '', minutes: d.minutes || 50, date: todayKey(), review: true };
  const subs = all('subject'); if (!subs.length) { toast('Cadastre uma disciplina primeiro'); return openSubjectForm(); }
  const sub = getRec('subject', s.subjectId) || subs[0]; const topics = (sub.topics || []).filter(t => !t.done);
  openSheet(isNew ? 'Registrar estudo' : 'Editar estudo', `<form data-f="session" data-id="${esc(isNew ? '' : s.id)}">${fSelect('subjectId', 'Disciplina', subs.map(x => ({ v: x.id, l: x.name })), s.subjectId)}${row2(fDate('date', 'Dia', s.date), fNum('minutes', 'Minutos', s.minutes, { a: { inputmode: 'numeric', required: true } }))}${fText('topic', 'Conteúdo estudado', s.topic || '', { a: { list: 'topics-dl', maxlength: 120, placeholder: 'Ex.: Capítulo 3, lista de exercícios' } })}<datalist id="topics-dl">${topics.map(t => `<option value="${esc(t.title)}">`).join('')}</datalist>${fCheck('review', 'Agendar revisões em 1, 7 e 30 dias', !!s.review)}${topics.length ? fCheck('markTopic', 'Marcar o conteúdo como concluído na disciplina', false) : ''}${fArea('notes', 'Anotações', s.notes || '', { rows: 2 })}${formActions(isNew ? 'Salvar estudo' : 'Salvar', isNew ? '' : `<button type="button" class="btn" data-a="session-del" data-id="${esc(s.id)}" aria-label="Excluir registro">${ico('trash')}</button>`)}</form>`);
}
FORMS.session = (v, f) => {
  const min = Math.round(parseNum(v.minutes) || 0); if (min <= 0 || min > 1440) return fieldError(f, 'minutes', 'Minutos entre 1 e 1440');
  const id = f.dataset.id; const s = id ? clone(getRec('session', id)) : { revDone: [] };
  Object.assign(s, { subjectId: v.subjectId, date: isKey(v.date) ? v.date : todayKey(), minutes: min, topic: v.topic, review: !!v.review, notes: v.notes }); Store.put('session', s);
  if (v.markTopic && v.topic) { const sb = clone(getRec('subject', v.subjectId)); const tp = (sb.topics || []).find(t => norm(t.title) === norm(v.topic)); if (tp) { tp.done = true; tp.doneDate = s.date; Store.put('subject', sb); } }
  closeSheet(); render(); toast('Estudo registrado: ' + fmtDur(min));
};
ACT['session-del'] = el => { closeSheet(); removeWithUndo('session', [el.dataset.id], 'Registro excluído'); };
ACT['subj-new'] = () => openSubjectForm();
function openSubjectForm(s) {
  const isNew = !s; s = s ? clone(s) : { type: 'disciplina', color: PALETTE[all('subject').length % PALETTE.length], weeklyGoal: 180 };
  openSheet(isNew ? 'Nova disciplina' : 'Editar disciplina', `<form data-f="subject" data-id="${esc(isNew ? '' : s.id)}">${fText('name', 'Nome', s.name || '', { a: { required: true, maxlength: 80, placeholder: 'Ex.: Direito Civil, Inglês, Concurso TJ' } })}${row2(fSelect('type', 'Tipo', [{ v: 'disciplina', l: 'Disciplina' }, { v: 'curso', l: 'Curso' }, { v: 'concurso', l: 'Concurso' }, { v: 'idioma', l: 'Idioma' }, { v: 'outro', l: 'Outro' }], s.type), fNum('weeklyGoal', 'Meta semanal (minutos)', s.weeklyGoal || 0, { a: { inputmode: 'numeric' } }))}${fArea('sources', 'Fontes de estudo (livros, sites, apostilas)', s.sources || '', { rows: 2 })}${formActions(isNew ? 'Criar disciplina' : 'Salvar')}</form>`, { focus: isNew ? 'input[name=name]' : null });
}
FORMS.subject = (v, f) => { if (!v.name) return fieldError(f, 'name', 'Dê um nome'); const id = f.dataset.id; const s = id ? clone(getRec('subject', id)) : { topics: [], color: PALETTE[all('subject').length % PALETTE.length] }; Object.assign(s, { name: v.name, type: v.type, weeklyGoal: Math.max(0, Math.round(parseNum(v.weeklyGoal) || 0)), sources: v.sources }); Store.put('subject', s); closeSheet(); render(); if (!id) openSubjectDetail(s.id); };
ACT['subj-open'] = el => openSubjectDetail(el.dataset.id);
function openSubjectDetail(id) {
  const s = getRec('subject', id); if (!s) return; const today = todayKey(); const tp = s.topics || []; const tot = studyMinutes(id, '0000-01-01', today); const avg = subjectAvg(id);
  const ex = all('exam').filter(e => e.subjectId === id).sort((a, b) => a.date < b.date ? -1 : 1);
  const h = `<div class="kpis" style="margin-bottom:14px"><div class="kpi"><small>Tempo total</small><b>${esc(fmtDur(tot))}</b></div><div class="kpi"><small>Conteúdos</small><b>${tp.filter(x => x.done).length}/${tp.length}</b></div><div class="kpi"><small>Média</small><b>${avg != null ? fmtNum(avg, 1) : '—'}</b></div><div class="kpi"><small>Meta semanal</small><b>${s.weeklyGoal ? esc(fmtDur(s.weeklyGoal)) : '—'}</b></div></div>
    <div class="sec-h"><h2>Conteúdos</h2></div><div class="list">${tp.map(t => `<div class="item${t.done ? ' done' : ''}"><button type="button" class="tick${t.done ? ' on' : ''}" data-a="topic-toggle" data-id="${esc(id)}" data-t="${esc(t.id)}" aria-label="${esc(t.title)}"><span>${ico('check')}</span></button><span class="t"><b>${esc(t.title)}</b>${t.doneDate ? '<small>concluído em ' + esc(fmtDate(t.doneDate)) + '</small>' : ''}</span><button type="button" class="icon-btn" data-a="topic-del" data-id="${esc(id)}" data-t="${esc(t.id)}" aria-label="Remover">${ico('x')}</button></div>`).join('')}</div>
    <form data-f="topic-add" data-id="${esc(id)}" class="toolbar" style="margin-top:6px"><label class="search"><input name="title" placeholder="Novo conteúdo" maxlength="120" aria-label="Novo conteúdo"></label><button type="submit" class="btn sm">Adicionar</button></form>
    <div class="sec-h" style="margin-top:14px"><h2>Provas e trabalhos</h2><button type="button" class="link" data-a="new-exam" data-subject="${esc(id)}">+ Adicionar</button></div>${ex.length ? '<div class="list">' + ex.map(e => examRow(e, today)).join('') + '</div>' : '<p class="muted small">Nenhuma avaliação cadastrada.</p>'}
    ${s.sources ? '<div class="sec-h" style="margin-top:14px"><h2>Fontes</h2></div><p style="white-space:pre-wrap">' + esc(s.sources) + '</p>' : ''}
    <div class="row2" style="margin-top:16px"><button type="button" class="btn" data-a="subj-edit" data-id="${esc(id)}">${ico('edit')} Editar</button><button type="button" class="btn" data-a="subj-del" data-id="${esc(id)}">${ico('trash')} Excluir</button></div>`;
  if (topSheet() && topSheet().dataset.subj === id) { topSheet().querySelector('.sheet-body').innerHTML = h; return; }
  const w = openSheet(s.name, h); w.dataset.subj = id;
}
FORMS['topic-add'] = (v, f) => { if (!v.title) return; const s = clone(getRec('subject', f.dataset.id)); s.topics = (s.topics || []).concat({ id: uid(), title: v.title, done: false }); Store.put('subject', s); openSubjectDetail(s.id); render(); };
ACT['topic-toggle'] = el => { const s = clone(getRec('subject', el.dataset.id)); const t = (s.topics || []).find(x => x.id === el.dataset.t); if (t) { t.done = !t.done; t.doneDate = t.done ? todayKey() : null; } Store.put('subject', s); openSubjectDetail(s.id); render(); };
ACT['topic-del'] = el => { const s = clone(getRec('subject', el.dataset.id)); s.topics = (s.topics || []).filter(x => x.id !== el.dataset.t); Store.put('subject', s); openSubjectDetail(s.id); render(); };
ACT['subj-edit'] = el => { const s = getRec('subject', el.dataset.id); closeSheet(); openSubjectForm(s); };
ACT['subj-del'] = async el => { const id = el.dataset.id; const n = all('session').filter(s => s.subjectId === id).length; const ok = await ask(n ? 'Os ' + plural(n, 'registro') + ' de estudo desta disciplina também serão apagados.' : 'Excluir esta disciplina?', { title: 'Excluir disciplina?', ok: 'Excluir', danger: true }); if (!ok) return; closeSheet(); const ss = all('session').filter(s => s.subjectId === id).map(clone); removeWithUndo('subject', [id], 'Disciplina excluída', { del: () => ss.forEach(s => Store.del('session', s.id)), undo: () => ss.forEach(s => Store.put('session', s)) }); };
function examRow(e, today) { const s = getRec('subject', e.subjectId); const late = e.date < today; return `<button type="button" class="item" data-a="exam-open" data-id="${esc(e.id)}"><span class="ib">${ico(e.type === 'prova' ? 'book' : 'note')}</span><span class="t"><b>${esc(e.title)}</b><small><span>${esc(EXAM_TYPES[e.type] || 'Avaliação')}</span>${s ? '<span>' + esc(s.name) + '</span>' : ''}<span class="${!late && diffDays(today, e.date) <= 3 && e.grade == null ? 'red' : ''}">${esc(relDay(e.date, today))}${e.time ? ' ' + esc(e.time) : ''}</span></small></span><span class="v">${e.grade != null ? esc(fmtNum(e.grade, 1)) + '<small>de ' + esc(fmtNum(+e.max || 10)) + '</small>' : ''}</span></button>`; }
function stExams() {
  const today = todayKey(); const ex = all('exam').slice().sort((a, b) => a.date < b.date ? -1 : 1);
  const up = ex.filter(e => e.date >= today && e.grade == null), past = ex.filter(e => !(e.date >= today && e.grade == null)).reverse();
  let h = `<div class="toolbar"><span class="fill muted small">${plural(up.length, 'avaliação à frente', 'avaliações à frente')}</span><button type="button" class="btn sm primary" data-a="new-exam">${ico('plus')} Prova ou trabalho</button></div>`;
  h += up.length ? sec('Próximas', '', '<div class="card list">' + up.map(e => examRow(e, today)).join('') + '</div>') : empty('book', 'Nada marcado', 'Cadastre provas e entregas: elas aparecem na agenda e podem gerar tarefas de preparação.');
  if (past.length) h += sec('Anteriores e com nota', '', '<div class="card list">' + past.slice(0, 30).map(e => examRow(e, today)).join('') + '</div>');
  const subs = all('subject').map(s => ({ s, a: subjectAvg(s.id) })).filter(x => x.a != null);
  if (subs.length) h += sec('Médias por disciplina', '', '<div class="card pad">' + subs.map(x => `<div class="catrow"><div class="l"><b>${esc(x.s.name)}</b><span>${esc(fmtNum(x.a, 1))}</span></div>${bar(x.a / 10, x.a >= 7 ? 'g' : 'warn')}</div>`).join('') + '<p class="hint" style="margin:8px 0 0">Média ponderada pelos pesos, em escala de 0 a 10.</p></div>');
  return h;
}
ACT['new-exam'] = el => openExamForm(null, { subjectId: el && el.dataset && el.dataset.subject });
ACT['exam-open'] = el => openExamForm(getRec('exam', el.dataset.id));
function openExamForm(e, d) {
  d = d || {}; const isNew = !e; e = e ? clone(e) : { type: 'prova', subjectId: d.subjectId || '', date: addDays(todayKey(), 7), weight: 1, max: 10 };
  openSheet(isNew ? 'Nova prova ou trabalho' : 'Avaliação', `<form data-f="exam" data-id="${esc(isNew ? '' : e.id)}">${fText('title', 'Título', e.title || '', { a: { required: true, maxlength: 120, placeholder: 'Ex.: Prova 1, trabalho em grupo' } })}${fSeg('type', Object.keys(EXAM_TYPES).map(k => ({ v: k, l: EXAM_TYPES[k] })), e.type)}${fSelect('subjectId', 'Disciplina', [{ v: '', l: 'Nenhuma' }].concat(all('subject').map(s => ({ v: s.id, l: s.name }))), e.subjectId)}${row2(fDate('date', 'Data', e.date, { a: { required: true } }), fTime('time', 'Hora (opcional)', e.time || ''))}${row2(fNum('grade', 'Nota (depois da prova)', e.grade, { ph: '—' }), fNum('max', 'Nota máxima', e.max || 10))}${fNum('weight', 'Peso', e.weight || 1)}${isNew ? fCheck('prep', 'Criar tarefas de preparação (7, 3 e 1 dia antes)', true) : ''}${fArea('notes', 'Conteúdo e observações', e.notes || '', { rows: 2 })}${formActions(isNew ? 'Salvar' : 'Salvar', isNew ? '' : `<button type="button" class="btn" data-a="exam-del" data-id="${esc(e.id)}" aria-label="Excluir">${ico('trash')}</button>`)}</form>`, { focus: isNew ? 'input[name=title]' : null });
}
FORMS.exam = (v, f) => {
  if (!v.title) return fieldError(f, 'title', 'Dê um título'); if (!isKey(v.date)) return fieldError(f, 'date', 'Informe a data');
  const id = f.dataset.id; const e = id ? clone(getRec('exam', id)) : {}; const grade = parseNum(v.grade);
  Object.assign(e, { title: v.title, type: v.type || 'prova', subjectId: v.subjectId, date: v.date, time: v.time, grade: grade == null ? null : grade, max: parseNum(v.max) || 10, weight: parseNum(v.weight) || 1, notes: v.notes }); Store.put('exam', e);
  if (!id && v.prep) { const today = todayKey(); let n = 0; for (const off of [7, 3, 1]) { const due = addDays(v.date, -off); if (due < today) continue; Store.put('task', { title: (off === 1 ? 'Revisão final: ' : 'Estudar para: ') + v.title, due, priority: off === 1 ? 'alta' : 'media', status: 'todo', category: 'estudos', subjectId: v.subjectId, examId: e.id }); n++; } if (n) toast(plural(n, 'tarefa de preparação criada', 'tarefas de preparação criadas')); }
  closeSheet(); render(); if (id || !v.prep) toast('Avaliação salva');
};
ACT['exam-del'] = el => { closeSheet(); removeWithUndo('exam', [el.dataset.id], 'Avaliação excluída'); };
function stCareer() {
  const today = todayKey(); const os = all('opp').slice();
  let h = `<div class="toolbar"><span class="fill muted small">${plural(os.filter(o => !['recusado', 'desistiu'].includes(o.stage)).length, 'oportunidade em aberto', 'oportunidades em aberto')}</span><button type="button" class="btn sm primary" data-a="new-opp">${ico('plus')} Oportunidade</button></div>`;
  if (!os.length) return h + empty('briefcase', 'Nenhuma oportunidade', 'Acompanhe vagas, estágios, concursos e seleções: etapa, prazos, contatos e entrevistas.', '<button type="button" class="btn sm" data-a="new-opp">Adicionar oportunidade</button>');
  for (const st of Object.keys(OPP_STAGES)) {
    const l = os.filter(o => (o.stage || 'interesse') === st); if (!l.length) continue;
    h += `<div class="stage"><h3>${esc(OPP_STAGES[st])} <span class="muted">${l.length}</span></h3><div class="card list">${l.map(o => { const nx = (o.interviews || []).filter(i => i.date >= today).sort((a, b) => a.date < b.date ? -1 : 1)[0]; return `<button type="button" class="item" data-a="opp-open" data-id="${esc(o.id)}"><span class="ib">${ico('briefcase')}</span><span class="t"><b>${esc(o.title)}</b><small>${o.org ? '<span>' + esc(o.org) + '</span>' : ''}<span>${esc(OPP_TYPES[o.type] || '')}</span>${nx ? '<span class="amber">Entrevista ' + esc(relDay(nx.date, today)) + '</span>' : ''}${o.deadline && o.deadline >= today ? '<span>Inscrição até ' + esc(fmtDM(o.deadline)) + '</span>' : ''}</small></span></button>`; }).join('')}</div></div>`;
  }
  return h;
}
ACT['new-opp'] = () => openOppForm();
ACT['opp-open'] = el => openOppForm(getRec('opp', el.dataset.id));
function ivRow(iv) { return `<div class="iv" style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.8fr) auto;gap:8px;align-items:end;margin:0 0 8px"><input type="hidden" name="ivId" value="${esc(iv.id)}"><label class="fld" style="margin:0"><span>Data</span><input type="date" name="ivDate" value="${esc(iv.date || '')}"></label><label class="fld" style="margin:0"><span>Hora</span><input type="time" name="ivTime" value="${esc(iv.time || '')}"></label><button type="button" class="icon-btn" data-a="iv-del" aria-label="Remover entrevista">${ico('x')}</button><input name="ivNotes" value="${esc(iv.notes || '')}" placeholder="Etapa / observação (ex.: entrevista técnica)" maxlength="140" style="grid-column:1/-1;min-height:42px;border:1px solid var(--line2);border-radius:10px;padding:0 10px;background:var(--card)"></div>`; }
function openOppForm(o) {
  const isNew = !o; o = o ? clone(o) : { type: 'emprego', stage: 'interesse', interviews: [] };
  openSheet(isNew ? 'Nova oportunidade' : o.title, `<form data-f="opp" data-id="${esc(isNew ? '' : o.id)}">${fText('title', 'Vaga, cargo ou seleção', o.title || '', { a: { required: true, maxlength: 120 } })}${fText('org', 'Empresa ou órgão', o.org || '', { a: { maxlength: 120 } })}${row2(fSelect('type', 'Tipo', Object.keys(OPP_TYPES).map(k => ({ v: k, l: OPP_TYPES[k] })), o.type), fSelect('stage', 'Etapa', Object.keys(OPP_STAGES).map(k => ({ v: k, l: OPP_STAGES[k] })), o.stage))}${row2(fDate('deadline', 'Inscrição até', o.deadline || ''), fMoney('salary', 'Salário ou bolsa', o.salary))}${fText('link', 'Link (https://…)', o.link || '', { type: 'url', a: { maxlength: 400, placeholder: 'https://' } })}${safeUrl(o.link) ? `<p class="hint"><a href="${esc(safeUrl(o.link))}" target="_blank" rel="noopener noreferrer">Abrir link ${ico('link', 'xs')}</a></p>` : ''}
    <fieldset class="grp"><legend>Entrevistas e etapas com data</legend><div data-ivs>${(o.interviews || []).map(ivRow).join('')}</div><button type="button" class="btn sm soft" data-a="iv-add">${ico('plus')} Entrevista ou etapa</button><p class="hint" style="margin-top:8px">Aparecem na agenda e nos alertas.</p></fieldset>
    ${fArea('contacts', 'Contatos', o.contacts || '', { rows: 2 })}${fArea('notes', 'Anotações', o.notes || '', { rows: 2 })}${formActions(isNew ? 'Salvar' : 'Salvar', isNew ? '' : `<button type="button" class="btn" data-a="opp-del" data-id="${esc(o.id)}" aria-label="Excluir">${ico('trash')}</button>`)}</form>`, { focus: isNew ? 'input[name=title]' : null });
}
ACT['iv-add'] = el => el.closest('form').querySelector('[data-ivs]').insertAdjacentHTML('beforeend', ivRow({ id: uid(), date: addDays(todayKey(), 3) }));
ACT['iv-del'] = el => el.closest('.iv').remove();
FORMS.opp = (v, f) => {
  if (!v.title) return fieldError(f, 'title', 'Informe a vaga ou seleção'); if (v.link && !safeUrl(v.link)) return fieldError(f, 'link', 'Use um link que comece com https://');
  const id = f.dataset.id; const o = id ? clone(getRec('opp', id)) : {}; const ids = $$('input[name=ivId]', f).map(i => i.value), ds = $$('input[name=ivDate]', f).map(i => i.value), ts = $$('input[name=ivTime]', f).map(i => i.value), ns = $$('input[name=ivNotes]', f).map(i => i.value.trim());
  Object.assign(o, { title: v.title, org: v.org, type: v.type, stage: v.stage, deadline: isKey(v.deadline) ? v.deadline : '', salary: parseMoney(v.salary), link: safeUrl(v.link), contacts: v.contacts, notes: v.notes, interviews: ids.map((x, i) => ({ id: x, date: ds[i], time: ts[i], notes: ns[i] })).filter(i => isKey(i.date)) });
  Store.put('opp', o); closeSheet(); render(); toast('Oportunidade salva');
};
ACT['opp-del'] = el => { closeSheet(); removeWithUndo('opp', [el.dataset.id], 'Oportunidade excluída'); };

/* --- v_settings.js --- */
/* ===== LIFE OS · Ajustes, backup, calendário, privacidade ===== */
async function saveFile(name, data, mime) {
  if (CAP.inArtifact && !CAP.downloads) { toast('Baixar arquivos não está disponível nesta tela. Abra o app pelo navegador ou computador.'); return false; }
  if (CAP.downloads) {
    try { await CAP.downloads.save({ filename: name, data }); return true; }
    catch (e) { const c = e && e.code; if (c === 'declined') return false; if (c === 'host_unavailable') { toast('Este app do Claude não salva arquivos. Abra pelo navegador ou computador.'); return false; } if (c === 'rate_limited') { toast('Aguarde um instante e tente de novo.'); return false; } }
  }
  try {
    const blob = new Blob([data], { type: mime || 'application/octet-stream' }); let file = null; try { file = new File([blob], name, { type: blob.type }); } catch (e) { /* sem File */ }
    if (file && /iPhone|iPad|iPod/.test(navigator.userAgent) && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: name }); return true; } catch (e) { if (e && e.name === 'AbortError') return false; } }
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = name; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000); return true;
  } catch (e) { toast('Não foi possível gerar o arquivo neste navegador.'); return false; }
}
const REM_DEF = [[0, 'Na hora'], [5, '5 min antes'], [10, '10 min antes'], [15, '15 min antes'], [30, '30 min antes'], [60, '1 h antes'], [1440, '1 dia antes']];
VIEWS.ajustes = {
  title: () => 'Ajustes',
  render() {
    const s = settings(), N = s.notif; const isPwa = !CAP.inArtifact; const standalone = isStandalone();
    const notifTxt = !isPwa ? 'No app dentro do Claude, os lembretes aparecem enquanto ele está aberto. Para avisos com tudo fechado, exporte para o Calendário do iPhone abaixo.' : !('Notification' in window) ? (standalone ? 'Este aparelho não oferece notificações para apps da tela de início.' : 'Instale na tela de início (Safari › Compartilhar › Adicionar à Tela de Início) para poder ativar notificações.') : Notification.permission === 'granted' ? 'Notificações permitidas. Elas disparam enquanto o app está aberto ou em segundo plano recente; para avisos garantidos, use também o Calendário.' : Notification.permission === 'denied' ? 'Notificações bloqueadas. Para liberar: Ajustes do iPhone › Notificações › LIFE OS.' : 'Permita notificações para receber os lembretes dos compromissos.';
    let h = '';
    h += sec('Perfil', '', `<form data-f="set-profile" class="card pad">${fText('name', 'Seu nome', s.name || '', { a: { maxlength: 60, autocomplete: 'name' } })}<button type="submit" class="btn sm primary">Salvar nome</button></form>`);
    h += sec('Aparência', '', `<div class="card pad">${fSeg('theme', [{ v: 'auto', l: 'Automático' }, { v: 'light', l: 'Claro' }, { v: 'dark', l: 'Escuro' }], s.theme, { a: { 'data-c': 'set-field', 'data-k': 'theme' } })}<p class="hint" style="margin:0">Automático segue o tema do iPhone.</p></div>`);
    h += sec('Agenda', '', `<div class="card pad">${row2(fSelect('weekStart', 'Semana começa no', [{ v: '0', l: 'Domingo' }, { v: '1', l: 'Segunda' }], String(s.weekStart), { a: { 'data-c': 'set-field', 'data-k': 'weekStart' } }), fSelect('defaultReminder', 'Lembrete padrão', REM_DEF.map(x => ({ v: String(x[0]), l: x[1] })), String(s.defaultReminder), { a: { 'data-c': 'set-field', 'data-k': 'defaultReminder' } }))}${row2(fTime('dayStart', 'Seu dia começa', s.dayStart, { a: { 'data-c': 'set-field', 'data-k': 'dayStart' } }), fTime('dayEnd', 'e termina', s.dayEnd, { a: { 'data-c': 'set-field', 'data-k': 'dayEnd' } }))}<p class="hint" style="margin:0">Usado para calcular horários livres.</p></div>`);
    h += sec('Alertas e lembretes', '', `<div class="card pad"><div class="lbl2">Mostrar alertas de</div>${[['agenda', 'Agenda e conflitos'], ['financas', 'Contas, faturas e orçamento'], ['tarefas', 'Tarefas'], ['metas', 'Metas'], ['estudos', 'Provas, revisões e entrevistas'], ['habitos', 'Hábitos (depois das 18h)']].map(x => fCheck('n_' + x[0], x[1], !!N[x[0]], { a: { 'data-c': 'set-notif', 'data-k': x[0] } })).join('')}
      <div class="more-opts">${fCheck('n_inapp', 'Avisar na tela quando um lembrete chegar', !!N.inapp, { a: { 'data-c': 'set-notif', 'data-k': 'inapp' } })}${row2(fTime('quietFrom', 'Silêncio a partir de', N.quietFrom, { a: { 'data-c': 'set-notif', 'data-k': 'quietFrom' } }), fTime('quietTo', 'até', N.quietTo, { a: { 'data-c': 'set-notif', 'data-k': 'quietTo' } }))}
      <p class="note">${esc(notifTxt)}</p>${isPwa && 'Notification' in window && Notification.permission === 'default' ? '<button type="button" class="btn sm" data-a="notif-ask">Permitir notificações</button>' : ''}</div></div>`);
    h += sec('Calendário do iPhone', '', `<form data-f="ics" class="card pad"><p style="margin-top:0">Gera um arquivo .ics com lembretes. Abra o arquivo no iPhone e toque em <b>Adicionar todos</b>: o Calendário avisa mesmo com o LIFE OS fechado.</p>${fCheck('events', 'Compromissos (com repetições e lembretes)', true)}${fCheck('tasks', 'Tarefas com prazo', true)}${fCheck('bills', 'Contas e faturas dos próximos 6 meses', true)}${fCheck('study', 'Provas, entregas e entrevistas', true)}<p class="hint">Importar de novo pode duplicar eventos no Calendário. Exporte quando fizer mudanças grandes.</p><button type="submit" class="btn primary">${ico('download')} Gerar arquivo do calendário</button></form>`);
    h += sec('Categorias', '', `<div class="card pad">${['evt', 'exp', 'inc'].map(t => `<div class="lbl2" style="margin-top:6px">${t === 'evt' ? 'Agenda e tarefas' : t === 'exp' ? 'Despesas' : 'Receitas'}</div><div class="btns" style="margin-bottom:10px">${catList(t).map(c => `<span class="tag">${c.c ? `<i class="pdot" style="background:${esc(c.c)}"></i>` : ''}${esc(c.n)}${(s.cats[t] || []).some(x => x.id === c.id) ? `<button type="button" class="link" style="padding:0 0 0 4px;font-size:14px" data-a="cat-del" data-t="${t}" data-id="${esc(c.id)}" aria-label="Remover ${esc(c.n)}">×</button>` : ''}</span>`).join('')}</div>`).join('')}<button type="button" class="btn sm soft" data-a="cat-new">${ico('plus')} Nova categoria</button></div>`);
    h += sec('Assistente', '', `<div class="card pad">${CAP.sample ? fSeg('aiTier', [{ v: 'quick', l: 'Respostas rápidas' }, { v: 'default', l: 'Respostas detalhadas' }], s.aiTier, { a: { 'data-c': 'set-field', 'data-k': 'aiTier' } }) + '<p class="hint" style="margin:0 0 10px">Rápidas respondem em segundos; detalhadas pensam mais (útil para planejar a semana).</p>' : '<p class="hint" style="margin-top:0">Nesta versão o assistente responde localmente, sem IA, com cálculos do próprio app.</p>'}<button type="button" class="btn sm soft" data-a="ai-log">Registro de ações do assistente</button></div>`);
    h += sec('Salário líquido: tabelas', '', `<div class="card pad"><p style="margin-top:0">Tabelas de INSS e IR usadas na simulação (${esc(String(s.tax.ano || ''))}). Atualize quando a legislação mudar.</p><div class="btns"><button type="button" class="btn sm soft" data-a="tax-edit">Editar tabelas</button><button type="button" class="btn sm ghost" data-a="tax-reset">Restaurar padrão 2026</button></div></div>`);
    h += sec('Seus dados', '', `<div class="card pad"><p style="margin-top:0">${ico(Store.mode === 'cloud' ? 'cloud' : 'phone')} Guardados ${Store.mode === 'cloud' ? 'na nuvem da sua conta Claude, em uma área que só você acessa.' : Store.mode === 'local' ? 'somente neste aparelho, dentro do navegador. Faça backup de vez em quando.' : 'apenas nesta sessão.'}</p>
      <div class="stack"><button type="button" class="btn" data-a="backup">${ico('download')} Exportar backup (.json)</button><label class="btn" style="position:relative;overflow:hidden">${ico('upload')} Importar backup<input type="file" accept="application/json,.json" data-c="import" style="position:absolute;inset:0;opacity:0;cursor:pointer" aria-label="Importar backup"></label>${all('task').some(t => t.demo) || s.demo ? '<button type="button" class="btn soft" data-a="demo-clear">Remover dados de exemplo</button>' : '<button type="button" class="btn soft" data-a="demo-load">Carregar dados de exemplo</button>'}<button type="button" class="btn ghost red" data-a="wipe">${ico('trash')} Apagar todos os dados</button></div></div>`);
    h += sec('Privacidade', '', `<div class="card pad small" style="color:var(--ink2)"><p style="margin-top:0">O LIFE OS não tem anúncios, rastreadores nem envia seus dados a terceiros. Tudo o que você cadastra fica ${Store.mode === 'cloud' ? 'na sua conta Claude' : 'neste aparelho'}.</p><p>O assistente só lê seus dados quando você faz uma pergunta${CAP.sample ? ', e apenas os resumos necessários (por exemplo, a agenda da semana ou o total de uma categoria), enviados ao Claude na sua conta' : ''}. Ele não altera nada sem sua confirmação, e cada ação pode ser desfeita.</p><p style="margin-bottom:0">Você pode exportar ou apagar tudo a qualquer momento nesta tela (direitos de acesso e eliminação da LGPD).</p></div>`);
    h += sec('Sobre', '', `<div class="card pad small" style="color:var(--ink2)"><p style="margin-top:0"><b style="color:var(--ink)">LIFE OS</b> · versão ${APP_VERSION} · ${isPwa ? (standalone ? 'instalado na tela de início' : 'no navegador') : 'dentro do Claude'}</p>${isPwa && !standalone ? '<p>Para instalar no iPhone: abra este endereço no <b>Safari</b>, toque em <b>Compartilhar</b> e depois em <b>Adicionar à Tela de Início</b>.</p>' : ''}<p style="margin-bottom:0">Datas em DD/MM/AAAA, valores em reais. Os cálculos financeiros seguem fórmulas fixas documentadas em cada calculadora.</p></div>`);
    return h;
  }
};
function isStandalone() { try { return !!(window.navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches)); } catch (e) { return false; } }
function saveSettings(patch) { const s = clone(getRec('settings', 'main')) || { id: 'main' }; Object.assign(s, patch); Store.put('settings', s); }
FORMS['set-profile'] = v => { saveSettings({ name: (v.name || '').slice(0, 60) }); toast('Nome salvo'); render(); };
CHG['set-field'] = el => { const k = el.dataset.k; let v = el.value; if (k === 'weekStart' || k === 'defaultReminder') v = +v; if ((k === 'dayStart' || k === 'dayEnd') && tmin(v) == null) return; saveSettings({ [k]: v }); if (k === 'theme') applyTheme(); render(); };
CHG['set-notif'] = el => { const k = el.dataset.k; const s = settings(); const n = Object.assign({}, s.notif); n[k] = el.type === 'checkbox' ? el.checked : el.value; saveSettings({ notif: n }); };
ACT['notif-ask'] = async () => { try { const p = await Notification.requestPermission(); toast(p === 'granted' ? 'Notificações permitidas' : 'Notificações não permitidas'); } catch (e) { toast('Não foi possível pedir permissão'); } render(); };
FORMS.ics = async v => {
  const entries = exportIcsEntries({ events: v.events, tasks: v.tasks, bills: v.bills, study: v.study });
  if (!entries.length) return toast('Nada para exportar com essas opções');
  const ok = await saveFile('lifeos-agenda-' + todayKey() + '.ics', buildICS(entries, 'LIFE OS'), 'text/calendar');
  if (ok) toast(plural(entries.length, 'item exportado', 'itens exportados'));
};
ACT['cat-new'] = () => openSheet('Nova categoria', `<form data-f="cat">${fSelect('type', 'Para', [{ v: 'exp', l: 'Despesas' }, { v: 'inc', l: 'Receitas' }, { v: 'evt', l: 'Agenda e tarefas' }], 'exp')}${fText('name', 'Nome', '', { a: { required: true, maxlength: 30 } })}<div class="lbl2">Cor (agenda)</div><div class="days">${PALETTE.map((c, i) => `<label><input type="radio" name="color" value="${c}"${i === 0 ? ' checked' : ''}><span style="background:${c};border-color:${c}"></span></label>`).join('')}</div>${formActions('Criar categoria')}</form>`, { focus: 'input[name=name]' });
FORMS.cat = (v, f) => {
  if (!v.name) return fieldError(f, 'name', 'Dê um nome'); const s = settings(); const cats = clone(s.cats); const id = 'c_' + slug(v.name).replace(/-/g, '_') + '_' + Math.random().toString(36).slice(2, 5);
  (cats[v.type] = cats[v.type] || []).push(v.type === 'evt' ? { id, n: v.name, c: v.color || PALETTE[0] } : { id, n: v.name }); saveSettings({ cats }); closeSheet(); render(); toast('Categoria criada');
};
ACT['cat-del'] = async el => {
  const t = el.dataset.t, id = el.dataset.id; const used = t === 'evt' ? all('event').some(e => e.category === id) || all('task').some(x => x.category === id) : all('tx').some(x => x.category === id) || all('budget').some(b => b.category === id);
  if (used) return toast('Categoria em uso. Mude os registros antes de remover.');
  const ok = await ask('Remover esta categoria?', { ok: 'Remover', danger: true }); if (!ok) return; const cats = clone(settings().cats); cats[t] = (cats[t] || []).filter(c => c.id !== id); saveSettings({ cats }); render();
};
ACT['tax-reset'] = async () => { const ok = await ask('Voltar às tabelas de 2026 que vêm com o app?', { ok: 'Restaurar' }); if (!ok) return; saveSettings({ tax: null }); render(); toast('Tabelas restauradas'); };
ACT['tax-edit'] = () => {
  const T = settings().tax;
  openSheet('Tabelas do salário líquido', `<form data-f="tax">${fNum('ano', 'Ano de referência', T.ano || 2026)}<div class="lbl2">INSS (faixas progressivas)</div>${T.inss.map((f, i) => row2(fNum('inss_ate_' + i, 'Até (R$)', f.ate), fNum('inss_aliq_' + i, 'Alíquota', f.aliq, { suf: '%' }))).join('')}<div class="lbl2">IRRF (base de cálculo mensal)</div>${T.ir.map((f, i) => `<div class="row3">${fNum('ir_ate_' + i, 'Até (R$)', f.ate, { ph: 'acima' })}${fNum('ir_aliq_' + i, 'Alíquota', f.aliq, { suf: '%' })}${fNum('ir_ded_' + i, 'Deduzir (R$)', f.ded)}</div>`).join('')}${row2(fNum('dep', 'Dedução por dependente', T.dep), fNum('simplificado', 'Desconto simplificado', T.simplificado))}<div class="lbl2">Redução mensal (Lei 15.270/2025)</div>${row2(fNum('lim1', 'Zera até (R$)', T.red.lim1), fNum('max1', 'Redução máxima', T.red.max1))}${row2(fNum('lim2', 'Reduz até (R$)', T.red.lim2), fNum('a', 'Constante (R$)', T.red.a))}${fNum('b', 'Fator sobre a renda', T.red.b)}${formActions('Salvar tabelas')}</form>`);
};
FORMS.tax = (v, f) => {
  const T = clone(settings().tax); const n = k => parseNum(v[k]);
  T.ano = Math.round(n('ano') || T.ano);
  T.inss = T.inss.map((x, i) => ({ ate: n('inss_ate_' + i), aliq: n('inss_aliq_' + i) }));
  T.ir = T.ir.map((x, i) => ({ ate: i === T.ir.length - 1 ? null : n('ir_ate_' + i), aliq: n('ir_aliq_' + i), ded: n('ir_ded_' + i) || 0 }));
  T.dep = n('dep'); T.simplificado = n('simplificado'); T.red = { lim1: n('lim1'), max1: n('max1'), lim2: n('lim2'), a: n('a'), b: n('b') };
  const bad = T.inss.some(x => !(x.ate > 0) || x.aliq == null) || T.ir.some(x => x.aliq == null) || [T.dep, T.simplificado, T.red.lim1, T.red.max1, T.red.lim2, T.red.a, T.red.b].some(x => x == null);
  if (bad) return toast('Preencha todos os campos com números');
  for (let i = 1; i < T.inss.length; i++) if (T.inss[i].ate <= T.inss[i - 1].ate) return toast('As faixas do INSS devem ser crescentes');
  saveSettings({ tax: T }); closeSheet(); render(); toast('Tabelas salvas');
};
ACT.backup = () => saveFile('lifeos-backup-' + todayKey() + '.json', JSON.stringify(Store.exportObj(), null, 1), 'application/json');
CHG.import = async el => {
  const file = el.files && el.files[0]; el.value = ''; if (!file) return;
  if (file.size > 30 * 1024 * 1024) return toast('Arquivo grande demais');
  let o; try { o = JSON.parse(await file.text()); } catch (e) { return toast('Arquivo inválido: não é um backup do LIFE OS'); }
  if (!o || o.app !== 'LIFE OS' || !o.data || typeof o.data !== 'object') return toast('Arquivo inválido: não é um backup do LIFE OS');
  let n = 0; const recs = []; for (const k of KINDS) { const arr = o.data[k]; if (!Array.isArray(arr)) continue; for (const r of arr) { if (r && typeof r === 'object' && typeof r.id === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(r.id)) { recs.push([k, r]); n++; } } }
  if (!n) return toast('O backup está vazio');
  const v = await ask('Encontrados ' + n + ' registros de ' + (o.exportedAt ? fmtDate(keyOfDate(new Date(o.exportedAt))) : 'data desconhecida') + '. Como importar?', { title: 'Importar backup', choices: [{ v: 'merge', l: 'Juntar com os dados atuais' }, { v: 'replace', l: 'Substituir tudo', danger: true }] }); if (!v) return;
  if (v === 'replace') { await Store.backend.wipe(); Store.apply(new Map(), false); }
  for (const [k, r] of recs) Store.put(k, r);
  render(); toast(n + ' registros importados');
};
ACT['demo-load'] = async () => { const ok = await ask('Adiciona exemplos de compromissos, finanças, metas e estudos para você explorar. Eles podem ser removidos depois.', { title: 'Carregar exemplos?', ok: 'Carregar' }); if (!ok) return; seedDemo(); saveSettings({ demo: true }); render(); toast('Exemplos carregados'); };
ACT['demo-clear'] = async () => {
  const ok = await ask('Somente os registros de exemplo serão apagados. O que você criou continua.', { title: 'Remover exemplos?', ok: 'Remover', danger: true }); if (!ok) return;
  let n = 0; for (const k of KINDS) for (const r of all(k).slice()) if (r.demo) { Store.del(k, r.id); n++; }
  saveSettings({ demo: false }); render(); toast(plural(n, 'exemplo removido', 'exemplos removidos'));
};
ACT.wipe = async () => {
  const ok = await ask('Isto apaga agenda, finanças, tarefas, metas, estudos e hábitos. Não dá para desfazer. Exporte um backup antes se quiser guardar algo.\n\nDigite APAGAR para confirmar.', { title: 'Apagar todos os dados?', ok: 'Apagar tudo', danger: true, input: 'APAGAR', expect: 'APAGAR' }); if (!ok) return;
  try { await Store.backend.wipe(); } catch (e) { /* segue */ }
  Store.apply(new Map(), false); setTimer(null); try { localStorage.removeItem('lifeos-fired'); } catch (e) { /* ok */ }
  UI.chat = []; render(); toast('Dados apagados');
};
ACT['ai-log'] = () => {
  const log = (getRec('ailog', 'main') || {}).entries || [];
  openSheet('Ações do assistente', log.length ? '<div class="list">' + log.map(e => `<div class="item"><span class="t"><b>${esc(e.desc)}</b><small>${esc(new Date(e.ts).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }))}${e.undone ? ' · desfeita' : ''}</small></span>${e.undone ? '' : `<button type="button" class="btn sm soft" data-a="ai-undo" data-id="${esc(e.id)}">Desfazer</button>`}</div>`).join('') + '</div>' : empty('sparkle', 'Nenhuma ação ainda', 'Quando o assistente criar ou alterar algo com sua confirmação, fica registrado aqui.'));
};

/* --- assistant.js --- */
/* ===== LIFE OS · Assistente: IA do Claude com ferramentas controladas, ou modo local sem IA ===== */
UI.chat = []; UI.aiBusy = false; UI.aiCtl = null; UI.aiOff = false;
const AI_SUGG = ['Quais são meus compromissos desta semana?', 'Quanto gastei com transporte neste mês?', 'Quanto posso guardar sem ultrapassar meu orçamento?', 'Quais tarefas estão atrasadas?', 'Quais horários livres tenho na quinta-feira?', 'Como está o progresso das minhas metas?', 'Monte um planejamento semanal com meus compromissos e prioridades.'];
function aiMode() { return CAP.sample && !UI.aiOff ? 'ia' : 'local'; }
VIEWS.assistente = {
  title: () => 'Assistente',
  render() {
    const ia = aiMode() === 'ia';
    let h = `<div class="toolbar"><span class="pill">${ico(ia ? 'sparkle' : 'calc')} ${ia ? 'IA do Claude' : 'Assistente local (sem IA)'}</span><span class="fill"></span>${UI.chat.length ? '<button type="button" class="btn sm ghost" data-a="chat-clear">Limpar conversa</button>' : ''}</div>`;
    h += '<div class="chat" id="chat" aria-live="polite">';
    if (!UI.chat.length) h += `<div class="msg ai"><span class="who">Assistente</span>Oi${firstName() ? ', ' + esc(firstName()) : ''}. Pergunto direto nos seus dados: agenda, finanças, tarefas, metas, hábitos e estudos. ${ia ? 'Para criar ou mudar algo, eu mostro a ação e você confirma.' : 'Nesta versão eu respondo com os cálculos do próprio app, sem enviar nada para fora do aparelho.'}</div><div class="sugg">${AI_SUGG.map(q => `<button type="button" data-a="ask-ai" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>`;
    for (let i = 0; i < UI.chat.length; i++) h += chatItem(UI.chat[i], i);
    h += '</div>';
    h += `<form data-f="chat" class="composer"><label class="sr" for="chat-in">Mensagem</label><textarea id="chat-in" name="q" rows="1" maxlength="2000" placeholder="Pergunte algo…" ${UI.aiBusy ? 'disabled' : ''}></textarea>${UI.aiBusy ? `<button type="button" class="btn" data-a="chat-stop" aria-label="Parar">${ico('stop')}</button>` : `<button type="submit" class="btn primary" aria-label="Enviar">${ico('send')}</button>`}</form>`;
    if (ia) h += '<p class="hint" style="margin-top:4px">As respostas usam sua conta Claude. O assistente consulta só o necessário e nunca altera nada sem você confirmar.</p>';
    return h;
  },
  after() {
    const c = $('#chat'); if (c) window.scrollTo(0, document.body.scrollHeight);
    if (UI.pendingAsk && !UI.aiBusy) { const q = UI.pendingAsk; UI.pendingAsk = null; askAssistant(q); }
  }
};
function chatItem(m, i) {
  if (m.kind === 'prop') {
    const p = m.prop; const st = p.status;
    return `<div class="prop"><b>${esc(propTitle(p))}</b><p>${esc(propText(p))}</p>${st === 'pendente' ? `<div class="btns"><button type="button" class="btn sm primary" data-a="prop-ok" data-i="${i}">Confirmar</button><button type="button" class="btn sm" data-a="prop-no" data-i="${i}">Cancelar</button></div>` : st === 'feito' ? `<div class="btns"><span class="tag grow">Feito</span><button type="button" class="btn sm ghost" data-a="ai-undo" data-id="${esc(p.logId || '')}">Desfazer</button></div>` : `<span class="tag">${st === 'desfeito' ? 'Desfeito' : 'Cancelado'}</span>`}</div>`;
  }
  return `<div class="msg ${m.role === 'user' ? 'me' : 'ai'}${m.err ? ' err' : ''}"${m.live ? ' data-live' : ''}>${m.role === 'user' ? '' : '<span class="who">' + (m.local ? 'Assistente local' : 'Assistente') + '</span>'}${esc(m.text || (m.live ? 'Pensando…' : ''))}</div>`;
}
ACT['chat-clear'] = () => { if (UI.aiCtl) UI.aiCtl.abort(); UI.chat = []; render(); };
ACT['chat-stop'] = () => { if (UI.aiCtl) UI.aiCtl.abort(); };
FORMS.chat = (v, f) => { const q = (v.q || '').trim(); if (!q || UI.aiBusy) return; askAssistant(q); };
document.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && e.target && e.target.id === 'chat-in' && !e.isComposing) { e.preventDefault(); const f = e.target.form; if (f) f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true })); } });

async function askAssistant(q) {
  if (UI.route !== 'assistente') { UI.pendingAsk = q; return go('assistente'); }
  UI.chat.push({ role: 'user', text: q });
  if (aiMode() === 'local') { const n0 = UI.chat.length; const ans = localAnswer(q); UI.chat.splice(n0, 0, { role: 'assistant', text: ans, local: true }); render(); return; }
  const msg = { role: 'assistant', text: '', live: true }; UI.chat.push(msg); UI.aiBusy = true; render();
  const ctl = new AbortController(); UI.aiCtl = ctl;
  const paint = () => { const el = $('[data-live]'); if (el) { el.lastChild.textContent = msg.text; window.scrollTo(0, document.body.scrollHeight); } };
  try {
    const lim = await CAP.sample.limits().catch(() => null); const useTools = !!(lim && lim.tools);
    const turns = buildTurns(useTools);
    const opts = { signal: ctl.signal, onText: ({ text }) => { msg.text = text; paint(); }, modelTier: settings().aiTier === 'default' ? 'default' : 'quick' };
    if (useTools) opts.tools = aiTools(); else opts.cache = false;
    const r = await CAP.sample(turns, opts);
    msg.text = r.text + (r.truncated ? '\n\n(Resposta cortada por tamanho. Peça algo mais específico.)' : '');
  } catch (e) {
    const c = e && e.code; msg.text = (e && e.text) || '';
    const M = { cancelled: '', rate_limited: 'Limite de uso do Claude atingido agora. Tente de novo mais tarde.', session_expired: 'Sua sessão no Claude expirou. Entre de novo e volte aqui.', refused: 'O Claude não respondeu a esse pedido. Tente reformular.', empty_completion: 'Não veio resposta. Tente perguntar de outro jeito.', upstream_error: 'Falha de conexão com o Claude. Tente de novo.', prompt_too_large: 'Pergunta ou dados grandes demais. Tente algo mais específico.' };
    if (['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed', 'tools_unavailable'].includes(c)) {
      UI.aiOff = true; msg.text = 'A IA não está liberada aqui, então passei para o assistente local (sem IA).\n\n' + localAnswer(UI.chat[UI.chat.length - 2].text); msg.local = true;
    } else if (c !== 'cancelled') { msg.err = !msg.text; msg.text = (msg.text ? msg.text + '\n\n' : '') + (M[c] || 'Algo deu errado. Tente de novo.'); }
    else if (!msg.text) msg.text = '(interrompido)';
  } finally { msg.live = false; UI.aiBusy = false; UI.aiCtl = null; render(); const t = $('#chat-in'); if (t && window.matchMedia && matchMedia('(min-width: 900px)').matches) t.focus(); }
}
function aiRules() {
  const s = settings(), today = todayKey(); const d = new Date();
  return `Você é o assistente do LIFE OS, o app pessoal de organização de ${s.name || 'um usuário'}. Agora: ${fmtLong(today)}, ${fmtDate(today)}, ${pad2(d.getHours())}:${pad2(d.getMinutes())} (horário de Brasília).
Regras obrigatórias:
• Português do Brasil, direto e curto. Datas DD/MM/AAAA, dinheiro em R$. Sem markdown pesado: frases curtas e listas com "•".
• Use só os dados do resumo abaixo ou das ferramentas. Nunca invente compromissos, lançamentos, prazos ou preferências. Se faltar dado, diga o que falta e peça só o necessário.
• Quando misturar tipos de informação, marque: [Dado cadastrado], [Cálculo do sistema] (números que vêm das ferramentas), [Estimativa] e [Sugestão].
• Não faça contas financeiras de cabeça quando uma ferramenta traz o número pronto.
• Para criar, alterar ou concluir algo, chame propor_acao. O usuário confirma na tela; nunca diga que já foi feito.
• Não dê diagnóstico médico, aconselhamento jurídico individual nem recomendação de investimento como profissional; pode explicar conceitos gerais.
Resumo atual do app:
${contextSummary()}`;
}
function buildTurns(withTools) {
  const hist = UI.chat.filter(m => m.kind !== 'prop' && !m.live && (m.role === 'user' || m.text)).slice(-12).map(m => ({ role: m.role === 'user' ? 'user' : 'assistant', content: String(m.text || '').slice(0, 4000) }));
  while (hist.length && hist[0].role !== 'user') hist.shift();
  const rules = aiRules() + (withTools ? '' : '\n\nDados extras (sem ferramentas nesta sessão):\n' + JSON.stringify(extraContext()).slice(0, 12000));
  return [{ role: 'user', content: rules }].concat(hist.length ? hist : [{ role: 'user', content: '(sem pergunta)' }]);
}
function contextSummary() {
  const today = todayKey(), mk = monthKey(today), s = monthSummary(mk), cap = savingsCapacity(mk);
  const ag = agendaItems(today, today).filter(i => i.endDate >= today).map(i => '  • ' + (i.allDay || i.start == null ? 'dia todo' : fmtMin(i.start)) + ' ' + i.title + (i.done ? ' (concluído)' : ''));
  const late = all('task').filter(t => t.status !== 'done' && t.due && t.due < today);
  const habs = all('habit').filter(h => !h.archived && habitScheduledOn(h, today));
  return [`Agenda de hoje (${ag.length}):`, ...(ag.length ? ag.slice(0, 15) : ['  • nada']),
    `Tarefas: ${all('task').filter(t => t.status !== 'done').length} abertas, ${late.length} atrasadas, ${all('task').filter(t => t.status !== 'done' && t.due === today).length} para hoje.`,
    `Finanças de ${fmtMonth(mk)} [Cálculo do sistema]: receitas ${money(s.inc)} (recebido ${money(s.incPaid)}), despesas ${money(s.exp)} (pago ${money(s.expPaid)}, vencido ${money(s.expOverdue)}), saldo previsto ${money(s.balance)}, pode guardar ${money(cap.free)}.`,
    `Hábitos de hoje: ${habs.filter(h => habitDone(h, today)).length} de ${habs.length} feitos.`,
    `Metas ativas: ${all('goal').filter(g => g.status !== 'concluida').length}. Disciplinas: ${all('subject').length}. Provas/entregas nos próximos 14 dias: ${all('exam').filter(e => e.date >= today && e.date <= addDays(today, 14) && e.grade == null).length}.`].join('\n');
}
function extraContext() { const today = todayKey(); return { agenda_7_dias: T_agenda({ inicio: today, fim: addDays(today, 6) }), tarefas_abertas: T_tasks({ filtro: 'abertas' }), financas: T_fin({ mes: monthKey(today) }), metas: T_goals() }; }

/* ----- ferramentas (somente leitura, com resultado pequeno) ----- */
function clampRange(a, b) { const today = todayKey(); a = isKey(a) ? a : today; b = isKey(b) ? b : a; if (b < a) [a, b] = [b, a]; if (diffDays(a, b) > 31) b = addDays(a, 31); return [a, b]; }
function T_agenda(i) { const [a, b] = clampRange(String(i.inicio || ''), String(i.fim || '')); const it = markConflicts(agendaItems(a, b).slice()); return { periodo: fmtDate(a) + ' a ' + fmtDate(b), itens: it.slice(0, 90).map(x => ({ data: fmtDate(x.date), inicio: x.allDay || x.start == null ? 'dia todo' : fmtMin(x.start), fim: x.end != null && !x.allDay ? fmtMin(x.end) : null, titulo: x.title, tipo: { event: 'compromisso', task: 'tarefa', bill: 'conta a pagar', invoice: 'fatura', exam: 'prova/entrega', interview: 'entrevista' }[x.type], valor: x.amount != null ? money(x.amount) : undefined, local: x.loc || undefined, concluido: !!x.done, conflito_com: x.conflict || undefined })), total: it.length }; }
function T_free(i) { const d = isKey(String(i.data || '')) ? String(i.data) : todayKey(); const dur = clamp(Math.round(+i.duracao_min || 30), 5, 600); const s = settings(); return { data: fmtDate(d), dia_util_configurado: s.dayStart + '–' + s.dayEnd, livres: freeSlots(d, null, null, dur).map(r => fmtMin(r[0]) + '–' + fmtMin(r[1])) }; }
function T_fin(i) {
  const mk = /^\d{4}-\d{2}$/.test(String(i.mes || '')) ? String(i.mes) : monthKey(todayKey()); const s = monthSummary(mk), cap = savingsCapacity(mk);
  const buds = {}; for (const b of budgetStatus(mk)) buds[b.cat] = b;
  return { mes: fmtMonth(mk), fonte: 'Cálculo do sistema', receitas: money(s.inc), recebido: money(s.incPaid), despesas: money(s.exp), pago: money(s.expPaid), a_pagar: money(s.expPending), vencido: money(s.expOverdue), saldo_previsto: money(s.balance), saldo_realizado: money(s.balancePaid), despesas_fixas: money(s.fixed), despesas_variaveis: money(s.variable), cartao: money(s.card), pode_guardar_sem_estourar_orcamento: money(cap.free), regra_pode_guardar: 'receitas − despesas lançadas − saldo restante dos limites de orçamento',
    por_categoria: Object.keys(s.byCat).sort((a, b) => s.byCat[b] - s.byCat[a]).map(k => ({ categoria: catName('exp', k), total: money(s.byCat[k]), limite: buds[k] ? money(buds[k].limit) : undefined, usado: buds[k] ? fmtPct(buds[k].pct * 100) : undefined })),
    faturas: cards().map(c => { const inv = cardInvoice(c, mk); return { cartao: c.name, total: money(inv.total), vence: fmtDate(inv.due), situacao: inv.status }; }) };
}
function T_tx(i) {
  const mk = /^\d{4}-\d{2}$/.test(String(i.mes || '')) ? String(i.mes) : monthKey(todayKey()); const q = norm(i.categoria || ''); let l = txForMonth(mk);
  if (i.tipo === 'receita' || i.tipo === 'despesa') l = l.filter(t => t.type === i.tipo);
  if (q) l = l.filter(t => norm(catName(t.type === 'receita' ? 'inc' : 'exp', t.category) + ' ' + t.category + ' ' + (t.desc || '')).includes(q));
  return { mes: fmtMonth(mk), quantidade: l.length, total: money(sum(l, t => t.amount)), lancamentos: l.slice(0, 60).map(t => ({ data: fmtDate(t.date), descricao: t.desc || '', categoria: catName(t.type === 'receita' ? 'inc' : 'exp', t.category), tipo: t.type, valor: money(t.amount), situacao: txPaid(t) ? 'pago' : 'pendente', cartao: t.cardId ? payLabel(t) : undefined })) };
}
function T_tasks(i) {
  const today = todayKey(), f = String(i.filtro || 'abertas'); let l = all('task').filter(t => t.status !== 'done');
  if (f === 'atrasadas') l = l.filter(t => t.due && t.due < today); else if (f === 'hoje') l = l.filter(t => t.due === today); else if (f === 'semana') l = l.filter(t => t.due && t.due >= today && t.due <= addDays(today, 7));
  else if (f === 'concluidas_recentes') l = all('task').filter(t => t.status === 'done').sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0)).slice(0, 20);
  return { filtro: f, tarefas: l.sort(taskSort).slice(0, 60).map(t => ({ id: t.id, titulo: t.title, prazo: t.due ? fmtDate(t.due) : null, prioridade: t.priority, situacao: t.status, projeto: t.projectId ? (getRec('project', t.projectId) || {}).name : undefined, horario_reservado: t.sched && t.sched.date ? fmtDate(t.sched.date) + ' ' + t.sched.start : undefined })) };
}
function T_goals() { const today = todayKey(); return { metas: all('goal').map(g => { const p = goalPace(g, today), v = goalViability(g, today); return { titulo: g.title, tipo: GOAL_CATS[g.category], atual: fmtGoalVal(goalCurrent(g), g.unit), alvo: fmtGoalVal(+g.target, g.unit), progresso: fmtPct(p.pct * 100), situacao: GOAL_STATE[p.state], prazo: g.deadline ? fmtDate(g.deadline) : null, necessario_por_mes: v ? reais(v.need) : undefined, sobra_media_mensal_estimada: v && v.avg != null ? reais(v.avg) : undefined }; }) }; }
function T_habits(i) { const d = isKey(String(i.data || '')) ? String(i.data) : todayKey(); return { data: fmtDate(d), habitos: all('habit').filter(h => !h.archived).map(h => ({ titulo: h.title, programado: habitScheduledOn(h, d), feito: habitDone(h, d), sequencia: habitStreak(h, d).n, frequencia: freqLabel(h), ultimos_30_dias: fmtPct(habitRate(h, d, 30) * 100) })) }; }
function T_study() { const today = todayKey(), ws = startOfWeek(today, settings().weekStart); return { semana: { inicio: fmtDate(ws), minutos_total: studyMinutes('', ws, today) }, disciplinas: all('subject').map(s => ({ nome: s.name, minutos_semana: studyMinutes(s.id, ws, today), meta_semanal_min: s.weeklyGoal || 0, conteudos: (s.topics || []).filter(t => t.done).length + '/' + (s.topics || []).length, media: subjectAvg(s.id) })), provas: all('exam').filter(e => e.date >= today && e.grade == null).sort((a, b) => a.date < b.date ? -1 : 1).slice(0, 10).map(e => ({ titulo: e.title, data: fmtDate(e.date), tipo: EXAM_TYPES[e.type] })), revisoes_pendentes: reviewsDue(today).length, oportunidades: all('opp').map(o => ({ titulo: o.title, empresa: o.org, etapa: OPP_STAGES[o.stage || 'interesse'] })) }; }
function T_plan() { return weekPlan(todayKey()); }
function aiTools() {
  const str = d => ({ type: 'string', description: d });
  return [
    { name: 'consultar_agenda', description: 'Lista compromissos, tarefas com prazo, contas, faturas, provas e entrevistas entre duas datas (máx. 31 dias), com conflitos de horário.', inputSchema: { type: 'object', properties: { inicio: str('AAAA-MM-DD'), fim: str('AAAA-MM-DD') }, required: ['inicio', 'fim'] }, execute: T_agenda },
    { name: 'horarios_livres', description: 'Horários livres de um dia dentro do período do dia configurado pelo usuário.', inputSchema: { type: 'object', properties: { data: str('AAAA-MM-DD'), duracao_min: { type: 'number', description: 'duração mínima em minutos' } }, required: ['data'] }, execute: T_free },
    { name: 'resumo_financeiro', description: 'Totais do mês calculados pelo app: receitas, despesas, saldo, vencidos, por categoria com limites, faturas e quanto dá para guardar.', inputSchema: { type: 'object', properties: { mes: str('AAAA-MM') } }, execute: T_fin },
    { name: 'lancamentos', description: 'Lançamentos de um mês, filtráveis por categoria (texto) e tipo (receita/despesa), com total calculado.', inputSchema: { type: 'object', properties: { mes: str('AAAA-MM'), categoria: str('ex.: transporte'), tipo: str('receita ou despesa') } }, execute: T_tx },
    { name: 'tarefas', description: 'Tarefas por filtro: atrasadas, hoje, semana, abertas ou concluidas_recentes. Traz id para concluir.', inputSchema: { type: 'object', properties: { filtro: str('atrasadas | hoje | semana | abertas | concluidas_recentes') } }, execute: T_tasks },
    { name: 'metas', description: 'Metas com progresso, situação do ritmo e, para metas em R$, quanto falta por mês e a sobra média estimada.', execute: T_goals },
    { name: 'habitos', description: 'Hábitos de um dia: se estão programados, feitos e a sequência atual.', inputSchema: { type: 'object', properties: { data: str('AAAA-MM-DD') } }, execute: T_habits },
    { name: 'estudos_e_carreira', description: 'Minutos estudados na semana por disciplina, próximas provas, revisões pendentes e oportunidades de carreira.', execute: T_study },
    { name: 'plano_semana', description: 'Sugestão calculada pelo app: encaixa tarefas abertas (por prazo e prioridade) nos horários livres dos próximos 7 dias.', execute: T_plan },
    { name: 'propor_acao', description: 'Mostra ao usuário uma ação para ele confirmar: criar_tarefa {titulo, prazo?, prioridade?}, criar_compromisso {titulo, data, inicio?, fim?, local?}, criar_despesa ou criar_receita {valor (número em reais), descricao, categoria?, data?, pago?}, concluir_tarefa {id}, criar_nota {texto}, reservar_plano {} (aplica o plano_semana). Nada muda sem o clique do usuário.', inputSchema: { type: 'object', properties: { acao: str('criar_tarefa | criar_compromisso | criar_despesa | criar_receita | concluir_tarefa | criar_nota | reservar_plano'), dados: { type: 'object' } }, required: ['acao'] }, execute: input => addProposal(String(input.acao || ''), input.dados || {}) }
  ];
}

/* ----- propostas de ação (sempre com confirmação e desfazer) ----- */
function addProposal(acao, d) {
  const today = todayKey(); const p = { id: uid(), acao, status: 'pendente', dados: {} }; const D = p.dados;
  const S = x => String(x == null ? '' : x).trim().slice(0, 160);
  if (acao === 'criar_tarefa') { D.titulo = S(d.titulo); if (!D.titulo) throw new Error('titulo obrigatório'); D.prazo = isKey(S(d.prazo)) ? S(d.prazo) : ''; D.prioridade = ['alta', 'media', 'baixa'].includes(d.prioridade) ? d.prioridade : 'media'; D.notas = S(d.notas); }
  else if (acao === 'criar_compromisso') { D.titulo = S(d.titulo); D.data = S(d.data); if (!D.titulo || !isKey(D.data)) throw new Error('titulo e data (AAAA-MM-DD) obrigatórios'); D.inicio = tmin(S(d.inicio)) != null ? S(d.inicio) : ''; D.fim = tmin(S(d.fim)) != null ? S(d.fim) : ''; D.local = S(d.local); }
  else if (acao === 'criar_despesa' || acao === 'criar_receita') { const v = typeof d.valor === 'number' ? d.valor : parseNum(d.valor); if (!(v > 0)) throw new Error('valor positivo obrigatório'); D.valor = Math.round(v * 100); D.descricao = S(d.descricao); const type = acao === 'criar_despesa' ? 'exp' : 'inc'; const q = norm(d.categoria); const c = catList(type).find(x => norm(x.n).includes(q) || x.id === q); D.categoria = (q && c) ? c.id : (type === 'exp' ? 'outros' : 'outros'); D.data = isKey(S(d.data)) ? S(d.data) : today; D.pago = !!d.pago; }
  else if (acao === 'concluir_tarefa') { const t = getRec('task', S(d.id)) || all('task').find(x => x.status !== 'done' && norm(x.title) === norm(d.titulo)); if (!t) throw new Error('tarefa não encontrada; use o id retornado pela ferramenta tarefas'); D.id = t.id; D.titulo = t.title; }
  else if (acao === 'criar_nota') { D.texto = String(d.texto || '').slice(0, 4000); if (!D.texto.trim()) throw new Error('texto obrigatório'); }
  else if (acao === 'reservar_plano') { const pl = weekPlan(today); if (!pl.reservas.length) throw new Error('não há tarefas para encaixar'); D.reservas = pl.reservas; }
  else throw new Error('ação desconhecida');
  UI.chat.push({ kind: 'prop', prop: p }); if (UI.route === 'assistente') scheduleRender(false);
  return 'Proposta mostrada ao usuário para confirmação. Ainda não foi feita; não diga que foi.';
}
function propTitle(p) { return { criar_tarefa: 'Criar tarefa', criar_compromisso: 'Criar compromisso', criar_despesa: 'Lançar despesa', criar_receita: 'Lançar receita', concluir_tarefa: 'Concluir tarefa', criar_nota: 'Guardar nota', reservar_plano: 'Reservar horários para tarefas' }[p.acao] || 'Ação'; }
function propText(p) {
  const d = p.dados;
  switch (p.acao) {
    case 'criar_tarefa': return d.titulo + (d.prazo ? ' · prazo ' + fmtDate(d.prazo) : '') + ' · prioridade ' + (PRIOS[d.prioridade] || '').toLowerCase();
    case 'criar_compromisso': return d.titulo + ' · ' + fmtDate(d.data) + (d.inicio ? ' ' + d.inicio + (d.fim ? '–' + d.fim : '') : ' (dia inteiro)') + (d.local ? ' · ' + d.local : '');
    case 'criar_despesa': case 'criar_receita': return money(d.valor) + ' · ' + (d.descricao || catName(p.acao === 'criar_despesa' ? 'exp' : 'inc', d.categoria)) + ' · ' + fmtDate(d.data) + (d.pago ? ' · já pago' : ' · pendente');
    case 'concluir_tarefa': return d.titulo;
    case 'criar_nota': return d.texto.slice(0, 200);
    case 'reservar_plano': return d.reservas.map(r => '• ' + fmtDM(r.date) + ' ' + r.start + '–' + r.end + ': ' + r.title).join('\n');
  }
  return '';
}
function aiLogAdd(desc, ops) { const L = clone(getRec('ailog', 'main')) || { id: 'main', entries: [] }; const e = { id: uid(), ts: Date.now(), desc, ops }; L.entries = [e].concat(L.entries || []).slice(0, 100); Store.put('ailog', L); return e.id; }
ACT['prop-ok'] = el => {
  const m = UI.chat[+el.dataset.i]; if (!m || !m.prop || m.prop.status !== 'pendente') return; const p = m.prop, d = p.dados; const ops = [];
  const put = (kind, rec) => { const before = rec.id ? clone(getRec(kind, rec.id)) : null; const saved = Store.put(kind, rec); ops.push({ kind, id: saved.id, before }); return saved; };
  if (p.acao === 'criar_tarefa') put('task', { title: d.titulo, due: d.prazo, priority: d.prioridade, notes: d.notas, status: 'todo', category: 'pessoal' });
  else if (p.acao === 'criar_compromisso') { const s = tmin(d.inicio); put('event', { title: d.titulo, date: d.data, endDate: d.data, allDay: s == null, startTime: d.inicio, endTime: d.fim || (s != null ? fmtMin(Math.min(s + 60, 1439)) : ''), location: d.local, category: 'pessoal', color: catColor('pessoal'), priority: 'media', reminders: [settings().defaultReminder] }); }
  else if (p.acao === 'criar_despesa' || p.acao === 'criar_receita') put('tx', { type: p.acao === 'criar_despesa' ? 'despesa' : 'receita', amount: d.valor, desc: d.descricao, category: d.categoria, date: d.data, status: d.pago ? 'pago' : 'pendente', paidDate: d.pago ? d.data : null, accountId: accounts()[0] ? accounts()[0].id : '' });
  else if (p.acao === 'concluir_tarefa') { const t = clone(getRec('task', d.id)); if (!t) return toast('Tarefa não existe mais'); t.status = 'done'; t.completedAt = Date.now(); put('task', t); }
  else if (p.acao === 'criar_nota') put('note', { text: d.texto, inbox: true });
  else if (p.acao === 'reservar_plano') for (const r of d.reservas) { const t = clone(getRec('task', r.id)); if (t) { t.sched = { date: r.date, start: r.start, end: r.end }; put('task', t); } }
  p.logId = aiLogAdd(propTitle(p) + ': ' + propText(p).split('\n')[0].slice(0, 90), ops); p.status = 'feito'; render(); toast('Feito');
};
ACT['prop-no'] = el => { const m = UI.chat[+el.dataset.i]; if (m && m.prop) m.prop.status = 'cancelado'; render(); };
ACT['ai-undo'] = el => {
  const L = clone(getRec('ailog', 'main')); if (!L) return; const e = (L.entries || []).find(x => x.id === el.dataset.id); if (!e || e.undone) return;
  for (const op of e.ops.slice().reverse()) { if (op.before) Store.put(op.kind, op.before); else Store.del(op.kind, op.id); }
  e.undone = true; Store.put('ailog', L); for (const m of UI.chat) if (m.prop && m.prop.logId === e.id) m.prop.status = 'desfeito';
  if (topSheet()) { closeSheet(); ACT['ai-log'](); } render(); toast('Ação desfeita');
};

/* ----- plano semanal (cálculo do app) ----- */
function weekPlan(today) {
  const s = settings(); const nm = nowMin(); const days = []; for (let i = 0; i < 7; i++) { const d = addDays(today, i); let fr = freeSlots(d, i === 0 ? Math.max(tmin(s.dayStart), Math.ceil((nm + 15) / 15) * 15) : tmin(s.dayStart), tmin(s.dayEnd), 30); days.push({ d, fr: fr.map(r => r.slice()) }); }
  const P = { alta: 0, media: 1, baixa: 2 };
  const tasks = all('task').filter(t => t.status !== 'done' && !(t.sched && t.sched.date >= today)).sort((a, b) => ((a.due || '9999') < (b.due || '9999') ? -1 : (a.due || '9999') > (b.due || '9999') ? 1 : (P[a.priority] ?? 1) - (P[b.priority] ?? 1))).slice(0, 10);
  const res = [], left = [];
  for (const t of tasks) {
    let placed = false; const dur = t.priority === 'alta' ? 90 : 60;
    for (const day of days) {
      if (t.due && t.due >= today && day.d > t.due) break;
      for (const r of day.fr) { const len = Math.min(dur, r[1] - r[0]); if (len >= 45 || (len >= 30 && r[1] - r[0] < 45)) { res.push({ id: t.id, title: t.title, date: day.d, start: fmtMin(r[0]), end: fmtMin(r[0] + len) }); r[0] += len + 15; placed = true; break; } }
      if (placed) break;
    }
    if (!placed) left.push(t.title);
  }
  const ag = agendaItems(today, addDays(today, 6), { money: false }).filter(i => i.type !== 'task' && !i.done);
  return { compromissos: ag.slice(0, 60).map(i => fmtDM(i.date) + ' ' + (i.allDay || i.start == null ? 'dia todo' : fmtMin(i.start)) + ' ' + i.title), reservas: res, sem_horario: left };
}

/* ----- assistente local: entende perguntas comuns e responde com os cálculos do app ----- */
const WD = { domingo: 0, segunda: 1, terca: 2, quarta: 3, quinta: 4, sexta: 5, sabado: 6 };
function parseDay(n, today) {
  if (/\bdepois de amanha\b/.test(n)) return addDays(today, 2); if (/\bamanha\b/.test(n)) return addDays(today, 1); if (/\bontem\b/.test(n)) return addDays(today, -1); if (/\bhoje\b/.test(n)) return today;
  for (const k in WD) if (n.includes(k)) { const diff = (WD[k] - weekday(today) + 7) % 7; return addDays(today, diff); }
  const m = /\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/.exec(n); if (m) { let y = m[3] ? +m[3] : +today.slice(0, 4); if (y < 100) y += 2000; const k = ymd(y, +m[2], +m[1]); if (isKey(k) && +m[2] <= 12 && +m[1] <= dim(y, +m[2])) return k; }
  return null;
}
function localAnswer(q) {
  const n = norm(q), today = todayKey(), mk = monthKey(today); const L = [];
  const has = (...w) => w.some(x => n.includes(x));
  const listAg = (a, b) => { const it = markConflicts(agendaItems(a, b).filter(i => !i.done)); if (!it.length) return ['Nada marcado nesse período. [Dado cadastrado]']; const g = byKey(it, i => i.date); const out = []; for (const d of Object.keys(g).sort()) { out.push(dayTitle(d, today) + ':'); for (const i of g[d]) out.push('• ' + (i.allDay || i.start == null ? 'dia todo' : fmtMin(i.start)) + ' ' + i.title + (i.amount != null ? ' (' + money(i.amount) + ')' : '') + (i.conflict ? ' ⚠ conflito com ' + i.conflict.join(', ') : '')); } return out.concat(['[Dado cadastrado]']); };
  if (has('planej', 'planeja', 'organiz') && has('semana')) {
    const p = weekPlan(today); L.push('Compromissos dos próximos 7 dias [Dado cadastrado]:'); L.push(...(p.compromissos.length ? p.compromissos.map(x => '• ' + x) : ['• nenhum']));
    if (p.reservas.length) { L.push('', 'Sugestão de horários para suas tarefas, por prazo e prioridade [Sugestão]:'); L.push(...p.reservas.map(r => '• ' + fmtDM(r.date) + ' ' + r.start + '–' + r.end + ': ' + r.title)); try { addProposal('reservar_plano', {}); } catch (e) { /* sem plano */ } }
    if (p.sem_horario.length) L.push('', 'Sem espaço livre antes do prazo: ' + p.sem_horario.join(', ') + '.');
    return L.join('\n');
  }
  if (has('livre', 'disponivel', 'vago', 'folga')) { const d = parseDay(n, today) || today; const f = freeSlots(d); return dayTitle(d, today) + ', horários livres entre ' + settings().dayStart + ' e ' + settings().dayEnd + ' [Cálculo do sistema]:\n' + (f.length ? f.map(r => '• ' + fmtMin(r[0]) + '–' + fmtMin(r[1])).join('\n') : '• nenhum intervalo de 30 minutos ou mais'); }
  if (has('atrasad')) { const l = all('task').filter(t => t.status !== 'done' && t.due && t.due < today).sort(taskSort); return l.length ? 'Tarefas atrasadas [Dado cadastrado]:\n' + l.map(t => '• ' + t.title + ' (venceu ' + relDay(t.due, today) + ')').join('\n') : 'Nenhuma tarefa atrasada. [Dado cadastrado]'; }
  if (has('guardar', 'poupar', 'economizar', 'sobra')) { const c = savingsCapacity(mk); return `Em ${fmtMonth(mk)} [Cálculo do sistema]:\n• Receitas previstas: ${money(c.inc)}\n• Despesas lançadas: ${money(c.exp)}\n• Ainda reservado nos limites de orçamento: ${money(c.reserved)}\n• Dá para guardar sem estourar o orçamento: ${money(c.free)}` + (c.free < 0 ? '\n\nO valor negativo indica que os gastos previstos passam da renda do mês. [Cálculo do sistema]' : ''); }
  if (has('gastei', 'gasto', 'gastos', 'despesa', 'quanto paguei')) {
    const cat = catList('exp').find(c => n.includes(norm(c.n)) || n.includes(c.id) || (c.id === 'transporte' && has('uber', 'onibus', 'transporte')) || (c.id === 'alimentacao' && has('comida', 'mercado', 'alimenta')));
    const m2 = has('mes passado') ? mkAdd(mk, -1) : mk; const s = monthSummary(m2);
    if (cat) { const l = s.list.filter(t => t.type === 'despesa' && t.category === cat.id); return `${cat.n} em ${fmtMonth(m2)}: ${money(sum(l, t => t.amount))} em ${plural(l.length, 'lançamento')} [Cálculo do sistema]` + (l.length ? '\n' + l.slice(0, 10).map(t => '• ' + fmtDM(t.date) + ' ' + (t.desc || cat.n) + ': ' + money(t.amount) + (txPaid(t) ? '' : ' (pendente)')).join('\n') : ''); }
    const cats = Object.keys(s.byCat).sort((a, b) => s.byCat[b] - s.byCat[a]);
    return `Despesas de ${fmtMonth(m2)}: ${money(s.exp)} (pago ${money(s.expPaid)}) [Cálculo do sistema]` + (cats.length ? '\nPor categoria:\n' + cats.slice(0, 8).map(k => '• ' + catName('exp', k) + ': ' + money(s.byCat[k])).join('\n') : '');
  }
  if (has('saldo', 'financ', 'dinheiro', 'receita')) { const s = monthSummary(mk); return `${cap(fmtMonth(mk))} [Cálculo do sistema]:\n• Receitas: ${money(s.inc)} (recebido ${money(s.incPaid)})\n• Despesas: ${money(s.exp)} (pago ${money(s.expPaid)})\n• Saldo previsto: ${money(s.balance)}\n• Vencido: ${money(s.expOverdue)}`; }
  if (has('conta', 'boleto', 'fatura', 'vencer', 'vencimento')) { const b = upcomingBills(today, 15); return b.length ? 'Próximos vencimentos [Dado cadastrado]:\n' + b.map(x => '• ' + x.title + ': ' + money(x.amount) + ' · ' + (x.late ? 'venceu ' : 'vence ') + relDay(x.due, today)).join('\n') : 'Nenhuma conta ou fatura em aberto nos próximos 15 dias. [Dado cadastrado]'; }
  if (has('meta', 'objetivo', 'progresso')) { const gs = all('goal').filter(g => g.status !== 'concluida'); return gs.length ? 'Metas [Cálculo do sistema]:\n' + gs.map(g => { const p = goalPace(g, today); return '• ' + g.title + ': ' + fmtPct(p.pct * 100) + ' (' + fmtGoalVal(goalCurrent(g), g.unit) + ' de ' + fmtGoalVal(+g.target, g.unit) + ') · ' + GOAL_STATE[p.state]; }).join('\n') : 'Você ainda não tem metas ativas. Crie uma em Metas.'; }
  if (has('habito')) { const hs = all('habit').filter(h => !h.archived && habitScheduledOn(h, today)); return hs.length ? 'Hábitos de hoje [Dado cadastrado]:\n' + hs.map(h => '• ' + (habitDone(h, today) ? '✓ ' : '○ ') + h.title + ' · sequência ' + habitStreak(h, today).n).join('\n') : 'Nenhum hábito programado para hoje.'; }
  if (has('estud', 'prova', 'revis', 'disciplina', 'materia')) { const t = T_study(); return `Estudo nesta semana: ${fmtDur(t.semana.minutos_total)} [Cálculo do sistema]\n` + t.disciplinas.map(d => '• ' + d.nome + ': ' + fmtDur(d.minutos_semana) + (d.meta_semanal_min ? ' de ' + fmtDur(d.meta_semanal_min) : '')).join('\n') + (t.provas.length ? '\nPróximas avaliações [Dado cadastrado]:\n' + t.provas.map(p => '• ' + p.data + ' ' + p.titulo).join('\n') : '') + (t.revisoes_pendentes ? '\nRevisões pendentes: ' + t.revisoes_pendentes : ''); }
  if (has('tarefa', 'fazer', 'pendencia')) { const d = parseDay(n, today); const l = all('task').filter(t => t.status !== 'done' && (has('semana') ? t.due && t.due <= addDays(today, 7) : d ? t.due === d : true)).sort(taskSort).slice(0, 15); return l.length ? 'Tarefas [Dado cadastrado]:\n' + l.map(t => '• ' + t.title + (t.due ? ' · ' + relDay(t.due, today) : '')).join('\n') : 'Nenhuma tarefa encontrada. [Dado cadastrado]'; }
  if (has('compromisso', 'agenda', 'evento', 'reuniao', 'marcado', 'semana', 'hoje', 'amanha') || parseDay(n, today)) {
    if (has('semana')) { const ws = has('proxima semana') ? addDays(startOfWeek(today, settings().weekStart), 7) : today; return listAg(ws, has('proxima semana') ? addDays(ws, 6) : addDays(startOfWeek(today, settings().weekStart), 6)).join('\n'); }
    if (has('mes')) return listAg(today, ymd(+mk.slice(0, 4), +mk.slice(5), dim(+mk.slice(0, 4), +mk.slice(5)))).join('\n');
    const d = parseDay(n, today) || today; return listAg(d, d).join('\n');
  }
  return 'Ainda não entendi essa pergunta no modo local. Experimente:\n' + AI_SUGG.slice(0, 6).map(x => '• ' + x).join('\n');
}

/* --- demo.js --- */
/* ===== LIFE OS · dados de exemplo (marcados com demo:true e removíveis) ===== */
function seedDemo() {
  const t = todayKey(), mk = monthKey(t), D = n => addDays(t, n);
  const P = (kind, r) => Store.put(kind, Object.assign(r, { demo: true }));
  const acc = P('account', { kind: 'conta', name: 'Conta corrente', sub: 'Conta corrente', initial: 180000 });
  const card = P('account', { kind: 'cartao', name: 'Cartão principal', limit: 800000, closingDay: 3, dueDay: 10, paid: {} });
  const start = mkAdd(mk, -2), rec = { freq: 'monthly', until: null };
  const sal = P('tx', { type: 'receita', amount: 420000, desc: 'Salário', category: 'salario', date: dayInMonth(start, 5), accountId: acc.id, recur: rec, skips: [], fixed: true });
  const alu = P('tx', { type: 'despesa', amount: 115000, desc: 'Aluguel', category: 'moradia', date: dayInMonth(start, 10), accountId: acc.id, recur: rec, skips: [], fixed: true });
  const net = P('tx', { type: 'despesa', amount: 9990, desc: 'Internet', category: 'moradia', date: dayInMonth(start, 20), accountId: acc.id, recur: rec, skips: [], fixed: true });
  P('tx', { type: 'despesa', amount: 3990, desc: 'Streaming', category: 'assinaturas', date: dayInMonth(start, 15), cardId: card.id, recur: rec, skips: [], fixed: true });
  for (let i = 0; i <= 2; i++) {
    const m = mkAdd(start, i); const cur = m === mk;
    for (const tp of [sal, alu, net]) { const d = dayInMonth(m, +tp.date.slice(8, 10)); if (cur && d > t) continue; const r = Object.assign({}, tp); delete r.id; delete r.createdAt; delete r.updatedAt; delete r.recur; delete r.skips; Object.assign(r, { date: d, status: 'pago', paidDate: d, fromRecur: tp.id, occ: m }); P('tx', r); }
    const v = [['Mercado', 'alimentacao', 38000 + i * 4100, 3], ['Combustível', 'combustivel', 21000 + i * 900, 7], ['Farmácia', 'saude', 6400, 12], ['Restaurante', 'alimentacao', 9800, 16], ['Uber', 'transporte', 3600 + i * 500, 18], ['Cinema', 'lazer', 5200, 22]];
    for (const x of v) { const d = dayInMonth(m, x[3]); if (cur && d > t) continue; P('tx', { type: 'despesa', amount: x[2], desc: x[0], category: x[1], date: d, accountId: x[1] === 'alimentacao' || x[1] === 'lazer' ? '' : acc.id, cardId: x[1] === 'alimentacao' || x[1] === 'lazer' ? card.id : '', status: 'pago', paidDate: d }); }
    if (!cur) { const inv = mkAdd(m, 1); if (dayInMonth(inv, 10) <= t) card.paid[inv] = { date: dayInMonth(inv, 10), accountId: acc.id, amount: 0 }; }
  }
  const g = uid(); const parts = splitInstallments(350000, 10); const pd = addMonths(t, -1);
  for (let k = 1; k <= 10; k++) P('tx', { type: 'despesa', amount: parts[k - 1], desc: 'Notebook', category: 'compras', date: pd, cardId: card.id, inst: { g, k, n: 10, total: 350000 }, fixed: true });
  P('tx', { type: 'despesa', amount: 48000, desc: 'Condomínio', category: 'moradia', date: D(2), accountId: acc.id, status: 'pendente' });
  P('tx', { type: 'despesa', amount: 15900, desc: 'Conta de luz', category: 'moradia', date: D(-1), accountId: acc.id, status: 'pendente' });
  P('tx', { type: 'receita', amount: 60000, desc: 'Trabalho extra', category: 'renda_extra', date: D(6), accountId: acc.id, status: 'pendente' });
  for (const k in card.paid) { const inv = cardInvoice(card, k); card.paid[k].amount = inv.total; } Store.put('account', card);
  P('budget', { category: 'alimentacao', limit: 60000 }); P('budget', { category: 'transporte', limit: 25000 }); P('budget', { category: 'lazer', limit: 20000 }); P('budget', { category: 'combustivel', limit: 30000 });
  const goal = P('goal', { title: 'Reserva de emergência', category: 'financeira', unit: 'R$', start: 2000, target: 15000, startDate: addMonths(t, -3), deadline: addMonths(t, 9), auto: true, priority: 'alta', status: 'ativa', entries: [{ id: uid(), date: addMonths(t, -2), value: 800, mode: 'add', ts: 1 }, { id: uid(), date: addMonths(t, -1), value: 900, mode: 'add', ts: 2 }], milestones: [{ id: uid(), title: 'Primeiros R$ 5.000', done: false }, { id: uid(), title: 'Metade do caminho', done: false }] });
  P('tx', { type: 'despesa', amount: 50000, desc: 'Aporte na reserva', category: 'investimentos', date: dayInMonth(mk, 6) <= t ? dayInMonth(mk, 6) : t, accountId: acc.id, status: 'pago', paidDate: t, goalId: goal.id });
  P('goal', { title: 'Ler 12 livros no ano', category: 'pessoal', unit: 'livros', start: 0, target: 12, startDate: t.slice(0, 4) + '-01-01', deadline: t.slice(0, 4) + '-12-31', priority: 'media', status: 'ativa', entries: [{ id: uid(), date: D(-40), value: 9, mode: 'set', ts: 1 }] });
  const proj = P('project', { name: 'Viagem de férias', description: 'Planejar a viagem de janeiro.', deadline: D(30), status: 'ativo' });
  P('task', { title: 'Enviar relatório mensal', due: D(-1), priority: 'alta', status: 'todo', category: 'trabalho' });
  P('task', { title: 'Pagar condomínio', due: D(2), priority: 'media', status: 'todo', category: 'financas' });
  P('task', { title: 'Revisar contrato de aluguel', due: t, dueTime: '18:00', priority: 'media', status: 'todo', category: 'pessoal', subtasks: [{ id: uid(), title: 'Ler cláusula de reajuste', done: true }, { id: uid(), title: 'Anotar dúvidas', done: false }] });
  P('task', { title: 'Pesquisar passagens', due: D(5), priority: 'media', status: 'todo', category: 'lazer', projectId: proj.id });
  P('task', { title: 'Reservar hospedagem', due: D(12), priority: 'alta', status: 'todo', category: 'lazer', projectId: proj.id });
  P('task', { title: 'Fazer lista do que levar', priority: 'baixa', status: 'todo', category: 'lazer', projectId: proj.id });
  P('task', { title: 'Organizar documentos', priority: 'baixa', status: 'todo', category: 'pessoal' });
  P('task', { title: 'Separar roupas para doação', priority: 'baixa', status: 'done', completedAt: Date.now() - DAY_MS, category: 'pessoal' });
  P('note', { text: 'Ideia: montar planilha de presentes de fim de ano\nComeçar pela família e definir um teto por pessoa.', inbox: true });
  P('note', { text: 'Livros recomendados\nO Poder do Hábito; Essencialismo; Rápido e Devagar.', inbox: false, pinned: true });
  P('event', { title: 'Reunião de equipe', date: t, endDate: t, startTime: '14:00', endTime: '15:00', category: 'trabalho', color: catColor('trabalho'), priority: 'alta', location: 'Sala 2', reminders: [15] });
  P('event', { title: 'Ligação com fornecedor', date: t, endDate: t, startTime: '14:30', endTime: '15:00', category: 'trabalho', color: catColor('trabalho'), priority: 'media', reminders: [5] });
  P('event', { title: 'Academia', date: startOfWeek(t, 0), endDate: startOfWeek(t, 0), startTime: '07:00', endTime: '08:00', category: 'saude', color: catColor('saude'), priority: 'media', rrule: { freq: 'weekly', interval: 1, byDay: [1, 3, 5] }, reminders: [30] });
  P('event', { title: 'Aula de inglês', date: startOfWeek(t, 0), endDate: startOfWeek(t, 0), startTime: '19:00', endTime: '20:30', category: 'estudos', color: catColor('estudos'), priority: 'media', rrule: { freq: 'weekly', interval: 1, byDay: [2, 4] }, reminders: [30] });
  P('event', { title: 'Consulta médica', date: D(3), endDate: D(3), startTime: '10:00', endTime: '11:00', category: 'saude', color: catColor('saude'), priority: 'alta', location: 'Clínica Centro', reminders: [60, 1440] });
  P('event', { title: 'Aniversário da Ana', date: D(9), endDate: D(9), allDay: true, category: 'pessoal', color: catColor('pessoal'), priority: 'media', rrule: { freq: 'yearly', interval: 1 }, reminders: [1440] });
  const ingles = P('subject', { name: 'Inglês', type: 'idioma', color: '#3b82f6', weeklyGoal: 180, topics: [{ id: uid(), title: 'Present perfect', done: true, doneDate: D(-6) }, { id: uid(), title: 'Phrasal verbs', done: false }, { id: uid(), title: 'Listening: podcasts', done: false }], sources: 'Livro do curso; app de vocabulário.' });
  const est = P('subject', { name: 'Estatística', type: 'disciplina', color: '#8b5cf6', weeklyGoal: 240, topics: [{ id: uid(), title: 'Média e mediana', done: true, doneDate: D(-8) }, { id: uid(), title: 'Desvio padrão', done: false }, { id: uid(), title: 'Probabilidade', done: false }] });
  P('session', { subjectId: est.id, date: D(-1), minutes: 70, topic: 'Desvio padrão', review: true, revDone: [] });
  P('session', { subjectId: ingles.id, date: D(-2), minutes: 45, topic: 'Phrasal verbs', review: true, revDone: [] });
  P('session', { subjectId: est.id, date: D(-7), minutes: 60, topic: 'Média e mediana', review: true, revDone: [1] });
  const ex = P('exam', { title: 'Prova de Estatística', type: 'prova', subjectId: est.id, date: D(5), time: '19:00', weight: 2, max: 10, grade: null });
  P('exam', { title: 'Trabalho em grupo', type: 'trabalho', subjectId: est.id, date: D(-15), weight: 1, max: 10, grade: 8.5 });
  P('task', { title: 'Estudar para: Prova de Estatística', due: D(2), priority: 'media', status: 'todo', category: 'estudos', subjectId: est.id, examId: ex.id });
  P('opp', { title: 'Analista júnior', org: 'Empresa Exemplo', type: 'emprego', stage: 'entrevista', deadline: '', interviews: [{ id: uid(), date: D(4), time: '15:00', notes: 'Entrevista com RH' }], notes: 'Levar portfólio.' });
  P('opp', { title: 'Programa de estágio', org: 'Instituição Modelo', type: 'estagio', stage: 'interesse', deadline: D(20), interviews: [] });
  const H = (title, routine, freq, time, pattern) => { const log = {}; for (let i = 1; i <= 21; i++) if (pattern(i)) log[D(-i)] = 1; return P('habit', { title, routine, freq, time, startDate: D(-30), log }); };
  H('Beber 2 L de água', 'livre', { type: 'daily' }, '', i => i % 5 !== 0);
  H('Ler 20 minutos', 'noite', { type: 'daily' }, '22:00', i => i < 4 || i % 3 === 0);
  H('Alongamento', 'manha', { type: 'weekdays', days: [1, 2, 3, 4, 5] }, '06:45', i => i % 2 === 1);
  H('Treino', 'livre', { type: 'perWeek', n: 3 }, '', i => [1, 3, 5, 8, 10, 12, 15, 17, 19].includes(i));
}

/* --- main.js --- */
/* ===== LIFE OS · inicialização ===== */
const APP_VERSION = '1.0.0';
const CAP = { inArtifact: false, db: null, user: null, sample: null, downloads: null };
function loadingHtml(msg) { return `<div class="loading"><div>${logoSvg(56)}</div><p data-loadmsg>${esc(msg)}</p></div>`; }
function safeRun(fn, ...args) { try { const r = fn(...args); if (r && typeof r.catch === 'function') r.catch(err => { console.error(err); toast('Algo deu errado. Tente de novo.'); }); } catch (err) { console.error(err); toast('Algo deu errado: ' + ((err && err.message) || err)); } }
function bindGlobal() {
  document.addEventListener('click', e => { const el = e.target.closest && e.target.closest('[data-a]'); if (!el || el.disabled) return; const fn = ACT[el.dataset.a]; if (!fn) return; e.preventDefault(); safeRun(fn, el, e); });
  document.addEventListener('submit', e => { e.preventDefault(); const f = e.target; if (!f || !f.dataset || !f.dataset.f) return; const fn = FORMS[f.dataset.f]; if (fn) safeRun(fn, formVals(f), f, e); });
  document.addEventListener('change', e => { const el = e.target.closest && e.target.closest('[data-c]'); if (!el) return; const fn = CHG[el.dataset.c]; if (fn) safeRun(fn, el, e); });
  document.addEventListener('input', e => { const el = e.target.closest && e.target.closest('[data-in]'); if (!el) return; const fn = INP[el.dataset.in]; if (fn) safeRun(fn, el, e); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && SHEETS.length && !$('.dlg-wrap')) closeSheet(); });
  window.addEventListener('hashchange', () => { const r = routeFromHash(); if (r !== UI.route) { UI.route = r; closeSheet(true); render(); window.scrollTo(0, 0); const v = $('#view'); if (v) try { v.focus({ preventScroll: true }); } catch (e) { /* ok */ } } });
  try { new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); } catch (e) { /* ok */ }
  try { const mq = matchMedia('(prefers-color-scheme: dark)'); if (mq.addEventListener) mq.addEventListener('change', applyTheme); else if (mq.addListener) mq.addListener(applyTheme); } catch (e) { /* ok */ }
  window.addEventListener('error', e => console.error('Erro:', e.message));
}
let _started = false, _lastDay = todayKey();
function startApp() {
  if (_started) return; _started = true; UI.route = routeFromHash(); applyTheme(); render(); startReminders(); registerSW();
}
async function boot() {
  const root = $('#app'); root.innerHTML = shellHtml(); bindGlobal(); $('#view').innerHTML = loadingHtml('Abrindo seus dados…');
  CAP.inArtifact = !!(window.claude && typeof window.claude.use === 'function');
  let backend = null;
  if (CAP.inArtifact) {
    try {
      const pair = await Promise.all([window.claude.use('db'), window.claude.use('user')]); CAP.db = pair[0]; CAP.user = pair[1];
      const id = CAP.user ? await CAP.user.id() : null; if (CAP.db && id) backend = CloudBackend(CAP.db, id);
    } catch (e) { console.warn('nuvem indisponível', e); }
    window.claude.use('sample').then(s => { CAP.sample = s || null; if (_started && (UI.route === 'assistente' || UI.route === 'ajustes' || UI.route === 'mais')) render(); }).catch(() => { CAP.sample = null; });
    window.claude.use('downloads').then(d => { CAP.downloads = d || null; }).catch(() => { CAP.downloads = null; });
  }
  if (!backend) backend = LocalBackend();
  Store.use(backend);
  Store.listeners.add(remote => { if (!_started) return; applyTheme(); scheduleRender(remote); });
  backend.start((map, remote, meta) => {
    Store.apply(map, remote);
    if (!_started && (backend.kind !== 'cloud' || !meta || !meta.fromCache || map.size)) startApp();
  }, (st) => {
    if (st === 'ready') Store.status = 'ready';
    else if (st === 'slow') { Store.status = 'slow'; const m = $('[data-loadmsg]'); if (m) m.textContent = 'Seus dados ainda não chegaram da nuvem. Confira a conexão; o app continua tentando.'; }
    else if (st === 'error' && !_started && Store.error && Store.error !== 'save') { const m = $('[data-loadmsg]'); if (m) m.textContent = 'Não foi possível abrir seus dados agora. Recarregue a página em instantes.'; }
    if (_started) { renderSync(); renderBanner(); }
  });
}

/* ----- lembretes com o app aberto ----- */
function inQuiet(nm, N) { const a = tmin(N.quietFrom), b = tmin(N.quietTo); if (a == null || b == null || a === b) return false; return a < b ? (nm >= a && nm < b) : (nm >= a || nm < b); }
async function notifyUser(title, body) {
  toast(title + ' · ' + body, null, 9000);
  try {
    if (!CAP.inArtifact && 'Notification' in window && Notification.permission === 'granted') {
      const reg = navigator.serviceWorker ? await navigator.serviceWorker.getRegistration() : null;
      if (reg && reg.showNotification) reg.showNotification(title, { body, tag: title + body, icon: 'icon-192.png' }); else new Notification(title, { body });
    }
  } catch (e) { /* notificação opcional */ }
}
function startReminders() {
  const fired = new Set(); try { for (const k of JSON.parse(localStorage.getItem('lifeos-fired') || '[]')) fired.add(k); } catch (e) { /* sem armazenamento */ }
  const tick = () => {
    try {
      const today = todayKey();
      if (today !== _lastDay) { if (UI.ag.date === _lastDay) UI.ag.date = today; if (UI.fin.mk === monthKey(_lastDay)) UI.fin.mk = monthKey(today); _lastDay = today; scheduleRender(true); }
      const s = settings(); const nm = nowMin();
      if (s.onboarded && s.notif.inapp && !inQuiet(nm, s.notif)) {
        let changed = false;
        for (const i of agendaItems(today, addDays(today, 1), { money: false, study: false })) {
          if (i.done || i.allDay || i.start == null) continue;
          const at0 = diffDays(today, i.date) * 1440 + i.start; const rems = i.type === 'event' ? (i.reminders || []) : (i.type === 'task' ? [30] : []);
          for (const m of rems) { const at = at0 - m; if (nm >= at && nm < at + 3) { const key = i.k + ':' + m; if (fired.has(key)) continue; fired.add(key); changed = true; notifyUser(i.title, (m ? 'em ' + fmtDur(m) : 'agora') + ' · ' + fmtMin(i.start)); } }
        }
        if (changed) try { localStorage.setItem('lifeos-fired', JSON.stringify(Array.from(fired).slice(-300))); } catch (e) { /* ok */ }
      }
      updateBadge();
    } catch (e) { console.warn(e); }
  };
  tick(); setInterval(tick, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { tick(); if (['hoje', 'alertas', 'agenda'].includes(UI.route)) scheduleRender(true); } });
}
function registerSW() {
  if (CAP.inArtifact) return;
  try {
    if (!('serviceWorker' in navigator) || window.top !== window) return;
    if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') return;
    navigator.serviceWorker.register('sw.js').then(reg => {
      reg.addEventListener('updatefound', () => { const w = reg.installing; if (w) w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) toast('Nova versão do LIFE OS disponível', { label: 'Atualizar', fn: () => location.reload() }, 20000); }); });
    }).catch(() => { /* sem modo offline */ });
  } catch (e) { /* ok */ }
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

})();
