// Share reading state across the catalog, shelf and article pages. Nothing leaves this browser.
(() => {
  'use strict';
  const script = document.currentScript;
  const root = new URL('../',script.src);
  const DATA = 'report-review:reading', STARS = 'report-review:stars';
  const fallback = new Map();
  const reviews = window.REVIEWS || [];
  const current = reviews.find(item => item.id === script.dataset.article);
  const url = (path) => new URL(path, root).href;
  const byPath = new Map(reviews.map(r=>[r.href,r]));
  const byHref = key => byPath.get(key);
  const percent = n => Math.max(0,Math.min(Number(n)||0,100));
  function read(key, empty) {
    if (fallback.has(key)) return fallback.get(key);
    try { return JSON.parse(localStorage.getItem(key)) ?? empty; }
    catch { return empty; }
  }
  function write(key, value) {
    let ok = true;
    try { localStorage.setItem(key, JSON.stringify(value)); fallback.delete(key); }
    catch { fallback.set(key,value); ok=false; }
    window.dispatchEvent(new CustomEvent('reviewchange',{detail:{key,ok}}));
    return ok;
  }
  function records() {
    const data = read(DATA,{});
    if (!data || typeof data!=='object' || Array.isArray(data)) return {};
    return Object.fromEntries(Object.entries(data).filter(([k,v])=>byHref(k) && v && typeof v==='object'));
  }
  function record(key, all=records()) {
    const data = all[key] || {};
    return {progress:percent(data.progress),position:percent(data.position),
      note:typeof data.note==='string' ? data.note : '',updated:Number(data.updated)||0};
  }
  function update(key,patch) {
    const all = records();
    all[key] = {...record(key,all), updated:Date.now(), ...patch};
    return write(DATA,all);
  }
  function starred() {
    const items=read(STARS,[]);
    return new Set(Array.isArray(items) ? items.filter(k => byHref(k)) : []);
  }
  function toggle(key) {
    const stars = starred();
    if (stars.has(key)) stars.delete(key);
    else stars.add(key);
    return write(STARS,[...stars]);
  }
  function clearHistory(key) {
    const all=records();
    if (key) delete all[key];
    return write(DATA,key ? all : {});
  }

  const dialog=document.createElement('dialog');
  dialog.id='rr-panel';
  dialog.setAttribute('aria-labelledby','rr-title');
  dialog.innerHTML=`
    <div class="rr-panel-head">
      <div class="rr-modes">
        <button type="button" data-mode="brief">1 分钟速读</button>
        <button type="button" data-mode="notes">阅读笔记</button>
      </div>
      <button type="button" class="rr-close" aria-label="关闭">×</button>
    </div>
    <h2 id="rr-title"></h2>
    <div class="rr-summary"></div>
    <div class="rr-notes" hidden>
      <label for="rr-text">记下想法、疑问或值得回看的细节</label>
      <textarea id="rr-text" rows="6" maxlength="6000" placeholder="仅保存在当前浏览器"></textarea>
      <div class="rr-between"><small>仅保存在当前浏览器</small><button type="button" class="rr-save">保存笔记</button></div>
    </div>
    <div class="rr-between rr-extra">
      <button type="button" class="rr-star"></button>
      <a class="rr-graph">在关系图中查看 ↗</a>
      <a class="rr-trail">从这里找关联 →</a>
      <a class="rr-shelf">我的书架 →</a>
    </div>
    <p role="status" class="rr-status"></p>
    <div class="rr-links"><a class="rr-full"></a><a class="rr-deep">深入研究 →</a></div>`;
  document.body.append(dialog);
  const pick = s => dialog.querySelector(s);
  let active, dirty=false;
  const status = text=>{pick('.rr-status').textContent=text;};
  function mark() {
    const on=starred().has(active.href);
    pick('.rr-star').setAttribute('aria-pressed',String(on));
    pick('.rr-star').textContent=on?'已收藏 ✓':'加入收藏';
  }
  function choose(mode) {
    for (const button of dialog.querySelectorAll('[data-mode]')) {
      button.setAttribute('aria-pressed',String(button.dataset.mode === mode));
    }
    pick('.rr-summary').hidden=mode!=='brief';
    pick('.rr-notes').hidden=mode!=='notes';
    if (mode==='notes') pick('textarea').focus();
  }
  for (const b of dialog.querySelectorAll('[data-mode]')) b.onclick=()=>choose(b.dataset.mode);
  function open(item, mode='brief') {
    active=item;
    dirty=false;
    mark();
    status('');
    pick('#rr-title').textContent=item.title;
    pick('textarea').value=record(item.href).note;
    pick('.rr-summary').replaceChildren();
    item.brief.forEach((text,i)=>{
      const block=document.createElement('div'), title=document.createElement('b'), body=document.createElement('p');
      title.textContent=['核心问题','怎么做','读到这里要留意'][i];
      body.textContent=text;
      block.append(title,body);
      pick('.rr-summary').append(block);
    });
    const focus = document.createElement('small');
    focus.textContent='深入研究 · '+item.focus;
    pick('.rr-summary').append(focus);
    pick('.rr-graph').href=url('topology/index.html#'+item.id);
    pick('.rr-trail').href=url('explore/index.html?from='+encodeURIComponent(item.id));
    pick('.rr-shelf').href=url('shelf/index.html');
    pick('.rr-full').textContent=current ? '返回正文' : '阅读完整解读';
    pick('.rr-full').href=url(item.href);
    pick('.rr-deep').href=url(item.href+'#'+item.deep);
    if (current) {
      pick('.rr-full').onclick=e=>{e.preventDefault();dialog.close();};
      pick('.rr-deep').onclick=e=>{
        e.preventDefault();
        dialog.close();
        const section=document.getElementById(item.deep);
        if (section.hidden) document.querySelector('#filters button')?.click();
        section.style.scrollMarginTop='80px';
        location.hash=item.deep;
        section.scrollIntoView();
      };
    }
    dialog.showModal();
    choose(mode);
    dialog.scrollTop=0;
  }
  pick('.rr-close').onclick=()=>dialog.close();
  pick('.rr-star').onclick=()=>{
    const ok=toggle(active.href);
    mark();
    status(ok ? '' : '存储不可用，收藏仅在本页有效。');
  };
  function saveNote() {
    const saved=update(active.href,{note:pick('textarea').value.trim()});
    dirty=false;
    status(saved ? '笔记已保存在本地。' : '存储不可用，请复制笔记并另行保存。');
  }
  pick('.rr-save').onclick=saveNote;
  pick('textarea').oninput=()=>{dirty=true; status('关闭窗口时自动保存。');};
  window.addEventListener('pagehide',()=>{if (dirty) saveNote();});
  dialog.addEventListener('close',()=>{
    if (dirty) saveNote();
    window.dispatchEvent(new Event('reviewclose'));
  });
  window.Reading={record,records,starred,toggle,clearHistory,update,open,byHref};
  if (!current || self!==top) return;

  const key=current.href;
  const tools=document.createElement('button');
  tools.type='button';
  tools.className='rr-tools';
  tools.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h9m6 10v6H4V4m4 12 1-4L19 2l3 3-10 10-4 1Z"/></svg><span>笔记</span>';
  tools.title='阅读笔记和收藏';
  tools.setAttribute('aria-label',tools.title);
  tools.onclick=()=>open(current,'notes');
  const progress=document.createElement('div');
  progress.className='rr-progress';
  progress.setAttribute('aria-hidden','true');
  document.body.append(tools,progress);
  const quick=document.createElement('button');
  quick.type='button';
  quick.className='rr-quick';
  quick.textContent='1 分钟速读';
  quick.onclick=()=>open(current);
  const back=document.querySelector('a[href="../../index.html"]');
  back.after(quick);
  const height=()=>Math.max(document.documentElement.scrollHeight-innerHeight,0);
  let pending=false, timer;
  const before=record(key);
  function flush() {
    if (!pending) return;
    pending=false;
    const value=height() ? percent(scrollY/height()*100) : 0;
    const reached=value>=99.5 ? 100 : Math.floor(value);
    update(key,{position:value, progress:Math.max(record(key).progress,reached)});
  }
  function scroll() {
    progress.style.width=(height() ? percent(scrollY/height()*100) : 0)+'%';
    pending=true;
    clearTimeout(timer);
    timer=setTimeout(flush,280);
  }
  window.addEventListener('scroll',scroll,{passive:true});
  window.addEventListener('pagehide',flush);
  document.addEventListener('visibilitychange',()=>{if (document.hidden) flush();});
  update(key,{});
  const p=new URL(location.href).searchParams;
  if (p.has('resume') && !location.hash) {
    window.addEventListener('load',()=>{
      const target=height()*before.position/100;
      window.scrollTo({top:target,behavior:'instant'});
      scroll();
    },{once:true});
  }
  if (p.has('brief')) open(current);
})();
