window.showChallenge=({$,params,graph,meta,esc,sync,tidy},tasks)=>{
  const exercise=$('exercise')
  if(exercise.dataset.ready)return
  if(!tasks.length){exercise.textContent='暂无可用实验。';return}
  exercise.dataset.ready='true'
  const {dayNumber,daily,grade}=ExploreEngine
  const storage='report-review:challenges-v1'
  const day=dayNumber(new Date())
  const today=daily(tasks,day)
  const deep=params.get('id')
  const requested=tasks.find(t=>t.articles.includes(deep))
  const bank=new Map(tasks.map(t=>[t.key,t]))
  const startSet=requested&&!(params.get('set')==='today'&&today.includes(requested))?'all':'today'
  let mode,stats={},pending,current
  function read(){
    try{
      const data=JSON.parse(localStorage.getItem(storage)||'{}')
      if(data&&typeof data==='object')stats=Object.fromEntries(tasks.filter(t=>typeof data[t.key]?.correct==='boolean').map(t=>[t.key,data[t.key]]))
    }catch{$('practice-note').textContent='本地存储不可用，成绩只在当前页面保留。'}
  }
  read()
  const source=t=>graph.byId.get(t.articles.find(id=>id===deep)||t.articles.find(id=>id==='history/'+t.key)||t.articles[0])
  const missed=()=>tasks.filter(t=>stats[t.key]?.correct===false)
  const done=t=>stats[t.key]?.correct&&(mode!=='today'||stats[t.key].day===day)
  function status(){
    for(const b of $('sets').querySelectorAll('button')){
      b.setAttribute('aria-pressed',b.dataset.set===mode)
      if(b.dataset.set==='missed')b.textContent='错题回练 · '+missed().length
    }
    $('record').textContent='今日已答对 '+today.filter(t=>stats[t.key]?.day===day&&stats[t.key].correct).length+' / '+today.length+'　·　共答对 '+tasks.filter(t=>stats[t.key]?.correct).length+' / '+tasks.length
  }
  function list(){
    const query=tidy($('task-search').value)
    const matches=pending.filter(t=>tidy([t.title,t.question,t.key,...t.articles.flatMap(id=>{
      const a=graph.byId.get(id)
      return [a.title,a.original,a.topic,a.arxiv]
    })].join(' ')).includes(query))
    $('tasks').innerHTML=matches.map(t=>{
      const mark=done(t)?'✓':stats[t.key]?.correct===false?'↻':''
      const label=mark==='✓'?'答对':mark?'待回练':'未作答'
      return `<button data-task="${t.key}" aria-pressed="${current===t}"><span>${esc(t.title)}</span><b aria-label="${label}">${mark}</b></button>`
    }).join('')||'<p>没有匹配的实验。</p>'
  }
  function chart(step,label){
    return `<div class="out"><h3>${label} · ${esc(step.value)}</h3>
    ${step.bars.map(([name,width,value])=>`<div class="meter"><span>${esc(name)}</span>
      <div><i style="width:${width}%"></i></div><b>${esc(value)}</b></div>`).join('')}
    <p>${esc(step.text)}</p></div>`
  }
  function answer(t,i){
    const correct=i===t.answer
    const verdict=correct?'答对了':'这次没有命中目标'
    stats[t.key]=grade(stats[t.key],correct,day)
    try{localStorage.setItem(storage,JSON.stringify(stats))}
    catch{$('practice-note').textContent='本地存储不可用，成绩只在当前页面保留。'}
    status()
    list()
    $('guess').disabled=$('submit').disabled=$('decrease').disabled=$('increase').disabled=true
    $('result').innerHTML=`<h3 class="${correct?'pass':'miss'}">${verdict}${correct?' ✓':'，已加入错题回练'}</h3>
      <div class="outcomes">${chart(t.steps[i],'你的选择')}${correct?'':chart(t.steps[t.answer],'参考答案')}</div>
      <div class="actions"><button id="again">再试一次</button><button id="continue" class="primary">下一题 →</button></div>`
    $('again').onclick=()=>pick(t,true)
    const idx=pending.indexOf(t)
    const after=pending.slice(idx+1).concat(pending.slice(0,idx))
    const next=after.find(q=>mode==='missed'?stats[q.key]?.correct===false:!done(q))
    if(!next)$('continue').textContent=mode==='today'&&missed().length?'去回练 →':mode==='all'?'查看题库':'更多实验 →'
    $('continue').onclick=()=>{
      if(next)pick(next,true)
      else open(mode==='today'&&missed().length?'missed':'all')
    }
    $('result').focus({preventScroll:true})
    $('result').scrollIntoView({block:'nearest'})
  }
  // Only the first open receives an article. Retries and other tasks use their own defaults.
  function entryStep(task){
    if(!task||params.getAll('id').length!==1||params.getAll('step').length!==1)return
    const value=params.get('step')
    if(/^(0|[1-9]\d*)$/.test(value)&&Number(value)<task.steps.length)return Number(value)
  }
  function pick(t,focus=false,entry){
    current=t
    list()
    const a=source(t)
    const last=t.steps.length-1
    const initial=entry??(t.initial===t.answer?(t.initial+Math.ceil(last/2))%(last+1):t.initial)
    $('question').innerHTML=`<small>${esc(a.topic)}　/　${esc(t.title)}</small>
      <h2>${esc(t.question)}</h2><p>${esc(t.intro)}</p>
      <form id="guess-form">
        <div class="spread"><label for="guess">${esc(t.label)}</label><output for="guess" id="selected"></output></div>
        <div class="range"><button type="button" id="decrease" aria-label="降低一档">−</button>
          <input type="range" id="guess" min="0" max="${last}" value="${initial}">
          <button type="button" id="increase" aria-label="提高一档">＋</button></div>
        <div class="actions"><button class="primary" id="submit">提交验证</button>
        <button type="button" id="tip" aria-controls="hint" aria-expanded="false">给我提示</button></div>
        <p id="hint" hidden>${esc(t.hint)}</p>
      </form>
      <div id="result" role="status" tabindex="-1"></div>
      <aside>${meta(a)}<a href="../${a.href}#experiment">回到解读实验 · ${esc(a.title)} →</a></aside>`
    const dial=$('guess')
    function update(){
      const step=t.steps[dial.valueAsNumber]
      sync({view:'challenge',id:a.id,set:mode==='today'?'today':'',
        step:entry===undefined?undefined:String(dial.valueAsNumber)})
      $('selected').value=step.value
      dial.setAttribute('aria-valuetext',step.value)
      $('decrease').disabled=dial.valueAsNumber===0
      $('increase').disabled=dial.valueAsNumber===last
    }
    $('decrease').onclick=()=>{dial.stepDown();update()}
    $('increase').onclick=()=>{dial.stepUp();update()}
    dial.oninput=update
    $('tip').onclick=()=>{
      const hint=$('hint')
      hint.hidden=!hint.hidden
      $('tip').setAttribute('aria-expanded',!hint.hidden)
      $('tip').textContent=hint.hidden?'给我提示':'收起提示'
    }
    $('guess-form').onsubmit=e=>{
      e.preventDefault()
      if(!dial.disabled)answer(t,dial.valueAsNumber)
    }
    update()
    if(focus){
      $('question').focus({preventScroll:true})
      $('question').scrollIntoView({block:'nearest'})
    }
    const chosen=$('tasks').querySelector('[aria-pressed=true]')
    if(chosen)$('tasks').scrollTop=chosen.offsetTop-40
  }
  function open(set,task){
    mode=set
    pending=set==='today'?today:set==='missed'?missed():tasks
    status()
    if(!pending.length){
      exercise.innerHTML='<div class="panel empty">目前没有待回练的实验。<button id="practice">去题库选题 →</button></div>'
      $('practice').onclick=()=>open('all')
      sync({view:'challenge'})
      return
    }
    exercise.innerHTML=`<div class="split"><div class="panel chooser">
      <h2>${set==='today'?'今日三题':set==='missed'?'错题回练':'实验题库'}</h2>
      <input type="search" id="task-search" placeholder="搜索实验或关联解读" aria-label="搜索实验或关联解读" ${pending.length>5?'':'hidden'}>
      <div id="tasks"></div>
    </div><div class="panel" id="question" tabindex="-1"></div></div>`
    $('task-search').oninput=list
    $('tasks').onclick=e=>{
      const b=e.target.closest('button[data-task]')
      if(b)pick(bank.get(b.dataset.task),true)
    }
    pick(task||pending.find(t=>!done(t))||pending[0],false,entryStep(task))
  }
  $('sets').onclick=e=>{if(e.target.dataset.set)open(e.target.dataset.set)}
  window.addEventListener('storage',e=>{
    if(e.key===storage||!e.key){
      read()
      status()
      if($('tasks'))list()
    }
  })
  open(startSet,requested)
}
