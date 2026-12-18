(()=>{
  const el=id=>document.getElementById(id)
  const entries=Array.from(document.querySelectorAll('#timeline article'))
  const years=Array.from(document.querySelectorAll('.year'))
  const collapse=s=>s.normalize('NFKC').toLowerCase().replace(/[\s_‐‑–—-]+/g,'')
  const records=entries.map(item=>({
    item,type:item.dataset.type,topic:item.dataset.topic,year:item.closest('.year').dataset.year,
    terms:collapse(item.id+' '+[...item.children].filter(e=>e.tagName!=='DETAILS').map(e=>e.textContent).join(' ')+item.querySelector('.links a[target]').href)
  }))
  const params=new URL(location.href).searchParams
  const types={'':'全部',papers:'论文',reports:'技术报告',posts:'技术博文',x:'X 原帖'}
  const periods=[['','全部时期'],['early','2012 及以前'],['neural','2013 – 2016'],['pretrain','2017 – 2021'],['expand','2022 – 2024'],['recent','2025 至今']]
  const period=y=>y<2013?'early':y<2017?'neural':y<2022?'pretrain':y<2025?'expand':'recent'
  const isEra=value=>periods.some(([id])=>id===value)||years.some(section=>section.dataset.year===value)
  let type=Object.hasOwn(types,params.get('type'))?params.get('type'):''
  let era=isEra(params.get('era'))?params.get('era'):''
  const query=el('query'),topic=el('topic'),order=el('order')
  for(const name of new Set(records.map(r=>r.topic))) topic.add(new Option(name,name))
  if([...topic.options].some(o=>o.value===params.get('topic'))) topic.value=params.get('topic')
  if(params.get('order')==='desc') order.value='desc'
  query.value=params.get('q')||''
  function button(parent,key,label,action){
    const b=document.createElement('button')
    b.dataset.value=key;b.textContent=label;b.onclick=action
    el(parent).append(b)
    return b
  }
  for(const [key,label] of Object.entries(types)) button('types',key,label,()=>{type=key;render(true)})
  for(const [key,label] of periods) button('periods',key,label,()=>{era=key;render(true)})
  for(const section of years){
    const year=section.dataset.year
    button('years',year,year,()=>{era=year;render(true);el('toolbar').scrollIntoView()})
  }
  function render(clearHash=false){
    const terms=query.value.trim().split(/\s+/).map(collapse)
    const counts=Object.fromEntries(Object.keys(types).map(key=>[key,0]))
    const available=new Set()
    let found=0
    for(const r of records){
      const matches=(!topic.value||topic.value===r.topic)&&terms.every(t=>r.terms.includes(t))
      const inPeriod=!era||era===r.year||era===period(r.year)
      if(matches&&inPeriod){counts[r.type]++;counts['']++}
      const ok=matches&&(!type||type===r.type)
      if(ok)available.add(r.year)
      r.item.hidden=!ok||!inPeriod
      if(!r.item.hidden)found++
    }
    for(const b of el('types').children){
      const key=b.dataset.value
      b.textContent=types[key]+' '+counts[key]
      b.setAttribute('aria-pressed',key===type)
    }
    for(const b of [...el('periods').children,...el('years').children]){
      b.setAttribute('aria-pressed',b.dataset.value===era)
      if(b.parentElement.id==='years') b.hidden=!available.has(b.dataset.value)
    }
    for(const row of years) row.hidden=!row.querySelector('article:not([hidden])')
    el('empty').hidden=found>0
    el('result').textContent='显示 '+found+' / '+records.length+' 份资料'
    const url=new URL(location.href)
    for(const [key,value] of Object.entries({type,topic:topic.value,era,q:query.value.trim(),order:order.value==='asc'?'':order.value})){
      if(value)url.searchParams.set(key,value)
      else url.searchParams.delete(key)
    }
    if(clearHash)url.hash=''
    try{history.replaceState(null,'',url)}catch{}
  }
  function arrange(){
    const desc=order.value==='desc'
    const sorted=desc?[...years].reverse():years
    for(const row of sorted){
      const box=row.querySelector('div')
      const list=[...box.children].sort((a,b)=>a.querySelector('time').textContent.localeCompare(b.querySelector('time').textContent))
      box.append(...(desc?list.reverse():list))
    }
    el('timeline').append(...sorted)
  }
  function clear(){
    type=era=query.value=topic.value=''
    order.value='asc';arrange()
  }
  query.oninput=topic.onchange=()=>render(true)
  order.onchange=()=>{arrange();render(true)}
  el('reset').onclick=()=>{clear();render(true);query.focus()}
  function reveal(){
    const row=el(location.hash.slice(1))
    if(!row?.matches('article'))return
    if(row.hidden){clear();render()}
    row.scrollIntoView({block:'start'})
  }
  window.addEventListener('hashchange',reveal)
  el('timeline').addEventListener('click',event=>{
    const link=event.target.closest('a[href^="#"]')
    if(link && el(link.hash.slice(1))?.hidden){clear();render(true)}
  })
  el('eras').hidden=el('toolbar').hidden=false
  arrange();render();reveal()
})()
