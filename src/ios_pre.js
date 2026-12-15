/* iOS build: chỉ tiếng Việt (bản dịch tự động cần Claude, không có trong app độc lập) */
window.IOS_BUILD = true;
try { const k = 'poker-gto-trainer-v1'; const o = JSON.parse(localStorage.getItem(k) || '{}'); if (o.lang !== 'vi') { o.lang = 'vi'; localStorage.setItem(k, JSON.stringify(o)); } } catch (e) { }
