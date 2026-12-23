(() => {
  const $=id=>document.getElementById(id)
  const {classify,themes,labels,period,periodName,series,measure,project}=window.TrendEngine
  const scenarios=window.IndustryScenarios
  const data=window.TREND_DATA
  const rows=data.rows.map(a=>({...a,group:classify(a)}))
  const byId=new Map(rows.filter(row=>row.id).map(row=>[row.id,row]))
  const groups=Object.keys(themes)
  const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  const format=n=>n.toLocaleString('zh-CN',{maximumFractionDigits:2})
  const percent=p=>p===null?'暂无样本':p.toFixed(1)+'%'
  const params=new URLSearchParams(location.search)
  const oneOf=(value,options,initial)=>options.includes(value)?value:initial
  const latest=rows.find(a=>a.date.length===10)?.date||data.issued
  if(!latest){$('coverage').textContent='暂时没有可分析的资料。';return}
  const total=rows.filter(a=>a.type!=='radar').length
  $('coverage').textContent=`${data.issued?'收录更新至 '+data.issued+' · ':''}${total} 篇解读，另有 ${rows.length-total} 条去重后的雷达候选`
  let group=oneOf(params.get('topic'),groups,groups[0])
  let scale=oneOf(Number(params.get('scale')),[1,4,12],1)
  let months=oneOf(Number(params.get('months')),[6,12,24],12)
  let offset=0,selected=6,limit=6,values=[],forecast=null
  let focusItems=[],allItems=[],listTitle=''
  const scope=$('scope')
  scope.value=oneOf(params.get('source'),Array.from(scope.options,o=>o.value),'all')
  const maxOffset=()=>Math.ceil(Math.max(0,period(latest,scale)-Math.min(...rows.map(a=>period(a.date,scale)).filter(v=>v!==null))-5)/6)*6
  offset=oneOf(+params.get('back'),Array.from({length:1+maxOffset()/6},(_,i)=>i*6),0)
  if(params.has('col'))selected=oneOf(+params.get('col'),[1,2,3,4,5,6],6)
  $('topic').innerHTML=groups.map(k=>`<option value="${k}">${themes[k][0]}</option>`).join('')
  function sync(){
    const url=new URL(location.href)
    const options={topic:group,scale,source:scope.value,back:offset,col:selected,months,values:values.join(',')}
    for(const [key,val] of Object.entries(options))url.searchParams.set(key,val)
    history.replaceState(null,'',url)
  }
  function navButtons(id,key,value){
    for(const btn of $(id).children)btn.setAttribute('aria-pressed',String(Number(btn.dataset[key])===value))
  }
  function view(source=scope.value){
    const end=period(latest,scale)-offset
    return series(rows,scale,source,end)
  }
  function compareResearch(){
    if(!['all','expanded'].includes(scope.value))return ''
    const {cols}=view('research')
    const now=measure(cols[selected],group),prev=measure(cols[selected-1],group)
    if(!now.total)return '本期缺少论文和技术报告作为对照。'
    const prior=prev.total?`，上期为 ${percent(prev.percent)}`:''
    return `只看论文和技术报告，本期占 ${percent(now.percent)}（${now.count} / ${now.total}）${prior}。`
  }
  function drawMatrix(){
    const {cols,other}=view()
    const visible=cols.slice(1)
    const peak=Math.max(1,...visible.flatMap(c=>groups.map(k=>measure(c,k).percent||0)))
    $('prev').disabled=offset>=maxOffset()
    $('next').disabled=offset===0
    $('today').disabled=!offset&&selected===6
    navButtons('scale','scale',scale)
    const cell=(c,k,i)=>{
      const {count,total,percent:p}=measure(c,k)
      const size=100*Math.sqrt((p||0)/peak)
      const title=`${periodName(c.key,scale)} · ${themes[k][0]} · ${total?count+' / '+total+' 篇 · ':''}${percent(p)}`
      const focus=group===k&&i+1===selected
      return `<button class="dot ${count?'has-value':''} ${size<58?'small':''}" data-group="${k}" data-col="${i+1}" aria-label="${title}" title="${title}" aria-pressed="${focus}" style="--d:${size}">${total?count:'–'}</button>`
    }
    $('matrix').innerHTML=`<div class="line"><span>主题 / ${({1:'年',4:'季度',12:'月'})[scale]}</span>${visible.map(c=>`<span>${periodName(c.key,scale,true)}</span>`).join('')}</div>`+
      groups.map(k=>`<div class="line direction ${k===group?'current':''}" style="--color:${themes[k][1]}"><button class="row-label" data-group="${k}">${themes[k][0]}</button>${visible.map((c,i)=>cell(c,k,i)).join('')}</div>`).join('')+
      `<div class="line total"><span>当期样本</span>${visible.map(c=>`<span>${c.rows.length}</span>`).join('')}</div>`
    $('sample').textContent=`资料日期截至 ${latest}，末期可能不完整。占比仅反映本站选材。– 表示无样本。${other.length?'另有 '+other.length+' 条未分类资料未计入。':''}`
    const c=cols[selected],before=cols[selected-1]
    const current=measure(c,group),last=measure(before,group)
    const {count,total,percent:p}=current
    const name=periodName(c.key,scale),items=c.groups[group]
    const change=p!==null&&last.percent!==null?p-last.percent:null
    const delta=change===null?'缺少相邻时期样本，无法比较':Math.abs(change)<0.05?'占比与上期持平':
      `比上期${change>0?'增加':'减少'} ${Math.abs(change).toFixed(1)} 个百分点`
    const types=Object.entries(labels).map(([k,v])=>[v,items.filter(a=>a.type===k).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1])
    const compare=last.total?`${periodName(before.key,scale)} 占 ${percent(last.percent)}（${last.count} / ${last.total}）。`:''
    const note=!total?'这段时间缺少可归类的资料，试试扩大来源或切换到年度。':
      !count?'本期没有收录这个方向，不能据此判断行业是否停止研究。':
      Math.min(total,last.total||total)<10?'相邻样本偏少，增减一篇就可能明显改变占比。':
      change!==null&&change* (count-last.count)<0?'篇数和占比走向相反。比较时还要看当期样本总数。':
      types[0][1]===count?'样本只来自一种资料类型，仍需更多独立证据。':
      compareResearch()||`涉及 ${types.length} 类来源，${types[0][0]}占该方向样本的 ${percent(types[0][1]/count*100)}。`
    $('detail').innerHTML=`<div class="stamp">${name} · ${esc(scope.selectedOptions[0].textContent)}</div>
      <h3>${themes[group][0]}</h3><div class="number">${p===null?'—':percent(p)}</div><p class="count">${count} 篇 / 当期 ${total} 篇</p>
      <p class="change">${delta}</p><p>${compare}${note}</p>`+
      (types.length?`<p class="mix">${types.map(([kind,num])=>`${kind} <b>${num}</b>`).join('　')}</p>`:'')
    $('inspect').textContent=`查看 ${count} 篇资料`
    listTitle=`${name} · ${themes[group][0]} · ${scope.selectedOptions[0].textContent}`
    allItems=items
    const signals=window.TrendEngine.signals(items,before.groups[group],group)
    $('signal').hidden=!signals.length
    $('signal').innerHTML=signals.map((s,i)=>{
      const compare=last.count?`，上期 ${last.count} 篇中有 ${s.prior} 篇`:''
      return `<div><h3>${s.label}</h3><p>本期 ${count} 篇中有 ${s.rows.length} 篇涉及这一问题${compare}。</p>
        <p>${s.question}</p><a href="#sources" data-focus="${i}">查看这 ${s.rows.length} 篇</a></div>`
    }).join('')
    $('signal').onclick=e=>{
      const clue=signals[e.target.dataset.focus]
      if(clue)selectItems(clue.rows,clue.label)
    }
    selectItems(items)
  }
  function selectItems(items,label=''){
    limit=6
    focusItems=items
    $('list-info').textContent=listTitle+(label?' · '+label:'')+' · '+items.length+' 篇'
    $('clear').hidden=!label
    renderList(items)
  }
  function links(item){
    const source=item.source?`<a href="${esc(item.source)}" target="_blank" rel="noopener noreferrer">原文 ↗</a>`:''
    if(!item.href)return `<a href="${esc(item.source)}" target="_blank" rel="noopener noreferrer">${esc(item.title)} ↗</a>`
    return `<a href="../${esc(item.href)}">${esc(item.title)}</a>${source}`
  }
  function renderList(items){
    $('items').innerHTML=items.slice(0,limit).map(item=>`<li><time>${esc(item.date)}</time><span>${labels[item.type]}</span>${links(item)}</li>`).join('')
    $('more').hidden=limit>=items.length
    $('more').textContent=`显示更多 · 还剩 ${Math.max(0,items.length-limit)} 篇`
  }
  function refresh(){
    limit=6
    drawMatrix()
    sync()
  }
  $('clear').onclick=$('inspect').onclick=()=>selectItems(allItems)
  $('more').onclick=()=>{limit+=12;renderList(focusItems)}
  $('matrix').onclick=e=>{
    const btn=e.target.closest('button[data-group]')
    if(!btn)return
    const key=btn.dataset.group
    if(key!==group){group=key;loadCase()}
    if(btn.dataset.col)selected=Number(btn.dataset.col)
    refresh()
    $('matrix').querySelector(`[data-group="${key}"]`+(btn.dataset.col?`[data-col="${selected}"]`:'.row-label')).focus({preventScroll:true})
  }
  $('topic').onchange=()=>{group=$('topic').value;loadCase();refresh()}
  $('prev').onclick=()=>{offset+=6;refresh()}
  $('next').onclick=()=>{offset-=6;refresh()}
  $('today').onclick=()=>{offset=0;selected=6;refresh()}
  scope.onchange=refresh
  $('scale').onclick=e=>{
    if(!e.target.dataset.scale)return
    scale=+e.target.dataset.scale;offset=0;selected=6;refresh()
  }
  function loadCase(initial=[]){
    const model=scenarios[group]
    $('topic').value=group
    for(const field of ['headline','question','intro','unit','watch'])$(field).textContent=model[field]
    $('formula').textContent=model.formula+' m 表示从起点经过的月数。'
    $('legend').innerHTML=model.names.map(label=>`<span>${esc(label)}</span>`).join('')
    $('evidence').innerHTML=model.evidence.map(([slug,excerpt])=>{
      const article=byId.get('history/'+slug)
      return article?`<div><p>${esc(excerpt)}</p>${links(article)}</div>`:''
    }).join('')
    values=model.controls.map(([, ,min,max,step,start],i)=>{
      const n=initial[i]
      return n>=min&&n<=max&&Math.abs((n-min)/step-Math.round((n-min)/step))<1e-7?n:start
    })
    $('sliders').innerHTML=model.controls.map(([field,,min,max,step],i)=>`<label for="p${i}">${esc(field)}<output id="out${i}" for="p${i}"></output></label>
      <input type="range" id="p${i}" min="${min}" max="${max}" step="${step}" value="${values[i]}">`).join('')
    $('cursor').max=months
    $('cursor').value=months
    drawScenario()
  }
  function drawScenario(){
    navButtons('horizon','months',months)
    const model=scenarios[group]
    model.controls.forEach(([,unit],i)=>{
      const label=format(values[i])+' '+unit
      $('out'+i).textContent=label
      $('p'+i).setAttribute('aria-valuetext',label)
    })
    forecast=project(model,values,months)
    const {delta,crossing,points}=forecast
    const tied=Math.abs(delta)<1e-8
    const lead=model.names[delta>0?0:1]
    const flip=crossing<0?'':`两条曲线在第 ${crossing} 个月首次交换高低位置。`
    const diff=Math.abs(delta)<0.01?'不足 0.01':format(Math.abs(delta))
    const gapUnit=model.unit==='%'?'个百分点':model.unit
    $('result').textContent=`${months} 个月后，`+(tied?'两条曲线持平。':`${lead}${model.lower?'低':'高'} ${diff} ${gapUnit}。`)+flip
    $('interpretation').textContent=tied?'两种数值相同。可以微调一个假设，看结论是否反转。':model.outcomes[delta>0?0:1]
    $('table').innerHTML=`<table><thead><tr><th>月</th>${model.names.map(n=>`<th>${esc(n)}</th>`).join('')}</tr></thead>
      <tbody>${points.map((pair,m)=>`<tr><td>${m}</td><td>${format(pair[0])}</td><td>${format(pair[1])}</td></tr>`).join('')}</tbody></table>`
    drawPlot()
  }
  $('sliders').oninput=e=>{
    values[+e.target.id.slice(1)]=e.target.valueAsNumber
    drawScenario()
    sync()
  }
  $('reset').onclick=()=>{loadCase();sync()}
  $('horizon').onclick=e=>{
    if(!e.target.dataset.months)return
    months=+e.target.dataset.months
    $('cursor').max=months;$('cursor').value=months
    drawScenario();sync()
  }
  function drawPlot(){
    const model=scenarios[group],{points}=forecast
    const index=$('cursor').valueAsNumber
    const w=Math.max(260,Math.round($('curves').clientWidth)),h=230,left=54,right=w-18,base=h-30
    const max=Math.max(...points.flat())
    const unit=10**Math.floor(Math.log10(max/4))
    const tick=Math.ceil(max/4/unit)*unit
    const x=i=>left+i*(right-left)/months,y=n=>base-n/(tick*4)*(base-14)
    let svg=''
    for(let i=0;i<=4;i++){
      const t=y(i*tick)
      svg+=`<path d="M${left} ${t}H${right}" stroke="#dce6f1"/><text x="${left-8}" y="${t+4}" text-anchor="end">${format(i*tick)}</text>`
    }
    for(let i=0;i<=months;i+=months/(w<400?3:6))svg+=`<text x="${x(i)}" y="${h-6}" text-anchor="middle">${i===0?'起点':i+' 月'}</text>`
    svg+=`<path d="M${x(index)} 10V${base}" stroke="#8ca6ca" stroke-dasharray="3 4"/>`
    for(const [i,color] of ['#2357d5','#007c72'].entries()){
      const line=points.map((p,j)=>x(j)+','+y(p[i])).join(' ')
      svg+=`<polyline points="${line}" stroke="${color}" fill="none" stroke-width="3" stroke-linejoin="round" ${i?'stroke-dasharray="7 5"':''}/>
      <circle cx="${x(index)}" cy="${y(points[index][i])}" r="5" fill="${color}" stroke="white" stroke-width="2"/>`
    }
    $('curves').innerHTML=`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${svg}</svg>`
    $('curves').onclick=e=>{
      const pos=(e.clientX-$('curves').getBoundingClientRect().left-left)/(right-left)
      $('cursor').value=Math.round(pos*months);drawPlot()
    }
    $('month').textContent=index?'第 '+index+' 个月':'起点'
    $('reading').innerHTML=points[index].map((n,i)=>`<span>${esc(model.names[i])} <b>${format(n)}</b></span>`).join('')
  }
  $('cursor').oninput=drawPlot
  loadCase(params.get('values')?.split(',').map(Number))
  drawMatrix()
  if(window.ResizeObserver)new ResizeObserver(drawPlot).observe($('curves'))
})()
