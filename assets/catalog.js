window.REVIEWS = [
  {
    "id": "news/2026-12-18",
    "href": "news/2026-12-18/index.html",
    "type": "news",
    "topic": "行业动态",
    "title": "AI 行业周报 · 第 01 期",
    "summary": "从可打断的语音助手到智能体搭建仿真场景，读懂四家团队的六条新进展。",
    "arxiv": "",
    "original": "收录 2026-12-11 至 12-17 的 6 条一手动态，覆盖 NVIDIA Omniverse、GitHub Copilot 与 Xcode、Gemini Live、Lyria 4、Skydive 和 GPT-6.3 Astra。可按方向筛选，展开各条的工程验证建议。",
    "color": "blue",
    "date": "2026-12-18",
    "deep": "gemini-live",
    "focus": "全双工模型的适用范围",
    "brief": [
      "本期关注三类变化。智能体能接手更多软件操作，语音模型能在说话时听取纠正，音乐模型可以局部改写作品。",
      "用仿真场景、Xcode、桌面操作和持续编程任务，观察软件如何给人保留检查和接管的机会。",
      "区分正式可用、分批开放和开发者案例。每条动态都附发布方原文，并列出一个可自行验证的问题。"
    ]
  },
  {
    "id": "x/autoresearch",
    "href": "x/autoresearch/index.html",
    "type": "x",
    "topic": "LLM 智能体",
    "title": "Karpathy 的 autoresearch",
    "summary": "让智能体在一张 GPU 上跑一夜，哪些改动值得保留？亲手给四轮实验打分。",
    "arxiv": "",
    "original": "从 Andrej Karpathy 的 X 帖子 追到项目的实验规则与示例日志。逐轮判断保留、回退或失败，再估算单卡实验预算。",
    "color": "teal",
    "date": "2026-12-18",
    "deep": "s2",
    "focus": "失败日志与实验排名",
    "brief": [
      "同一张 GPU 上，每一轮训练都给五分钟。人规定实验规则，智能体修改训练代码，再选择保留还是回退。",
      "比较相同验证集上的每字节损失，越低越好。要从一晚的总预算中扣掉启动、编译和验证时间。",
      "显存溢出时，示例日志用零占位。若直接选最小值，会把一次失败认成冠军。短跑领先的方案也还需要长训验证。"
    ]
  },
  {
    "id": "papers/rltr",
    "href": "papers/rltr/index.html",
    "type": "papers",
    "topic": "多模态大模型",
    "title": "RLTR 视觉 token 剪枝",
    "summary": "看车身颜色，还是读站牌？换个问题，看看模型会保留图中的哪些区域。",
    "arxiv": "2612.10406",
    "original": "Text-Residual Visual Token Pruning for Efficient Vision-Language Models via Reinforcement Learning",
    "color": "indigo",
    "date": "2026-12-18",
    "deep": "data",
    "focus": "两种模型的视觉剪枝实测",
    "brief": [
      "同一张街景图，回答车身颜色和读出站名需要保留的区域不同。问题本身能帮助模型选择要细看的图块。",
      "RLTR 先估计画面各部分的重要性，再用文字问题修正排序。筛选器从固定的视觉语言模型那里获得训练反馈。",
      "Qwen3-VL-2B 保留 10% 的视觉 token 时，端到端计算量仍有 65.7%。文字识别分数下降尤其明显。"
    ]
  },
  {
    "id": "x/always-on-agents",
    "href": "x/always-on-agents/index.html",
    "type": "x",
    "topic": "LLM 智能体",
    "title": "谁来叫醒智能体？",
    "summary": "一次测试失败后，怎样判断要不要自动启动修复，又该由谁验收？",
    "arxiv": "",
    "original": "根据 Nader Dabit 的 X 长文及作者转载整理。模拟重复告警、授权范围和回归测试，区分自动启动、测试通过和人工验收。",
    "color": "amber",
    "date": "2026-12-18",
    "deep": "measure",
    "focus": "自动启动率与人工验收率",
    "brief": [
      "代码提交、定时检查和测试失败都能触发智能体。真正有用的是可复现、有权限处理的问题。",
      "把提交号、日志和复现步骤交给智能体，合并重复告警。修复后跑回归测试，再把结果交给人评审。",
      "作者披露的 30% 指自动启动的会话占比。衡量交付效果，还要看多少任务通过了测试和人工验收。"
    ]
  },
  {
    "id": "x/x-algorithm",
    "href": "x/x-algorithm/index.html",
    "type": "x",
    "topic": "推荐系统",
    "title": "X 推荐算法",
    "summary": "一条熟人的更新和一条陌生人的笔记，改变回复概率，谁的排名会更高？",
    "arxiv": "",
    "original": "从 @cb_doge 的短帖 出发，结合 xAI 开源代码 拆解候选召回、过滤与排序。调节预测回复概率，观察两条示例帖子何时交换名次。",
    "color": "rose",
    "date": "2026-12-18",
    "deep": "s1",
    "focus": "权重、概率和候选排名",
    "brief": [
      "一条帖子先要进入候选池，才有机会出现在推荐流。已关注账号和圈外内容有不同的召回方式。",
      "排序模型估计某个读者点赞、回复等行为的概率，再加权合并。即使是同一批帖子，换个读者也可能换顺序。",
      "示例只保留两项预测。线上还会考虑负反馈、内容可见性和作者重复，不能拿互动总数直接套公式。"
    ]
  },
  {
    "id": "papers/reasoning-on-demand",
    "href": "papers/reasoning-on-demand/index.html",
    "type": "papers",
    "topic": "LLM 智能体",
    "title": "按需推理 RoD",
    "summary": "用一笔广告预算试做调度员，判断什么时候该停下来检查智能体的计划。",
    "arxiv": "2612.06883",
    "original": "Reasoning on Demand for Production Multi-Agent Assistants",
    "color": "teal",
    "date": "2026-12-18",
    "deep": "data",
    "focus": "400 条请求的三种调度对比",
    "brief": [
      "多智能体助手可以先排好计划，在检索出错或准备提出重要变更时，再请模型判断下一步。",
      "例如暂停花费超标的广告组时，系统要核实返回的是单个广告组的金额，还是整个活动的总和。",
      "400 条请求中，按需推理的中位延迟为 43.9 秒，逐步推理为 85.8 秒。实验只生成变更提案，没有实际操作广告。"
    ]
  },
  {
    "id": "papers/answer-first-dllm",
    "href": "papers/answer-first-dllm/index.html",
    "type": "papers",
    "topic": "推理与思维链",
    "title": "dLLM 的「先答后想」",
    "summary": "如果答案比推理过程更早确定，扩散大模型还能把数学题算对吗？",
    "arxiv": "2608.05687",
    "original": "Answer First, Reason Later: Commitment Order in Diffusion LLMs",
    "color": "blue",
    "date": "2026-08-09",
    "deep": "ch4",
    "focus": "提交顺序与思维链的因果对照",
    "brief": [
      "扩散语言模型能先填后面的空格。如果过早锁定最终答案，接下来的推导可能已经无法改变结果。",
      "研究者跟踪每个位置何时固定，再把可提交的位置限制在当前进度附近，让推导有机会先影响结论。",
      "论文中的解码调整无需重新训练。窗口收得太窄会牺牲并行度，需要同时看准确率与每步提交的数量。"
    ]
  },
  {
    "id": "papers/beyond-topk",
    "href": "papers/beyond-topk/index.html",
    "type": "papers",
    "topic": "检索增强生成",
    "title": "Beyond Top-K",
    "summary": "读一份 780 页的财报，为什么直接翻到原文，比先切块再检索更有效？",
    "arxiv": "2608.06305",
    "original": "Beyond Top-K: Replacing Black-Box Retrieval with Interpretable Agentic Operations",
    "color": "teal",
    "date": "2026-08-09",
    "deep": "ch3",
    "focus": "检索方式的同题实测",
    "brief": [
      "财报里，数字和它的单位可能隔了十几行。只截取数字附近的几句话，读者很容易看错数量级。",
      "READ 让智能体先查目录、定位关键词，再连续阅读带行号的原文。读者也能顺着同一串行号核查。",
      "在这份财报的 51 道题上，READ 优于稠密检索，但和 BM25 的差距不显著。结论受文档结构和样本量限制。"
    ]
  },
  {
    "id": "papers/sample-more-reflect-less",
    "href": "papers/sample-more-reflect-less/index.html",
    "type": "papers",
    "topic": "推理与思维链",
    "title": "Sample More, Reflect Less",
    "summary": "同样的 token 预算，花在反思和改写上，还是多试几次再投票？",
    "arxiv": "2607.28576",
    "original": "Sample More, Reflect Less: Self-Refine and Reflexion Lose to Repeated Sampling at Equal Token Cost, from 1.5B to 7B",
    "color": "indigo",
    "date": "2026-08-03",
    "deep": "ch3",
    "focus": "相同 token 预算下的准确率",
    "brief": [
      "反思重写要额外花费 token。衡量它是否值得，应让独立尝试的方案也用上相同预算。",
      "把预算分给多次独立采样，用多数票选出答案，再把各个方法的成本与准确率画到同一张图上。",
      "论文的 36 组对照中，反思方法没有取得显著胜出。开放写作等难以按答案投票的任务需要另做比较。"
    ]
  },
  {
    "id": "papers/zero-mem",
    "href": "papers/zero-mem/index.html",
    "type": "papers",
    "topic": "LLM 智能体",
    "title": "Zero-Mem",
    "summary": "不让模型生成额外的 token，怎样给智能体留一份能追溯来处的长期记忆？",
    "arxiv": "2607.29377",
    "original": "Zero-Mem: Zero-Token Memory Operations for LLM Agents",
    "color": "amber",
    "date": "2026-08-03",
    "deep": "ch3",
    "focus": "检索深度与记忆开销",
    "brief": [
      "智能体可以先整理好谁在何时说过什么，到提问时再回到相关的原始记录。",
      "Zero-Mem 同时建立实体关系图和时间索引，按问题偏向混合两路检索结果，无须模型生成中间摘要。",
      "零 token 指记忆操作没有调用生成模型。建索引、检索仍需计算，最终作答也仍会消耗 token。"
    ]
  },
  {
    "id": "papers/cot-unfaithfulness",
    "href": "papers/cot-unfaithfulness/index.html",
    "type": "papers",
    "topic": "AI 安全与对齐",
    "title": "思维链可信吗？",
    "summary": "模型给出错误答案时，为什么更难从它写下的推理过程里看出破绽？",
    "arxiv": "2607.23458",
    "original": "Two Regimes of Chain-of-Thought Unfaithfulness: Behavioral Detection Fails Where Models Are Wrong",
    "color": "rose",
    "date": "2026-07-29",
    "deep": "ch3",
    "focus": "按答案对错分组的检测结果",
    "brief": [
      "写出来的推理并不总能解释答案。模型答错时，依赖外部行为的检测尤其容易失效。",
      "研究者把样本按最终答案是否正确分组，逐组比较删掉推理步骤、改变提示等检测方法。",
      "研究样本中，69% 的不忠实推理出现在答错组。把两组混在一起报告一个平均指标，可能高估检测效果。"
    ]
  },
  {
    "id": "papers/touch-vla",
    "href": "papers/touch-vla/index.html",
    "type": "papers",
    "topic": "具身智能与机器人",
    "title": "τ 机器人的指尖触觉",
    "summary": "让机械手一边看一边摸，体验触觉如何帮助它完成精细操作。",
    "arxiv": "2607.24485",
    "original": "τ: Learning Touch-Augmented Vision-Language-Action Models from Future Visual Supervision",
    "color": "indigo",
    "date": "2026-07-29",
    "deep": "ch4",
    "focus": "真机任务与移除触觉的对照",
    "brief": [
      "机械手插入零件时，接触后的细微偏差很难只靠摄像头发现。指尖触觉能补上这部分信息。",
      "训练时用触觉和动作预测未来画面的变化，帮助模型理解接触会带来什么后果。实际运行时可以移除这条预测分支。",
      "四项真机任务的平均完整成功率由 30% 提升到 71.25%。不同任务受益程度不同，精密插入仍怕环境干扰。"
    ]
  },
  {
    "id": "papers/decorag-documents",
    "href": "papers/decorag-documents/index.html",
    "type": "papers",
    "topic": "检索增强生成",
    "title": "DeCoRAG",
    "summary": "面对图文混排的文档，先描述整页再局部放大，能帮模型找准证据吗？",
    "arxiv": "2607.24554",
    "original": "DeCoRAG: Cognitive Decoupling and Semantic-Aware Cropping for Complex Document Understanding",
    "color": "teal",
    "date": "2026-07-29",
    "deep": "ch3",
    "focus": "文档问答与建图成本",
    "brief": [
      "复杂页面里，模型可能一直关注左上角，漏掉远处的图、表和说明。",
      "DeCoRAG 先给整页写概要，再结合图形边界和文字位置裁出局部区域，最后把细节对回原来的坐标。",
      "这样可以减少重复读取，但概要写错也会把后续步骤带偏。跨页表格还需要额外的关联机制。"
    ]
  },
  {
    "id": "papers/evidence-attribution",
    "href": "papers/evidence-attribution/index.html",
    "type": "papers",
    "topic": "多模态大模型",
    "title": "视觉文档的证据归因",
    "summary": "模型明明读对了文字，却框错了出处。让它复述原文再定位会怎样？",
    "arxiv": "2607.24651",
    "original": "Evidence Attribution in Visual Document Understanding without Coordinates or Region Labels",
    "color": "teal",
    "date": "2026-07-29",
    "deep": "ch3",
    "focus": "坐标定位和文字检索的对照",
    "brief": [
      "模型答对了问题，却可能指错支持答案的段落。把文字变成准确坐标本身就是一道题。",
      "先要求模型逐字引用原文，再把引用和解析出的文档块一一匹配。这样可以单独观察理解和定位两个步骤。",
      "文中部分实验的证据召回率从约 8% 提升到约 47%。没有可引用文字的图表仍然很难处理。"
    ]
  },
  {
    "id": "papers/mxattention-mxfp4",
    "href": "papers/mxattention-mxfp4/index.html",
    "type": "papers",
    "topic": "高效推理与压缩",
    "title": "MXAttention",
    "summary": "拖动量化标尺，看看缩放系数如何影响 4 位注意力计算的精度。",
    "arxiv": "2607.24377",
    "original": "MXAttention: Data-Free Optimal Scaling and Pre-Normalization Quantization for MXFP4 Attention",
    "color": "blue",
    "date": "2026-07-29",
    "deep": "ch3",
    "focus": "缩放边界与归一化公式",
    "brief": [
      "把注意力压到 4 位时，小数容易归零，大数又会被截断。缩放尺度同时影响这两端。",
      "研究从量化格式的约束中求出缩放边界 7.25，并让归一化的分母与输出累加使用同一组量化数据。",
      "这个边界依赖文中使用的数值格式和算法。部署时还要观察目标硬件的实际速度和生成质量。"
    ]
  },
  {
    "id": "papers/sol-attn-video",
    "href": "papers/sol-attn-video/index.html",
    "type": "papers",
    "topic": "视频生成",
    "title": "Sol-Attn",
    "summary": "生成视频时，怎样省下一部分注意力计算，又尽量保留画面细节？",
    "arxiv": "2607.24027",
    "original": "Sol-Attn: Accelerating Video Generation Inference via On-the-Fly Attention Sparsification",
    "color": "rose",
    "date": "2026-07-29",
    "deep": "ch3",
    "focus": "稀疏比例、画质与端到端速度",
    "brief": [
      "生成视频时，远处的很多画面对当前位置贡献很小。逐块判断可以省掉大量精细计算。",
      "Sol-Attn 在计算过程中估计每个块的重要性，超过阈值就精算，其余块用粗略估计补上影响。",
      "论文报告的端到端加速在 2.1 到 3.0 倍之间。它来自特定视频模型的前向实验，不能直接外推到训练。"
    ]
  },
  {
    "id": "papers/cfg-diffusion-distillation",
    "href": "papers/cfg-diffusion-distillation/index.html",
    "type": "papers",
    "topic": "扩散模型",
    "title": "CFG 扩散蒸馏",
    "summary": "两条分支的误差刚好抵消时，怎样看出模型到底有没有学会？",
    "arxiv": "2607.24731",
    "original": "Rethinking Classifier-Free Guidance in On-Policy Diffusion Distillation",
    "color": "indigo",
    "date": "2026-07-29",
    "deep": "ch4",
    "focus": "引导强度对生成质量的影响",
    "brief": [
      "两条生成分支各自犯错，合成后却可能刚好抵消。训练损失很小，换个引导强度就会暴露问题。",
      "PDM 分开约束正分支的预测和两条分支之差，让学生既学会画什么，也学会该往哪个方向调整。",
      "在文中的视频实验里，改变引导强度能看出几种训练方案的差距。只测训练时用的那一档，很容易漏检。"
    ]
  },
  {
    "id": "papers/larec-latent-reasoning",
    "href": "papers/larec-latent-reasoning/index.html",
    "type": "papers",
    "topic": "推理与思维链",
    "title": "LaRec",
    "summary": "推荐模型能不能把推理留在内部，省去逐字写出思考过程的时间？",
    "arxiv": "2607.24617",
    "original": "LaRec: Unleashing LLM-based Latent Reasoning for Generative Recommendation",
    "color": "blue",
    "date": "2026-07-29",
    "deep": "ch3",
    "focus": "推荐效果和生成延迟",
    "brief": [
      "推荐系统可以在内部更新表示，再直接交付结果，省去逐字写出思考过程的等待。",
      "LaRec 用显式推理轨迹训练内部向量，让连续几次更新分别承担有用的推理步骤，避免只在原地重复。",
      "在研究的推荐场景中，生成延迟显著下降。读者看不到完整的中间文字，排查错误时也少了一种线索。"
    ]
  },
  {
    "id": "papers/specbox-agent-serving",
    "href": "papers/specbox-agent-serving/index.html",
    "type": "papers",
    "topic": "LLM 智能体",
    "title": "SpecBox",
    "summary": "智能体还在生成指令时就准备好沙箱，一次工具调用能省多久？",
    "arxiv": "2607.23933",
    "original": "SpecBox: Speculative Sandbox Scheduling for Efficient LLM Agent Serving",
    "color": "amber",
    "date": "2026-07-29",
    "deep": "ch3",
    "focus": "尾延迟与内存成本",
    "brief": [
      "智能体生成工具参数时，运行工具的沙箱就能开始准备。两件事重叠，可以缩短等待。",
      "SpecBox 根据流式输出和历史调用顺序预测接下来需要的环境，再结合冷启动时间与置信度决定是否预热。",
      "提前猜错会占用内存。看延迟改善时，尤其要对照最慢那批请求和机器的内存峰值。"
    ]
  },
  {
    "id": "papers/inference-time-controllers",
    "href": "papers/inference-time-controllers/index.html",
    "type": "papers",
    "topic": "推理与思维链",
    "title": "CALM",
    "summary": "训练时轮流换推理策略，模型面对新的解题规则时还能配合吗？",
    "arxiv": "2607.23771",
    "original": "Training Language Models to Cooperate with Inference-Time Controllers",
    "color": "blue",
    "date": "2026-07-28",
    "deep": "ch4",
    "focus": "旧模块新组合的泛化实验",
    "brief": [
      "模型可能习惯某一种解题流程。一旦把辩论改成独立推理，成绩就会明显变化。",
      "CALM 在训练中交替安排多种推理流程，让同一模型练习提出候选、检查和修正等不同角色。",
      "评测将熟悉流程、旧步骤的新组合和全新步骤分开比较。换一种控制方式仍有收益，但各个变体适用的场景不同。"
    ]
  },
  {
    "id": "papers/invisible-reasoning",
    "href": "papers/invisible-reasoning/index.html",
    "type": "papers",
    "topic": "AI 安全与对齐",
    "title": "不可见推理",
    "summary": "看起来毫无意义的一串 token，为什么也能帮模型解题？",
    "arxiv": "2607.22925",
    "original": "Not All LLM Reasoning is Visible in the Chain-of-Thought",
    "color": "rose",
    "date": "2026-07-28",
    "deep": "c4",
    "focus": "隐藏状态与干预实验",
    "brief": [
      "模型输出的文字看似无意义，计算却可能仍在继续。只读文字会漏掉部分线索。",
      "研究者给模型额外的填充位置，比较答题表现，再替换内部激活、屏蔽注意力，寻找对答案有贡献的计算。",
      "实验显示部分模型能从填充位置获益。仅凭输出中有重复词，无法判断某一次回答是否经过了隐藏推理。"
    ]
  },
  {
    "id": "papers/memchain-agent-memory",
    "href": "papers/memchain-agent-memory/index.html",
    "type": "papers",
    "topic": "LLM 智能体",
    "title": "MemChain",
    "summary": "检索出一大段记忆后，智能体如何提取能支撑答案的关键证据？",
    "arxiv": "2607.24097",
    "original": "MemChain: Learning Interpretable Memory Traces for Memory-Augmented LLM Agents",
    "color": "amber",
    "date": "2026-07-28",
    "deep": "ch3",
    "focus": "证据长度与任务表现",
    "brief": [
      "记忆库召回了相关内容，回答仍可能出错。冗余记录和彼此矛盾的细节会干扰判断。",
      "MemChain 学习保留、丢弃、合并、修订和补充证据，把一堆原始记录整理成有依据的短材料。",
      "LoCoMo 实验中的证据平均约 143 个 token。判断压缩是否值得，还要计入整理证据所需的模型调用。"
    ]
  },
  {
    "id": "papers/cader-long-video",
    "href": "papers/cader-long-video/index.html",
    "type": "papers",
    "topic": "多模态大模型",
    "title": "CADER",
    "summary": "看长视频回答问题，模型该在什么时候回看录像、补充证据？",
    "arxiv": "2607.24582",
    "original": "CADER: Confidence-Aware Dynamic Evidence Reasoning for Long-Video Understanding",
    "color": "teal",
    "date": "2026-07-28",
    "deep": "ch3",
    "focus": "五组视频评测与提前作答率",
    "brief": [
      "看长视频答题时，简单问题可以先用少量画面回答，把回看时间留给困难问题。",
      "CADER 观察最可能的两个答案之间的分数差距。差距小时再调用搜索工具，集中查看最可能包含证据的时间段。",
      "研究中有 38.6% 的样本跳过了工具流程。若模型对错误答案也很自信，提前结束就可能漏掉关键证据。"
    ]
  },
  {
    "id": "papers/pivot-sparse-attention",
    "href": "papers/pivot-sparse-attention/index.html",
    "type": "papers",
    "topic": "高效推理与压缩",
    "title": "PIVOT",
    "summary": "一组相邻的查询能共享多少工作？看看稀疏注意力如何减少重复检索。",
    "arxiv": "2607.24593",
    "original": "PIVOT: Efficient Query-Group Indexing for Token-Level Sparse Attention",
    "color": "blue",
    "date": "2026-07-28",
    "deep": "ch3",
    "focus": "不同上下文长度的速度与精度",
    "brief": [
      "稀疏注意力减少了需要精读的内容，寻找这些内容本身却也会耗时。",
      "相邻位置往往选中相似的片段。PIVOT 让一组查询共享筛选结果，必要时再分别复查候选。",
      "论文报告的约 4.8 倍提速针对索引环节。要估算整个模型的收益，还得知道索引原来占了多少时间。"
    ]
  },
  {
    "id": "papers/reward-model-memory",
    "href": "papers/reward-model-memory/index.html",
    "type": "papers",
    "topic": "AI 安全与对齐",
    "title": "奖励模型记住了什么？",
    "summary": "把训练样本换个说法，看看负责打分的模型会怎样改变判断。",
    "arxiv": "2607.24484",
    "original": "What do Reward Models Memorize?",
    "color": "rose",
    "date": "2026-07-28",
    "deep": "ch3",
    "focus": "记忆地图里的三种偏差",
    "brief": [
      "给答案打分的模型也会抄近路。偏爱更长的回答，有时来自训练样本的表面规律。",
      "研究者比较加入和移除某条训练样本后的评分差异，再观察这种记忆能否迁移到相似问题。",
      "模型可能连同来源标记一起记住答案。评测时交换长度、措辞或作者线索，才容易发现这类偏差。"
    ]
  },
  {
    "id": "papers/agentic-distillation",
    "href": "papers/agentic-distillation/index.html",
    "type": "papers",
    "topic": "LLM 智能体",
    "title": "智能体的长程规划",
    "summary": "需要连续做很多步决策的任务，如何让智能体从多位老师那里学会规划？",
    "arxiv": "2607.24720",
    "original": "The Physics of Multi-Turn Long-Horizon Planning: From Pre-training to Post-training via Single- and Multi-Teacher On-Policy Agentic Distillation",
    "color": "amber",
    "date": "2026-07-28",
    "deep": "ch4",
    "focus": "多位老师怎样合并规划策略",
    "brief": [
      "长程规划有两道关。模型要先学会预测每个动作的后果，还要知道怎样把动作串成一条路。",
      "在可控制的合成任务中，研究者改变预训练材料，再让模型向一位或多位老师学习。老师的策略有时互补，有时彼此冲突。",
      "先检查模型偶尔能否独自完成任务。若连成功样本都得不到，只按最终结果给奖励很难指出哪一步走错。"
    ]
  },
  {
    "id": "papers/d-score",
    "href": "papers/d-score/index.html",
    "type": "papers",
    "topic": "AI 安全与对齐",
    "title": "D-Score",
    "summary": "从模型内部的隐藏状态中，能找到回答出现幻觉的信号吗？",
    "arxiv": "2607.24586",
    "original": "D-Score: A Spectral Hidden-State Signal for Hallucination Detection in Large Language Models",
    "color": "rose",
    "date": "2026-07-28",
    "deep": "ch3",
    "focus": "两组幻觉检测基准",
    "brief": [
      "有些回答读起来很流畅，模型内部的表示却已经出现异常。D-Score 尝试把这种变化变成可测量的信号。",
      "观察一次前向传播中隐藏状态的奇异值分布，把能量的集中程度压成分数，再选一个阈值标记可疑回答。",
      "使用时需要访问内部状态，并针对任务校准阈值。它可以帮人优先检查高风险回答，事实真伪仍要回到证据。"
    ]
  },
  {
    "id": "reports/kimi-k3",
    "href": "reports/kimi-k3/index.html",
    "type": "reports",
    "topic": "技术报告",
    "title": "Kimi K3 技术报告",
    "summary": "从注意力到专家分工，拆解一个拥有 2.8 万亿参数的开源模型。",
    "arxiv": "",
    "original": "Kimi K3: Open Frontier Intelligence",
    "color": "blue",
    "date": "2026-07-28",
    "deep": "ch1",
    "focus": "专家路由与激活参数",
    "brief": [
      "一个有 2.8 万亿参数的模型，每次处理一个词时，可以只让其中一小部分专家参与计算。",
      "Kimi K3 用路由器分工，结合不同形式的注意力、低精度计算和多位老师的训练信号，控制大模型的运行成本。",
      "专家少算几步，机器之间却可能多传数据。理解模型规模时，要把总参数、激活参数和硬件通信放在一起看。"
    ]
  }
];
