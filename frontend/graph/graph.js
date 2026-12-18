if(!topics.length){
  document.querySelector('main').innerHTML='<h1>暂无学习专题</h1><a href="../topology/index.html">查看全部归档关系 →</a>'
}else{
const allSteps=topics.flatMap(t=>t.steps)
function drawEdges(){
  const box=el('tree').getBoundingClientRect()
  const edge=(source,target,color)=>{
    const a=source.getBoundingClientRect(), b=target.getBoundingClientRect()
    const x=a.right-box.left,y=a.top+a.height/2-box.top
    const u=b.left-box.left,v=b.top+b.height/2-box.top,m=(x+u)/2
    return `<path d="M${x} ${y} C${m} ${y} ${m} ${v} ${u} ${v}" stroke="${color}" stroke-width="2" fill="none"/>`
  }
  let lines=''
  for(const group of document.querySelectorAll('.group')){
    const branch=group.querySelector('.branch')
    const color=getComputedStyle(branch).color
    lines+=edge(el('root'),branch,color)
    for(const leaf of group.querySelectorAll('.node')) lines+=edge(branch,leaf,leaf.hasAttribute('aria-current')?color:'#a7bbdb')
  }
  el('tree').querySelector('svg').innerHTML=lines
}
function renderGraph(){
  const key=location.hash.slice(1)
  if(key==='detail') return
  const topic=findTopic(key)
  const selected=topic.steps.find(s=>s.article.id===key)||topic.steps[0]
  const a=selected.article
  switcher(topic)
  el('route').href='../paths/index.html#'+topic.id
  el('root').innerHTML=`${topic.name}<small>${topic.steps.length} 篇解读</small>`
  el('groups').innerHTML=topic.groups.map(g=>`<div class="group"><div class="branch">${g.label}</div><div class="nodes">${g.steps.map(s=>
    `<a class="node" href="#${s.article.id}" ${selected===s?'aria-current="true"':''}>${s.short}</a>`).join('')}</div></div>`).join('')
  const related=(s,why)=>`<a class="related" href="#${s.article.id}"><strong>${s.short} →</strong><p>${why}</p></a>`
  const peers=topic.steps.filter(s=>s!==selected&&s.label===selected.label)
  const peerReason=s=>comparisons.find(([a,b])=>
    (a===selected.short&&b===s.short)||(b===selected.short&&a===s.short)
  )?.[2]||selected.question
  const links=bridges.flatMap(([left,right,why])=>{
    const other=left===selected.short?right:right===selected.short?left:null
    const s=allSteps.find(step=>step.short===other)
    return s?[related(s,why)]:[]
  })
  el('detail').innerHTML=`<span class="badge">${selected.label} · ${escapeText(a.topic)}</span>
    <h2>${escapeText(a.title)}</h2><p>${escapeText(a.summary)}</p>
    <div class="actions"><a class="primary" href="../${escapeText(a.href)}">阅读解读 ↗</a><a href="../topology/index.html#${a.id}">查看全部关联</a><a href="../paths/index.html#${a.id}">在路线中定位</a></div>
    <h3>对读建议</h3>${peers.map(s=>related(s,peerReason(s))).join('')}${links.join('')}<button id="back-map">↑ 返回图谱</button>`
  el('back-map').onclick=()=>{
    const node=document.querySelector('.node[aria-current]')
    node.focus({preventScroll:true})
    el('map').scrollIntoView({block:'center'})
  }
  drawEdges()
}
function showDetails(){
  el('detail').focus({preventScroll:true})
  const panel=el('detail')
  const bounds=panel.getBoundingClientRect()
  if(bounds.top<0||bounds.bottom>innerHeight){
    panel.scrollIntoView({block:bounds.height>innerHeight?'start':'nearest'})
  }
}
el('map').querySelector('a').onclick=e=>{e.preventDefault();showDetails()}
document.querySelector('main').addEventListener('click',e=>{
  const a=e.target.closest('.node,.related')
  if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
  e.preventDefault()
  if(a.hash!==location.hash)history.pushState(null,'',a.hash)
  renderGraph()
  showDetails()
})
function revealSelection(){
  if(!allSteps.some(s=>'#'+s.article.id===location.hash))return
  const selected=document.querySelector('.node[aria-current]')
  selected.scrollIntoView({block:'nearest'})
  if(matchMedia('(max-width:980px)').matches)showDetails()
}
window.addEventListener('hashchange',()=>{
  renderGraph()
  revealSelection()
})
window.addEventListener('DOMContentLoaded',revealSelection)
if(location.hash==='#detail')history.replaceState(null,'','#agents')
renderGraph()
new ResizeObserver(drawEdges).observe(el('tree'))
}
