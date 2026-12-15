/* ===== POT ODDS ===== */
const PO = { pot: 100, bet: 50, call: 50, eq: 30, callAuto: true, outs: 9, street: 'flop', q: null, qa: null };
function newPOQ() {
  const P = [40, 60, 80, 100, 120, 150, 200][Math.floor(Math.random() * 7)];
  const fr = [0.33, 0.5, 0.66, 0.75, 1, 1.5][Math.floor(Math.random() * 6)];
  const B = Math.round(P * fr);
  const ans = B / (P + 2 * B);
  const cands = [ans, B / (P + B), B / P, B / (2 * P + 2 * B), (B + 5) / (P + 2 * B + 10)].map(x => Math.round(Math.min(x, 0.99) * 1000) / 10);
  const uniq = [...new Set(cands)].slice(0, 4);
  return { P, B, ans: Math.round(ans * 1000) / 10, o: shuffle(uniq) };
}
PAGES['pot-odds'] = {
  view() {
    const P = +PO.pot || 0, B = +PO.bet || 0, C = PO.callAuto ? B : (+PO.call || 0);
    const total = P + B + C, po = total > 0 ? C / total : 0, eq = (+PO.eq || 0) / 100;
    const ratio = C > 0 ? (P + B) / C : 0;
    const ev = eq * (P + B) - (1 - eq) * C;
    const outs = Math.max(0, Math.min(20, +PO.outs || 0));
    const exact1 = outs / 47, exact2 = PO.street === 'flop' ? 1 - ((47 - outs) / 47) * ((46 - outs) / 46) : outs / 46;
    const rule = PO.street === 'flop' ? Math.min(outs * 4, 100) : Math.min(outs * 2, 100);
    const q = PO.q || (PO.q = newPOQ());
    return `<div class="ph"><div><h1>Pot Odds Calculator</h1><p>Pot Odds = Số tiền Call / Tổng Pot sau khi Call. So sánh với equity để biết Call có lợi về mặt toán học hay không.</p></div></div>
<div class="split">
  <section class="pan">
    <div class="fields">
      <div><label class="f" for="poP">Pot hiện tại (trước bet)</label><input id="poP" type="number" min="0" inputmode="decimal" value="${PO.pot}" data-in="po" data-k="pot"></div>
      <div><label class="f" for="poB">Đối thủ bet</label><input id="poB" type="number" min="0" inputmode="decimal" value="${PO.bet}" data-in="po" data-k="bet"></div>
      <div><label class="f" for="poC">Hero cần Call</label><input id="poC" type="number" min="0" inputmode="decimal" value="${C}" data-in="po" data-k="call" ${PO.callAuto ? 'disabled' : ''}></div>
      <div><label class="f" for="poE">Equity của Hero (%)</label><input id="poE" type="number" min="0" max="100" inputmode="decimal" value="${PO.eq}" data-in="po" data-k="eq"></div>
    </div>
    <label class="row small" style="margin-top:10px;gap:8px;cursor:pointer"><input type="checkbox" ${PO.callAuto ? 'checked' : ''} data-in="poAuto" style="width:18px;height:18px"> Số tiền call = số tiền đối thủ bet</label>
    <div class="row" style="margin-top:12px">${[[100, 50], [100, 100], [100, 33], [60, 45], [200, 300]].map(([p, b]) => `<button class="btn sm ghost" data-a="poPreset" data-p="${p}" data-b="${b}">Pot ${p} · bet ${b}</button>`).join('')}</div>
    <h3 style="margin-top:18px">Giải thích từng bước</h3>
    <ol class="steps">
      <li>Pot hiện tại: <b class="num">${fmt(P)}</b>. Đối thủ bet: <b class="num">${fmt(B)}</b>. Hero cần call: <b class="num">${fmt(C)}</b>.</li>
      <li>Tổng pot sau khi Call = ${fmt(P)} + ${fmt(B)} + ${fmt(C)} = <b class="num">${fmt(total)}</b>.</li>
      <li>Pot Odds = ${fmt(C)} / ${fmt(total)} = <b class="num">${pct(po)}</b> → đây là equity tối thiểu cần có.</li>
      <li>Tỷ lệ tiền: bạn bỏ ${fmt(C)} để thắng ${fmt(P + B)} → <b class="num">${fmt(ratio, 2)} : 1</b>.</li>
      <li>Equity ${fmt(eq * 100)}% ${eq > po ? '>' : eq < po ? '<' : '='} ${pct(po)} → ${eq > po ? 'Call có EV dương' : eq < po ? 'Call có EV âm' : 'hòa vốn'} (giả định không có hành động tiếp theo, không tính implied odds).</li>
    </ol>
  </section>
  <section class="pan">
    <div class="mute small">Equity tối thiểu cần có</div>
    <div class="big">${pct(po)}</div>
    <div class="eqbar" style="margin-top:14px"><i style="width:${Math.min(100, po * 100)}%;background:var(--bad)">${po > 0.12 ? 'Cần' : ''}</i><i style="flex:1;background:var(--panel2);color:var(--mute)"></i></div>
    <div class="eqbar" style="margin-top:6px"><i style="width:${Math.min(100, eq * 100)}%;background:var(--good)">${eq > 0.12 ? 'Có ' + pct(eq, 0) : ''}</i><i style="flex:1;background:var(--panel2)"></i></div>
    <div class="verdict ${eq > po ? 'ok' : eq < po ? 'no' : 'mix'}" style="margin-top:16px">Kết luận: ${eq > po ? 'CALL – có lợi về mặt toán học' : eq < po ? 'FOLD – không đủ equity' : 'Hòa vốn (EV = 0)'}</div>
    <dl class="kv" style="margin-top:14px"><dt>Pot odds</dt><dd>${pct(po)}</dd><dt>Tỷ lệ</dt><dd>${fmt(ratio, 2)} : 1</dd><dt>EV(Call)</dt><dd class="${ev >= 0 ? 'good' : 'bad'}">${ev >= 0 ? '+' : ''}${fmt(ev, 2)}</dd><dt>MDF (người phòng thủ)</dt><dd>${P + B > 0 ? pct(P / (P + B)) : '—'}</dd></dl>
    <p class="small mute" style="margin:10px 0 0">EV(Call) = Equity × (Pot + Bet) − (1 − Equity) × Call = ${fmt(eq, 2)} × ${fmt(P + B)} − ${fmt(1 - eq, 2)} × ${fmt(C)}.</p>
  </section>
</div>
<div class="split" style="margin-top:16px">
  <section class="pan">
    <h2>Outs → Equity (quy tắc 2 & 4)</h2>
    <div class="fields" style="margin-top:12px">
      <div><label class="f" for="poO">Số outs</label><input id="poO" type="number" min="0" max="20" value="${PO.outs}" data-in="po" data-k="outs"></div>
      <div><label class="f" for="poS">Đang ở</label><select id="poS" data-in="po" data-k="street"><option value="flop" ${PO.street === 'flop' ? 'selected' : ''}>Flop (còn 2 lá)</option><option value="turn" ${PO.street === 'turn' ? 'selected' : ''}>Turn (còn 1 lá)</option></select></div>
    </div>
    <dl class="kv" style="margin-top:14px"><dt>Quy tắc ${PO.street === 'flop' ? '4' : '2'} (ước lượng)</dt><dd>${fmt(rule, 0)}%</dd><dt>Chính xác – tới lá kế tiếp</dt><dd>${pct(PO.street === 'flop' ? exact1 : outs / 46)}</dd>${PO.street === 'flop' ? `<dt>Chính xác – tới river (all-in)</dt><dd>${pct(exact2)}</dd>` : ''}</dl>
    <p class="small mute">Outs thường gặp: flush draw 9 · open-ended 8 · gutshot 4 · 2 overcard 6 · flush draw + OESD 15.</p>
  </section>
  <section class="pan">
    <div class="row between"><h2>Luyện nhanh</h2><span class="tag">+10 XP mỗi câu đúng</span></div>
    <p style="margin:10px 0 4px">Pot <b>${q.P}</b>, đối thủ bet <b>${q.B}</b>. Equity tối thiểu để call là?</p>
    ${q.o.map(o => { let c = ''; if (PO.qa !== null) { if (o === q.ans) c = 'ok'; else if (o === PO.qa) c = 'no'; } return `<button class="qopt ${c}" data-a="poQ" data-v="${o}" ${PO.qa !== null ? 'disabled' : ''}>${fmt(o, 1)}%</button>`; }).join('')}
    ${PO.qa !== null ? `<p class="small" style="margin-top:10px">${q.B} / (${q.P} + ${q.B} + ${q.B}) = ${q.B} / ${q.P + 2 * q.B} = <b>${fmt(q.ans, 1)}%</b></p><button class="btn pri" data-a="poQNext">Câu tiếp</button>` : ''}
  </section>
</div>`;
  }
};
IN.po = el => { PO[el.dataset.k] = el.dataset.k === 'street' ? el.value : el.value; rerenderKeepFocus(el.id); };
IN.poAuto = el => { PO.callAuto = el.checked; if (!el.checked) PO.call = PO.bet; rerender(); };
A.poPreset = el => { PO.pot = +el.dataset.p; PO.bet = +el.dataset.b; PO.call = PO.bet; rerender(); };
A.poQ = el => { const v = +el.dataset.v; PO.qa = v; const ok = v === PO.q.ans; bump('quiz'); record({ mod: 'math', ok, score: ok ? 1 : 0, err: ok ? null : 'Poor Pot Odds', tag: 'potodds' }); rerender(); };
A.poQNext = () => { PO.q = newPOQ(); PO.qa = null; rerender(); };
function rerenderKeepFocus(id) {
  const el = document.getElementById(id); const pos = el && el.selectionStart;
  rerender();
  const n = document.getElementById(id);
  if (n) { n.focus(); try { if (pos != null && n.setSelectionRange) n.setSelectionRange(pos, pos); } catch (e) { } }
}

/* ===== EQUITY CALCULATOR ===== */
const EQ = { mode: 'range', preset: '9max-40-BTN-rfi:cont', rtext: '', res: null, busy: false };
makeCP('eq', [['hero', 2], ['vil', 2], ['board', 5]], () => { EQ.res = null; rerender(); });
CPS.eq.groups.hero = parseCards('AsQs'); CPS.eq.groups.board = parseCards('Ks7d2c');
function presetRange(key) {
  if (key === 'all') return Object.fromEntries(ALL_HANDS.map(h => [h, 1]));
  const [id, kind] = key.split(':'); const ch = CHARTS.find(c => c.id === id); if (!ch) return {};
  const m = {};
  ALL_HANDS.forEach(h => { const f = chartFreq(ch, h); const v = kind === 'cont' ? 1 - (f.fold || 0) : kind === 'call' ? (f.call || 0) : (f['3bet'] || 0) + (f['4bet'] || 0) + (f.allin || 0); if (v > 0.001) m[h] = Math.round(v * 100) / 100; });
  return m;
}
function rangeToText(m) { return Object.entries(m).map(([h, f]) => f >= 0.999 ? h : `${h}@${Math.round(f * 100)}`).join(', '); }
function presetOptions(sel) {
  let h = `<option value="all" ${sel === 'all' ? 'selected' : ''}>Mọi hand (100%)</option>`;
  for (const t of ['9max', '8max']) for (const st of STACKS) {
    h += `<optgroup label="${t === '9max' ? '9-max' : '8-max'} · ${st}bb">`;
    CHARTS.filter(c => c.t === t && c.st === st).forEach(c => {
      const o = [[c.id + ':cont', `${c.name} – range tiếp tục`]];
      if (c.grp !== 'RFI' && c.st !== 12) { o.push([c.id + ':call', `${c.name} – range Call`]); o.push([c.id + ':raise', `${c.name} – range ${c.grp === 'vs3bet' || JAM(c.st) ? 'All-in' : '3-Bet'}`]); }
      h += o.map(([k, l]) => `<option value="${k}" ${sel === k ? 'selected' : ''}>${esc(l)}</option>`).join('');
    });
    h += '</optgroup>';
  }
  return h + `<option value="custom" ${sel === 'custom' ? 'selected' : ''}>Tự nhập range…</option>`;
}
if (!EQ.rtext) EQ.rtext = rangeToText(presetRange(EQ.preset));
PAGES.equity = {
  view() {
    const cp = CPS.eq, r = EQ.res;
    const rm = parseRange(EQ.rtext);
    return `<div class="ph"><div><h1>Equity Calculator</h1><p>Tính equity thật bằng engine đánh giá 7 lá: liệt kê chính xác khi có thể, hoặc mô phỏng Monte Carlo 40.000 lần (sai số khoảng ±0,5%).</p></div></div>
<div class="split">
  <section class="pan">
    <div class="row between"><h3>Hero Hand</h3><button class="btn sm ghost" data-a="cpClear" data-cp="eq">Xóa tất cả</button></div>
    <div style="margin:8px 0 14px">${slotsHTML('eq', 'hero')}</div>
    <div class="row between"><h3>Villain</h3><div class="seg">${[['hand', 'Hand cụ thể'], ['range', 'Range']].map(([k, l]) => `<button class="${EQ.mode === k ? 'on' : ''}" data-a="eqMode" data-m="${k}">${l}</button>`).join('')}</div></div>
    ${EQ.mode === 'hand' ? `<div style="margin:8px 0 14px">${slotsHTML('eq', 'vil')}</div>` : `<div style="margin:10px 0 14px"><label class="f" for="eqPre">Range mẫu</label><select id="eqPre" data-in="eqPre">${presetOptions(EQ.preset)}</select>
      <label class="f" for="eqR" style="margin-top:10px">Range (ký hiệu: 22+, A2s+, KTs+, AJo+, QJs@50)</label><textarea id="eqR" data-in="eqR" rows="3">${esc(EQ.rtext)}</textarea>
      <div class="mute small num">${fmt(rangePct(rm), 1)}% hand · ${fmt(rangePct(rm) * 13.26, 0)} combo (có trọng số)</div></div>`}
    <h3>Board <span class="mute small">(0–5 lá)</span></h3>
    <div style="margin:8px 0">${slotsHTML('eq', 'board')}</div>
    ${pickerHTML('eq')}
    <button class="btn pri" style="margin-top:14px;width:100%" data-a="eqRun" ${EQ.busy ? 'disabled' : ''}>${EQ.busy ? 'Đang tính…' : 'Tính Equity'}</button>
  </section>
  <section class="pan">
    ${r ? (r.error ? `<div class="verdict no">${esc(r.error)}</div>` : `
    <div class="row between"><div><div class="mute small">Equity của Hero</div><div class="big">${pct(r.win + r.tie / 2)}</div></div><span class="tag ${r.exact ? 'gold' : ''}">${r.exact ? `Chính xác · ${fmt(r.n, 0)} board` : `Monte Carlo · ${fmt(r.n, 0)} lần`}</span></div>
    <div class="eqbar" style="margin-top:14px"><i style="width:${r.win * 100}%;background:var(--good)">${r.win > 0.1 ? 'Hero ' + pct(r.win, 0) : ''}</i><i style="width:${r.tie * 100}%;background:var(--mute)"></i><i style="width:${r.lose * 100}%;background:var(--bad)">${r.lose > 0.1 ? 'Villain ' + pct(r.lose, 0) : ''}</i></div>
    <dl class="kv" style="margin-top:16px"><dt>Hero thắng</dt><dd>${pct(r.win)}</dd><dt>Villain thắng</dt><dd>${pct(r.lose)}</dd><dt>Hòa (tie)</dt><dd>${pct(r.tie)}</dd><dt>Equity Villain</dt><dd>${pct(r.lose + r.tie / 2)}</dd></dl>
    <h3 style="margin-top:16px">Hand cuối cùng của Hero</h3>
    <div class="hbars" style="margin-top:8px">${r.cats.map((v, i) => v > 0.004 ? `<div class="fq" style="grid-template-columns:150px minmax(0,1fr) 48px"><span class="small">${CAT_VI[i]}</span><div class="bar"><i style="width:${v * 100}%"></i></div><span class="n small">${pct(v, 0)}</span></div>` : '').join('')}</div>
    <h3 style="margin-top:16px">Phân tích</h3><ul class="ul small">${r.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>
    <p class="note">${r.exact ? 'Kết quả liệt kê chính xác mọi lá còn lại.' : 'Kết quả mô phỏng: mỗi lần chạy có thể lệch nhẹ.'} Equity là “raw equity” – chưa tính khả năng hiện thực hóa (vị trí, bet sau đó).</p>`) : '<p class="mute">Chọn Hero hand, Villain (hand hoặc range) và board, rồi bấm Tính Equity.</p><div class="ex small">Ví dụ đã điền sẵn: A♠Q♠ trên K♠7♦2♣ so với range BTN open.</div>'}
  </section>
</div>`;
  }
};
A.eqMode = el => { EQ.mode = el.dataset.m; EQ.res = null; if (EQ.mode === 'range') CPS.eq.groups.vil = []; rerender(); };
IN.eqPre = el => { EQ.preset = el.value; if (el.value !== 'custom') EQ.rtext = rangeToText(presetRange(el.value)); EQ.res = null; rerender(); };
IN.eqR = el => { EQ.rtext = el.value; EQ.preset = 'custom'; EQ.res = null; };
function eqNotes(hero, board, r, villainDesc) {
  const e = r.win + r.tie / 2, notes = [];
  notes.push(e >= 0.65 ? `Hero là favorite rõ rệt (${pct(e, 0)}) so với ${villainDesc}.` : e >= 0.5 ? `Hero nhỉnh hơn (${pct(e, 0)}) – lợi thế nhỏ.` : e >= 0.35 ? `Hero là underdog nhẹ (${pct(e, 0)}) – cần pot odds tốt hoặc fold equity.` : `Hero là underdog lớn (${pct(e, 0)}).`);
  if (board.length >= 3 && board.length < 5) {
    const dr = drawsOf(hero, board); if (dr.length) notes.push('Draw hiện có: ' + dr.join(', ') + '.');
    const T = boardTexture(board); notes.push(`Board ${T.level.toLowerCase()} – ${T.wet >= 3 ? 'equity sẽ thay đổi nhiều ở các street sau' : 'equity tương đối ổn định qua các street'}.`);
  }
  notes.push(`So với pot odds: call bet ${e >= 0.333 ? 'pot-size (cần 33%) có lãi' : e >= 0.25 ? '½ pot (cần 25%) có lãi, nhưng không đủ cho bet pot' : e >= 0.2 ? '⅓ pot (cần 20%) vẫn có lãi' : 'cỡ nào cũng khó có lãi nếu không có implied odds'}.`);
  return notes;
}
A.eqRun = () => {
  const cp = CPS.eq, hero = cp.groups.hero, board = cp.groups.board;
  if (hero.length < 2) { EQ.res = { error: 'Chọn đủ 2 lá cho Hero.' }; rerender(); return; }
  if (board.length > 0 && board.length < 3) { EQ.res = { error: 'Board cần 0, 3, 4 hoặc 5 lá.' }; rerender(); return; }
  let villain, desc;
  if (EQ.mode === 'hand') { if (cp.groups.vil.length < 2) { EQ.res = { error: 'Chọn đủ 2 lá cho Villain.' }; rerender(); return; } villain = { cards: cp.groups.vil }; desc = prettyList(cp.groups.vil); }
  else { const m = parseRange(EQ.rtext); if (!Object.keys(m).length) { EQ.res = { error: 'Range trống hoặc sai cú pháp.' }; rerender(); return; } villain = { combos: rangeToCombos(m) }; desc = `range đối thủ (${fmt(rangePct(m), 0)}% hand)`; }
  EQ.busy = true; rerender();
  setTimeout(() => {
    const r = equityCalc(hero, villain, board, 40000);
    if (!r.error) r.notes = eqNotes(hero, board, r, desc);
    EQ.res = r; EQ.busy = false; rerender();
  }, 30);
};

/* ===== EV & BLUFF ===== */
const EVS = { tab: 'ev', mode: 'call', pot: 100, bet: 50, eq: 30, bpot: 100, bsize: 75, fe: 40, beq: 30, bl: { pot: 100, b: 75, f: 50 }, counted: false };
function evCount() { if (!EVS.counted) { EVS.counted = true; bump('ev'); } }
PAGES.ev = {
  view() {
    return `<div class="ph"><div><h1>EV Calculator</h1><p>Tính Expected Value cho Call, Bet/Semi-bluff và Bluff thuần. Mọi công thức được giải thích từng bước.</p></div>
<div class="seg">${[['ev', 'EV Calculator'], ['bluff', 'Bluff Calculator']].map(([k, l]) => `<button class="${EVS.tab === k ? 'on' : ''}" data-a="evTab" data-t="${k}">${l}</button>`).join('')}</div></div>
${EVS.tab === 'ev' ? evPage() : bluffPage()}`;
  }
};
function evPage() {
  if (EVS.mode === 'call') {
    const P = +EVS.pot || 0, B = +EVS.bet || 0, e = (+EVS.eq || 0) / 100;
    const win = e * (P + B), lose = (1 - e) * B, ev = win - lose, need = B / (P + 2 * B || 1);
    return `<div class="split"><section class="pan">
      <div class="seg">${[['call', 'Call'], ['bet', 'Bet / Semi-bluff']].map(([k, l]) => `<button class="${EVS.mode === k ? 'on' : ''}" data-a="evMode" data-m="${k}">${l}</button>`).join('')}</div>
      <div class="fields" style="margin-top:14px">
        <div><label class="f" for="evP">Pot (trước bet)</label><input id="evP" type="number" value="${EVS.pot}" data-in="ev" data-k="pot"></div>
        <div><label class="f" for="evB">Đối thủ bet (= số tiền Call)</label><input id="evB" type="number" value="${EVS.bet}" data-in="ev" data-k="bet"></div>
        <div><label class="f" for="evE">Equity của Hero (%)</label><input id="evE" type="number" value="${EVS.eq}" data-in="ev" data-k="eq"></div>
      </div>
      <h3 style="margin-top:18px">Cách tính</h3>
      <ol class="steps"><li>Khi thắng (${pct(e, 0)}): nhận Pot + Bet = ${fmt(P + B)} → ${fmt(e, 2)} × ${fmt(P + B)} = <b>${fmt(win, 2)}</b></li><li>Khi thua (${pct(1 - e, 0)}): mất số tiền Call ${fmt(B)} → ${fmt(1 - e, 2)} × ${fmt(B)} = <b>${fmt(lose, 2)}</b></li><li>EV(Call) = ${fmt(win, 2)} − ${fmt(lose, 2)} = <b>${fmt(ev, 2)}</b>. EV(Fold) = 0.</li><li>Equity hòa vốn = ${fmt(B)} / (${fmt(P)} + 2 × ${fmt(B)}) = <b>${pct(need)}</b></li></ol>
    </section><section class="pan">
      <div class="mute small">EV(Call)</div><div class="big ${ev >= 0 ? 'good' : 'bad'}">${ev >= 0 ? '+' : ''}${fmt(ev, 2)}</div>
      <div class="verdict ${ev > 0 ? 'ok' : ev < 0 ? 'no' : 'mix'}" style="margin-top:14px">${ev > 0 ? 'Call tốt hơn Fold' : ev < 0 ? 'Fold tốt hơn Call' : 'Call và Fold như nhau'}</div>
      <dl class="kv" style="margin-top:14px"><dt>EV(Fold)</dt><dd>0</dd><dt>Equity cần</dt><dd>${pct(need)}</dd><dt>Equity hiện có</dt><dd>${pct(e)}</dd></dl>
      <p class="note">Giả định: không còn hành động sau đó (all-in hoặc river). Implied odds có thể làm call có lợi hơn ở flop/turn.</p>
    </section></div>`;
  }
  const P = +EVS.bpot || 0, S0 = +EVS.bsize || 0, fe = (+EVS.fe || 0) / 100, e = (+EVS.beq || 0) / 100;
  const evFold = fe * P, called = e * (P + 2 * S0) - S0, evCall = (1 - fe) * called, ev = evFold + evCall, evCheck = e * P;
  const alpha = S0 / (P + S0 || 1);
  return `<div class="split"><section class="pan">
    <div class="seg">${[['call', 'Call'], ['bet', 'Bet / Semi-bluff']].map(([k, l]) => `<button class="${EVS.mode === k ? 'on' : ''}" data-a="evMode" data-m="${k}">${l}</button>`).join('')}</div>
    <div class="fields" style="margin-top:14px">
      <div><label class="f" for="evBP">Pot</label><input id="evBP" type="number" value="${EVS.bpot}" data-in="ev" data-k="bpot"></div>
      <div><label class="f" for="evBS">Bet</label><input id="evBS" type="number" value="${EVS.bsize}" data-in="ev" data-k="bsize"></div>
      <div><label class="f" for="evFE">Fold Equity – % đối thủ fold</label><input id="evFE" type="number" value="${EVS.fe}" data-in="ev" data-k="fe"></div>
      <div><label class="f" for="evBE">Equity khi bị Call (%)</label><input id="evBE" type="number" value="${EVS.beq}" data-in="ev" data-k="beq"></div>
    </div>
    <h3 style="margin-top:18px">Cách tính</h3>
    <ol class="steps"><li>Đối thủ fold (${pct(fe, 0)}): thắng Pot → ${fmt(fe, 2)} × ${fmt(P)} = <b>${fmt(evFold, 2)}</b></li><li>Bị call: pot cuối = ${fmt(P)} + 2 × ${fmt(S0)} = ${fmt(P + 2 * S0)}. EV khi bị call = ${fmt(e, 2)} × ${fmt(P + 2 * S0)} − ${fmt(S0)} = ${fmt(called, 2)}</li><li>Nhân xác suất bị call: ${fmt(1 - fe, 2)} × ${fmt(called, 2)} = <b>${fmt(evCall, 2)}</b></li><li>EV(Bet) = ${fmt(evFold, 2)} + ${fmt(evCall, 2)} = <b>${fmt(ev, 2)}</b></li></ol>
  </section><section class="pan">
    <div class="mute small">EV(Bet)</div><div class="big ${ev >= 0 ? 'good' : 'bad'}">${ev >= 0 ? '+' : ''}${fmt(ev, 2)}</div>
    <dl class="kv" style="margin-top:14px"><dt>Phần từ fold equity</dt><dd>${fmt(evFold, 2)}</dd><dt>Phần khi bị call</dt><dd>${fmt(evCall, 2)}</dd><dt>EV(Check) ước lượng*</dt><dd>${fmt(evCheck, 2)}</dd><dt>Fold cần để bluff thuần hòa vốn</dt><dd>${pct(alpha)}</dd></dl>
    <div class="verdict ${ev > evCheck ? 'ok' : 'mix'}" style="margin-top:14px">${ev > evCheck ? 'Bet có EV cao hơn Check (theo giả định)' : 'Check có EV ngang hoặc cao hơn Bet'}</div>
    <p class="note">* EV(Check) giả định hai bên check tới showdown và Hero nhận Equity × Pot. Mô hình không tính việc bị raise.</p>
  </section></div>`;
}
function bluffPage() {
  const { pot: P, b: B, f } = EVS.bl, fr = (+f || 0) / 100;
  const be = B / ((+P) + (+B) || 1), ev = fr * P - (1 - fr) * B;
  const sizes = [0.25, 0.33, 0.5, 0.75, 1, 1.5, 2];
  return `<div class="split"><section class="pan">
    <div class="fields">
      <div><label class="f" for="blP">Pot</label><input id="blP" type="number" value="${P}" data-in="bl" data-k="pot"></div>
      <div><label class="f" for="blB">Số tiền Bluff</label><input id="blB" type="number" value="${B}" data-in="bl" data-k="b"></div>
      <div><label class="f" for="blF">Tỷ lệ Fold của đối thủ (%)</label><input id="blF" type="number" value="${f}" data-in="bl" data-k="f"></div>
    </div>
    <ol class="steps" style="margin-top:16px"><li>Break-even fold % = Bluff / (Pot + Bluff) = ${fmt(B)} / ${fmt(+P + +B)} = <b>${pct(be)}</b></li><li>EV(Bluff) = Fold% × Pot − (1 − Fold%) × Bluff = ${fmt(fr, 2)} × ${fmt(P)} − ${fmt(1 - fr, 2)} × ${fmt(B)} = <b>${fmt(ev, 2)}</b></li><li>Điều kiện để bluff có EV dương: đối thủ fold <b>nhiều hơn ${pct(be)}</b>.</li></ol>
    <h3 style="margin-top:16px">Bảng sizing tham khảo</h3>
    <div class="scroll"><table class="t"><thead><tr><th>Sizing</th><th class="r">Fold cần</th><th class="r">Bluff % cân bằng (river)</th><th class="r">MDF</th></tr></thead><tbody>${sizes.map(s => `<tr${Math.abs(B / P - s) < 0.04 ? ' style="color:var(--gold);font-weight:700"' : ''}><td>${fmt(s * 100, 0)}% pot</td><td class="r">${pct(s / (1 + s))}</td><td class="r">${pct(s / (1 + 2 * s))}</td><td class="r">${pct(1 / (1 + s))}</td></tr>`).join('')}</tbody></table></div>
  </section><section class="pan">
    <div class="mute small">Break-even fold percentage</div><div class="big">${pct(be)}</div>
    <div class="eqbar" style="margin-top:14px"><i style="width:${Math.min(100, be * 100)}%;background:var(--gold);color:#16120a">${be > 0.15 ? 'Cần ' + pct(be, 0) : ''}</i><i style="flex:1;background:var(--panel2)"></i></div>
    <div class="eqbar" style="margin-top:6px"><i style="width:${Math.min(100, fr * 100)}%;background:${fr > be ? 'var(--good)' : 'var(--bad)'}">${fr > 0.15 ? 'Fold ' + pct(fr, 0) : ''}</i><i style="flex:1;background:var(--panel2)"></i></div>
    <div class="mute small" style="margin-top:14px">EV(Bluff)</div><div style="font-size:30px;font-weight:800" class="num ${ev >= 0 ? 'good' : 'bad'}">${ev >= 0 ? '+' : ''}${fmt(ev, 2)}</div>
    <div class="verdict ${ev > 0 ? 'ok' : ev < 0 ? 'no' : 'mix'}" style="margin-top:12px">${ev > 0 ? 'Bluff có lợi' : ev < 0 ? 'Bluff không có lợi – đối thủ fold chưa đủ' : 'Hòa vốn'}</div>
    <p class="note">Áp dụng cho bluff thuần (không còn equity khi bị call). Với semi-bluff, dùng tab EV Calculator → Bet.</p>
  </section></div>`;
}
A.evTab = el => { EVS.tab = el.dataset.t; rerender(); };
A.evMode = el => { EVS.mode = el.dataset.m; rerender(); };
IN.ev = el => { EVS[el.dataset.k] = el.value; evCount(); rerenderKeepFocus(el.id); };
IN.bl = el => { EVS.bl[el.dataset.k] = el.value; evCount(); rerenderKeepFocus(el.id); };

/* ===== HAND ANALYZER ===== */
function drawsOf(hero, board) {
  const all = [...hero, ...board], res = [];
  if (board.length < 3 || board.length >= 5) return res;
  const cat = handCat(evalHand(all));
  for (let s = 0; s < 4; s++) {
    const n = all.filter(c => (c & 3) === s).length, hh = hero.filter(c => (c & 3) === s).length;
    if (n === 4 && hh > 0 && cat < 5) res.push(hero.some(c => (c & 3) === s && (c >> 2) === 12) ? 'Nut flush draw (9 outs)' : 'Flush draw (9 outs)');
    if (board.length === 3 && n === 3 && hh === 2) res.push('Backdoor flush draw');
  }
  if (cat < 4) {
    let rm = 0, bm = 0; all.forEach(c => rm |= 1 << (c >> 2)); board.forEach(c => bm |= 1 << (c >> 2));
    let k = 0; for (let r = 0; r < 13; r++) { if (rm & (1 << r)) continue; if (straightHigh(rm | (1 << r)) >= 0 && straightHigh(bm | (1 << r)) < 0) k++; }
    if (k >= 2) res.push('Open-ended / double gutshot (8 outs)'); else if (k === 1) res.push('Gutshot (4 outs)');
  }
  return res;
}
function madeDesc(hero, board) {
  if (board.length < 3) return 'Preflop';
  const sc = evalHand([...hero, ...board]), cat = handCat(sc);
  const br = board.map(c => c >> 2).sort((a, b) => b - a), hr = hero.map(c => c >> 2);
  if (cat === 1) {
    const cnt = {}; [...hr, ...br].forEach(r => cnt[r] = (cnt[r] || 0) + 1);
    const pr = +Object.keys(cnt).find(r => cnt[r] === 2);
    if (!hr.includes(pr)) return 'Board có đôi – Hero chỉ có mậu thầu';
    if (hr[0] === hr[1]) return hr[0] > br[0] ? `Overpair (${RANKS[pr]}${RANKS[pr]})` : 'Pocket pair dưới board (underpair)';
    if (pr === br[0]) return `Top pair (${RANKS[pr]}), kicker ${RANKS[hr.find(r => r !== pr)]}`;
    if (pr === br[1]) return `Second pair (${RANKS[pr]})`;
    return `Pair yếu (${RANKS[pr]})`;
  }
  return CAT_VI[cat];
}
const AN = { hpos: 'BTN', vpos: 'BB', preset: '9max-40-BB-vs-BTN:call', pot: 5.9, bet: 0, stack: 36.8, res: null, busy: false };
makeCP('an', [['hero', 2], ['board', 5]], () => { AN.res = null; rerender(); });
CPS.an.groups.hero = parseCards('AhJh'); CPS.an.groups.board = parseCards('Jd8h4c');
PAGES.analyzer = {
  view() {
    const r = AN.res;
    return `<div class="ph"><div><h1>Hand Analyzer</h1><p>Nhập hand, board và range đối thủ (range tournament 9-max/8-max). Hệ thống tính equity thật, pot odds, SPR, draw và đưa ra gợi ý theo nguyên lý GTO (ChipEV).</p></div><span class="tag demo">Phân tích lý thuyết – không phải solver output</span></div>
<div class="split">
  <section class="pan">
    <div class="fields">
      <div><label class="f" for="anH">Vị trí Hero</label><select id="anH" data-in="an" data-k="hpos">${POS.map(p => `<option ${AN.hpos === p ? 'selected' : ''}>${p}</option>`).join('')}</select></div>
      <div><label class="f" for="anV">Vị trí Villain</label><select id="anV" data-in="an" data-k="vpos">${POS.map(p => `<option ${AN.vpos === p ? 'selected' : ''}>${p}</option>`).join('')}</select></div>
    </div>
    <label class="f" for="anR" style="margin-top:12px">Range Villain (dựa trên action preflop)</label>
    <select id="anR" data-in="an" data-k="preset">${presetOptions(AN.preset).replace(/<option value="custom".*$/, '')}</select>
    <div class="fields" style="margin-top:12px">
      <div><label class="f" for="anP">Pot hiện tại (bb)</label><input id="anP" type="number" value="${AN.pot}" data-in="an" data-k="pot"></div>
      <div><label class="f" for="anB">Villain bet (0 nếu chưa bet)</label><input id="anB" type="number" value="${AN.bet}" data-in="an" data-k="bet"></div>
      <div><label class="f" for="anS">Effective stack (bb)</label><input id="anS" type="number" value="${AN.stack}" data-in="an" data-k="stack"></div>
    </div>
    <div class="row between" style="margin-top:14px"><h3>Hero hand</h3><button class="btn sm ghost" data-a="cpClear" data-cp="an">Xóa</button></div>
    <div style="margin:8px 0">${slotsHTML('an', 'hero')}</div>
    <h3>Board (3–5 lá)</h3><div style="margin:8px 0">${slotsHTML('an', 'board')}</div>
    ${pickerHTML('an')}
    <button class="btn pri" style="width:100%;margin-top:14px" data-a="anRun" ${AN.busy ? 'disabled' : ''}>${AN.busy ? 'Đang phân tích…' : 'Phân tích hand'}</button>
  </section>
  <section class="pan">${r ? (r.error ? `<div class="verdict no">${esc(r.error)}</div>` : `
    <div class="row between"><div class="cards">${r.hero.map(c => cardHTML(c, 'lg')).join('')}</div><div class="cards">${r.board.map(c => cardHTML(c, 'sm')).join('')}</div></div>
    <div class="grid g2" style="margin-top:16px;gap:10px">
      <div class="stat"><div class="k">Equity vs range</div><div class="v">${pct(r.eq, 0)}</div><div class="s">${r.exact ? 'chính xác' : 'Monte Carlo'}</div></div>
      <div class="stat"><div class="k">${r.bet > 0 ? 'Equity cần để call' : 'SPR'}</div><div class="v">${r.bet > 0 ? pct(r.need, 0) : fmt(r.spr, 1)}</div><div class="s">${r.bet > 0 ? `call ${fmt(r.bet)} vào pot ${fmt(r.pot + 2 * r.bet)}` : 'stack / pot'}</div></div>
    </div>
    <h3 style="margin-top:16px">Tóm tắt</h3>
    <dl class="kv" style="margin-top:8px"><dt>Hand hiện tại</dt><dd>${esc(r.made)}</dd><dt>Draw</dt><dd>${r.draws.length ? esc(r.draws.join(', ')) : 'Không'}</dd><dt>Board</dt><dd>${esc(r.tex)}</dd><dt>Vị trí</dt><dd>${r.ip ? 'Hero in position' : 'Hero out of position'}</dd><dt>Range Villain</dt><dd>${fmt(r.rpct, 0)}% hand</dd></dl>
    <div class="verdict ${r.vcls}" style="margin-top:16px">Gợi ý: ${esc(r.rec)}</div>
    <ul class="ul small" style="margin-top:10px">${r.why.map(w => `<li>${esc(w)}</li>`).join('')}</ul>
    <p class="note">Gợi ý dựa trên equity thật và các nguyên lý GTO chung (pot odds, range/nut advantage, SPR). Không thay thế dữ liệu solver.</p>`) : '<p class="mute">Ví dụ điền sẵn (MTT 9-max, 40bb): A♥J♥ (top pair + backdoor flush draw) trên J♦8♥4♣ vs range BB call. Bấm “Phân tích hand”.</p>'}</section>
</div>`;
  }
};
IN.an = el => { const k = el.dataset.k; AN[k] = ['hpos', 'vpos', 'preset'].includes(k) ? el.value : +el.value; AN.res = null; if (el.tagName === 'SELECT') rerender(); };
A.anRun = () => {
  const hero = CPS.an.groups.hero, board = CPS.an.groups.board;
  if (hero.length < 2 || board.length < 3) { AN.res = { error: 'Chọn 2 lá cho Hero và ít nhất 3 lá board.' }; rerender(); return; }
  AN.busy = true; rerender();
  setTimeout(() => {
    const m = presetRange(AN.preset);
    const er = equityCalc(hero, { combos: rangeToCombos(m) }, board, 30000);
    if (er.error) { AN.res = { error: er.error }; AN.busy = false; rerender(); return; }
    const eq = er.win + er.tie / 2, P = +AN.pot || 0, B = +AN.bet || 0, stack = +AN.stack || 0;
    const need = B > 0 ? B / (P + 2 * B) : 0;
    const draws = drawsOf(hero, board), made = madeDesc(hero, board);
    const T = boardTexture(board);
    const order = ['SB', 'BB', 'UTG', 'UTG+1', 'UTG+2', 'LJ', 'HJ', 'CO', 'BTN']; // postflop order
    const ip = order.indexOf(AN.hpos) > order.indexOf(AN.vpos);
    let rec, vcls, why = [];
    const isRiver = board.length === 5;
    if (B > 0) {
      why.push(`Pot odds: call ${fmt(B)} để tranh pot ${fmt(P + 2 * B)} → cần ${pct(need, 1)} equity; bạn có ${pct(eq, 1)}.`);
      if (eq >= 0.7) { rec = 'Raise lấy value (hoặc call để giữ bluff của đối thủ nếu hand rất mạnh)'; vcls = 'ok'; why.push('Equity rất cao so với range – raise xây pot và lấy value từ hand yếu hơn.'); }
      else if (eq >= need + 0.04) { rec = 'Call'; vcls = 'ok'; why.push('Equity vượt ngưỡng pot odds – call có EV dương.'); }
      else if (eq >= need - 0.04) { rec = isRiver ? 'Sát ngưỡng – call/fold gần như ngang EV' : 'Sát ngưỡng – call nếu có implied odds'; vcls = 'mix'; why.push(draws.length && !isRiver ? 'Có draw → implied odds (thắng thêm khi trúng) có thể bù phần thiếu.' : 'Cân nhắc read về đối thủ: nếu họ bluff ít hơn GTO, fold; nếu bluff nhiều, call.'); }
      else { rec = draws.length && !isRiver && eq >= need * 0.75 ? 'Fold hoặc raise semi-bluff (nếu có fold equity)' : 'Fold'; vcls = 'no'; why.push('Equity thấp hơn pot odds – call trực tiếp có EV âm.'); }
    } else {
      if (eq >= 0.65) { rec = 'Bet value (50–75% pot)'; vcls = 'ok'; why.push('Hand mạnh hơn phần lớn range – bet để lấy value và bảo vệ equity.'); }
      else if (eq >= 0.5) { rec = T.wet >= 3 ? 'Bet vừa (33–50%) để bảo vệ hoặc check' : 'Bet nhỏ (25–33%) hoặc check'; vcls = 'mix'; why.push('Hand trung bình mạnh – sizing nhỏ giữ hand yếu hơn ở lại.'); }
      else if (draws.length && !isRiver) { rec = 'Semi-bluff hoặc check'; vcls = 'mix'; why.push('Có draw – bet tạo thêm fold equity, khi bị call vẫn có outs.'); }
      else if (eq >= 0.35) { rec = ip ? 'Check back (hiện thực hóa equity)' : 'Check'; vcls = 'mix'; why.push('Có showdown value nhưng không đủ để bet value.'); }
      else { rec = isRiver ? 'Check, hoặc bluff nếu có blocker tốt' : 'Check / cân nhắc bỏ cuộc'; vcls = 'no'; why.push('Equity thấp – chỉ bet khi có lý do bluff rõ ràng (blocker, board có lợi cho range của bạn).'); }
    }
    const spr = P > 0 ? stack / (P + B * 2) : 0;
    why.push(`SPR ≈ ${fmt(spr, 1)}: ${spr < 3 ? 'thấp – top pair trở lên thường sẵn sàng all-in' : spr < 8 ? 'trung bình – phổ biến trong tournament, cân nhắc kế hoạch stack-off' : 'cao – hand trung bình nên kiểm soát pot'}.`);
    why.push('Gần bubble hoặc bàn cuối, ICM làm việc mất chip đắt hơn thắng chip → chặt hơn khi call lớn/all-in.');
    why.push(`${ip ? 'Có vị trí: bạn thấy hành động đối thủ trước, dễ hiện thực hóa equity hơn.' : 'Không có vị trí: nên đơn giản hóa, check nhiều hơn với hand trung bình.'}`);
    why.push(`Board ${T.level.toLowerCase()}${T.wet >= 3 ? ' – equity dễ thay đổi, ưu tiên bảo vệ hand mạnh' : ''}.`);
    AN.res = { hero: hero.slice(), board: board.slice(), eq, exact: er.exact, need, bet: B, pot: P, spr: stack / Math.max(P, 0.1), made, draws, tex: `${T.level}, ${T.flushStatus}`, ip, rpct: rangePct(m), rec, vcls, why };
    AN.busy = false; bump('ev'); rerender();
  }, 30);
};
