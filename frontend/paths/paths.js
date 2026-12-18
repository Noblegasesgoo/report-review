if(!topics.length){
  document.querySelector('main').innerHTML='<h1>暂无学习专题</h1><a href="../topology/index.html">查看全部归档关系 →</a>'
}else{
const storageKey='report-review:paths:v1'
let transient=false, current, done=new Set()
function warn(){
  transient=true
  el('note').hidden=true
  el('notice').textContent='浏览器无法保存进度，本次勾选仅在当前页面有效。'
}
function restore(){
  if(transient)return
  try{
    const saved=JSON.parse(localStorage.getItem(storageKey)||'[]')
    if(Array.isArray(saved))done=new Set(saved)
  }catch{warn()}
}
function persist(){
  try{localStorage.setItem(storageKey,JSON.stringify([...done]))}catch{warn()}
  update()
}
function update(){
  const remaining=current.steps.filter(s=>!done.has(s.article.id))
  const n=current.steps.length, count=n-remaining.length
  el('status').textContent=`已完成 ${count} / ${n} 步`
  el('fill').style.width=(count/n*100)+'%'
  el('reset').disabled=!count
  const next=el('next')
  next.textContent=remaining.length?(count?'继续学习':'开始学习')+' →':'全部完成 · 回顾第一步'
  next.href='#'+(remaining[0]||current.steps[0]).article.id
  for(const box of el('steps').querySelectorAll('input')){
    box.checked=done.has(box.value)
    box.closest('.step').classList.toggle('done',box.checked)
    box.nextElementSibling.textContent=box.checked?'已完成':'标记完成'
  }
}
function readings(){
  let data
  try{data=JSON.parse(localStorage.getItem('report-review:reading'))}catch{return}
  current.steps.forEach(({article},i)=>{
    const progress=data?.[article.href]?.progress
    el('read'+i).textContent=progress>0&&progress<=100?'已读 '+Math.round(progress)+'%':''
  })
}
function showPath(){
  const key=location.hash.slice(1)
  current=findTopic(key)
  switcher(current)
  el('graph').href='../graph/index.html#'+current.id
  el('name').textContent=current.name
  el('count').textContent=`${current.groups.length} 个阶段 · ${current.steps.length} 步`
  el('objective').textContent=current.goal
  el('exercise').textContent=current.exercise
  let i=0
  el('steps').innerHTML=current.groups.map((g,index)=>`
    <section class="stage">
      <h2><span>0${index+1}</span>${g.label}</h2><p>${g.question}</p>
      ${g.steps.map(({article:a,task})=>{
        const title=escapeText(a.title)
        return `<article class="panel step ${key===a.id?'target':''}" tabindex="-1">
          <div class="row"><h3><a href="../${escapeText(a.href)}">${++i}. ${title}</a></h3>
          <label><input type="checkbox" value="${a.id}" aria-label="完成练习 · ${title}"><span></span></label></div>
          <p>${task}</p>
          <div class="actions"><a href="../${escapeText(a.href)}">阅读解读 →</a><a href="../graph/index.html#${a.id}">图谱关联</a><small id="read${i-1}"></small></div>
        </article>`
      }).join('')}
    </section>`).join('')
  readings()
  update()
  focusStep()
}
function focusStep(){
  const target=document.querySelector('.step.target')
  if(target){
    target.focus({preventScroll:true})
    target.scrollIntoView({block:'center'})
  }
}
el('steps').onchange=e=>{
  restore()
  if(e.target.checked)done.add(e.target.value)
  else done.delete(e.target.value)
  persist()
}
el('reset').onclick=()=>{
  if(!confirm(`清除「${current.name}」的练习进度？其他路线和文章阅读记录会保留。`))return
  restore()
  current.steps.forEach(s=>done.delete(s.article.id))
  persist()
}
el('next').onclick=e=>{
  if(location.hash===el('next').hash){e.preventDefault();focusStep()}
}
el('back-goal').onclick=()=>{
  el('next').focus({preventScroll:true})
  el('goal').scrollIntoView({block:'center'})
}
window.addEventListener('DOMContentLoaded',focusStep)
window.addEventListener('hashchange',showPath)
for(const event of ['storage','pageshow','focus'])window.addEventListener(event,()=>{restore();update();readings()})
restore()
showPath()
}
