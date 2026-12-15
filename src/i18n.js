/* ===== I18N: language picker + DOM translation (static dictionary + AI translation cache) ===== */
const LANGS = [['vi', 'Tiếng Việt', 'Chọn ngôn ngữ'], ['en', 'English', 'Choose your language'], ['zh', '中文（简体）', '选择语言'], ['ko', '한국어', '언어를 선택하세요'], ['ru', 'Русский', 'Выберите язык']];
const LNAME = { vi: 'Vietnamese', en: 'English', zh: 'Simplified Chinese', ko: 'Korean', ru: 'Russian' };
const HTML_LANG = { vi: 'vi', en: 'en', zh: 'zh-Hans', ko: 'ko', ru: 'ru' };
let LANG = S.lang || 'vi';
const VI_RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const INLINE_T = new Set(['B', 'I', 'EM', 'STRONG', 'SPAN', 'A', 'BR', 'CODE', 'SUP', 'SUB', 'SMALL', 'U']);
const TR = {}, NEWTR = {}, FAILED = {};
const isInl = el => INLINE_T.has(el.tagName) && getComputedStyle(el).display === 'inline';
const QUEUE = new Set();
let trBusy = false, trAIoff = false, trWaitUntil = 0, trProgress = null, i18nDB = null, i18nDBWrite = true;
function lsGet(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
function trLoad(l) {
  if (TR[l]) return TR[l];
  TR[l] = Object.assign({}, (typeof I18N_STATIC !== 'undefined' && I18N_STATIC[l]) || {}, lsGet('pgt-i18n-' + l) || {});
  FAILED[l] = FAILED[l] || new Set();
  return TR[l];
}
function trNorm(s) { const nums = []; const key = s.replace(/\s+/g, ' ').trim().replace(/\d[\d.,]*/g, m => { nums.push(m); return '{' + (nums.length - 1) + '}'; }); return { key, nums }; }
const trFill = (t, nums) => t.replace(/\{(\d+)\}/g, (m, i) => nums[i] !== undefined ? nums[i] : m);
const tagsOf = s => (s.match(/<[^>]*>/g) || []).map(x => x.replace(/\{\d+\}/g, '#')).join('|');
const phOf = s => (s.match(/\{\d+\}/g) || []).sort().join(',');
function trOK(k, t) { return typeof t === 'string' && t.trim() && tagsOf(k) === tagsOf(t) && phOf(k) === phOf(t) && !/<script|javascript:|\son\w+=/i.test(t); }
function trLookup(key) {
  if (window.__H) window.__H.add(key);
  const D = trLoad(LANG); const t = D[key];
  if (t) return t;
  if (!FAILED[LANG].has(key)) QUEUE.add(key);
  return null;
}
/* translate everything under root in place */
function i18n(root) {
  if (LANG === 'vi' || !root) return;
  const blocks = new Set(), texts = [];
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = w.nextNode())) {
    if (!VI_RE.test(n.nodeValue)) continue;
    let p = n.parentElement; if (!p || p.closest('[translate=no],script,style,textarea,.nt')) continue;
    if (p.tagName === 'OPTION' || p.tagName === 'TITLE') { texts.push(n); continue; }
    while (isInl(p) && p.parentElement && p !== root) p = p.parentElement;
    blocks.add(p);
  }
  for (const b of blocks) {
    if ([...b.children].some(c => !isInl(c)) || b.namespaceURI !== 'http://www.w3.org/1999/xhtml') { for (const c of [...b.childNodes]) if (c.nodeType === 3 && VI_RE.test(c.nodeValue)) texts.push(c); continue; }
    const { key, nums } = trNorm(b.innerHTML); const t = trLookup(key);
    if (t) b.innerHTML = trFill(t, nums);
  }
  for (const c of texts) { const lead = c.nodeValue.match(/^\s*/)[0], tail = c.nodeValue.match(/\s*$/)[0]; const { key, nums } = trNorm(c.nodeValue); const t = trLookup(key); if (t) c.nodeValue = lead + trFill(t, nums).replace(/<[^>]*>/g, '') + tail; }
  root.querySelectorAll('[placeholder],[title],[aria-label]').forEach(el => {
    for (const a of ['placeholder', 'title', 'aria-label']) { const v = el.getAttribute(a); if (!v || !VI_RE.test(v)) continue; const { key, nums } = trNorm(v); const t = trLookup(key); if (t) el.setAttribute(a, trFill(t, nums).replace(/<[^>]*>/g, '')); }
  });
  if (QUEUE.size) setTimeout(trPump, 250);
}
function trIndicator() {
  let el = $('#trInd');
  const pending = QUEUE.size + (trBusy ? 1 : 0);
  if (LANG === 'vi' || (!pending && !trProgress)) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'trInd'; el.className = 'trind'; el.setAttribute('translate', 'no'); document.body.appendChild(el); }
  const msg = { en: 'Translating…', zh: '正在翻译…', ko: '번역 중…', ru: 'Перевод…' }[LANG] || 'Đang dịch…';
  el.textContent = trProgress ? `${msg} ${trProgress.done}/${trProgress.total}` : msg;
}
async function trPump() {
  if (trBusy || !QUEUE.size || LANG === 'vi') { trIndicator(); return; }
  if (trAIoff || !SAMPLE) { if (sampleState === 'loading') { setTimeout(trPump, 800); return; } QUEUE.clear(); trIndicator(); return; }
  if (Date.now() < trWaitUntil) { setTimeout(trPump, trWaitUntil - Date.now()); return; }
  trBusy = true; trIndicator();
  const lang = LANG, D = trLoad(lang);
  const keys = []; let size = 0;
  for (const k of QUEUE) { if (keys.length >= 40 || size > 6000) break; keys.push(k); size += k.length; }
  keys.forEach(k => QUEUE.delete(k));
  const prompt = `You translate a Vietnamese poker training web app into ${LNAME[lang]}.
Translate each string in the JSON array below into natural, concise ${LNAME[lang]} suitable for an app UI and poker lessons.
Rules:
- Keep every HTML tag exactly as written (same tags, same attributes, same order); translate only the visible text between tags.
- Keep placeholders like {0}, {1} exactly; you may move them to fit grammar.
- Keep poker terms in English: GTO, EV, Range, Pot Odds, Equity, Fold, Call, Raise, Check, Bet, 3-Bet, 4-Bet, All-in, C-Bet, Bluff, ICM, MDF, SPR, BB, SB, BTN, CO, HJ, LJ, UTG, Flop, Turn, River, Preflop, Postflop, Rebuy, Add-on, Buy-in, Bankroll, Tilt, XP and hand/card notation (AKs, A♠, 9-max).
- Keep currency symbols and amounts unchanged (₫, $, €, bb).
- Keep proper names (tournament, venue, player names) unchanged; translate Vietnamese city/country names into ${LNAME[lang]}.
Return ONLY a JSON array of ${keys.length} strings, same order, no commentary.

${JSON.stringify(keys)}`;
  try {
    const r = await SAMPLE(prompt, { cache: true, modelTier: 'quick' });
    const m = (r.text || '').match(/\[[\s\S]*\]/);
    const arr = m ? JSON.parse(m[0]) : [];
    keys.forEach((k, i) => { const t = arr[i]; if (trOK(k, t)) { D[k] = t; (NEWTR[lang] = NEWTR[lang] || {})[k] = t; } else FAILED[lang].add(k); });
    lsSet('pgt-i18n-' + lang, Object.assign(lsGet('pgt-i18n-' + lang) || {}, NEWTR[lang] || {}));
    trDBSave(lang);
  } catch (e) {
    if (e && e.code === 'not_granted') { trAIoff = true; QUEUE.clear(); toast({ en: 'AI translation is not available here – showing Vietnamese.', zh: '此处无法使用 AI 翻译，暂显示越南语。', ko: '여기서는 AI 번역을 사용할 수 없어 베트남어로 표시합니다.', ru: 'ИИ-перевод недоступен – показан вьетнамский.' }[lang] || 'AI không khả dụng'); }
    else if (e && e.code === 'rate_limited') { keys.forEach(k => QUEUE.add(k)); trWaitUntil = Date.now() + 20000; }
    else keys.forEach(k => FAILED[lang].add(k));
  }
  if (trProgress) trProgress.done = Math.min(trProgress.total, trProgress.done + keys.length);
  trBusy = false;
  if (lang === LANG) trRefresh();
  if (QUEUE.size) setTimeout(trPump, 150); else { if (trProgress) { trProgress = null; toast({ en: 'Translation complete', zh: '翻译完成', ko: '번역 완료', ru: 'Перевод завершён' }[LANG] || 'Xong'); } trIndicator(); }
}
/* shared cache in the artifact database: only the owner can write; everyone reads */
const trShard = k => { let h = 0; for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) >>> 0; return h % 12; };
let trDBTimer = null;
function trDBSave(lang) {
  if (!i18nDB || !i18nDBWrite) return;
  clearTimeout(trDBTimer);
  trDBTimer = setTimeout(async () => {
    const pend = NEWTR[lang]; if (!pend || !Object.keys(pend).length) return;
    NEWTR[lang] = {};
    const byShard = {}; for (const k in pend) (byShard[trShard(k)] = byShard[trShard(k)] || {})[k] = pend[k];
    for (const s in byShard) {
      try {
        const ref = i18nDB.doc(`i18n/${lang}-${s}`); const snap = await ref.get();
        const map = Object.fromEntries((snap.exists && snap.data().pairs) || []); Object.assign(map, byShard[s]);
        await ref.set({ pairs: Object.entries(map) });
      } catch (e) { i18nDBWrite = false; return; }
    }
  }, 2500);
}
async function trDBLoad(lang) {
  if (!i18nDB || lang === 'vi') return;
  const D = trLoad(lang); let added = 0;
  await Promise.all(Array.from({ length: 12 }, async (_, s) => {
    try { const snap = await i18nDB.doc(`i18n/${lang}-${s}`).get(); if (snap.exists) for (const [k, t] of (snap.data().pairs || [])) if (!D[k] && trOK(k, t)) { D[k] = t; added++; } } catch (e) { }
  }));
  if (added && lang === LANG) trRefresh();
}
(async () => { try { for (let i = 0; i < 30 && !(window.claude && window.claude.use); i++) await new Promise(r => setTimeout(r, 100)); if (window.claude && window.claude.use) { i18nDB = await window.claude.use('db'); trDBLoad(LANG); } } catch (e) { } })();

function trRefresh() {
  const a = document.activeElement;
  if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) { a.addEventListener('blur', () => setTimeout(trRefresh, 50), { once: true }); return; }
  const y = window.scrollY; render(false); window.scrollTo(0, y);
}
function setLang(l) {
  LANG = l; S.lang = l; save();
  document.documentElement.lang = HTML_LANG[l] || 'vi';
  trLoad(l); trDBLoad(l);
  const ov = $('#langOv'); if (ov) ov.remove();
  render(false);
}
function langPicker(first) {
  const ov = document.createElement('div'); ov.id = 'langOv'; ov.className = 'langov'; ov.setAttribute('translate', 'no');
  ov.innerHTML = `<div class="langbox" role="dialog" aria-modal="true" aria-labelledby="langT">
    <div class="brand" style="padding:0"><b>POKER <span>GTO</span> TRAINER</b><small>Think in ranges. Play with purpose.</small></div>
    <h2 id="langT" style="margin:18px 0 4px">${LANGS.map(x => x[2]).join(' · ')}</h2>
    <div class="langlist">${LANGS.map(([k, n]) => `<button class="langbtn ${LANG === k && !first ? 'on' : ''}" data-a="pickLang" data-l="${k}"><b>${n}</b><span>${LNAME[k]}</span></button>`).join('')}</div>
    <p class="small mute" style="margin:12px 0 0">Bạn có thể đổi lại trong Settings · You can change this later in Settings.</p>
    ${first ? '' : '<button class="btn ghost" style="margin-top:10px" data-a="closeLang">✕</button>'}
  </div>`;
  document.body.appendChild(ov);
  const b = ov.querySelector('.langbtn'); if (b) b.focus();
}
A.pickLang = el => setLang(el.dataset.l);
A.closeLang = () => { const ov = $('#langOv'); if (ov) ov.remove(); };
A.openLang = () => langPicker(false);
function trPrefetchAll() {
  if (LANG === 'vi') return;
  if (!SAMPLE) { toast({ en: 'AI translation is not available in this view.', zh: '此视图无法使用 AI 翻译。', ko: '이 화면에서는 AI 번역을 사용할 수 없습니다.', ru: 'ИИ-перевод недоступен в этом окне.' }[LANG] || 'AI không khả dụng'); return; }
  const D = trLoad(LANG); let n = 0;
  (typeof I18N_KEYS !== 'undefined' ? I18N_KEYS : []).forEach(k => { if (!D[k] && !FAILED[LANG].has(k)) { QUEUE.add(k); n++; } });
  if (!n) { toast({ en: 'Everything is already translated', zh: '已全部翻译', ko: '이미 모두 번역되었습니다', ru: 'Всё уже переведено' }[LANG]); return; }
  trProgress = { done: 0, total: n }; trPump();
}
A.trPrefetch = () => trPrefetchAll();
