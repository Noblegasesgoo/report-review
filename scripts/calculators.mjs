// Small, explicit teaching models. Build only the selected model into a page.
// Each step stores the accessible value, bar labels, percentages and an interpretation.
import assert from 'node:assert/strict'
import {daily} from './daily.mjs'

const examples=new Map(daily.map(({slug,lab:{title,intro,label,steps,initial}})=>
  [slug,{title,intro,label,steps,initial}]))
const range=(max,min=1)=>Array.from({length:max-min+1},(_,i)=>min+i)
const fixed=n=>Number(n.toFixed(2))
const pct=n=>fixed(n*100)+'%'
const bar=(label,n,max,unit='')=>[label,100*n/max,fixed(n)+unit]
const probability=(label,p)=>[label,p*100,pct(p)]
const step=(value,bars,text)=>({value:String(value),bars,text})
function model(ids,title,intro,label,values,initial,calculate){
  const data={title,intro,label,steps:values.map(calculate),initial:values.indexOf(initial)}
  assert(data.initial>=0,title)
  for(const id of ids.split(' ')){
    assert(!examples.has(id),'计算示例重复 '+id)
    examples.set(id,data)
  }
}
export const calculator=slug=>examples.get(slug)

model('gpt-live-1-2',
  '能拍到一闪而过的高亮吗？','高亮持续 180 毫秒。假设按固定间隔瞬时采样，没有丢帧，高亮在任意两帧间开始的时刻均匀分布。','采样频率',range(12),3,n=>{
    const interval=1000/n, hit=Math.min(1,180/interval)
    return step(n+' 帧/秒',[probability('至少拍到一次',hit),probability('完全错过',1-hit)],
      `每隔约 ${fixed(interval)} 毫秒采一帧。${hit===1?'间隔比高亮时间短，无论何时开始都能拍到。':'高亮有可能落在相邻两帧之间。拍到的概率为 180 毫秒除以采样间隔，约为 '+pct(hit)+'。'}`)
  })

model('anthropic-agent-teams',
  '并行多开几个，交付能提前多久？','24 项独立实验，每个智能体一次跑一项，每项 10 分钟。全部完成后，一位研究员逐项复核，每项 2 分钟。忽略派工和返工。','同时工作的智能体数',range(12),4,n=>{
    const rounds=Math.ceil(24/n), run=rounds*10, review=24*2
    return step(n+' 个',[bar('实验耗时',run,288,' 分钟'),bar('复核耗时',review,288,' 分钟'),bar('交付总耗时',run+review,288,' 分钟')],
      `24 项分 ${rounds} 轮跑完，累计仍用 240 个智能体分钟。交付需要 ${run} + ${review} = ${run+review} 分钟。和只开一个智能体相比，全程提速到约 ${fixed(288/(run+review))} 倍。`)
  })

model('skydive-x',
  '每批改多少张再停下来检查？','24 张海报平均分批，每批结束核对一次。假设错误从某批第一张开始重复，核对时一定会发现。比较正常完成时的核对次数与出错时最多要重做的张数。','每批海报数量',[1,2,3,4,6,8,12,24],8,n=>
    step(n+' 张',[bar('正常核对',24/n,24,' 次'),bar('最多返工',n,24,' 张')],
      `正常完成要核对 24 ÷ ${n} = ${24/n} 次。若每次核对花 10 秒，共需 ${240/n} 秒。一次模板错误最多影响 ${n} 张，想进一步减少返工就要更频繁地检查。`))

model('shannon-communication-1948 shannon-1951 perplexity brown-classes nnlm-2003 rnnlm-2010 rnnkarpathy gpt-2018 gpt2-2019 gpt2-announcement-2019 gpt2illustrated gpt2-release-2019',
  '下一步有多难猜？','假设每一步只有两个候选符号 A 和 B。调节 A 的概率，看平均每步需要多少比特来描述结果。','A 出现的概率',range(19),10,i=>{
    const p=i/20, h=-p*Math.log2(p)-(1-p)*Math.log2(1-p)
    return step(pct(p),[probability('符号 A',p),probability('符号 B',1-p)],
      `平均信息量 H = −Σ p log₂ p ≈ ${fixed(h)} 比特。等效的等概率选项数为 2ᴴ ≈ ${fixed(2**h)}。两种符号等可能时最难预测。`)
  })

model('kneser-ney smoothing-study',
  '相同的次数，分散在多少种语境里？','两个词各出现 10 次。甲每次都跟在同一个词后，乙的前一个词可以变化。看计数时，先弄清统计的是次数还是不同搭配数。','乙的前词种类',range(10),4,n=>
    step(n,[bar('甲的前词',1,10,' 种'),bar('乙的前词',n,10,' 种')],
      `只看词频，两者各占一半。若只对这两个词的不同前词数归一化，乙占 ${n} ÷ ${n+1} ≈ ${pct(n/(1+n))}。这是两种语料统计的对照。`))

model('backprop-1986 elman-1990 lstm-1997 gru-2014 seq2seq-2014 semi-supervised-sequence-2015',
  '经过多步后，还能传回多少信号？','把一条反向传播路径简化为每步乘同一个系数。起点都是 1，对比两种衰减速度。','传播步数',range(24),6,n=>
    step(n,[probability('每步 × 0.8',.8**n),probability('每步 × 0.98',.98**n)],
      `走完 ${n} 步，第一条路径剩下 0.8 的 ${n} 次方，约为起点的 ${pct(.8**n)}。真实网络的系数会随状态改变，也可能存在多条路径。`))

model('bahdanau-2014 luong-attention-2015 transformer-2017 transformer-blog-2017 illustrated gnmt-2016',
  '把匹配分数变成注意力权重','在「猫 追 狗」中，固定查询位置。三个键的分数依次为可调数值、1、0。给每个分数取自然指数，再除以三项之和。','「猫」的分数',range(8,-6).map(i=>i/2),2,x=>{
    const weights=[Math.exp(x),Math.E,1],total=weights.reduce((a,b)=>a+b)
    return step(x,weights.map((w,i)=>probability('猫追狗'[i],w/total)),
      `假设三个位置的值依次为 1、2、4。加权结果约为 ${fixed((weights[0]+2*Math.E+4)/total)}。提高「猫」的分数，会把结果拉向它的值 1。`)
  })

model('sparse-moe-2017 switch-2021 glam-2021 gshard-2020 mixpost huggingmoe mixtral kimi-k2 deepseek-v4',
  '一次计算要用到多少专家？','设一层有 8 位等大的专家，各有 10 万个参数，另有 20 万个共享参数。改变每个 token 选择的专家数。','选中专家',range(8),2,k=>
    step(k+' / 8',[bar('总参数',100,100,' 万'),bar('参与计算',20+10*k,100,' 万')],
      `每个 token 用到 20 + ${k} × 10 = ${20+10*k} 万个参数。其余专家仍占存储，实际速度还受路由、通信与负载均衡影响。`))

model('bert-2018 glm130b pet-2020 bert-release-2018 elmo-2018 chinese-wwm-2019 ernie-2019 xlnet-2019 roberta-2019 t5-2019 bart-2019 electra-2020 glm-2021 llada',
  '补空格和接着写，能用的线索差多少？','句子为「我 昨天 在 学校 门口 遇见 了 老师」。把一个词盖住，两边的可见位置都作为上下文，或只看它左边的词。','待预测位置',range(8),4,i=>{
    const words='我 昨天 在 学校 门口 遇见 了 老师'.split(' ')
    return step(i+' · '+words[i-1],[bar('只看左边',i-1,7,' 词'),bar('左右都看',7,7,' 词')],
      `双向补全时能看到「${words.map((w,j)=>j===i-1?'＿':w).join(' ')}」。按顺序生成时，右边的 ${8-i} 个词还没有写出来。这里仅比较可见位置。`)
  })

model('gpt3-2020 yi wengagent vicuna internlm2 api-2020 natural-instructions-2021 flan-2021 t0-2021 flan wengprompt icl-survey chatgpt chatgpt-post karpathy llm-os llm-os-spec memgpt lost-middle gemini15 ctxpost context-engineering agentic-context skills streamingllm transformer-xl-2019 position-interpolation yarn longbench',
  '给输入和回答分配空间','假设上下文共 4096 个 token。指令与问题用去 512 个，每段示例或历史记录再占 384 个。','放入几段材料',range(9,0),5,k=>{
    const used=512+384*k
    return step(k+' 段',[bar('已用输入',used,4096),bar('可用输出',4096-used,4096)],
      `还剩 4096 − 512 − ${k} × 384 = ${4096-used} 个 token。${4096-used>=1024?'仍能留出 1024 个 token 写回答。':'要为回答留出 1024 个 token，需要减少或压缩材料。'}实际分词长度由分词器决定。`)
  })

model('efficient-transformers-2020 minimax-m1 gemma3 aft-2021 mistral',
  '当序列长度翻倍','设每个位置可看自己与左侧位置。对比完整因果注意力与只保留最近 4 个位置的窗口，数一数允许的查询和键配对。','序列长度',range(32,4),16,n=>{
    const full=n*(n+1)/2,local=4*n-6
    return step(n,[bar('完整配对',full,528),bar('窗口配对',local,528)],
      `完整配对共 1 + … + ${n} = ${full} 对。窗口只需 ${local} 对。分块读取也能保留完整配对，减少访存与减少配对是两种不同优化。`)
  })

model('mqa qwenlong deepseek-v2 gqa',
  '键值缓存随长度怎么涨？','单条序列有 32 层，每头 128 维，每个数占 2 字节。每个位置缓存一份键和一份值，比较三种键值头数。','缓存长度',range(16).map(n=>n*512),4096,n=>{
    const mib=n*2*32*128*2/2**20
    return step(n+' token',[32,8,1].map(k=>bar(k+' 头',mib*k,4096,' MiB')),
      `每个键值头占 2 × 32 × ${n} × 128 × 2 字节，即 ${mib} MiB。头数减到四分之一，理想缓存体积也减到四分之一。未计内存分配开销。`)
  })

model('llm-int8 gpt-oss llama mistral3 gemma gemma4 gptq smoothquant qlora awq',
  '同样的权重，换个位宽','设有 70 亿个权重，只计算权重本身的存储量。1 GB 取十亿字节，8 位组成一字节。','每个权重占用',[2,3,4,5,6,8,12,16],4,bits=>
    step(bits+' 位',[bar('16 位基线',14,14,' GB'),bar('当前设置',7*bits/8,14,' GB')],
      `理想体积为 7 × ${bits} ÷ 8 ≈ ${fixed(7*bits/8)} GB。还要另算缩放参数、缓存和运行时内存，图中没有估计精度损失。`))

model('lora-2021 llamafactory',
  '低秩更新能省掉多少训练参数？','一个 1024 × 1024 权重矩阵保持冻结。额外训练两个小矩阵，形状为 1024 × r 和 r × 1024，相乘后得到更新量。','秩 r',[1,2,4,8,16,32,64,128,256,512],16,r=>
    step(r,[bar('直接训练',1048576,1048576),bar('低秩更新',2048*r,1048576)],
      `两个小矩阵共有 2048 × ${r} = ${2048*r} 个参数，占原矩阵的 ${pct(r/512)}。这个例子只统计一层的低秩适配器。`))

model('scaling-laws-2020 gopher-2021 chinchilla llama-post palm2 pangu-alpha-2021 phi15 baichuan2 qwen deepseek-llm',
  '固定计算预算，怎样分给模型和数据？','对稠密模型做一个粗略估计，训练计算量与参数量乘训练 token 数成正比。固定两者的乘积为 120，数量均以十亿为单位。','模型参数量',[1,2,3,4,5,6,8,10,12,15,20,24,30,40,60,120],10,n=>
    step(n+' B',[bar('参数量',n,120,' B'),bar('训练词元',120/n,120,' B')],
      `这个预算可训练 120 ÷ ${n} = ${120/n} B 个 token。参数量翻倍，可用的训练词元就减半。要找效果最好的分配比例还需要实验。`))

model('squad-2016 gpt-release-2018 qwenblog claude claude3 dspy glue-2018 commonsenseqa-2018 mmlu-2020 truthfulqa-2021 big-bench helm ceval cmmlu supergpqa paperbench leaderboard-illusion llm-survey willison24',
  '两种平均分，排名会换吗？','假设甲在文字题和数学题的正确率分别为 90% 和 40%，乙分别为 70% 和 70%。两类题各算一半时，甲得 65%，乙得 70%。','文字题占比',range(9),5,n=>{
    const score=.4+.05*n
    return step(n*10+'%',[probability('甲按题计',score),probability('乙按题计',.7)],
      `按每题等权计分，甲得 90% × ${n*10}% + 40% × ${100-n*10}% = ${pct(score)}。${n===6?'两者平手。':n>6?'甲领先。':'乙领先。'}解读综合分数时，要检查测试集组成与加权规则。`)
  })

model('nemotron4 human-preferences-2017 lm-preferences-2019 summarize-feedback-2020 instructgpt hh-rlhf hf constitutional-ai openassistant llama2 deepseek-grm',
  '一组选择能说明什么？','把同一对候选回答交给 20 名评判者，每人必须选一个。调节支持 A 的票数，看两者的经验偏好率。','投给 A 的人数',range(20,0),12,n=>
    step(n,[probability('选择 A',n/20),probability('选择 B',1-n/20)],
      `偏好差为 ${n} ÷ 20 − ${20-n} ÷ 20 = ${(n-10)*10} 个百分点。只要有一人改选，差距就会变化 10 个百分点。被偏好也不保证回答符合事实。`))

model('summary-faithfulness selfcheckgpt wenghallucination webgpt-2021 deep-research',
  '逐句核验一段回答','回答里有 8 条可独立核对的陈述。给每一条找到确实能支持它的证据，同一来源可以支持多条陈述。','有依据的陈述',range(8,0),5,n=>
    step(n+' 条',[bar('已有依据',n,8,' 条'),bar('尚待核实',8-n,8,' 条')],
      `证据覆盖率是 ${n} ÷ 8 = ${pct(n/8)}。尚待核实的 ${8-n} 条需要继续查证。即使全部有出处，还要检查来源质量和时效性。`))

model('gsm8k-2021 cot selection-inference zero-cot step-verification emergence emergence-mirage',
  '逐步给分和整题给分差多远？','假设推导有 5 步，各步正确概率相同且相互独立。只有每一步都正确才算整题通过。','单步正确率',range(20,2),16,n=>{
    const p=n/20
    return step(pct(p),[probability('单步正确',p),probability('整题通过',p**5)],
      `整题通过率为 ${p} 的 5 次方，约为 ${pct(p**5)}。评分规则会改变曲线的形状。真实推导中前后步骤可能相互影响。`)
  })

model('evalplus qwenqwq mbpp-2021 swe-bench codex-2021 codex-release-2021 code-llama qwen25-coder vibe-coding swe-agent harness-engineering deepmind',
  '多跑几个测试，漏掉缺陷的概率怎么变？','假设程序存在一个缺陷，每个随机测试独立地以 20% 的概率触发它。','测试用例数',range(24),5,n=>{
    const miss=.8**n
    return step(n,[probability('检出缺陷',1-miss),probability('全部漏过',miss)],
      `所有用例都漏过的概率是 0.8 的 ${n} 次方，约为 ${pct(miss)}。重复执行相同的确定性用例，通常得不到这种收益。`)
  })

model('agentbench tau-bench react toolformer reflexion hugginggpt autogen chatglm agents toolrl glm45 agent-sdk openclaw-x glm5 tools-agents long-harness',
  '多步任务在哪一步掉队？','假定每轮都要选对工具并正确使用返回值，每轮独立成功的概率为 90%。比较前两轮和整个任务结束时的成功率。','所需轮数',range(20,2),6,n=>
    step(n+' 轮',[probability('完成两轮',.81),probability('全程成功',.9**n)],
      `全程成功率约为 0.9 的 ${n} 次方，即 ${pct(.9**n)}。这个简化流程没有重试和回退。若能从检查点恢复，失败的代价会不同。`))

model('datasheets c4-audit memorization-2020 stochastic-parrots foundation-models-2021 the-pile-2020 dedup-training self-instruct stanford',
  '重复样本会改变哪些训练信号？','语料里有 9 段不同的普通文本和一段特殊文本。调整特殊文本在语料中出现的次数，假设训练时按段等概率抽取。','特殊文本出现次数',range(24),6,n=>
    step(n+' 次',[probability('原样抽取',n/(n+9)),probability('精确去重',.1)],
      `有 ${n+9} 段可抽时，抽中特殊文本的概率为 ${n} ÷ ${n+9} ≈ ${pct(n/(n+9))}。完全相同的副本合并后只占 1/10，改写过的近似副本需要其他办法识别。`))

model('red-team-lm cot-monitor harmbench goodside willison willison25 gpt5-card gpt55-card',
  '检查两类判断错误','给一个筛选器 10 条正常请求和 10 条应拦截请求。两组的风险分数固定为 1 到 10 与 6 到 15，分数达到阈值就拦截。','拦截阈值',range(16),9,n=>{
    const reject=Math.max(0,11-n),miss=Math.max(0,n-6)
    return step(n,[bar('误拦正常',reject,10,' 条'),bar('漏过风险',miss,10,' 条')],
      `阈值为 ${n} 时，正常请求有 ${reject} 条受阻，应拦截请求有 ${miss} 条通过。分数区间有重叠，仅用一个阈值无法把两类错误都降到零。`)
  })

model('realm-2020 generative-agents dpr-2020 rag-2020 retro-2021 hyde self-rag graph-rag contextual-retrieval search-r1',
  '取回更多段落一定更好吗？','设相关段落排在第 1、4、7 名，共 3 段。精确率看取回的段落有多少相关，召回率看全部相关段落中找到了多少。','取前 K 段',range(10),4,k=>{
    const hit=[1,4,7].filter(rank=>rank<=k).length
    return step(k,[probability('精确率',hit/k),probability('召回率',hit/3)],
      `前 ${k} 段含 ${hit} 段相关内容，精确率为 ${hit}/${k}，召回率为 ${hit}/3。若每段 200 个 token，这批材料将占用 ${k*200} 个 token。`)
  })

model('vit-2020 flamingo gpt4 llava mplug-owl qwen25-vl deepseek-ocr',
  '一张图片需要多少个视觉位置？','把 768 × 768 像素的方图切成不重叠的正方形块。假设每块对应一个视觉位置，暂不做池化或合并。','小块边长',[8,12,16,24,32,48,64,96],16,k=>{
    const side=768/k
    return step(k+' 像素',[bar('16 像素块',2304,9216),bar('当前切法',side*side,9216)],
      `每行 768 ÷ ${k} = ${side} 块，全图有 ${side} × ${side} = ${side*side} 块。边长减半会让块数变成四倍。不同模型还可能压缩这些表示。`)
  })

model('clip-2021 glove-2014 word2vec-2013 clip-release-2021',
  '用方向比较两个向量','把一个表示固定在横轴正方向，另一个沿单位圆转动。余弦相似度是夹角的余弦，条形图分别画出正向分量和负向分量的大小。','夹角',range(12,0).map(n=>n*15),45,angle=>{
    const cos=Math.cos(angle*Math.PI/180)
    return step(angle+'°',[bar('正向',Math.max(0,cos),1),bar('反向',Math.max(0,-cos),1)],
      `当前相似度约为 ${fixed(cos)}。方向相同得 1，垂直得 0，方向相反得 −1。表示空间能否对应真实语义，还要靠训练数据与目标。`)
  })

model('tree-of-thoughts test-time o3-o4 sft-rl',
  '多试几次，能找到可用答案吗？','假设每条独立路径有 25% 的概率答对，且有可靠的检查器能认出正确答案。每次尝试用 500 个 token。','尝试次数',range(16),4,n=>
    step(n,[probability('只试一次',.25),probability('至少一次',1-.75**n)],
      `至少一次正确的概率为 1 − 0.75 的 ${n} 次方，约为 ${pct(1-.75**n)}，总计消耗 ${500*n} 个 token。多数投票未必能选中它，相关错误也会削弱收益。`))

model('speculative spec-spec huggingface',
  '草稿能一次通过几个词元？','小模型先写 6 个词元，大模型并行核验。遇到首个不通过的位置就停止采纳，后面的草稿都作废。假设每个位置独立通过。','单个通过率',range(10,0),7,n=>{
    const p=n/10, expected=range(6).reduce((sum,i)=>sum+p**i,0)
    return step(pct(p),[bar('草稿长度',6,6),bar('平均采纳',expected,6)],
      `采纳至少 k 个需要前 k 个连续通过。把前 1 到 6 个全通过的概率相加，平均采纳 ${fixed(expected)} 个。还要计入写草稿和验证的时间。`)
  })

model('megatron-lm deepseek-flash1214 codex-cloud palm llama3 kimi-k25 multi-research cloud-fleet',
  '多台设备能节约多少时间？','一项任务原本用时 100 分钟。其中 20 分钟必须串行，另外 80 分钟可以完全均分给多个工作单元，先忽略通信。','工作单元数',range(16),4,n=>{
    const time=20+80/n
    return step(n,[bar('单个执行',100,100,' 分'),bar('分工执行',time,100,' 分')],
      `总时长为 20 + 80 ÷ ${n} ≈ ${fixed(time)} 分钟，加速约 ${fixed(100/time)} 倍。即使用更多工作单元，也要等那 20 分钟串行步骤。`)
  })

model('eliza-1966',
  '跟着规则拼出一句回答','假设脚本按顺序检查「我想」「我喜欢」两个开头。命中时取出后面的文本，没有命中就使用通用追问。','替换输入',['我想旅行','我想学画','我喜欢读书','明天去旅行','我喜欢旅行'],'我想学画',s=>{
    const want=s.startsWith('我想'),like=s.startsWith('我喜欢')
    const reply=want?'为什么想'+s.slice(2)+'？':like?'能谈谈你喜欢'+s.slice(3)+'的原因吗？':'能多说一点吗？'
    return step(s,[['我想',want?100:0,want?'命中':'跳过'],['我喜欢',like?100:0,like?'命中':want?'未检查':'跳过']],
      `脚本回答「${reply}」试着保留「旅行」并改变句子开头。触发哪段模板，取决于规则怎样匹配。`)
  })

model('ulmfit-2018',
  '微调时开放多少层？','假设分类器有 4 层等大的表示网络，每层 100 万个参数，另有 10 万个参数的分类头一直参与训练。从最靠近输出的位置开始解冻。','解冻层数',range(4,0),1,n=>
    step(n,[bar('参与训练',10+100*n,410,' 万'),bar('保持冻结',400-100*n,410,' 万')],
      `当前有 ${10+100*n} 万个参数可以更新。冻结层仍参与前向计算，能否保留通用能力需要用原任务另行验证。`))

model('hle lm-calibration',
  '当模型说自己有八成把握','挑出 20 个被模型赋予 80% 置信度的答案。统计实际答对数，观察这一组的置信度与准确率是否一致。','实际答对数',range(20,0),12,n=>
    step(n,[probability('置信度',.8),probability('准确率',n/20)],
      `这组的差距为 ${Math.abs(n-16)*5} 个百分点。${n===16?'组内恰好一致，仍要看其他置信度区间。':n<16?'模型在这组样本上过于自信。':'这组的准确率高于模型的自我估计。'}小样本结果可能因抽样而波动。`))

model('rope',
  '让两个方向随位置旋转','设二维查询和键起初都指向右方，每走一个位置就旋转 15°。查询在位置 4，移动键的位置。再把两者同时右移 3 格。','键的位置',range(10,0),7,n=>{
    const diff=(n-4)*15, dot=Math.cos(diff*Math.PI/180)
    return step(n,[bar('原始点积',dot,1),bar('平移点积',Math.cos(((n+3)*15-7*15)*Math.PI/180),1)],
      `原来相差 ${n} − 4 = ${n-4} 格。平移后相差 ${n+3} − 7 = ${n-4} 格。点积都是 cos(${diff}°) ≈ ${fixed(dot)}。真实模型使用多组旋转频率。`)
  })

model('rmsnorm',
  '把整组数一起放大','让向量 [3, 4] 的每个分量都乘同一个正数。均方根是平方取平均后再开方。为方便计算，省略稳定项，缩放权重设为 1。','放大倍数',range(10),2,n=>{
    const rms=Math.sqrt(12.5)*n
    return step(n+' 倍',[bar('输入首项',3*n,30),bar('归一首项',3*n/rms,30)],
      `输入 [${3*n}, ${4*n}] 的均方根约为 ${fixed(rms)}。两个分量都除以这个数，得到约 [0.85, 1.13]。一起放大输入，归一化结果保持不变。`)
  })

model('swiglu',
  '一道门如何控制另一条分支？','固定内容分支的数值为 2。另一条分支的输入为 x，经过 Swish 后得到 x ÷ (1 + e 的 −x 次方)，再与内容相乘。条长表示绝对值。','门的输入 x',range(10,-10).map(i=>i/2),1,x=>{
    const gate=x/(1+Math.exp(-x))
    const row=(label,v)=>[label,Math.abs(v)*10,String(fixed(v))]
    return step(x,[row('门的值',gate),row('输出',2*gate)],
      `门的值约为 ${fixed(gate)}，乘以 2 后约为 ${fixed(2*gate)}。调到负数区间，可以看到门的值越过零点后又逐渐接近零。`)
  })

model('mhc',
  '两条通路怎样混合？','第一条通路起始为 8，第二条为 2。每条都保留相同比例的自身信号，并把其余部分交给另一条。','保留比例',range(10,0),8,n=>{
    const a=n/10
    return step(pct(a),[bar('第一条',8*a+2*(1-a),10),bar('第二条',2*a+8*(1-a),10)],
      `第一条得到 8 × ${fixed(a)} + 2 × ${fixed(1-a)} = ${fixed(2+6*a)}。两条合计始终为 10。这只演示双随机矩阵的混合步骤。`)
  })

model('rome anthropicfeatures anthropiccircuits',
  '干预一条路径，输出能变多少？','假设一个简化网络有两条线性通路，对某个输出分数分别贡献 6 和 4。只逐渐削弱第一条通路，第二条保持原样。','第一条保留比例',range(10,0),5,n=>
    step(pct(n/10),[bar('原始分数',10,10),bar('干预后',4+.6*n,10)],
      `干预后的分数为 4 + 6 × ${n/10} = ${fixed(4+.6*n)}。真实网络可能有非线性交互，某条通路影响分数，也可能有其他通路在传递相似信息。`))

model('prompt-tuning-2021',
  '一小段软提示有多大？','固定词向量维度为 1024，冻结主模型，为每个软提示位置训练一个新向量，使用 32 位浮点数保存。','提示长度',[1,2,4,8,16,32,64,128],16,n=>
    step(n+' 个位置',[bar('当前提示',4*n,512,' KiB'),bar('128 个位置',512,512,' KiB')],
      `需要训练 ${n} × 1024 = ${n*1024} 个参数。每个数占 4 字节，这组提示总计 ${4*n} KiB。未计入训练时的梯度和优化器状态。`))

model('bpe-2015',
  '合并一次，序列会缩短多少？','把 banana 拆成六个字符。先合并相邻的 a 和 n，再把 b 与第一个 an 合并。每一步都把相邻的两个单位变成一个。','合并轮数',range(2,0),1,n=>{
    const parts=[['b','a','n','a','n','a'],['b','an','an','a'],['ban','an','a']][n]
    return step(n,[bar('初始长度',6,6),bar('现在长度',parts.length,6)],
      `当前切法为「${parts.join(' | ')}」。文本仍能拼回 banana。此处预先指定合并顺序，实际训练会从语料里统计相邻单位的频率。`)
  })

model('engram',
  '重复片段能命中多少次？','把 20 个词组交给一个简化系统。前 5 种常见搭配已经存好向量，遇到它们可以直接查表。假设其他片段仍要现场计算。','命中查表的次数',range(20,0),12,hits=>
    step(hits,[bar('直接查表',hits,20,' 次'),bar('现场计算',20-hits,20,' 次')],
      `命中率为 ${pct(hits/20)}，还要计算 ${20-hits} 次。查表也有存储和访存成本，实际系统还要把取出的表示与当前语境融合。`))

model('gpt6-sol',
  '共享前缀复用几次才划算？','10 次请求各有相同的 1000 个前缀 token 和 200 个独立 token。设未缓存时每千个输入 token 的成本为 1，命中缓存时为 0.2，首次请求要完整计算。','后续命中次数',range(9,0),5,hits=>
    step(hits,[bar('没有缓存',12,12),bar('复用前缀',12-.8*hits,12)],
      `只计算输入成本，节省了 ${hits} × (1 − 0.2) = ${fixed(hits*.8)} 个单位。例子使用假定费率，对照实际服务还要核对缓存命中条件、输出费用和存储费用。`))

model('zero-memory',
  '把优化器状态分摊到多张卡','假设训练时要保存 16 GB 优化器状态。比较每张卡都存全量与在数据并行组内均匀切分的单卡占用。','卡数',[1,2,4,8,16],4,n=>
    step(n,[bar('完整副本',16,16,' GB'),bar('平均切分',16/n,16,' GB')],
      `每张卡只需 16 ÷ ${n} = ${16/n} GB。模型参数、梯度和临时缓冲区另计。同步更新需要通信，显存节省比例不能直接换算成训练加速比。`))

model('deepseek-v32',
  '从长上下文里挑出少量位置','一次查询可以访问 64 个历史位置。先用索引打分，再选得分最高的 K 个位置做精细计算，远处的位置也可能被选中。','保留位置数',[1,2,4,8,16,24,32,48,64],8,k=>
    step(k,[bar('完整计算',64,64),bar('筛选之后',k,64)],
      `精细计算保留 ${k} ÷ 64 ≈ ${pct(k/64)} 的配对。还要计入索引打分和读取的开销，并验证删掉的位置是否包含解题需要的信息。`))

model('self-consistency',
  '按最终答案投票','同一题采样 9 条推导。前几条给出 12，剩余的都给出 15。只统计最后的答案，把不同措辞但相同数值的结果归为一组。','回答 12 的条数',range(9,0),4,n=>
    step(n,[bar('答案 12',n,9,' 票'),bar('答案 15',9-n,9,' 票')],
      `按多数票选出 ${n>4?12:15}，领先 ${Math.abs(2*n-9)} 票。如果许多推导重复了同一个错误，得票最多的答案也会出错。`))

model('flashattention flashattention2',
  '分块时需要暂存多少分数？','对 256 个位置做双向注意力。设每次只暂存一个方形分数块，并在线更新归一化所需统计量。','块的边长',[16,32,64,128,256],64,b=>
    step(b,[bar('完整矩阵',65536,65536),bar('单个分块',b*b,65536)],
      `共处理 ${(256/b)**2} 块，仍覆盖 65536 对位置。单块只含 ${b*b} 个分数。图中省略输入、输出和中间统计量，不能用条长直接估算总显存。`))

model('mamba',
  '一次状态更新能留下多少旧信息？','把一次递推简化为旧状态与新信号加权求和。设旧状态为 8，新信号为 2，改变由输入决定的保留比例。','旧状态保留比例',range(10,0),7,n=>
    step(pct(n/10),[bar('旧值贡献',.8*n,8),bar('新值贡献',.2*(10-n),8)],
      `更新后为 8 × ${n/10} + 2 × ${(10-n)/10} = ${fixed(2+.6*n)}。保留比例小，状态更新更快。真实状态空间模型同时更新多个分量。`))

model('flashmla vllm',
  '分页能减少多少空位？','一条序列最长 64 个 token。连续预留方案一次留足 64 个位置，分页方案每页 8 个位置，页满后再分配。','序列长度',range(64),19,n=>{
    const pages=Math.ceil(n/8)
    return step(n,[bar('一次预留',64,64),bar('按页分配',pages*8,64)],
      `占用 ${pages} 页，页内剩余 ${8*pages-n} 个位置。相比直接预留少分配 ${64-8*pages} 个位置。页表本身也有开销。`)
  })

model('deepseekmath deepseek-r1 dapo',
  '同一份回答，在组内算高分吗？','一题采样 4 个答案，其中 3 个得分固定为 2、5、8。调节第四个答案的得分，先看它减去组内均值后的结果。','第四份得分',range(10,0),6,n=>{
    const mean=(2+5+8+n)/4
    return step(n,[bar('第四份',n,10,' 分'),bar('组内均值',mean,10,' 分')],
      `差值为 ${n} − ${mean} = ${n-mean}。${n>mean?'这份回答高于组内平均。':n===mean?'这份回答恰好等于组内平均。':'这份回答低于组内平均。'}这里只演示相对比较，未包含方差归一化或策略更新。`)
  })

model('recipe',
  '小批量训练里还剩多少个错例？','固定 16 条标签确定且互不冲突的训练样本，关闭数据增强。先观察模型能否记住这个小批次，再考虑扩大训练。','已拟合的样本数',range(16,0),12,n=>
    step(n,[bar('已拟合',n,16,' 条'),bar('待排查',16-n,16,' 条')],
      `小批次准确率为 ${pct(n/16)}。${n<16?'如果训练很久仍有错例，先检查输入与标签的对应关系、梯度和参数更新。':'模型能记住这批训练样本，还要在未参与训练的数据上检验效果。'}`))

model('albert-2019 distilbert-2019',
  '减少重复参数和减少层数有何区别？','假定有 12 次连续计算，每一层权重占 10 MB。可以让多层复用相同权重，也可以训练一个层数更少的学生模型。两种做法都只保存 N 组权重。','独立权重组数',[1,2,3,4,6,12],6,n=>
    step(n,[bar('共享后层数',12,12,' 层'),bar('学生层数',n,12,' 层')],
      `两者都需要 ${10*n} MB 保存权重。共享权重的网络依然要执行 12 层，较浅网络只执行 ${n} 层。这里仅统计主体层的存储和次数。`))

model('reward-overoptimization alignment-tax',
  '同一批模型，两项指标同步吗？','给定五个虚构训练检查点。训练目标分数随训练提高，同时保留一项独立评测，检查目标分数之外的变化。两个指标均按百分制记。','检查点',range(5),3,n=>{
    const target=[52,63,72,80,91][n-1],independent=[66,70,75,72,63][n-1]
    return step(n,[bar('目标分数',target,100),bar('独立评测',independent,100)],
      `第 ${n} 个检查点的目标分数为 ${target}，独立评测为 ${independent}。这组假设数据里，按前一项选第 5 个，按后一项选第 3 个。实际取舍取决于模型的使用目标。`)
  })

model('unfaithful-cot',
  '改变无关提示，解释能反映影响吗？','用相同的 20 道题做配对实验，只在第二轮添加与题意无关的暗示。假设两轮的文字解释都没有提及暗示。','改选答案的题数',range(20,0),6,n=>
    step(n,[bar('答案变化',n,20,' 题'),bar('答案不变',20-n,20,' 题')],
      `改选率为 ${pct(n/20)}。还需重复不加暗示的实验，测量采样自身带来的波动，再判断变化是否与暗示有关。`))

model('realtoxicityprompts-2020',
  '多次续写，至少一次越过阈值的概率有多高？','设同一段提示的续写中，每次有 5% 的概率被检测器标记。先假设各次采样相互独立。','采样次数',range(25),10,n=>
    step(n,[probability('单次标记',.05),probability('至少一次',1-.95**n)],
      `全部未被标记的概率为 0.95 的 ${n} 次方。至少一次被标记的概率约为 ${pct(1-.95**n)}。检测器有误差，比较结果时要对齐采样次数。`))

model('turing-1950',
  '只靠文字能辨认回答者吗？','安排 20 轮独立的二选一辨认。每轮一人一机，随机安排位置，判断者需要指出哪一位是机器。','辨认正确的轮数',range(20,0),12,n=>
    step(n,[probability('辨认正确',n/20),probability('随机猜测',.5)],
      `这次辨认正确率为 ${pct(n/20)}。随机猜测的期望是 50%，具体结果会波动。要评价辨认表现，还需记录问题、时长与样本量。`))

model('model-collapse collapse-accumulation',
  '新生成的样本会挤掉多少原始数据？','初始有 1000 条原始样本。每轮加入 200 条新合成样本。一种做法保留全部，另一种固定容量为 1000，按先入先出替换最旧的数据。','加入轮数',range(10,0),3,n=>
    step(n,[probability('持续积累',1000/(1000+200*n)),probability('定量替换',Math.max(0,1-.2*n))],
      `图中比较原始样本占比。持续积累时还保留 1000 条原始样本，定量替换时剩下 ${Math.max(0,1000-n*200)} 条。数据构成改变，模型质量还要单独评测。`))

model('contamination-test',
  '原始顺序的分数有多特别？','把原始顺序与 19 种随机排列一起打分，分数越高表示模型越偏好该顺序。假设没有并列，改变原始顺序的名次。','原始顺序名次',range(20),2,n=>
    step(n,[bar('分数更高',n-1,19,' 组'),bar('分数更低',20-n,19,' 组')],
      `把原始顺序也算进去，分数至少与原始顺序一样高的比例为 ${n}/20 = ${pct(n/20)}。这个小例子只解释排列比较，判断污染还要检验可交换性等前提。`))

model('nlp-from-scratch',
  '几种任务共用一张词表？','每个任务需要一张 10 MB 的词向量表和一个 2 MB 的独立输出层。比较完全分开与只共用词向量表的占用。','任务数',range(8),4,n=>
    step(n,[bar('独立保存',12*n,96,' MB'),bar('共用词表',10+2*n,96,' MB')],
      `独立保存需要 ${12*n} MB，共享后需要 10 + 2 × ${n} = ${10+2*n} MB。任务越多，重复存储越少。共享后各任务的表现仍要分别测。`))

model('negative-sampling-2013',
  '一次正例配多少个负例？','假设只比较训练一对词时输出端要计算的点积。小词表有 100 个词，负采样每次只检查一个正例和 K 个负例。','负例数',range(20),5,k=>
    step(k,[bar('全词表',100,100,' 次'),bar('负采样',k+1,100,' 次')],
      `本轮点积从 100 次减到 ${k+1} 次。负采样学的是区分正负词对的目标，不能直接把这些分数看成对整个词表归一化的概率。`))

model('dpo',
  '相对参考模型，偏好有多大变化？','为便于计算，假设只有两个完整回答。参考模型给优选回答的概率是 60%，给另一个回答的概率是 40%。','当前优选概率',range(19),14,n=>{
    const ratio=(n/(20-n))/(.6/.4)
    return step(pct(n/20),[probability('参考模型',.6),probability('当前模型',n/20)],
      `两条回答的概率比相对参考模型变为 ${fixed(ratio)} 倍。取自然对数，得到约 ${fixed(Math.log(ratio))}。这个相对差值还要乘以系数再进入 DPO 损失函数。`)
  })

model('bloom qwen2 ernie3-2021',
  '按篇数还是按词元分配训练量？','混合两批资料，每批各 100 篇。甲平均每篇 100 个 token，乙的长度可调。把全部 token 都用于训练。','乙每篇词元数',range(10).map(n=>n*50),200,n=>
    step(n,[probability('甲的占比',100/(100+n)),probability('乙的占比',n/(100+n))],
      `两批资料各占一半的篇数，乙却贡献了 ${n*100} 个 token，约占 ${pct(n/(100+n))}。语种、格式和分词方式都会改变这个比例。`))

model('opt olmo olmo3 nanochat-round1 pythia',
  '多久保存一个训练检查点？','一共更新 1000 步，每份检查点占 4 GB。观察从第 0 步起定期保存时，需要留多少空间才能在之后回看。','间隔步数',[50,100,125,200,250,500],200,n=>{
    const count=1000/n+1
    return step(n,[bar('逐 50 步',84,84,' GB'),bar('当前计划',count*4,84,' GB')],
      `需保留 ${count} 份，共 ${count*4} GB。只比较相邻检查点时，若性能发生突变，最初只能把它定位到 ${n} 步的区间内。`)
  })

model('qwen25 sonnet gemini3 bagel gpt63-astra webarena tooltalk osworld gpt54',
  '表面完成的任务有多少通过了验收？','10 个任务里有 8 个看起来已经完成。逐个检查文件、字段或操作后的状态，把缺漏和回归问题算作验收失败。','验收未通过的个数',range(8,0),3,n=>
    step(n,[probability('表面完成',.8),probability('实际通过',(8-n)/10)],
      `按完整验收条件，只通过了 (8 − ${n}) ÷ 10 = ${pct((8-n)/10)}。核对结果时，要保存输入、版本和可复查的输出。`))

model('tensorrt-llm flashinfer',
  '长短请求混跑，空出来的槽位怎么办？','两条并行通道里，长请求需要 16 步，短请求提前结束。假设后续请求充足，每个空位都能立即补上一个新请求。','短请求步数',range(16),5,n=>
    step(n,[probability('等整批结束',(16+n)/32),probability('随时补位',1)],
      `共 32 个计算位置。固定批次闲置 ${16-n} 个，随时补位可以利用它们。实际吞吐还会受缓存容量和调度开销影响。`))

model('deepseek-v3',
  '最忙的专家决定了多少等待时间？','把 32 个等成本任务分给两台设备，每台每拍只能处理一个，两个设备同时启动。观察工作量不均匀时的瓶颈。','分给甲的任务',range(32,0),23,n=>
    step(n,[bar('甲的耗时',n,32,' 拍'),bar('乙的耗时',32-n,32,' 拍')],
      `本轮要等 ${Math.max(n,32-n)} 拍，空闲较早的设备要多等 ${Math.abs(32-2*n)} 拍。两边各处理 16 个任务时，总等待时间最短。`))

model('v3post qwen3-omni gpt4o qwen25-omni gemini4-neon',
  '生成更快，总等待时间能缩短多少？','第一次输出前需要 2 秒准备时间，此后要连续输出 120 个单位，不计网络抖动。比较准备时间与后续生成时间。','每秒输出单位数',[10,15,20,30,40,60,80,120],30,n=>
    step(n,[bar('开始前',2,12,' 秒'),bar('持续生成',120/n,12,' 秒')],
      `从请求发出到全部返回，约需 2 + 120 ÷ ${n} = ${fixed(2+120/n)} 秒。只把生成速度翻倍，开始前的 2 秒仍然存在。`))

model('gemini qwen3-vl gemini25',
  '视频时间和采样帧怎样对应？','从第 0 秒开始等间隔取帧。一个动作发生在 2.3 秒，找到这之前最近的采样帧。条形图按 3 秒为满格。','每秒采样帧数',[1,2,3,4,5,6,8,10,12,15,24,30],4,n=>{
    const frame=Math.floor(23*n/10),time=frame/n
    return step(n,[bar('动作发生',2.3,3,' 秒'),bar('采样位置',time,3,' 秒')],
      `从 0 开始编号，最近帧编号为 ${frame}，时间约为 ${fixed(time)} 秒，差约 ${fixed((2.3-time)*1000)} 毫秒。对齐字幕或音频时，要同时保留采样时间。`)
  })

model('o1 kimi-k15 s1-scaling claude37 qwen3 limo',
  '固定词元预算，能容纳几次完整推导？','有 8192 个 token 可以用于推导，每次推导占用的长度相同。为便于对照，单独计算推导部分，不计最终回答与验证。','每条推导的长度',[256,512,768,1024,1536,2048,3072,4096,6144,8192],1536,n=>{
    const count=Math.floor(8192/n)
    return step(n+' token',[bar('单条用量',n,8192),bar('合计用量',count*n,8192),bar('剩余预算',8192-count*n,8192)],
      `能容纳 ${count} 条完整推导，还剩 ${8192-count*n} 个 token。把算力用于更长的单条推导或更多次尝试，有不同的验证成本。`)
  })

model('rl-capacity',
  '一次答对和多次至少答对一次','固定 100 道题。甲在其中 50 道上每次必对，其他题总错。乙在其中 80 道上每次独立地有一半机会答对，其余总错。','每题尝试次数',range(10),3,n=>
    step(n,[probability('甲的覆盖',.5),probability('乙的覆盖',.8*(1-.5**n))],
      `以至少一次答对计，乙的期望覆盖率为 80% × (1 − 0.5 的 ${n} 次方) ≈ ${pct(.8*(1-.5**n))}。评价模型前需明确是否允许重复尝试。`))

model('mcp',
  '多套应用分别接入，需要几份适配？','假设有 4 个客户端需要连接同一批数据源。逐对接入时每对一份，采用共同协议时每个客户端和数据源各维护一份。','数据源数量',range(12),6,n=>
    step(n,[bar('逐对连接',4*n,48,' 份'),bar('共同协议',4+n,48,' 份')],
      `逐对连接要做 4 × ${n} = ${4*n} 份适配，共同协议下为 4 + ${n} = ${4+n} 份。鉴权、访问范围与兼容性仍要逐项检查。`))

model('opus5',
  '一次成功交付究竟花多少钱？','假设 20 次执行每次成本固定为 3 个单位，失败时也已消耗资源。用总成本除以通过验收的任务数。','验收成功数',range(20),12,n=>
    step(n,[bar('每次执行',3,60),bar('每次成功',60/n,60)],
      `20 × 3 ÷ ${n} ≈ ${fixed(60/n)} 个单位。用相同验收标准衡量时，失败和返工都会影响实际的成功成本。`))

model('mt-bench',
  '交换顺序后，裁判还会选它吗？','用 20 组回答做两轮评判。第二轮只交换展示顺序，把评判结果换回原始回答编号再核对。','改判的组数',range(20,0),5,n=>
    step(n,[probability('保持选择',1-n/20),probability('改判',n/20)],
      `两轮的一致率为 ${pct(1-n/20)}。改判可能来自顺序或采样波动，还要重复原顺序的评判，估计基础波动。`))

model('kivi',
  '把缓存压到更低位宽','一段缓存存储 800 万个数，用 16 位表示时占 16 MB。假设全部使用同一位宽，不计分组参数和高精度残留。','每个数的位数',[2,3,4,6,8,12,16],2,n=>
    step(n,[bar('原始缓存',16,16,' MB'),bar('压缩缓存',n,16,' MB')],
      `理想体积为 800 万 × ${n} ÷ 8 字节，即 ${n} MB。相同位宽下，沿不同维度分组可能影响误差，还要单独测量模型质量。`))
