/* ===== ENGINE: cards, ranges, evaluator, equity ===== */
const RANKS = '23456789TJQKA';
const RK = 'AKQJT98765432';
const SUITS = 'shdc';
const SUITSYM = { s: '♠', h: '♥', d: '♦', c: '♣' };
const SYM2S = { '♠': 's', '♥': 'h', '♦': 'd', '♣': 'c' };

function cardId(str) {
  str = String(str).trim().replace(/^10/, 'T');
  const r = RANKS.indexOf(str[0].toUpperCase());
  let s = str[1];
  s = SYM2S[s] || (s || '').toLowerCase();
  const si = SUITS.indexOf(s);
  if (r < 0 || si < 0) return -1;
  return r * 4 + si;
}
function cardStr(id) { return RANKS[id >> 2] + SUITS[id & 3]; }
function cardPretty(id) { return RANKS[id >> 2].replace('T', '10') + SUITSYM[SUITS[id & 3]]; }
function parseCards(text) {
  const out = [];
  const re = /(10|[2-9TJQKA])\s*([shdc♠♥♦♣])/gi;
  let m;
  while ((m = re.exec(text || ''))) {
    const id = cardId(m[1] + m[2]);
    if (id >= 0 && !out.includes(id)) out.push(id);
  }
  return out;
}

/* matrix cell -> hand class name */
function handAt(i, j) {
  if (i === j) return RK[i] + RK[j];
  if (i < j) return RK[i] + RK[j] + 's';
  return RK[j] + RK[i] + 'o';
}
const ALL_HANDS = [];
for (let i = 0; i < 13; i++) for (let j = 0; j < 13; j++) ALL_HANDS.push(handAt(i, j));

function handCombosCount(h) { return h.length === 2 ? 6 : h[2] === 's' ? 4 : 12; }
function handCombos(h) {
  const r1 = RANKS.indexOf(h[0]), r2 = RANKS.indexOf(h[1]);
  const out = [];
  for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) {
    if (h.length === 2) { if (b > a) out.push([r1 * 4 + a, r2 * 4 + b]); }
    else if (h[2] === 's') { if (a === b) out.push([r1 * 4 + a, r2 * 4 + b]); }
    else if (a !== b) out.push([r1 * 4 + a, r2 * 4 + b]);
  }
  return out;
}
/* hand class from 2 card ids */
function classOf(c1, c2) {
  let r1 = c1 >> 2, r2 = c2 >> 2;
  if (r1 < r2) [r1, r2] = [r2, r1];
  if (r1 === r2) return RANKS[r1] + RANKS[r2];
  return RANKS[r1] + RANKS[r2] + ((c1 & 3) === (c2 & 3) ? 's' : 'o');
}

/* Range notation parser: "22+, A2s+, KTs+, ATo+, T9s, A5s-A2s, TT-77, AK, QJs@50" */
function parseRange(str) {
  const map = {};
  const set = (h, f) => { map[h] = f; };
  (str || '').split(/[,\s]+/).filter(Boolean).forEach(tok0 => {
    let tok = tok0.trim(), f = 1;
    const at = tok.indexOf('@');
    if (at >= 0) { f = Math.max(0, Math.min(100, parseFloat(tok.slice(at + 1)))) / 100; tok = tok.slice(0, at); }
    tok = tok.replace(/10/g, 'T');
    const up = s => s.slice(0, 2).toUpperCase() + s.slice(2).toLowerCase();
    if (tok.includes('-')) {
      const [a, b] = tok.split('-').map(up);
      if (a.length === 2 && a[0] === a[1]) {
        let hi = RANKS.indexOf(a[0]), lo = RANKS.indexOf(b[0]);
        if (hi < lo) [hi, lo] = [lo, hi];
        for (let r = lo; r <= hi; r++) set(RANKS[r] + RANKS[r], f);
      } else {
        const top = a[0], sfx = a.slice(2);
        let k1 = RANKS.indexOf(a[1]), k2 = RANKS.indexOf(b[1]);
        if (k1 < k2) [k1, k2] = [k2, k1];
        for (let k = k2; k <= k1; k++) addNonPair(top, RANKS[k], sfx, f);
      }
      return;
    }
    const plus = tok.endsWith('+');
    if (plus) tok = tok.slice(0, -1);
    tok = up(tok);
    if (tok.length < 2) return;
    if (tok[0] === tok[1]) {
      const r = RANKS.indexOf(tok[0]);
      if (r < 0) return;
      if (plus) for (let x = r; x < 13; x++) set(RANKS[x] + RANKS[x], f);
      else set(tok, f);
      return;
    }
    let hi = tok[0], lo = tok[1];
    if (RANKS.indexOf(hi) < RANKS.indexOf(lo)) [hi, lo] = [lo, hi];
    const sfx = tok.slice(2);
    if (plus) {
      for (let k = RANKS.indexOf(lo); k < RANKS.indexOf(hi); k++) addNonPair(hi, RANKS[k], sfx, f);
    } else addNonPair(hi, lo, sfx, f);
  });
  function addNonPair(hi, lo, sfx, f) {
    if (RANKS.indexOf(hi) < 0 || RANKS.indexOf(lo) < 0 || hi === lo) return;
    if (sfx !== 'o') set(hi + lo + 's', f);
    if (sfx !== 's') set(hi + lo + 'o', f);
  }
  return map;
}
function rangeToCombos(map, dead) {
  const out = [];
  const d = new Set(dead || []);
  for (const h in map) {
    if (!(map[h] > 0)) continue;
    for (const c of handCombos(h)) if (!d.has(c[0]) && !d.has(c[1])) out.push({ c, w: map[h] });
  }
  return out;
}
function rangePct(map) {
  let s = 0;
  for (const h in map) s += handCombosCount(h) * (map[h] || 0);
  return s / 1326 * 100;
}

/* ===== 5–7 card evaluator ===== */
const BASE = 759375; // 15^5
function enc(arr) { let v = 0; for (let i = 0; i < 5; i++) v = v * 15 + (arr[i] !== undefined ? arr[i] + 1 : 0); return v; }
function straightHigh(m) {
  for (let h = 12; h >= 4; h--) { const mask = 0x1F << (h - 4); if ((m & mask) === mask) return h; }
  if ((m & 0x100F) === 0x100F) return 3;
  return -1;
}
function evalHand(cs) {
  const cnt = new Array(13).fill(0), sm = [0, 0, 0, 0], sc = [0, 0, 0, 0];
  let rm = 0;
  for (const c of cs) { const r = c >> 2, s = c & 3; cnt[r]++; sc[s]++; sm[s] |= 1 << r; rm |= 1 << r; }
  let fs = -1;
  for (let s = 0; s < 4; s++) if (sc[s] >= 5) fs = s;
  if (fs >= 0) { const h = straightHigh(sm[fs]); if (h >= 0) return 8 * BASE + h; }
  const quads = [], trips = [], pairs = [], singles = [];
  for (let r = 12; r >= 0; r--) {
    if (cnt[r] === 4) quads.push(r); else if (cnt[r] === 3) trips.push(r);
    else if (cnt[r] === 2) pairs.push(r); else if (cnt[r] === 1) singles.push(r);
  }
  if (quads.length) {
    const q = quads[0];
    let k = -1; for (let r = 12; r >= 0; r--) if (r !== q && cnt[r]) { k = r; break; }
    return 7 * BASE + enc([q, k]);
  }
  if (trips.length && (trips.length > 1 || pairs.length)) {
    const t = trips[0];
    const p = Math.max(trips[1] !== undefined ? trips[1] : -1, pairs[0] !== undefined ? pairs[0] : -1);
    return 6 * BASE + enc([t, p]);
  }
  if (fs >= 0) {
    const top = []; for (let r = 12; r >= 0 && top.length < 5; r--) if (sm[fs] & (1 << r)) top.push(r);
    return 5 * BASE + enc(top);
  }
  const sh = straightHigh(rm);
  if (sh >= 0) return 4 * BASE + sh;
  const desc = []; for (let r = 12; r >= 0; r--) if (cnt[r]) desc.push(r);
  if (trips.length) { const t = trips[0]; return 3 * BASE + enc([t, ...desc.filter(r => r !== t).slice(0, 2)]); }
  if (pairs.length >= 2) {
    const [p1, p2] = pairs;
    const k = desc.filter(r => r !== p1 && r !== p2)[0];
    return 2 * BASE + enc([p1, p2, k]);
  }
  if (pairs.length) { const p = pairs[0]; return BASE + enc([p, ...desc.filter(r => r !== p).slice(0, 3)]); }
  return enc(desc.slice(0, 5));
}
const CAT_VI = ['Mậu thầu (High Card)', 'Một đôi (One Pair)', 'Hai đôi (Two Pair)', 'Bộ ba (Three of a Kind)', 'Sảnh (Straight)', 'Thùng (Flush)', 'Cù lũ (Full House)', 'Tứ quý (Four of a Kind)', 'Thùng phá sảnh (Straight Flush)'];
function handCat(score) { return Math.floor(score / BASE); }

/* ===== Equity ===== */
function rng() { return Math.random(); }
function equityCalc(hero, villain, board, iters) {
  // villain: {cards:[a,b]} or {combos:[{c,w}]}
  iters = iters || 30000;
  const dead = new Set([...hero, ...board]);
  let combos;
  if (villain.cards) {
    if (villain.cards.some(c => dead.has(c))) return { error: 'Bài trùng nhau giữa Hero, Villain và Board.' };
    combos = [{ c: villain.cards, w: 1 }];
  } else {
    combos = villain.combos.filter(o => !dead.has(o.c[0]) && !dead.has(o.c[1]));
    if (!combos.length) return { error: 'Range của Villain trống sau khi loại bỏ các lá đã xuất hiện.' };
  }
  const need = 5 - board.length;
  let win = 0, tie = 0, lose = 0, n = 0;
  const cats = new Array(9).fill(0);
  // exact enumeration when villain fixed and need<=2
  if (combos.length === 1 && need <= 2) {
    const vc = combos[0].c;
    const deck = [];
    for (let c = 0; c < 52; c++) if (!dead.has(c) && c !== vc[0] && c !== vc[1]) deck.push(c);
    const run = (b) => {
      const hs = evalHand([...hero, ...b]), vs = evalHand([...vc, ...b]);
      cats[handCat(hs)]++;
      if (hs > vs) win++; else if (hs < vs) lose++; else tie++; n++;
    };
    if (need === 0) run(board);
    else if (need === 1) for (const x of deck) run([...board, x]);
    else for (let i = 0; i < deck.length; i++) for (let j = i + 1; j < deck.length; j++) run([...board, deck[i], deck[j]]);
    return { win: win / n, tie: tie / n, lose: lose / n, n, exact: true, cats: cats.map(x => x / n) };
  }
  const tot = combos.reduce((s, o) => s + o.w, 0);
  const cum = []; let acc = 0; for (const o of combos) { acc += o.w; cum.push(acc); }
  const base = []; for (let c = 0; c < 52; c++) if (!dead.has(c)) base.push(c);
  const deck = base.slice();
  for (let it = 0; it < iters; it++) {
    const x = rng() * tot;
    let lo = 0, hi = cum.length - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < x) lo = m + 1; else hi = m; }
    const vc = combos[lo].c;
    // draw `need` cards excluding vc
    let L = deck.length;
    const b = board.slice();
    let k = 0;
    while (b.length < 5) {
      const idx = k + Math.floor(rng() * (L - k));
      const t = deck[idx]; deck[idx] = deck[k]; deck[k] = t; k++;
      if (t === vc[0] || t === vc[1]) continue;
      b.push(t);
    }
    const hs = evalHand([...hero, ...b]), vs = evalHand([...vc, ...b]);
    cats[handCat(hs)]++;
    if (hs > vs) win++; else if (hs < vs) lose++; else tie++;
    n++;
  }
  return { win: win / n, tie: tie / n, lose: lose / n, n, exact: false, cats: cats.map(x => x / n) };
}

/* ===== Board texture ===== */
function boardTexture(board) {
  const ranks = board.map(c => c >> 2).sort((a, b) => b - a);
  const suits = board.map(c => c & 3);
  const sc = [0, 0, 0, 0]; suits.forEach(s => sc[s]++);
  const maxSuit = Math.max(...sc);
  const uniq = [...new Set(ranks)];
  const paired = uniq.length < ranks.length;
  const trips = ranks.some(r => ranks.filter(x => x === r).length >= 3);
  let rm = 0; uniq.forEach(r => { rm |= 1 << r; if (r === 12) rm |= 0; });
  // straight potential: max distinct ranks inside any 5-rank window (with wheel)
  let maxWin = 0;
  const rl = uniq.slice(); if (uniq.includes(12)) rl.push(-1);
  for (let lo = -1; lo <= 8; lo++) { const c = rl.filter(r => r >= lo && r <= lo + 4).length; maxWin = Math.max(maxWin, c); }
  const n = board.length;
  const flushStatus = maxSuit >= 3 ? (n === 3 ? 'Monotone (3 lá cùng chất)' : maxSuit >= 4 ? '4 lá cùng chất' : 'Có thể đã có Flush') : maxSuit === 2 ? 'Two-tone (2 lá cùng chất – có Flush Draw)' : 'Rainbow (không cùng chất)';
  const straightComplete = maxWin >= 3;
  let wet = 0;
  if (maxSuit === 2) wet += 2; if (maxSuit >= 3) wet += 3;
  if (maxWin >= 3) wet += 3; else if (maxWin === 2) {
    // check gap
    let close = false; for (let i = 0; i < uniq.length; i++) for (let j = i + 1; j < uniq.length; j++) if (Math.abs(uniq[i] - uniq[j]) <= 2) close = true;
    if (close) wet += 1;
  }
  if (paired) wet -= 1;
  const high = ranks[0];
  const bway = ranks.filter(r => r >= 8).length;
  let level = wet <= 1 ? 'Khô (Dry)' : wet <= 3 ? 'Trung tính (Semi-wet)' : 'Ướt (Wet)';
  return { ranks, high, paired, trips, maxSuit, maxWin, flushStatus, straightComplete, wet, level, bway, n };
}

if (typeof module !== 'undefined') module.exports = { RANKS, RK, cardId, cardStr, parseCards, handAt, ALL_HANDS, handCombos, classOf, parseRange, rangeToCombos, rangePct, evalHand, handCat, equityCalc, boardTexture, CAT_VI };
