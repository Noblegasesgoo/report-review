window.showReplay=({$,params,esc,types,graph,meta,links,sync})=>{
  const {frames,byId}=graph
  if(!frames.length){$('replay').textContent='模型史暂无条目。';return}
  const start=frames.findIndex(f=>f.year===Number(params.get('year')||2023))
  const peak=Math.max(...frames.map(f=>f.items.length))
  let frame,index,timer,preview=!params.has('year')
  $('time').max=frames.length-1
  frames.forEach((f,i)=>$('year-list').add(new Option(f.year+' 年',i)))
  function chart(){
    const w=frames.length*36, h=178
    const height=f=>Math.max(3,136*f.items.length/peak)
    const top=i=>h-height(frames[i])-4
    const center=i=>(i+.5)*36
    let arcs=''
    const columns=frames.map((f,i)=>{
      const related=frame.prior.get(f.year)||0
      if(related){
        const arch=Math.max(4,Math.min(top(i),top(index))-16-6*(index-i))
        arcs+=`<path d="M${center(i)} ${top(i)} Q${center(i)} ${arch} ${(center(i)+center(index))/2} ${arch} T${center(index)} ${top(index)}" stroke-width="${Math.min(4,1+Math.sqrt(related)*.6)}" vector-effect="non-scaling-stroke"/>`
      }
      const label=f.year+' 年 · 收录 '+f.items.length+' 篇'+(related?' · 与 '+frame.year+' 年有 '+related+' 条关联':'')
      return `<button class="year-bar ${i>index?'future':related?'tied':''}" aria-pressed="${i===index}" aria-label="${label}" title="${label}" value="${i}">
      <i style="height:${height(f)}px"></i><span>${f.year}</span></button>`
    }).join('')
    $('histogram').innerHTML=`<svg aria-hidden="true" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${arcs}</svg>`+columns
  }
  function pick(a){
    for(const btn of $('annual').children)btn.setAttribute('aria-pressed',btn.value===a.id)
    const peers=graph.links.get(a.id).map(({id,edge})=>({item:byId.get(id),edge}))
      .filter(({item})=>item.history&&Number(item.date.slice(0,4))<=frame.year)
      .sort((x,y)=>x.item.date.localeCompare(y.item.date))
    $('context').innerHTML=`${meta(a)}<h2>${esc(a.title)}</h2>
      <small>${esc(a.original)}</small><p>${esc(a.summary)}</p>${links(a)}
      <h3>截至 ${frame.year} 年的关联阅读 · ${peers.length}</h3>
      ${peers.map(({item,edge})=>`<div class="reason">
        <button class="plain" value="${item.id}">${item.date.slice(0,4)}　${esc(item.title)} ↗</button>
        <div><b>${esc(edge.kind)}</b>${esc(edge.reason)}</div></div>`).join('')||'<p>截至这一年，模型史中还没有与这篇解读直接相连的资料。</p>'}`
    sync({view:'replay',year:frame.year,at:a.id})
  }
  function show(i,id){
    index=i
    frame=frames[index]
    $('time').value=$('year-list').value=index
    $('time').setAttribute('aria-valuetext',frame.year+' 年')
    $('prev').disabled=!index
    $('next').disabled=index===frames.length-1
    $('year').textContent=frame.year
    $('added').textContent='当年 '+frame.items.length+' 篇 · 新增 '+frame.edges.length+' 条关联'
    $('cumulative').textContent='累计 '+frame.total+' 篇 · '+frame.edgeCount+' 条关联'
    $('timeline').href='../history/index.html?era='+frame.year
    $('annual-heading').textContent=frame.year+' 年的资料'
    chart()
    const items=frame.items
    $('annual').innerHTML=items.map(a=>`<button value="${a.id}"><small>${a.date} · ${types[a.type]}</small><strong>${esc(a.title)}</strong></button>`).join('')
    const target=items.find(a=>a.id===id)||items[0]
    pick(target)
    const active=$('annual').querySelector('[aria-pressed=true]')
    $('annual').scrollTop=active.offsetTop
    if(index===frames.length-1)pause()
  }
  function pause(){
    clearInterval(timer)
    timer=null
    $('play').textContent=preview?'▶ 从头':index===frames.length-1?'▶ 重播':'▶ 回放'
  }
  $('play').onclick=()=>{
    if(timer){pause();return}
    if(preview||index===frames.length-1)show(0)
    preview=false
    if(frames.length===1)return
    $('play').textContent='Ⅱ 暂停'
    timer=setInterval(()=>show(index+1),2600)
  }
  function seek(n,id){
    preview=false
    show(Number(n),id)
    pause()
  }
  $('prev').onclick=()=>seek(index-1)
  $('next').onclick=()=>seek(index+1)
  $('year-list').onchange=e=>seek(e.target.value)
  $('time').oninput=e=>seek(e.target.value)
  $('histogram').onclick=e=>{
    const btn=e.target.closest('button')
    if(!btn)return
    seek(btn.value)
    $('histogram').querySelector('[aria-pressed=true]').focus({preventScroll:true})
  }
  $('annual').onclick=e=>{
    const btn=e.target.closest('button')
    if(!btn)return
    preview=false
    pause()
    pick(byId.get(btn.value))
    if(matchMedia('(max-width:740px)').matches)$('context').scrollIntoView({block:'nearest'})
  }
  $('context').addEventListener('click',e=>{
    pause()
    const btn=e.target.closest('button[value]')
    if(!btn)return
    const a=byId.get(btn.value)
    seek(frames.findIndex(f=>f.year===Number(a.date.slice(0,4))),a.id)
    $('annual').querySelector('[aria-pressed=true]').focus({preventScroll:true})
  })
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
  window.addEventListener('pagehide',pause)
  $('share').addEventListener('click',pause)
  show(start<0?frames.length-1:start,params.get('at'))
  pause()
}
