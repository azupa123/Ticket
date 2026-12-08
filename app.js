(function () {
  'use strict';
  const app = document.getElementById('app');
  let page = document.body.dataset.page || 'home';
  const saved = (key, fallback = '') => localStorage.getItem(key) || fallback;
  const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const go = route => navigate(route + '.html');
  function checkAuth() {
    const token = saved('authToken');
    const expiry = saved('authExpiresAt');
    if (!token || !expiry || !Number.isFinite(Date.parse(expiry)) || Date.parse(expiry) <= Date.now()) {
      if (token && expiry) localStorage.setItem('authError', 'expired');
      localStorage.removeItem('authToken'); localStorage.removeItem('authExpiresAt');
      window.location.replace('auth.html' + window.location.search);
      return false;
    }
    return true;
  }
  if (!checkAuth()) return;
  let expiryTimer;
  function scheduleAuthCheck() {
    clearTimeout(expiryTimer);
    if (!checkAuth()) return;
    const delay = Math.max(100, Math.min(Date.parse(saved('authExpiresAt')) - Date.now() + 50, 86400000));
    expiryTimer = setTimeout(scheduleAuthCheck, delay);
  }
  scheduleAuthCheck();

  function initializeProfile() {
    if (saved('generatedProfileVersion') === '1' && saved('profileName').trim()) return;
    const surnames = ['Коваль', 'Мельник', 'Бондаренко', 'Ткаченко', 'Кравченко', 'Савченко'];
    const names = ['Максим', 'Андрій', 'Данило', 'Олександр', 'Богдан', 'Назар'];
    const patronymics = ['Андрійович', 'Олександрович', 'Іванович', 'Сергійович', 'Миколайович'];
    const pick = values => values[Math.floor(Math.random() * values.length)];
    const name = [pick(surnames), pick(names), pick(patronymics)].join(' ');
    localStorage.setItem('profileName', name);
    localStorage.setItem('profileInitial', name.charAt(0));
    localStorage.setItem('generatedProfileVersion', '1');
  }
  initializeProfile();

  function demoBalanceCents() {
    const cents = Number(saved('demoBalanceCents', '0'));
    return Number.isSafeInteger(cents) && cents >= 0 && cents <= 99999999999 ? cents : 0;
  }
  const formatDemoBalance = () => (demoBalanceCents() / 100).toFixed(2);
  function parseDemoBalance(raw) {
    const normalized = raw.replace(/[\s\u00a0\u202f]/g, '').replace(',', '.');
    if (!/^\d{1,9}(?:\.\d{1,2})?$/.test(normalized)) return null;
    const [whole, fraction = ''] = normalized.split('.');
    return Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  }
  const paths = {
    back:'M19 12H5m6-7-7 7 7 7',close:'m6 6 12 12M6 18 18 6',chevron:'m9 5 7 7-7 7',down:'m5 9 7 7 7-7',plus:'M12 5v14M5 12h14',
    home:'m3 10 9-8 9 8M5 9v12h5v-7h4v7h5V9',earn:'M7 4c-4 0-4 7 0 7s4-7 0-7Zm0 0v7m-4 3v4c0 4 8 4 8 0v-3m5-4c-5 0-5 10 0 10s5-10 0-10Zm-2 4h5m-5 3h5',
    envelope:'M3 5h18v14H3Zm0 1 9 6 9-6',hand:'M8 13 5 8m6 3L7 4m7 6-3-8m6 8-2-7m3 10 2-5c1-2 3-1 2 1l-3 9c-2 6-7 5-10 2l-6-6c-2-2 0-4 2-2l4 3',
    grid:'M5 3h3v5H3V5Zm11 0h3l2 2v3h-5ZM3 16h5v5H5l-2-2Zm13 0h5v3l-2 2h-3Z',bell:'M18 8a6 6 0 0 0-12 0c0 7-3 8-3 8h18s-3-1-3-8M10 20h4',
    support:'M4 14v-3a8 8 0 0 1 16 0v3M3 10h3v7H3Zm15 0h3v7h-3Zm1 7c0 4-3 4-6 4',cards:'M3 4h17v12H3ZM7 20h16V8',
    topup:'m5 5 7 7 7-7M5 12l7 7 7-7',transfer:'m5 5 7 7-7 7m7-14 7 7-7 7',mobile:'M7 2h10v20H7Zm4 17h2',payments:'M7 6h11M5 10h14M5 14h14M8 2c8 0 9 20 0 20',
    search:'M10.5 3a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15Zm6 13 5 5',chart:'M5 12v9m7-18v18m7-13v13',qr:'M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5M8 8h3v3H8Zm7 0h2v3h-2Zm-7 7h3v2H8Zm7 0h3v3h-3',
    info:'M12 8h.01M12 11v7m-2 0h4M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20',clock:'M12 6v6l4 2M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20',
    calendar:'M3 5h18v17H3ZM7 2v6m10-6v6M3 10h18M7 14h3v3H7',settings:'m9 3-1 3-3 1-2 3 2 3v4l4 1 3 3 3-3 4-1v-4l2-3-2-3-3-1-1-3Zm3 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8',
    edit:'m4 16 12-12 4 4L8 20H4Zm10-10 4 4',shield:'M12 2 3 6v6c0 6 9 10 9 10s9-4 9-10V6Zm0 0v20M3 12h18',pin:'M12 22s8-9 8-14a8 8 0 0 0-16 0c0 5 8 14 8 14Zm0-17a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
    bank:'m2 8 10-6 10 6ZM4 10v9m5-9v9m6-9v9m5-9v9M2 22h20',logout:'M9 3H3v18h6m5-15 6 6-6 6M7 12h13',palette:'M12 2C0 2 0 20 10 21c5 1 2-5 5-5 10 1 9-14-3-14ZM6 9h.01M9 5h.01M15 5h.01M19 10h.01',person:'M12 2a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM3 22c0-12 18-12 18 0',warning:'m12 2 10 19H2Zm0 6v6m0 3h.01',filter:'M3 6h18M3 12h18M3 18h18M7 3v6m10 0v6m-7 0v6',card:'M3 5h18v14H3ZM3 10h18M7 15h3',dots:'M12 4h.01M12 12h.01M12 20h.01',scale:'M12 2v20M6 5h12M2 14l4-9 4 9Zm12 0 4-9 4 9ZM6 22h12'
  };
  const iconBodies = {
    grid: '<circle cx="6.5" cy="6.5" r="3.5"/><circle cx="17.5" cy="6.5" r="3.5"/><circle cx="6.5" cy="17.5" r="3.5"/><circle cx="17.5" cy="17.5" r="3.5"/>',
    chart: '<rect x="3" y="10" width="4" height="12" rx="1.2"/><rect x="10" y="2" width="4" height="20" rx="1.2"/><rect x="17" y="14" width="4" height="8" rx="1.2"/>',
    home: '<path d="m2 10 10-8 10 8-1.6 2-8.4-6.7L3.6 12Z"/><path d="M5 11v11h5v-7h4v7h5V11l-7-5Z"/>',
    envelope: '<path d="M3 5h18v3l-9 5-9-5Zm0 6 9 5 9-5v9H3Z"/>',
    bell: '<path d="M12 2a6 6 0 0 0-6 6v4c0 2-1 3-2 4v2h16v-2c-1-1-2-2-2-4V8a6 6 0 0 0-6-6Zm-3 18a3 3 0 0 0 6 0Z"/>',
    earn: '<ellipse cx="8" cy="5" rx="5" ry="3"/><path d="M3 5v4c0 4 10 4 10 0V5M3 10v4c0 2 4 3 7 2"/><circle cx="16" cy="16" r="6"/><path d="M13.5 14h4m-4 3h4m-2-5v8"/>',
    mobile: '<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M10 5h4m-3 14h2"/>',
    payments: '<text x="12" y="20.4" text-anchor="middle" fill="currentColor" stroke="none" font-family="Arial, sans-serif" font-size="26" font-weight="400">₴</text>',
    qr: '<path d="M7 3H5a2 2 0 0 0-2 2v2m14-4h2a2 2 0 0 1 2 2v2M3 17v2a2 2 0 0 0 2 2h2m10 0h2a2 2 0 0 0 2-2v-2" stroke-width="1.9"/><text x="12" y="15.5" text-anchor="middle" fill="currentColor" stroke="none" font-family="Arial, sans-serif" font-size="9.4" font-weight="700">QR</text>',
    support: '<path d="M4 12V9a8 8 0 0 1 16 0v3M4 11H2v7h4v-7Zm16 0h2v7h-4v-7Zm0 7c0 3-3 4-7 4"/><path d="M9 10h.01M15 10h.01M9 14c1.5 2 4.5 2 6 0"/>'
  };
  const filledIcons = new Set(['grid', 'chart', 'home', 'envelope', 'bell']);
  const iconCache = new Map();
  const icon = name => {
    if (!iconCache.has(name)) {
      const body = iconBodies[name] || '<path d="' + (paths[name] || paths.info) + '"/>';
      iconCache.set(name, '<svg class="ui-icon' + (filledIcons.has(name) ? ' icon-filled' : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + body + '</svg>');
    }
    return iconCache.get(name);
  };
  function clip(time,x,y,w,h,width,alt='') {
    const src = 'assets/ui/' + [time,x,y,w,h].join('_') + '.jpg';
    return `<span class="clip" style="aspect-ratio:${w}/${h};${width ? 'width:'+width+'px;' : ''}"><img src="${src}" width="${w}" height="${h}" alt="${esc(alt)}" decoding="async" loading="eager" data-ui-image></span>`;
  }
  const cardArt = width => clip('21-44-35',130,372,914,574,width,'Дизайн картки');
  const mini = () => `<div class="mini-card">${cardArt()}<div class="card-copy"><strong><i class="visa">VISA</i> Картка для виплат</strong><div class="sub">···· 7253 | UA22 ···· 5214585</div><b>${formatDemoBalance()} UAH <small class="demo-tag">Демо</small></b></div></div>`;
  const btn = (label,route,extra='') => `<button data-go="${route}" ${extra}>${label}</button>`;
  const tool = (name,label,action) => `<button class="icon-button" aria-label="${esc(label)}" data-action="${action}">${icon(name)}</button>`;
  const head = (title,back='home',right='') => `<header class="page-head"><a class="icon-button" href="${back}.html" aria-label="Назад">${icon('back')}</a><h1>${title}</h1>${right || '<span class="spacer"></span>'}</header>`;
  const largeHead = (title,back='home',right='') => `${head(title,back,right).replace('class="page-head"','class="page-head large-header"')}<h1 class="large-title">${title}</h1>`;
  function nav(active) { app.classList.add('with-nav'); return `<nav class="bottom-nav" aria-label="Головна навігація">${[['home','Головний','home'],['earn','Заробити','earn'],['envelopes','Конверти','envelope'],['rewards','Привіт','hand'],['more','Ще','grid']].map(([route,label,name])=>`<a href="${route}.html" ${route===active?'aria-current="page"':''} class="${route===active?'active':''}">${icon(name)}<span>${label}</span>${route==='rewards'&&active!=='rewards'?'<span class="badge">6</span>':''}</a>`).join('')}</nav>`; }
  const moneyInput = (placeholder='0.0',id='amount') => `<div class="input-wrap"><input id="${id}" aria-label="Сума" inputmode="decimal" type="text" placeholder="${placeholder}" autocomplete="off"><select aria-label="Валюта"><option>UAH</option><option>USD</option><option>EUR</option></select></div>`;
  const info = text => `<div class="info-box">${icon('info')}<span>${text}</span></div>`;
  const primary = (text,action,cls='') => `<button class="primary ${cls}" data-action="${action}">${text}</button>`;
  const sticky = (text,action) => `<div class="sticky-bottom">${primary(text,action)}</div>`;
  const segment = (entries,active,action='segment') => `<div class="segment">${entries.map(([key,title])=>`<button class="${active===key?'active':''}" data-action="${action}" data-value="${key}" aria-pressed="${active===key}">${title}</button>`).join('')}</div>`;
  function rates() {return `<section class="panel"><div class="rates-title"><span>Курс валют для карток</span><button class="green" data-action="exchange">Купити ❯</button></div><div class="rates"><div><div class="currency"><svg class="currency-flag" viewBox="0 0 28 18" aria-hidden="true"><rect width="28" height="18" fill="#fff"/><path d="M0 1h28M0 4h28M0 7h28M0 10h28M0 13h28M0 16h28" stroke="#c83143" stroke-width="1.5"/><rect width="12" height="10" fill="#253475"/><path d="M2 2h1m2 0h1m2 0h1M2 5h1m2 0h1m2 0h1M2 8h1m2 0h1m2 0h1" stroke="#fff" stroke-width="1"/></svg> USD</div><div class="rate-value">44.95 / 45.45</div></div><div><div class="currency"><svg class="currency-flag" viewBox="0 0 28 18" aria-hidden="true"><rect width="28" height="18" fill="#263998"/><g fill="#ffdf00" stroke="none"><circle cx="14" cy="4" r=".7"/><circle cx="16.5" cy="4.669872981077806" r=".7"/><circle cx="18.33012701892219" cy="6.5" r=".7"/><circle cx="19" cy="9" r=".7"/><circle cx="18.330127018922195" cy="11.5" r=".7"/><circle cx="16.5" cy="13.330127018922195" r=".7"/><circle cx="14" cy="14" r=".7"/><circle cx="11.500000000000002" cy="13.330127018922195" r=".7"/><circle cx="9.669872981077807" cy="11.500000000000002" r=".7"/><circle cx="9" cy="9.000000000000002" r=".7"/><circle cx="9.669872981077807" cy="6.5" r=".7"/><circle cx="11.499999999999998" cy="4.669872981077808" r=".7"/></g></svg> EUR</div><div class="rate-value">48.77 / 49.5</div></div></div></section>`;}
  function ticketRow() {
    let ticket;try { ticket=JSON.parse(saved('ticketData','null')); } catch (_) {}
    if (!ticket) return `<div class="empty-history">${clip('21-46-16',490,815,205,245)}<p>Тут будуть транзакції по вашій картці</p></div>`;
    const passengers=Math.max(1,parseInt(saved('ticketPassengers',String(ticket.passengers||1)),10)||1);
    let price=parseFloat(saved('ticketPrice',String(ticket.price||25)));if(!Number.isFinite(price)||price===20)price=25;
    if(saved('ticketPrice')!==String(price))localStorage.setItem('ticketPrice',String(price));
    const amount=(passengers*price).toFixed(2);
    return `<a class="tx" href="index.html"><img src="icon-trolley.png" alt=""><span class="tx-copy">Міський транспорт<small>${esc(ticket.date||'')} ${esc(ticket.time||'')}</small></span><strong>-${amount} UAH</strong></a>`;
  }
  function home() {
    return `<header class="topbar"><a class="avatar" href="profile.html" aria-label="Профіль">${esc(saved('profileInitial','А'))}</a><button class="accounts" data-action="cards">Усі ${icon('cards')}</button><div class="top-tools"><span class="badge-wrap">${tool('bell','Сповіщення','notifications')}<span class="badge">1</span></span>${tool('support','Підтримка','support')}</div></header><div class="bank-carousel"><button class="bank-main" data-action="cards" aria-label="Картка для виплат">${cardArt()}</button></div><button type="button" class="balance balance-edit" data-action="editBalance" aria-label="Змінити демонстраційний баланс"><span class="balance-value"><strong>${formatDemoBalance()}</strong> UAH</span></button><div class="actions">${[['topup','Поповнити','topup'],['transfer','Переказати','transfer'],['mobile','Мобільний','mobile'],['payments','Платежі','payments']].map(([route,label,i])=>`<a class="action" href="${route}.html"><span class="circle">${icon(i)}</span>${label}</a>`).join('')}</div><section class="panel"><div class="history-head"><h2>Історія</h2><div class="small-tools"><a href="history.html" class="round-tool" aria-label="Пошук в історії">${icon('search')}</a><a href="analytics.html" class="round-tool" aria-label="Аналітика">${icon('chart')}</a></div></div>${ticketRow()}</section><section class="panel"><h2>Вибрані сервіси</h2><div class="favorites"><button class="favorite" data-action="charity"><span class="favorite-icon">${clip('21-46-16',105,1381,188,188,64)}</span>Добро</button><button class="favorite" data-action="favorites"><span class="favorite-icon favorite-add">+</span>Додати</button>${saved('favoriteTransport')?'<a class="favorite" href="transport.html"><span class="favorite-icon">🎫</span>Транспорт</a>':''}</div></section>${rates()}<button class="fab" data-action="scanner" aria-label="Сканувати QR-код">${icon('qr')}</button>${nav('home')}`;
  }
  const services = [
    ['Аналітика','analytics',70,782],['Автоплатежі','autopay',635,782],['Переказ на IBAN','iban',70,1040],['Запит на оплату','request',635,1040,true],['Заощадження Депозити','savings',70,1298],['Транспорт','transport',635,1298],['Парковка','parking',70,1555],['Добро','charity',635,1555],['Міжнародні перекази','international',70,1812],['SWIFT','swift',635,1812],['Скарбничка','piggy',70,2070],['Замовлення готівки','cashOrder',635,2070]
  ];
  const moreServices=[['Зняття готівки','cash',70,1222],['Довідки','documents',635,1222],['eSIM','esim',70,1480,true],['Сейфові скриньки','safes',635,1480,true],['Нумізматика','coins',70,1738],['Порадь друзям','referral',635,1738,true],['Розваги','entertainment',70,1997,true]];
  function more() {
    const tile = (s,time) => `<button class="service-tile" ${pages.has(s[1])?`data-go="${s[1]}"`:`data-action="service" data-value="${esc(s[0])}"`}>${clip(time,s[2],s[3],120,120)}<span class="service-text">${s[0]}</span>${s[4]?'<span class="new">New</span>':''}</button>`;
    return `<span class="snow-decoration" aria-hidden="true">❄</span><header class="simple-head"><h1>Ще сервіси</h1></header>${rates()}<div class="service-grid">${services.map(s=>tile(s,'21-46-42')).join('')}${moreServices.map(s=>tile(s,'21-46-48')).join('')}</div>${nav('more')}`;
  }
  function transport() {
    return `${head('','more')}<div class="transport-heading">${clip('21-46-50',530,193,119,119)}<h1>Транспорт</h1></div><div class="transport-list">${[['Поїзд','train',539],['Поїзд (Європа)','europe',820],['Літак','flight',1100],['Автобус','bus',1382],['Міський транспорт','index',1662]].map(([label,route,y],i)=>`<a class="transport-row" href="${route==='index'?'index.html':`bus.html?kind=${route}`}">${clip('21-46-50',70,y,120,120)}<span>${label}</span>${i===1?'<span class="new">New</span>':''}</a>`).join('')}</div>`;
  }
  const topupRows=[['Зі своєї картки','З будь-якої картки або конверту в Приват24','transfer',92,1528],['З картки іншого банку','Будь-якого банку світу','otherCard',92,1751],['З рахунку відкритого банкінгу','Тільки українських банків','openBanking',92,1973],['За реквізитами (IBAN)','Для переказів по Україні та з-за кордону','details',92,2198],['За посиланням/QR-кодом','','paymentLink',92,2198],['Мапа з точками поповнення','','map',92,2198]];
  function topup() {
    return `${largeHead('Поповнити картку')}${mini()}<label class="form-label" for="amount">Сума поповнення</label>${moneyInput()}${info('Можлива комісія за поповнення карткою іншого банку')}<button class="apple-pay" data-action="bankUnavailable" aria-label="Apple Pay"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.1 12.3c0-2.1 1.8-3.2 1.9-3.3-1-1.5-2.7-1.7-3.3-1.7-1.4-.2-2.7.8-3.4.8-.7 0-1.8-.8-3-.7-1.5 0-2.9.9-3.7 2.2-1.6 2.7-.4 6.7 1.1 8.9.7 1.1 1.6 2.3 2.8 2.2 1.1 0 1.6-.7 3-.7s1.8.7 3 .7 2-1.1 2.7-2.2c.9-1.3 1.2-2.5 1.2-2.5-.1 0-2.3-.9-2.3-3.7ZM14.9 5.8c.6-.8 1.1-1.9 1-3-1 .1-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.9 1 .1 2.1-.6 2.8-1.4Z"/></svg>Pay</button><section class="panel row-list">${topupRows.map(([title,sub,action,x,y],i)=>`<button class="list-row" ${action==='transfer'?'data-go="transfer"':`data-action="${action}"`}>${i<4?clip('21-46-20',x,y,120,120):clip('21-46-25',92,i===4?1996:2218,120,120)}<span class="list-copy">${title}${sub?`<small>${sub}</small>`:''}</span>${icon('chevron')}</button>`).join('')}</section>`;
  }
  function transfer() {
    app.classList.add('transfer-page','has-bottom');
    return `${largeHead('Переказ коштів')}<div class="section-head"><span>Шаблони</span><button class="green" data-action="templates">Всі шаблони ❯</button></div><button data-action="templates"><span class="template-person">${icon('person')}</span><span class="template-label">48740700142...</span></button><div class="section-head"><span>З картки</span><button class="green" data-action="cards">Усі картки ❯</button></div>${mini()}<div class="section-head"><span>Отримувач</span><button class="green" data-action="cards">Усі картки ❯</button></div><section class="transfer-box"><div class="input-wrap"><input id="recipient" type="text" inputmode="tel" placeholder="Картка або телефон" aria-label="Картка або телефон" autocomplete="off"><button data-action="scanner" aria-label="Сканер">${icon('qr')}</button><button data-action="contacts" aria-label="Контакти">${icon('person')}</button></div><button class="recipient-name" data-action="recipientName" aria-expanded="false">ПІБ отримувача ⌄</button><div id="recipientName" hidden><label for="recipientFullName">ПІБ отримувача</label><div class="input-wrap"><input id="recipientFullName" autocomplete="off" placeholder="Прізвище Ім’я По батькові"></div></div></section><section class="transfer-box"><label for="amount">Сума</label>${moneyInput('00.00')}<label for="purpose">Призначення платежу</label><textarea id="purpose" aria-label="Призначення платежу"></textarea></section>${sticky('Продовжити','continueTransfer')}`;
  }
  function earn() {
    return `<header class="page-head"><span class="spacer"></span><h1>Зробив - Заробив</h1><span class="spacer"></span></header>${clip('21-46-33',410,773,350,178,120).replace('class="clip"','class="clip earn-illustration"')}<h2 class="earn-title">Про сервіс</h2><div class="earn-copy"><span class="muted">Через цей сервіс ви зможете:</span><ul><li>приймати від батьків завдання — з навчання, домашніх справ, спорту і т.і.;</li><li>отримувати на свою картку Юніора винагороду за виконане завдання.</li></ul><p>Для доступу до сервісу необхідно мати картку Юніора. Зверніться з батьками <button class="green" data-action="map"><u>до найближчого відділення ПриватБанку</u></button> для оформлення картки.</p></div><div class="earn-okay">${primary('Зрозуміло','earnOkay','white-text')}</div>${nav('earn')}`;
  }
  let envelopeTab='owner';
  function envelopes() {
    let list=[];try{list=JSON.parse(saved('localEnvelopes','[]'));}catch(_){}
    return `<header class="simple-head"><h1>Конверти</h1><span>${tool('plus','Створити Конверт','createEnvelope')} &nbsp; ${tool('clock','Історія конвертів','envelopeHistory')}</span></header>${segment([['owner','Власник'],['member','Учасник']],envelopeTab,'envelopeTab')}${envelopeTab==='owner'&&list.length?list.map((e,i)=>`<section class="saved-envelope"><strong>✉️ ${esc(e.name)}</strong><p>Ціль: ${esc(e.goal)} UAH</p><button data-action="deleteEnvelope" data-value="${i}">Видалити</button></section>`).join(''):`<section class="empty-state">${clip('21-46-37',429,990,324,383)}<h2>${envelopeTab==='owner'?'Створіть свій Конверт':'Тут відображатимуться конверти, за якими ви є Учасником'}</h2><p>${envelopeTab==='owner'?'Щоб спланувати сімейний бюджет або зібрати кошти на подарунок.':'Приймайте запрошення від інших людей, ставайте учасником та долучайтеся до зборів коштів.'}</p></section>`}${envelopeTab==='owner'?`<div class="envelope-create">${primary('⊕ Створити Конверт','createEnvelope','white-text')}</div>`:''}${nav('envelopes')}`;
  }
  let rewardTab='offers';
  function rewards() {
    const active=saved('activeReward')==='yes';
    return `<header class="simple-head"><h1>Привіт</h1><span>${tool('bell','Сповіщення','notifications')} &nbsp; ${tool('info','Про сервіс','rewardInfo')} &nbsp; ${tool('dots','Меню','rewardMenu')}</span></header><div class="rewards-stats"><button class="stat" data-action="rewardBalance"><span class="stat-icon">👋 ${icon('chevron')}</span><span class="stat-value">0.<small>00 UAH</small></span><p>Накопичено</p></button><button class="stat" data-action="rewardBalance"><span class="stat-icon">◔ ${icon('chevron')}</span><span class="stat-value">0 UAH</span><p>За весь час</p></button></div>${segment([['offers','Пропозиції'],['active','Активовані']],rewardTab,'rewardTab')}${rewardTab==='offers'?`<button class="rewards-banner" data-action="winterRewards" aria-label="Зимові кешбеки">${clip('21-47-05',47,975,1082,502)}</button><h2 class="section-head">Знижки та кешбек</h2>`:''}${rewardTab==='offers'||active?`<div class="rewards-cards"><article class="reward-card">${clip('21-47-05',58,1659,872,490)}<button class="activate-reward" data-action="activateReward" aria-label="${active?'Деактивувати':'Активувати'} пропозицію">${active?'✓':'+'}</button><div class="reward-description"><span class="reward-chip">кешбек до 5%</span>Книги та канцтовари, квіти<strong>Софія пропонує кешбек на купівлю книг</strong></div></article></div>`:'<div class="rewards-empty">Поки немає активованих пропозицій</div>'}${nav('rewards')}`;
  }
  function profile() {
    app.classList.add('profile-page');
    const rows=[['palette','Дизайн застосунку','Налаштування вигляду застосунку','design'],['settings','Налаштування','','settings'],['shield','Безпека','','security'],['pin','Мапа','','map']];
    const row=(i,title,sub,action,cls='')=>`<button class="list-row ${cls}" data-action="${action}">${icon(i)}<span class="list-copy">${title}${sub?`<small>${sub}</small>`:''}</span>${icon('chevron')}</button>`;
    return `${largeHead('Профіль').replace(icon('back'),icon('close'))}<div class="profile-identity"><div class="avatar profile-avatar">${esc(saved('profileInitial','А'))}<button class="edit-avatar" data-action="editProfile" aria-label="Редагувати профіль">${icon('edit')}</button></div><h2>${esc(saved('profileName'))}</h2><p>${esc(saved('profilePhone')||'Телефон не вказано')}</p></div><h2 class="subscription-title">Економте з вищим рівнем підписки</h2><div class="subscriptions"><article class="subscription"><div class="subscription-top"><span>Приват</span><span>0 UAH / міс</span></div><p>Знижені тарифи на банківські сервіси</p></article><article class="subscription"><div class="subscription-top"><span>Приват+</span><span>Підписка</span></div><p>Порівняйте доступні можливості</p></article></div><button class="secondary" style="margin-top:16px" data-action="subscriptions">${icon('scale')} Порівняти підписки</button><section class="panel row-list">${row('hand','Порадь друзям','Винагорода для вас і друзів за улюблені продукти банку','referral')}</section><section class="panel row-list">${rows.map(r=>row(...r)).join('')}</section><section class="panel row-list">${row('bank','Згоди Відкритого банкінгу','','consents')}</section><section class="panel row-list">${row('bell','Що нового','','whatsNew')}${row('info','Умови та Правила','','terms')}${row('mobile','Версія v 111.1','','version')}</section><section class="panel row-list">${row('logout','Вихід з акаунту','','logout','danger')}</section>`;
  }
  function analytics() {
    const amount=(()=>{let t;try{t=JSON.parse(saved('ticketData','null'));}catch(_){}return t?(Math.max(1,parseInt(t.passengers,10)||1)*(Number(t.price)===20?25:Number(t.price)||25)):0;})();
    return `<div class="analytics-top"><a href="home.html" aria-label="Закрити">${icon('close')}</a>${segment([['history',`${icon('clock')} Історія`],['analytics',`${icon('chart')} Аналітика`]],'analytics','historyTab')}${tool('dots','Меню аналітики','analyticsMenu')}</div><div class="filters"><button class="filter" data-action="period">Грудень, 2026 ${icon('calendar')}</button><button class="filter" data-action="cards">🟣 Картки UAH ${icon('cards')}</button></div><p class="muted" style="letter-spacing:7px">●●●●●</p><section class="panel chart-panel"><small>Витрати грудня</small><h2>-${amount} UAH</h2><small>UAH</small><div class="chart"><span class="axis">1000<br>500<br>0</span><div class="bar" style="height:${Math.min(100,amount/10)}px"></div></div><div class="muted" style="font-size:10px;text-align:center">дата &nbsp; &nbsp; 1–6</div><div class="chart-foot"><span>Середні витрати</span><span>${amount} UAH</span></div></section><section class="panel"><div class="rates-title">Категорії витрат<button class="green" data-go="history">Більше ❯</button></div><div class="category-total"><span class="circle">${icon('transfer')}</span><span>-${amount}</span></div></section><section class="panel"><div class="rates-title">Категорії надходжень<button class="green" data-action="income">Більше ❯</button></div><div class="category-total green"><span class="circle">${icon('topup')}</span><span>+0</span></div></section>`;
  }
  function autopay() {
    let entries=[];try{entries=JSON.parse(saved('localAutopay','[]'));}catch(_){}
    return `${largeHead('Автоплатежі','more',tool('calendar','Календар','autopayCalendar'))}<div class="search-line"><div class="input-wrap">${icon('search')}<input id="autopaySearch" placeholder="Пошук автоплатежу" aria-label="Пошук автоплатежу"></div>${tool('filter','Фільтр','autopayFilter')}</div>${entries.length?`<div id="autopayEntries">${entries.map(e=>`<section class="panel autopay-entry"><strong>${esc(e.name)}</strong><p class="muted">${esc(e.amount)} UAH · ${esc(e.date)}</p></section>`).join('')}</div>`:`<section class="autopay-empty">${clip('21-46-59',400,644,375,310)}<h2>У вас ще немає автоплатежів</h2><p>Натисніть на іконку “+” щоб створити новий платіж</p></section>`}<button class="fab plus" data-action="newAutopay" aria-label="Додати автоплатіж">+</button>`;
  }
  function iban() { app.classList.add('has-bottom');return `${head('Переказ на IBAN','more',tool('info','Про IBAN','ibanInfo'))}<div style="margin-top:25px"><div class="section-head"><label for="ibanInput">IBAN</label><button class="green" data-action="scanner">Сканер ${icon('qr')}</button></div><div class="input-wrap"><span style="padding-left:14px">UA</span><input id="ibanInput" inputmode="numeric" maxlength="27" placeholder="00 000000 0000 0000 0000 000000000" aria-label="IBAN, цифри після UA" autocomplete="off"></div><p class="muted" style="font-size:12px;margin:12px 10px 0">Розрахунковий рахунок, який складається з 29 символів.</p>${info('Перекази на IBAN доступні тільки по Україні')}</div>${sticky('Продовжити','continueIban')}`; }
  function bus() { app.classList.add('bus-page','has-bottom');const kind=new URLSearchParams(location.search).get('kind');const title=({train:'Поїзд',europe:'Поїзд (Європа)',flight:'Літак',bus:'Автобус'})[kind]||'Автобус';return `${head(title,'transport')}<section class="notice-red">${icon('warning')}Немає карток для оплати<p>Зараз ви можете лише переглядати доступні в продажу квитки.</p></section>${sticky('Зрозуміло','transportOkay')}`; }
  function mobile() { return `${largeHead('Мобільний')}<section class="panel"><label class="form-label" for="phoneNumber">Номер телефону</label><div class="input-wrap"><input id="phoneNumber" inputmode="tel" type="tel" placeholder="+380" aria-label="Номер телефону" autocomplete="off"></div><label class="form-label" for="amount">Сума поповнення</label>${moneyInput('0.00')}${primary('Продовжити','continueMobile')}</section>`; }
  function payments() {return `${largeHead('Платежі')}<div class="search-line"><div class="input-wrap">${icon('search')}<input id="paymentSearch" placeholder="Пошук платежу" aria-label="Пошук платежу"></div></div><div class="transport-list">${[['Міський транспорт','index','mobile'],['Переказ на IBAN','iban','bank'],['Мобільний','mobile','mobile'],['Автоплатежі','autopay','calendar']].map(([label,route,name])=>`<a class="transport-row payment-entry" href="${route}.html">${icon(name)}<span>${label}</span>${icon('chevron')}</a>`).join('')}</div>`;}
  function history() {return `${head('Історія')}<div class="segment"><button class="active">${icon('clock')} Історія</button><button data-go="analytics">${icon('chart')} Аналітика</button></div><div class="search-line"><div class="input-wrap">${icon('search')}<input id="historySearch" placeholder="Пошук в історії" aria-label="Пошук в історії"></div></div><section class="panel" id="historyResults">${ticketRow()}</section>`;}
  const renderers={home,more,transport,topup,transfer,earn,envelopes,rewards,profile,analytics,autopay,iban,bus,mobile,payments,history};
  const pages=new Set([...Object.keys(renderers),'index']);
  const routeTitles = {home:'Головний',more:'Ще сервіси',transport:'Транспорт',topup:'Поповнити картку',transfer:'Переказ коштів',earn:'Зробив — Заробив',envelopes:'Конверти',rewards:'Привіт',profile:'Профіль',analytics:'Аналітика',autopay:'Автоплатежі',iban:'Переказ на IBAN',bus:'Транспорт',mobile:'Мобільний',payments:'Платежі',history:'Історія'};
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const tabOrder = ['home','earn','envelopes','rewards','more'];
  let screenAnimation;
  let navigationId = 0;
  function render(direction = 0) {
    screenAnimation?.cancel();
    const oldNav = app.querySelector('.bottom-nav');
    app.className = 'app';
    const html = (renderers[page] || home)();
    if (saved('appTheme') === 'light') app.classList.add('theme-light');
    const template = document.createElement('template');
    template.innerHTML = html;
    const overlays = [...template.content.querySelectorAll('.bottom-nav,.sticky-bottom,.fab,.envelope-create')];
    overlays.forEach(el => el.remove());
    const view = document.createElement('main');
    view.className = 'screen-view';
    view.append(template.content);
    app.replaceChildren(view);
    overlays.forEach(el => {
      if (el.matches('.bottom-nav') && oldNav) {
        oldNav.innerHTML = el.innerHTML;
        el = oldNav;
      }
      if (el.matches('.bottom-nav')) el.style.setProperty('--nav-index', Math.max(0, tabOrder.indexOf(page)));
      app.append(el);
    });
    document.body.dataset.page = page;
    document.title = routeTitles[page] || 'Приват24';
    document.body.classList.toggle('scrolled', window.scrollY > 70);
    if (!reducedMotion.matches && view.animate) {
      screenAnimation = view.animate([
        {opacity:0,transform:'translate3d(' + (direction * 18) + 'px,8px,0)'},
        {opacity:1,transform:'translate3d(0,0,0)'}
      ], {duration:240,easing:'cubic-bezier(.2,.75,.25,1)'});
    }
  }
  function localRoute(href) {
    const url = new URL(href, location.href);
    if (url.origin !== location.origin || url.pathname.slice(0,url.pathname.lastIndexOf('/')+1) !== location.pathname.slice(0,location.pathname.lastIndexOf('/')+1)) return null;
    const route = url.pathname.split('/').pop().replace(/\.html$/, '');
    return Object.hasOwn(renderers, route) ? {url,route} : null;
  }
  function rememberScroll() {
    window.history.replaceState({...window.history.state,ticketScroll:window.scrollY}, '', location.href);
  }
  function navigate(href, options = {}) {
    const target = localRoute(href);
    if (!target) { window.location.href = href; return; }
    if (!checkAuth()) return;
    if (!options.pop && target.url.href === location.href) return;
    const previous = page;
    closeDialog(); closeScanner();
    if (!options.pop) {
      rememberScroll();
      window.history.pushState({ticketRoute:target.route,ticketScroll:0}, '', target.url.href);
    }
    page = target.route;
    const fromTab = tabOrder.indexOf(previous), toTab = tabOrder.indexOf(page);
    const direction = fromTab >= 0 && toTab >= 0 ? Math.sign(toTab-fromTab) : options.pop ? -1 : 1;
    render(direction);
    const id = ++navigationId;
    window.scrollTo({top:options.scroll || 0,behavior:'instant'});
    requestAnimationFrame(() => {
      if (id !== navigationId) return;
      window.scrollTo({top:options.scroll || 0,behavior:'instant'});
      document.body.classList.toggle('scrolled',window.scrollY > 70);
      const heading = app.querySelector('h1');
      if (heading) { heading.tabIndex = -1; heading.focus({preventScroll:true}); }
    });
  }
  if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
  window.history.replaceState({...window.history.state,ticketRoute:page,ticketScroll:window.scrollY}, '', location.href);
  window.addEventListener('popstate', event => {
    if (localRoute(location.href)) navigate(location.href,{pop:true,scroll:event.state?.ticketScroll || 0});
    else location.reload();
  });
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href]');
    if (!link || link.target && link.target !== '_self' || link.hasAttribute('download') || !localRoute(link.href)) return;
    event.preventDefault(); navigate(link.href);
  });
  document.addEventListener('error', event => {
    const image = event.target;
    if (!image.matches?.('img[data-ui-image]') || image.dataset.retried) return;
    image.dataset.retried = '1';
    const url = new URL(image.src,location.href); url.searchParams.set('retry','1');
    image.src = url.href;
  },true);
  window.addEventListener('online', () => {
    app.querySelectorAll('img[data-ui-image]').forEach(image => {
      if (!image.naturalWidth) { image.removeAttribute('data-retried'); image.src = image.src; }
    });
  });
  let dialogPreviousFocus=null;
  function dialog(title,body,action='',label='Зрозуміло') {
    if(!document.querySelector('.dialog-backdrop'))dialogPreviousFocus=document.activeElement;
    document.querySelector('.dialog-backdrop')?.remove();
    const box=document.createElement('div');box.className='dialog-backdrop';
    box.innerHTML=`<section class="dialog" role="dialog" aria-modal="true" aria-labelledby="dialogTitle"><button class="close-dialog" data-action="closeDialog" aria-label="Закрити">${icon('close')}</button><h2 id="dialogTitle">${esc(title)}</h2>${body}<div class="dialog-error" role="alert"></div>${primary(label,action||'closeDialog')}</section>`;
    document.body.append(box);app.inert=true;document.body.style.overflow='hidden';(box.querySelector('input')||box.querySelector('button'))?.focus();
    box.addEventListener('click',e=>{if(e.target===box)closeDialog();});
    box.addEventListener('keydown',e=>{
      if(e.key!=='Tab')return;
      const fields=[...box.querySelectorAll('button,a[href],input,select,textarea')].filter(el=>!el.disabled&&el.getClientRects().length);
      const first=fields[0],last=fields[fields.length-1];
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}
    });
  }
  function closeDialog(){
    const backdrop=document.querySelector('.dialog-backdrop');
    if(!backdrop)return;
    backdrop.remove();app.inert=false;document.body.style.overflow='';
    const previous=dialogPreviousFocus;
    requestAnimationFrame(()=>{if(previous?.isConnected)previous.focus({preventScroll:true});});
  }
  const unavailable=()=>dialog('Операція недоступна','<p>Проєкт не підключений до банківської платіжної системи. Кошти не списуються і не переказуються.</p>');
  const error = text => {const el=document.querySelector('.dialog-error');if(el)el.textContent=text;};
  const val = id => document.getElementById(id)?.value.trim()||'';
  const amount = () => Number(val('amount').replace(',','.'));
  let scannerStream=null,scannerRequest=0;
  function closeScanner(){scannerRequest++;scannerStream?.getTracks().forEach(t=>t.stop());scannerStream=null;document.querySelector('.scanner-overlay')?.remove();document.body.style.overflow='';}
  async function scanner(){
    closeScanner();const request=scannerRequest;const overlay=document.createElement('section');overlay.className='scanner-overlay';overlay.innerHTML=`<header><button data-action="closeScanner" aria-label="Закрити сканер">${icon('close')}</button><span>Сканування QR</span><span></span></header><video autoplay playsinline muted></video><div class="scanner-frame"></div><p role="status">Наведіть камеру на QR-код</p>`;document.body.append(overlay);document.body.style.overflow='hidden';
    try{if(!navigator.mediaDevices?.getUserMedia)throw new Error('Камера недоступна в цьому браузері.');const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});if(request!==scannerRequest){stream.getTracks().forEach(t=>t.stop());return;}scannerStream=stream;overlay.querySelector('video').srcObject=stream;}catch(e){if(request!==scannerRequest)return;overlay.querySelector('p').textContent=e.name==='NotAllowedError'?'Дозвольте доступ до камери в налаштуваннях браузера.':e.message;}
  }
  const actions={
    closeDialog,scanner,closeScanner,bankUnavailable:unavailable,
    editBalance:()=>dialog('Демонстраційний баланс', '<p>Локальне значення для перевірки інтерфейсу. Не відображає кошти на банківському рахунку.</p><label for="demoBalanceInput">Баланс, UAH</label><input id="demoBalanceInput" inputmode="decimal" autocomplete="off" maxlength="16" value="' + formatDemoBalance() + '" aria-label="Демонстраційний баланс, UAH">', 'saveBalance', 'Зберегти'),
    saveBalance:()=>{
      const cents=parseDemoBalance(val('demoBalanceInput'));
      if(cents===null){error('Введіть суму від 0 до 999 999 999.99, не більше двох знаків після коми.');return;}
      localStorage.setItem('demoBalanceCents',String(cents));closeDialog();render();
    },
    cards:()=>dialog('Усі картки',mini()),
    notifications:()=>dialog('Сповіщення','<p>Нових сповіщень немає.</p>'),
    support:()=>dialog('Підтримка','<p>Питання щодо цього проєкту можна надіслати його менеджеру.</p><a class="green" href="https://t.me/managerKremenchug" target="_blank" rel="noopener noreferrer">Відкрити Telegram</a>'),
    favorites:()=>dialog('Вибрані сервіси','<p>Додайте транспорт на головний екран.</p>','saveFavorite','Додати Транспорт'),
    saveFavorite:()=>{localStorage.setItem('favoriteTransport','yes');closeDialog();render();},
    exchange:()=>dialog('Курс валют','<p>USD: 44.95 / 45.45<br>EUR: 48.77 / 49.5</p><p>На екрані наведено курс зі зразка дизайну. Обмін валют у проєкті недоступний.</p>'),
    service:el=>dialog(el.dataset.value,'<p>Цей сервіс потребує підключення до банківської системи.</p>'),
    charity:()=>dialog('Добро','<p>Переглядайте благодійні збори й підтримуйте перевірені організації через їхні офіційні канали.</p>'),
    otherCard:unavailable,openBanking:unavailable,details:()=>dialog('Реквізити (IBAN)','<p>Повні реквізити не підключені до цього проєкту. Отримайте їх в офіційному застосунку свого банку.</p>'),paymentLink:unavailable,map:()=>dialog('Мапа','<p>Знайти відділення та точки поповнення можна на офіційному сайті банку.</p><a class="green" href="https://privatbank.ua/map" target="_blank" rel="noopener noreferrer">Відкрити мапу</a>'),
    templates:()=>dialog('Шаблони','<p>Збережених шаблонів переказів немає.</p>'),contacts:()=>dialog('Контакти','<p>Введіть номер телефону отримувача в поле «Картка або телефон».</p>'),
    recipientName:el=>{const target=document.getElementById('recipientName');target.hidden=!target.hidden;el.setAttribute('aria-expanded',String(!target.hidden));},
    continueTransfer:()=>{const recipient=val('recipient').replace(/[\s+-]/g,'');if(!/^\d{10,19}$/.test(recipient)){dialog('Перевірте отримувача','<p>Введіть номер картки або телефону отримувача.</p>');return;}if(!(amount()>0)){dialog('Перевірте суму','<p>Введіть суму більшу за нуль.</p>');return;}unavailable();},
    earnOkay:()=>go('home'),transportOkay:()=>go('transport'),
    envelopeTab:el=>{envelopeTab=el.dataset.value;render();},
    createEnvelope:()=>dialog('Створити Конверт','<p>Збережіть ціль для планування. Конверт не є банківським рахунком.</p><input id="envelopeName" aria-label="Назва конверта" placeholder="Назва конверта" maxlength="60"><input id="envelopeGoal" aria-label="Ціль, UAH" inputmode="decimal" placeholder="Ціль, UAH">','saveEnvelope','Створити'),
    saveEnvelope:()=>{const name=val('envelopeName'),goal=Number(val('envelopeGoal').replace(',','.'));if(!name||!Number.isFinite(goal)||goal<=0){error('Вкажіть назву та ціль більшу за нуль.');return;}let list=[];try{list=JSON.parse(saved('localEnvelopes','[]'));}catch(_){}list.push({name,goal});localStorage.setItem('localEnvelopes',JSON.stringify(list));closeDialog();render();},
    deleteEnvelope:el=>{let list=JSON.parse(saved('localEnvelopes','[]'));list.splice(Number(el.dataset.value),1);localStorage.setItem('localEnvelopes',JSON.stringify(list));render();},
    envelopeHistory:()=>dialog('Історія конвертів','<p>Операцій за конвертами немає.</p>'),
    rewardTab:el=>{rewardTab=el.dataset.value;render();},activateReward:()=>{localStorage.setItem('activeReward',saved('activeReward')==='yes'?'no':'yes');render();},
    rewardInfo:()=>dialog('Привіт','<p>Пропозиції знижок і кешбеку. У проєкті можна переглянути та позначити пропозицію як активовану; банківський кешбек не нараховується.</p>'),rewardBalance:()=>dialog('Кешбек','<p>Накопичено 0.00 UAH.<br>Нарахувань немає.</p>'),rewardMenu:()=>dialog('Привіт','<button class="list-row" data-action="rewardInfo">Про сервіс</button><button class="list-row" data-action="notifications">Сповіщення</button>'),winterRewards:()=>dialog('Зимові кешбеки','<p>Перегляньте доступні пропозиції в розділі «Знижки та кешбек».</p>'),
    editProfile:()=>dialog('Редагувати профіль',`<input id="profileNameInput" aria-label="ПІБ" value="${esc(saved('profileName'))}" maxlength="100"><input id="profilePhoneInput" type="tel" aria-label="Телефон" value="${esc(saved('profilePhone'))}" maxlength="20">`,'saveProfile','Зберегти'),
    saveProfile:()=>{const name=val('profileNameInput');if(!name){error('Вкажіть ім’я.');return;}localStorage.setItem('profileName',name);localStorage.setItem('profileInitial',name.charAt(0).toUpperCase());localStorage.setItem('profilePhone',val('profilePhoneInput'));closeDialog();render();},
    design:()=>dialog('Дизайн застосунку','<button class="list-row" data-action="setTheme" data-value="dark">Темна тема</button><button class="list-row" data-action="setTheme" data-value="light">Світла тема</button>'),
    setTheme:el=>{localStorage.setItem('appTheme',el.dataset.value);app.classList.toggle('theme-light',el.dataset.value==='light');closeDialog();},
    settings:()=>dialog('Налаштування','<button class="list-row" data-action="editProfile">Профіль</button><button class="list-row" data-action="design">Дизайн застосунку</button><button class="list-row" data-action="editBalance">Демонстраційний баланс</button>'),security:()=>dialog('Безпека','<p>Доступ до проєкту здійснюється за кодом підписки. Банківські паролі та PIN-коди тут не використовуються.</p>'),subscriptions:()=>dialog('Підписки','<p>Екран відтворює дизайн підписок зі скриншота. Банківські підписки тут не оформлюються.</p>'),referral:()=>dialog('Порадь друзям','<p>Запрошення друзів і винагороди потребують підключення банківського сервісу.</p>'),consents:()=>dialog('Відкритий банкінг','<p>Активних згод немає.</p>'),whatsNew:()=>dialog('Що нового','<p>Оновлено дизайн, навігацію та екрани сервісів.</p>'),terms:()=>dialog('Умови та Правила','<p>Офіційні умови банківських послуг доступні на сайті банку.</p><a class="green" href="https://privatbank.ua/" target="_blank" rel="noopener noreferrer">Сайт банку</a>'),version:()=>dialog('Версія','<p>Позначення у зразку дизайну: v 111.1.</p>'),
    logout:()=>dialog('Вихід з акаунту','<p>Вийти з поточного акаунту?</p>','confirmLogout','Вийти'),confirmLogout:()=>{localStorage.removeItem('authToken');localStorage.removeItem('authExpiresAt');go('auth');},
    historyTab:el=>go(el.dataset.value),analyticsMenu:()=>dialog('Аналітика','<button class="list-row" data-action="period">Період</button><button class="list-row" data-action="cards">Картки</button>'),period:()=>dialog('Період','<p>Аналітика показує поточний збережений квиток. Інших періодів у проєкті немає.</p>'),income:()=>dialog('Надходження','<p>Надходжень немає.</p>'),
    autopayCalendar:()=>dialog('Календар','<input type="date" aria-label="Дата" value="'+new Date().toLocaleDateString('en-CA')+'">'),autopayFilter:()=>dialog('Фільтр','<p>Показано всі збережені нагадування.</p>'),
    newAutopay:()=>dialog('Новий автоплатіж','<p>Збережіть нагадування про платіж. Автоматичне списання коштів не підключене.</p><input id="autopayName" placeholder="Назва" aria-label="Назва"><input id="autopayAmount" inputmode="decimal" placeholder="Сума, UAH" aria-label="Сума, UAH"><input id="autopayDate" type="date" aria-label="Дата">','saveAutopay','Зберегти'),
    saveAutopay:()=>{const name=val('autopayName'),sum=Number(val('autopayAmount').replace(',','.')),date=val('autopayDate');if(!name||!date||!Number.isFinite(sum)||sum<=0){error('Заповніть назву, суму та дату.');return;}let entries=[];try{entries=JSON.parse(saved('localAutopay','[]'));}catch(_){}entries.push({name,amount:sum,date});localStorage.setItem('localAutopay',JSON.stringify(entries));closeDialog();render();},
    ibanInfo:()=>dialog('IBAN','<p>Український IBAN містить 29 символів: UA та 27 цифр. Перед переказом перевіряйте реквізити отримувача.</p>'),continueIban:()=>{const digits=val('ibanInput').replace(/\s/g,'');if(!/^\d{27}$/.test(digits)){dialog('Перевірте IBAN','<p>Введіть усі 27 цифр після UA.</p>');return;}const rearranged=digits.slice(2)+'3010'+digits.slice(0,2);let remainder=0;for(const digit of rearranged)remainder=(remainder*10+Number(digit))%97;if(remainder!==1){dialog('Перевірте IBAN','<p>Контрольні цифри IBAN не збігаються. Перевірте реквізити.</p>');return;}unavailable();},
    continueMobile:()=>{if(!/^\+?\d{10,15}$/.test(val('phoneNumber').replace(/[\s()-]/g,''))||!(amount()>0)){dialog('Перевірте дані','<p>Введіть номер телефону та суму більшу за нуль.</p>');return;}unavailable();}
  };
  document.addEventListener('click',event=>{const el=event.target.closest('[data-go],[data-action]');if(!el)return;if(el.dataset.go){go(el.dataset.go);return;}const action=actions[el.dataset.action];if(action)action(el);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeDialog();closeScanner();}});
  document.addEventListener('input',e=>{if(e.target.id==='ibanInput')e.target.value=e.target.value.replace(/\D/g,'').slice(0,27);const filters={autopaySearch:'.autopay-entry',paymentSearch:'.payment-entry',historySearch:'#historyResults .tx'};const selector=filters[e.target.id];if(selector){const query=e.target.value.toLocaleLowerCase();document.querySelectorAll(selector).forEach(el=>el.hidden=!el.textContent.toLocaleLowerCase().includes(query));}});
  window.addEventListener('pagehide',closeScanner);document.addEventListener('visibilitychange',()=>{if(document.hidden)closeScanner();else scheduleAuthCheck();});
  let headerScrolled=window.scrollY>70;
  document.body.classList.toggle('scrolled',headerScrolled);
  window.addEventListener('scroll',()=>{const next=window.scrollY>70;headerScrolled=next;document.body.classList.toggle('scrolled',next);},{passive:true});
  window.addEventListener('storage',event=>{
    if(['authToken','authExpiresAt'].includes(event.key)){scheduleAuthCheck();return;}
    if(['demoBalanceCents','profileName','profileInitial'].includes(event.key)&&['home','profile','topup','transfer'].includes(page)&&!document.querySelector('.dialog-backdrop'))render();
  });
  window.addEventListener('pageshow',event=>{if(event.persisted){scheduleAuthCheck();if(['home','profile','topup','transfer'].includes(page))render();}});
  render();
  if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(error=>console.warn('Service Worker:',error));
})();
