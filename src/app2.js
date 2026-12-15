/* ===== PREFLOP: generator, explanation ===== */
const HIDX = {}; for (let i = 0; i < 13; i++) for (let j = 0; j < 13; j++) HIDX[handAt(i, j)] = [i, j];
const POS = POS9;
function seatXY(rel, n) { const ang = Math.PI / 2 + rel * 2 * Math.PI / n; return [50 + 47 * Math.cos(ang), 50 + 54 * Math.sin(ang)]; }
function potOf(ch) {
  if (ch.grp === 'RFI') return 2.5;
  if (ch.grp === 'vsOpen') return 2.5 + ch.o - (ch.vil === 'SB' ? 0.5 : 0) - (ch.vil === 'BB' ? 1 : 0);
  return 2.5 + 2.2 + ch.sz - (ch.hero === 'SB' ? 0.5 : 0) - (ch.vil === 'BB' ? 1 : 0) - (ch.vil === 'SB' ? 0.5 : 0);
}
function seatStates(ch) {
  const P = posList(ch.t), hi = P.indexOf(ch.hero), vi = P.indexOf(ch.vil);
  const out = {};
  P.forEach((p, k) => {
    if (ch.grp === 'vs3bet') { out[p] = p === ch.hero ? 'Open 2.2 · đến lượt' : p === ch.vil ? `3-Bet ${ch.sz}` : 'Fold'; return; }
    if (ch.grp === 'vsOpen' && p === ch.vil) { out[p] = ch.st === 12 ? 'All-in 12' : `Raise ${ch.o}`; return; }
    if (p === ch.hero) { out[p] = 'Đến lượt bạn'; return; }
    const acted = ch.grp === 'RFI' ? k < hi : (k < hi && p !== ch.vil);
    out[p] = acted ? 'Fold' : p === 'SB' ? '0.5bb' : p === 'BB' ? '1bb + ante' : 'Chờ';
  });
  return out;
}
function feltHTML(ch, heroCards, center) {
  const P = posList(ch.t), hi = P.indexOf(ch.hero), st = seatStates(ch);
  const seats = P.map((p, k) => {
    const rel = (k - hi + P.length) % P.length, [x, y] = seatXY(rel, P.length);
    const cls = p === ch.hero ? 'hero' : (ch.vil && p === ch.vil) ? 'vil' : st[p] === 'Fold' ? 'fold' : '';
    return `<div class="seat ${cls}" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%"><b>${p}${p === ch.hero ? ' · Bạn' : ''}</b>${esc(st[p])}</div>`;
  }).join('');
  return `<div style="padding:26px 40px 44px"><div class="felt">${seats}<div class="center"><div>${center || ''}</div></div></div></div>`;
}
function neighborDiff(ch, h) {
  const [i, j] = HIDX[h]; const f0 = chartFreq(ch, h); const t0 = topAct(f0);
  for (const [di, dj] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
    const a = i + di, b = j + dj; if (a < 0 || b < 0 || a > 12 || b > 12) continue;
    if (topAct(chartFreq(ch, handAt(a, b))) !== t0) return true;
  }
  return false;
}
function topAct(f) { let k = 'fold', v = -1; for (const a in f) if (f[a] > v) { v = f[a]; k = a; } return k; }
function genPre(rng = Math.random, grp = 'all', t = 'all', st = 'all') {
  const pool = CHARTS.filter(c => (grp === 'all' || c.grp === grp) && (t === 'all' || c.t === t) && (st === 'all' || c.st === +st));
  const ch = pool[Math.floor(rng() * pool.length)];
  const ws = ALL_HANDS.map(h => {
    const f = chartFreq(ch, h), mx = Math.max(...Object.values(f));
    if (mx < 0.9) return 4;
    if (neighborDiff(ch, h)) return 3;
    return (f.fold || 0) < 1 ? 1 : 0.2;
  });
  let x = rng() * ws.reduce((a, b) => a + b, 0), k = 0;
  while (x > ws[k]) { x -= ws[k]; k++; }
  const h = ALL_HANDS[Math.min(k, 168)];
  const r1 = RANKS.indexOf(h[0]), r2 = RANKS.indexOf(h[1]);
  const s1 = Math.floor(rng() * 4);
  let s2 = s1;
  if (h.length === 2 || h[2] === 'o') { s2 = (s1 + 1 + Math.floor(rng() * 3)) % 4; }
  const f = chartFreq(ch, h), mx = Math.max(...Object.values(f));
  const diff = mx < 0.75 ? 'Khó' : neighborDiff(ch, h) ? 'Trung bình' : 'Dễ';
  return { ch, h, cards: [r1 * 4 + s1, r2 * 4 + s2], f, diff };
}
function handFeat(h) {
  const hi = RANKS.indexOf(h[0]), lo = RANKS.indexOf(h[1]);
  return { pair: h.length === 2, hi, lo, suited: h[2] === 's', gap: hi - lo, bway: hi >= 8 && lo >= 8, ace: hi === 12 };
}
function handDesc(h) {
  const F = handFeat(h);
  if (F.pair) return F.hi >= 8 ? 'Pocket pair cao – rất mạnh preflop, chủ yếu chơi để lấy value.' : F.hi >= 4 ? 'Pocket pair trung bình – có set value và showdown value, nhưng khó chơi khi xuất hiện overcard.' : 'Pocket pair nhỏ – giá trị chính đến từ việc trúng set (~12% trên flop), cần implied odds.';
  if (F.ace && F.suited) return F.lo <= 3 ? 'Axs thấp: lá A làm blocker (giảm combo AA/AK của đối thủ), có wheel straight và nut flush – ứng viên bluff 3-bet/4-bet điển hình.' : F.lo >= 8 ? 'Ace + broadway suited – rất mạnh, dominate nhiều hand Ax và broadway yếu hơn.' : 'Axs – có nut flush potential, nhưng kicker trung bình dễ bị dominate khi trúng lá A.';
  if (F.bway) return F.suited ? 'Broadway suited – equity cao, playability tốt (straight, flush, top pair kicker mạnh).' : 'Broadway offsuit – khá mạnh, nhưng trước range chặt dễ bị dominate (reverse implied odds).';
  if (F.ace) return F.lo >= 6 ? 'Ax offsuit kicker khá – đủ tốt ở vị trí muộn, dễ bị dominate ở vị trí sớm.' : 'Ax offsuit kicker yếu – trúng A thường gặp A kicker tốt hơn; chỉ chơi ở vị trí muộn hoặc blind.';
  if (F.suited && F.gap <= 2) return 'Suited connector / gapper – playability tốt (straight + flush), ít khi bị dominate, hợp với pot có vị trí.';
  if (F.suited) return 'Suited không kết nối – thêm khoảng 3% equity nhờ flush, nhưng hiếm khi trúng mạnh.';
  if (F.gap <= 1 && F.hi >= 5) return 'Offsuit connector – có khả năng straight nhưng thiếu flush, hiện thực hóa equity kém khi out of position.';
  return 'Offsuit, không kết nối – rất khó hiện thực hóa equity và dễ bị dominate.';
}
function whyNot(ch, h, f, a) {
  const F = handFeat(h);
  if (a === 'fold') return 'Fold bỏ đi EV dương: hand này nằm trong range tiếp tục của tình huống.';
  if (a === 'raise' || (a === 'allin' && ch.grp === 'RFI')) return `${a === 'allin' ? 'Shove' : 'Open'} hand này từ ${ch.hero} có EV thấp hơn Fold: còn ${posList(ch.t).length - 1 - posList(ch.t).indexOf(ch.hero)} người phía sau có thể có hand mạnh hơn${a === 'allin' ? ' và sẽ call all-in' : ''}.`;
  if (a === 'call' && ch.st === 12) return `Equity của hand này so với range all-in của ${ch.vil} thấp hơn pot odds – call all-in có EV âm (và còn đặt cả tournament life vào rủi ro).`;
  if (a === 'call') return ((f['3bet'] || 0) + (f['4bet'] || 0) + (f.allin || 0)) > 0.5 ? 'Call làm mất value – hand đủ mạnh để re-raise, xây pot và cô lập đối thủ.' : ch.hero === 'SB' ? 'Flat call ở SB vừa out of position vừa bị BB squeeze – chiến lược 3-bet/fold tốt hơn.' : 'Call với hand này thường bị dominate hoặc thiếu playability để hiện thực hóa equity.';
  if (a === '3bet' || a === '4bet' || a === 'allin') return f.call > 0.5 ? 'Hand phù hợp để call hơn: re-raise sẽ đẩy hand yếu hơn fold và chỉ bị hand mạnh hơn tiếp tục.' : F.pair || F.bway ? 'Không đủ mạnh để re-raise value trước range này.' : 'Không đủ mạnh để value, cũng thiếu thuộc tính của hand bluff tốt (blocker A, suited, playability).';
  return '';
}
function decisionLine(f) {
  const ks = Object.keys(f).sort((a, b) => f[b] - f[a]);
  const mx = f[ks[0]];
  if ((f.fold || 0) >= 0.999) return 'Hand nằm ngoài range: EV của việc tiếp tục thấp hơn Fold (Fold = 0 EV).';
  if (mx < 0.75) return `Hand nằm ở rìa range nên chiến lược tham khảo trộn: ${ks.filter(k => f[k] > 0.01).map(k => `${Math.round(f[k] * 100)}% ${ACT[k].l}`).join(', ')}. Các lựa chọn có EV gần nhau – trộn tần suất giúp range khó bị khai thác.`;
  return `Hành động chính: ${ACT[ks[0]].l} (${Math.round(mx * 100)}%).`;
}
function gradePre(sc, a) {
  const f = sc.f, mx = Math.max(...Object.values(f)), fa = f[a] || 0;
  const ok = fa >= 0.3 || fa === mx;
  const level = fa === mx ? 'best' : fa >= 0.3 ? 'mix' : fa > 0 ? 'low' : 'no';
  let err = null;
  if (fa < 0.1) {
    if (a === 'fold') err = 'Overfold';
    else if (a === 'raise' || (a === 'allin' && sc.ch.grp === 'RFI')) err = ['UTG', 'MP'].includes(sc.ch.hero) ? 'Poor Position Awareness' : 'Poor Range Construction';
    else if (a === 'call') err = 'Overcall';
    else err = 'Overbluff';
  }
  return { ok, level, score: mx ? fa / mx : 0, err };
}
function resultPreHTML(sc, a, g) {
  const f = sc.f, opts = sc.ch.options;
  const v = g.level === 'best' ? ['ok', 'Tối ưu – đúng hành động chính'] : g.level === 'mix' ? ['mix', 'Chấp nhận được – một phần của chiến lược trộn'] : g.level === 'low' ? ['no', 'Tần suất rất thấp – chưa tối ưu'] : ['no', 'Không nằm trong chiến lược tham khảo'];
  return `<div class="verdict ${v[0]}">${v[1]}</div>
  <div class="stack-sm" style="margin-top:14px">${freqBars(f, opts)}</div>
  <h3 style="margin-top:16px">Lý do</h3>
  <ul class="ul"><li>${esc(handDesc(sc.h))}</li><li>${esc(decisionLine(f))}</li><li>${esc(sc.ch.why)}</li></ul>
  <h3 style="margin-top:14px">Vì sao các action khác không tối ưu</h3>
  <ul class="ul">${opts.filter(k => (f[k] || 0) < 0.05).map(k => `<li><b>${ACT[k].l}:</b> ${esc(whyNot(sc.ch, sc.h, f, k))}</li>`).join('') || '<li>Tất cả action đều xuất hiện trong chiến lược với tần suất đáng kể.</li>'}</ul>
  ${g.err ? `<p class="small" style="margin-top:10px">Ghi nhận lỗi: <b class="bad">${g.err}</b> – ${ERR_VI[g.err]}.</p>` : ''}`;
}

const PRE = { grp: 'all', t: 'all', st: 'all', sc: null, ans: null, sess: { n: 0, ok: 0, run: 0 } };
PAGES.preflop = {
  view() {
    if (!PRE.sc) PRE.sc = genPre(Math.random, PRE.grp, PRE.t, PRE.st);
    const sc = PRE.sc, ch = sc.ch;
    const g = PRE.ans ? gradePre(sc, PRE.ans) : null;
    return `<div class="ph"><div><h1>Range Trainer</h1><p>Luyện thuộc range theo từng ô của ma trận: tournament 9-max / 8-max, BB ante, stack 40/30/25/20/12bb. Chọn hành động – hệ thống chấm theo tần suất của chart tham khảo (ChipEV) và giải thích vì sao hand nằm ở đó trong range.</p></div></div>
<div class="pan" style="margin-bottom:16px"><div class="fields">
  <div><label class="f" for="pT">Bàn</label><select id="pT" data-in="preF" data-k="t"><option value="all">9-max & 8-max</option><option value="9max" ${PRE.t === '9max' ? 'selected' : ''}>9-max</option><option value="8max" ${PRE.t === '8max' ? 'selected' : ''}>8-max</option></select></div>
  <div><label class="f" for="pS">Stack</label><select id="pS" data-in="preF" data-k="st"><option value="all">Mọi stack</option>${STACK_OPTS.map(([v, l]) => `<option value="${v}" ${PRE.st == v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
  <div><label class="f" for="pG">Tình huống</label><select id="pG" data-in="preF" data-k="grp">${[['all', 'Tất cả'], ['RFI', 'Mở pot (Open / Shove)'], ['vsOpen', 'Đối mặt Open / All-in'], ['vs3bet', 'Đối mặt 3-Bet']].map(([k, l]) => `<option value="${k}" ${PRE.grp === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
</div></div>
<div class="split">
  <section class="pan">
    <div class="row between"><div class="row"><span class="tag gold">${ch.name}</span><span class="tag">${ch.t === '9max' ? '9-max' : '8-max'} · ${ch.st}bb</span><span class="tag">Độ khó: ${sc.diff}</span></div>${DEMO}</div>
    ${feltHTML(ch, sc.cards, `<b>Pot</b><div class="pot num">${fmt(potOf(ch), 1)}bb</div>`)}
    <div class="row" style="justify-content:center;gap:14px;margin-top:0">${cardsHTML(sc.cards, 'lg')}<div><div class="mute small">Hand của bạn</div><div style="font-size:22px;font-weight:800">${sc.h}</div><div class="mute small">${handCombosCount(sc.h)} combo</div></div></div>
    <dl class="kv" style="margin-top:16px">
      <dt>Hero</dt><dd>${ch.hero}</dd><dt>Đối thủ</dt><dd>${ch.vil === '—' ? 'Chưa có (mọi người fold)' : ch.vil}</dd>
      <dt>Bàn</dt><dd>${ch.t === '9max' ? '9-max' : '8-max'}</dd><dt>Stack size</dt><dd>${ch.st}bb</dd><dt>Effective stack</dt><dd>${ch.st}bb</dd><dt>Blind / Ante</dt><dd>0.5bb / 1bb · BB ante 1bb</dd>
    </dl>
    <p class="small" style="margin:12px 0 0"><b>Action trước bạn:</b> ${esc(ch.pre)}</p>
  </section>
  <section class="pan">
    <h2>Bạn sẽ làm gì?</h2>
    <div class="opts" style="margin-top:12px">${ch.options.map(k => { let c = ''; if (PRE.ans) { const fk = sc.f[k] || 0; if (fk === Math.max(...Object.values(sc.f))) c = 'best'; if (k === PRE.ans) c += ' pick'; } return `<button class="opt ${c}" data-a="preAns" data-k="${k}" ${PRE.ans ? 'disabled' : ''}>${ACT[k].l}</button>`; }).join('')}</div>
    <div style="margin-top:16px">${g ? resultPreHTML(sc, PRE.ans, g) : '<p class="mute">Phân tích đầy đủ (tần suất, lý do, vì sao action khác không tối ưu) sẽ hiện sau khi bạn chọn.</p>'}</div>
    ${g ? `<div class="row" style="margin-top:16px"><button class="btn pri" data-a="preNext">Tình huống tiếp theo</button><button class="btn ghost" data-a="preToMatrix">Xem range đầy đủ</button></div>` : ''}
    <div class="row mute small" style="margin-top:18px;gap:16px"><span>Phiên này: <b class="num">${PRE.sess.ok}/${PRE.sess.n}</b> đúng</span><span>Chuỗi đúng: <b class="num">${PRE.sess.run}</b></span></div>
  </section>
</div>`;
  }
};
IN.preF = el => { PRE[el.dataset.k] = el.value; PRE.sc = genPre(Math.random, PRE.grp, PRE.t, PRE.st); PRE.ans = null; rerender(); };
A.preAns = el => {
  if (PRE.ans) return; PRE.ans = el.dataset.k;
  const g = gradePre(PRE.sc, PRE.ans);
  PRE.sess.n++; if (g.ok) { PRE.sess.ok++; PRE.sess.run++; } else PRE.sess.run = 0;
  bump('dec');
  record({ mod: 'preflop', ok: g.ok, score: g.score, err: g.err, tag: 'pre' });
  rerender();
};
A.preNext = () => { PRE.sc = genPre(Math.random, PRE.grp, PRE.t, PRE.st); PRE.ans = null; rerender(); };
A.preToMatrix = () => { RM.t = PRE.sc.ch.t; RM.st = PRE.sc.ch.st; RM.pos = 'all'; RM.grp = 'all'; RM.chart = PRE.sc.ch.id; RM.sel = PRE.sc.h; RM.tab = 'mx'; go('range'); };

/* ===== RANGE MATRIX ===== */
const RM = { tab: 'mx', t: '9max', st: 40, chart: '9max-40-BTN-rfi', sel: null, hl: 'all', pos: 'all', grp: 'all', ex: null };
function cellFill(f) {
  const order = ['allin', '4bet', '3bet', 'raise', 'call'];
  let h = '';
  for (const k of order) if (f[k] > 0) h += `<i style="width:${f[k] * 100}%;background:${ACT[k].c}"></i>`;
  return `<span class="fill">${h}</span>`;
}
function matrixHTML(ch, opt = {}) {
  let h = `<div class="mx" role="grid" aria-label="Hand matrix 13×13" id="${opt.id || 'mx'}">`;
  for (let i = 0; i < 13; i++) for (let j = 0; j < 13; j++) {
    const hd = handAt(i, j);
    if (opt.cellClass) { h += `<button class="cell ${opt.cellClass(hd)}" data-h="${hd}" aria-label="${hd}"><span>${hd}</span></button>`; continue; }
    const f = chartFreq(ch, hd);
    const dim = opt.hl && opt.hl !== 'all' && !((f[opt.hl] || 0) > 0);
    h += `<button class="cell ${dim ? 'dim' : ''} ${opt.sel === hd ? 'sel' : ''}" data-a="cell" data-h="${hd}" aria-label="${hd}">${cellFill(f)}<span>${hd}</span></button>`;
  }
  return h + '</div>';
}
function chartStats(ch) {
  const tot = {}; ALL_HANDS.forEach(h => { const f = chartFreq(ch, h), n = handCombosCount(h); for (const k in f) tot[k] = (tot[k] || 0) + f[k] * n; });
  return tot;
}
PAGES.range = {
  view() {
    return `<div class="ph"><div><h1>Range Matrix 13×13</h1><p>Range tournament 9-max / 8-max, BB ante. Đường chéo: pocket pair · trên phải: suited · dưới trái: offsuit. Màu thể hiện tần suất từng action.</p></div>
<div class="seg">${[['mx', 'Range Matrix'], ['read', 'Luyện đọc Range']].map(([k, l]) => `<button class="${RM.tab === k ? 'on' : ''}" data-a="rmTab" data-t="${k}">${l}</button>`).join('')}</div></div>
${RM.tab === 'mx' ? matrixPage() : readPage()}`;
  },
  after() { bindMatrixTip(); bindPaint(); }
};
function matrixPage() {
  const list = CHARTS.filter(c => c.t === RM.t && c.st === +RM.st && (RM.pos === 'all' || c.hero === RM.pos) && (RM.grp === 'all' || c.grp === RM.grp));
  if (!list.find(c => c.id === RM.chart) && list.length) RM.chart = list[0].id;
  const ch = CHARTS.find(c => c.id === RM.chart);
  const st = chartStats(ch);
  const keys = ['raise', 'allin', 'call', '3bet', '4bet', 'fold'].filter(k => st[k] > 0);
  const sel = RM.sel ? chartFreq(ch, RM.sel) : null;
  return `<div class="pan">
  <div class="fields">
    <div><label class="f" for="fTab">Bàn</label><select id="fTab" data-in="rmSet" data-k="t"><option value="9max" ${RM.t === '9max' ? 'selected' : ''}>9-max</option><option value="8max" ${RM.t === '8max' ? 'selected' : ''}>8-max</option></select></div>
    <div><label class="f" for="fStack">Stack depth</label><select id="fStack" data-in="rmSet" data-k="st">${STACK_OPTS.map(([v, l]) => `<option value="${v}" ${+RM.st === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
    <div><label class="f" for="fPos">Position</label><select id="fPos" data-in="rmSet" data-k="pos"><option value="all">Tất cả</option>${posList(RM.t).map(p => `<option ${RM.pos === p ? 'selected' : ''}>${p}</option>`).join('')}</select></div>
    <div><label class="f" for="fGrp">Facing action</label><select id="fGrp" data-in="rmSet" data-k="grp">${[['all', 'Tất cả'], ['RFI', 'Chưa ai vào pot'], ['vsOpen', 'Đối mặt Open / All-in'], ['vs3bet', 'Đối mặt 3-Bet']].map(([k, l]) => `<option value="${k}" ${RM.grp === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
    <div><label class="f" for="fAct">Action</label><select id="fAct" data-in="rmSet" data-k="hl"><option value="all">Hiện tất cả</option>${['raise', 'allin', 'call', '3bet'].map(k => `<option value="${k}" ${RM.hl === k ? 'selected' : ''}>Chỉ ${ACT[k].l}</option>`).join('')}</select></div>
  </div>
  <div class="row" style="margin-top:12px">${list.length ? list.map(c => `<button class="btn sm ${c.id === RM.chart ? 'pri' : ''}" data-a="rmChart" data-c="${c.id}">${c.name}</button>`).join('') : '<span class="mute small">Không có range cho bộ lọc này.</span>'}</div>
</div>
<div class="split" style="margin-top:16px">
  <section class="pan">
    <div class="row between" style="margin-bottom:10px"><h2>${ch.name}</h2>${DEMO}</div>
    ${matrixHTML(ch, { hl: RM.hl, sel: RM.sel })}
    <div class="legend" style="margin-top:12px">${keys.map(k => `<span><i style="background:${ACT[k].c}"></i>${ACT[k].l} <b class="num">${fmt(st[k] / 1326 * 100, 1)}%</b></span>`).join('')}</div>
  </section>
  <section class="pan">
    <h3>Tình huống</h3><p class="small" style="margin:6px 0">${ch.t === '9max' ? '9-max' : '8-max'} · ${ch.st}bb · ${esc(ch.pre)}</p><p class="small mute" style="margin:0 0 14px">${esc(ch.why)}</p>
    ${sel ? `<div class="row" style="gap:14px"><div style="font-size:34px;font-weight:800">${RM.sel}</div><div class="mute small">${handCombosCount(RM.sel)} combo<br>${RM.sel.length === 2 ? 'Pocket pair' : RM.sel[2] === 's' ? 'Suited' : 'Offsuit'}</div></div>
    <div class="stack-sm" style="margin-top:12px">${freqBars(sel, [...ch.options.filter(k => k !== 'fold'), 'fold'])}</div>
    <ul class="ul small" style="margin-top:12px"><li>${esc(handDesc(RM.sel))}</li><li>${esc(decisionLine(sel))}</li></ul>` : '<p class="mute">Bấm vào một ô để xem action, tần suất và lý do.</p>'}
    <p class="note" style="margin-top:16px">Range tham khảo cho tournament (ChipEV, BB ante 1bb, open 2.2bb ở 40bb, 2.1bb ở 30bb, 2bb ở 25bb và 20bb; 3-bet ở 25bb và 20bb là all-in), được tạo từ thứ tự sức mạnh hand tính bằng engine equity và tỷ lệ range theo vị trí. Đây là dữ liệu huấn luyện minh họa, không phải output của solver, và chưa tính ICM.</p>
  </section>
</div>`;
}
A.rmTab = el => { RM.tab = el.dataset.t; rerender(); };
A.rmChart = el => { RM.chart = el.dataset.c; RM.sel = null; rerender(); };
A.cell = el => { RM.sel = el.dataset.h; rerender(); };
IN.rmSet = el => { const k = el.dataset.k; RM[k] = k === 'st' ? +el.value : el.value; if (k === 't' && RM.pos !== 'all' && !posList(RM.t).includes(RM.pos)) RM.pos = 'all'; RM.sel = null; rerender(); };
function bindMatrixTip() {
  const mx = $('#mx'); const tip = $('#tip'); if (!mx || !tip) return;
  const ch = CHARTS.find(c => c.id === RM.chart);
  mx.onpointermove = e => {
    if (e.pointerType !== 'mouse') return;
    const c = e.target.closest('.cell'); if (!c) { tip.style.display = 'none'; return; }
    const h = c.dataset.h, f = chartFreq(ch, h);
    tip.innerHTML = `<b>${h}</b> · ${handCombosCount(h)} combo<br>${Object.keys(f).sort((a, b) => f[b] - f[a]).map(k => `${ACT[k].l}: ${Math.round(f[k] * 100)}%`).join(' · ')}<br><span style="opacity:.75">${esc(handDesc(h))}</span>`;
    tip.style.display = 'block'; if (typeof i18n === 'function') i18n(tip);
    const x = Math.min(e.clientX + 14, window.innerWidth - 250), y = Math.min(e.clientY + 14, window.innerHeight - 140);
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
  };
  mx.onpointerleave = () => { tip.style.display = 'none'; };
}

/* --- range reading exercise --- */
function newRangeEx() {
  const ch = CHARTS[Math.floor(Math.random() * CHARTS.length)];
  let target, label;
  if (ch.grp === 'RFI') { target = ch.options[1]; label = target === 'allin' ? 'open shove (all-in)' : 'open raise'; }
  else if (ch.st === 12) { target = 'call'; label = 'call all-in'; }
  else if (Math.random() < 0.5) { target = ch.options[2]; label = target === 'allin' ? 're-raise all-in' : '3-bet'; }
  else { target = 'cont'; label = 'tiếp tục (call hoặc re-raise)'; }
  const ans = new Set(ALL_HANDS.filter(h => { const f = chartFreq(ch, h); const v = target === 'cont' ? 1 - (f.fold || 0) : (f[target] || 0); return v >= 0.5; }));
  return { ch, target, label, ans, pick: new Set(), done: null };
}
function readPage() {
  if (!RM.ex) RM.ex = newRangeEx();
  const ex = RM.ex, ch = ex.ch;
  const cls = h => {
    if (!ex.done) return ex.pick.has(h) ? 'pick' : 'plain';
    const a = ex.ans.has(h), p = ex.pick.has(h);
    return a && p ? 'r-ok' : a ? 'r-miss' : p ? 'r-extra' : 'plain';
  };
  const d = ex.done;
  return `<div class="split">
  <section class="pan">
    <div class="row between" style="margin-bottom:10px"><h2>Tô range</h2><span class="mute small num">Đã chọn ${ex.pick.size} ô · ${fmt([...ex.pick].reduce((s, h) => s + handCombosCount(h), 0) / 1326 * 100, 1)}% hand</span></div>
    ${matrixHTML(ch, { id: 'paint', cellClass: cls })}
    ${d ? `<div class="legend" style="margin-top:12px"><span><i style="background:var(--a-call)"></i>Đúng</span><span><i style="box-shadow:inset 0 0 0 2px var(--bad)"></i>Bỏ sót</span><span><i style="background:var(--bad)"></i>Thừa</span></div>` : '<p class="mute small" style="margin:10px 0 0">Bấm hoặc kéo để tô / bỏ tô nhiều ô.</p>'}
  </section>
  <section class="pan">
    <span class="tag gold">${ch.name}</span>
    <h2 style="margin-top:12px">Chọn tất cả hand mà ${ch.hero} sẽ ${ex.label}</h2>
    <p class="small" style="margin:8px 0">${esc(ch.pre)}</p>
    <p class="mute small">Tính các hand có tần suất ≥ 50% trong range tham khảo. Bàn ${ch.t === '9max' ? '9-max' : '8-max'}, stack ${ch.st}bb, BB ante.</p>
    ${d ? `<div class="big" style="margin-top:14px">${d.score}%</div><div class="mute small">Độ khớp (Jaccard) giữa range bạn tô và range tham khảo</div>
    <dl class="kv" style="margin-top:12px"><dt>Đúng</dt><dd class="good">${d.hit} ô</dd><dt>Bỏ sót</dt><dd class="bad">${d.miss} ô</dd><dt>Thừa</dt><dd class="bad">${d.extra} ô</dd></dl>
    <p class="small" style="margin-top:12px">${d.score >= 80 ? 'Rất tốt – bạn nắm range này khá chắc.' : d.score >= 60 ? 'Khá – xem lại các ô bỏ sót/thừa ở rìa range.' : 'Cần ôn lại – mở Range Matrix để xem range đầy đủ.'} ${d.extra > d.miss ? 'Xu hướng: range của bạn quá rộng.' : d.miss > d.extra ? 'Xu hướng: range của bạn quá chặt.' : ''}</p>` : ''}
    <div class="row" style="margin-top:16px">${d ? `<button class="btn pri" data-a="rxNew">Bài mới</button><button class="btn ghost" data-a="rxShow">Xem trong Range Matrix</button>` : `<button class="btn pri" data-a="rxSubmit" ${ex.pick.size ? '' : 'disabled'}>Nộp bài</button><button class="btn ghost" data-a="rxClear">Xóa</button><button class="btn ghost" data-a="rxNew">Đổi bài</button>`}</div>
    <p class="note" style="margin-top:16px">Điểm ≥ 70% được tính là đúng. 5 bài ≥ 80% mở khóa thành tựu Range Master.</p>
  </section>
</div>`;
}
function bindPaint() {
  const el = $('#paint'); if (!el || !RM.ex || RM.ex.done) return;
  let painting = false, mode = true;
  const apply = c => { const h = c.dataset.h; if (mode) RM.ex.pick.add(h); else RM.ex.pick.delete(h); c.className = 'cell ' + (RM.ex.pick.has(h) ? 'pick' : 'plain'); };
  el.onpointerdown = e => { const c = e.target.closest('.cell'); if (!c) return; e.preventDefault(); painting = true; mode = !RM.ex.pick.has(c.dataset.h); apply(c); };
  el.onpointermove = e => { if (!painting) return; const t = document.elementFromPoint(e.clientX, e.clientY); const c = t && t.closest && t.closest('#paint .cell'); if (c && (mode !== RM.ex.pick.has(c.dataset.h))) apply(c); };
  const end = () => { if (painting) { painting = false; rerender(); } };
  el.onpointerup = end; el.onpointerleave = end; el.onpointercancel = end;
}
A.rxClear = () => { RM.ex.pick.clear(); rerender(); };
A.rxNew = () => { RM.ex = newRangeEx(); rerender(); };
A.rxShow = () => { RM.chart = RM.ex.ch.id; RM.tab = 'mx'; RM.sel = null; rerender(); };
A.rxSubmit = () => {
  const ex = RM.ex; let hit = 0, miss = 0, extra = 0;
  ALL_HANDS.forEach(h => { const a = ex.ans.has(h), p = ex.pick.has(h); if (a && p) hit++; else if (a) miss++; else if (p) extra++; });
  const score = Math.round(hit / Math.max(1, hit + miss + extra) * 100);
  ex.done = { hit, miss, extra, score };
  S.range.push(score); if (S.range.length > 200) S.range.shift();
  bump('range');
  const err = score < 70 ? (extra > miss ? 'Poor Range Construction' : ex.ch.grp === 'RFI' ? 'Poor Position Awareness' : 'Overfold') : null;
  record({ mod: 'range', ok: score >= 70, score: score / 100, err });
  if (score >= 80) addXP(20, 'Đọc range xuất sắc');
  rerender();
};

