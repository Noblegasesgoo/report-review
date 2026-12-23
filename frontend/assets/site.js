// Paths stay relative to this file, including on a project Pages URL or a local copy.
(() => {
  const header = document.getElementById('site-header');
  if (!header) return;
  const root = new URL('../', document.currentScript.src);
  const pages = [['','解读目录'],['trends','行业趋势'],['history','模型史'],['radar','前沿雷达'],['topology','关系图'],['explore','探索'],['graph','主题图谱'],['paths','学习路线'],['lab','实验室'],['compare','论文对比']];
  const current = new URL(location.href).pathname.replace(/index\.html$/, '');
  function attrs(section) {
    const url = new URL((section ? section + '/' : '') + 'index.html',root);
    return 'href="' + url.href + '"' + (url.pathname.slice(0,-10) === current ? ' aria-current="page"' : '');
  }
  const icon = shape => '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true">'+shape+'</svg>';
  const rss = icon('<circle cx="5" cy="19" r="1.5" fill="currentColor"/><path d="M4 4a16 16 0 0 1 16 16M4 11a9 9 0 0 1 9 9"/>');
  header.innerHTML = `<div class="rr-header">
    <a class="rr-brand" href="${new URL('index.html',root)}">
      <svg width="36" height="36" viewBox="0 0 40 40" aria-hidden="true">
        <path d="m2 9 16 7v21L2 30Z" fill="#2155ee"/><path d="m21 16 17-7v21l-17 7Z" fill="#397aff"/>
        <path d="M7 3 20 8 33 3v4l-13 6L7 7Z" fill="#245bef"/>
        <path d="M7 16 14 19M7 21l7 3" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>
      </svg>报告解读
    </a>
    <nav class="rr-nav" id="rr-nav" aria-label="全站导航">${pages.map(([slug,label]) => '<a '+attrs(slug)+'>'+label+'</a>').join('')}</nav>
    <div class="rr-actions">
      <a ${attrs('shelf')}>${icon('<path d="M5 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-4.4L5 21Z"/>')}我的书架</a>
      <button type="button" class="rr-rss" aria-label="RSS 订阅" title="RSS 订阅" aria-haspopup="dialog">${rss}</button>
      <button type="button" class="rr-menu" aria-label="导航菜单" aria-controls="rr-nav" aria-expanded="false">${icon('<path d="M3 5h18M3 12h18M3 19h18"/>')}</button>
    </div>
  </div>`;
  const menu=header.querySelector('.rr-menu');
  function openMenu(value) {
    header.classList.toggle('rr-open', value);
    menu.setAttribute('aria-expanded', String(value));
  }
  menu.onclick = () => {
    openMenu(menu.getAttribute('aria-expanded') !== 'true');
    if (header.classList.contains('rr-open')) header.querySelector('nav a').focus();
  };
  document.addEventListener('click', event => { if (!header.contains(event.target)) openMenu(false); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && header.classList.contains('rr-open')) { openMenu(false); menu.focus(); }
  });
  const feed = new URL('feed.xml',root).href;
  const address = location.protocol === 'file:' ? 'https://noblegasesgoo.github.io/report-review/feed.xml' : feed;
  if (!document.querySelector('link[type="application/rss+xml"]')) {
    const link = document.createElement('link');
    Object.assign(link,{rel:'alternate',type:'application/rss+xml',title:'报告解读',href:address});
    document.head.append(link);
  }
  const dialog=document.createElement('dialog');
  dialog.id='rr-subscribe';
  dialog.setAttribute('aria-labelledby','rr-feed-title');
  dialog.innerHTML=`<form method="dialog"><button aria-label="关闭" autofocus>×</button></form>
    <h2 id="rr-feed-title">订阅报告解读</h2>
    <p>把下方地址添加到 RSS 阅读器，收到新论文解读、技术拆解与行业周报。</p>
    <input readonly aria-label="RSS 订阅地址">
    <div><button type="button">复制订阅地址</button><a href="${feed}">查看 XML ↗</a></div>
    <small role="status"></small>`;
  dialog.querySelector('input').value=address;
  dialog.querySelector('div button').onclick=async () => {
    const status=dialog.querySelector('small');
    try {
      await navigator.clipboard.writeText(address);
      status.textContent='已复制到剪贴板。';
    } catch {
      dialog.querySelector('input').select();
      status.textContent='地址已选中，请使用系统复制命令。';
    }
  };
  document.body.append(dialog);
  header.querySelector('.rr-rss').onclick=() => {
    openMenu(false);
    dialog.querySelector('small').textContent='';
    dialog.showModal();
  };
})();
