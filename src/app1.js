/* ===== CORE: helpers, state, gamification, shell ===== */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (x, d = 1) => Number(x).toLocaleString(typeof LANG !== 'undefined' && LANG !== 'vi' ? 'en-US' : 'vi-VN', { maximumFractionDigits: d, minimumFractionDigits: 0 });
const pct = (x, d = 1) => fmt(x * 100, d) + '%';
const pad = n => String(n).padStart(2, '0');
const dkey = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => dkey(new Date());
const shuffle = (a, r = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hashStr(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

function cardHTML(id, size = '') {
  if (id === undefined || id === null || id < 0) return `<span class="pc back ${size}"></span>`;
  const s = SUITS[id & 3];
  return `<span class="pc ${s} ${size}" aria-label="${cardPretty(id)}"><span>${RANKS[id >> 2].replace('T', '10')}<i>${SUITSYM[s]}</i></span></span>`;
}
const cardsHTML = (ids, size) => `<span class="cards">${ids.map(c => cardHTML(c, size)).join('')}</span>`;
const prettyList = ids => ids.map(cardPretty).join(' ');

/* ---------- state ---------- */
const LS = 'poker-gto-trainer-v1';
const DEF = () => ({ name: 'Người chơi', xp: 0, lessons: {}, answered: 0, correct: 0, mods: {}, errors: [], dec: [], days: {}, ach: {}, daily: {}, qSeen: [], range: [], tags: {}, bonus: {}, coach: [], two: false, maxStreak: 0, pfDone: {}, hn: { saved: {}, notes: {} } });
let S = DEF();
let storageOK = true;
try { const raw = localStorage.getItem(LS); if (raw) S = Object.assign(DEF(), JSON.parse(raw)); } catch (e) { storageOK = false; }
function save() { try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) { storageOK = false; } }
function day(k = today()) { return S.days[k] || (S.days[k] = { xp: 0, a: 0, c: 0, min: 0, quiz: 0, dec: 0, range: 0, ev: 0 }); }
function active(k) { const d = S.days[k]; return d && (d.a > 0 || d.xp > 0); }
function streak() {
  let n = 0; const d = new Date();
  if (!active(dkey(d))) d.setDate(d.getDate() - 1);
  while (active(dkey(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
const RANK_L = [['Rookie', 0], ['Beginner', 200], ['Intermediate', 600], ['Advanced', 1500], ['Expert', 3000], ['GTO Master', 6000]];
function rankOf(xp) {
  let i = 0; for (let k = 0; k < RANK_L.length; k++) if (xp >= RANK_L[k][1]) i = k;
  const cur = RANK_L[i][1], nxt = RANK_L[i + 1] ? RANK_L[i + 1][1] : null;
  return { i, name: RANK_L[i][0], next: RANK_L[i + 1] ? RANK_L[i + 1][0] : null, need: nxt ? nxt - xp : 0, prog: nxt ? (xp - cur) / (nxt - cur) : 1 };
}
function gtoScore() { const d = S.dec.slice(-60); return d.length ? Math.round(d.reduce((a, b) => a + b, 0) / d.length * 100) : null; }
function accuracy() { return S.answered ? S.correct / S.answered : null; }

function toast(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  const box = $('#toasts'); box.appendChild(t); if (typeof i18n === 'function') i18n(t); while (box.children.length > 3) box.firstChild.remove(); setTimeout(() => t.remove(), 2200);
}
function addXP(n, why) {
  const before = rankOf(S.xp).i;
  S.xp += n; day().xp += n;
  toast(`+${n} XP · ${why}`);
  const after = rankOf(S.xp);
  if (after.i > before) setTimeout(() => toast(`Lên hạng: ${after.name}!`), 400);
  const s = streak();
  if (s > S.maxStreak) S.maxStreak = s;
  if (s > 0 && s % 7 === 0 && !S.bonus[today()]) {
    S.bonus[today()] = 1; S.xp += 200; day().xp += 200;
    setTimeout(() => toast(`Chuỗi ${s} ngày liên tiếp: +200 XP thưởng`), 800);
  }
  checkAch(); save(); sideFoot();
}
function record({ mod, ok, score, err, tag }) {
  S.answered++; if (ok) S.correct++;
  const m = S.mods[mod] || (S.mods[mod] = { a: 0, c: 0 }); m.a++; if (ok) m.c++;
  const d = day(); d.a++; if (ok) d.c++;
  S.dec.push(Math.round(Math.max(0, Math.min(1, score)) * 100) / 100); if (S.dec.length > 300) S.dec.shift();
  if (err) { S.errors.push({ t: Date.now(), cat: err, mod }); if (S.errors.length > 2000) S.errors.shift(); }
  if (tag && ok) S.tags[tag] = (S.tags[tag] || 0) + 1;
  const s = streak(); if (s > S.maxStreak) S.maxStreak = s;
  if (ok) addXP(10, 'Quyết định đúng'); else { checkAch(); save(); sideFoot(); }
}
function bump(k) { day()[k] = (day()[k] || 0) + 1; save(); }

const ACHS = [
  { id: 'q100', n: 'First 100 Questions', d: 'Trả lời 100 câu hỏi / tình huống', mk: '100', p: () => [S.answered, 100] },
  { id: 'range', n: 'Range Master', d: '5 bài đọc Range đạt từ 80% trở lên', mk: '▦', p: () => [S.range.filter(x => x >= 80).length, 5] },
  { id: 'pot', n: 'Pot Odds Expert', d: '20 câu Pot Odds trả lời đúng', mk: '%', p: () => [S.tags.potodds || 0, 20] },
  { id: 'curr', n: 'Range Scholar', d: 'Hoàn thành toàn bộ giáo trình Range', mk: '♠', p: () => [ALL_LESSONS.filter(l => S.lessons[l.id]).length, ALL_LESSONS.length] },
  { id: 'combo', n: 'Combo Counter', d: '20 câu đếm combo / % range đúng', mk: '#', p: () => [S.tags.combo || 0, 20] },
  { id: 's7', n: '7-Day Streak', d: 'Học 7 ngày liên tiếp', mk: '7', p: () => [S.maxStreak, 7] },
  { id: 's30', n: '30-Day Streak', d: 'Học 30 ngày liên tiếp', mk: '30', p: () => [S.maxStreak, 30] }
];
function checkAch() {
  for (const a of ACHS) {
    if (S.ach[a.id]) continue;
    const [v, t] = a.p();
    if (v >= t) { S.ach[a.id] = Date.now(); setTimeout(() => toast(`Thành tựu mới: ${a.n}`), 600); }
  }
}
const ERR_CATS = ['Overfold', 'Overcall', 'Overbluff', 'Underbluff', 'Missed Value', 'Poor Bet Sizing', 'Poor Range Construction', 'Poor Pot Odds', 'Poor Position Awareness', 'Tilt Decision'];
const ERR_VI = { 'Overfold': 'Fold quá nhiều', 'Overcall': 'Call quá nhiều', 'Overbluff': 'Bluff quá nhiều', 'Underbluff': 'Bluff quá ít', 'Missed Value': 'Bỏ lỡ value', 'Poor Bet Sizing': 'Chọn sizing kém', 'Poor Range Construction': 'Xây dựng range kém', 'Poor Pot Odds': 'Tính pot odds sai', 'Poor Position Awareness': 'Không tận dụng vị trí', 'Tilt Decision': 'Quyết định cảm xúc' };
const ERR_FIX = {
  'Overfold': ['r11', 'range', 'Đối mặt 3-bet', 'Range Matrix'],
  'Overcall': ['r12', 'range', 'Range call all-in', 'Range Matrix'],
  'Overbluff': ['r10', 'range', '3-bet: linear, polarized, merged', 'Range Matrix'],
  'Underbluff': ['r15', 'range', 'Blocker và removal effect', 'Range Matrix'],
  'Missed Value': ['r18', 'range', 'Range & nut advantage', 'Range Matrix'],
  'Poor Bet Sizing': ['r18', 'range', 'Range & nut advantage', 'Range Matrix'],
  'Poor Range Construction': ['r06', 'range', 'Hình dạng range', 'Range Matrix'],
  'Poor Pot Odds': ['r09', 'pot-odds', 'Pot odds và phòng thủ BB', 'Pot Odds Calculator'],
  'Poor Position Awareness': ['r05', 'preflop', 'Độ rộng range theo vị trí', 'Range Trainer'],
  'Tilt Decision': ['r21', 'academy', 'Điều chỉnh range theo đối thủ', 'Giáo trình Range']
};
const MOD_VI = { preflop: 'Range Trainer', postflop: 'Postflop', quiz: 'Range Quiz', math: 'Toán Poker', range: 'Đọc Range', daily: 'Daily Challenge', academy: 'Academy', coach: 'AI Coach' };
function errCounts(list = S.errors) { const c = {}; list.forEach(e => { c[e.cat] = (c[e.cat] || 0) + 1; }); return Object.entries(c).sort((a, b) => b[1] - a[1]); }

/* ---------- shell ---------- */
const NAV = [['dashboard', 'Dashboard', '◧'], ['academy', 'GTO Academy', '♠'], ['pot-odds', 'Công cụ phân tích', '∑'], ['giai-ha-noi', 'Giải đấu Hà Nội', '★'], ['nha-vo-dich', 'News – Nhà vô địch', '♛'], ['thu-vien', 'Thư viện', '▤'], ['coach', 'AI Coach', '✦'], ['progress', 'My Progress', '↗'], ['cai-dat', 'Settings', '⋯']];
const GROUPS = [
  { home: 'academy', name: 'GTO Academy', sub: 'Giáo trình Range Matrix chuyên sâu', tabs: [['academy', 'Giáo trình Range', '♠'], ['range', 'Range Matrix', '▦'], ['preflop', 'Range Trainer', '♥'], ['quiz', 'Range Quiz', '?'], ['daily', 'Daily Challenge', '◎']] },
  { home: 'pot-odds', name: 'Công cụ phân tích', sub: 'Tính toán và phân tích hand', tabs: [['pot-odds', 'Pot Odds', '%'], ['equity', 'Equity', '≈'], ['ev', 'EV & Bluff', '∑'], ['analyzer', 'Hand Analyzer', '⌕']] }
];
const groupOf = r => GROUPS.find(g => g.tabs.some(t => t[0] === r));
const inAcad = r => !!groupOf(r);
const PAGES = {};
const A = {}; // click actions
const IN = {}; // input actions
let route = 'dashboard';
function sideFoot() {
  const r = rankOf(S.xp);
  const el = $('#sideFoot');
  if (el) el.innerHTML = `<div class="row between"><b class="nt">${esc(S.name)}</b><span class="tag gold">${r.name}</span></div>
  <div class="bar" style="margin:8px 0 4px"><i style="width:${Math.round(r.prog * 100)}%"></i></div>
  <div class="mute small num">${fmt(S.xp, 0)} XP${r.next ? ` · còn ${fmt(r.need, 0)} tới ${r.next}` : ''}</div>
  <button class="btn sm ghost" style="margin-top:10px;width:100%" data-a="openLang" translate="no">${(typeof LANGS !== 'undefined' ? (LANGS.find(x => x[0] === (S.lang || 'vi')) || LANGS[0])[1] : 'Tiếng Việt')} · ${{ vi: 'Ngôn ngữ', en: 'Language', zh: '语言', ko: '언어', ru: 'Язык' }[S.lang || 'vi']}</button>`;
  const tb = $('#tbXP'); if (tb) tb.textContent = `${fmt(S.xp, 0)} XP`;
  if (el && typeof i18n === 'function') i18n(el);
  document.body.classList.toggle('two-color', !!S.two);
}
function renderNav() {
  $('#nav').innerHTML = NAV.map(([k, l, i]) => `<a href="#${k}" class="${k === route || (groupOf(route) && groupOf(route).home === k) ? 'on' : ''}"><i>${i}</i>${l}</a>`).join('');
  if (typeof i18n === 'function') i18n($('#nav'));
}
function render(scrollTop) {
  const r = location.hash.slice(1);
  route = PAGES[r] ? r : 'dashboard';
  const p = PAGES[route];
  $('#main').innerHTML = (inAcad(route) ? acadTabs() : '') + p.view();
  if (p.after) p.after();
  if (typeof i18n === 'function') { i18n($('#main')); i18n($('#nav')); i18n($('.topbar')); }
  const at = $('.atabs-n a.on'); if (at) at.parentElement.scrollLeft = at.offsetLeft - 16;
  renderNav(); sideFoot();
  $('#side').classList.remove('open'); $('.scrim').classList.remove('on');
  if (scrollTop) window.scrollTo(0, 0);
}
function acadTabs() {
  const g = groupOf(route);
  return `<div class="atabs"><div class="atabs-h"><b>${g.name}</b><span class="mute small">${g.sub}</span></div><nav class="scroll atabs-n" aria-label="${g.name}">${g.tabs.map(([k, l, i]) => `<a href="#${k}" class="${k === route ? 'on' : ''}"><i>${i}</i>${l}</a>`).join('')}</nav></div>`;
}
function rerender() { const y = window.scrollY; render(false); window.scrollTo(0, y); }
function go(r) { if (location.hash.slice(1) === r) render(true); else location.hash = r; }
A.menu = () => { $('#side').classList.toggle('open'); $('.scrim').classList.toggle('on'); };
A.go = el => go(el.dataset.r);

/* ---------- shared UI bits ---------- */
const DEMO = '<span class="tag demo">Dữ liệu huấn luyện minh họa</span>';
function freqBars(f, keys) {
  keys = keys || Object.keys(f);
  return keys.map(k => `<div class="fq"><span>${ACT[k] ? ACT[k].l : k}</span><div class="bar"><i style="width:${Math.round((f[k] || 0) * 100)}%;background:${ACT[k] ? ACT[k].c : 'var(--gold)'}"></i></div><span class="n">${Math.round((f[k] || 0) * 100)}%</span></div>`).join('');
}
function ringSVG(v, size = 150, label = 'Điểm GTO') {
  const r = size / 2 - 10, c = 2 * Math.PI * r, p = v == null ? 0 : v / 100;
  return `<div class="ring" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
  <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--panel2)" stroke-width="12"/>
  ${p > 0 ? '' : '<!--'}<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--gold)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${c * p} ${c}" transform="rotate(-90 ${size / 2} ${size / 2})"/>${p > 0 ? '' : '-->'}</svg>
  <div class="lbl"><div class="big" style="font-size:${size / 4}px">${v == null ? '—' : v}</div><div class="mute small">${label}</div></div></div>`;
}

/* ---------- card picker component ---------- */
const CPS = {};
function makeCP(name, groups, onChange) {
  CPS[name] = { groups: Object.fromEntries(groups.map(([g, n]) => [g, []])), max: Object.fromEntries(groups), order: groups.map(g => g[0]), active: groups[0][0], onChange };
  return CPS[name];
}
function cpUsed(cp) { return new Set(Object.values(cp.groups).flat()); }
function slotsHTML(name, g) {
  const cp = CPS[name], arr = cp.groups[g], n = cp.max[g];
  let h = '<div class="slots">';
  for (let i = 0; i < n; i++) {
    const c = arr[i];
    h += `<button class="slot ${cp.active === g && i === arr.length ? 'act' : ''}" data-a="slot" data-cp="${name}" data-g="${g}" data-i="${i}" aria-label="${c !== undefined ? 'Bỏ lá ' + cardPretty(c) : 'Chọn lá bài'}">${c !== undefined ? cardHTML(c) : '+'}</button>`;
  }
  return h + '</div>';
}
function pickerHTML(name) {
  const cp = CPS[name], used = cpUsed(cp);
  let h = `<div class="picker" role="group" aria-label="Chọn lá bài">`;
  for (const s of [0, 1, 2, 3]) for (let r = 12; r >= 0; r--) {
    const id = r * 4 + s;
    h += `<button class="${SUITS[s]}" data-a="pick" data-cp="${name}" data-c="${id}" ${used.has(id) ? 'disabled' : ''} aria-label="${cardPretty(id)}">${RANKS[r]}<br>${SUITSYM[SUITS[s]]}</button>`;
  }
  return h + '</div>';
}
A.slot = el => {
  const cp = CPS[el.dataset.cp], g = el.dataset.g, i = +el.dataset.i;
  if (cp.groups[g][i] !== undefined) cp.groups[g].splice(i, 1);
  cp.active = g; cp.onChange();
};
A.pick = el => {
  const cp = CPS[el.dataset.cp], c = +el.dataset.c;
  let g = cp.active;
  if (cp.groups[g].length >= cp.max[g]) g = cp.order.find(x => cp.groups[x].length < cp.max[x]);
  if (!g) { toast('Đã đủ lá bài – bấm vào một lá để bỏ.'); return; }
  cp.groups[g].push(c);
  if (cp.groups[g].length >= cp.max[g]) { const nx = cp.order.find(x => cp.groups[x].length < cp.max[x]); if (nx) cp.active = nx; } else cp.active = g;
  cp.onChange();
};
A.cpClear = el => { const cp = CPS[el.dataset.cp]; cp.order.forEach(g => cp.groups[g] = []); cp.active = cp.order[0]; cp.onChange(); };

/* ===== DASHBOARD ===== */
PAGES.dashboard = {
  view() {
    const r = rankOf(S.xp), g = gtoScore(), acc = accuracy(), st = streak(), d = day();
    const lessonsDone = ALL_LESSONS.filter(l => S.lessons[l.id]).length;
    const errs = errCounts();
    const totalMin = Object.values(S.days).reduce((a, b) => a + (b.min || 0), 0);
    const daysArr = []; for (let i = 13; i >= 0; i--) { const dt = new Date(); dt.setDate(dt.getDate() - i); daysArr.push([dkey(dt), dt]); }
    const maxXp = Math.max(50, ...daysArr.map(([k]) => (S.days[k] || {}).xp || 0));
    const tasks = [['Trả lời 5 câu Range Quiz', d.quiz || 0, 5, 'quiz'], ['5 tình huống Range Trainer', d.dec || 0, 5, 'preflop'], ['1 bài đọc range (Range Matrix)', d.range || 0, 1, 'range'], ['1 bài trong giáo trình Range', d.les || 0, 1, 'academy']];
    const dl = S.daily[today()];
    return `
<div class="hero">
  <section class="welcome">
    <div class="small" style="opacity:.8">Xin chào,</div>
    <h1 class="nt">${esc(S.name)}</h1>
    <div class="tl">THINK IN RANGES. PLAY WITH PURPOSE.</div>
    <div style="margin-top:18px;max-width:420px">
      <div class="row between small"><span>Hạng <b>${r.name}</b></span><span class="num">${fmt(S.xp, 0)} XP</span></div>
      <div class="bar"><i style="width:${Math.round(r.prog * 100)}%;background:#f1d48a"></i></div>
      <div class="small" style="opacity:.8;margin-top:4px">${r.next ? `Còn ${fmt(r.need, 0)} XP để lên ${r.next}` : 'Bạn đã đạt hạng cao nhất'}</div>
    </div>
    <div class="row" style="margin-top:18px"><button class="btn pri" data-a="go" data-r="daily">${dl ? 'Xem Daily Challenge' : 'Bắt đầu Daily Challenge'}</button><button class="btn" style="background:#ffffff18;border-color:#ffffff33;color:#fff" data-a="go" data-r="preflop">Luyện Range</button></div>
    <div class="deco" aria-hidden="true">${[[48, -12], [44, -2], [40, 10]].map(([c, rt]) => `<span style="--rt:${rt}deg;display:inline-block">${cardHTML(c, 'lg')}</span>`).join('')}</div>
  </section>
  <section class="pan row" style="justify-content:space-around;gap:18px">
    ${ringSVG(g, 160)}
    <div class="stack-sm" style="min-width:150px">
      <div><div class="mute small">Tỷ lệ đúng</div><div style="font-size:24px;font-weight:800" class="num">${acc == null ? '—' : pct(acc, 0)}</div></div>
      <div><div class="mute small">Chuỗi ngày học</div><div style="font-size:24px;font-weight:800" class="num">${st} ngày</div></div>
      <div class="mute small">Điểm GTO = mức khớp trung bình của 60 quyết định gần nhất với chiến lược tham khảo.</div>
    </div>
  </section>
</div>
<div class="grid g4 keep" style="margin-top:16px">
  ${[['Cấp độ', r.name, `Hạng ${r.i + 1}/6`], ['Tổng XP', fmt(S.xp, 0), `Hôm nay +${fmt(d.xp, 0)}`], ['Bài đã hoàn thành', `${lessonsDone}/${ALL_LESSONS.length}`, 'bài học Academy'], ['Câu đã trả lời', fmt(S.answered, 0), `${fmt(S.correct, 0)} đúng`], ['Lỗi chiến lược', fmt(S.errors.length, 0), errs[0] ? `Nhiều nhất: ${errs[0][0]}` : 'Chưa ghi nhận'], ['Thời gian học', `${fmt(totalMin, 0)} phút`, 'trên trình duyệt này'], ['Thành tựu', `${Object.keys(S.ach).length}/${ACHS.length}`, 'đã mở khóa'], ['Daily hôm nay', dl ? `${dl.score} điểm` : 'Chưa làm', dl ? `${dl.correct}/${dl.total} đúng` : '15 thử thách']].map(([k, v, s]) => `<div class="stat"><div class="k">${k}</div><div class="v">${v}</div><div class="s">${esc(s)}</div></div>`).join('')}
</div>
<div class="split" style="margin-top:16px">
  <section class="pan">
    <div class="row between"><h2>Daily Training</h2><span class="tag">${today().split('-').reverse().join('/')}</span></div>
    <p class="mute small" style="margin:6px 0 4px">Mục tiêu mỗi ngày – tự động cập nhật khi bạn luyện tập.</p>
    ${tasks.map(([l, v, n, r]) => `<div class="chk"><span class="dot ${v >= n ? 'done' : ''}">${v >= n ? '✓' : ''}</span><a href="#${r}" style="color:inherit;text-decoration:none">${l}</a><span class="num mute">${Math.min(v, n)}/${n}</span></div>`).join('')}
  </section>
  <section class="pan">
    <h2>XP 14 ngày qua</h2>
    <div class="vbars" role="img" aria-label="Biểu đồ XP 14 ngày">${daysArr.map(([k, dt], i) => { const v = (S.days[k] || {}).xp || 0; return `<div class="${i === 13 ? 'today' : ''}" title="${dt.getDate()}/${dt.getMonth() + 1}: ${v} XP"><i style="height:${Math.round(v / maxXp * 100)}%"></i>${i % 2 === 1 || i === 13 ? dt.getDate() : ''}</div>`; }).join('')}</div>
  </section>
</div>
<section style="margin-top:22px">
  <div class="row between" style="margin-bottom:12px"><h2>Các khóa học</h2><a href="#academy" class="small">Mở GTO Academy</a></div>
  <div class="grid g4">${MODULES.map(m => { const done = m.lessons.filter(l => S.lessons[l.id]).length; return `<a class="pan mod" href="#academy" data-a="openMod" data-m="${m.id}"><span class="mk ${m.mk === '♥' || m.mk === '♦' ? 'bad' : ''}">${m.mk}</span><span class="tag ${m.track === 'beg' ? '' : 'gold'}" style="align-self:flex-start">${m.track === 'beg' ? 'Beginner' : 'Intermediate'}</span><b>${m.name}</b><span class="mute small">${m.vi} · ${m.lessons.length} bài</span><div class="bar"><i style="width:${Math.round(done / m.lessons.length * 100)}%"></i></div><span class="small num mute">${done}/${m.lessons.length} hoàn thành</span></a>`; }).join('')}</div>
</section>
<section class="pan" style="margin-top:16px">
  <h2>Điểm yếu cần cải thiện</h2>
  ${errs.length ? `<div class="grid g3" style="margin-top:12px">${errs.slice(0, 3).map(([c, n]) => { const fx = ERR_FIX[c]; return `<div class="pan" style="background:var(--panel2)"><b>${c}</b><div class="mute small">${ERR_VI[c]} · ${n} lần</div><div class="row" style="margin-top:10px"><button class="btn sm" data-a="openLesson" data-l="${fx[0]}">Học: ${fx[2]}</button><a class="btn sm ghost" href="#${fx[1]}">${fx[3]}</a></div></div>`; }).join('')}</div>` : '<p class="mute">Chưa có dữ liệu lỗi. Hãy làm vài tình huống trong Preflop Trainer hoặc Postflop Trainer – hệ thống sẽ tự phát hiện điểm yếu và gợi ý bài học.</p>'}
</section>`;
  }
};
A.openMod = el => { ACAD.cur = MODULES.find(m => m.id === el.dataset.m).lessons[0].id; ACAD.ans = null; };
A.openLesson = el => { ACAD.cur = el.dataset.l; ACAD.ans = null; go('academy'); };

/* ===== ACADEMY ===== */
const ACAD = { cur: 'b01', ans: null };
const LVL_VI = ['', 'Level 1 · Beginner', 'Level 2 · Intermediate', 'Level 3 · Advanced', 'Level 4 · Expert'];
/* lesson body tokens → live matrices */
function lxMini(fillOf) { let h = '<div class="mx lxgrid" aria-hidden="true">'; for (let i = 0; i < 13; i++) for (let j = 0; j < 13; j++) { const hd = handAt(i, j); h += `<div class="cell">${fillOf(hd)}<span>${hd}</span></div>`; } return h + '</div>'; }
function lxBody(html) {
  return html.replace(/\[\[MX:([^\]]+)\]\]/g, (m, id) => {
    const ch = CHARTS.find(c => c.id === id); if (!ch) return '';
    const tot = {}; ALL_HANDS.forEach(h => { const f = chartFreq(ch, h), n = handCombosCount(h); for (const k in f) tot[k] = (tot[k] || 0) + f[k] * n; });
    const keys = Object.keys(tot).filter(k => k !== 'fold');
    return `<figure class="lxmx">${lxMini(h => cellFill(chartFreq(ch, h)))}<figcaption><b>${esc(ch.name)}</b> · ${ch.t === '9max' ? '9-max' : '8-max'} · ${ch.st}bb<div class="row" style="gap:10px;margin-top:4px">${keys.map(k => `<span class="small row" style="gap:5px"><i class="lxsw" style="background:${ACT[k].c}"></i>${ACT[k].l} ${fmt(tot[k] / 13.26, 1)}%</span>`).join('')}</div><button class="btn sm ghost" style="margin-top:6px" data-a="lxOpen" data-c="${ch.id}">Mở trong Range Matrix</button></figcaption></figure>`;
  }).replace(/\[\[RG:([^|\]]+)\|([^\]]+)\]\]/g, (m, rg, cap) => {
    const map = parseRange(rg), p = rangePct(map);
    return `<figure class="lxmx">${lxMini(h => map[h] ? cellFill({ raise: map[h] }) : '')}<figcaption><b>${esc(cap)}</b><div class="mute small">${Math.round(p * 13.26)} combo · ${fmt(p, 1)}%</div></figcaption></figure>`;
  });
}
A.lxOpen = el => { const ch = CHARTS.find(c => c.id === el.dataset.c); RM.t = ch.t; RM.st = ch.st; RM.pos = 'all'; RM.grp = 'all'; RM.chart = ch.id; RM.sel = null; RM.tab = 'mx'; go('range'); };
PAGES.academy = {
  view() {
    const L = ALL_LESSONS.find(l => l.id === ACAD.cur) || ALL_LESSONS[0];
    const M = MODULES.find(m => m.id === L.mod), TR = L.track;
    const TL = ALL_LESSONS.filter(l => l.track === TR), idx = TL.findIndex(l => l.id === L.id);
    const tdone = t => ALL_LESSONS.filter(l => l.track === t && S.lessons[l.id]).length, ttot = t => ALL_LESSONS.filter(l => l.track === t).length;
    const done = !!S.lessons[L.id];
    const q = L.q;
    return `<div class="ph"><div><h1>Giáo trình Range Matrix</h1><p>Tournament 9-max / 8-max, chia 2 cấp độ: Beginner để làm quen và đọc được range, Intermediate để phân tích và vận dụng range. Hoàn thành mỗi bài: +50 XP.</p></div><span class="tag gold">${ALL_LESSONS.filter(l => S.lessons[l.id]).length}/${ALL_LESSONS.length} hoàn thành</span></div>
<div class="trk">${TRACKS.map(([k, n, d]) => `<button class="trkb ${k === TR ? 'on' : ''}" data-a="acTrack" data-t="${k}" aria-pressed="${k === TR}"><div class="row between"><b>${n}</b><span class="small num">${tdone(k)}/${ttot(k)}</span></div><div class="small mute">${d}</div><div class="bar" style="margin-top:8px"><i style="width:${Math.round(tdone(k) / ttot(k) * 100)}%"></i></div></button>`).join('')}</div>
${TR === 'int' && tdone('beg') < ttot('beg') ? `<div class="verdict mix" style="margin-bottom:16px;display:block;font-weight:500">Bạn còn ${ttot('beg') - tdone('beg')} bài Beginner chưa hoàn thành. Nên học xong Beginner trước, nhưng bạn vẫn có thể học Intermediate bất cứ lúc nào.</div>` : ''}
<div class="acad">
  <nav class="pan lsn-list" aria-label="Danh sách bài học">${MODULES.filter(m => m.track === TR).map(m => `<div class="lsn-mod"><h3><span class="${m.mk === '♥' || m.mk === '♦' ? 'bad' : ''}">${m.mk}</span>${m.name}</h3>${m.lessons.map(l => `<button class="lsn ${l.id === L.id ? 'on' : ''}" data-a="lesson" data-l="${l.id}"><span class="ck ${S.lessons[l.id] ? 'done' : ''}">${S.lessons[l.id] ? '✓' : ''}</span>${esc(l.t)}</button>`).join('')}</div>`).join('')}</nav>
  <article class="pan lesson">
    <div class="row"><span class="tag">${M.name}</span><span class="tag gold">${LVL_VI[L.lvl]}</span>${done ? '<span class="tag" style="color:var(--good)">Đã hoàn thành</span>' : ''}</div>
    <h2 style="font-size:28px;margin:14px 0 6px">${esc(L.t)}</h2>
    ${lxBody(L.body)}
    <div class="pan" style="background:var(--panel2);margin-top:18px">
      <h3>Kiểm tra nhanh</h3>
      <p style="margin:8px 0 2px">${esc(q.q)}</p>
      ${q.o.map((o, i) => { let c = ''; if (ACAD.ans !== null) { if (i === q.a) c = 'ok'; else if (i === ACAD.ans) c = 'no'; } return `<button class="qopt ${c}" data-a="lq" data-i="${i}" ${ACAD.ans !== null ? 'disabled' : ''}>${esc(o)}</button>`; }).join('')}
      ${ACAD.ans !== null ? `<div class="verdict ${ACAD.ans === q.a ? 'ok' : 'no'}" style="margin-top:12px">${ACAD.ans === q.a ? 'Chính xác!' : 'Chưa đúng.'}</div><p class="small" style="margin:8px 0 0">${esc(q.e)}</p>` : ''}
    </div>
    <div class="row between" style="margin-top:18px">
      <button class="btn ghost" data-a="lesson" data-l="${(TL[idx - 1] || L).id}" ${idx === 0 ? 'disabled' : ''}>Bài trước</button>
      <button class="btn pri" data-a="lessonDone" ${done || ACAD.ans === null ? 'disabled' : ''}>${done ? 'Đã hoàn thành' : ACAD.ans === null ? 'Trả lời câu kiểm tra để hoàn thành' : 'Hoàn thành bài học (+50 XP)'}</button>
      <button class="btn ghost" data-a="lesson" data-l="${(TL[idx + 1] || L).id}" ${idx === TL.length - 1 ? 'disabled' : ''}>Bài tiếp</button>
    </div>
  </article>
</div>`;
  }
};
A.acTrack = el => { const t = el.dataset.t, TL = ALL_LESSONS.filter(l => l.track === t); ACAD.cur = (TL.find(l => !S.lessons[l.id]) || TL[0]).id; ACAD.ans = null; rerender(); };
A.lesson = el => { ACAD.cur = el.dataset.l; ACAD.ans = null; render(false); const a = $('.lesson'); if (a && window.innerWidth < 1080) a.scrollIntoView({ behavior: 'smooth' }); };
A.lq = el => {
  const L = ALL_LESSONS.find(l => l.id === ACAD.cur); ACAD.ans = +el.dataset.i;
  const ok = ACAD.ans === L.q.a;
  record({ mod: 'academy', ok, score: ok ? 1 : 0 });
  bump('quiz');
  rerender();
};
A.lessonDone = () => {
  if (S.lessons[ACAD.cur]) return;
  S.lessons[ACAD.cur] = Date.now();
  bump('les'); addXP(50, 'Hoàn thành bài học');
  rerender();
};
