/* Shared frame for learner pages. Load after ../admin-mockup/admin.js. Sample data only. Each page defines pageTitle(), current and view(); after() is optional. */
let state = query.get('state') || 'data';
Object.assign(paths, {
  grid: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
  flame: '<path d="M12 2.800c.4 3.700 6.500 5.700 6.500 11.700a6.500 6.500 0 0 1-13 0c0-2.300 1-4 2.600-5.300.2 1.600.9 2.600 2 3.100C11.600 9.300 10.500 6 12 2.800Z"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0ZM17 5h3v2a4 4 0 0 1-3 4M7 5H4v2a4 4 0 0 0 3 4"/>', help: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 0 1 5 0c0 1.700-2.500 2-2.500 4M12 17h.01"/>',
  monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>', phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M12 18h.01"/>', download: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
  stop: '<rect x="7" y="7" width="10" height="10" rx="2"/>', layers: '<path d="m12 3 9 5-9 5-9-5ZM3 13l9 5 9-5"/>', external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5H5V6h5"/>',
});
const count = (number, one, many) => `${number} ${number === 1 ? one : many}`;
const fmt = (value) => new Intl.NumberFormat(lang).format(value);
const bones = (...widths) => `<div aria-hidden="true" style="display:grid;gap:14px;padding:12px 0">${widths.map((width) => `<span class="sk" style="width:${width};height:16px"></span>`).join('')}</div>`;
const loading = (inner) => `<div role="status"><span class="sr">${t('Đang tải', 'Loading')}</span>${inner}</div>`;
const message = (title, text, action, iconName) => `<div class="state">${iconName ? icon(iconName) : '<img src="../study-mockup/empty-due.svg" alt="">'}<h2>${title}</h2><p>${text}</p><button class="btn pri" data-act="${action[1] || ''}">${action[0]}</button></div>`;
const failed = (title) => message(title, t('Kiểm tra kết nối rồi thử lại.', 'Check your connection and try again.'), [t('Thử lại', 'Try again')], 'alert');
const learnerNav = () => `<div class="brand">${logo}<span>Lumen</span></div>${[['today', 'grid', t('Hôm nay', 'Today'), '../dashboard-mockup/dashboard.html'], ['words', 'book', t('Từ vựng', 'Vocabulary'), '#'], ['dictation', 'headphones', t('Nghe chép', 'Dictation'), 'dictation.html'], ['achievements', 'trophy', t('Thành tích', 'Achievements'), 'achievements.html'], ['settings', 'sliders', t('Cài đặt', 'Settings'), 'settings.html'], ['help', 'help', t('Trợ giúp', 'Help'), 'reading.html']].map(([id, iconName, text, href]) => `<a class="nav" style="min-height:40px" href="${href}" ${id === current ? 'aria-current="page"' : ''}>${icon(iconName)}${text}</a>`).join('')}`;
shell = () => {
  document.documentElement.dataset.theme = theme; document.documentElement.lang = lang; document.title = `${pageTitle()} | Lumen`;
  $('#app').innerHTML = `<nav class="side desk" aria-label="${t('Điều hướng', 'Navigation')}">${learnerNav()}</nav><div class="body"><header class="top"><button class="icon menu" data-do="menu" aria-label="${t('Mở menu', 'Open menu')}">${icon('menu')}</button><label class="field">${icon('search')}<span class="sr">${t('Tìm từ hoặc thư mục', 'Search words or folders')}</span><input type="search" placeholder="${t('Tìm từ', 'Search words')}"></label><div class="sp hide-m"></div><button class="pill num" aria-label="${t('Chuỗi 6 ngày. Xem chi tiết', '6-day streak. Show details')}">${icon('flame')}6</button><button class="icon" aria-label="${t('Thông báo', 'Notifications')}">${icon('bell')}</button><button class="ava" aria-label="${t('Tài khoản', 'Account')}">AN</button></header><main id="main"><div class="wrap">${view()}</div></main></div><dialog class="sheet" id="menu" aria-label="${t('Điều hướng', 'Navigation')}">${learnerNav()}</dialog><div id="slot"></div><div id="live" class="sr" aria-live="polite"></div>`;
  if (typeof after === 'function') after();
};
function show(id, title, body) { $('#slot').innerHTML = dialog(id, title, body); $(`#${id}`).showModal(); }
