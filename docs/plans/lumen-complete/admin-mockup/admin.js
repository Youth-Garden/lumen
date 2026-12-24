/* Shared shell for the static mockups. Sample data only. */
const store = { get: (k, d) => { try { return localStorage.getItem(k) || d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
const query = new URLSearchParams(location.search);
let lang = query.get('lang') || store.get('mock-lang', 'vi');
let theme = query.get('theme') || store.get('mock-theme', 'light');
const t = (vi, en) => (lang === 'en' ? en : vi);
const $ = (selector, root = document) => root.querySelector(selector);
const paths = {
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>', flag: '<path d="M5 21V4h13l-3 4 3 4H5"/>', send: '<path d="m21 3-9 18-2-8-7-3Z"/>',
  bell: '<path d="M6 17V11a6 6 0 0 1 12 0v6l2 1H4ZM10 21h4"/>', chart: '<path d="M5 20v-7M12 20V5M19 20v-10"/>', sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h14v18H6a2 2 0 0 1-2-2ZM4 17h16"/>', folder: '<path d="M3 6a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
  headphones: '<path d="M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v6H5a1 1 0 0 1-1-1ZM20 14h-3v6h2a1 1 0 0 0 1-1Z"/>', sparkles: '<path d="m12 3 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/>',
  users: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M16 4a4 4 0 0 1 0 8M19 14a7 7 0 0 1 3 7"/>', shield: '<path d="M12 3 4 6v6c0 5 4 8 8 9 4-1 8-4 8-9V6Z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', back: '<path d="M19 12H5M11 6l-6 6 6 6"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1 1M18 18l1 1M5 19l1-1M18 6l1-1"/>', moon: '<path d="M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10Z"/>',
  monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>', phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M12 18h.01"/>', download: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>', upload: '<path d="M12 20V9M7 13l5-5 5 5M5 4h14"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>', plus: '<path d="M12 5v14M5 12h14"/>', filter: '<path d="M4 5h16l-6 8v6l-4-2v-4Z"/>', more: '<path d="M5 12h.01M12 12h.01M19 12h.01"/>',
  check: '<path d="m5 13 4 4L19 7"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16Z"/>', undo: '<path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', left: '<path d="m15 6-6 6 6 6"/>', right: '<path d="m9 6 6 6-6 6"/>', up: '<path d="m6 15 6-6 6 6"/>', down: '<path d="m6 9 6 6 6-6"/>',
  sort: '<path d="m8 9 4-4 4 4M8 15l4 4 4-4"/>', alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.500h.01"/>', volume: '<path d="M4 9v6h4l5 4V5L8 9ZM17 9a4 4 0 0 1 0 6"/>', skip: '<path d="m5 5 8 7-8 7ZM18 5v14"/>', refresh: '<path d="M20 11a8 8 0 1 0-2 6M20 4v7h-7"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>', keyboard: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8"/>',
};
const icon = (name) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${paths[name]}</svg>`;
const logo = '<svg width="28" height="28" viewBox="0 0 64 64" aria-hidden="true"><path fill="var(--primary-strong)" d="M8 11A7 7 0 0 1 22 11V43H51A7 7 0 0 1 51 57H15A7 7 0 0 1 8 50Z"/><path fill="var(--sun)" d="M27 12.500Q27 9 30.500 9.200A28 28 0 0 1 55.800 34.500Q56 38 52.500 38H30.500Q27 38 27 34.500Z"/></svg>';
const badge = (kind, iconName, text) => `<span class="badge ${kind}">${iconName ? icon(iconName) : ''}${text}</span>`;

function navigation() {
  const page = document.body.dataset.page;
  const link = (id, iconName, text, href, count) => `<a class="nav" href="${href || '#'}" ${id === page ? 'aria-current="page"' : ''}>${icon(iconName)}<span>${text}</span>${count ? `<span class="c num" aria-label="${count} ${t('chờ duyệt', 'to review')}">${count}</span>` : ''}</a>`;
  return `<div class="brand">${logo}<span>Lumen <small>${t('Quản trị', 'Admin')}</small></span></div>
  ${link('overview', 'chart', t('Tổng quan', 'Overview'), 'overview.html')}
  <h3>${t('Nội dung', 'Content')}</h3>
  ${link('words', 'book', t('Từ vựng', 'Vocabulary'), 'vocabulary.html')}
  ${link('review', 'sparkles', t('Duyệt nội dung', 'Review'), 'review.html', 128)}
  ${link('reports', 'alert', t('Báo lỗi từ vựng', 'Word reports'))}
  ${link('folders', 'folder', t('Thư mục và chủ đề', 'Folders and topics'), 'folder.html?state=list')}
  ${link('media', 'image', t('Ảnh và âm thanh', 'Images and audio'), 'media.html')}
  ${link('dictation', 'headphones', t('Nghe chép', 'Dictation'), 'lesson.html')}
  <h3>${t('Người dùng', 'Users')}</h3>
  ${link('users', 'users', t('Người học', 'Learners'), 'user.html')}
  <h3>${t('Phân quyền', 'Access')}</h3>
  ${link('roles', 'shield', t('Vai và quyền', 'Roles and permissions'), 'roles.html')}
  ${link('staff', 'users', t('Nhân sự', 'Staff'), 'staff.html')}
  ${link('audit', 'clock', t('Nhật ký thao tác', 'Audit log'))}
  <h3>${t('Tiếp thị', 'Marketing')}</h3>
  ${link('campaigns', 'send', t('Chiến dịch', 'Campaigns'))}
  ${link('banners', 'flag', t('Banner', 'Banners'), 'marketing.html?screen=banner')}
  ${link('notifications', 'bell', t('Thông báo', 'Notifications'), 'marketing.html?screen=broadcast')}
  <div style="height:8px"></div>${link('settings', 'sliders', t('Cài đặt', 'Settings'), 'settings.html')}
  <div class="end">${link('', 'back', t('Về trang học', 'Back to learning'))}</div>`;
}

function shell() {
  document.documentElement.dataset.theme = theme;
  document.documentElement.lang = lang;
  const title = pageTitle();
  document.title = `${title} | Lumen`;
  $('#app').innerHTML = `<nav class="side desk" aria-label="${t('Điều hướng quản trị', 'Admin navigation')}">${navigation()}</nav>
  <div class="body"><header class="top">
    <button class="icon menu" data-do="menu" aria-label="${t('Mở menu', 'Open menu')}">${icon('menu')}</button>
    <div class="crumb"><span class="hide-m">${t('Quản trị', 'Admin')}</span><span class="hide-m">/</span><b>${title}</b></div><div class="sp"></div>
    <button class="btn ghost" data-do="lang" aria-label="${t('Đổi ngôn ngữ', 'Change language')}">${lang.toUpperCase()}</button>
    <button class="icon" data-do="theme" aria-label="${t('Đổi giao diện sáng tối', 'Toggle theme')}">${icon(theme === 'light' ? 'moon' : 'sun')}</button>
  </header><main id="main"></main><div class="mock" id="mock" hidden></div></div>
  <dialog class="sheet" id="menu" aria-label="${t('Điều hướng quản trị', 'Admin navigation')}">${navigation()}</dialog><div id="live" class="sr" aria-live="polite"></div>`;
  mount($('#main'));
}
document.addEventListener('click', (event) => {
  const action = event.target.closest('[data-do]')?.dataset.do;
  if (action === 'theme') { theme = theme === 'light' ? 'dark' : 'light'; store.set('mock-theme', theme); shell(); }
  if (action === 'lang') { lang = lang === 'vi' ? 'en' : 'vi'; store.set('mock-lang', lang); shell(); }
  if (action === 'menu') $('#menu').showModal();
  if (event.target.tagName === 'DIALOG') event.target.close();
  if (action === 'close') event.target.closest('dialog').close();
});
// Shared dialog markup. No Cancel button: X and Escape close it.
const dialog = (id, title, body) => `<dialog id="${id}" aria-labelledby="${id}-t"><h2 id="${id}-t"><span>${title}</span><button class="icon" data-do="close" aria-label="${t('Đóng', 'Close')}">${icon('x')}</button></h2><div class="dlg">${body}</div></dialog>`;
// Button that opens a short list of actions. Escape and a click outside close it.
const actionMenu = (id, label, items) => `<div class="mn"><button class="icon" id="${id}" aria-haspopup="menu" aria-expanded="false" aria-label="${label}">${icon('more')}</button><div role="menu" aria-labelledby="${id}" hidden>${items.map(([key, iconName, text, href]) => `<${href ? `a href="${href}"` : 'button'} role="menuitem" tabindex="-1" data-item="${key}">${icon(iconName)}${text}</${href ? 'a' : 'button'}>`).join('')}</div></div>`;
function bindMenu(id) {
  const button = $(`#${id}`), list = button.nextElementSibling, items = [...list.children];
  const close = (back) => { list.hidden = true; button.setAttribute('aria-expanded', 'false'); if (back) button.focus(); };
  button.onclick = () => { if (!list.hidden) { close(); return; } list.hidden = false; button.setAttribute('aria-expanded', 'true'); items[0].focus(); };
  list.onkeydown = (event) => { const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]; if (step) { event.preventDefault(); items[(items.indexOf(document.activeElement) + step + items.length) % items.length].focus(); } if (event.key === 'Escape') close(true); };
  list.addEventListener('click', () => close(true));
  list.parentElement.addEventListener('focusout', (event) => { if (!list.parentElement.contains(event.relatedTarget)) close(); });
}
const say = (text) => { $('#live').textContent = text; };
let toastTimer;
function toast(text, undo) {
  $('.toast')?.remove(); clearTimeout(toastTimer);
  const box = document.createElement('div'); box.className = 'toast';
  box.innerHTML = `<span>${text}</span>${undo ? `<button class="btn">${icon('undo')}${t('Hoàn tác', 'Undo')} <kbd>Z</kbd></button>` : ''}`;
  if (undo) $('button', box).onclick = undo; else box.style.paddingRight = '16px';
  document.body.append(box); say(text); toastTimer = setTimeout(() => box.remove(), 6000);
}
