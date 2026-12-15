/* ===== RANGE MATRIX – DEEP ANALYSIS ===== */
const RX = { cmpA: '9max-40-UTG-rfi', cmpB: '9max-40-BTN-rfi', cmpSel: null, rvr: {}, sweep: {}, pair: 'btn-bb', heroC: '9max-40-BTN-rfi', vilC: '9max-40-BB-vs-BTN', heroA: 'cont', vilA: 'call', brd: null };
const chartById = id => CHARTS.find(c => c.id === id);
function rangeOf(ch, mode = 'cont') {
  const m = {};
  ALL_HANDS.forEach(h => { const f = chartFreq(ch, h); const v = mode === 'cont' ? 1 - (f.fold || 0) : mode === 'agg' ? (f.raise || 0) + (f['3bet'] || 0) + (f['4bet'] || 0) + (f.allin || 0) : (f[mode] || 0); if (v > 0.001) m[h] = v; });
  return m;
}
const AGG_L = ch => ch.grp === 'RFI' ? (ch.st === 12 ? 'All-in' : 'Open') : ch.st === 12 ? 'Call' : JAM(ch.st) || ch.grp === 'vs3bet' ? 'All-in' : '3-Bet';
/* opponent range that this chart's decision is made against */
function oppRange(ch) {
  const P = posList(ch.t);
  if (ch.grp === 'vsOpen') { const r = chartById(`${ch.t}-${ch.st}-${ch.vil}-rfi`); if (r) return { map: rangeOf(r, 'agg'), label: `Range ${ch.st === 12 ? 'all-in' : 'open'} của ${ch.vil}` }; }
  if (ch.grp === 'vs3bet') { const r = chartById(`${ch.t}-${ch.st}-${ch.vil}-vs-${ch.hero}`); if (r) return { map: rangeOf(r, 'agg'), label: `Range 3-bet của ${ch.vil} vs ${ch.hero}` }; return { map: topRange(ORD_STRONG, 8, null, 0.5), label: `Range 3-bet ước tính của ${ch.vil} (top 8%)` }; }
  const d = chartById(`${ch.t}-${ch.st}-BB-vs-${ch.hero}`) || (ch.hero !== 'SB' ? chartById(`${ch.t}-${ch.st}-BB-vs-BTN`) : chartById(`${ch.t}-${ch.st}-BB-vs-SB`));
  if (d) return { map: ch.st === 12 ? rangeOf(d, 'call') : rangeOf(d, 'cont'), label: `Range ${ch.st === 12 ? 'call all-in' : 'tiếp tục'} của BB vs ${d.vil}` };
  return { map: topRange(ORD_OPEN, 40), label: 'Range ngẫu nhiên top 40%' };
}
const wPct = m => rangePct(m);
const CATDEF = [['Pocket pair', h => h.length === 2], ['Ax suited', h => h[0] === 'A' && h[2] === 's'], ['Broadway suited', h => h[2] === 's' && 'KQJT'.includes(h[0]) && 'KQJT'.includes(h[1])], ['Suited connector/gapper', h => h[2] === 's' && RANKS.indexOf(h[0]) - RANKS.indexOf(h[1]) <= 2], ['Suited khác', h => h[2] === 's'], ['Ax offsuit', h => h[0] === 'A'], ['Broadway offsuit', h => 'KQJT'.includes(h[0]) && 'KQJT'.includes(h[1])], ['Offsuit khác', h => true]];
const catOf = h => CATDEF.find(c => c[1](h))[0];
function composition(m) {
  const out = {}; let tot = 0;
  for (const h in m) { const c = catOf(h), w = handCombosCount(h) * m[h]; out[c] = (out[c] || 0) + w; tot += w; }
  return { out, tot };
}
function pctRank(h, order) { let cum = 0; for (const x of order) { cum += handCombosCount(x); if (x === h) return cum / 1326 * 100; } return 100; }
function blockerShare(h, vmap) {
  const hc = handCombos(h)[0]; let tot = 0, blk = 0;
  for (const x in vmap) for (const c of handCombos(x)) { const w = vmap[x]; tot += w; if (c.includes(hc[0]) || c.includes(hc[1])) blk += w; }
  return tot ? blk / tot : 0;
}
function handEqVs(h, vmap, iters = 5000) {
  const r = equityCalc(handCombos(h)[0], { combos: rangeToCombos(vmap) }, [], iters);
  return r.error ? null : r.win + r.tie / 2;
}
function needEq(ch) {
  if (ch.grp === 'vsOpen') { const pot = potOf(ch); const already = ch.hero === 'BB' ? 1 : ch.hero === 'SB' ? 0.5 : 0; const call = Math.min(ch.o, ch.st) - already; return call / (pot + call); }
  if (ch.grp === 'vs3bet') { const pot = potOf(ch); const call = ch.sz - 2.2; return call / (pot + call); }
  return null;
}
function insights(ch, comp, act) {
  const L = [], c = comp.out, tot = comp.tot || 1, p = k => (c[k] || 0) / tot;
  const width = wPct(rangeOf(ch, 'cont'));
  L.push(`Range tiếp tục rộng ${fmt(width, 1)}% tổng số hand (${fmt(width * 13.26, 0)} combo).`);
  if (p('Pocket pair') > 0.25) L.push(`Pocket pair chiếm ${pct(p('Pocket pair'), 0)} – range nặng về pair, đặc trưng của vị trí sớm hoặc stack ngắn (giá trị showdown/all-in).`);
  const suited = ['Ax suited', 'Broadway suited', 'Suited connector/gapper', 'Suited khác'].reduce((a, k) => a + p(k), 0);
  L.push(`Hand suited chiếm ${pct(suited, 0)} combo${suited > 0.45 ? ' – nhiều hand có playability postflop' : ''}; offsuit chiếm ${pct(p('Ax offsuit') + p('Broadway offsuit') + p('Offsuit khác'), 0)}.`);
  if (p('Offsuit khác') > 0.15) L.push(`Có ${pct(p('Offsuit khác'), 0)} offsuit không phải Ax/broadway – range rất rộng, thường thấy ở BTN/SB hoặc BB phòng thủ với pot odds tốt.`);
  const mixed = ALL_HANDS.filter(h => { const f = chartFreq(ch, h); const m = Math.max(...Object.values(f)); return m < 0.9 && (f.fold || 0) < 0.99; });
  if (mixed.length) L.push(`${mixed.length} hand được trộn tần suất (mixed) – đây là “rìa range”, nơi EV các action gần bằng nhau.`);
  if (ch.grp !== 'RFI' && ch.st !== 12) { const ag = rangeOf(ch, 'agg'), agp = wPct(ag); const bl = Object.keys(ag).filter(h => !topRange(ORD_STRONG, agp * 0.7, null, 0)[h]); L.push(`${AGG_L(ch)} ${fmt(agp, 1)}% hand; khoảng ${bl.length} loại hand trong đó là “bluff/semi-bluff” (ngoài nhóm mạnh nhất), chủ yếu ${bl.slice(0, 5).join(', ') || '—'}.`); }
  return L;
}

function rxHandPanel(ch, h) {
  const f = chartFreq(ch, h), opp = oppRange(ch);
  const key = ch.id + '|' + h;
  if (!RX.sweep[key]) RX.sweep[key] = { eqOpp: handEqVs(h, opp.map), eqRnd: EQR[h], blk: blockerShare(h, opp.map) };
  const D = RX.sweep[key], need = needEq(ch);
  const order = ch.st === 12 || ch.grp !== 'RFI' ? ORD_PUSH : ORD_OPEN;
  const P = posList(ch.t).slice(0, -1);
  const grid = STACKS.map(st => `<tr><td><b>${st}bb</b></td>${P.map(p => { const c = chartById(`${ch.t}-${st}-${p}-rfi`); if (!c) return '<td></td>'; const fr = chartFreq(c, h), a = topAct(fr); return `<td class="r" style="background:${a === 'fold' ? 'transparent' : `color-mix(in srgb, ${ACT[a].c} ${Math.round(fr[a] * 60)}%, transparent)`}">${a === 'fold' ? '<span class="mute">Fold</span>' : `${ACT[a].l}${fr[a] < 0.99 ? ' ' + Math.round(fr[a] * 100) + '%' : ''}`}</td>`; }).join('')}</tr>`).join('');
  const F = handFeat(h);
  const play = [F.suited ? 'Có khả năng flush' + (F.ace ? ' (nut flush)' : '') : 'Không suited – ít flush', F.pair ? 'Trúng set ~12% mỗi flop' : F.gap <= 1 ? 'Connector – nhiều straight' : F.gap <= 3 ? 'Có khả năng straight' : 'Hầu như không có straight', F.bway ? 'Trúng top pair kicker tốt' : F.ace ? 'Trúng Ax – coi chừng kicker' : 'Top pair thường không mạnh'];
  return `<div class="row" style="gap:14px"><div style="font-size:34px;font-weight:800">${h}</div><div class="mute small">${handCombosCount(h)} combo · ${catOf(h)}<br>Top ${fmt(pctRank(h, order), 1)}% hand (${order === ORD_PUSH ? 'xếp theo all-in equity' : 'xếp theo khả năng open'})</div></div>
    <div class="stack-sm" style="margin-top:12px">${freqBars(f, [...ch.options.filter(k => k !== 'fold'), 'fold'])}</div>
    <div class="grid g2 keep" style="gap:8px;margin-top:12px">
      <div class="stat" style="padding:10px"><div class="k">Equity vs ${esc(opp.label.replace('Range ', '').toLowerCase())}</div><div class="v" style="font-size:22px">${D.eqOpp == null ? '—' : pct(D.eqOpp, 1)}</div><div class="s">${need != null ? `Cần ${pct(need, 1)} theo pot odds` : 'Monte Carlo 5.000 lần'}</div></div>
      <div class="stat" style="padding:10px"><div class="k">Equity vs hand ngẫu nhiên</div><div class="v" style="font-size:22px">${pct(D.eqRnd, 1)}</div><div class="s">Blocker: chặn ${pct(D.blk, 1)} combo đối thủ</div></div>
    </div>
    ${need != null && D.eqOpp != null ? `<p class="small" style="margin:10px 0 0">${D.eqOpp >= need + 0.05 ? 'Equity vượt rõ ngưỡng pot odds → tiếp tục có lợi về raw equity.' : D.eqOpp >= need - 0.03 ? 'Equity sát ngưỡng pot odds → quyết định phụ thuộc vị trí, playability và khả năng hiện thực hóa equity – lý do hand này hay bị trộn.' : 'Equity dưới ngưỡng pot odds → chỉ tiếp tục nếu có lý do khác (blocker để 3-bet bluff, implied odds).'}${ch.st === 12 ? ' Ở 12bb, quyết định gần như chỉ dựa vào equity vs range all-in.' : ''}</p>` : ''}
    <h3 style="margin-top:14px">Đặc tính hand</h3><ul class="ul small">${play.map(x => `<li>${x}</li>`).join('')}<li>${esc(handDesc(h))}</li><li>${esc(decisionLine(f))}</li></ul>
    <h3 style="margin-top:14px">${h} khi mở pot ở mọi vị trí (${ch.t === '9max' ? '9-max' : '8-max'})</h3>
    <div class="scroll"><table class="t" style="margin-top:6px;font-size:13px"><thead><tr><th>Stack</th>${P.map(p => `<th class="r">${p}</th>`).join('')}</tr></thead><tbody>${grid}</tbody></table></div>
    <p class="mute small">Đọc ngang: hand được mở rộng dần từ vị trí sớm tới muộn. Đọc dọc: stack càng ngắn càng chuyển sang push/fold.</p>`;
}
function rxOverview(ch) {
  const st = chartStats(ch), comp = composition(rangeOf(ch, 'cont'));
  const P = posList(ch.t);
  const curve = ch.grp === 'RFI' ? P.slice(0, -1).map(p => [p, chartById(`${ch.t}-${ch.st}-${p}-rfi`)]).filter(x => x[1])
    : CHARTS.filter(c => c.t === ch.t && c.st === ch.st && c.hero === ch.hero && c.grp === ch.grp).map(c => [`vs ${c.vil}`, c]);
  const mx = Math.max(...curve.map(([, c]) => wPct(rangeOf(c, 'cont'))), 1);
  const edge = ALL_HANDS.filter(h => { const f = chartFreq(ch, h); return Math.max(...Object.values(f)) < 0.9 && (f.fold || 0) < 0.99; });
  const r = RX.rvr[ch.id];
  return `<section class="pan" style="margin-top:16px"><div class="row between"><h2>Phân tích range: ${ch.name}</h2><span class="tag">${ch.t === '9max' ? '9-max' : '8-max'} · ${ch.st}bb</span></div>
  <div class="grid g2" style="margin-top:12px">
    <div><h3>Cấu trúc range tiếp tục</h3>
      <div class="hbars" style="margin-top:8px">${CATDEF.map(([k]) => { const v = comp.out[k] || 0; return v ? `<div class="fq" style="grid-template-columns:170px minmax(0,1fr) 92px"><span class="small">${k}</span><div class="bar"><i style="width:${v / comp.tot * 100}%"></i></div><span class="n small">${pct(v / comp.tot, 0)} · ${fmt(v, 0)}</span></div>` : ''; }).join('')}</div>
      <p class="mute small">Tỷ lệ theo số combo (có trọng số tần suất).</p>
    </div>
    <div><h3>${ch.grp === 'RFI' ? 'Độ rộng range open theo vị trí' : `Độ rộng phòng thủ của ${ch.hero} theo đối thủ`}</h3>
      <div class="hbars" style="margin-top:8px">${curve.map(([l, c]) => { const w = wPct(rangeOf(c, 'cont')); return `<div class="fq" style="grid-template-columns:70px minmax(0,1fr) 52px"><span class="small ${c.id === ch.id ? 'gold' : ''}">${l}</span><div class="bar"><i style="width:${w / mx * 100}%;${c.id === ch.id ? '' : 'opacity:.55'}"></i></div><span class="n small">${fmt(w, 1)}%</span></div>`; }).join('')}</div>
      <p class="mute small">${ch.grp === 'RFI' ? 'Càng ít người phía sau, range càng rộng; SB rộng vì chỉ còn BB.' : 'Đối thủ open càng muộn (range rộng), bạn càng phòng thủ rộng.'}</p>
    </div>
  </div>
  <h3 style="margin-top:14px">Nhận định</h3><ul class="ul small">${insights(ch, comp).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
  <h3 style="margin-top:14px">Hand ở rìa range (mixed) – ${edge.length}</h3>
  <div class="row" style="gap:6px;margin-top:6px">${edge.length ? edge.slice(0, 40).map(h => { const f = chartFreq(ch, h); const a = Object.keys(f).filter(k => k !== 'fold').sort((x, y) => f[y] - f[x])[0]; return `<button class="btn sm ghost" data-a="cell" data-h="${h}">${h} <span class="mute">${a ? ACT[a].l + ' ' + Math.round(f[a] * 100) + '%' : ''}</span></button>`; }).join('') : '<span class="mute small">Không có hand trộn.</span>'}</div>
  <h3 style="margin-top:16px">Equity range vs range</h3>
  <p class="small mute" style="margin:4px 0">Range tiếp tục của ${ch.hero} so với: ${esc(oppRange(ch).label)}.</p>
  ${r ? `<div class="grid g3" style="gap:10px;margin-top:8px"><div class="stat"><div class="k">Equity range ${ch.hero}</div><div class="v">${pct(r.eq, 1)}</div></div><div class="stat"><div class="k">Hand có equity > 55%</div><div class="v">${pct(r.hi, 0)}</div><div class="s">phần “value” của range</div></div><div class="stat"><div class="k">Hand có equity < 40%</div><div class="v">${pct(r.lo, 0)}</div><div class="s">sống nhờ fold equity / playability</div></div></div>
    <div class="eqbar" style="margin-top:10px;height:22px"><i style="width:${r.hi * 100}%;background:var(--good)">${r.hi > 0.12 ? '>55%' : ''}</i><i style="width:${(1 - r.hi - r.lo) * 100}%;background:var(--gold);color:#16120a">${1 - r.hi - r.lo > 0.12 ? '40–55%' : ''}</i><i style="width:${r.lo * 100}%;background:var(--bad)">${r.lo > 0.12 ? '<40%' : ''}</i></div>`
    : `<button class="btn sm" data-a="rxRvr" style="margin-top:6px">Tính equity range vs range</button>`}
  <p class="note" style="margin-top:14px">Equity là raw equity preflop (Monte Carlo bằng engine của app), chưa tính vị trí và khả năng hiện thực hóa equity. Range là dữ liệu huấn luyện minh họa (ChipEV), không phải solver output.</p>
</section>`;
}
A.rxRvr = () => {
  const ch = chartById(RM.chart), opp = oppRange(ch).map, hero = rangeOf(ch, 'cont');
  toast('Đang tính…');
  setTimeout(() => {
    const oc = rangeToCombos(opp); let tw = 0, te = 0, hi = 0, lo = 0;
    for (const h in hero) { const w = hero[h] * handCombosCount(h); const r = equityCalc(handCombos(h)[0], { combos: oc }, [], 700); if (r.error) continue; const e = r.win + r.tie / 2; tw += w; te += e * w; if (e > 0.55) hi += w; else if (e < 0.4) lo += w; }
    RX.rvr[ch.id] = { eq: te / tw, hi: hi / tw, lo: lo / tw }; rerender();
  }, 30);
};

/* ---------- compare ---------- */
function chartOptions(sel) {
  let h = '';
  for (const t of ['9max', '8max']) for (const st of STACKS) { h += `<optgroup label="${t === '9max' ? '9-max' : '8-max'} · ${st}bb">${CHARTS.filter(c => c.t === t && c.st === st).map(c => `<option value="${c.id}" ${sel === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</optgroup>`; }
  return h;
}
function cmpPage() {
  const a = chartById(RX.cmpA), b = chartById(RX.cmpB);
  const ra = rangeOf(a, 'cont'), rb = rangeOf(b, 'cont');
  const inA = h => (ra[h] || 0) >= 0.5, inB = h => (rb[h] || 0) >= 0.5;
  const onlyA = ALL_HANDS.filter(h => inA(h) && !inB(h)), onlyB = ALL_HANDS.filter(h => inB(h) && !inA(h)), both = ALL_HANDS.filter(h => inA(h) && inB(h));
  const cls = h => inA(h) && inB(h) ? 'r-ok' : inA(h) ? 'c-a' : inB(h) ? 'c-b' : 'plain';
  const cw = l => l.reduce((s, h) => s + handCombosCount(h), 0) / 13.26;
  const sel = RX.cmpSel;
  return `<section class="pan"><div class="fields">
    <div><label class="f" for="cA">Range A</label><select id="cA" data-in="rxCmp" data-k="cmpA">${chartOptions(RX.cmpA)}</select></div>
    <div><label class="f" for="cB">Range B</label><select id="cB" data-in="rxCmp" data-k="cmpB">${chartOptions(RX.cmpB)}</select></div></div>
    <div class="row" style="margin-top:10px">${[['9max-40-UTG-rfi', '9max-40-BTN-rfi', 'UTG vs BTN'], ['9max-40-UTG-rfi', '8max-40-UTG-rfi', '9-max vs 8-max (UTG)'], ['9max-30-CO-rfi', '9max-20-CO-rfi', '30bb vs 20bb (CO)'], ['9max-40-CO-rfi', '9max-25-CO-rfi', '40bb vs 25bb (CO)'], ['9max-25-BTN-rfi', '9max-12-BTN-rfi', 'Open 25bb vs Shove 12bb'], ['9max-40-BB-vs-UTG', '9max-40-BB-vs-BTN', 'BB vs UTG / vs BTN']].map(([x, y, l]) => `<button class="btn sm ghost" data-a="rxCmpPreset" data-a1="${x}" data-b1="${y}">${l}</button>`).join('')}</div></section>
  <div class="split" style="margin-top:16px"><section class="pan">
    ${matrixHTML(a, { id: 'cmx', cellClass: h => cls(h) + (sel === h ? ' sel' : '') })}
    <div class="legend" style="margin-top:12px"><span><i style="background:var(--a-call)"></i>Cả hai</span><span><i style="background:#5b8def"></i>Chỉ A</span><span><i style="background:#e3892e"></i>Chỉ B</span></div>
    <p class="mute small" style="margin:6px 0 0">Tính hand có tần suất tiếp tục ≥ 50%. Bấm một ô để xem chi tiết.</p>
  </section><section class="pan">
    <dl class="kv"><dt>A: ${esc(a.name)} <span class="mute">(${a.t === '9max' ? '9-max' : '8-max'} ${a.st}bb)</span></dt><dd>${fmt(wPct(ra), 1)}%</dd><dt>B: ${esc(b.name)} <span class="mute">(${b.t === '9max' ? '9-max' : '8-max'} ${b.st}bb)</span></dt><dd>${fmt(wPct(rb), 1)}%</dd><dt>Chung</dt><dd>${both.length} loại hand · ${fmt(cw(both), 1)}%</dd><dt>Chỉ có ở A</dt><dd>${onlyA.length} · ${fmt(cw(onlyA), 1)}%</dd><dt>Chỉ có ở B</dt><dd>${onlyB.length} · ${fmt(cw(onlyB), 1)}%</dd></dl>
    ${sel ? (() => { const fa = chartFreq(a, sel), fb = chartFreq(b, sel); return `<h3 style="margin-top:14px">${sel}</h3><div class="grid g2 keep" style="gap:10px;margin-top:6px"><div><div class="small mute">A</div>${freqBars(fa, [...a.options.filter(k => k !== 'fold'), 'fold'])}</div><div><div class="small mute">B</div>${freqBars(fb, [...b.options.filter(k => k !== 'fold'), 'fold'])}</div></div>`; })() : ''}
    <h3 style="margin-top:14px">Hand B thêm vào so với A</h3><p class="small" style="margin:4px 0">${onlyB.length ? onlyB.join(', ') : '—'}</p>
    <h3 style="margin-top:10px">Hand A có mà B bỏ</h3><p class="small" style="margin:4px 0">${onlyA.length ? onlyA.join(', ') : '—'}</p>
    <ul class="ul small" style="margin-top:10px">${cmpInsight(a, b, onlyA, onlyB).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
  </section></div>`;
}
function cmpInsight(a, b, onlyA, onlyB) {
  const L = [], ca = composition(Object.fromEntries(onlyB.map(h => [h, 1]))).out;
  if (onlyB.length) { const top = Object.entries(ca).sort((x, y) => y[1] - x[1]).slice(0, 2).map(x => x[0]); L.push(`Phần B mở rộng thêm chủ yếu là: ${top.join(', ')}.`); }
  if (a.st !== b.st) L.push('Khi stack ngắn đi, range ưu tiên hand có equity all-in cao (pair, Ax) hơn hand cần chơi postflop (suited connector).');
  if (a.t !== b.t) L.push('Bàn 8-max bớt một người phía sau so với 9-max ở cùng tên vị trí, nên range rộng hơn một chút.');
  if (a.hero !== b.hero && a.grp === b.grp) L.push(`Từ ${a.hero} sang ${b.hero}: số người phía sau thay đổi là nguyên nhân chính làm range ${wPct(rangeOf(b, 'cont')) > wPct(rangeOf(a, 'cont')) ? 'rộng' : 'hẹp'} hơn.`);
  return L;
}
IN.rxCmp = el => { RX[el.dataset.k] = el.value; RX.cmpSel = null; rerender(); };
A.rxCmpPreset = el => { RX.cmpA = el.dataset.a1; RX.cmpB = el.dataset.b1; RX.cmpSel = null; rerender(); };

/* ---------- range on board ---------- */
makeCP('rb', [['board', 5]], () => { RX.brd = null; rerender(); });
CPS.rb.groups.board = parseCards('Ks7d2c');
const RB_PAIRS = { 'btn-bb': ['9max-40-BTN-rfi', 'cont', '9max-40-BB-vs-BTN', 'call', 'BTN open vs BB call'], 'utg-bb': ['9max-40-UTG-rfi', 'cont', '9max-40-BB-vs-UTG', 'call', 'UTG open vs BB call'], 'co-btn': ['9max-40-CO-rfi', 'cont', '9max-40-BTN-vs-CO', 'call', 'CO open vs BTN call'], 'sb-bb': ['9max-40-SB-rfi', 'cont', '9max-40-BB-vs-SB', 'call', 'SB open vs BB call'], 'bb3b-btn': ['9max-40-BB-vs-BTN', '3bet', '9max-40-BTN-rfi', 'cont', 'Pot 3-bet: BB 3-bet vs BTN'] };
const BUCKETS = [['Nuts / rất mạnh (two pair+)', '#3aa568'], ['Overpair / top pair', '#8bc34a'], ['Pair trung bình / yếu', '#e3b341'], ['Draw mạnh (FD, OESD)', '#5b8def'], ['Gutshot / backdoor', '#8a8fd8'], ['Air (mậu thầu)', '#d9533f']];
function bucketOf(c, board) {
  const cat = handCat(evalHand([...c, ...board])), bc = handCat(evalHand(board));
  const br = board.map(x => x >> 2), hr = c.map(x => x >> 2);
  if (cat >= 3 && cat > bc) return 0;
  if (cat === 2 && bc === 0) return 0;
  if (cat >= 1 && cat > bc) {
    const pr = hr[0] === hr[1] ? hr[0] : hr.find(r => br.includes(r));
    if (pr !== undefined) {
      const unp = br.filter(r => br.filter(x => x === r).length === 1), t = unp.length ? Math.max(...unp) : Math.max(...br);
      return (hr[0] === hr[1] && pr > t) || pr === t ? 1 : 2;
    }
  }
  if (board.length < 5) { const d = drawsOf(c, board).join(' '); if (/Flush draw|Open-ended/.test(d)) return 3; if (/Gutshot|Backdoor/.test(d)) return 4; }
  return 5;
}
function rangeOnBoard(map, board) {
  const dead = new Set(board), b = new Array(6).fill(0); let tot = 0;
  for (const h in map) for (const c of handCombos(h)) { if (dead.has(c[0]) || dead.has(c[1])) continue; const w = map[h]; b[bucketOf(c, board)] += w; tot += w; }
  return { b: b.map(x => tot ? x / tot : 0), tot };
}
function rvrOnBoard(hm, vm, board, iters = 9000) {
  const dead = new Set(board);
  const hc = rangeToCombos(hm, board), vc = rangeToCombos(vm, board);
  const pick = arr => { const tot = arr.reduce((s, o) => s + o.w, 0); let x = Math.random() * tot; for (const o of arr) { x -= o.w; if (x <= 0) return o.c; } return arr[arr.length - 1].c; };
  let eq = 0, n = 0;
  const deck0 = []; for (let i = 0; i < 52; i++) if (!dead.has(i)) deck0.push(i);
  for (let it = 0; it < iters; it++) {
    const h = pick(hc), v = pick(vc);
    if (h[0] === v[0] || h[0] === v[1] || h[1] === v[0] || h[1] === v[1]) continue;
    const bd = board.slice(); const used = new Set([...h, ...v]);
    while (bd.length < 5) { const c = deck0[Math.floor(Math.random() * deck0.length)]; if (used.has(c) || bd.includes(c)) continue; bd.push(c); }
    const a = evalHand([...h, ...bd]), bb = evalHand([...v, ...bd]);
    eq += a > bb ? 1 : a === bb ? 0.5 : 0; n++;
  }
  return n ? eq / n : null;
}
function boardRangePage() {
  const board = CPS.rb.groups.board;
  const pr = RB_PAIRS[RX.pair];
  const hch = chartById(pr[0]), vch = chartById(pr[2]);
  const hm = rangeOf(hch, pr[1]), vm = rangeOf(vch, pr[3]);
  let R = null;
  if (board.length >= 3) { const key = RX.pair + board.join(','); if (!RX.brd || RX.brd.key !== key) RX.brd = { key, h: rangeOnBoard(hm, board), v: rangeOnBoard(vm, board), eq: null }; R = RX.brd; }
  const T = board.length >= 3 ? boardTexture(board) : null;
  const nutH = R ? R.h.b[0] : 0, nutV = R ? R.v.b[0] : 0, strH = R ? R.h.b[0] + R.h.b[1] : 0, strV = R ? R.v.b[0] + R.v.b[1] : 0;
  const hn = hch.hero, vn = vch.hero;
  return `<section class="pan"><div class="fields">
      <div class="w2"><label class="f" for="rbP">Cặp range</label><select id="rbP" data-in="rxPair">${Object.entries(RB_PAIRS).map(([k, v]) => `<option value="${k}" ${RX.pair === k ? 'selected' : ''}>${v[4]} (9-max, 40bb)</option>`).join('')}</select></div></div>
    <div class="row" style="margin-top:10px">${['Ks7d2c', 'AsKd7c', '9s8s7d', 'QsJsTd', '5c5d2s', 'Ts8d3c', '6h5h4c', 'AhAd7s'].map(p => `<button class="btn sm ghost" data-a="rbPreset" data-b="${p}">${prettyList(parseCards(p))}</button>`).join('')}</div>
    <div class="row between" style="margin-top:10px">${slotsHTML('rb', 'board')}<button class="btn sm ghost" data-a="cpClear" data-cp="rb">Xóa</button></div>
    <details style="margin-top:8px"><summary class="small" style="cursor:pointer">Chọn lá bài</summary>${pickerHTML('rb')}</details>
  </section>
  ${R ? `<div class="split" style="margin-top:16px"><section class="pan">
    <h2>Range trúng board thế nào</h2><p class="mute small" style="margin:4px 0 10px">${prettyList(board)} · ${T.level} · ${T.flushStatus}</p>
    ${[[hn + ' – ' + (pr[1] === 'cont' ? 'range open' : 'range ' + AGG_L(hch)), R.h], [vn + ' – ' + (pr[3] === 'call' ? 'range call' : 'range tiếp tục'), R.v]].map(([l, x]) => `<h3 style="margin-top:8px">${esc(l)}</h3><div class="eqbar" style="height:24px;margin-top:6px">${x.b.map((v, i) => `<i title="${BUCKETS[i][0]}: ${pct(v, 0)}" style="width:${v * 100}%;background:${BUCKETS[i][1]}">${v > 0.07 ? pct(v, 0) : ''}</i>`).join('')}</div>`).join('')}
    <div class="legend" style="margin-top:12px">${BUCKETS.map(([l, c]) => `<span><i style="background:${c}"></i>${l}</span>`).join('')}</div>
    <div class="scroll"><table class="t" style="margin-top:12px"><thead><tr><th>Nhóm hand</th><th class="r">${hn}</th><th class="r">${vn}</th></tr></thead><tbody>${BUCKETS.map(([l], i) => `<tr><td>${l}</td><td class="r ${i < 4 && R.h.b[i] > R.v.b[i] + 0.03 ? 'good' : ''}">${pct(R.h.b[i], 1)}</td><td class="r ${i < 4 && R.v.b[i] > R.h.b[i] + 0.03 ? 'good' : ''}">${pct(R.v.b[i], 1)}</td></tr>`).join('')}</tbody></table></div>
  </section><section class="pan">
    <h2>Lợi thế</h2>
    <dl class="kv" style="margin-top:10px"><dt>Nut advantage (two pair+)</dt><dd class="${nutH > nutV ? 'good' : 'bad'}">${hn} ${pct(nutH, 1)} vs ${vn} ${pct(nutV, 1)}</dd><dt>Hand mạnh (top pair+)</dt><dd>${hn} ${pct(strH, 1)} vs ${vn} ${pct(strV, 1)}</dd><dt>Air</dt><dd>${hn} ${pct(R.h.b[5], 1)} vs ${vn} ${pct(R.v.b[5], 1)}</dd><dt>Equity range vs range</dt><dd>${R.eq == null ? `<button class="btn sm" data-a="rbEq">Tính</button>` : `${hn} ${pct(R.eq, 1)}`}</dd></dl>
    <div class="ex small" style="margin-top:14px"><b>Đọc kết quả:</b><br>${boardReading(hn, vn, R, nutH, nutV, strH, strV)}</div>
    <p class="note" style="margin-top:12px">Phân loại theo từng combo của range (có trọng số tần suất). Equity là Monte Carlo tới river. Range là dữ liệu minh họa (ChipEV), không phải solver.</p>
  </section></div>` : '<section class="pan" style="margin-top:16px"><p class="mute">Chọn ít nhất 3 lá board.</p></section>'}`;
}
function boardReading(hn, vn, R, nH, nV, sH, sV) {
  const L = [];
  const ra = R.eq != null ? R.eq - 0.5 : sH - sV;
  L.push(ra > 0.04 ? `${hn} có lợi thế range (equity/hand mạnh nhiều hơn).` : ra < -0.04 ? `${vn} có lợi thế range trên board này.` : 'Hai range khá cân bằng.');
  L.push(nH > nV * 1.3 && nH - nV > 0.02 ? `${hn} có lợi thế nuts → có thể dùng sizing lớn/polarized.` : nV > nH * 1.3 && nV - nH > 0.02 ? `${vn} có nhiều hand rất mạnh hơn → ${hn} nên thận trọng, check nhiều hơn, tránh bet nhỏ với range rộng.` : 'Không bên nào có lợi thế nuts rõ ràng.');
  L.push(ra > 0.04 && Math.abs(nH - nV) < 0.03 ? 'Lợi thế range nhưng không có lợi thế nuts → chiến lược điển hình: bet nhỏ (25–33%) với tần suất cao.' : ra > 0.04 && nH > nV ? 'Có cả lợi thế range và nuts → bet thường xuyên, có thể trộn sizing lớn.' : ra < -0.04 ? 'Thiếu lợi thế range → check nhiều, bet chọn lọc với hand mạnh và draw tốt.' : 'Chiến lược trộn: tần suất bet trung bình.');
  return L.map(esc).join('<br>');
}
IN.rxPair = el => { RX.pair = el.value; RX.brd = null; rerender(); };
A.rbPreset = el => { CPS.rb.groups.board = parseCards(el.dataset.b); RX.brd = null; rerender(); };
A.rbEq = () => { const pr = RB_PAIRS[RX.pair]; const board = CPS.rb.groups.board; toast('Đang tính…'); setTimeout(() => { RX.brd.eq = rvrOnBoard(rangeOf(chartById(pr[0]), pr[1]), rangeOf(chartById(pr[2]), pr[3]), board); rerender(); }, 30); };

/* ---------- page override ---------- */
PAGES.range = {
  view() {
    return `<div class="ph"><div><h1>Range Matrix 13×13</h1><p>Range tournament 9-max / 8-max, BB ante. Bấm vào ô để phân tích sâu từng hand; xem cấu trúc range, so sánh range và cách range trúng board.</p></div>
<div class="seg">${[['mx', 'Range & phân tích'], ['cmp', 'So sánh range'], ['board', 'Range trên board'], ['read', 'Luyện đọc Range']].map(([k, l]) => `<button class="${RM.tab === k ? 'on' : ''}" data-a="rmTab" data-t="${k}">${l}</button>`).join('')}</div></div>
${RM.tab === 'mx' ? matrixPage2() : RM.tab === 'cmp' ? cmpPage() : RM.tab === 'board' ? boardRangePage() : readPage()}`;
  },
  after() { bindMatrixTip(); bindPaint(); const c = $('#cmx'); if (c) c.onclick = e => { const x = e.target.closest('.cell'); if (x) { RX.cmpSel = x.dataset.h; rerender(); } }; }
};
function matrixPage2() {
  let html = matrixPage();
  const ch = chartById(RM.chart);
  if (RM.sel) {
    const start = html.indexOf('<section class="pan">', html.indexOf('<div class="split"'));
    const second = html.indexOf('<section class="pan">', start + 10);
    const end = html.lastIndexOf('</section>');
    html = html.slice(0, second) + `<section class="pan"><div class="row between"><h3>Tình huống</h3><button class="btn sm ghost" data-a="rxClose">Đóng phân tích hand</button></div><p class="small" style="margin:6px 0 12px">${ch.t === '9max' ? '9-max' : '8-max'} · ${ch.st}bb · ${esc(ch.pre)}</p>${rxHandPanel(ch, RM.sel)}</section>` + html.slice(end + 10);
  }
  return html + rxOverview(ch);
}
A.rxClose = () => { RM.sel = null; rerender(); };
