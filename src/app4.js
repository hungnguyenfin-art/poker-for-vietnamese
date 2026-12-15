/* ===== GTO QUIZ ===== */
const QZ = { lv: 'easy', run: null };
const LV_VI = { easy: 'Easy', mid: 'Intermediate', adv: 'Advanced', mix: 'Tổng hợp' };
function startQuiz() {
  const pool = QUIZ.map((q, i) => i).filter(i => QZ.lv === 'mix' || QUIZ[i].lv === QZ.lv);
  const seen = new Set(S.qSeen.slice(-40));
  const fresh = shuffle(pool.filter(i => !seen.has(i))), old = shuffle(pool.filter(i => seen.has(i)));
  QZ.run = { qs: [...fresh, ...old].slice(0, 10), i: 0, ans: null, res: [] };
}
PAGES.quiz = {
  view() {
    const R = QZ.run;
    const head = `<div class="ph"><div><h1>Range Quiz</h1><p>${QUIZ.length} câu hỏi về Range Matrix theo 3 cấp độ: đọc ma trận, combo, ký hiệu range, range theo vị trí, 3-bet, blocker, range trên board, ICM. Mỗi câu đúng +10 XP.</p></div>
<div class="seg">${Object.entries(LV_VI).map(([k, l]) => `<button class="${QZ.lv === k ? 'on' : ''}" data-a="qzLv" data-l="${k}">${l}</button>`).join('')}</div></div>`;
    if (!R) {
      const m = S.mods.quiz || { a: 0, c: 0 };
      return head + `<div class="split"><section class="pan"><h2>Cấp độ: ${LV_VI[QZ.lv]}</h2>
      <ul class="ul" style="margin-top:10px">${QZ.lv === 'easy' ? '<li>Hand Ranking</li><li>Pot Odds & Outs</li><li>Position</li><li>Basic EV</li>' : QZ.lv === 'mid' ? '<li>Range & Combo</li><li>C-Bet</li><li>3-Bet</li><li>Board Texture</li><li>Bluff</li>' : QZ.lv === 'adv' ? '<li>Mixed Strategy</li><li>Indifference</li><li>Range Construction</li><li>Polarization</li><li>Bluff Catching & River</li><li>Exploitability</li>' : '<li>Trộn ngẫu nhiên mọi cấp độ</li>'}</ul>
      <p class="mute small">Mỗi lượt 10 câu, ưu tiên câu bạn chưa gặp gần đây.</p>
      <button class="btn pri" data-a="qzStart">Bắt đầu</button></section>
      <section class="pan"><h2>Thành tích Quiz</h2><dl class="kv" style="margin-top:12px"><dt>Đã trả lời</dt><dd>${m.a}</dd><dt>Đúng</dt><dd>${m.c}</dd><dt>Tỷ lệ</dt><dd>${m.a ? pct(m.c / m.a, 0) : '—'}</dd></dl></section></div>`;
    }
    if (R.i >= R.qs.length) {
      const c = R.res.filter(Boolean).length, n = R.res.length, p = c / n;
      return head + `<section class="pan" style="max-width:720px"><div class="mute small">Kết quả · ${LV_VI[QZ.lv]}</div><div class="big">${c}/${n}</div>
      <div class="verdict ${p >= 0.8 ? 'ok' : p >= 0.5 ? 'mix' : 'no'}" style="margin-top:14px">Đánh giá năng lực: ${p >= 0.9 ? 'Xuất sắc – sẵn sàng lên cấp độ tiếp theo' : p >= 0.7 ? 'Tốt – nắm vững phần lớn kiến thức' : p >= 0.5 ? 'Trung bình – nên ôn lại các bài liên quan' : 'Cần củng cố – học lại GTO Academy trước'}</div>
      <p class="small" style="margin-top:10px">XP nhận được: <b>+${c * 10}</b></p>
      <div class="row"><button class="btn pri" data-a="qzStart">Làm lượt mới</button><a class="btn ghost" href="#academy">Mở GTO Academy</a></div></section>`;
    }
    const q = QUIZ[R.qs[R.i]];
    return head + `<section class="pan" style="max-width:760px">
      <div class="row between"><span class="tag gold">Câu ${R.i + 1}/${R.qs.length}</span><span class="tag">${LV_VI[q.lv]}</span></div>
      <div class="bar" style="margin:12px 0"><i style="width:${R.i / R.qs.length * 100}%"></i></div>
      <h2 style="font-size:21px">${esc(q.q)}</h2>
      ${q.o.map((o, i) => { let c = ''; if (R.ans !== null) { if (i === q.a) c = 'ok'; else if (i === R.ans) c = 'no'; } return `<button class="qopt ${c}" data-a="qzAns" data-i="${i}" ${R.ans !== null ? 'disabled' : ''}>${esc(o)}</button>`; }).join('')}
      ${R.ans !== null ? `<div class="verdict ${R.ans === q.a ? 'ok' : 'no'}" style="margin-top:14px">${R.ans === q.a ? 'Đúng · +10 XP' : 'Sai'}</div><p class="small">${esc(q.e)}</p>${R.ans !== q.a ? `<p class="small mute">Nhóm lỗi: ${q.err} – ${ERR_VI[q.err]}</p>` : ''}<button class="btn pri" data-a="qzNext">${R.i + 1 < R.qs.length ? 'Câu tiếp' : 'Xem kết quả'}</button>` : ''}
    </section>`;
  }
};
A.qzLv = el => { QZ.lv = el.dataset.l; QZ.run = null; rerender(); };
A.qzStart = () => { startQuiz(); rerender(); };
A.qzAns = el => {
  const R = QZ.run; if (R.ans !== null) return;
  const qi = R.qs[R.i], q = QUIZ[qi]; R.ans = +el.dataset.i;
  const ok = R.ans === q.a; R.res.push(ok);
  S.qSeen.push(qi); if (S.qSeen.length > 100) S.qSeen.shift();
  bump('quiz');
  record({ mod: 'quiz', ok, score: ok ? 1 : 0, err: ok ? null : q.err, tag: q.tag === 'potodds' ? 'potodds' : q.tag === 'combo' ? 'combo' : null });
  rerender();
};
A.qzNext = () => { QZ.run.i++; QZ.run.ans = null; rerender(); };

/* ===== DAILY CHALLENGE ===== */
function numQ(rng, kind) {
  const pick = a => a[Math.floor(rng() * a.length)];
  if (kind === 'po1') {
    const P = pick([40, 60, 80, 100, 120, 150, 200]), B = Math.round(P * pick([0.33, 0.5, 0.66, 0.75, 1, 1.25]));
    const a = Math.round(B / (P + 2 * B) * 1000) / 10;
    const o = [...new Set([a, Math.round(B / (P + B) * 1000) / 10, Math.round(Math.min(B / P, 0.99) * 1000) / 10, Math.round(B / (2 * P + 2 * B) * 1000) / 10])];
    while (o.length < 4) o.push(Math.round((a + o.length * 4.5) * 10) / 10);
    return { q: `Pot ${P}, đối thủ bet ${B}. Equity tối thiểu để call?`, o: shuffle(o, rng).map(x => fmt(x, 1) + '%'), a: fmt(a, 1) + '%', e: `${B} / (${P} + ${B} + ${B}) = ${fmt(a, 1)}%`, tag: 'potodds', err: 'Poor Pot Odds' };
  }
  if (kind === 'po2') {
    const P = pick([60, 80, 100, 150]), B = Math.round(P * pick([0.5, 0.75, 1])), need = B / (P + 2 * B);
    const e = Math.round((need + (rng() < 0.5 ? -1 : 1) * (0.04 + rng() * 0.08)) * 100);
    const call = e / 100 > need;
    return { q: `River: pot ${P}, đối thủ bet ${B}. Bạn ước tính có ${e}% equity (bluff catcher). Call hay Fold?`, o: ['Call', 'Fold'], a: call ? 'Call' : 'Fold', e: `Cần ${pct(need, 1)} equity; bạn có ${e}% → ${call ? 'Call' : 'Fold'}.`, tag: 'potodds', err: call ? 'Overfold' : 'Overcall' };
  }
  if (kind === 'ev1') {
    const P = pick([60, 80, 100, 120]), B = Math.round(P * pick([0.5, 0.75, 1])), f = pick([30, 40, 50, 60]);
    const ev = Math.round((f / 100 * P - (1 - f / 100) * B) * 10) / 10;
    const d = [ev, Math.round(f / 100 * P * 10) / 10, Math.round((f / 100 * (P + B) - (1 - f / 100) * B) * 10) / 10, Math.round((f / 100 * P - B) * 10) / 10];
    const o = [...new Set(d)]; while (o.length < 4) o.push(ev + o.length * 7);
    return { q: `Pot ${P}. Bạn bluff ${B} (không còn equity khi bị call). Đối thủ fold ${f}%. EV của bluff?`, o: shuffle(o, rng).map(x => fmt(x, 1)), a: fmt(ev, 1), e: `EV = ${f}% × ${P} − ${100 - f}% × ${B} = ${fmt(ev, 1)}`, tag: 'ev', err: ev > 0 ? 'Underbluff' : 'Overbluff' };
  }
  const P = pick([60, 100, 150]), B = Math.round(P * pick([0.5, 0.75, 1])), e = pick([20, 25, 30, 35, 40]);
  const ev = Math.round((e / 100 * (P + B) - (1 - e / 100) * B) * 10) / 10;
  const d = [ev, Math.round((e / 100 * (P + 2 * B) - (1 - e / 100) * B) * 10) / 10, Math.round((e / 100 * P - (1 - e / 100) * B) * 10) / 10, Math.round(e / 100 * (P + B) * 10) / 10];
  const o = [...new Set(d)]; while (o.length < 4) o.push(ev + o.length * 6);
  return { q: `Pot ${P}, đối thủ all-in ${B}. Bạn có ${e}% equity. EV của Call?`, o: shuffle(o, rng).map(x => fmt(x, 1)), a: fmt(ev, 1), e: `EV = ${e}% × (${P} + ${B}) − ${100 - e}% × ${B} = ${fmt(ev, 1)}`, tag: 'ev', err: 'Poor Pot Odds' };
}
function comboQ(rng, kind) {
  const pick = a => a[Math.floor(rng() * a.length)], uniq = (a, x) => { const o = [...new Set(a.map(String))]; let k = 1; while (o.length < 4) { const v = String(+x + k * (k % 2 ? 1 : -1) * 2); if (!o.includes(v) && +v > 0) o.push(v); k++; } return o.slice(0, 4); };
  const R13 = 'AKQJT98765432';
  if (kind === 'cb1') {
    const h = pick(ALL_HANDS), n = handCombosCount(h);
    return { q: `Hand ${h} có bao nhiêu combo?`, o: shuffle(['4', '6', '12', '16'], rng), a: String(n), e: h.length === 2 ? 'Pocket pair: 4 lá chọn 2 = 6 combo.' : h[2] === 's' ? 'Suited: một combo mỗi chất = 4 combo.' : 'Offsuit: 4 × 3 = 12 combo.', tag: 'combo', err: 'Poor Range Construction' };
  }
  if (kind === 'cb2') {
    const v = Math.floor(rng() * 4);
    const x = pick(['A', 'K', 'Q', 'J']), y = R13[R13.indexOf(x) + 1 + Math.floor(rng() * 3)];
    const sx = pick(['♠', '♥', '♦', '♣']);
    if (v === 0) return { q: `Bạn cầm ${x}${sx}. Đối thủ còn bao nhiêu combo ${x}${x}?`, o: shuffle(['6', '3', '1', '4'], rng), a: '3', e: `Còn 3 lá ${x} → chọn 2 = 3 combo.`, tag: 'combo', err: 'Poor Range Construction' };
    if (v === 1) return { q: `Bạn cầm ${x}${sx}. Đối thủ còn bao nhiêu combo ${x}${y} (cả suited và offsuit)?`, o: shuffle(['16', '12', '9', '8'], rng), a: '12', e: `3 lá ${x} còn lại × 4 lá ${y} = 12 combo.`, tag: 'combo', err: 'Poor Range Construction' };
    if (v === 2) return { q: `Bạn cầm ${x}${sx}. Đối thủ còn bao nhiêu combo ${x}${y}s?`, o: shuffle(['4', '3', '2', '1'], rng), a: '3', e: `Chất ${sx} của ${x} đã bị bạn giữ → còn 3 chất = 3 combo.`, tag: 'combo', err: 'Poor Range Construction' };
    return { q: `Board có một lá ${y}, bạn cầm ${x}${sx}. Đối thủ còn bao nhiêu combo ${x}${y}?`, o: shuffle(['16', '12', '9', '6'], rng), a: '9', e: `3 lá ${x} × 3 lá ${y} = 9 combo.`, tag: 'combo', err: 'Poor Range Construction' };
  }
  const p = pick(['77', '88', '99', 'TT', 'JJ']), a = pick(['ATs', 'AJs', 'AQs']), o = pick(['AJo', 'AQo', 'AKo']), kq = rng() < 0.5;
  const not = `${p}+, ${a}+, ${o}+${kq ? ', KQs' : ''}`, map = parseRange(not);
  const n = Object.keys(map).reduce((s, h) => s + handCombosCount(h) * map[h], 0);
  const asPct = rng() < 0.4;
  if (asPct) { const v = fmt(n / 13.26, 1) + '%'; const alt = [n / 13.26 * 0.75, n / 13.26 * 1.3, n / 13.26 * 1.6].map(x => fmt(x, 1) + '%'); return { q: `Range ${not} chiếm khoảng bao nhiêu % tổng số combo?`, o: shuffle([v, ...alt], rng), a: v, e: `${n} combo ÷ 1.326 ≈ ${v}.`, tag: 'combo', err: 'Poor Range Construction' }; }
  return { q: `Range ${not} có bao nhiêu combo?`, o: shuffle(uniq([n, n - 12, n + 8, n + 16], n), rng), a: String(n), e: `Pair: ${Object.keys(map).filter(h => h.length === 2).length} × 6; suited: ${Object.keys(map).filter(h => h[2] === 's').length} × 4; offsuit: ${Object.keys(map).filter(h => h[2] === 'o').length} × 12 → ${n} combo.`, tag: 'combo', err: 'Poor Range Construction' };
}
function genDaily(date) {
  const rng = mulberry32(hashStr('pgt-' + date));
  const items = [];
  ['RFI', 'vsOpen', 'vs3bet', 'RFI', 'vsOpen'].forEach(g => items.push({ t: 'pre', sc: genPre(rng, g) }));
  shuffle(QUIZ.slice(), rng).slice(0, 5).forEach(q => items.push({ t: 'num', n: { q: q.q, o: q.o, a: q.o[q.a], e: q.e, tag: q.tag, err: q.err }, cat: 'Kiến thức range' }));
  ['cb1', 'cb2', 'cb3', 'cb2', 'cb3'].forEach(k => items.push({ t: 'num', n: comboQ(rng, k), cat: 'Combo & % range' }));
  return items;
}
const DC = { run: null };
let dcTick = null;
PAGES.daily = {
  view() {
    const d = today(), done = S.daily[d], R = DC.run;
    const hist = Object.entries(S.daily).sort((a, b) => b[0].localeCompare(a[0]));
    const head = `<div class="ph"><div><h1>Daily Challenge</h1><p>Mỗi ngày 15 thử thách về range, giống nhau cho cả ngày: 5 tình huống range preflop · 5 câu kiến thức range · 5 câu đếm combo / % range. Hoàn thành: +100 XP.</p></div><span class="tag gold">Chuỗi ${streak()} ngày</span></div>`;
    if (!R) {
      const ranked = hist.map(h => h[1].score).sort((a, b) => b - a);
      return head + `<div class="split"><section class="pan">
        <h2>Thử thách ngày ${d.split('-').reverse().join('/')}</h2>
        <div class="grid g2 keep" style="margin-top:14px;gap:10px">${[['Range preflop', 5], ['Kiến thức range', 5], ['Combo & % range', 5]].map(([l, n]) => `<div class="stat"><div class="k">${l}</div><div class="v">${n}</div></div>`).join('')}</div>
        ${done ? `<div class="verdict ok" style="margin-top:16px">Đã hoàn thành hôm nay: ${done.score}/150 điểm · ${done.correct}/${done.total} đúng · ${fmtTime(done.time)}</div>
          <p class="small mute">Làm lại để luyện tập – lần làm lại không tính XP và không ghi đè kết quả.</p><button class="btn" data-a="dcStart" data-p="1">Luyện lại</button>`
        : `<button class="btn pri" style="margin-top:16px" data-a="dcStart">Bắt đầu – tính giờ</button>`}
      </section>
      <section class="pan"><h2>Lịch sử cá nhân</h2>
        ${hist.length ? `<div class="scroll"><table class="t" style="margin-top:10px"><thead><tr><th>Ngày</th><th class="r">Điểm</th><th class="r">Đúng</th><th class="r">Thời gian</th><th class="r">Xếp hạng</th></tr></thead><tbody>${hist.slice(0, 10).map(([k, v]) => `<tr><td>${k.split('-').reverse().join('/')}</td><td class="r">${v.score}</td><td class="r">${v.correct}/${v.total}</td><td class="r">${fmtTime(v.time)}</td><td class="r">#${ranked.indexOf(v.score) + 1}/${ranked.length}</td></tr>`).join('')}</tbody></table></div>
        <p class="small mute">Điểm cao nhất: <b>${ranked[0]}</b>/150. Xếp hạng so với chính các lần làm trước của bạn (không có bảng xếp hạng online).</p>` : '<p class="mute">Chưa có lần làm nào.</p>'}
      </section></div>`;
    }
    if (R.i >= R.items.length) {
      const c = R.marks.filter(Boolean).length;
      return head + `<section class="pan" style="max-width:760px"><div class="mute small">${R.practice ? 'Luyện lại (không tính XP)' : 'Hoàn thành!'}</div>
        <div class="row" style="gap:28px;margin-top:6px"><div><div class="big">${R.pts}</div><div class="mute small">điểm / 150</div></div><div><div class="big">${c}/15</div><div class="mute small">tỷ lệ đúng ${pct(c / 15, 0)}</div></div><div><div class="big">${fmtTime(R.time)}</div><div class="mute small">thời gian</div></div></div>
        <div class="dots" style="margin-top:16px">${R.marks.map((m, i) => `<button class="${m ? 'ok' : 'no'}" aria-label="Câu ${i + 1}">${i + 1}</button>`).join('')}</div>
        <div class="row" style="margin-top:16px"><button class="btn pri" data-a="dcClose">Xong</button><a class="btn ghost" href="#progress">Xem tiến độ</a></div></section>`;
    }
    const it = R.items[R.i], a = R.cur;
    let body = '';
    if (it.t === 'pre') {
      const sc = it.sc, g = a ? gradePre(sc, a) : null;
      body = `<span class="tag gold">Preflop · ${sc.ch.name}</span>${feltHTML(sc.ch, sc.cards, `<b>Pot</b><div class="pot num">${fmt(potOf(sc.ch), 1)}bb</div>`)}
      <div class="row" style="justify-content:center;gap:12px;margin-top:0">${cardsHTML(sc.cards, 'lg')}<div class="small">${esc(sc.ch.pre)}<br><span class="mute">${sc.ch.t === '9max' ? '9-max' : '8-max'} · ${sc.ch.st}bb effective · BB ante</span></div></div>
      <div class="opts" style="margin-top:14px">${sc.ch.options.map(k => `<button class="opt ${a && sc.f[k] === Math.max(...Object.values(sc.f)) ? 'best' : ''} ${a === k ? 'pick' : ''}" data-a="dcAns" data-k="${k}" ${a ? 'disabled' : ''}>${ACT[k].l}</button>`).join('')}</div>
      ${g ? `<div class="stack-sm" style="margin-top:12px">${freqBars(sc.f, sc.ch.options)}</div><p class="small">${esc(decisionLine(sc.f))}</p>` : ''}`;
    } else {
      const n = it.n;
      body = `<span class="tag gold">${it.cat}</span><h2 style="font-size:21px;margin-top:14px">${esc(n.q)}</h2>
      ${n.o.map(o => { let c = ''; if (a) { if (o === n.a) c = 'ok'; else if (o === a) c = 'no'; } return `<button class="qopt ${c}" data-a="dcAns" data-k="${esc(o)}" ${a ? 'disabled' : ''}>${esc(o)}</button>`; }).join('')}
      ${a ? `<p class="small" style="margin-top:10px">${esc(n.e)}</p>` : ''}`;
    }
    return head + `<section class="pan" style="max-width:860px">
      <div class="row between"><span class="tag">Thử thách ${R.i + 1}/15${R.practice ? ' · luyện lại' : ''}</span><span class="tag gold num" id="dcTimer">${fmtTime((Date.now() - R.start) / 1000)}</span><span class="tag num">${R.pts} điểm</span></div>
      <div class="bar" style="margin:12px 0 16px"><i style="width:${R.i / 15 * 100}%"></i></div>
      ${body}
      ${a ? `<div class="verdict ${R.marks[R.i] ? 'ok' : 'no'}" style="margin-top:14px">${R.marks[R.i] ? 'Đúng' : 'Chưa tối ưu'} · +${R.lastPts} điểm</div><button class="btn pri" style="margin-top:12px" data-a="dcNext">${R.i < 14 ? 'Thử thách tiếp' : 'Xem kết quả'}</button>` : ''}
    </section>`;
  }
};
function fmtTime(s) { s = Math.round(s); return `${Math.floor(s / 60)}:${pad(s % 60)}`; }
A.dcStart = el => {
  DC.run = { items: genDaily(today()), i: 0, cur: null, marks: [], pts: 0, start: Date.now(), practice: !!el.dataset.p, lastPts: 0 };
  clearInterval(dcTick); dcTick = setInterval(() => { const t = $('#dcTimer'); if (t && DC.run && DC.run.i < 15) t.textContent = fmtTime((Date.now() - DC.run.start) / 1000); }, 1000);
  rerender();
};
A.dcAns = el => {
  const R = DC.run; if (R.cur) return; const it = R.items[R.i]; const k = el.dataset.k; R.cur = k;
  let ok, pts, err = null, score, tag = null, mod = 'daily';
  if (it.t === 'pre') { const g = gradePre(it.sc, k); ok = g.ok; pts = Math.round(10 * g.score); err = g.err; score = g.score; }
  else { ok = k === it.n.a; pts = ok ? 10 : 0; err = ok ? null : it.n.err; score = ok ? 1 : 0; tag = it.n.tag === 'potodds' ? 'potodds' : it.n.tag === 'combo' ? 'combo' : null; }
  R.marks[R.i] = ok; R.pts += pts; R.lastPts = pts;
  if (!R.practice) { if (it.t !== 'num') bump('dec'); else bump('quiz'); record({ mod, ok, score, err, tag }); }
  rerender();
};
A.dcNext = () => {
  const R = DC.run; R.i++; R.cur = null;
  if (R.i >= 15) {
    R.time = (Date.now() - R.start) / 1000; clearInterval(dcTick);
    if (!R.practice && !S.daily[today()]) { S.daily[today()] = { score: R.pts, correct: R.marks.filter(Boolean).length, total: 15, time: R.time, at: Date.now() }; addXP(100, 'Hoàn thành Daily Challenge'); }
  }
  rerender();
};
A.dcClose = () => { DC.run = null; rerender(); };

/* ===== MY PROGRESS ===== */
const CURR = [['LEVEL 1 – BEGINNER', 'Poker Basics, Hand Rankings, Position, Pot, Bet, Call, Raise, Fold', 0], ['LEVEL 2 – INTERMEDIATE', 'Preflop Range, Pot Odds, Equity, C-Bet, Value Bet, Bluff', 600], ['LEVEL 3 – ADVANCED', 'Range Advantage, Nut Advantage, Board Texture, Polarized Range, Mixed Strategy', 1500], ['LEVEL 4 – EXPERT', 'GTO Frequencies, Indifference, Exploitative Adjustments, Range Construction, Advanced River Strategy', 3000]];
PAGES.progress = {
  view() {
    const r = rankOf(S.xp), errs = errCounts(), totalErr = S.errors.length;
    const now = Date.now(), W = 7 * 864e5;
    const weeks = [3, 2, 1, 0].map(w => S.errors.filter(e => now - e.t >= w * W && now - e.t < (w + 1) * W));
    const decWeeks = [3, 2, 1, 0].map(w => { let a = 0, c = 0; Object.entries(S.days).forEach(([k, v]) => { const age = (now - new Date(k + 'T12:00:00').getTime()) / W; if (age >= w && age < w + 1) { a += v.a; c += v.c; } }); return [a, c]; });
    const mods = Object.entries(S.mods).sort((a, b) => b[1].a - a[1].a);
    const byMod = {}; S.errors.forEach(e => byMod[e.mod] = (byMod[e.mod] || 0) + 1);
    const totalMin = Object.values(S.days).reduce((a, b) => a + (b.min || 0), 0);
    const top = errs[0];
    return `<div class="ph"><div><h1>My Progress</h1><p>Toàn bộ dữ liệu học tập lưu trên trình duyệt này: XP, cấp độ, module, câu trả lời, lỗi chiến lược, thời gian học.</p></div><span class="tag gold">${r.name} · ${fmt(S.xp, 0)} XP</span></div>
<section class="pan"><h2>Hạng</h2><div class="ladder" style="margin-top:12px">${RANK_L.map(([n], i) => `<div class="${i === r.i ? 'on' : i < r.i ? 'done' : ''}">${n}<br><span style="font-weight:500">${fmt(RANK_L[i][1], 0)}</span></div>`).join('')}</div>
<div class="grid g4 keep" style="margin-top:14px">${CURR.map(([t, d, x]) => `<div class="pan" style="background:var(--panel2);${S.xp >= x ? '' : 'opacity:.55'}"><b class="small">${t}</b><p class="small mute" style="margin:6px 0 0">${d}</p><div class="small" style="margin-top:6px">${S.xp >= x ? '<span class="good">Đã mở</span>' : `Mở ở ${fmt(x, 0)} XP`}</div></div>`).join('')}</div></section>
<div class="grid g4 keep" style="margin-top:16px">${[['Câu đã trả lời', fmt(S.answered, 0)], ['Trả lời đúng', fmt(S.correct, 0)], ['Trả lời sai', fmt(S.answered - S.correct, 0)], ['Thời gian học', fmt(totalMin, 0) + ' phút']].map(([k, v]) => `<div class="stat"><div class="k">${k}</div><div class="v">${v}</div></div>`).join('')}</div>
<div class="split" style="margin-top:16px">
  <section class="pan"><h2>Điểm theo Module</h2>
    ${mods.length ? `<div class="hbars" style="margin-top:12px">${mods.map(([k, v]) => `<div class="fq" style="grid-template-columns:120px minmax(0,1fr) 92px"><span class="small">${MOD_VI[k] || k}</span><div class="bar"><i style="width:${v.c / v.a * 100}%"></i></div><span class="n small">${pct(v.c / v.a, 0)} · ${v.a}</span></div>`).join('')}</div>` : '<p class="mute">Chưa có dữ liệu.</p>'}
    <h3 style="margin-top:18px">Module bài học đã hoàn thành</h3>
    <div class="hbars" style="margin-top:8px">${MODULES.map(m => { const d = m.lessons.filter(l => S.lessons[l.id]).length; return `<div class="fq" style="grid-template-columns:150px minmax(0,1fr) 48px"><span class="small">${m.name}</span><div class="bar"><i style="width:${d / m.lessons.length * 100}%"></i></div><span class="n small">${d}/${m.lessons.length}</span></div>`; }).join('')}</div>
  </section>
  <section class="pan"><h2>Tiến bộ theo tuần</h2>
    <div class="scroll"><table class="t" style="margin-top:10px"><thead><tr><th>Tuần</th><th class="r">Quyết định</th><th class="r">Tỷ lệ đúng</th><th class="r">Lỗi</th></tr></thead><tbody>${['3 tuần trước', '2 tuần trước', 'Tuần trước', 'Tuần này'].map((l, i) => `<tr><td>${l}</td><td class="r">${decWeeks[i][0]}</td><td class="r">${decWeeks[i][0] ? pct(decWeeks[i][1] / decWeeks[i][0], 0) : '—'}</td><td class="r">${weeks[i].length}</td></tr>`).join('')}</tbody></table></div>
  </section>
</div>
<section class="pan" style="margin-top:16px"><div class="row between"><h2>Error Tracking – Hệ thống phát hiện lỗi</h2><span class="tag">${totalErr} lỗi · tỷ lệ lỗi ${S.answered ? pct(totalErr / S.answered, 0) : '—'}</span></div>
  ${top ? `<div class="ex"><b>Lỗi phổ biến nhất: ${top[0]}</b> (${ERR_VI[top[0]]}) – ${top[1]} lần. Gợi ý: học bài “${ERR_FIX[top[0]][2]}” rồi luyện ở ${ERR_FIX[top[0]][3]}.<div class="row" style="margin-top:8px"><button class="btn sm pri" data-a="openLesson" data-l="${ERR_FIX[top[0]][0]}">Học ngay</button><a class="btn sm ghost" href="#${ERR_FIX[top[0]][1]}">${ERR_FIX[top[0]][3]}</a></div></div>` : ''}
  <div class="scroll"><table class="t"><thead><tr><th>Nhóm lỗi</th><th class="r">Số lần</th><th class="r">Tỷ lệ</th><th class="r">4 tuần (cũ → mới)</th><th>Đề xuất</th></tr></thead><tbody>${ERR_CATS.map(c => { const n = S.errors.filter(e => e.cat === c).length; return `<tr><td><b>${c}</b><div class="mute small">${ERR_VI[c]}</div></td><td class="r">${n}</td><td class="r">${totalErr ? pct(n / totalErr, 0) : '—'}</td><td class="r">${weeks.map(w => w.filter(e => e.cat === c).length).join(' · ')}</td><td><button class="btn sm ghost" data-a="openLesson" data-l="${ERR_FIX[c][0]}">${ERR_FIX[c][2]}</button></td></tr>`; }).join('')}</tbody></table></div>
  <h3 style="margin-top:16px">Lỗi theo module</h3>
  <div class="row" style="margin-top:8px">${Object.keys(byMod).length ? Object.entries(byMod).map(([k, v]) => `<span class="tag">${MOD_VI[k] || k}: ${v}</span>`).join('') : '<span class="mute small">Chưa có lỗi nào được ghi nhận.</span>'}</div>
</section>
<section class="pan" style="margin-top:16px"><h2>Thành tựu</h2>
  <div class="grid g3" style="margin-top:12px">${ACHS.map(a => { const [v, t] = a.p(); return `<div class="ach ${S.ach[a.id] ? 'got' : ''}"><span class="ic">${a.mk}</span><div style="flex:1"><b>${a.n}</b><div class="mute small">${a.d}</div><div class="bar" style="margin-top:6px;height:6px"><i style="width:${Math.min(100, v / t * 100)}%"></i></div><div class="small mute num">${Math.min(v, t)}/${t}</div></div></div>`; }).join('')}</div>
  <p class="note" style="margin-top:14px">Hệ thống XP: đúng câu hỏi +10 · hoàn thành bài học +50 · hoàn thành Daily Challenge +100 · mỗi mốc 7 ngày liên tiếp +200.</p>
</section>`;
  }
};

/* ===== AI COACH ===== */
let SAMPLE = null, sampleState = 'loading';
const CO = { f: { pos: '', stack: '40bb', pre: '', flop: '', turn: '', river: '', sizes: '', think: '' }, out: '', busy: false, err: '', scores: null, ctrl: null };
const CO_FIELDS = [['pos', 'Giải, bàn & vị trí', 'VD: MTT 9-max, giai đoạn giữa, còn 60/400 người, Hero BTN vs BB'], ['stack', 'Stack (bb)', '40bb'], ['pre', 'Preflop action', 'VD: Hero A♥J♥ open 2.2bb, BB call (BB ante)'], ['flop', 'Flop', 'VD: J♦8♥4♣ – BB check, Hero bet 2bb, BB call'], ['turn', 'Turn', 'VD: 2♥ – BB check, Hero bet 7.4bb, BB raise 22bb, Hero call'], ['river', 'River', 'VD: Q♣ – BB all-in 12.8bb, Hero ?'], ['sizes', 'Bet size / pot', 'VD: pot river 53.9bb'], ['think', 'Suy nghĩ của bạn', 'Bạn đã nghĩ gì khi ra quyết định?']];
const CO_EX = { pos: 'MTT online 9-max, giai đoạn giữa giải (chưa tới bubble), Hero BTN vs BB', stack: '40bb (blinds 500/1000, BB ante 1000)', pre: 'Hero A♥J♥ open 2.2bb ở BTN, SB fold, BB call', flop: 'J♦8♥4♣ (pot 5.9bb) – BB check, Hero bet 2bb, BB call', turn: '2♥ (pot 9.9bb) – BB check, Hero bet 7.4bb, BB check-raise lên 22bb, Hero call', river: 'Q♣ (pot 53.9bb) – BB all-in 12.8bb còn lại, Hero call và thua J8', sizes: 'River: all-in 12.8bb vào pot 53.9bb', think: 'Tôi có top pair top kicker + flush draw ở turn nên không thể fold. River hụt flush nhưng tôi nghĩ đối thủ có thể semi-bluff với draw.' };
function mdHTML(t) {
  const lines = esc(t).split('\n'); let h = '', inUl = false;
  for (let l of lines) {
    l = l.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    if (/^#{1,4}\s/.test(l)) { if (inUl) { h += '</ul>'; inUl = false; } h += `<h3>${l.replace(/^#{1,4}\s/, '')}</h3>`; }
    else if (/^\s*[-*•]\s/.test(l)) { if (!inUl) { h += '<ul>'; inUl = true; } h += `<li>${l.replace(/^\s*[-*•]\s/, '')}</li>`; }
    else if (l.trim() === '') { if (inUl) { h += '</ul>'; inUl = false; } }
    else { if (inUl) { h += '</ul>'; inUl = false; } h += `<p>${l}</p>`; }
  }
  return h + (inUl ? '</ul>' : '');
}
function parseScores(t) {
  const m = t.match(/ĐIỂM:\s*preflop\s*=\s*(\d+)[^\d]+flop\s*=\s*(\d+)[^\d]+turn\s*=\s*(\d+)[^\d]+river\s*=\s*(\d+)[^\d]+t[oổ]ng\s*=\s*(\d+)/i);
  const e = t.match(/LỖI:\s*([^\n]+)/i);
  return m ? { pre: +m[1], flop: +m[2], turn: +m[3], river: +m[4], total: +m[5], err: e ? e[1].trim() : null } : null;
}
function stripTail(t) { return t.replace(/\n?ĐIỂM:[^\n]*/i, '').replace(/\n?LỖI:[^\n]*/i, ''); }
PAGES.coach = {
  view() {
    const sc = CO.scores;
    return `<div class="ph"><div><h1>AI Poker Coach</h1><p>Nhập một hand bạn đã chơi. Coach phân tích theo 9 phần: tóm tắt, từng street, sai lầm lớn nhất, quyết định tối ưu, bài học và chấm điểm.</p></div></div>
<div class="note" style="margin-bottom:16px">AI Coach đưa ra <b>phân tích lý thuyết</b> và <b>GTO tham khảo</b> dựa trên nguyên lý chung. Đây <b>không phải solver output thực tế</b> – tần suất và EV chính xác cần chạy solver.</div>
<div class="split">
  <section class="pan">
    <div class="row between"><h2>Hand của bạn</h2><button class="btn sm ghost" data-a="coEx">Điền ví dụ</button></div>
    <div class="fields" style="margin-top:12px">${CO_FIELDS.slice(0, 2).map(([k, l, p]) => `<div><label class="f" for="co_${k}">${l}</label><input type="text" id="co_${k}" data-in="co" data-k="${k}" placeholder="${esc(p)}" value="${esc(CO.f[k])}"></div>`).join('')}</div>
    ${CO_FIELDS.slice(2).map(([k, l, p]) => `<div style="margin-top:12px"><label class="f" for="co_${k}">${l}</label><textarea id="co_${k}" data-in="co" data-k="${k}" rows="2" placeholder="${esc(p)}">${esc(CO.f[k])}</textarea></div>`).join('')}
    <div class="row" style="margin-top:14px">${sampleState === 'ok' ? `<button class="btn pri" data-a="coRun" ${CO.busy ? 'disabled' : ''}>${CO.busy ? 'Đang phân tích…' : 'Phân tích với AI Coach'}</button>${CO.busy ? '<button class="btn ghost" data-a="coStop">Dừng</button>' : ''}` : sampleState === 'loading' ? '<span class="mute small">Đang kết nối AI Coach…</span>' : '<div class="verdict mix">AI Coach không khả dụng ở chế độ xem này. Bạn vẫn có thể dùng Hand Analyzer (phân tích dựa trên equity thật).</div>'}<a class="btn ghost" href="#analyzer">Hand Analyzer</a></div>
  </section>
  <section class="pan">
    ${sc ? `<div class="grid g4 keep" style="gap:8px">${[['Preflop', sc.pre], ['Flop', sc.flop], ['Turn', sc.turn], ['River', sc.river]].map(([l, v]) => `<div class="stat" style="padding:10px"><div class="k">${l}</div><div class="v" style="font-size:22px">${v}/10</div></div>`).join('')}</div><div class="row between" style="margin:12px 0"><b>Tổng điểm</b><span class="big" style="font-size:34px">${sc.total}/100</span></div>` : ''}
    ${CO.err ? `<div class="verdict no">${esc(CO.err)}</div>` : ''}
    ${CO.out ? `<div class="md" translate="no">${mdHTML(stripTail(CO.out))}</div>` : !CO.err ? '<p class="mute">Kết quả phân tích sẽ xuất hiện ở đây theo cấu trúc: 1. Tóm tắt Hand · 2. Phân tích Preflop · 3. Flop · 4. Turn · 5. River · 6. Sai lầm lớn nhất · 7. Quyết định tối ưu · 8. Bài học cần ghi nhớ · 9. Điểm đánh giá.</p>' : ''}
  </section>
</div>
${S.coach.length ? `<section class="pan" style="margin-top:16px"><h3>Các lần phân tích gần đây</h3><div class="scroll"><table class="t" style="margin-top:8px"><thead><tr><th>Thời gian</th><th>Hand</th><th class="r">Điểm</th><th>Lỗi chính</th></tr></thead><tbody>${S.coach.slice(-5).reverse().map(c => `<tr><td>${new Date(c.t).toLocaleDateString('vi-VN')}</td><td>${esc(c.h)}</td><td class="r">${c.s ?? '—'}</td><td>${esc(c.e || '—')}</td></tr>`).join('')}</tbody></table></div></section>` : ''}`;
  }
};
IN.co = el => { CO.f[el.dataset.k] = el.value; };
A.coEx = () => { CO.f = { ...CO_EX }; rerender(); };
A.coStop = () => { if (CO.ctrl) CO.ctrl.abort(); };
A.coRun = async () => {
  if (!SAMPLE || CO.busy) return;
  const f = CO.f;
  if (!f.pre.trim() && !f.flop.trim()) { CO.err = 'Hãy nhập ít nhất Preflop action hoặc Flop.'; rerender(); return; }
  CO.busy = true; CO.out = ''; CO.err = ''; CO.scores = null; CO.ctrl = new AbortController(); rerender();
  const prompt = `${LANG !== 'vi' ? `IMPORTANT: Write the entire answer in ${LNAME[LANG]} (keep section numbering; translate the section titles; keep the two final lines "ĐIỂM:" and "LỖI:" exactly in the format shown).\n\n` : ''}Bạn là huấn luyện viên Poker Texas Hold'em chuyên về GTO cho TOURNAMENT (MTT, bàn 9-max/8-max, BB ante). Phân tích hand dưới đây theo bối cảnh tournament: stack depth tính bằng bb, SPR, push/fold khi stack ngắn, và ảnh hưởng của ICM (bubble, bàn cuối) khi thông tin cho phép bằng TIẾNG VIỆT (giữ thuật ngữ poker tiếng Anh và giải thích ngắn khi cần).

QUY TẮC TRUNG THỰC: Bạn KHÔNG có dữ liệu solver. Không được khẳng định tần suất/EV chính xác như solver. Khi nêu chiến lược, ghi rõ là "GTO tham khảo" hoặc "phân tích lý thuyết". Nếu thông tin thiếu, nêu giả định.

HAND:
- Giải, bàn & vị trí: ${f.pos || '(không rõ)'}
- Stack: ${f.stack || '(không rõ)'}
- Preflop: ${f.pre || '(không rõ)'}
- Flop: ${f.flop || '(chưa tới)'}
- Turn: ${f.turn || '(chưa tới)'}
- River: ${f.river || '(chưa tới)'}
- Bet size / pot: ${f.sizes || '(không rõ)'}
- Suy nghĩ của người chơi: ${f.think || '(không có)'}

ĐỊNH DẠNG BẮT BUỘC (markdown, ngắn gọn, mỗi phần 2–5 gạch đầu dòng, có tính pot odds/equity khi liên quan):
### 1. Tóm tắt Hand
### 2. Phân tích Preflop
### 3. Phân tích Flop
### 4. Phân tích Turn
### 5. Phân tích River
### 6. Sai lầm lớn nhất
### 7. Quyết định tối ưu
### 8. Bài học cần ghi nhớ
### 9. Điểm đánh giá
(Trong phần 9 giải thích ngắn cách chấm. Street không diễn ra thì cho 10 điểm và ghi "không áp dụng".)

Kết thúc bằng đúng 2 dòng cuối, không định dạng:
ĐIỂM: preflop=X; flop=X; turn=X; river=X; tong=XX
LỖI: <một trong: Overfold, Overcall, Overbluff, Underbluff, Missed Value, Poor Bet Sizing, Poor Range Construction, Poor Pot Odds, Poor Position Awareness, Tilt Decision, Không có>
(X là 0–10; tong là 0–100 = tổng 4 street × 2.5.)`;
  try {
    const res = await SAMPLE(prompt, { signal: CO.ctrl.signal, cache: false, modelTier: 'default', onText: ({ text }) => { CO.out = text; const box = $('.md'); if (box) box.innerHTML = mdHTML(stripTail(text)); else if (route === 'coach') rerender(); } });
    CO.out = res.text || CO.out;
    const sc = parseScores(CO.out); CO.scores = sc;
    const errCat = sc && sc.err && ERR_CATS.find(c => sc.err.toLowerCase().includes(c.toLowerCase()));
    S.coach.push({ t: Date.now(), h: (f.pre || f.flop).slice(0, 60), s: sc ? sc.total : null, e: errCat || (sc ? sc.err : null) }); if (S.coach.length > 30) S.coach.shift();
    if (errCat) { S.errors.push({ t: Date.now(), cat: errCat, mod: 'coach' }); }
    addXP(20, 'Review hand với AI Coach');
  } catch (e) {
    if (e && e.code === 'not_granted') { sampleState = 'off'; CO.err = 'Bạn chưa cấp quyền cho AI Coach.'; }
    else if (e && e.code === 'rate_limited') CO.err = 'Đang bị giới hạn tần suất – thử lại sau ít phút.';
    else if (e && e.name === 'AbortError') CO.err = 'Đã dừng phân tích.';
    else CO.err = 'Không thể phân tích lúc này' + (e && e.message ? `: ${e.message}` : '.');
    if (e && e.text) CO.out = e.text;
  }
  CO.busy = false; CO.ctrl = null; save(); if (route === 'coach') rerender();
};

/* ===== SETTINGS ===== */
const ST = { confirm: false, imp: '', msg: '' };
PAGES['cai-dat'] = {
  view() {
    return `<div class="ph"><div><h1>Settings</h1><p>Tùy chỉnh hồ sơ và quản lý dữ liệu học tập.</p></div></div>
<div class="split">
  <section class="pan">
    <h2>Hồ sơ</h2>
    <label class="f" for="stName" style="margin-top:12px">Tên người chơi</label>
    <input id="stName" type="text" maxlength="40" value="${esc(S.name)}" data-in="stName">
    <h3 style="margin-top:18px">Ngôn ngữ</h3>
    <div class="row" style="margin-top:8px"><span class="tag gold" translate="no">${(LANGS.find(x => x[0] === LANG) || LANGS[0])[1]}</span><button class="btn sm" data-a="openLang">Đổi ngôn ngữ</button>${LANG !== 'vi' ? '<button class="btn sm ghost" data-a="trPrefetch">Dịch trước toàn bộ app</button>' : ''}</div>
    <p class="small mute" style="margin:6px 0 0">Giao diện chính có bản dịch sẵn; bài học, quiz và giải thích được AI dịch lần đầu rồi lưu lại.</p>
    <h3 style="margin-top:18px">Bộ bài</h3>
    <div class="seg" style="margin-top:8px"><button class="${!S.two ? 'on' : ''}" data-a="stDeck" data-v="0">4 màu (dễ phân biệt chất)</button><button class="${S.two ? 'on' : ''}" data-a="stDeck" data-v="1">2 màu cổ điển</button></div>
    <div class="cards" style="margin-top:12px">${parseCards('AsKhQdJc').map(c => cardHTML(c)).join('')}</div>
  </section>
  <section class="pan">
    <h2>Dữ liệu học tập</h2>
    <p class="small mute">Dữ liệu chỉ lưu trên trình duyệt này (localStorage). Ứng dụng không có backend và không đồng bộ lên server.${storageOK ? '' : ' <b class="bad">Trình duyệt đang chặn lưu trữ – tiến độ sẽ mất khi tải lại trang.</b>'}</p>
    <h3 style="margin-top:14px">Sao lưu</h3>
    <div class="row" style="margin-top:8px"><button class="btn" data-a="stCopy">Sao chép dữ liệu (JSON)</button></div>
    <h3 style="margin-top:16px">Khôi phục</h3>
    <textarea id="stImp" data-in="stImp" rows="3" placeholder="Dán dữ liệu JSON đã sao chép…" style="margin-top:8px">${esc(ST.imp)}</textarea>
    <button class="btn" style="margin-top:8px" data-a="stImport">Nhập dữ liệu</button>
    ${ST.msg ? `<p class="small">${esc(ST.msg)}</p>` : ''}
    <h3 style="margin-top:18px">Xóa tiến độ</h3>
    ${ST.confirm ? `<div class="verdict no" style="margin-top:8px">Xóa toàn bộ XP, bài học, lỗi và lịch sử? Không thể hoàn tác.</div><div class="row" style="margin-top:8px"><button class="btn" style="border-color:var(--bad);color:var(--bad)" data-a="stReset2">Xác nhận xóa</button><button class="btn ghost" data-a="stReset0">Hủy</button></div>` : `<button class="btn ghost" style="margin-top:8px" data-a="stReset">Đặt lại toàn bộ tiến độ</button>`}
  </section>
</div>`;
  }
};
IN.stName = el => { S.name = el.value.trim() || 'Người chơi'; save(); sideFoot(); };
IN.stImp = el => { ST.imp = el.value; };
A.stDeck = el => { S.two = el.dataset.v === '1'; save(); rerender(); };
A.stCopy = async () => { try { await navigator.clipboard.writeText(JSON.stringify(S)); ST.msg = 'Đã sao chép vào clipboard.'; } catch (e) { ST.imp = JSON.stringify(S); ST.msg = 'Không truy cập được clipboard – dữ liệu đã được đặt vào ô bên dưới để bạn tự sao chép.'; } rerender(); };
A.stImport = () => {
  try { const o = JSON.parse(ST.imp); if (typeof o !== 'object' || typeof o.xp !== 'number') throw 0; const lg = S.lang; S = Object.assign(DEF(), o); if (!S.lang) S.lang = lg; save(); ST.msg = 'Đã khôi phục dữ liệu.'; ST.imp = ''; }
  catch (e) { ST.msg = 'Dữ liệu không hợp lệ.'; }
  rerender();
};
A.stReset = () => { ST.confirm = true; rerender(); };
A.stReset0 = () => { ST.confirm = false; rerender(); };
A.stReset2 = () => { const lg = S.lang; S = DEF(); S.lang = lg; save(); ST.confirm = false; ST.msg = 'Đã đặt lại tiến độ.'; rerender(); };

/* ===== BOOT ===== */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
  const fn = A[el.dataset.a]; if (!fn) return;
  if (!(el.tagName === 'A' && el.getAttribute('href'))) e.preventDefault();
  fn(el, e);
});
document.addEventListener('input', e => { const el = e.target.closest('[data-in]'); if (el && IN[el.dataset.in]) IN[el.dataset.in](el); });
window.addEventListener('hashchange', () => render(true));
setInterval(() => { if (document.visibilityState === 'visible') { day().min = (day().min || 0) + 1; save(); } }, 60000);
(async () => {
  try {
    for (let i = 0; i < 30 && !(window.claude && typeof window.claude.use === 'function'); i++) await new Promise(r => setTimeout(r, 100));
    if (window.claude && typeof window.claude.use === 'function') {
      SAMPLE = await window.claude.use('sample');
      sampleState = SAMPLE ? 'ok' : 'off';
    } else sampleState = 'off';
  } catch (e) { sampleState = 'off'; }
  if (route === 'coach') rerender();
})();
document.documentElement.lang = (typeof HTML_LANG !== 'undefined' && HTML_LANG[LANG]) || 'vi';
render(true);
if (!S.lang) langPicker(true);
