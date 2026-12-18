window.showTrail=({$,params,types,esc,short,articles,graph,sync,tidy,meta,links})=>{
  const {byId,route}=graph
  const examples=[
    ['RAG → MCP','rag-2020','mcp'],
    ['Transformer → Vibe Coding','transformer-2017','vibe-coding'],
    ['思维链 → DeepSeek-R1','cot','deepseek-r1'],
    ['香农 → Transformer','shannon-communication-1948','transformer-2017']
  ].map(([name,start,end])=>[name,'history/'+start,'history/'+end])
    .filter(([,start,end])=>byId.has(start)&&byId.has(end))
  if(articles.length<2){$('trail').textContent='需要至少两篇上架解读才能探索路径。';return}
  const get=k=>byId.has(params.get(k))?params.get(k):null
  let start=get('from')||examples[0]?.[1]||articles[0].id
  let end=get('to')||examples[0]?.[2]||articles.at(-1).id
  if(start===end)end=articles.find(a=>a.id!==start).id
  let skip=get('skip'),path=[],editing
  const picker=$('picker')
  const search=articles.map(a=>({a,name:tidy(short(a)),text:tidy([a.id,a.title,a.original,a.date,a.topic,a.arxiv,...a.tags].join(' '))}))
  $('type').append(new Option('全部类型',''),...Object.entries(types).map(([id,name])=>new Option(name,id)))
  function results(){
    const words=$('query').value.trim().split(/\s+/).map(tidy),type=$('type').value
    const opposite=editing==='from'?end:start
    const stars=$('saved-only').checked?Reading.starred():null
    const found=search.filter(({a,text,name})=>a.id!==opposite&&(!type||type===a.type)
      &&(!stars||stars.has(a.href))&&words.every(w=>text.includes(w)||name.includes(w)))
    if(words[0])found.sort((a,b)=>Number(b.name.startsWith(words[0]))-Number(a.name.startsWith(words[0])))
    $('hits').innerHTML=found.map(({a})=>`<button value="${a.id}">${meta(a)}<strong>${esc(a.title)}</strong>${a.original?'<small>'+esc(a.original)+'</small>':''}</button>`).join('')||'<p>没有找到其他解读，请更改筛选条件。</p>'
    $('hits').scrollTop=0
  }
  $('query').oninput=$('type').onchange=$('saved-only').onchange=results
  $('query').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('hits').querySelector('button')?.click()}
  for(const side of ['from','to']){
    $(side).onclick=()=>{
      editing=side
      $('picker-title').textContent=side==='from'?'选择起点':'选择终点'
      $('query').value=$('type').value=''
      $('saved-only').checked=false
      results()
      picker.showModal()
      $('query').focus()
    }
  }
  $('hits').onclick=e=>{
    const btn=e.target.closest('button')
    if(!btn)return
    if(editing==='from')start=btn.value
    else end=btn.value
    picker.close()
    skip=null
    draw()
  }
  $('examples').innerHTML=examples.map(([name],i)=>`<button value="${i}">${name}</button>`).join('')
  $('examples').onclick=e=>{
    if(e.target.tagName!=='BUTTON')return
    const pair=examples[e.target.value]
    start=pair[1]
    end=pair[2]
    skip=null
    draw()
  }
  $('swap').onclick=()=>{[start,end]=[end,start];draw()}
  const compactType={...types,x:'X',posts:'博文',reports:'报告',news:'新闻'}
  const endpoint=(a,label)=>`<span>${label} · ${a.date.slice(0,4)} · ${compactType[a.type]}</span><strong>${esc(short(a))}</strong><i aria-hidden="true">⌄</i>`
  const why=e=>`<div class="reason"><b>${esc(e.kind)}</b>${esc(e.reason)}</div>`
  function select(i,scroll=true){
    const {item:a,edge}=path[i]
    const buttons=$('route-line').querySelectorAll('button')
    for(const btn of buttons)btn.setAttribute('aria-pressed',Number(btn.value)===i)
    if(scroll){
      const box=$('route-scroll')
      box.scrollLeft=buttons[i].offsetLeft-box.clientWidth/2
    }
    const detail=$('station')
    const next=path[i+1]
    detail.innerHTML=`<div class="spread">
        <div class="step-count"><strong>${i+1} / ${path.length}</strong>${meta(a)}</div>
        <div class="stepper"><button id="back" aria-label="上一篇" ${i?'':'disabled'}>←</button><button id="forward" aria-label="下一篇" ${next?'':'disabled'}>→</button></div>
      </div>
      <div class="evidence"><div>
        <h2><a href="../${a.href}">${esc(a.title)}</a></h2>
        <small>${esc(a.original)}</small>
        <p>${esc(a.summary)}</p>${links(a)}</div>
        <aside><h3>${edge?'与上一篇的联系':'与下一篇的联系'}</h3>
        <button id="neighbor" class="plain">${esc(short(edge?path[i-1].item:next.item))} ↗</button>
        ${why(edge||next.edge)}
        ${i&&next?'<button id="avoid">绕过这篇，重新找路</button>':''}</aside>
      </div>`
    $('back').onclick=()=>move(i-1,'back')
    $('forward').onclick=()=>move(i+1,'forward')
    $('neighbor').onclick=()=>move(edge?i-1:i+1,'neighbor')
    if($('avoid'))$('avoid').onclick=()=>{skip=a.id;draw();$('restore')?.focus({preventScroll:true})}
    sync({from:start,to:end,skip,at:i?a.id:''})
  }
  function move(i,id){
    select(i)
    const target=$(id).disabled?$(id==='back'?'forward':'back'):$(id)
    target.focus({preventScroll:true})
  }
  $('route-line').onclick=e=>{
    const btn=e.target.closest('button')
    if(btn)select(Number(btn.value),false)
  }
  // Keep labels readable on small screens. The SVG and the controls use the same grid.
  function draw(selected){
    const base=route(start,end)
    if(!base.slice(1,-1).some(v=>v.item.id===skip))skip=null
    path=skip?route(start,end,skip):base
    $('from').innerHTML=endpoint(byId.get(start),'起点')
    $('to').innerHTML=endpoint(byId.get(end),'终点')
    Array.from($('examples').children).forEach((b,i)=>b.setAttribute('aria-pressed',examples[i][1]===start&&examples[i][2]===end))
    $('detour').hidden=!skip
    if(skip){
      $('detour').innerHTML=`<span>绕过《${esc(short(byId.get(skip)))}》后，${path.length?'路径从 '+base.length+' 篇变为 '+path.length+' 篇。':'现有标注中找不到另一条路径。'}</span><button id="restore">恢复原路径</button>`
      $('restore').onclick=()=>{const last=skip;skip=null;draw(last)}
    }
    $('sequence').hidden=$('save-route').hidden=$('route-scroll').hidden=!path.length
    $('route-scroll').scrollLeft=0
    if(!path.length){
      $('distance').textContent='没有连通的路径'
      $('station').textContent='可以更换起点、终点或恢复原路径。这里只使用站内已标注的关联。'
      sync({from:start,to:end,skip})
      return
    }
    $('distance').textContent=path.length+' 篇解读 · '+(path.length-1)+' 步关联'
    const line=$('route-line'),w=path.length*145
    line.style.setProperty('--size',path.length)
    line.classList.toggle('fit',path.length<=5)
    const pos=i=>[72.5+145*i,i%2?118:74]
    const curve=path.map((_,i)=>{
      const [x,y]=pos(i)
      return i?`C${x-75} ${pos(i-1)[1]} ${x-70} ${y} ${x} ${y}`:`M${x} ${y}`
    }).join(' ')
    line.innerHTML=`<svg viewBox="0 0 ${w} 192" preserveAspectRatio="none" aria-hidden="true"><path d="${curve}" fill="none" stroke="#63d7f4" stroke-width="2.6" vector-effect="non-scaling-stroke"/></svg>`+
      path.map(({item:a},i)=>`<button title="${esc(a.title)}" value="${i}" style="left:${(i+.5)/path.length*100}%;top:${pos(i)[1]}px">
        <b>${i+1}</b><span><strong>${esc(short(a))}</strong><small>${a.date.slice(0,4)} · ${compactType[a.type]}</small></span></button>`).join('')
    $('sequence').querySelector('ol').innerHTML=path.map(({edge,item:a})=>
      `<li>${edge?why(edge):''}<a href="../${a.href}">${esc(a.title)} →</a> ${meta(a)}</li>`).join('')
    select(Math.max(0,path.findIndex(p=>p.item.id===selected)))
  }
  $('save-route').onclick=()=>{
    const root=location.protocol==='file:'?'https://noblegasesgoo.github.io/report-review/':new URL('../',location.href)
    const rows=path.map(({item:a,edge},i)=>`## ${i+1}. ${a.title}\n\n${a.original||a.topic} · ${a.date}\n\n${edge?'与上一篇的联系（'+edge.kind+'）　'+edge.reason+'\n\n':''}${a.summary}\n\n[阅读解读](${new URL(a.href,root)})${a.source?' · [原始出处]('+a.source+')':''}`)
    const file=URL.createObjectURL(new Blob(['# 关联阅读清单\n\n'+rows.join('\n\n')+'\n'],{type:'text/markdown;charset=utf-8'}))
    const a=document.createElement('a')
    a.href=file;a.download='关联阅读清单.md';a.click()
    setTimeout(()=>URL.revokeObjectURL(file),10000)
  }
  draw(get('at'))
  if(get('from')&&!get('to'))$('to').click()
}
