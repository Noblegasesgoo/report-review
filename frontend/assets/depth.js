(() => {
  function element(parent,tag,content='',klass=''){
    const node=document.createElement(tag)
    node.className=klass
    node.textContent=content
    parent.append(node)
    return node
  }
  function button(parent,text,action){
    const b=element(parent,'button',text)
    b.type='button'
    b.onclick=action
    return b
  }
  // Keep presentation rules here. Article JSON supplies only the validated data.
  const fraction=(a,b)=>b?`${a}/${b}`:'无适用样本'
  const matrices={
    'history/claude-rust-shadow-replay':{
      title:'补齐门店说明后，哪些工单的输入完全匹配？',
      item:'工单',unit:'张',yes:'完整匹配',no:'仍有差异',
      summary:({added,lost,neither})=>`新增匹配 ${added} 张，转为不匹配 ${lost} 张，两次都不匹配 ${neither} 张。`
    },
    'history/codex-approval-reviewer':{
      title:'改版纠正了哪些审批卡的误判？',
      item:'审批卡',unit:'张',yes:'判对（包括正确拒绝）',no:'判错',
      summary:({added,lost,neither})=>`改版纠正 ${added} 张，新增误判 ${lost} 张，两版都判错 ${neither} 张。`
    },
    'history/rsibench-harness':{
      title:'两种检查合用，能查出多少份错表？',
      item:'错表',unit:'份',yes:'查出错误',no:'漏检',
      summary:({both,neither})=>`两种检查共同检出 ${both} 份，合用后仍漏检 ${neither} 份。`
    },
    'history/game-agent-requirements':{
      title:'最初通过的要求，到交付时保留了几项？',
      item:'要求',unit:'项',yes:'通过',no:'未通过',
      summary:({a,b,both,added,lost,n})=>`新增通过 ${added} 项，疑似回归 ${lost} 项。起点成功保留率为 ${fraction(both,a)}，交付失败中的疑似回归比例为 ${fraction(lost,n-b)}。`
    },
    'history/deeprsi-v11-rule-audit':{
      title:'换训练法后，哪些棋题能完整解出？',
      item:'棋题',unit:'道',yes:'两步全对',no:'至少错一步',
      summary:({a,b,added,lost})=>`原训练法完整解出 ${a} 道，新训练法完整解出 ${b} 道。新解出 ${added} 道，原本全对、现在出错的有 ${lost} 道。`
    },
    'history/sglang-h200-first-token':{
      title:'开关切换后，多少道题的对错发生了变化？',
      item:'数学题',unit:'道',yes:'答对',no:'答错',
      summary:({added,lost})=>`仅关闭组答对 ${lost} 道，仅开启组答对 ${added} 道。对错翻转 ${added+lost} 道，答对题数净变化（开启组减关闭组）为 ${added-lost} 道。`
    },
    'history/myned-voice-turn-benchmark':{
      title:'哪些录音可以配对计算时延差？',
      item:'录音',unit:'段',yes:'有效',no:'无效',
      summary:({both,added,lost})=>`交集为 ${both} 段录音，可配成 ${both} 组。仅一方有效的 ${added+lost} 段不能配对。`
    }
  }
  function matrix(box,{article,names,rows}){
    const {title,item,unit,yes,no,summary}=matrices[article]??{
      title:'哪些项目在两行中都打了勾？',item:'项目',unit:'项',yes:'选中',no:'未选中',
      summary:({a,b,both})=>`交集 ${both} 项，单行最多选中 ${Math.max(a,b)} 项。`
    }
    const state=rows.map(row=>row.slice())
    const n=rows[0].length
    element(box,'h4',title)
    element(box,'p',`每列对应一${unit}${item}。点击格子切换，✓ 表示${yes}，× 表示${no}。任一行打勾就计入并集。`)
    const grid=element(box,'div','','dp-grid')
    grid.style.setProperty('--tests',n)
    element(grid,'b',item)
    for(let j=0;j<n;j++)element(grid,'b',j+1)
    const buttons=state.map((row,i)=>{
      element(grid,'b',names[i])
      return row.map((_,j)=>{
        const b=button(grid,'',()=>{row[j]=1-row[j];update()})
        b.setAttribute('aria-label',names[i]+' · '+item+' '+(j+1))
        return b
      })
    })
    element(grid,'b','并集','dp-union')
    const union=state[0].map(()=>element(grid,'b','','dp-union'))
    const result=element(box,'p','','dp-result')
    result.setAttribute('aria-live','polite')
    function update(){
      const [a,b]=state.map(row=>row.reduce((s,v)=>s+v,0))
      const both=state[0].filter((value,j)=>value&&state[1][j]).length
      const any=a+b-both
      for(const [i,row] of state.entries())for(const [j,v] of row.entries()){
        buttons[i][j].textContent=v?'✓':'×'
        buttons[i][j].setAttribute('aria-pressed',String(Boolean(v)))
        union[j].textContent=state[0][j]||state[1][j]?'✓':'×'
      }
      result.textContent=`并集 ${a} + ${b} − ${both} = ${any} ${unit}。`+
        summary({a,b,n,both,added:b-both,lost:a-both,neither:n-any})
    }
    update()
    return ()=>{for(const [i,row] of state.entries())row.splice(0,n,...rows[i]);update()}
  }
  const mixtures={
    'history/claude-rust-shadow-replay':{
      metric:'输入匹配率',hint:'保持两版在普通和特殊工单上的匹配率不变。'
    },
    'history/codex-approval-reviewer':{
      metric:'全部动作的有效批准率',hint:'直接执行的动作计入获准数，两组送审后的批准率保持不变。'
    },
    'history/gemini-simulation-timing':{
      metric:'全程节时率',names:['局部节时 54%','局部用时归零'],
      hint:'其余环节用时不变。虚线表示可优化部分的用时全部省去时，全程节时率的上限。'
    },
    'history/kvbits-shared-cache':{
      metric:'总正确率',hint:'两种方法在检索题和五步变量追踪题上的正确率保持不变。'
    }
  }
  function lines(box,{article,names,rows,type,label,unit}){
    const mix=type==='mix',last=mix?100:24,initial=mix?20:12
    const {metric,hint,names:series=names}=(mix?mixtures[article]:null)??{
      metric:'加权结果',hint:'保持各类的数值不变，只调整两类的比例。'
    }
    const val=(i,x)=>mix?rows[i][0]*(1-x/100)+rows[i][1]*x/100:rows[i][0]+x*rows[i][1]
    const values=rows.flatMap((_,i)=>[val(i,0),val(i,last)])
    const low=Math.min(...values),high=Math.max(...values)
    const pad=Math.max(1,(high-low)/10)
    const X=x=>62+398*x/last,Y=v=>178-154*(v-low+pad)/(high-low+2*pad)
    const round=n=>String(+n.toFixed(2))
    const print=n=>round(n)+(mix?'%':' 个月')
    const diff=val(1,0)-val(0,0),change=val(1,last)-val(0,last)-diff
    const crossing=change===0?-1:-diff*last/change
    element(box,'h4',mix?`调整占比，观察${metric}如何变化`:'目标也在移动，什么时候才能追上？')
    const legend=element(box,'div','','dp-curves')
    const valuesAt=series.map(()=>element(legend,'b'))
    const svg=(tag,attr,text='')=>{
      const node=document.createElementNS('http://www.w3.org/2000/svg',tag)
      for(const [k,v] of Object.entries(attr))node.setAttribute(k,v)
      node.textContent=text
      return node
    }
    const plot=svg('svg',{viewBox:'0 0 490 216','aria-hidden':'true'})
    box.append(plot)
    for(let i=0;i<=4;i++){
      const n=low+(high-low)*i/4,x=last*i/4
      if(high!==low||!i)plot.append(svg('line',{x1:X(0),y1:Y(n),x2:X(last),y2:Y(n),stroke:'#dae6ef'}),
        svg('text',{x:53,y:Y(n)+5,'text-anchor':'end'},round(n)))
      plot.append(svg('text',{x:X(x),y:204,'text-anchor':'middle'},mix?round(x)+'%':x?round(x)+'月':'起点'))
    }
    if(!mix)plot.append(svg('line',{x1:X(0),x2:X(last),y1:Y(rows[1][0]),y2:Y(rows[1][0]),stroke:'#8192aa','stroke-dasharray':'3 4'}))
    const cursor=svg('line',{y1:12,y2:180,stroke:'#889cba'})
    plot.append(cursor)
    const marks=['#1c58c7','#087568'].map((color,i)=>{
      const point=svg('circle',{fill:color,r:6,stroke:'white','stroke-width':2})
      plot.append(svg('line',{x1:X(0),y1:Y(val(i,0)),x2:X(last),y2:Y(val(i,last)),stroke:color,'stroke-width':3,'stroke-dasharray':i?'7 4':'none'}),point)
      return point
    })
    const wrap=element(box,'label',label+'　')
    const current=element(wrap,'strong')
    const input=element(wrap,'input')
    input.type='range'
    input.min=0
    input.max=last
    input.step='any'
    input.value=initial
    const result=element(box,'p','','dp-result')
    result.setAttribute('aria-live','polite')
    function draw(){
      const x=input.valueAsNumber
      current.textContent=print(x)
      input.setAttribute('aria-valuetext',print(x))
      cursor.setAttribute('x1',X(x));cursor.setAttribute('x2',X(x))
      for(const [i,point] of marks.entries()){
        const n=val(i,x)
        point.setAttribute('cx',X(x));point.setAttribute('cy',Y(n))
        valuesAt[i].textContent=series[i]+(mix?' → '+metric+' ':' ')+round(n)+unit
      }
      const d=val(1,x)-val(0,x)
      const higher=series[d>0?1:0]
      const gap=(Math.abs(d)<.01?'不足 0.01':round(Math.abs(d)))+(unit==='%'?' 个百分点':unit)
      const comparison=Math.abs(d)<1e-7?(change?'两条曲线在这里相交。':'两条曲线重合。'):
        (mix?`按「${higher}」计算，${metric}`:higher)+`高出 ${gap}。`
      result.textContent=comparison+
        (mix?hint:'水平虚线是起点的'+names[1]+'，它和同一时刻的目标相差 '+round(val(1,x)-rows[1][0])+unit+'。')
    }
    if(crossing>=0&&crossing<=last)button(box,'查看交点',()=>{input.value=crossing;draw()})
    input.oninput=draw
    draw()
    return ()=>{input.value=initial;draw()}
  }
  for(const box of document.querySelectorAll('.dp-figure')){
    const model=JSON.parse(box.dataset.figure)
    element(box,'div','可调图解 · 教学假设','dp-kicker')
    const reset=model.type==='overlap'?matrix(box,model):lines(box,model)
    button(box,'恢复初始值',reset)
    box.hidden=false
  }
  for(const panel of document.querySelectorAll('.dp-demo')){
    const picker=panel.querySelector('.dp-pick')
    const steps=panel.querySelectorAll('.dp-step')
    const buttons=Array.from(picker.children)
    function show(index){
      for(const [i,b] of buttons.entries())b.setAttribute('aria-pressed',String(i===index))
      for(const [i,s] of steps.entries())s.hidden=index!==steps.length&&i!==index
    }
    buttons.forEach((b,i)=>b.addEventListener('click',()=>show(i)))
    show(0)
    picker.hidden=false
  }
})()
