(() => {
  const $ = s => document.querySelector(s);
  const tabs = [...document.querySelectorAll('[data-tab]')];
  const search = $('#search');
  let tab = tabs.find(t=>t.dataset.tab===location.hash.slice(1))?.dataset.tab||'all';
  const dates = new Intl.DateTimeFormat('zh-CN',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
  const items = () => {
    const stars = Reading.starred(), all = Reading.records();
    return window.REVIEWS.map(item=>({...item,...Reading.record(item.href,all),saved:stars.has(item.href)}))
      .filter(i=>i.saved||i.updated||i.note).sort((a,b)=>b.updated-a.updated);
  };
  const filters = {all:()=>true,reading:i=>i.updated && i.progress<100,finished:i=>i.progress===100,saved:i=>i.saved,notes:i=>i.note};
  function row(item) {
    const el = document.createElement('article');
    el.className='row';
    el.innerHTML=`
      <div class="item">
        <div class="info"><strong></strong><time></time></div>
        <h2><a></a></h2>
        <div class="note" hidden></div>
        <div class="foot">
          <button class="star"></button><button class="edit"></button>
          <button class="quick">速读</button><button class="finish"></button>
          <button class="forget">移除记录</button>
        </div>
      </div>
      <div class="state">
        <progress max="100" aria-label="阅读进度"></progress><span></span>
        <a class="primary"></a>
      </div>`;
    const find=s=>el.querySelector(s);
    find('strong').textContent=item.topic;
    if (item.updated) find('time').textContent=dates.format(item.updated);
    const complete=item.progress===100;
    const resume=!complete && item.progress>0;
    find('h2 a').textContent=item.title;
    find('h2 a').href='../'+item.href;
    find('.primary').href='../'+item.href+(resume?'?resume=1':'');
    find('.primary').textContent=complete?'再读一次':resume?'继续阅读':'开始阅读';
    find('progress').value=item.progress;
    find('.state span').textContent=complete?'已读完':item.updated?'已读 '+item.progress+'%':'未读';
    find('.note').hidden=!item.note;
    find('.note').textContent=item.note;
    find('.star').textContent=item.saved?'取消收藏':'加入收藏';
    find('.star').onclick=()=>Reading.toggle(item.href);
    find('.edit').textContent=item.note?'编辑笔记':'写笔记';
    find('.edit').onclick=()=>Reading.open(item,'notes');
    find('.quick').onclick=()=>Reading.open(item);
    find('.finish').textContent=complete?'标为未读':'标为读完';
    find('.finish').onclick=()=>Reading.update(item.href,{progress:complete?0:100,position:0});
    find('.forget').hidden=!item.updated;
    find('.forget').onclick=()=>{
      if (!item.note || confirm('移除这篇文章的进度和笔记？已收藏的文章仍会保留在书架。')) Reading.clearHistory(item.href);
    };
    return el;
  }
  function render() {
    const all=items();
    const q=search.value.trim().toLowerCase();
    const match=all.filter(i=>[i.topic,i.title,i.note,i.original,i.arxiv].join(' ').toLowerCase().includes(q));
    for (const button of tabs) {
      const key=button.dataset.tab;
      button.setAttribute('aria-pressed',String(tab===key));
      button.querySelector('span').textContent=match.filter(filters[key]).length;
    }
    const shown=match.filter(filters[tab]);
    $('#items').replaceChildren(...shown.map(row));
    $('#export').disabled=!all.some(i=>i.note);
    $('#clear').disabled=!all.some(i=>i.updated);
    $('#empty').hidden=shown.length>0;
    $('#empty h2').textContent=all.length?'没有符合条件的文章':'为下一次阅读留个书签';
    $('#empty p').textContent=all.length?'试试其他分类，或换个关键词。':'打开一篇解读，或点击卡片上的书签，文章就会出现在这里。';
    $('#reset').hidden=!all.length;
  }
  for (const b of tabs) b.onclick=()=>{tab=b.dataset.tab;render();};
  search.oninput=render;
  $('#reset').onclick=()=>{tab='all';search.value='';render();};
  $('#clear').onclick=()=>{
    if (confirm('清空此浏览器中的全部阅读进度和笔记？此操作无法撤销，收藏与学习路线不受影响。')) Reading.clearHistory();
  };
  $('#export').onclick=()=>{
    const notes=items().filter(i=>i.note);
    const text=notes.map(i=>[i.title,'https://noblegasesgoo.github.io/report-review/'+i.href,'',i.note].join('\n')).join('\n\n────────────\n\n');
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
    link.download='报告解读-我的笔记.txt';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  };
  window.addEventListener('reviewchange',e=>{
    if (!e.detail.ok) $('#message').textContent='存储不可用，修改仅在当前页面有效。';
    if (!$('#rr-panel').open) render();
  });
  for (const event of ['storage','pageshow','reviewclose']) window.addEventListener(event,render);
  if (location.protocol==='file:') $('#message').textContent='直接打开本地文件时，部分浏览器会隔离每个页面的存储。使用站点地址可在各页共享书架。';
  render();
})();
