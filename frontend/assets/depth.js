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
  function matrix(box,{names,rows}){
    const state=rows.map(row=>row.slice())
    const n=rows[0].length
    element(box,'h4','换几项测试，试着让两份程序合起来过关')
    element(box,'p','点击格子切换通过与失败。每列是一项独立测试。')
    const grid=element(box,'div','','dp-grid')
    grid.style.setProperty('--tests',n)
    element(grid,'b','测试')
    for(let j=0;j<n;j++)element(grid,'b',j+1)
    const buttons=state.map((row,i)=>{
      element(grid,'b',names[i])
      return row.map((_,j)=>{
        const b=button(grid,'',()=>{row[j]=1-row[j];update()})
        b.setAttribute('aria-label',names[i]+' · 测试 '+(j+1)+' 通过')
        return b
      })
    })
    element(grid,'b','并集','dp-union')
    const union=state[0].map(()=>element(grid,'b','','dp-union'))
    const result=element(box,'p','','dp-result')
    result.setAttribute('aria-live','polite')
    function update(){
      const counts=state.map(row=>row.reduce((s,v)=>s+v,0))
      const both=state[0].filter((value,j)=>value&&state[1][j]).length
      const any=counts[0]+counts[1]-both
      for(const [i,row] of state.entries())for(const [j,v] of row.entries()){
        buttons[i][j].textContent=v?'✓':'×'
        buttons[i][j].setAttribute('aria-pressed',String(Boolean(v)))
        union[j].textContent=state[0][j]||state[1][j]?'✓':'×'
      }
      const best=Math.max(...counts)
      result.textContent=`并集 ${counts[0]} + ${counts[1]} − ${both} = ${any} 项。最好的一份通过 ${best} / ${n} 项。`+
        (any>best?`只交付一份程序，至少有 ${any-best} 项覆盖无法保留。`:'已有单份程序覆盖并集中的所有通过项。')
    }
    update()
    return ()=>{for(const [i,row] of state.entries())row.splice(0,n,...rows[i]);update()}
  }
  function lines(box,{names,rows,type,label,unit}){
    const mix=type==='mix',last=mix?100:24,initial=mix?20:12
    const val=(i,x)=>mix?rows[i][0]*(1-x/100)+rows[i][1]*x/100:rows[i][0]+x*rows[i][1]
    const values=rows.flatMap((_,i)=>[val(i,0),val(i,last)])
    const low=Math.min(...values),high=Math.max(...values)
    const pad=Math.max(1,(high-low)/10)
    const X=x=>62+398*x/last,Y=v=>178-154*(v-low+pad)/(high-low+2*pad)
    const round=n=>String(+n.toFixed(2))
    const print=n=>round(n)+(mix?'%':' 个月')
    const diff=val(1,0)-val(0,0),change=val(1,last)-val(0,last)-diff
    const crossing=change===0?-1:-diff*last/change
    element(box,'h4',mix?'改变样本构成，观察两组得分的排序':'目标也在移动，什么时候才能追上？')
    const legend=element(box,'div','','dp-curves')
    const valuesAt=names.map(()=>element(legend,'b'))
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
        valuesAt[i].textContent=names[i]+' '+round(n)+unit
      }
      const d=val(1,x)-val(0,x)
      result.textContent=(Math.abs(d)<1e-7?(change?'两条曲线在这里相交。':'两条曲线重合。'):names[d>0?1:0]+'高出 '+(Math.abs(d)<.01?'不足 0.01':round(Math.abs(d)))+(unit==='%'?' 个百分点':unit)+'。')+
        (mix?'保持两组在每类题上的正确率不变，只改变题目比例。':'水平虚线是起点的'+names[1]+'，它和同一时刻的目标相差 '+round(val(1,x)-rows[1][0])+unit+'。')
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
