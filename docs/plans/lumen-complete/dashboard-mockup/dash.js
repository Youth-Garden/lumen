/* ?dir=a|b|c  &state=normal|backlog|done|new|empty|loading|error|partial|goal|early (goal = goal met, reviews left; early = before the queue and forecast APIs exist). ?stress=1 uses a 1,000-day streak and a 180-minute goal. Sample data only. */
const dir = query.get('dir') || 'b', state = query.get('state') || 'normal';
Object.assign(paths, {
  grid: '<rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/>',
  gear: paths.sliders, flame: '<path d="M12 2.800c.4 3.700 6.500 5.700 6.500 11.700a6.500 6.500 0 0 1-13 0c0-2.300 1-4 2.600-5.300.2 1.600.9 2.600 2 3.100C11.600 9.300 10.500 6 12 2.800Z"/>',
  snow: '<path d="M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9"/>',
});
// Shape of GET /progress/dashboard, /progress/heatmap, /vocabulary/words/overview, /vocabulary/study/queue (summary), /vocabulary/study/forecast
const stress = query.has('stress');
const data = { streak: stress ? 1000 : 6, goal: stress ? 180 : 10, minutes: ['done', 'goal'].includes(state) ? 12 : 4, offered: state === 'backlog' ? 80 : 24, due: state === 'backlog' ? 300 : 24, fresh: 10, levels: [18, 42, 61, 37, 26] };
const forecast = state === 'done' ? [0, 12, 18, 7, 15, 9, 21] : state === 'empty' ? [0, 0, 0, 0, 0, 0, 0] : [data.due, 12, 18, 7, 15, 9, 21];
const dayNames = () => (lang === 'en' ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] : ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']);
const count = (number, one, many) => `${number} ${number === 1 ? one : many}`;
const words = (number) => t(`${number} từ`, count(number, 'word', 'words'));
const levelNames = () => (lang === 'en' ? ['Learning', 'Familiar', 'Remembered', 'Proficient', 'Mastered'] : ['Mới học', 'Bắt đầu nhớ', 'Nhớ lâu', 'Thuộc lòng', 'Thông thạo']);
const folderName = () => t('Từ thông dụng', 'Common words'), topicName = () => t('Học tập', 'Education');
const cards = (width = 168) => `<svg class="art" width="${width}" viewBox="20 24 200 172" aria-hidden="true"><rect x="96" y="48" width="96" height="128" rx="16" transform="rotate(14 144 112)" fill="#ffb422"/><rect x="48" y="44" width="100" height="136" rx="16" transform="rotate(-6 98 112)" fill="#2054a8"/><g transform="rotate(-6 98 112)"><rect x="64" y="62" width="68" height="56" rx="10" fill="#4389e0"/><path d="M76 118a22 22 0 0 1 44 0Z" fill="#ffc95c"/><rect x="64" y="130" width="52" height="9" rx="4.500" fill="#e6f0fd"/><rect x="64" y="147" width="34" height="9" rx="4.500" fill="#66abff"/></g></svg>`;
const doneArt = '<img class="art" src="../study-mockup/empty-due.svg" width="188" height="141" alt="">';
const retry = (text) => `<div class="fail" role="status">${icon('alert')}<span>${text}</span><button class="btn">${icon('refresh')}${t('Thử lại', 'Try again')}</button></div>`;
const bones = (...widths) => `<div aria-hidden="true" style="display:grid;gap:12px">${widths.map((width) => `<span class="sk" style="width:${width}"></span>`).join('')}</div>`;

function week() {
  if (state === 'loading') return bones('45%', '100%', '100%');
  const days = state === 'empty' ? ['', '', '', 'now', '', '', ''] : ['hit', 'hit', 'frz', ['done', 'goal'].includes(state) ? 'hit now2' : 'now', '', '', ''];
  const label = { hit: t('đạt mục tiêu', 'goal met'), frz: t('được giữ chuỗi', 'streak kept by a freeze'), now: t('hôm nay, chưa đạt', 'today, not met yet') };
  const hits = days.filter((day) => day.startsWith('hit')).length;
  return `<div class="between" style="margin-bottom:12px"><h2 style="margin:0">${t('Tuần này', 'This week')}</h2><span class="sub small">${hits ? t(`Đạt mục tiêu ${hits} ngày`, `Goal met on ${count(hits, 'day', 'days')}`) : t('Chưa có ngày nào', 'No days yet')}</span></div>
  <ul class="week">${days.map((day, index) => `<li class="${day}"><i>${day.startsWith('hit') ? icon('check') : day === 'frz' ? icon('snow') : ''}</i>${dayNames()[index]}<span class="sr">${label[day.split(' ')[0]] || ''}</span></li>`).join('')}</ul>`;
}
function upcoming() {
  if (state === 'loading') return bones('45%', '100%', '100%', '100%');
  const title = `<h2>${t('Sắp tới', 'Coming up')}</h2>`;
  if (state === 'partial') return `${title}${retry(t('Không tải được lịch ôn.', 'Could not load the schedule.'))}`;
  if (!forecast.some(Boolean)) return `${title}<p class="sub">${t('7 ngày tới chưa có từ nào cần ôn. Học thêm từ mới để có lịch ôn.', 'Nothing to review in the next 7 days. Learn new words to fill your schedule.')}</p>`;
  // A large backlog must not flatten the other days, so today's bar is capped.
  const top = Math.max(...forecast.slice(1), 1) * (forecast[0] > Math.max(...forecast.slice(1)) ? 1.15 : 1);
  return `${title}<ul class="fc" aria-label="${t('Số từ cần ôn trong 7 ngày tới', 'Words to review in the next 7 days')}">${forecast.map((value, index) => `<li class="${index ? '' : 'now'}"><b class="num ${index ? '' : 'sr'}">${value}</b><i style="height:${Math.min(72, Math.round((value / top) * 72))}px"></i><span>${index ? dayNames()[(3 + index) % 7] : t('Nay', 'Today')}</span></li>`).join('')}</ul><p class="small sub" style="margin-top:8px">${t('Tính theo những từ bạn đã học.', 'Based on what you have learned so far.')}</p>`;
}
function memory() {
  if (state === 'loading') return bones('45%', '100%', '80%', '80%');
  const title = t('Độ nhớ', 'Memory');
  const total = data.levels.reduce((sum, value) => sum + value, 0);
  return `<div class="between" style="margin-bottom:12px"><h2 style="margin:0">${title}</h2><span class="sub small num">${t(`${total} từ đã học`, `${total} words learned`)}</span></div><div class="mem" aria-hidden="true">${data.levels.map((value, index) => `<i class="l${index + 1}" style="flex:${value}"></i>`).join('')}</div>
  <ul class="lv">${data.levels.map((value, index) => `<li><em class="l${index + 1}"></em><span>${levelNames()[index]}</span><b class="num">${value}</b></li>`).join('')}</ul>`;
}
let period = query.get('year') || 'recent';
function year() {
  if (['loading', 'new'].includes(state)) return '';
  const full = dir !== 'b' || period !== 'recent', weeks = full ? 53 : 22, title = t('Hoạt động', 'Activity');
  const cells = Array.from({ length: weeks * 7 }, (_, slot) => { const index = slot + (53 - weeks) * 7, seed = Math.abs(Math.sin(index * 12.9898) * 43758.5453) % 1; const active = index > 250 && index < (state === 'empty' ? 340 : 361) && seed > 0.4; return `<i class="${active ? `l${1 + Math.floor(((seed - 0.4) / 0.6) * 5)}` : ''}" ${index > 360 ? 'style="visibility:hidden"' : ''}></i>`; });
  const choose = `<select class="sel" id="period" aria-label="${t('Khoảng thời gian', 'Period')}">${[['recent', t('5 tháng qua', 'Last 5 months')], ['2026', '2026'], ['2025', '2025']].map(([value, text]) => `<option value="${value}" ${value === period ? 'selected' : ''}>${text}</option>`).join('')}</select>`;
  return `<section class="${dir === 'b' ? 'year' : ''}"><div class="between mid" style="margin-bottom:12px"><h2>${title}</h2>${dir === 'b' ? choose : `<span class="sub small">${t('12 tháng qua', 'Last 12 months')}</span>`}</div><div class="${full ? 'wide' : ''}" ${full ? `tabindex="0" role="group" aria-label="${title}"` : ''}><div class="yr" role="img" aria-label="${t('Lịch số phút học mỗi ngày', 'Calendar of minutes studied each day')}">${cells.join('')}</div></div></section>`;
}
const goalLine = () => `<div class="line" role="progressbar" aria-valuemin="0" aria-valuemax="${data.goal}" aria-valuenow="${Math.min(data.minutes, data.goal)}" aria-label="${t('Mục tiêu hôm nay', 'Goal for today')}"><i class="${data.minutes >= data.goal ? 'ok' : ''}" style="width:${Math.min(100, (data.minutes / data.goal) * 100)}%"></i></div>`;
const heading = () => `<h1>${t('Hôm nay', 'Today')}<small>${t('Thứ Năm, 24 tháng 12', 'Thursday, December 24')}</small></h1>`;

const place = () => `${folderName()} · ${topicName()}`;
const topicImage = '<img src="../admin-mockup/img/education.webp" width="48" height="48" alt="">';
// The one main task. Every direction shows the same content, only the layout differs.
function task() {
  if (state === 'error') return { title: t('Không tải được bài hôm nay', "Could not load today's words"), note: t('Tiến độ của bạn vẫn còn nguyên. Kiểm tra mạng rồi thử lại.', 'Your progress is safe. Check your connection and try again.'), action: t('Thử lại', 'Try again'), art: '' };
  if (state === 'new') return { title: t('Học 5 từ đầu tiên', 'Learn your first 5 words'), note: t('Từ thông dụng, chỉ mất vài phút.', 'Common words, just a few minutes.'), action: t('Bắt đầu', 'Start'), art: cards() };
  if (state === 'done') return { title: t('Xong việc hôm nay', 'Done for today'), note: t('12 từ quay lại vào ngày mai.', '12 words come back tomorrow.'), action: t('Học thêm', 'Study more'), art: doneArt };
  if (state === 'empty') return { title: t('Không có từ cần ôn', 'Nothing to review'), number: data.fresh, unit: t('từ mới để học', 'new words to learn'), note: place(), action: t('Học từ mới', 'Learn new words'), art: cards() };
  return { title: t('Ôn từ cũ', 'Review'), number: data.offered, unit: t('từ cần ôn', 'words to review'), note: state === 'backlog' ? t('Còn 300 từ đang chờ. Lumen chia ra các ngày tới.', '300 words are waiting. We spread them over the next days.') : t('Ôn trước khi bạn quên.', 'Review before you forget.'), action: t('Ôn ngay', 'Review now'), art: cards() };
}
const nowBox = () => { const item = task(); return `<section class="now-box" data-task><div class="tx"><div class="hd"><h2>${item.title}</h2>${item.number ? `<p class="nb"><span class="big num">${item.number}</span><span class="sub">${item.unit}</span></p>` : ''}</div><p class="sub nt">${item.note}</p><button class="btn pri lg">${item.action}</button></div>${item.art}</section>`; };
const loadingBox = (inner) => `<div role="status"><span class="sr">${t('Đang tải', 'Loading')}</span>${inner}</div>`;
const skBox = `<section class="now-box" style="min-height:232px"><div style="flex:1">${bones('40%', '25%', '55%', '35%')}</div></section>`;
const goalBlock = () => `<div class="between" style="margin-bottom:8px"><h2>${t('Mục tiêu hôm nay', 'Goal for today')}</h2><button class="goal num" data-open="goal" aria-label="${t(`${data.minutes} trên ${data.goal} phút. Đổi mục tiêu`, `${data.minutes} of ${data.goal} minutes. Change goal`)}">${data.minutes}/${data.goal} ${t('phút', 'min')}${icon('edit')}</button></div>${goalLine()}`;
const howItWorks = () => [[t('Ôn lại đúng lúc', 'Review at the right time'), t('Lumen đưa từ trở lại khi bạn sắp quên. Bạn không cần tự nhớ lịch.', 'Lumen brings words back just before you forget. No schedule to keep in mind.')], [t('Học 10 phút mỗi ngày', 'Study 10 minutes a day'), t('Đổi mục tiêu trong Cài đặt bất cứ lúc nào.', 'Change the goal in Settings at any time.')]];
const row = (title, note, action = '', image = '') => `<div class="step">${image}<div class="tx"><h2>${title}</h2><p class="sub">${note}</p></div>${action ? `<button class="btn">${action}</button>` : ''}</div>`;
const alone = () => (state === 'new' ? `<div class="how">${howItWorks().map(([title, note]) => row(title, note)).join('')}</div>` : '');

function directionA() {
  if (state === 'loading') return `${heading()}${loadingBox(`<div class="ga">${skBox}<section class="card">${bones('60%', '100%', '40%', '100%')}</section></div><div class="gh"><section class="card">${upcoming()}</section><section class="card">${memory()}</section></div>`)}`;
  if (state === 'new' || state === 'error') return `${heading()}${nowBox()}${alone()}`;
  return `${heading()}<div class="ga">${nowBox()}<section class="card">${goalBlock()}<div style="height:28px"></div>${week()}</section></div>
  <div class="gh"><section class="card">${upcoming()}</section><section class="card">${memory()}</section></div>${year() && `<section class="card gap">${year()}</section>`}`;
}
const step = (kind, mark, body) => `<li class="${kind}" ${kind === 'on' ? 'aria-current="step"' : ''}><span class="mark" aria-hidden="true">${mark}</span>${body}</li>`;
function directionB() {
  const met = data.minutes >= data.goal, goal = step(met ? 'done' : '', met ? icon('check') : '3', goalBlock());
  if (state === 'loading') return `${heading()}<div class="gb">${loadingBox(`<ol class="path">${step('', '', skBox)}${step('', '', bones('40%', '60%'))}${step('', '', bones('40%', '100%'))}</ol>`)}<div class="rail"><section>${week()}</section><section>${upcoming()}</section><section>${memory()}</section></div></div>`;
  if (state === 'error') return `${heading()}${nowBox()}`;
  if (state === 'new') return `${heading()}<ol class="path solo">${step('on', '1', nowBox())}${howItWorks().map(([title, note], index) => step('', index + 2, row(title, note))).join('')}</ol>`;
  const learn = state === 'backlog' ? row(t('Hôm nay ôn từ cũ trước', 'Reviews come first today'), t('Từ mới sẽ tự quay lại.', 'New words will be back by themselves.'))
    : row(state === 'early' ? t('Học từ mới', 'Learn new words') : t(`Học ${data.fresh} từ mới`, `Learn ${data.fresh} new words`), place(), t('Học từ mới', 'Learn'), topicImage);
  const second = state === 'done' ? step('done', icon('check'), row(t('Đã học 10 từ mới', '10 new words learned'), place(), '', topicImage)) : step('', '2', learn);
  const path = state === 'empty' ? `${step('on', '1', nowBox())}${goal.replace('>3<', '>2<')}` : `${step(state === 'done' ? 'done' : 'on', state === 'done' ? icon('check') : '1', nowBox())}${second}${goal}`;
  return `${heading()}<div class="gb"><ol class="path">${path}</ol><div class="rail"><section>${week()}</section>${state === 'early' ? '' : `<section>${upcoming()}</section>`}<section>${memory()}</section></div>${year()}</div>`;
}
function directionC() {
  if (state === 'loading') return `${heading()}${loadingBox(`<div class="hc"><div class="tx">${bones('20%', '30%')}</div></div><section class="card">${bones('100%', '100%', '100%', '100%', '100%', '100%')}</section><div class="gh"><section class="card">${memory()}</section><section class="card">${memory()}</section></div>`)}`;
  const item = task(), past = state === 'empty' ? [0, 0, 0, 0, 0, 0] : [10, 12, 8, 14, 11, 0], next = forecast.slice(1), names = dayNames();
  const topics = [['education', topicName(), 62], ['home', t('Nhà cửa', 'Home'), 25], ['food', t('Đồ ăn và thức uống', 'Food and drink'), 0]];
  const head = `<div class="hc" data-task><div class="tx"><h1>${item.title}</h1>${item.number ? `<p class="nb"><span class="big num">${item.number}</span><span class="sub">${item.unit}</span></p>` : ''}<p class="sub nt">${item.note}</p></div><button class="btn pri lg">${item.action}</button></div>`;
  if (state === 'new' || state === 'error') return `${head}${alone()}`;
  return `${head}<section class="card">${state === 'partial' ? upcoming() : `<ul class="tl">${past.map((value, index) => `<li class="past ${index < 3 ? 'far' : ''}"><b class="num">${value}${t("'", 'm')}</b><i style="height:${value * 8}px"></i>${names[(4 + index) % 7]}</li>`).join('')}<li class="now"><i style="height:148px"></i>${t('Hôm nay', 'Today')}</li>${next.map((value, index) => `<li class="next ${index > 2 ? 'far' : ''}"><b class="num">${value}</b><i style="height:${value * 5}px"></i>${names[(4 + index) % 7]}</li>`).join('')}</ul><div class="legend small sub"><span>${t('Số phút đã học', 'Minutes studied')}</span><span>${t('Số từ sẽ cần ôn', 'Words to review next')}</span></div>`}</section>
  <div class="gh"><section class="card"><div class="between" style="margin-bottom:12px"><h2>${folderName()}</h2><button class="btn ghost">${t('Đổi thư mục', 'Change folder')}</button></div><ul class="tp">${topics.map(([image, name, percent]) => `<li><img src="../admin-mockup/img/${image}.webp" width="44" height="44" alt=""><div><div class="between"><b style="font-weight:600">${name}</b><span class="small sub num">${percent}%</span></div><div class="line"><i style="width:${percent}%"></i></div></div></li>`).join('')}</ul></section><section class="card">${goalBlock()}<div style="height:28px"></div>${memory()}</section></div>`;
}
const nav = () => `<div class="brand">${logo}<span>Lumen</span></div>${[['grid', t('Hôm nay', 'Today'), 1], ['book', t('Từ vựng', 'Vocabulary')], ['gear', t('Cài đặt', 'Settings')]].map(([iconName, text, current]) => `<a class="nav" style="min-height:40px" href="#" ${current ? 'aria-current="page"' : ''}>${icon(iconName)}${text}</a>`).join('')}`;
shell = () => {
  document.documentElement.dataset.theme = theme; document.documentElement.lang = lang; document.title = `${t('Hôm nay', 'Today')} | Lumen`;
  $('#app').innerHTML = `<nav class="side desk" aria-label="${t('Điều hướng', 'Navigation')}">${nav()}</nav><div class="body"><header class="top"><button class="icon menu" data-do="menu" aria-label="${t('Mở menu', 'Open menu')}">${icon('menu')}</button><label class="field">${icon('search')}<span class="sr">${t('Tìm từ hoặc thư mục', 'Search words or folders')}</span><input type="search" placeholder="${t('Tìm từ', 'Search words')}"></label><div class="sp hide-m"></div>
  ${state === 'new' ? '' : `<button class="pill num" data-open="streak" aria-label="${t(`Chuỗi ${data.streak} ngày. Xem chi tiết`, `${data.streak}-day streak. Show details`)}">${icon('flame')}${state === 'loading' ? '<span class="sk" style="width:12px"></span>' : state === 'error' ? '–' : state === 'empty' ? 0 : new Intl.NumberFormat(lang).format(data.streak)}</button>`}<button class="icon" aria-label="${t('Thông báo', 'Notifications')}">${icon('bell')}</button><button class="ava" aria-label="${t('Tài khoản', 'Account')}">AN</button></header><main id="main"><div class="wrap">${{ a: directionA, b: directionB, c: directionC }[dir]()}</div></main></div><dialog class="sheet" id="menu" aria-label="${t('Điều hướng', 'Navigation')}">${nav()}</dialog>${dialog('streak', t('Chuỗi ngày', 'Streak'), `<p>${t('Đạt mục tiêu mỗi ngày để nối chuỗi.', 'Meet your goal each day to keep the streak.')}</p><p class="between"><span>${t('Lượt giữ chuỗi còn lại', 'Streak freezes left')}</span><b>1</b></p><p class="sub">${t('Khi bạn nghỉ một ngày, Lumen tự dùng một lượt để giữ chuỗi.', 'If you miss a day, Lumen uses one to keep the streak.')}</p>`)}${dialog('goal', t('Mục tiêu mỗi ngày', 'Daily goal'), `<div class="row">${[5, 10, 20, 30].map((value) => `<button class="btn ${value === data.goal ? 'pri' : ''}" style="width:auto;flex:1">${value}</button>`).join('')}</div><p class="sub">${t('Số phút học mỗi ngày.', 'Minutes of study a day.')}</p>`)}`;
  if ($('.wide')) $('.wide').scrollLeft = 9999; // newest days first on narrow screens
  if ($('#period')) $('#period').onchange = (event) => { period = event.target.value; shell(); $('#period').focus(); };
  document.querySelectorAll('[data-open]').forEach((button) => { button.onclick = () => $(`#${button.dataset.open}`).showModal(); });
};
shell();
