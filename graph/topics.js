// Topics are curated reading sequences. Each branch groups articles by a shared question.
const topics = [
  ['agents','智能体工程','为一个自动实验助手设计从唤醒、规划到验收的完整流程。','画出一次失败后的重试流程，标出谁触发、谁决策、谁验收。',[
    ['任务启动','谁来决定智能体何时工作？',[
      ['x/always-on-agents','事件唤醒','用测试失败的例子区分触发条件与验收条件，列出一次不该自动修复的情况。'],
      ['x/autoresearch','自动实验','把一次实验拆成修改、运行和评分。写下保留改动的标准，想想只看一个指标会漏掉什么。']]],
    ['多步决策','任务开始后，智能体如何安排和修正动作？',[
      ['papers/agentic-distillation','长程规划','对比多位老师提供的行动轨迹，找出早期决策可能影响最终结果的地方。'],
      ['papers/reasoning-on-demand','按需推理','给广告投放计划设置一个检查点，说明为什么此时值得多花一次推理成本。']]],
    ['工具与记忆','跨越多次工具调用，怎样减少等待并保留经验？',[
      ['papers/specbox-agent-serving','SpecBox','画出指令生成与沙箱准备的时间线，圈出能并行的部分，考虑预测失败时的代价。'],
      ['papers/zero-mem','Zero-Mem','跟踪一条工具输出怎样变成记忆。检查下次任务能否从这条记忆回到原始记录。']]]
  ]],
  ['evidence','检索与证据','设计一条可回查的问答流程，从定位资料到验证答案。','任选一份图文资料，为答案附上页码和局部证据，再设计一次检索失败时的补救动作。',[
    ['定位原文','面对长文档，如何决定先读哪一页？',[
      ['papers/beyond-topk','Beyond Top-K','对比切块检索和直接浏览财报，举例说明表头与数字被分开后会丢失哪些信息。'],
      ['papers/decorag-documents','DeCoRAG','给一张图文混排的页面写一段概述，再决定要放大哪个区域，解释概述对检索的影响。']]],
    ['核对出处','找到候选内容后，哪些片段真正支持答案？',[
      ['papers/evidence-attribution','证据归因','分别检查文字是否读对、位置是否框对。试着用原文复述帮助定位。'],
      ['papers/memchain-agent-memory','MemChain','把长篇对话记忆压缩成几条能支持结论的证据，检查删去某一条后结论是否仍成立。']]],
    ['动态感知','当输入太多或信息不够，模型该看哪里？',[
      ['papers/rltr','RLTR','给同一张图片换两个问题，标出两次都要保留的视觉 token，解释哪些区域可以舍弃。'],
      ['papers/cader-long-video','CADER','把静态图片换成长视频。找出第一次观察遗漏的线索，写出触发回看的条件。'],
      ['papers/touch-vla','指尖触觉','找一个仅靠视觉难以判断的操作瞬间，解释增加触觉后可以怎样修正动作。']]]
  ]],
  ['reason','推理策略','在固定预算下选择推理方法，并判断哪些思考过程可以被观察。','给同一道题设计两种等预算解法，分别记录正确率和可解释性的评价方式。',[
    ['分配预算','相同的计算量可以怎样分配？',[
      ['papers/sample-more-reflect-less','采样与反思','固定可用的 token 数，分别分配给独立作答和反复改写。说明投票在哪些错误面前会失效。'],
      ['papers/inference-time-controllers','CALM','把作答策略看成可替换的规则，思考怎样用训练时没见过的规则检验适应性。']]],
    ['生成顺序','答案与推理文字之间有哪些依赖？',[
      ['papers/answer-first-dllm','先答后想','标记答案和中间步骤各自确定的时刻，判断哪些文字还有机会影响答案。'],
      ['papers/invisible-reasoning','不可见推理','比较可读步骤和无明显语义的 token，设计一个保持长度不变的对照实验。']]],
    ['推荐场景','排序目标与内部推理如何影响推荐结果？',[
      ['x/x-algorithm','X 推荐算法','调整一次回复概率，观察候选内容的排序变化，分清预测行为和最终打分。'],
      ['papers/larec-latent-reasoning','LaRec','把推理放到推荐模型内部，列出需要同时衡量的排序质量和生成延迟。']]]
  ]],
  ['systems','模型与加速','从模型结构出发，区分减少计算、降低精度和减少生成步骤的代价。','给视频生成系统列一张优化表，为每种方法配一个速度指标和一个质量指标。',[
    ['架构基础','大型模型如何分配计算？',[
      ['reports/kimi-k3','Kimi K3','沿着一个 token 的路径，区分注意力负责的信息交互和专家模块负责的处理。']]],
    ['注意力开销','哪些计算可以复用、略过或降低精度？',[
      ['papers/pivot-sparse-attention','PIVOT','比较相邻查询的候选集合，圈出可共用的检索工作和仍需单独处理的部分。'],
      ['papers/mxattention-mxfp4','MXAttention','调节缩放系数，观察极值与小数值的量化误差，说明何时需要更细的分组。']]],
    ['生成质量','生成加速后，画面与训练信号可能怎样变化？',[
      ['papers/sol-attn-video','Sol-Attn','观察视频中的重复区域和运动边缘，预测减少注意力计算最容易损失哪些细节。'],
      ['papers/cfg-diffusion-distillation','CFG 蒸馏','分别检查两条引导分支的误差，再看组合误差，说明为什么只看最终输出可能漏掉问题。']]]
  ]],
  ['trust','评测与可信度','给一项 AI 能力声明设计可复查的验证方案。','挑一条行业消息，列出原始主张、可能误判的信号，以及能够推翻主张的测试。',[
    ['定义能力','演示里的能力具体指什么？',[
      ['news/2026-12-18','行业周报 01','选一条产品演示，改写成有输入、预期行为和失败标准的测试任务。']]],
    ['检查回答','能从文字解释和模型内部找到哪些错误信号？',[
      ['papers/cot-unfaithfulness','思维链可信度','分别给解题过程和最终答案打分，找出解释流畅却答错的情况。'],
      ['papers/d-score','D-Score','将观察点移到隐藏状态，列出幻觉检测的误报和漏报各会带来什么后果。']]],
    ['检查裁判','自动打分会被训练数据影响吗？',[
      ['papers/reward-model-memory','奖励模型记忆','保持含义不变，改写训练样本的措辞。对照评分变化，判断裁判是否依赖熟悉的表述。']]]
  ]]
].map(([id,name,goal,exercise,branches])=>{
  const groups = branches.map(([label,question,items])=>({
    label,question,steps:items.map(([key,short,task])=>({
      article:window.REVIEWS.find(a=>a.id===key), short,task,question,label
    })).filter(s=>s.article)
  })).filter(g=>g.steps.length)
  return {id,name,goal,exercise,groups,steps:groups.flatMap(g=>g.steps)}
}).filter(t=>t.steps.length)

// Each pair works in both directions. Unlisted peers share the branch question.
const comparisons=[
  ['事件唤醒','自动实验','比较启动一次修复和保留一次改动的条件，哪些需要人工判断？'],
  ['长程规划','按需推理','老师教出的计划何时需要在执行中重新检查？'],
  ['SpecBox','Zero-Mem','同一次工具调用，调用前能提前准备什么，调用后又该记住什么？'],
  ['Beyond Top-K','DeCoRAG','沿目录翻页和先看整页描述，对跨页表格各有什么局限？'],
  ['证据归因','MemChain','文档框选与对话摘录分别要保留哪些上下文，才能让人复查？'],
  ['RLTR','CADER','对比图像裁剪和视频回看，遗漏的信息还能找回来吗？'],
  ['RLTR','指尖触觉','一边筛掉冗余视觉信息，一边补充触觉，怎样判断任务真正需要什么？'],
  ['CADER','指尖触觉','回放历史画面与感知当下接触，分别弥补了哪些视觉盲点？'],
  ['采样与反思','CALM','选择作答策略后，怎样检验模型是否适应这套规则？'],
  ['先答后想','不可见推理','对照改变生成顺序和改变 token 内容，哪种实验能检验文字对答案的影响？'],
  ['X 推荐算法','LaRec','从候选打分读到内部推理，增加计算能否改善排序？'],
  ['PIVOT','MXAttention','共享候选和降低精度各省了什么，误差又分别从哪里来？'],
  ['Sol-Attn','CFG 蒸馏','分别从注意力计算和蒸馏目标检查生成质量可能受损的环节。'],
  ['思维链可信度','D-Score','把错误答案的文本解释与隐藏状态放在一起，比较可观察的信号。']
]
const bridges=[
  ['事件唤醒','行业周报 01','把产品里的实时交互拆成事件，哪些输入应该触发一次行动？'],
  ['自动实验','奖励模型记忆','实验筛选和奖励打分都依赖裁判。怎样发现评分标准被利用？'],
  ['长程规划','CALM','对比从老师轨迹学习规划与从多种解题规则学习适应性。'],
  ['按需推理','采样与反思','一个决定何时检查，一个决定如何花掉检查预算。'],
  ['SpecBox','PIVOT','对照提前准备和共享检索，区分隐藏延迟与减少工作量。'],
  ['Zero-Mem','MemChain','沿着记忆的生命周期，从记录来源读到提取证据。'],
  ['Beyond Top-K','PIVOT','对比文档和注意力中的候选筛选，各自可能漏掉什么？'],
  ['DeCoRAG','不可见推理','比较显式写出的页面描述与难以读懂的中间 token 有什么作用。'],
  ['证据归因','D-Score','并排检查答案的外部出处和模型内部的幻觉信号。'],
  ['RLTR','Sol-Attn','比较按问题裁剪图像输入与减少视频生成中的注意力计算。'],
  ['CADER','按需推理','信息不足时，什么时候值得回看或重新规划？'],
  ['指尖触觉','长程规划','接触反馈可以怎样改变机械手接下来的动作序列？'],
  ['先答后想','思维链可信度','答案已经确定之后写出的步骤，还能解释答案的成因吗？'],
  ['X 推荐算法','奖励模型记忆','比较行为预测分和偏好评分各自可能继承的数据偏差。'],
  ['LaRec','D-Score','一个用内部状态做推荐，一个从内部状态寻找风险信号。'],
  ['Kimi K3','不可见推理','从结构和行为两个角度理解模型如何在内部处理信息。'],
  ['MXAttention','RLTR','对比降低每个数值的精度与减少参与计算的 token 数。'],
  ['CFG 蒸馏','长程规划','同样是蒸馏，生成模型和规划智能体分别从老师那里学什么？']
]
const findTopic=key=>topics.find(t=>t.id===key||t.steps.some(s=>s.article.id===key))||topics[0]
const el=id=>document.getElementById(id)
const escapeText=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function switcher(active){
  const keepFocus=el('topics').contains(document.activeElement)
  el('topics').innerHTML=topics.map(t=>`<a href="#${t.id}" ${t===active?'aria-current="true"':''}>${t.name} <small>${t.steps.length}</small></a>`).join('')
  if(keepFocus)el('topics').querySelector('[aria-current]').focus({preventScroll:true})
}
