(() => {
  const themes={
    agents:['智能体与协作','#2858df'],
    trust:['评测与对齐','#008579'],
    compute:['推理与部署','#8050bd'],
    vision:['多模态与机器人','#bc5722'],
    memory:['检索与记忆','#107da0'],
    training:['架构与训练','#ba406a']
  }
  const labels={papers:'论文',reports:'技术报告',x:'X 原帖',posts:'技术博文',news:'前沿周报',radar:'雷达候选'}
  // One primary direction. More specific topic labels take precedence over broad tags.
  const rules=[
    ['vision',/多模态|视觉|具身|机器人|视频|扩散|语音/],
    ['compute',/端侧|高效推理|推理加速|压缩|量化|部署|推理服务/],
    ['trust',/评测|评估|对齐|安全|可解释|使用研究|监督/],
    ['memory',/检索|记忆|上下文|推荐系统/],
    ['agents',/智能体|代码生成|办公协作|编程助手|人机协作|Claude Code|Agent/i],
    ['training',/训练|架构|神经网络|词向量|语言建模|模型蒸馏|规模定律|合成数据|微调|机器翻译|数据治理|指令学习|少样本学习|分词|对话系统|混合专家/],
    ['compute',/推理|解码|加速|算子/]
  ]
  function classify(row){
    for(const text of [row.topic,row.tags.join(' ')]){
      const found=rules.find(([,pattern])=>pattern.test(text))
      if(found)return found[0]
    }
    if(row.tags.includes('软件工程'))return 'agents'
    return /^工程/.test(row.topic)?'compute':'other'
  }

  function period(date,scale){
    const [y,m]=date.split('-').map(Number)
    if(scale===1)return y
    if(!m)return null
    return y*scale+Math.floor((m-1)*scale/12)
  }
  function periodName(key,scale,short=false){
    const y=Math.floor(key/scale), part=key%scale+1
    if(scale===1)return String(y)
    const yr=short?String(y).slice(-2):String(y)
    return scale===4?yr+' Q'+part:yr+'-'+String(part).padStart(2,'0')
  }
  function series(rows,scale,scope,end){
    const cols=Array.from({length:7},(_,i)=>({
      key:end-6+i,rows:[],groups:Object.fromEntries(Object.keys(themes).map(k=>[k,[]]))
    }))
    const other=[]
    for(const row of rows){
      if(scope==='all'&&row.type==='radar')continue
      if(scope==='research'&&row.type!=='papers'&&row.type!=='reports')continue
      if(!['all','expanded','research'].includes(scope)&&row.type!==scope)continue
      const pos=period(row.date,scale)
      if(pos===null||pos>end||pos<end-6)continue
      const col=cols[pos-end+6]
      if(!col.groups[row.group]){
        if(col!==cols[0])other.push(row)
        continue
      }
      col.rows.push(row)
      col.groups[row.group].push(row)
    }
    return {cols,other}
  }
  function measure(col,group){
    const count=col.groups[group].length,total=col.rows.length
    return {count,total,percent:total?count/total*100:null}
  }
  // A source can discuss multiple questions. Never sum these matches as market shares.
  const questions={
    agents:[
      ['分工与协作',/多智能体|团队|分工|协作|并行|协同|并发/,'同时跑多个任务时，汇总与复核是否也能提速？'],
      ['工具使用',/工具|接口|连接器|调用/,'接入更多工具后，选对工具和参数的比例有变化吗？'],
      ['人工验收',/验收|审查|监督|评审|回归测试|人工确认/,'能让用户查到哪些决定由助手做出吗？']
    ],
    trust:[
      ['评估方法',/评分|裁判|净分|弃答|错答|基准|榜单|换榜/,'换一套评分规则后，模型排名是否稳定？'],
      ['对齐与反馈',/对齐|偏好|反馈|奖励|强化学习/,'高奖励样本能否通过独立复核？'],
      ['可靠性',/可信|错误|幻觉|事实|误差|忠实/,'越过标准题库，在新任务上还能识别错误吗？']
    ],
    compute:[
      ['推理速度',/推理加速|延迟|解码|吞吐|加速|生成速度/,'同一硬件和并发下，用户等待首个词元的时间缩短了吗？'],
      ['计算预算',/预算|推理时|思维链|多次采样|推理成本/,'投入相同计算量时，哪种策略能多答对问题？'],
      ['端侧部署',/端侧|笔记本|显存|内存|量化|缓存/,'同一设备能否在长上下文下保持速度？']
    ],
    vision:[
      ['感知成本',/视觉令牌|按需感知|计算预算|视觉 token|视觉词元/,'减少视觉输入后，模型还能读清小字吗？'],
      ['真实交互',/具身|机器人|实时|语音|屏幕|视频理解|音视频/,'场景变化时，模型能否跟上用户正在指的对象？'],
      ['视觉生成',/生成|扩散|合成/,'同样的计算预算能否维持跨帧一致性？']
    ],
    memory:[
      ['证据检索',/检索|召回|重排|排序|RAG/i,'检索的片段是否足以支撑最终答案？'],
      ['长期记忆',/记忆|长上下文|历史|长文档|线索/,'插入相似任务后，模型还能找对之前的线索吗？']
    ],
    training:[
      ['稀疏计算',/专家|稀疏|路由|MoE/i,'计算量减少后，跨设备通信要占用多少时间？'],
      ['数据质量',/清洗|数据|合成|去重|语料|蒸馏/,'控制训练预算后，数据质量还能带来多少收益？'],
      ['开放复现',/开放|开源|复现|权重/,'只凭公开材料，别的团队能否重现报告中的结果？']
    ]
  }
  function signals(current,previous,group){
    return questions[group].map(([label,pattern,question])=>{
      const match=item=>pattern.test([item.title,...item.tags].join(' '))
      const rows=current.filter(match),prior=previous.filter(match).length
      return {label,question,rows,prior}
    }).filter(s=>s.rows.length>=2).sort((a,b)=>b.rows.length-a.rows.length)
  }
  function project(model,params,months){
    const points=Array.from({length:months+1},(_,i)=>model.at(i,params))
    const gap=([a,b])=>model.lower?b-a:a-b
    const side=pair=>Math.abs(gap(pair))<1e-8?0:Math.sign(gap(pair))
    const crossing=points.findIndex(pair=>side(pair)*side(points[0])<0)
    return {points,crossing,delta:gap(points.at(-1))}
  }
  window.TrendEngine={themes,labels,classify,period,periodName,series,measure,signals,project}
})()
