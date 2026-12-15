/* ===== THƯ VIỆN – sách poker (bản dịch do chủ app đăng) =====
   db: lib/<bookId>  = thông tin sách
       libc/<bookId>-<i> = nội dung chương i (≤ ~60K ký tự)
   assets: PDF gốc, ảnh bìa (chỉ chủ app / editor tải lên)            */
const LIB_CATS = [['beg', 'Nhập môn'], ['gto', 'GTO & lý thuyết'], ['mtt', 'Giải đấu (MTT)'], ['cash', 'Cash game'], ['mental', 'Tâm lý'], ['other', 'Khác']];
const LIB_MAX = 60000;
const LIB = { st: 'load', books: [], db: null, assets: null, owner: false, view: 'list', b: null, c: 0, cat: 'all', q: '', cache: {}, loadingCh: null, form: null, busy: '', err: '', del: null, restoreY: null };
function libEnsure() { if (!S.lib) S.lib = { pos: {}, fs: 18, th: 'auto', ff: 'serif' }; S.lib.pos = S.lib.pos || {}; return S.lib; }
const libCat = k => (LIB_CATS.find(c => c[0] === k) || LIB_CATS[LIB_CATS.length - 1])[1];
const libBook = id => LIB.books.find(b => b.id === id);
const libSafeId = s => String(s || '').replace(/[^A-Za-z0-9_-]/g, '');

/* ---------- kết nối db ---------- */
(async () => {
  try {
    for (let i = 0; i < 30 && !(window.claude && window.claude.use); i++) await new Promise(r => setTimeout(r, 100));
    if (!(window.claude && window.claude.use)) { LIB.st = 'off'; libRefresh(); return; }
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    if (!db) { LIB.st = 'off'; libRefresh(); return; }
    LIB.db = db;
    if (user) {
      try { LIB.owner = !!(await user.isOwner()) || !!(await user.canEdit()); } catch (e) { LIB.owner = false; }
      if (LIB.owner) { try { LIB.assets = await window.claude.use('assets'); } catch (e) { LIB.assets = null; } }
    }
    const t = setTimeout(() => { if (LIB.st === 'load') { LIB.st = 'slow'; libRefresh(); } }, 10000);
    db.collection('lib').onSnapshot(snap => {
      clearTimeout(t);
      LIB.books = snap.docs.filter(d => d.exists).map(d => ({ id: d.id, ...d.data() })).filter(b => b && b.t);
      LIB.st = 'ok'; libRefresh();
    }, e => { clearTimeout(t); LIB.st = 'err'; LIB.err = e && e.code || ''; libRefresh(); });
  } catch (e) { LIB.st = 'off'; libRefresh(); }
})();
function libRefresh() {
  if (route !== 'thu-vien') return;
  const a = document.activeElement;
  if (a && a.matches && a.matches('textarea,input[type=text],input[type=search]')) return;
  rerender();
}

/* ---------- render chữ (markdown rút gọn, luôn escape) ---------- */
function libInline(s) {
  return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>');
}
function libRender(text) {
  const out = []; let list = null, para = [];
  const flushP = () => { if (para.length) { out.push(`<p>${libInline(para.join(' '))}</p>`); para = []; } };
  const flushL = () => { if (list) { out.push(`<ul>${list.map(x => `<li>${libInline(x)}</li>`).join('')}</ul>`); list = null; } };
  String(text || '').split('\n').forEach(raw => {
    const l = raw.replace(/\s+$/, '');
    if (!l.trim()) { flushP(); flushL(); return; }
    let m;
    if ((m = /^(#{1,4})\s+(.*)$/.exec(l))) { flushP(); flushL(); const lv = Math.min(4, m[1].length + 1); out.push(`<h${lv}>${libInline(m[2])}</h${lv}>`); return; }
    if ((m = /^\s*[-•*]\s+(.*)$/.exec(l))) { flushP(); (list = list || []).push(m[1]); return; }
    if ((m = /^>\s?(.*)$/.exec(l))) { flushP(); flushL(); out.push(`<blockquote>${libInline(m[1])}</blockquote>`); return; }
    if (/^\|.*\|$/.test(l.trim())) { flushP(); flushL(); out.push(`<div class="rd-tr">${l.trim().slice(1, -1).split('|').map(c => `<span>${libInline(c.trim())}</span>`).join('')}</div>`); return; }
    flushL(); para.push(l.trim());
    if (/[.!?:"”)]$/.test(l.trim()) && l.length < 400) { /* xuống dòng giữ đoạn */ }
  });
  flushP(); flushL();
  return out.join('');
}

/* ---------- đọc file: txt / md / docx / epub ---------- */
async function libUnzip(buf) {
  const dv = new DataView(buf), u8 = new Uint8Array(buf), files = {};
  let eocd = -1;
  for (let i = u8.length - 22; i >= Math.max(0, u8.length - 70000); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error('File không phải định dạng zip hợp lệ');
  const n = dv.getUint16(eocd + 10, true); let p = dv.getUint32(eocd + 16, true);
  const td = new TextDecoder();
  for (let k = 0; k < n; k++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true);
    const nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
    const name = td.decode(u8.subarray(p + 46, p + 46 + nl));
    files[name] = { method, csize, off };
    p += 46 + nl + xl + cl;
  }
  return {
    names: Object.keys(files),
    async text(name) {
      const f = files[name]; if (!f) return null;
      const ln = dv.getUint16(f.off + 26, true), lx = dv.getUint16(f.off + 28, true);
      const data = u8.subarray(f.off + 30 + ln + lx, f.off + 30 + ln + lx + f.csize);
      if (f.method === 0) return td.decode(data);
      if (f.method !== 8 || typeof DecompressionStream === 'undefined') throw new Error('Trình duyệt không giải nén được file này');
      const ds = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      return await new Response(ds).text();
    }
  };
}
const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
async function libDocx(buf) {
  const z = await libUnzip(buf);
  const xml = await z.text('word/document.xml'); if (!xml) throw new Error('Không tìm thấy nội dung trong file .docx');
  const styles = {};
  try { const sx = await z.text('word/styles.xml'); if (sx) { const sd = new DOMParser().parseFromString(sx, 'application/xml'); [...sd.getElementsByTagNameNS(W, 'style')].forEach(s => { const id = s.getAttributeNS(W, 'styleId'); const nm = s.getElementsByTagNameNS(W, 'name')[0]; const ol = s.getElementsByTagNameNS(W, 'outlineLvl')[0]; styles[id] = { name: nm ? nm.getAttributeNS(W, 'val') : '', lvl: ol ? +ol.getAttributeNS(W, 'val') : null }; }); } } catch (e) { }
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  const lines = [];
  const runText = r => { let t = ''; for (const c of r.childNodes) { if (c.localName === 't') t += c.textContent; else if (c.localName === 'tab') t += ' '; else if (c.localName === 'br' || c.localName === 'cr') t += '\n'; } return t; };
  const paraText = p => [...p.getElementsByTagNameNS(W, 'r')].map(r => { const t = runText(r); const b = r.getElementsByTagNameNS(W, 'b')[0]; const bold = b && b.getAttributeNS(W, 'val') !== '0' && b.getAttributeNS(W, 'val') !== 'false'; return bold && t.trim() ? `**${t.trim()}** ` : t; }).join('').replace(/\*\*\s*\*\*/g, '').trim();
  const lvlOf = p => {
    const pPr = p.getElementsByTagNameNS(W, 'pPr')[0]; if (!pPr) return null;
    const ol = [...pPr.childNodes].find(c => c.localName === 'outlineLvl'); if (ol) return +ol.getAttributeNS(W, 'val');
    const ps = [...pPr.childNodes].find(c => c.localName === 'pStyle'); if (!ps) return null;
    const id = ps.getAttributeNS(W, 'val'), st = styles[id] || {};
    if (st.lvl != null) return st.lvl;
    const nm = (st.name || id || '').toLowerCase();
    if (/^title$|^tiêu đề$/.test(nm)) return 'T';
    const m = /(heading|tiêu đề|überschrift|titre)\s*(\d)/.exec(nm) || /^heading(\d)$/.exec(nm.replace(/\s/g, ''));
    return m ? +(m[2] || m[1]) - 1 : null;
  };
  const body = doc.getElementsByTagNameNS(W, 'body')[0];
  for (const el of body.childNodes) {
    if (el.localName === 'p') {
      const t = paraText(el); if (!t) { lines.push(''); continue; }
      const lv = lvlOf(el);
      const isList = el.getElementsByTagNameNS(W, 'numPr').length > 0;
      if (lv === 'T') lines.push('#! ' + t.replace(/\*\*/g, ''), '');
      else if (lv != null && lv < 4 && t.length < 200) lines.push('', '#'.repeat(lv + 1) + ' ' + t.replace(/\*\*/g, ''), '');
      else lines.push(isList ? '- ' + t : t, '');
    } else if (el.localName === 'tbl') {
      [...el.getElementsByTagNameNS(W, 'tr')].forEach(tr => lines.push('| ' + [...tr.getElementsByTagNameNS(W, 'tc')].map(tc => [...tc.getElementsByTagNameNS(W, 'p')].map(paraText).join(' ').replace(/\|/g, '/')).join(' | ') + ' |'));
      lines.push('');
    }
  }
  return lines.join('\n').replace(/\n{3,}/g, '\n\n');
}
async function libEpub(buf) {
  const z = await libUnzip(buf);
  const cont = await z.text('META-INF/container.xml'); if (!cont) throw new Error('File .epub không hợp lệ');
  const opfPath = /full-path="([^"]+)"/.exec(cont)[1];
  const opf = new DOMParser().parseFromString(await z.text(opfPath), 'application/xml');
  const base = opfPath.includes('/') ? opfPath.slice(0, opfPath.lastIndexOf('/') + 1) : '';
  const man = {}; [...opf.getElementsByTagName('item')].forEach(i => man[i.getAttribute('id')] = i.getAttribute('href'));
  const out = [];
  for (const ir of opf.getElementsByTagName('itemref')) {
    const href = man[ir.getAttribute('idref')]; if (!href) continue;
    const path = decodeURIComponent((base + href).replace(/[^/]+\/\.\.\//g, ''));
    const html = await z.text(path); if (!html) continue;
    const d = new DOMParser().parseFromString(html, 'text/html');
    d.querySelectorAll('script,style').forEach(x => x.remove());
    d.body && d.body.querySelectorAll('h1,h2,h3,h4,p,li,blockquote,tr,div').forEach(el => {
      if (el.tagName === 'DIV' && el.querySelector('p,h1,h2,h3,h4,li,div,table')) return;
      const t = el.textContent.replace(/\s+/g, ' ').trim(); if (!t) return;
      const tg = el.tagName;
      if (/^H[1-4]$/.test(tg)) out.push('', '#'.repeat(+tg[1]) + ' ' + t, '');
      else if (tg === 'LI') out.push('- ' + t);
      else if (tg === 'BLOCKQUOTE') out.push('> ' + t, '');
      else if (tg === 'TR') out.push('| ' + [...el.children].map(c => c.textContent.trim().replace(/\|/g, '/')).join(' | ') + ' |');
      else out.push(t, '');
    });
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n');
}
/* chia chương: theo tiêu đề cấp cao nhất có ít nhất 2 lần, nếu không thì theo "Chương/Chapter", cuối cùng theo độ dài */
function libSplit(text) {
  text = String(text || '').replace(/\r\n?/g, '\n').trim();
  const lines = text.split('\n').filter(l => !/^#!\s/.test(l));
  let lvl = 0;
  for (let k = 1; k <= 3; k++) { const c = lines.filter(l => new RegExp('^#{' + k + '}\\s').test(l)).length; if (c >= 2) { lvl = k; break; } }
  const isHead = lvl ? (l => new RegExp('^#{' + lvl + '}\\s').test(l)) : (l => /^\s*(chương|chapter|phần|part|bài)\s+([0-9]+|[ivxlc]+)\b/i.test(l) && l.length < 160);
  const chs = []; let cur = { t: 'Mở đầu', x: [] };
  lines.forEach(l => {
    if (isHead(l)) { if (cur.x.join('').trim()) chs.push(cur); cur = { t: l.replace(/^#+\s*/, '').trim().slice(0, 160), x: lvl ? [] : [] }; }
    else cur.x.push(l);
  });
  if (cur.x.join('').trim() || !chs.length) chs.push(cur);
  let res = chs.map(c => ({ t: c.t, x: c.x.join('\n').trim() }));
  if (res.length === 1 && res[0].x.length > LIB_MAX) {
    const parts = []; let buf = [], n = 0;
    res[0].x.split(/\n\n/).forEach(p => { if (n + p.length > 15000 && buf.length) { parts.push(buf.join('\n\n')); buf = []; n = 0; } buf.push(p); n += p.length + 2; });
    if (buf.length) parts.push(buf.join('\n\n'));
    res = parts.map((x, i) => ({ t: `Phần ${i + 1}`, x }));
  }
  const out = [];
  res.forEach(c => {
    if (c.x.length <= LIB_MAX) { out.push(c); return; }
    const ps = c.x.split(/\n\n/); let buf = [], n = 0, k = 1;
    ps.forEach(p => { if (n + p.length > LIB_MAX - 2000 && buf.length) { out.push({ t: `${c.t} (phần ${k++})`, x: buf.join('\n\n') }); buf = []; n = 0; } buf.push(p.slice(0, LIB_MAX - 2000)); n += p.length + 2; });
    if (buf.length) out.push({ t: k > 1 ? `${c.t} (phần ${k})` : c.t, x: buf.join('\n\n') });
  });
  return out.filter(c => c.x.trim() || c.t);
}
async function libReadFile(f) {
  const ext = (f.name.split('.').pop() || '').toLowerCase();
  if (ext === 'pdf') return { kind: 'pdf', file: f };
  if (ext === 'docx') return { kind: 'text', text: await libDocx(await f.arrayBuffer()) };
  if (ext === 'epub') return { kind: 'text', text: await libEpub(await f.arrayBuffer()) };
  if (['txt', 'md', 'markdown', 'text'].includes(ext)) return { kind: 'text', text: await f.text() };
  if (ext === 'doc') throw new Error('File .doc (Word cũ) chưa hỗ trợ – hãy mở bằng Word và lưu lại thành .docx');
  throw new Error('Định dạng chưa hỗ trợ. Dùng .docx, .epub, .txt, .md hoặc .pdf');
}

/* ---------- giao diện ---------- */
function libCover(b, big) {
  const hue = [...(b.t || '')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7);
  if (b.cover) return `<div class="bk-cv${big ? ' big' : ''}"><img src="/_blob/${libSafeId(b.cover)}" alt="" loading="lazy"></div>`;
  return `<div class="bk-cv${big ? ' big' : ''}" style="--h:${hue}"><span class="bk-cv-t">${esc(b.t)}</span>${b.au ? `<span class="bk-cv-a">${esc(b.au)}</span>` : ''}<i>♠</i></div>`;
}
function libProg(b) {
  const p = (libEnsure().pos || {})[b.id]; if (!p) return null;
  const n = b.kind === 'pdf' ? 1 : (b.ch || []).length || 1;
  return Math.min(1, ((p.c || 0) + (p.y || 0)) / n);
}
function libListHTML() {
  const L = libEnsure();
  let books = LIB.books.filter(b => LIB.owner || !b.hid);
  const reading = books.filter(b => L.pos[b.id]).sort((a, b) => (L.pos[b.id].at || 0) - (L.pos[a.id].at || 0)).slice(0, 4);
  const q = LIB.q.trim().toLowerCase();
  const shown = books.filter(b => (LIB.cat === 'all' || b.cat === LIB.cat) && (!q || [b.t, b.au, b.tr, b.d].join(' ').toLowerCase().includes(q))).sort((a, b) => (b.at || 0) - (a.at || 0));
  const card = b => { const pr = libProg(b); return `<button class="bk" data-a="libOpen" data-id="${esc(b.id)}">${libCover(b)}<div class="bk-m"><b class="nt">${esc(b.t)}</b><span class="mute small nt">${esc(b.au || '')}</span><span class="row" style="gap:6px;flex-wrap:wrap;margin-top:4px"><span class="tag">${libCat(b.cat)}</span>${b.kind === 'pdf' ? '<span class="tag">PDF</span>' : `<span class="tag">${(b.ch || []).length} chương</span>`}${b.hid ? '<span class="tag bad">Đang ẩn</span>' : ''}</span>${pr != null ? `<div class="bar" style="margin-top:8px;height:5px"><i style="width:${Math.round(pr * 100)}%"></i></div>` : ''}</div></button>`; };
  const status = LIB.st === 'load' ? '<p class="mute">Đang tải thư viện…</p>'
    : LIB.st === 'slow' ? '<p class="mute">Chưa kết nối được thư viện, vui lòng chờ thêm hoặc mở lại sau.</p>'
      : LIB.st === 'off' ? '<div class="pan"><p>Thư viện cần mở trong link app trên Claude để tải sách. Ở chế độ xem này không đọc được dữ liệu sách.</p></div>'
        : LIB.st === 'err' ? '<div class="pan"><p>Không tải được thư viện. Hãy mở lại trang sau ít phút.</p></div>' : '';
  return `<div class="ph"><div><h1>Thư viện</h1><p>Bản dịch tiếng Việt các sách poker để đọc ngay trong app. Tiến độ đọc được lưu riêng trên thiết bị của bạn.</p></div>${LIB.owner && LIB.st === 'ok' ? '<button class="btn pri" data-a="libNew">+ Thêm sách</button>' : ''}</div>
${status}
${LIB.st === 'ok' ? `
${reading.length ? `<section style="margin-bottom:18px"><h2>Đang đọc</h2><div class="bk-grid" style="margin-top:10px">${reading.map(card).join('')}</div></section>` : ''}
<div class="row between" style="gap:10px;flex-wrap:wrap;margin-bottom:12px"><div class="seg">${[['all', 'Tất cả'], ...LIB_CATS.filter(c => books.some(b => b.cat === c[0]))].map(([k, l]) => `<button class="${LIB.cat === k ? 'on' : ''}" data-a="libCat" data-k="${k}">${l}</button>`).join('')}</div>
<input type="search" id="libq" placeholder="Tìm sách, tác giả…" value="${esc(LIB.q)}" style="max-width:260px"></div>
${shown.length ? `<div class="bk-grid">${shown.map(card).join('')}</div>` : `<div class="pan"><p class="mute">${books.length ? 'Không có sách phù hợp.' : (LIB.owner ? 'Thư viện chưa có sách. Bấm “+ Thêm sách” để tải lên bản dịch đầu tiên (.docx, .epub, .txt, .md hoặc .pdf).' : 'Thư viện chưa có sách. Hãy quay lại sau nhé.')}</p></div>`}` : ''}`;
}
function libDetailHTML(b) {
  const L = libEnsure(), p = L.pos[b.id], pr = libProg(b);
  const del = LIB.del === b.id;
  return `<button class="btn sm ghost" data-a="libBack">← Thư viện</button>
<div class="bk-d">${libCover(b, true)}<div style="min-width:0">
<h1 style="margin:0 0 6px">${esc(b.t)}</h1>
<p class="mute" style="margin:0">${b.au ? `Tác giả: <b class="nt">${esc(b.au)}</b>` : ''}${b.tr ? ` · Người dịch: <b class="nt">${esc(b.tr)}</b>` : ''}${b.y ? ` · ${esc(b.y)}` : ''}</p>
<div class="row" style="gap:6px;flex-wrap:wrap;margin:10px 0"><span class="tag gold">${libCat(b.cat)}</span>${b.kind === 'pdf' ? '<span class="tag">PDF</span>' : `<span class="tag">${(b.ch || []).length} chương</span><span class="tag">~${Math.max(1, Math.round((b.len || 0) / 1500))} phút đọc</span>`}${b.hid ? '<span class="tag bad">Đang ẩn với người đọc</span>' : ''}</div>
${b.d ? `<p class="nt" style="white-space:pre-line">${esc(b.d)}</p>` : ''}
<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn pri" data-a="libRead" data-c="${p ? p.c || 0 : 0}">${p ? `Đọc tiếp${pr != null && b.kind !== 'pdf' ? ` (${Math.round(pr * 100)}%)` : ''}` : 'Bắt đầu đọc'}</button>${p ? '<button class="btn ghost" data-a="libRead" data-c="0" data-top="1">Đọc từ đầu</button>' : ''}</div>
${b.src ? `<p class="note nt" style="margin-top:14px">${esc(b.src)}</p>` : ''}
${LIB.owner ? `<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:14px"><button class="btn sm" data-a="libEdit">Sửa thông tin</button><button class="btn sm" data-a="libHide">${b.hid ? 'Hiện với người đọc' : 'Ẩn với người đọc'}</button><button class="btn sm ${del ? 'pri' : 'ghost'}" data-a="libDel">${del ? 'Bấm lần nữa để xoá vĩnh viễn' : 'Xoá sách'}</button></div>` : ''}
</div></div>
${b.kind !== 'pdf' && (b.ch || []).length ? `<section class="pan" style="margin-top:18px"><h2>Mục lục</h2><ol class="bk-toc">${b.ch.map((c, i) => `<li><button data-a="libRead" data-c="${i}" data-top="1" class="${p && p.c === i ? 'on' : ''}"><span class="nt">${esc(c[0])}</span>${p && p.c > i ? '<i>✓</i>' : ''}</button></li>`).join('')}</ol></section>` : ''}`;
}
function libReaderHTML(b) {
  const L = libEnsure();
  const th = L.th === 'auto' ? '' : L.th;
  const ctl = `<div class="rd-ctl"><button class="btn sm ghost" data-a="libBackBook">← ${esc(b.t.length > 28 ? b.t.slice(0, 28) + '…' : b.t)}</button><div class="row" style="gap:6px"><button class="btn sm ghost" data-a="libFs" data-d="-1" aria-label="Chữ nhỏ hơn">A−</button><button class="btn sm ghost" data-a="libFs" data-d="1" aria-label="Chữ lớn hơn">A+</button><button class="btn sm ghost" data-a="libFf">${L.ff === 'serif' ? 'Có chân' : 'Không chân'}</button><button class="btn sm ghost" data-a="libTh">${{ '': 'Nền: tự động', sepia: 'Nền: giấy', light: 'Nền: sáng', dark: 'Nền: tối' }[th]}</button></div></div>`;
  if (b.kind === 'pdf') {
    const u = '/_blob/' + libSafeId(b.pdf);
    return `${ctl}<div class="rd-pdf"><iframe src="${u}" title="${esc(b.t)}"></iframe></div><p class="mute small" style="margin-top:8px">Nếu PDF không hiện trong khung, <a href="${u}" target="_blank" rel="noopener">mở PDF trong thẻ mới ↗</a>.</p>`;
  }
  const n = (b.ch || []).length, c = Math.max(0, Math.min(LIB.c, n - 1)), key = b.id + '-' + c, txt = LIB.cache[key];
  const nav = `<div class="rd-nav"><button class="btn ${c > 0 ? '' : 'ghost'}" data-a="libGo" data-c="${c - 1}" ${c > 0 ? '' : 'disabled'}>← Chương trước</button><select id="libChSel" aria-label="Chọn chương">${b.ch.map((x, i) => `<option value="${i}" ${i === c ? 'selected' : ''}>${i + 1}. ${esc(x[0].slice(0, 70))}</option>`).join('')}</select><button class="btn ${c < n - 1 ? 'pri' : 'ghost'}" data-a="libGo" data-c="${c + 1}" ${c < n - 1 ? '' : 'disabled'}>Chương sau →</button></div>`;
  return `${ctl}
<article class="rd ${th ? 'th-' + th : ''} ${L.ff === 'serif' ? 'serif' : ''}" style="--fs:${L.fs}px" translate="no">
<div class="mute small">Chương ${c + 1}/${n}</div>
<h1 class="rd-h">${esc(b.ch[c][0])}</h1>
${txt == null ? `<p class="mute">${LIB.loadingCh === 'err' ? 'Không tải được chương này. <button class="btn sm" data-a="libGo" data-c="' + c + '">Thử lại</button>' : 'Đang tải chương…'}</p>` : libRender(txt)}
</article>${nav}
<div class="rd-prog" aria-hidden="true"><i id="rdBar"></i></div>`;
}
function libFormHTML() {
  const f = LIB.form, edit = !!f.id;
  const pc = f.parsed && f.parsed.kind === 'text' ? f.parsed.ch : null;
  return `<button class="btn sm ghost" data-a="libCancel">← Huỷ</button>
<h1 style="margin:10px 0 4px">${edit ? 'Sửa thông tin sách' : 'Thêm sách vào thư viện'}</h1>
<p class="mute" style="margin:0 0 14px">Chỉ chủ app (và người được cấp quyền chỉnh sửa) mới thấy trang này.</p>
<section class="pan"><div class="fields">
<div class="w2"><label class="f">Tên sách *</label><input type="text" data-in="libF" data-k="t" value="${esc(f.t || '')}" maxlength="200"></div>
<div><label class="f">Tác giả</label><input type="text" data-in="libF" data-k="au" value="${esc(f.au || '')}" maxlength="120"></div>
<div><label class="f">Người dịch</label><input type="text" data-in="libF" data-k="tr" value="${esc(f.tr || '')}" maxlength="120"></div>
<div><label class="f">Năm / phiên bản</label><input type="text" data-in="libF" data-k="y" value="${esc(f.y || '')}" maxlength="40"></div>
<div><label class="f">Chủ đề</label><select data-in="libF" data-k="cat">${LIB_CATS.map(([k, l]) => `<option value="${k}" ${f.cat === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
<div class="w2"><label class="f">Giới thiệu ngắn</label><textarea data-in="libF" data-k="d" maxlength="2000">${esc(f.d || '')}</textarea></div>
<div class="w2"><label class="f">Ghi chú nguồn / bản quyền (hiện dưới phần giới thiệu)</label><input type="text" data-in="libF" data-k="src" value="${esc(f.src || '')}" maxlength="300" placeholder="Ví dụ: Bản dịch được tác giả cho phép đăng"></div>
</div></section>
${LIB.assets ? `<section class="pan" style="margin-top:14px"><h2>Ảnh bìa (tuỳ chọn)</h2><p class="mute small" style="margin:4px 0 8px">JPG/PNG/WebP, dưới 20 MB. Không chọn thì app tự tạo bìa theo tên sách.</p><input type="file" accept="image/*" data-in="libCoverF">${f.coverName ? `<p class="small" style="margin:6px 0 0">Đã chọn: <span class="nt">${esc(f.coverName)}</span></p>` : (f.cover ? '<p class="small" style="margin:6px 0 0">Đang dùng ảnh bìa đã tải lên.</p>' : '')}</section>` : ''}
${edit ? '' : `<section class="pan" style="margin-top:14px"><h2>Nội dung sách *</h2>
<p class="mute small" style="margin:4px 0 8px">Tải file <b>.docx</b>, <b>.epub</b>, <b>.txt</b>, <b>.md</b> (app tự chia chương theo tiêu đề) hoặc <b>.pdf</b> (giữ nguyên trình bày, tối đa 20 MB)${LIB.assets ? '' : ' – PDF cần quyền tải tệp, hiện chưa có'}. Hoặc dán văn bản bên dưới.</p>
<input type="file" accept=".docx,.epub,.txt,.md,.markdown${LIB.assets ? ',.pdf' : ''}" data-in="libFile">
<details style="margin-top:10px" ${f.paste ? 'open' : ''}><summary class="small">Hoặc dán văn bản</summary><p class="mute small">Dòng bắt đầu bằng “# ” là tên chương, “## ” là mục con; hoặc dòng “Chương 1…”, “Chapter 1…”.</p><textarea data-in="libPaste" style="min-height:200px">${esc(f.paste || '')}</textarea><button class="btn sm" style="margin-top:6px" data-a="libParsePaste">Chia chương từ văn bản đã dán</button></details>
${f.parsing ? '<p class="mute" style="margin-top:10px">Đang đọc file…</p>' : ''}
${f.perr ? `<p class="small" style="color:var(--bad);margin-top:10px">${esc(f.perr)}</p>` : ''}
${f.parsed ? (f.parsed.kind === 'pdf' ? `<p class="small" style="margin-top:10px">✓ PDF: <span class="nt">${esc(f.parsed.file.name)}</span> (${(f.parsed.file.size / 1048576).toFixed(1)} MB)</p>` : `<div style="margin-top:12px"><p class="small">✓ Tách được <b>${pc.length}</b> chương · ${pc.reduce((a, c) => a + c.x.length, 0).toLocaleString('vi-VN')} ký tự. Kiểm tra mục lục:</p><ol class="bk-toc sm">${pc.slice(0, 60).map(c => `<li><span class="nt">${esc(c.t)}</span> <span class="mute small">· ${c.x.length.toLocaleString('vi-VN')} ký tự</span></li>`).join('')}${pc.length > 60 ? `<li class="mute">… và ${pc.length - 60} chương nữa</li>` : ''}</ol></div>`) : ''}
</section>`}
<div class="row" style="gap:10px;margin-top:16px;align-items:center;flex-wrap:wrap"><button class="btn pri" data-a="libSave" ${LIB.busy ? 'disabled' : ''}>${edit ? 'Lưu thay đổi' : 'Đăng sách'}</button>${LIB.busy ? `<span class="mute small">${esc(LIB.busy)}</span>` : ''}${LIB.err ? `<span class="small" style="color:var(--bad)">${esc(LIB.err)}</span>` : ''}</div>`;
}
PAGES['thu-vien'] = {
  view() {
    if (LIB.view === 'form' && LIB.form && LIB.owner) return libFormHTML();
    const b = LIB.b && libBook(LIB.b);
    if (b && (LIB.owner || !b.hid)) {
      if (LIB.view === 'read') return libReaderHTML(b);
      return libDetailHTML(b);
    }
    LIB.view = 'list'; return libListHTML();
  },
  after() {
    const b = LIB.b && libBook(LIB.b);
    if (LIB.view === 'read' && b && b.kind !== 'pdf') {
      libLoadCh(b, LIB.c);
      if (LIB.restoreY != null && LIB.cache[b.id + '-' + LIB.c] != null) { const y = LIB.restoreY; LIB.restoreY = null; requestAnimationFrame(() => { const h = document.documentElement.scrollHeight - innerHeight; window.scrollTo(0, Math.max(0, y * h)); libBar(); }); }
      else libBar();
    }
  }
};
async function libLoadCh(b, c) {
  const key = b.id + '-' + c;
  if (LIB.cache[key] != null || LIB.loadingCh === key || !LIB.db) return;
  LIB.loadingCh = key;
  try {
    const s = await LIB.db.doc('libc/' + key).get();
    LIB.cache[key] = s.exists ? String((s.data() || {}).x || '') : '';
    LIB.loadingCh = null;
  } catch (e) { LIB.loadingCh = 'err'; }
  if (route === 'thu-vien' && LIB.view === 'read') { const y = LIB.restoreY; render(false); if (y == null) window.scrollTo(0, 0); }
  const nx = b.id + '-' + (c + 1); if (c + 1 < (b.ch || []).length && LIB.cache[nx] == null) LIB.db.doc('libc/' + nx).get().then(s => { LIB.cache[nx] = s.exists ? String((s.data() || {}).x || '') : ''; }).catch(() => { });
}
function libBar() { const el = document.getElementById('rdBar'); if (!el) return; const h = document.documentElement.scrollHeight - innerHeight; el.style.width = (h > 0 ? Math.min(100, scrollY / h * 100) : 100) + '%'; }
let libSaveT = null;
window.addEventListener('scroll', () => {
  if (route !== 'thu-vien' || LIB.view !== 'read' || !LIB.b) return;
  libBar();
  clearTimeout(libSaveT);
  libSaveT = setTimeout(() => { const b = libBook(LIB.b); if (!b) return; const h = document.documentElement.scrollHeight - innerHeight; libEnsure().pos[b.id] = { c: LIB.c, y: h > 0 ? Math.round(scrollY / h * 1000) / 1000 : 0, at: Date.now() }; save(); }, 700);
}, { passive: true });
document.addEventListener('change', e => {
  if (e.target.id === 'libChSel') { LIB.c = +e.target.value; libMark(); render(true); }
});
document.addEventListener('input', e => {
  if (e.target.id === 'libq') { LIB.q = e.target.value; clearTimeout(LIB.qt); LIB.qt = setTimeout(() => { rerender(); const i = document.getElementById('libq'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 250); }
});
function libMark() { const b = libBook(LIB.b); if (!b) return; libEnsure().pos[b.id] = { c: LIB.c, y: 0, at: Date.now() }; save(); }

/* ---------- hành động ---------- */
A.libOpen = el => { LIB.b = el.dataset.id; LIB.view = 'detail'; LIB.del = null; render(true); };
A.libBack = () => { LIB.view = 'list'; LIB.b = null; LIB.del = null; render(true); };
A.libBackBook = () => { LIB.view = 'detail'; render(true); };
A.libCat = el => { LIB.cat = el.dataset.k; rerender(); };
A.libRead = el => {
  const b = libBook(LIB.b); if (!b) return;
  const L = libEnsure(), p = L.pos[b.id];
  LIB.c = +el.dataset.c || 0; LIB.view = 'read';
  LIB.restoreY = (!el.dataset.top && p && p.c === LIB.c) ? (p.y || 0) : null;
  if (el.dataset.top || !p) { L.pos[b.id] = { c: LIB.c, y: 0, at: Date.now() }; save(); }
  render(true);
};
A.libGo = el => { const b = libBook(LIB.b); if (!b) return; const c = +el.dataset.c; if (c < 0 || c >= (b.ch || []).length) return; if (LIB.loadingCh === 'err') LIB.loadingCh = null; LIB.c = c; LIB.restoreY = null; libMark(); render(true); };
A.libFs = el => { const L = libEnsure(); L.fs = Math.max(14, Math.min(26, (L.fs || 18) + (+el.dataset.d) * 1)); save(); const a = document.querySelector('.rd'); if (a) a.style.setProperty('--fs', L.fs + 'px'); else rerender(); };
A.libFf = () => { const L = libEnsure(); L.ff = L.ff === 'serif' ? 'sans' : 'serif'; save(); rerender(); };
A.libTh = () => { const L = libEnsure(), o = ['auto', 'sepia', 'light', 'dark']; L.th = o[(o.indexOf(L.th) + 1) % o.length]; save(); rerender(); };
A.libNew = () => { LIB.form = { cat: 'gto' }; LIB.view = 'form'; LIB.err = ''; render(true); };
A.libEdit = () => { const b = libBook(LIB.b); if (!b) return; LIB.form = { id: b.id, t: b.t, au: b.au, tr: b.tr, y: b.y, cat: b.cat, d: b.d, src: b.src, cover: b.cover }; LIB.view = 'form'; LIB.err = ''; render(true); };
A.libCancel = () => { LIB.view = LIB.form && LIB.form.id ? 'detail' : 'list'; LIB.form = null; LIB.err = ''; render(true); };
IN.libF = el => { if (LIB.form) LIB.form[el.dataset.k] = el.value; };
IN.libPaste = el => { if (LIB.form) LIB.form.paste = el.value; };
IN.libCoverF = el => { const f = el.files && el.files[0]; if (!LIB.form) return; LIB.form.coverFile = f || null; LIB.form.coverName = f ? f.name : ''; rerender(); };
IN.libFile = async el => {
  const f = el.files && el.files[0]; if (!f || !LIB.form) return;
  LIB.form.parsing = true; LIB.form.perr = ''; LIB.form.parsed = null; rerender();
  try {
    if (f.size > 20 * 1048576 && /\.pdf$/i.test(f.name)) throw new Error('PDF lớn hơn 20 MB – hãy nén hoặc tách file');
    const r = await libReadFile(f);
    if (r.kind === 'pdf') { if (!LIB.assets) throw new Error('Chưa có quyền tải tệp PDF lên'); LIB.form.parsed = r; }
    else { const ch = libSplit(r.text); if (!ch.length || !ch.some(c => c.x.trim())) throw new Error('Không đọc được chữ nào trong file'); LIB.form.parsed = { kind: 'text', ch }; }
    if (!LIB.form.t && r.text) { const m = /^#!\s+(.{2,160})$/m.exec(r.text) || (/^#\s+(.{3,160})$/m.exec(r.text) && (r.text.match(/^#\s/gm) || []).length === 1 ? /^#\s+(.{3,160})$/m.exec(r.text) : null); if (m) LIB.form.t = m[1].trim(); }
    if (!LIB.form.t && r.text) { const m = /^#!\s+(.{2,160})$/m.exec(r.text) || (/^#\s+(.{3,160})$/m.exec(r.text) && (r.text.match(/^#\s/gm) || []).length === 1 ? /^#\s+(.{3,160})$/m.exec(r.text) : null); if (m) LIB.form.t = m[1].trim(); }
    if (!LIB.form.t) LIB.form.t = f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
  } catch (e) { LIB.form.perr = e.message || 'Không đọc được file'; }
  LIB.form.parsing = false; rerender();
};
A.libParsePaste = () => { const f = LIB.form; if (!f || !(f.paste || '').trim()) return; f.parsed = { kind: 'text', ch: libSplit(f.paste) }; f.perr = ''; rerender(); };
A.libSave = async () => {
  const f = LIB.form; if (!f || LIB.busy || !LIB.db) return;
  LIB.err = '';
  if (!(f.t || '').trim()) { LIB.err = 'Hãy nhập tên sách.'; rerender(); return; }
  if (!f.id && !f.parsed) { LIB.err = 'Hãy chọn file hoặc dán nội dung sách.'; rerender(); return; }
  const meta = { t: f.t.trim().slice(0, 200), au: (f.au || '').trim().slice(0, 120), tr: (f.tr || '').trim().slice(0, 120), y: (f.y || '').trim().slice(0, 40), cat: f.cat || 'other', d: (f.d || '').trim().slice(0, 2000), src: (f.src || '').trim().slice(0, 300) };
  try {
    if (f.coverFile && LIB.assets) { LIB.busy = 'Đang tải ảnh bìa…'; rerender(); const a = await LIB.assets.upload(f.coverFile); meta.cover = a.id; }
    if (f.id) {
      LIB.busy = 'Đang lưu…'; rerender();
      await LIB.db.doc('lib/' + f.id).update(meta);
      LIB.view = 'detail'; LIB.b = f.id;
    } else {
      const id = 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      if (f.parsed.kind === 'pdf') {
        LIB.busy = 'Đang tải PDF lên…'; rerender();
        const a = await LIB.assets.upload(f.parsed.file);
        Object.assign(meta, { kind: 'pdf', pdf: a.id, ch: [], len: 0 });
      } else {
        const ch = f.parsed.ch;
        for (let i = 0; i < ch.length; i++) {
          LIB.busy = `Đang tải chương ${i + 1}/${ch.length}…`; rerender();
          await LIB.db.doc('libc/' + id + '-' + i).set({ t: ch[i].t, x: ch[i].x });
        }
        Object.assign(meta, { kind: 'text', ch: ch.map(c => [c.t, c.x.length]), len: ch.reduce((a, c) => a + c.x.length, 0) });
      }
      meta.at = Date.now(); meta.hid = false;
      LIB.busy = 'Đang hoàn tất…'; rerender();
      await LIB.db.doc('lib/' + id).set(meta);
      LIB.view = 'detail'; LIB.b = id;
    }
    LIB.form = null; LIB.busy = ''; render(true);
  } catch (e) {
    LIB.busy = '';
    LIB.err = e && e.code === 'quota_exceeded' ? 'Bộ nhớ thư viện đã đầy – hãy xoá bớt sách cũ.' : e && e.code === 'invalid_argument' ? 'Bạn không có quyền đăng sách, hoặc một chương quá lớn.' : 'Không lưu được (' + ((e && (e.code || e.message)) || 'lỗi') + '). Thử lại sau ít phút.';
    rerender();
  }
};
A.libHide = async () => { const b = libBook(LIB.b); if (!b || !LIB.db) return; try { await LIB.db.doc('lib/' + b.id).update({ hid: !b.hid }); } catch (e) { } };
A.libDel = async () => {
  const b = libBook(LIB.b); if (!b || !LIB.db) return;
  if (LIB.del !== b.id) { LIB.del = b.id; rerender(); return; }
  LIB.busy = 'Đang xoá…';
  try {
    await LIB.db.doc('lib/' + b.id).delete();
    for (let i = 0; i < (b.ch || []).length; i++) { try { await LIB.db.doc('libc/' + b.id + '-' + i).delete(); } catch (e) { } }
    if (LIB.assets) { for (const a of [b.pdf, b.cover]) if (a) { try { await LIB.assets.delete(a); } catch (e) { } } }
    delete libEnsure().pos[b.id]; save();
  } catch (e) { }
  LIB.busy = ''; LIB.del = null; LIB.view = 'list'; LIB.b = null; render(true);
};
