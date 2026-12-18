'use strict';
(() => {
  const model = window.ArchiveModel;
  const radar = (window.RADAR?.items || []).map(r=>({...r,type:r.source==='arxiv'?'papers':r.source?.startsWith('x')?'x':'news'}));
  let handle, baseline, filename, pending = false;
  const $ = id => document.getElementById(id);
  const form = $('edit');
  const field = name => form.elements.namedItem(name);
  const types = {papers:'论文', reports:'技术报告', x:'X 解读', news:'资讯'};
  const tabs = [...document.querySelectorAll('[data-tab]')];
  const filters = ['search','type','topic','status'];
  const articleFields = ['title','type','topic','date','summary','body','source','arxiv'];
  let archive, index, current = 'articles', editing, dirty = false, busy = false;

  function node(tag, text, cls) {
    const el = document.createElement(tag);
    if (text != null) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  }
  function button(text, action) {
    const b = node('button', text);
    b.type = 'button';
    b.onclick = action;
    return b;
  }
  function link(title, href, external = false) {
    let url;
    try { url = new URL(href); } catch { return ''; }
    if (external ? url.protocol !== 'https:' : !['http:', 'https:'].includes(url.protocol)) return '';
    const a = node('a', title);
    a.href = url.href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    return a;
  }
  function options(select, pairs, empty) {
    const previous = select.value;
    const list = pairs.map(([value, label]) => new Option(label, value));
    if (empty) list.unshift(new Option(empty, ''));
    select.replaceChildren(...list);
    if (list.some(o => o.value === previous)) select.value = previous;
  }
  function notice(text, error = false) {
    $('notice').textContent = text;
    $('notice').hidden = !text;
    $('notice').classList.toggle('error', error);
  }
  function warning(text = '') {
    $('warning').hidden = !text;
    $('warning').textContent = text;
  }
  function state() {
    return {articles:archive.articles,relations:archive.relations};
  }
  function stats() {
    const [pub,priv]=model.partition(state());
    $('filename').textContent=filename;
    $('stats').textContent='公开 '+pub.articles.length+' 篇 · 未上架 '+priv.articles.length+' 篇'+(pending?' · 修改待导出':'');
    $('write').hidden=!handle;
    $('storage').textContent=handle?'可直接写回已选择的 archive.json。写回前会检查外部修改。':'下载公开归档后，用它替换项目中的 content/archive.json。';
  }
  function install(data) {
    archive={articles:data.articles,relations:data.relations,radar};
    index=new Map(data.articles.map(a=>[a.id,a]));
    $('topics').replaceChildren(...[...new Set(data.articles.map(a=>a.topic))].map(t=>new Option(t,t)));
    $('workspace').hidden=$('exports').hidden=$('create').hidden=false;
    $('intro').hidden=true;
    $('open').className='';
    tabs.forEach(b=>b.querySelector('span').textContent=archive[b.dataset.tab].length);
    stats();
    renderTab();
  }
  async function task(action) {
    if (busy) return;
    busy=true;
    document.querySelector('main').inert=true;
    try { await action(); }
    catch(e) {
      if(e.name!=='AbortError') notice(e.message||'文件操作失败，请重试。',true);
    } finally {
      document.querySelector('main').inert=false;
      busy=false;
    }
  }
  async function read(file,selected) {
    const text=await file.text();
    let data;
    try { data=JSON.parse(text); }
    catch { throw new Error('无法读取 JSON，请选择公开归档或完整的私有备份。'); }
    if(!Array.isArray(data?.articles)||!Array.isArray(data?.relations)) throw new Error('文件应包含文章和关系。');
    model.validate(data);
    const [,priv]=model.partition(data);
    if(pending && !confirm('导入会替换当前内存中的修改。已下载备份并确定继续？')) return;
    handle=file.name==='archive.json' && !priv.articles.length && !priv.relations.length ? selected : null;
    baseline=handle?text:null;
    filename=file.name;
    pending=false;
    current='articles';
    install(data);
    clear();
    notice('已导入 '+filename+'，文件内容仅在本机处理。');
  }
  $('open').onclick=()=>{
    if (!window.showOpenFilePicker) return $('file').click();
    task(async()=>{
      let selected;
      try {
        [selected]=await window.showOpenFilePicker({types:[{description:'内容归档',accept:{'application/json':['.json']}}]});
      } catch(e) {
        if(e.name!=='AbortError') $('file').click();
        return;
      }
      await read(await selected.getFile(),selected);
    });
  };
  $('file').onchange=()=>{
    const file=$('file').files[0];
    $('file').value='';
    if(file) task(()=>read(file,null));
  };
  const serialize=data=>JSON.stringify(data,null,2)+'\n';
  function download(privateCopy) {
    const [pub,priv]=model.partition(state());
    const name=privateCopy?'archive-private.json':'archive.json';
    const a=node('a');
    a.href=URL.createObjectURL(new Blob([serialize(privateCopy?state():pub)],{type:'application/json'}));
    a.download=name;
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),60000);
    if(privateCopy || !priv.articles.length) pending=false;
    stats();
    notice(privateCopy?'请确认私有备份已下载并保存在项目外，切勿提交。':
      '请确认下载完成，再用公开文件替换 content/archive.json。'+(priv.articles.length?'未上架文章不在公开文件中，请另存私有备份。':''));
  }
  $('backup').onclick=()=>download(true);
  $('download').onclick=()=>download(false);
  $('write').onclick=()=>task(async()=>{
    if (!handle) return;
    const [pub,priv]=model.partition(state());
    const text=serialize(pub);
    if (!confirm('将用 '+pub.articles.length+' 篇上架文章和 '+pub.relations.length+' 条关系覆盖已打开的 archive.json。'+
      (priv.articles.length?'另有 '+priv.articles.length+' 篇未上架文章将被排除，请确认已下载私有备份。':'')+'确定写回？')) return;
    if (await handle.requestPermission({mode:'readwrite'})!=='granted') throw new Error('没有写入权限，请下载公开归档。');
    async function check() {
      if(await (await handle.getFile()).text()!==baseline) throw new Error('检测到外部修改，已停止写回。请先下载私有备份，再导入最新版核对。');
    }
    await check();
    const stream=await handle.createWritable();
    try {
      await stream.write(text);
      await check();
      await stream.close();
    } catch(e) {
      await stream.abort().catch(()=>{});
      throw e;
    }
    baseline=text;
    if(!priv.articles.length) pending=false;
    stats();
    notice('已写回公开归档。'+(priv.articles.length?'未上架文章未写入，请保留私有备份。':''));
  });
  function preview(a) {
    const box=$('detail');
    box.replaceChildren(node('h2',a.title),node('p',[types[a.type],a.topic,a.date].join(' · ')),node('p',a.summary));
    if(a.source) box.append(link('查看原始来源 ↗',a.source,true));
    box.append(node('h3','三点速读'));
    for(const text of a.brief) box.append(node('p',text));
    box.append(node('h3',a.legacy?'附加编者按':'正文'),node('p',a.body||'暂无文字。'));
    if(a.legacy) box.append(node('p','原交互正文保存在独立页面中，此处只展示归档文字。'));
    const related=archive.relations.filter(r=>[r.from,r.to].includes(a.id));
    box.append(node('h3','手工关系 · '+related.length));
    for(const r of related) {
      const other=index.get(r.from===a.id?r.to:r.from);
      box.append(button(other.title,()=>preview(other)),node('p',r.kind+' · '+r.reason));
    }
    if(!$('preview').open) $('preview').showModal();
    box.scrollTop=0;
  }
  $('done').onclick=()=>$('preview').close();
  function clear() {
    for (const key of filters) $(key).value = '';
    renderList();
  }
  function renderTab() {
    const relations = current === 'relations';
    const articles = current === 'articles';
    tabs.forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===current));
    $('create').textContent = relations ? '＋ 新建关系' : '＋ 新建文章';
    $('create').disabled = relations && index.size<2;
    $('status').hidden = !articles;
    $('topic').hidden = relations;
    $('search').placeholder = relations ? '搜索文章或关联理由' : articles ? '搜索标题、标签、内容或 arXiv 编号' : '搜索雷达标题、来源或导读';
    $('hint').textContent = relations ? '同一对文章只保留一条手工关系。' : current==='radar' ? '带入后可修改，保存前不会写入文章库。' : '';
    const values = [...new Set(archive[current].map(v=>relations?v.kind:v.type).filter(Boolean))];
    options($('type'), values.map(t=>[t,relations?t:types[t]||t]), relations?'全部关系':'全部类型');
    const topics = [...new Set(archive[current].map(v=>v.topic).filter(Boolean))];
    options($('topic'), topics.map(t=>[t,t]), '全部主题');
    renderList();
  }
  function matchedArticle(radar) {
    return archive.articles.find(a => (radar.url && a.source===radar.url) || a.title===radar.title);
  }
  function row(item) {
    const el = node('article');
    const info = node('div'), actions = node('div',null,'line actions'), meta = node('div',null,'line meta');
    const badge = (value, cls='') => node('span',value,'pill '+cls);
    if (current==='relations') {
      const first = index.get(item.from), second = index.get(item.to);
      info.append(node('h3',(first?.title||item.from)+' ↔ '+(second?.title||item.to)),node('p',item.reason));
      meta.append(badge(item.kind));
      if (!first?.published || !second?.published) meta.append('包含未上架文章');
      actions.append(button('编辑关系',()=>openRelation(item)));
    } else {
      info.append(node('h3',item.title),node('p',item.summary || item.guide));
      meta.append(badge(types[item.type] || item.type),node('span',item.topic),node('time',item.date));
      if (current==='articles') {
        meta.prepend(item.published?badge('已上架','up'):badge('未上架','down'));
        if (item.legacy) meta.append(node('span','原交互文章'));
        for (const tag of item.tags || []) meta.append(node('span','#'+tag));
        actions.append(button('详情',()=>preview(item)));
        if (index.size>1) actions.append(button('连线',()=>openRelation(null,item.id)));
        actions.append(button('编辑',()=>openArticle(item)));
      } else {
        const saved = matchedArticle(item);
        if (item.url) actions.append(link('查看来源 ↗',item.url,true));
        if (saved) {
          meta.append(badge('已收录','up'));
          actions.append(button('编辑已有文章',()=>openArticle(saved)));
        } else actions.append(button('带入编辑',()=>openArticle(null,item)));
      }
    }
    info.append(meta);
    el.append(info,actions);
    return el;
  }
  function renderList() {
    const q=$('search').value.trim().toLowerCase(), status=$('status').value;
    const rows=archive[current].filter(item=>{
      const rel=current==='relations';
      if ($('type').value && $('type').value!==(rel?item.kind:item.type)) return false;
      if ($('topic').value && $('topic').value!==item.topic) return false;
      if (status && (status==='legacy'?!item.legacy:item.published!==(status==='up'))) return false;
      const fields=rel?[index.get(item.from)?.title,index.get(item.to)?.title]:[];
      return [...fields,...Object.values(item)].join(' ').toLowerCase().includes(q);
    });
    $('count').textContent='显示 '+rows.length+' / '+archive[current].length+' 项';
    const empty = archive[current].length?'没有匹配结果，试试清空筛选。':
      current==='radar'?'暂无雷达候选。可以直接新建文章。':
      current==='relations'?(index.size<2?'至少需要两篇文章才能建立关系。':'还没有手工关系，点击「新建关系」连接两篇文章。'):'还没有文章，点击「新建文章」开始。';
    $('items').replaceChildren(...(rows.length?rows.map(row):[node('div',empty,'empty')]));
  }
  tabs.forEach(b=>b.onclick=()=>{
    current=b.dataset.tab;
    for(const key of filters) $(key).value='';
    notice('');
    renderTab();
  });
  filters.forEach(key=>$(key).oninput=renderList);
  $('clear').onclick=clear;
  $('create').onclick=()=>current==='relations'?openRelation():openArticle();

  function pair(data,from,to) {
    return data.relations.find(r=>(r.from===from && r.to===to)||(r.from===to && r.to===from));
  }
  function section(id, visible) {
    $(id).hidden=!visible;
    $(id).disabled=!visible;
  }
  function start(mode, original) {
    form.reset();
    editing={mode,original};
    dirty=false;
    warning();
    $('remove').hidden=!original || original.legacy===true;
    const article=mode==='article';
    section('article',article);
    section('publish',article);
    section('relation',!article || (!original && index.size>0));
    $('from-label').hidden=article;
    field('from').disabled=article || !!original;
    field('to').disabled=!!original;
    field('to').required=!article;
    $('target').textContent=article?'连接已有文章（可选）':'另一篇文章';
    $('save').textContent=article?'保存文章':'保存关系';
  }
  function targets(from) {
    options(field('to'),archive.articles.filter(a=>a.id!==from).map(a=>[a.id,a.title]),'请选择文章');
    field('to').value='';
  }
  function displayPair() {
    const to=field('to').value;
    $('meaning').hidden=!to;
    field('reason').required=!!to;
    const found=editing.mode==='relation' && to && pair(archive,field('from').value,to);
    $('existing').textContent=found && !editing.original?'这两篇文章已经关联。保存会更新已有关系。':'';
    field('kind').value=found?.kind||'主题相关';
    field('reason').value=found?.reason||'';
  }
  field('from').onchange=()=>{ targets(field('from').value); displayPair(); };
  field('to').onchange=displayPair;
  function showEditor() {
    $('editor').showModal();
    document.querySelector('.scroll').scrollTop=0;
  }
  function openRelation(original=null, from='') {
    start('relation',original);
    $('heading').textContent=original?'编辑手工关系':'新建手工关系';
    options(field('from'),archive.articles.map(a=>[a.id,a.title]));
    field('from').value=original?.from||from||archive.articles[0].id;
    targets(field('from').value);
    field('to').value=original?.to||'';
    displayPair();
    showEditor();
  }
  function openArticle(original=null, radar=null) {
    start('article',original);
    $('heading').textContent=original?'编辑文章':radar?'从雷达新建文章':'新建文章';
    $('body-label').textContent=original?.legacy?'附加编者按（保留原交互正文）':'正文';
    const source=radar?.url||'';
    const arxiv=source.match(/^https:\/\/arxiv\.org\/(?:abs|pdf)\/(\d{4}\.\d{4,5})/)?.[1]||'';
    const values=original||{source,arxiv,title:radar?.title,topic:radar?.topic,summary:radar?.guide,date:radar?.date,
      type:types[radar?.type]?radar.type:arxiv?'papers':radar?'news':'papers'};
    options(field('type'),Object.entries(types));
    for (const key of articleFields) field(key).value=values[key]||'';
    field('type').disabled=!!original;
    updateType();
    field('tags').value=(values.tags||[]).join('，');
    for(let i=0;i<3;i++) field('brief'+(i+1)).value=values.brief?.[i]||'';
    field('published').checked=!!values.published;
    document.querySelector('details').open=false;
    targets('');
    displayPair();
    showEditor();
  }
  function updateType() {
    field('arxiv').parentElement.hidden=field('type').value!=='papers';
  }
  field('type').onchange=updateType;
  function payload() {
    const relation={to:field('to').value,kind:field('kind').value.trim()||'主题相关',reason:field('reason').value.trim()};
    if (editing.mode==='relation') return {from:field('from').value,...relation};
    const result={id:editing.original?.id||''};
    for(const key of articleFields) result[key]=field(key).value.trim();
    if(result.type!=='papers') result.arxiv='';
    result.tags=[...new Set(field('tags').value.split(/[,，、]/).map(t=>t.trim()).filter(Boolean))];
    result.brief=[1,2,3].map(i=>field('brief'+i).value.trim());
    result.published=field('published').checked;
    if (!result.id && relation.to) result.connect=relation;
    return result;
  }
  function setBusy(value) {
    busy=value;
    form.inert=value;
    $('save').textContent=value?'处理中…':editing.mode==='article'?'保存文章':'保存关系';
  }
  function write(remove=false) {
    if (busy) return;
    const article=editing.mode==='article';
    const data=payload();
    if (remove && !confirm(article?'从当前归档移除「'+editing.original.title+'」？相关手工关系将一并移除。':'删除这条手工关系？两篇文章会保留。')) return;
    if (!remove && article && (!data.title || !data.topic)) return warning('请填写标题和主题。');
    const body=remove?(article?{id:data.id}:{from:data.from,to:data.to}):data;
    setBusy(true);
    try {
      const next=model.change(state(),article?'articles':'relations',remove?'DELETE':'POST',body);
      pending=true;
      const created=article && !editing.original;
      if (created) current='articles';
      install(next);
      if (created) clear();
      dirty=false;
      $('editor').close();
      notice((remove?'已移除。':'修改已应用。')+' 当前仅保存在内存中，离开前请导出。');
    } catch(e) { warning(e.message+' 输入已保留。'); }
    finally { setBusy(false); }
  }
  form.oninput=()=>{dirty=true;};
  form.onsubmit=e=>{e.preventDefault();write();};
  $('remove').onclick=()=>write(true);
  function close() {
    if (!busy && (!dirty || confirm('放弃尚未保存的修改？'))) {
      dirty=false;
      $('editor').close();
    }
  }
  $('cancel').onclick=$('close').onclick=close;
  $('editor').oncancel=e=>{e.preventDefault();close();};
  window.addEventListener('beforeunload',e=>{
    if (dirty || busy || pending) { e.preventDefault();e.returnValue=''; }
  });
})();
