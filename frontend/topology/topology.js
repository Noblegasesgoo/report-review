(() => {
  'use strict'
  const $ = id => document.getElementById(id)
  const stage = $('stage')
  const graph = window.ARCHIVE_GRAPH
  if (!graph?.nodes?.length) {
    $('empty').hidden = false
    $('empty').textContent = '暂时无法加载网络数据，请刷新页面重试。'
    return
  }
  const types = {papers:'论文', x:'X', reports:'报告', news:'新闻',posts:'博文'}
  const nodes = new Map(graph.nodes.map(n=>[n.id,n]))
  const edges = graph.edges.filter(e=>nodes.has(e.from)&&nodes.has(e.to))
  const pair = e => [nodes.get(e.from).type,nodes.get(e.to).type]
  const crossEdge = e => pair(e).includes('papers') && pair(e).includes('x')
  const peer = (e,id) => e.from===id ? e.to : e.from
  const touches = (e,id) => e.from===id || e.to===id
  const esc = str => String(str??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  const external = url => /^https?:\/\//i.test(url)
  const link = (url,label) => {
    if(!url)return ''
    if(external(url))return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`
    if(!/^[\w-]+\//.test(url))return ''
    return `<a href="../${esc(url)}">${label} →</a>`
  }
  function fromHash(){
    try{return nodes.get(decodeURIComponent(location.hash.slice(1)))}catch{return null}
  }
  const collection=$('collection')
  let selected,radar,cross,focus
  function readLocation(){
    const params=new URLSearchParams(location.search)
    const view=params.get('view')
    collection.value=[...collection.options].some(o=>o.value===view)?view:'all'
    selected=fromHash()?.id
    const scope=nodes.get(selected)?.scope
    radar=scope==='radar'||params.get('radar')==='1'
    cross=params.get('cross')==='1'
    focus=params.has('focus')?params.get('focus')==='1':scope==='history'
  }
  readLocation()
  function include(n){
    if(n.scope==='radar')return radar
    const s=collection.value
    if(s==='all'||s===n.scope)return true
    if(n.scope!=='history')return false
    const y=Number(n.date.slice(0,4))
    return s===(y<2013?'early':y<2017?'neural':y<2022?'pretrain':y<2025?'expand':'recent')
  }
  let base=[], visible=[], relations=[], points=new Map(), neighbors=[]
  let scale=1, tx=0, ty=0, cellWidth=0
  const mobile=()=>matchMedia('(max-width:980px)').matches
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
  const names={
    'papers/rltr':'RLTR','papers/cfg-diffusion-distillation':'CFG 蒸馏',
    'papers/reward-model-memory':'奖励模型','papers/answer-first-dllm':'先答后想',
    'papers/sample-more-reflect-less':'采样与反思','papers/agentic-distillation':'长程规划',
    'papers/cot-unfaithfulness':'思维链','papers/touch-vla':'指尖触觉',
    'papers/evidence-attribution':'证据归因','papers/reasoning-on-demand':'RoD',
    'x/always-on-agents':'唤醒智能体','x/autoresearch':'autoresearch','reports/kimi-k3':'Kimi K3'
  }
  const short=n=>names[n.id]||anchors[n.id.slice(8)]||(n.scope==='history'?(n.title.match(/GPT[- .]?\d[.0-9]*|DeepSeek[- ]?[a-z0-9]+|Llama[- ]?[0-9.]*|Transformer|BERT|Gemini|Claude|ChatGPT|Qwen[0-9.]*|InstructGPT/i)?.[0] || n.title.split(/[:：]/)[0]):'')||n.title.replace(/^AI 行业周报.*/,'行业周报').replace(/^https?:\/\//,'').replace(/^(项目更新|引用原帖|原帖|引用)\s*[·：:]\s*/,'')
  function filter(){
    const pool=graph.nodes.filter(include)
    const allowed=new Set(pool.map(n=>n.id))
    const links=edges.filter(e=>allowed.has(e.from)&&allowed.has(e.to)&&(!cross||crossEdge(e)))
    const active=new Set(links.flatMap(e=>[e.from,e.to]))
    base=cross?pool.filter(n=>active.has(n.id)):pool
    if(!base.some(n=>n.id===selected)){
      const score=n=>links.reduce((sum,e)=>sum+(touches(e,n.id)?1+3*Number(crossEdge(e)):0),0)
      const posts=base.filter(n=>n.type==='x')
      selected=(posts.length?posts:[...base]).sort((a,b)=>score(b)-score(a))[0]?.id
      focus=false
    }
    neighbors=links.filter(e=>touches(e,selected)).sort((a,b)=>Number(a.inferred)-Number(b.inferred)||Number(crossEdge(b))-Number(crossEdge(a)))
    const ids=new Set([selected,...neighbors.map(e=>peer(e,selected))])
    visible=focus?base.filter(n=>ids.has(n.id)):base
    relations=focus?links.filter(e=>ids.has(e.from)&&ids.has(e.to)):links
    $('archive').setAttribute('aria-pressed',!cross&&!radar&&collection.value==='all')
    $('cross').setAttribute('aria-pressed',cross)
    $('radar').setAttribute('aria-pressed',radar)
    $('radar').textContent=(radar?'✓ ':'＋ ')+'雷达候选'
    $('count').textContent=`${visible.length} 节点 · ${relations.length} 连线`
    $('empty').hidden=visible.length>0
    $('empty').textContent='没有符合条件的关系，试试加入雷达候选。'
    $('locate').disabled=!visible.length
  }
  // Use a deterministic spring layout for large collections. Only nearby
  // points repel each other, so separate research branches can form clusters.
  function networkLayout(w,h){
    const n=visible.length, unit=Math.sqrt(w*h/n)
    const pad=Math.min(24,unit*.68)
    const radius=Math.max(2.2,Math.min(6,unit*.145))
    const vertices=visible.map((node,i)=>{
      const t=i*2.399963, r=Math.sqrt((i+.5)/n)*.44
      const p={id:node.id,x:w*(.5+r*Math.cos(t)),y:h*(.5+r*Math.sin(t)),dx:0,dy:0,degree:0}
      points.set(node.id,p)
      return p
    })
    const links=relations.map(e=>{
      const a=points.get(e.from), b=points.get(e.to)
      a.degree++; b.degree++
      return [a,b,e.inferred?.55:1]
    })
    const steps=n>500?66:112, reach=unit*2.4
    for(let tick=0;tick<steps;tick++){
      const heat=1-tick/steps, max=unit*(.04+.48*heat)
      for(const [a,b,weight] of links){
        const x=a.x-b.x,y=a.y-b.y,d=Math.hypot(x,y)||.01
        const force=(1-unit*1.07/d)*.10*weight*heat
        a.dx-=x*force; b.dx+=x*force
        a.dy-=y*force; b.dy+=y*force
      }
      const bins=new Map(),stride=Math.ceil(w/reach)+3
      for(const p of vertices){
        const key=Math.floor(p.x/reach)+stride*Math.floor(p.y/reach)
        for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
          const bin=bins.get(key+i*stride+j)
          if(!bin)continue
          for(const q of bin){
            const x=p.x-q.x,y=p.y-q.y,d=Math.sqrt(x*x+y*y)||.01
            if(d>reach)continue
            const force=(reach-d)/d*.022*(unit/d)*heat+Math.max(unit*.5-d,0)*.38/d
            p.dx+=x*force;q.dx-=x*force;p.dy+=y*force;q.dy-=y*force
          }
        }
        if(!bins.has(key))bins.set(key,[])
        bins.get(key).push(p)
      }
      for(const p of vertices){
        const damp=.74/Math.max(1,Math.sqrt(p.degree)*.7)
        p.dx=(p.dx+(w/2-p.x)*.0017*heat)*damp
        p.dy=(p.dy+(h/2-p.y)*.0017*heat)*damp
        p.x=clamp(p.x+clamp(p.dx,-max,max),pad,w-pad)
        p.y=clamp(p.y+clamp(p.dy,-max,max),pad,h-pad)
      }
    }
    for(const [axis,size] of [['x',w],['y',h]]){
      const lo=Math.min(...vertices.map(p=>p[axis])),hi=Math.max(...vertices.map(p=>p[axis]))
      for(const p of vertices)p[axis]=pad+(p[axis]-lo)*(size-2*pad)/(hi-lo||1)
    }
    for(const p of vertices)p.size=radius*(1.5+Math.min(1.5,p.degree*.24))
  }
  const anchors={
    'shannon-communication-1948':'Shannon','transformer-2017':'Transformer','bert-2018':'BERT',
    'gpt3-2020':'GPT-3','instructgpt':'InstructGPT','cot':'CoT','chatgpt':'ChatGPT',
    'deepseek-r1':'DeepSeek-R1','llama':'LLaMA','deepseek-v3':'DeepSeek-V3',
    'rag-2020':'RAG','gpt4':'GPT-4','lora-2021':'LoRA','react':'ReAct',
    'flashattention':'FlashAttention','qwen3':'Qwen3','kimi-k2':'Kimi K2','gpt63-astra':'GPT-6.3',
    'clip-2021':'CLIP','mmlu-2020':'MMLU','llm-os':'LLM OS','word2vec-2013':'word2vec',
    'webgpt-2021':'WebGPT','vllm':'vLLM','chinchilla':'Chinchilla','self-consistency':'Self-Consistency'
  }
  let labels=[],labelScale=1
  function labelNetwork(){
    if(!labels.length)return
    const z=Math.min(scale,4), used=[],width=stage.clientWidth,height=stage.clientHeight
    $('world').style.setProperty('--shrink',1/z)
    const target=Math.floor(width*height/14000*Math.pow(z,1.48))
    for(const {el,p,priority} of labels){
      el.classList.remove('named','above')
      if(used.length>=target&&priority<100)continue
      const half=Math.min(62,el.textContent.length*4.8+9)/z
      const x=clamp(p.x,half+4/z,width-half-4/z)
      for(const side of [1,-1]){
        const y=p.y+side*(p.size/2+12/z)
        if(y<10/z||y>height-10/z)continue
        if(used.some(b=>Math.abs(b.y-y)<26/z&&Math.abs(b.x-x)<b.half+half+10/z))continue
        used.push({x,y,half})
        el.style.setProperty('--shift',(x-p.x)+'px')
        el.classList.add('named')
        if(side===-1)el.classList.add('above')
        break
      }
    }
  }
  // A staggered grid guarantees disjoint labels. Swap slots to shorten related
  // edges, with a stronger pull for explicit and cross-source relationships.
  function layout(){
    const w=stage.clientWidth,h=stage.clientHeight,n=visible.length
    points=new Map()
    labels=[]
    const network=n>65||(w<500&&n>36)
    $('world').classList.toggle('network',network)
    if(!n)return
    if(network){
      cellWidth=16
      $('world').classList.remove('compact','dense')
      networkLayout(w,h);return
    }
    const cols=Math.min(n,Math.max(1,Math.round(Math.sqrt(n*w/h*.65))))
    const rows=Math.ceil(n/cols)
    const dx=w/(cols+.16),dy=h/rows
    cellWidth=Math.min(184,dx-5)
    const slots=visible.map((_,i)=>{
      const r=Math.floor(i/cols),c=i%cols,count=Math.min(n-r*cols,cols)
      return {x:w/2+(c-(count-1)/2+(count===cols&&cols>1?(r%2?.075:-.075):0))*dx,
        y:(r+.5+.11*Math.sin(i*5.35))*dy}
    })
    const adjacency=new Map(visible.map(n=>[n.id,[]]))
    for(const e of relations){
      const weight=(e.inferred?1:2)*(crossEdge(e)?1.5:1)
      adjacency.get(e.from).push([e.to,weight])
      adjacency.get(e.to).push([e.from,weight])
    }
    const ids=visible.map(n=>n.id)
    ids.forEach((id,i)=>points.set(id,slots[i]))
    function cost(id,p,skip){
      let value=0
      for(const [other,weight] of adjacency.get(id)){
        if(other===skip)continue
        const q=points.get(other)
        value+=weight*((p.x-q.x)**2+(p.y-q.y)**2)
      }
      return value
    }
    for(let round=0;round<(n>150?2:5)&&n<=350;round++){
      let changed=false
      for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
        const a=ids[i],b=ids[j],p=points.get(a),q=points.get(b)
        if(cost(a,q,b)+cost(b,p,a)+1<cost(a,p,b)+cost(b,q,a)){
          points.set(a,q);points.set(b,p);changed=true
        }
      }
      if(!changed)break
    }
    // Include dense candidate sets without drawing unreadably small text.
    $('world').classList.toggle('compact',dx<102||dy<49)
    $('world').classList.toggle('dense',dx<63||dy<32)
    for(const p of points.values())p.height=Math.min(32,dy*.69)
  }
  // Pick the shallowest curve that clears intervening labels. This avoids
  // making a long connection look like several shorter connections.
  function curve(a,b){
    let best=Infinity, control
    const w=stage.clientWidth,h=stage.clientHeight
    for(const bend of [.07,-.07,.2,-.2,.35,-.35,.56,-.56]){
      const x=(a.x+b.x)/2+(a.y-b.y)*bend,y=(a.y+b.y)/2+(b.x-a.x)*bend
      let score=0
      for(let i=1;i<16;i++){
        const t=i/16,s=1-t,px=s*s*a.x+2*s*t*x+t*t*b.x,py=s*s*a.y+2*s*t*y+t*t*b.y
        if(px<3||py<3||px>w-3||py>h-3)score+=10
        for(const p of points.values()){
          if(p!==a&&p!==b&&Math.abs(px-p.x)<p.width/2+3&&Math.abs(py-p.y)<p.height/2+3)score++
        }
        if(score>=best)break
      }
      if(score<best){control={x,y};best=score}
      if(!score)break
    }
    return control
  }
  function paint(){
    const network=$('world').classList.contains('network')
    const close=new Set(neighbors.map(e=>peer(e,selected)))
    $('vertices').innerHTML=visible.map(n=>{
      const p=points.get(n.id),active=n.id===selected
      const title=types[n.type]+' · '+n.title+(n.scope==='radar'?' · 雷达候选':'')
      const style=network?`width:${p.size}px;height:${p.size}px`:`max-width:${cellWidth}px;max-height:${p.height}px`
      return `<button type="button" class="vertex ${n.type} ${close.has(n.id)?'near':''} ${n.scope==='radar'?'candidate':''}" data-id="${esc(n.id)}" aria-label="${esc(title)}" title="${esc(title)}" aria-pressed="${active}" tabindex="${active?0:-1}" style="left:${p.x}px;top:${p.y}px;${style}"><span>${esc(short(n))}</span></button>`
    }).join('')
    if(network){
      labels=Array.from($('vertices').children,el=>{
        const id=el.dataset.id,p=points.get(id)
        const priority=id===selected?999:close.has(id)?100:anchors[id.slice(8)]?50:names[id]?15:0
        return {el,p,priority:priority+p.degree}
      }).sort((a,b)=>b.priority-a.priority)
      labelNetwork()
    }else for(const btn of $('vertices').children)points.get(btn.dataset.id).width=btn.offsetWidth
    const lines=[...relations].sort((a,b)=>Number(touches(a,selected))-Number(touches(b,selected)))
    $('edges').innerHTML=lines.map(e=>{
      const a=points.get(e.from),b=points.get(e.to),hot=touches(e,selected)
      const {x,y}=network || (!hot && lines.length>135) ? {x:(a.x+b.x)/2,y:(a.y+b.y)/2} : curve(a,b)
      const color=hot?(crossEdge(e)?'#7746d5':'#245bef'):'#6383b4'
      return `<path d="M${a.x} ${a.y} Q${x} ${y} ${b.x} ${b.y}" fill="none" stroke="${color}" stroke-opacity="${hot?.94:network?.34:.39}" stroke-width="${hot?2.3:1.25}" ${e.inferred?'stroke-dasharray="5 4"':''}/>`
    }).join('')
  }
  function describe(){
    const n=nodes.get(selected)
    if(!n){$('info').innerHTML='<p>请调整筛选条件。</p>';return}
    const candidate=n.scope==='radar'
    const other=neighbors.map(e=>{
      const m=nodes.get(peer(e,n.id))
      return `<button class="rel" data-id="${esc(m.id)}"><span class="${e.inferred?'dashed':'solid'}">${e.inferred?'主题推测':'已标注'} · ${esc(e.kind)}</span>
        <strong>${types[m.type]} · ${esc(m.title)} →</strong><p>${esc(e.reason)}</p></button>`
    }).join('')
    $('info').innerHTML=`<div class="row"><span class="badge ${n.type}">${types[n.type]} · ${candidate?'雷达候选':n.scope==='history'?'发展史':'正式归档'}</span><small>${esc(n.date)}</small><button id="return">↑ 看图</button></div>
      <h2>${esc(n.title)}</h2><p>${esc(n.summary)}</p>
      ${[...new Set([n.topic,...(n.tags||[])])].filter(Boolean).map(t=>`<span class="tag">${esc(t)}</span>`).join('')}
      <div class="row actions">${n.reviewHref?link(n.reviewHref,'阅读解读'):''}${link(n.href,candidate?n.type==='x'?'查看原帖':'查看原文':n.scope==='history'?'定位时间线':'阅读解读')}${n.source&&n.source!==n.href?link(n.source,n.type==='x'?'原帖':n.type==='papers'?'论文':'原文'):''}
      ${n.article&&n.article!==n.href&&n.article!==n.source?link(n.article,'佐证文章'):''}
      ${candidate?'':'<a href="../explore/index.html?from='+encodeURIComponent(n.id)+'">从这里找关联 →</a>'}
      <button id="focus"  aria-pressed="${focus}">${focus?'退出聚焦':'聚焦邻居'}</button></div>
      <h3>直接关联 · ${neighbors.length}</h3>
      <small>${neighbors.length?'虚线仅表示主题相近，不代表引用。':'当前范围没有直接连线。'}</small><div id="neighbors">${other}</div>`
  }
  function transform(){
    const w=stage.clientWidth,h=stage.clientHeight
    tx=clamp(tx,w*(.25-scale),w*.75)
    ty=clamp(ty,h*(.25-scale),h*.75)
    // Keep the enlarged text near 16 screen pixels so zooming reveals more of each title.
    const compact=$('world').classList.contains('compact')
    $('world').classList.toggle('enlarged',scale>1.25)
    $('world').style.setProperty('--label-size',Math.min(compact?11:13,16/scale)+'px')
    $('world').style.transform=`translate(${tx}px,${ty}px) scale(${scale})`
    $('scale').textContent=Math.round(scale*100)+'%'
    if(labelScale!==scale){labelNetwork();labelScale=scale}
  }
  function zoom(factor,x=stage.clientWidth/2,y=stage.clientHeight/2){
    const next=clamp(scale*factor,.65,6)
    tx=x-(x-tx)*next/scale;ty=y-(y-ty)*next/scale
    scale=next
    transform()
  }
  function locate(always=false){
    const p=points.get(selected)
    if(!p)return
    const w=stage.clientWidth,h=stage.clientHeight,x=p.x*scale+tx,y=p.y*scale+ty
    if(always||x<cellWidth*scale/2||x>w-cellWidth*scale/2||y<20*scale||y>h-20*scale){
      tx=w/2-p.x*scale;ty=h/2-p.y*scale
      transform()
    }
  }
  function redraw(){
    scale=1;tx=ty=0
    layout();paint();transform()
  }
  function update(newLayout=true,historyMode='replaceState'){
    filter()
    if(newLayout)redraw()
    else{paint();locate()}
    describe()
    if(historyMode){
      const url=new URL(location.href)
      if(collection.value==='all')url.searchParams.delete('view')
      else url.searchParams.set('view',collection.value)
      for(const [name,on] of Object.entries({cross,radar})){
        if(on)url.searchParams.set(name,'1')
        else url.searchParams.delete(name)
      }
      if(focus)url.searchParams.set('focus','1')
      else if(nodes.get(selected)?.scope==='history')url.searchParams.set('focus','0')
      else url.searchParams.delete('focus')
      url.hash=selected||''
      try{history[historyMode](null,'',url)}catch{}
    }
  }
  function closeSearch(){
    $('results').hidden=true
    $('query').value=''
  }
  function showInfo(){
    $('info').focus({preventScroll:true})
    $('info').scrollIntoView({block:'start'})
  }
  function choose(id,details=true){
    if(!nodes.has(id))return
    selected=id
    closeSearch()
    update(focus,'pushState')
    if(details&&mobile())showInfo()
  }
  function returnToMap(){
    stage.scrollIntoView({block:'center'})
    stage.focus({preventScroll:true})
  }
  collection.onchange=()=>{cross=focus=radar=false;closeSearch();update()}
  $('archive').onclick=()=>{collection.value='all';cross=radar=focus=false;closeSearch();update()}
  $('cross').onclick=()=>{cross=!cross;focus=false;closeSearch();update()}
  $('radar').onclick=()=>{radar=!radar;focus=false;closeSearch();update()}
  $('reset').onclick=()=>{collection.value='all';cross=radar=focus=false;selected=null;closeSearch();update()}
  $('minus').onclick=()=>zoom(.8)
  $('plus').onclick=()=>zoom(1.25)
  $('locate').onclick=()=>{locate(true);returnToMap()}
  $('info').onclick=e=>{
    const btn=e.target.closest('button')
    if(!btn)return
    if(btn.id==='focus'){focus=!focus;update();returnToMap()}
    else if(btn.id==='return')returnToMap()
    else if(btn.dataset.id)choose(btn.dataset.id)
  }
  function search(){
    const norm=s=>s.toLowerCase().replace(/[ -]+/g,'')
    const q=norm($('query').value.trim())
    const results=$('results')
    results.hidden=!q
    const matches=base.filter(n=>norm([n.id,n.title,n.question,n.topic,n.date,n.source,...(n.tags||[])].join(' ')).includes(q))
    results.innerHTML=matches.map(n=>`<button data-id="${esc(n.id)}">${types[n.type]}${n.scope==='radar'?' · 候选':''} · ${esc(n.title)}</button>`).join('')||'<p>没有匹配结果。可调整筛选或加入雷达候选。</p>'
  }
  $('query').oninput=search
  $('query').onfocus=search
  $('results').onclick=e=>{
    if(e.target.dataset.id){
      choose(e.target.dataset.id)
      if(!mobile())returnToMap()
    }
  }
  document.querySelector('.search').onkeydown=e=>{
    if(e.isComposing)return
    const results=$('results')
    if(e.key==='Escape'){closeSearch();$('query').focus()}
    if(results.hidden)return
    if(e.key==='Enter'&&e.target===$('query'))results.firstElementChild?.click()
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault()
      const next=e.target===$('query')?results.querySelector('button'):e.key==='ArrowDown'?e.target.nextElementSibling:e.target.previousElementSibling
      ;(next||$('query')).focus()
    }
  }
  document.addEventListener('focusin',e=>{if(!e.target.closest('.search'))$('results').hidden=true})
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('.search'))$('results').hidden=true})
  stage.onkeydown=e=>{
    if(!points.size)return
    if(e.key==='+'||e.key==='=')zoom(1.25)
    else if(e.key==='-')zoom(.8)
    else if(e.key==='0')redraw()
    else if(e.key==='Enter'||e.key===' ')showInfo()
    else if(e.key.startsWith('Arrow')){
      const p=points.get(selected),horizontal=['ArrowLeft','ArrowRight'].includes(e.key)
      const sign=['ArrowUp','ArrowLeft'].includes(e.key)?-1:1
      let best=Infinity,next
      for(const [id,q] of points){
        const along=(horizontal?q.x-p.x:q.y-p.y)*sign
        const across=Math.abs(horizontal?q.y-p.y:q.x-p.x)
        if(along>2&&along+across*2<best){best=along+across*2;next=id}
      }
      if(next){choose(next,false);stage.focus({preventScroll:true})}
    }else return
    e.preventDefault()
  }
  stage.addEventListener('wheel',e=>{
    e.preventDefault()
    const r=stage.getBoundingClientRect()
    zoom(Math.exp(-e.deltaY*.0018),e.clientX-r.left,e.clientY-r.top)
  },{passive:false})
  const pointers=new Map()
  let pressed=null,dragged=false,tap=null
  stage.onpointerdown=e=>{
    if(e.button!==0)return
    tap=null
    if(!pointers.size){
      pressed=e.target.closest('.vertex')?.dataset.id
      dragged=false
    }else dragged=true
    pointers.set(e.pointerId,e)
    stage.setPointerCapture(e.pointerId)
  }
  stage.onpointermove=e=>{
    const before=pointers.get(e.pointerId)
    if(!before)return
    const dx=e.clientX-before.clientX,dy=e.clientY-before.clientY
    if(!dragged&&Math.hypot(dx,dy)<5)return
    dragged=true
    if(pointers.size===1){tx+=dx;ty+=dy;transform()}
    else{
      const other=[...pointers.values()].find(p=>p.pointerId!==e.pointerId)
      const distance=p=>Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY)
      const r=stage.getBoundingClientRect()
      zoom(distance(e)/Math.max(1,distance(before)),other.clientX-r.left,other.clientY-r.top)
    }
    pointers.set(e.pointerId,e)
  }
  stage.onpointerup=e=>{
    // Wait for the browser's click before moving the page. On touch screens
    // scrolling on pointerup would send that click to a different button.
    if(pointers.delete(e.pointerId)&&!dragged&&pressed)tap=pressed
  }
  stage.onpointercancel=stage.onlostpointercapture=e=>pointers.delete(e.pointerId)
  stage.onclick=e=>{
    const id=e.detail?tap:e.target.closest('.vertex')?.dataset.id
    tap=null
    if(id)choose(id)
  }
  window.addEventListener('popstate',()=>{readLocation();update(true,null)})
  update(true,null)
  new ResizeObserver(redraw).observe(stage)
})()
