/* ===== DATA: preflop charts — Tournament 9-max/8-max, BB ante — Dữ liệu huấn luyện minh họa ===== */
const ACT = {
  raise: { l: 'Raise', c: 'var(--a-raise)' },
  call: { l: 'Call', c: 'var(--a-call)' },
  '3bet': { l: '3-Bet', c: 'var(--a-3bet)' },
  '4bet': { l: '4-Bet', c: 'var(--a-4bet)' },
  allin: { l: 'All-in', c: 'var(--a-allin)' },
  fold: { l: 'Fold', c: 'var(--a-fold)' }
};
/* ===== MTT RANGE GENERATOR — Dữ liệu huấn luyện minh họa (ChipEV, BB ante) ===== */
const POS9 = ['UTG', 'UTG+1', 'UTG+2', 'LJ', 'HJ', 'CO', 'BTN', 'SB', 'BB'];
const POS8 = ['UTG', 'UTG+1', 'LJ', 'HJ', 'CO', 'BTN', 'SB', 'BB'];
const posList = t => t === '8max' ? POS8 : POS9;
function openScore(h) {
  const hi = RANKS.indexOf(h[0]), lo = RANKS.indexOf(h[1]), g = hi - lo, s = EQR[h] * 100;
  if (h.length === 2) return s + 1.5;
  if (h[2] === 's') return s + 2.5 + (g === 1 ? 3.5 : g === 2 ? 2.5 : g === 3 ? 1.2 : 0) + (hi === 12 && lo <= 3 ? 1.2 : 0);
  return s - 1.5 - (g >= 3 && hi < 12 ? 2 : 0) - (lo < 8 && hi < 12 ? 1 : 0) - (hi === 12 && lo <= 5 ? 1.5 : 0);
}
const ORD_PUSH = ALL_HANDS.slice().sort((a, b) => EQR[b] - EQR[a]);
const ORD_OPEN = ALL_HANDS.slice().sort((a, b) => openScore(b) - openScore(a));
const ORD_STRONG = ALL_HANDS.slice().sort((a, b) => EQS[b] - EQS[a]);
/* take top pct% of combos from order (skipping `skip`), with a ~1.2% mixed edge */
function topRange(order, pct, skip, edge = 0.8) {
  const m = {}; let cum = 0;
  for (const h of order) {
    if (skip && skip[h] >= 0.99) continue;
    const c = handCombosCount(h) / 13.26;
    if (cum + c <= pct - edge) m[h] = 1;
    else if (cum < pct + edge) m[h] = 0.5;
    else break;
    cum += c * m[h];
  }
  return m;
}
const BLUFF3 = ['A5s', 'A4s', 'A3s', 'A2s', 'K9s', 'Q9s', 'J9s', 'T8s', '98s', '87s', '76s', '65s'];
const STACKS = [40, 30, 25, 20, 12];
const STACK_OPTS = [[40, '40bb'], [30, '30bb'], [25, '25bb'], [20, '20bb'], [12, '12bb (push/fold)']];
/* 3-bet ở 25bb trở xuống (trên 12bb) là 3-bet all-in (jam) */
const JAM = st => st <= 25 && st > 12;
const RFI_T = {
  '9max': { 40: [13, 14.5, 16, 18, 21, 27, 42, 45], 30: [12.5, 14, 15.5, 17.5, 20.5, 26, 41, 44.5], 25: [12, 13.5, 15, 17, 20, 25, 40, 44], 20: [11.5, 13, 14.5, 16.5, 19.5, 24, 38, 45], 12: [10, 11, 12, 14, 17, 22, 32, 48] },
  '8max': { 40: [14.5, 16, 18, 21, 27, 42, 45], 30: [14, 15.5, 17.5, 20.5, 26, 41, 44.5], 25: [13.5, 15, 17, 20, 25, 40, 44], 20: [13, 14.5, 16.5, 19.5, 24, 38, 45], 12: [11, 12, 14, 17, 22, 32, 48] }
};
const OPEN_SZ = { 40: 2.2, 30: 2.1, 25: 2, 20: 2 };
const CHARTS = [];
function mk(o) { CHARTS.push(o); }
function whyRFI(p, st, t) {
  const n = posList(t).length - 1 - posList(t).indexOf(p);
  if (st === 12) return `Stack 12bb: open nhỏ rồi fold trước all-in mất quá nhiều chip, nên chiến lược đơn giản là push/fold. Còn ${n} người phía sau có thể call all-in; ante BB làm pot ban đầu 2.5bb nên việc lấy blinds + ante đã có lợi.`;
  return `${p} còn ${n} người hành động phía sau. Ante BB (1bb) khiến pot ban đầu là 2.5bb thay vì 1.5bb, nên giá trị của việc ăn blinds + ante cao hơn và range open rộng hơn. Stack ${st}bb: open ${OPEN_SZ[st]}bb.${p === 'SB' ? ' Phiên bản raise-or-fold đơn giản hóa (thực tế SB còn limp).' : ''}`;
}
for (const t of ['9max', '8max']) {
  const P = posList(t);
  for (const st of STACKS) {
    P.slice(0, -1).forEach((p, k) => {
      const pct = RFI_T[t][st][k];
      mk({ id: `${t}-${st}-${p}-rfi`, t, st, grp: 'RFI', hero: p, vil: '—', name: `${p} ${st === 12 ? 'Open Shove' : 'Open'}`,
        pre: k === 0 ? 'Bạn là người hành động đầu tiên.' : `${P.slice(0, k).join(', ')} fold.`,
        acts: [[st === 12 ? 'allin' : 'raise', topRange(st === 12 ? ORD_PUSH : ORD_OPEN, pct)]], why: whyRFI(p, st, t) });
    });
    // defense spots
    const D = st === 12 ? [['BB', 'BTN', 0, 24], ['BB', 'SB', 0, 36], ['BB', 'CO', 0, 18], ['SB', 'BTN', 0, 16], ['BB', 'UTG', 0, 10]]
      : st === 20 ? [['BB', 'BTN', 16, 36], ['BB', 'CO', 11, 30], ['BB', 'UTG', 6, 20], ['SB', 'BTN', 18, 2], ['BTN', 'CO', 12, 7], ['BB', 'SB', 18, 38]]
      : st === 25 ? [['BB', 'BTN', 14, 42], ['BB', 'CO', 10, 36], ['BB', 'UTG', 5, 24], ['SB', 'BTN', 17, 3], ['BTN', 'CO', 11, 9], ['BB', 'SB', 16, 44]]
      : st === 30 ? [['BB', 'BTN', 13, 50], ['BB', 'CO', 9, 41], ['BB', 'UTG', 5, 27], ['SB', 'BTN', 17, 3], ['BTN', 'CO', 9, 12], ['BB', 'SB', 15, 50]]
      : [['BB', 'BTN', 12, 56], ['BB', 'CO', 9, 45], ['BB', 'UTG', 5, 30], ['SB', 'BTN', 17, 4], ['BTN', 'CO', 8, 14], ['BB', 'SB', 14, 55]];
    for (const [h, v, r3, c] of D) {
      const vi = P.indexOf(v), hi = P.indexOf(h);
      const between = P.slice(vi + 1, hi).filter(x => x !== h);
      const pre = `${P.slice(0, vi).length ? P.slice(0, vi).join(', ') + ' fold. ' : ''}${v} ${st === 12 ? 'all-in 12bb' : 'raise ' + OPEN_SZ[st] + 'bb'}.${between.length ? ' ' + between.join(', ') + ' fold.' : ''}`;
      let acts;
      if (st === 12) acts = [['call', topRange(c < 20 ? ORD_STRONG : ORD_PUSH, c)]];
      else {
        const val = topRange(JAM(st) ? ORD_PUSH : ORD_STRONG, r3 * (JAM(st) ? 1 : 0.75), null, 0.6);
        if (!JAM(st)) BLUFF3.slice(0, Math.round(r3 / (st === 40 ? 3 : 4))).forEach(b => { if (!val[b]) val[b] = 0.5; });
        acts = [[JAM(st) ? 'allin' : '3bet', val], ['call', topRange(ORD_OPEN, c + r3 * 0.6, null, 1)]];
      }
      const why = st === 12 ? `Call all-in khi equity vs range shove của ${v} lớn hơn pot odds. Range shove của ${v} rộng nên range call cũng rộng hơn trực giác; ở tournament nên chặt hơn khi gần bubble (ICM).`
        : h === 'BB' ? `BB đã đóng 1bb + ante, pot odds rất tốt (cần ~${Math.round((OPEN_SZ[st] - 1) / (OPEN_SZ[st] * 2 + 1.5) * 100)}% equity để call) nên phòng thủ rộng. ${JAM(st) ? 'Ở ' + st + 'bb, re-raise thường là all-in (3-bet jam) để tận dụng fold equity.' : '3-bet polarized: hand mạnh để value + Axs nhỏ/suited connector làm bluff.'}`
        : h === 'SB' ? `SB out of position và BB còn phía sau nên chủ yếu 3-bet hoặc fold, rất ít flat call.${JAM(st) ? ' Ở ' + st + 'bb, 3-bet thường là all-in.' : ''}`
        : `${h} có vị trí với ${v}. ${JAM(st) ? '3-bet jam hand mạnh và hand có blocker; flat call hand có playability.' : '3-bet value + một ít bluff; flat call hand chơi tốt postflop.'} Hai blind phía sau có thể squeeze nên không call quá rộng.`;
      mk({ id: `${t}-${st}-${h}-vs-${v}`, t, st, o: st === 12 ? 12 : OPEN_SZ[st], grp: 'vsOpen', hero: h, vil: v, name: `${h} vs ${v} ${st === 12 ? 'Shove' : 'Open'}`, pre, acts, why });
    }
    if (st === 40) {
      for (const [h, v, r4, c, sz] of [['CO', 'BTN', 6, 8, 7], ['BTN', 'BB', 9, 11, 9.5], ['HJ', 'BB', 5, 8, 9.5]]) {
        const vi = P.indexOf(v), hi = P.indexOf(h);
        mk({ id: `${t}-40-${h}-vs3b-${v}`, t, st, sz, grp: 'vs3bet', hero: h, vil: v, name: `${h} vs ${v} 3-Bet`,
          pre: `${P.slice(0, hi).length ? P.slice(0, hi).join(', ') + ' fold. ' : ''}Bạn (${h}) raise 2.2bb. ${v} 3-bet lên ${sz}bb. Những người còn lại fold.`,
          acts: [['allin', Object.assign(topRange(ORD_STRONG, r4 - 1, null, 0.5), { A5s: 0.5, A4s: 0.5 })], ['call', topRange(ORD_OPEN, c + r4 * 0.8, null, 1)]],
          why: `Ở 40bb, khi đối mặt 3-bet thì 4-bet gần như luôn là all-in. Call chỉ với hand chơi tốt postflop và có vị trí; hand offsuit yếu fold.` });
      }
    }
  }
}
CHARTS.forEach(ch => {
  ch.maps = ch.acts;
  ch.options = ch.grp === 'RFI' ? ['fold', ch.st === 12 ? 'allin' : 'raise'] : ch.grp === 'vsOpen' ? (ch.st === 12 ? ['fold', 'call'] : ['fold', 'call', JAM(ch.st) ? 'allin' : '3bet']) : ['fold', 'call', 'allin'];
});
function chartFreq(ch, h) {
  const out = {}; let rem = 1;
  for (const [a, m] of ch.maps) { const f = Math.min(m[h] || 0, rem); if (f > 0) { out[a] = f; rem -= f; } }
  if (rem > 0.0001) out.fold = rem;
  return out;
}

