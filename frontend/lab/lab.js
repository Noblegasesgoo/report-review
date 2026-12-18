(()=>{
 const $=id=>document.getElementById(id)
 const entries={
  ...window.paperNotes,
  'reports/kimi-k3':{name:'Kimi K3',group:'模型架构',demo:'chmath',problem:'注意力权重怎样计算，专家如何分工？'},
  'x/autoresearch':{name:'autoresearch',group:'智能体',demo:'s1',problem:'看验证记录，决定这次训练改动该不该保留。'},
  'x/always-on-agents':{group:'智能体',demo:'lab',problem:'什么样的失败值得启动一次云端任务？'},
  'x/x-algorithm':{group:'推荐',demo:'s1',problem:'回复概率和权重如何改变帖子排序？'}
 }
 const papers=window.REVIEWS.filter(p=>entries[p.id]||p.history).map(p=>({...p,
    ...(entries[p.id]||{group:p.topic,problem:p.focus,demo:p.deep})
 }))
 const bar=(name,value,max=100,suffix='%',color='#245bef')=>
  '<div>'+name+'<b>'+value+suffix+'</b><div class="track"><i style="width:'+100*value/max+'%;background:'+color+'"></i></div></div>'
 const teal='#078578'
 const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 const labs=[
  {
   name:'视觉剪枝',id:'rltr',anchor:'data',title:'剪掉九成视觉输入，能省多少计算？',
   desc:'论文表 1。三项比例均以同一模型未剪枝时为 100%。平均表现涵盖八项评测。只展示已报告的档位。',
   controls:[['视觉语言模型',['Qwen3-VL-2B','LLaVA-1.5-7B']],['视觉 token 保留比例',['10%','30%','100%']]],
   draw(m,b){
    const [cost,score,ratio]=[
     [[65.7,67.8,88.4],[73.6,73,95.1],[100,76.8,100]],
     [[35.1,57.8,95.9],[50.3,59.5,98.8],[100,60.2,100]]
    ][m][b]
    return '<strong>节省 '+(100-cost).toFixed(1)+'% 计算量</strong>'+
     bar('视觉 token',[10,30,100][b],100,'%','#829bc8')+bar('整次推理 FLOPs',cost)+bar('平均表现保留率',ratio,100,'%',teal)+
     '<p>平均分 '+score.toFixed(1)+'，比原模型低 '+([76.8,60.2][m]-score).toFixed(1)+' 分。图像编码和文本生成也要计算，实际耗时还取决于硬件。</p>'
   }
  },
  {
   name:'注意力 Softmax',id:'reports/kimi-k3',anchor:'chmath',title:'分数只差一点，注意力能差多少？',
   desc:'模拟一次查询对三个词的打分。这里直接调整缩放后的分数，图中权重经过四舍五入。',
   controls:[['「猫」的分数',0,10,.1,4],['「老鼠」的分数',0,10,.1,3],['「它」的分数',0,10,.1,1]],
   draw(...scores){
    const weights=scores.map(z=>Math.exp(z-Math.max(...scores)))
    const sum=weights.reduce((a,b)=>a+b,0)
    return '<strong>最高权重 '+(100/sum).toFixed(2)+'%</strong>'+
     weights.map((w,i)=>bar(['猫','老鼠','它'][i],(100*w/sum).toFixed(2),100,'%',w===1?teal:'#245bef')).join('')+
     '<p>每个分数先取指数，再除以所有指数之和。猫的权重是老鼠的 '+Math.exp(scores[0]-scores[1]).toPrecision(3)+' 倍。把三个分数调成相同值，看看权重如何分配。</p>'
   }
  },
  {
   name:'MoE 路由',id:'reports/kimi-k3',anchor:'chmath',title:'每个 token 要调用多少位专家？',
   desc:'Kimi K3 每层有 896 位路由专家和 2 位共享专家，默认每个 token 选 16 位路由专家。其他设置仅供推演。',
   controls:[['每个 token 选几位',1,32,1,16],['路由专家总数',32,896,32,896],['输入 token 数',1,1024,1,128]],
   draw(k,n,tokens){
    const grid='<div class="experts" aria-hidden="true">'+Array.from({length:n},(_,i)=>i<k?'<i class="on"></i>':'<i></i>').join('')+'</div>'
    return '<strong>每层 '+((k+2)*tokens).toLocaleString('zh-CN')+' 次专家调用</strong>'+
     '<div>单个 token 选中 '+k+' / '+n+' 位路由专家（'+(100*k/n).toFixed(2)+'%）</div>'+grid+
     '<p>蓝格表示选中的数量，位置仅作示意。再加 2 位共享专家，'+tokens+' 个 token 共调用 '+(k*tokens)+' 次路由专家和 '+(2*tokens)+' 次共享专家。调用次数不能直接换算为整机耗时。</p>'
   }
  },
  {
   name:'长视频回看',id:'cader-long-video',anchor:'ch2',title:'答案有多确定，才可以跳过回看？',
   desc:'用两个选项模拟 CADER 的置信度判断。概率为手动设定，论文阈值为 0.97。',
   controls:[['首选概率（%）',50,100,1,95],['回看阈值',0,1,.01,.97]],
   draw(p,t){
    const gap=2*p-100,pass=gap>=Math.round(t*100)
    return '<strong>'+(pass?'直接作答':'回看视频')+'</strong>'+bar('首选',p)+bar('次选',100-p)+bar('概率差',gap,100,'%',teal)+
     '<p>前两名概率相差 '+(gap/100).toFixed(2)+(pass?'，达到':'，低于')+'阈值 '+t.toFixed(2)+'。阈值越高，越容易触发证据搜索。高置信度也可能答错。</p>'
   }
  },
  {
   name:'幻觉信号',id:'d-score',anchor:'ch2',title:'多少个方向能接近最大奇异值？',
   desc:'固定最大奇异值为 100，模拟五个方向。D-Score 只统计达标方向，不能直接判定一句话真假。',
   controls:[['容忍参数 τ',1.1,5,.1,2],['其余方向强度（%）',10,100,5,80]],
   draw(t,s){
    const values=[100,s,s*.8,s*.6,s*.4].map(Math.round),floor=100/t
    const hit=v=>v*t>=100-1e-8
    return '<strong>D-Score = '+values.filter(hit).length+'</strong>'+
     values.map((v,i)=>bar('σ'+(i+1)+(hit(v)?' · 达标':''),v,100,'',hit(v)?teal:'#9face0')).join('')+
     '<p>门槛为 100 ÷ '+t+' ≈ '+floor.toFixed(2)+'。调大 τ 会降低门槛，即使谱不变，得分也可能增加。</p>'
   }
  },
  {
   name:'扩散蒸馏',id:'cfg-diffusion-distillation',anchor:'ch1',title:'总误差归零，分支都学对了吗？',
   desc:'用一维数值模拟 CFG。条形长度表示加权贡献的绝对值，右侧保留正负号。',
   controls:[['引导系数 γ',1,5,.5,2],['正分支误差',0,4,.25,1],['负分支误差',0,4,.25,2]],
   draw(g,a,b){
    const x=g*a,y=(1-g)*b
    const entry=(label,v,c)=>bar(label,Math.abs(v),20,'',c).replace('<b>','<b>'+(v<0?'−':''))
    return '<strong>合成误差 '+(x+y)+'</strong>'+entry('正分支贡献',x)+entry('负分支贡献',y,'#d87932')+entry('合计',x+y,teal)+
     '<p>'+g+' × '+a+' + (1 − '+g+') × '+b+' = '+(x+y)+'。'+(x+y===0&&x?'两个分支的误差刚好抵消。试着只改变引导系数。':'只监督合成结果，无法唯一确定两个分支的误差。')+'</p>'
   }
  },
  {
   name:'自动研究',id:'x/autoresearch',anchor:'s3',title:'一晚能完整跑完多少轮实验？',
   desc:'沿用 autoresearch 解读中的单卡串行设定，每轮训练 300 秒，额外开销包含编译、验证和智能体思考。',
   controls:[['可用小时数',1,24,1,8],['每轮额外开销（秒）',0,300,15,60]],
   draw(hours,cost){
    const budget=hours*3600,rounds=Math.floor(budget/(300+cost)),max=budget/300
    return '<strong>可完成 '+rounds+' 轮</strong>'+bar('只算训练',max,max,' 轮','#829bc8')+bar('计入额外开销',rounds,max,' 轮')+
     '<p>每轮耗时 '+(300+cost)+' 秒，剩余 '+(budget-rounds*(300+cost))+' 秒。相比只算训练，少跑 '+(max-rounds)+' 轮。轮数只表示尝试机会，不保证指标提升。</p>'
   }
  }
 ].filter(lab=>papers.some(p=>p.id===(lab.id.includes('/')?lab.id:'papers/'+lab.id)))
 function open(i){
  const lab=labs[i],paper=papers.find(p=>p.id===(lab.id.includes('/')?lab.id:'papers/'+lab.id))
  Array.from($('tabs').children).forEach((btn,j)=>btn.setAttribute('aria-pressed',i===j))
  $('kind').textContent=(paper.id!=='papers/rltr'?'教学模拟':'论文实测')+' · '+paper.name
  $('title').textContent=lab.title
  $('desc').textContent=lab.desc
  $('source').href='../'+paper.href+'#'+lab.anchor
  $('params').innerHTML=lab.controls.map(([label,min,max,step,value])=>'<label>'+label+(Array.isArray(min)?
   '<select>'+min.map((v,j)=>'<option value="'+j+'">'+v+'</option>').join('')+'</select>':
   '<span></span><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'">')+'</label>').join('')
  function draw(){
   const args=Array.from($('params').querySelectorAll('input,select'),el=>{
    if(el.previousElementSibling)el.previousElementSibling.textContent=el.value
    return Number(el.value)
   })
   $('results').innerHTML=lab.draw(...args)
  }
  $('params').oninput=draw
  $('reset').onclick=()=>open(i)
  draw()
 }
 labs.forEach(({name},i)=>{
  const btn=document.createElement('button')
  btn.textContent=name;btn.onclick=()=>open(i);$('tabs').append(btn)
 })
 if(labs.length) open(0)
 else $('desk').hidden=true
 for(const g of new Set(papers.map(p=>p.group)))$('filter').append(new Option(g))
 function search(){
  const type=$('type').value,q=$('search').value.toLowerCase().trim(),group=$('filter').value
  const found=papers.filter(p=>(!type||type===p.type)&&(!group||group===p.group)&&[p.name,p.title,p.original,p.problem,p.topic,p.arxiv].join(' ').toLowerCase().includes(q))
  $('count').textContent=found.length+' 项实验'
  $('list').innerHTML=found.map(p=>'<a class="card" href="../'+p.href+'#'+p.demo+'"><span class="tag">'+({x:'X',reports:'技术报告',posts:'技术博文',papers:'论文'}[p.type])+' · '+escape(p.group)+'</span><strong>'+escape(p.title)+'</strong><p>'+escape(p.problem)+'</p><small>前往演示 →</small></a>').join('')||'没有匹配项，请更换关键词或方向。'
 }
 $('search').oninput=search;$('filter').onchange=search;$('type').onchange=search;search()
})()
