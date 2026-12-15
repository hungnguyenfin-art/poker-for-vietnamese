/* iOS build: ẩn AI Coach, Thư viện (cần db của artifact) và nút đổi ngôn ngữ */
(function () {
  for (const r of ['coach', 'thu-vien']) { const i = NAV.findIndex(n => n[0] === r); if (i >= 0) NAV.splice(i, 1); delete PAGES[r]; }
  const st = document.createElement('style');
  st.textContent = '[data-a=openLang],[data-a=trPrefetch],#trInd{display:none!important}body{padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)}';
  document.head.appendChild(st);
  if (['coach', 'thu-vien'].includes(location.hash.slice(1))) location.hash = 'dashboard';
  if (typeof render === 'function') render(true);
})();
