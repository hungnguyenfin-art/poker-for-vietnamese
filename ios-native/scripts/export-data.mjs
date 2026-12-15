#!/usr/bin/env node
// Xuất dữ liệu tĩnh từ mã nguồn Web (../../src) sang JSON cho PokerCore
// và tạo fixture để unit test Swift đối chiếu 1:1 với engine Web.
//   node ios-native/scripts/export-data.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(here, '../../src');
const OUT = path.resolve(here, '../Packages/PokerCore/Sources/PokerCore/Resources');
const FIX = path.resolve(here, '../Packages/PokerCore/Tests/PokerCoreTests/Fixtures');
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(FIX, { recursive: true });

// ---- môi trường giả lập trình duyệt tối thiểu ----
const dummy = new Proxy(function () { }, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : dummy, apply: () => dummy, set: () => true, construct: () => dummy });
const store = { 'poker-gto-trainer-v1': JSON.stringify({ lang: 'vi' }) };
const ctx = {
  console, Math, JSON, Date, Intl, Object, Array, Set, Map, Number, String, RegExp, Promise, URLSearchParams, Error, TextDecoder, Blob: function () { },
  document: dummy, navigator: { clipboard: dummy }, location: { hash: '' }, history: dummy,
  localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
  setTimeout: () => 0, clearTimeout: () => { }, setInterval: () => 0, clearInterval: () => { }, requestAnimationFrame: () => 0,
  addEventListener: () => { }, scrollTo: () => { }, innerWidth: 1280, innerHeight: 900, scrollY: 0,
  matchMedia: () => ({ matches: false, addEventListener() { } }), MutationObserver: function () { return { observe() { } }; }, DOMParser: function () { }
};
ctx.window = ctx; ctx.globalThis = ctx; ctx.self = ctx;
vm.createContext(ctx);
const FILES = ['engine', 'eqtable', 'data', 'lessons', 'quiz', 'app1', 'app2', 'app3', 'app10', 'app15', 'app17', 'app16', 'app4'];
let code = '';
for (const f of FILES) code += '\n;' + fs.readFileSync(path.join(SRC, f + '.js'), 'utf8').replace(/^if \(typeof module.*$/m, '');
// đưa các const/let cấp cao nhất ra ngoài để đọc được
code += `\n;globalThis.__X = { RANKS, ALL_HANDS, CHARTS, EQR, EQS, ORD_PUSH, ORD_OPEN, ORD_STRONG, STACKS, LESSON_SRC, MODULES, TRACKS, ALL_LESSONS, QUIZ,
  HN_CHECKED, HN_CLUBS, HN_DAYS, HN_SNAP, HN_WEEKLY, HN_FEST, CHAMPS, CH_NEWS, CH_CHECKED,
  evalHand, parseRange, rangePct, chartFreq, genPre, gradePre, genDaily, mulberry32, hashStr, boardTexture, drawsOf, madeDesc, bucketOf, rangeOnBoard, rangeOf,
  composition, oppRange, needEq, potOf, pctRank, handDesc, decisionLine, whyNot, insights, rankOf, RANK_L, ACHS, ERR_CATS, ERR_VI, ERR_FIX, MOD_VI, classOf, handCombos, cardId, parseCards, CAT_VI, fmt, hnState, hnK, hnGtd, hnBi, topRange, neighborDiff, AGG_L, CATDEF };`;
vm.runInContext(code, ctx, { filename: 'web-bundle.js' });
const X = ctx.__X;
const write = (dir, name, obj) => { fs.writeFileSync(path.join(dir, name), JSON.stringify(obj)); console.log('✓', path.relative(path.resolve(here, '..'), path.join(dir, name)), (fs.statSync(path.join(dir, name)).size / 1024).toFixed(1) + ' KB'); };
const round4 = x => Math.round(x * 10000) / 10000;

// ---- charts ----
write(OUT, 'charts.json', {
  hands: X.ALL_HANDS, stacks: X.STACKS,
  charts: X.CHARTS.map(c => ({ id: c.id, t: c.t, st: c.st, grp: c.grp, hero: c.hero, vil: c.vil, name: c.name, pre: c.pre, why: c.why, o: c.o ?? null, sz: c.sz ?? null, options: c.options,
    maps: c.maps.map(([a, m]) => ({ a, f: X.ALL_HANDS.map(h => m[h] || 0) })) }))
});
write(OUT, 'equity.json', { eqr: X.ALL_HANDS.map(h => X.EQR[h]), eqs: X.ALL_HANDS.map(h => X.EQS[h]), ordPush: X.ORD_PUSH, ordOpen: X.ORD_OPEN, ordStrong: X.ORD_STRONG });

// ---- lessons: HTML -> blocks ----
const unesc = s => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ');
const inline = s => unesc(s.replace(/<b>([\s\S]*?)<\/b>/g, '**$1**').replace(/<i>([\s\S]*?)<\/i>/g, '*$1*').replace(/<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, '')).replace(/[ \t]+/g, ' ').trim();
function blocks(html) {
  const out = []; const re = /\[\[MX:([^\]]+)\]\]|\[\[RG:([^|\]]+)\|([^\]]+)\]\]|<(p|ul|ol|div|table)([^>]*)>([\s\S]*?)<\/\4>/g; let m;
  while ((m = re.exec(html))) {
    if (m[1]) { out.push({ k: 'matrix', chart: m[1] }); continue; }
    if (m[2]) { out.push({ k: 'range', range: m[2], caption: unesc(m[3]) }); continue; }
    const tag = m[4], attr = m[5], body = m[6];
    if (tag === 'p') out.push({ k: /mute|small/.test(attr) ? 'note' : 'p', text: inline(body) });
    else if (tag === 'ul' || tag === 'ol') out.push({ k: tag === 'ol' ? 'ol' : 'ul', items: [...body.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(x => inline(x[1])) });
    else if (tag === 'div') out.push({ k: 'example', text: inline(body) });
    else if (tag === 'table') {
      const head = [...(body.match(/<thead>([\s\S]*?)<\/thead>/) || ['', ''])[1].matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map(x => inline(x[1]));
      const rows = [...(body.match(/<tbody>([\s\S]*?)<\/tbody>/) || ['', body])[1].matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(r => [...r[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(x => inline(x[1])));
      out.push({ k: 'table', head, rows });
    }
  }
  return out;
}
const lessonsOut = X.ALL_LESSONS.map(l => ({ id: l.id, t: l.t, lvl: l.lvl, mod: l.mod, track: l.track, blocks: blocks(l.body), q: l.q }));
for (const l of lessonsOut) if (!l.blocks.length) throw new Error('Bài ' + l.id + ' không tách được nội dung');
write(OUT, 'lessons.json', { tracks: X.TRACKS.map(([id, name, desc]) => ({ id, name, desc })), modules: X.MODULES.map(m => ({ id: m.id, track: m.track, name: m.name, vi: m.vi, mk: m.mk, lessons: m.lessons.map(l => l.id) })), lessons: lessonsOut });
write(OUT, 'quiz.json', X.QUIZ);

// ---- giải đấu & nhà vô địch ----
const rowOut = r => ({ t: r[0] || '', no: r[1] || '', n: r[2] || '', b: +r[3] || 0, g: r[4] || '', lr: r[5] || '', x: r[6] ? { done: !!r[6].done, stack: r[6].stack || '', pl: r[6].pl || '', lv: r[6].lv || '', mins: +r[6].mins || 0, url: r[6].url || '', avg: r[6].avg || '', pp: r[6].pp || '', nb: r[6].nb || '' } : null });
const daysOut = d => Object.fromEntries(Object.entries(d || {}).map(([k, rows]) => [k, rows.map(rowOut)]));
write(OUT, 'tournaments.json', {
  checked: X.HN_CHECKED,
  clubs: Object.entries(X.HN_CLUBS).map(([id, c]) => ({ id, name: c.name, short: c.short, addr: c.addr || '', phone: c.phone || '', hours: c.hours || '', web: c.web || '', fb: c.fb || '', map: c.map || '', notes: c.notes || [] })),
  days: Object.fromEntries(Object.entries(X.HN_DAYS).map(([k, v]) => [k, daysOut(v)])),
  snap: X.HN_SNAP,
  weekly: Object.entries(X.HN_WEEKLY).map(([club, w]) => ({ club, title: w.title, src: w.src, week: w.week, rows: w.rows.map(([t, n, d, b, g]) => ({ t, n, d, b, g })) })),
  fest: X.HN_FEST.map(f => ({ id: f.id, club: f.club, name: f.name, from: f.from, to: f.to, gtd: f.gtd || '', src: f.src, ev: (f.ev || []).map(([d, n, fl, b, g]) => ({ d, n, fl: fl || '', b, g })), days: f.days === X.HN_DAYS[f.club] ? null : daysOut(f.days), sharesClubDays: f.days === X.HN_DAYS[f.club] }))
});
write(OUT, 'champions.json', { checked: X.CH_CHECKED, rows: X.CHAMPS.map(r => ({ c: r.c, d: r.d, n: r.n, b: r.b || 0, w: r.w, cc: r.cc || '', pz: r.pz || 0, pool: r.pool || 0, gtd: r.gtd || 0, e: r.e || 0, url: r.url, series: r.series || '' })), news: X.CH_NEWS });

// ---- fixtures cho unit test ----
const rng = X.mulberry32(12345);
const deal = n => { const d = [...Array(52).keys()]; for (let i = 51; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } return d.slice(0, n); };
const evals = []; for (let i = 0; i < 400; i++) { const c = deal(5 + (i % 3)); evals.push({ c, v: X.evalHand(c) }); }
const ranges = ['22+, A2s+, KTs+, ATo+, T9s', 'A5s-A2s, TT-77, AK', 'QJs@50, 98s@25, KQo', 'K9s+ Q9s+ J9s+ T9s', '55-22', 'AJo+, KQo, 66+'].map(s => ({ s, map: X.parseRange(s), pct: X.rangePct(X.parseRange(s)) }));
const freqs = X.CHARTS.filter((c, i) => i % 9 === 0).map(c => ({ id: c.id, f: Object.fromEntries(['AA', 'AKs', 'A5s', 'KJo', 'T9s', '76s', '55', '22', 'Q8o', '72o'].map(h => [h, X.chartFreq(c, h)])) }));
const daily = ['2026-12-15', '2027-01-01', '2026-11-30'].map(d => ({ d, items: X.genDaily(d).map(it => it.t === 'pre' ? { t: 'pre', chart: it.sc.ch.id, h: it.sc.h, cards: it.sc.cards, diff: it.sc.diff } : { t: 'num', cat: it.cat, q: it.n.q, o: it.n.o, a: it.n.a, e: it.n.e }) }));
const mrng = X.mulberry32(X.hashStr('pgt-2026-12-15')); const mseq = Array.from({ length: 20 }, () => mrng());
const grades = []; for (const c of X.CHARTS.filter((c, i) => i % 13 === 0)) for (const h of ['AA', 'A5s', 'KTo', '87s', '44', 'J9o']) { const f = X.chartFreq(c, h); for (const a of c.options) grades.push({ id: c.id, h, a, g: X.gradePre({ ch: c, h, f }, a) }); }
const boards = ['Ks7d2c', 'AsKd7c', '9s8s7d', 'QsJsTd', '5c5d2s', 'Ts8d3c', '6h5h4c', 'AhAd7s', '9h8h2c3d', 'KhQhJh'].map(b => { const bc = X.parseCards(b); const t = X.boardTexture(bc); return { b: bc, level: t.level, flush: t.flushStatus, wet: t.wet, maxWin: t.maxWin }; });
const draws = [['AhJh', 'Jd8h4c'], ['9s8s', '7s6d2c'], ['KcQd', 'JhTs2c'], ['AsKs', 'Qs7s2d'], ['5h4h', 'AhKh9c'], ['JcTc', '9d8h2c5s']].map(([h, b]) => ({ h: X.parseCards(h), b: X.parseCards(b), draws: X.drawsOf(X.parseCards(h), X.parseCards(b)), made: X.madeDesc(X.parseCards(h), X.parseCards(b)) }));
const buckets = []; { const r2 = X.mulberry32(777); for (let i = 0; i < 200; i++) { const d = [...Array(52).keys()]; for (let k = 51; k > 0; k--) { const j = Math.floor(r2() * (k + 1)); [d[k], d[j]] = [d[j], d[k]]; } const n = 3 + (i % 3); buckets.push({ c: d.slice(0, 2), b: d.slice(2, 2 + n), k: X.bucketOf(d.slice(0, 2), d.slice(2, 2 + n)) }); } }
const rob = ['9max-40-BTN-rfi', '9max-40-BB-vs-BTN'].map(id => { const c = X.CHARTS.find(x => x.id === id); const b = X.parseCards('Ks7d2c'); return { id, board: b, res: X.rangeOnBoard(X.rangeOf(c, 'cont'), b).b }; });
const ranks = [0, 150, 200, 599, 600, 1500, 2999, 3000, 6000, 9000].map(x => ({ xp: x, r: X.rankOf(x) }));
const comp = ['9max-40-UTG-rfi', '9max-25-BB-vs-BTN', '8max-12-SB-rfi'].map(id => { const c = X.CHARTS.find(x => x.id === id); const cm = X.composition(X.rangeOf(c, 'cont')); return { id, out: cm.out, tot: cm.tot, need: X.needEq(c), pot: X.potOf(c), opp: X.oppRange(c).label, insights: X.insights(c, cm) }; });
const texts = ['AA', 'A5s', 'KJo', 'T9s', '55', '72o', 'AKo', 'Q8s'].map(h => ({ h, desc: X.handDesc(h) }));
const whys = []; for (const c of X.CHARTS.filter((c, i) => i % 7 === 0)) for (const h of ['AA', 'A4s', 'KTo', '87s', '33', 'J9o', 'Q2o', 'AKo']) { const f = X.chartFreq(c, h); whys.push({ id: c.id, h, line: X.decisionLine(f), why: c.options.map(a => X.whyNot(c, h, f, a)), seats: X.seatStates ? null : null }); }
const fmts = [0, 1, 12.345, 1234.5, 1326, 0.05, 33.333, 1234567.891, -2.5].map(x => ({ x, d1: X.fmt(x, 1), d0: X.fmt(x, 0), d2: X.fmt(x, 2) }));
const nb = { evals, ranges, freqs, daily, mseq, grades, boards, draws, buckets, rob, ranks, comp, texts, whys, fmts, hashes: ['pgt-2026-12-15', 'abc', ''].map(s => ({ s, h: X.hashStr(s) })) };
for (const [k, v] of Object.entries(nb)) write(FIX, k + '.json', v);
