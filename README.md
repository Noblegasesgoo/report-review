# 报告解读

通过中文交互解读、发展史时间线和全站关系图，阅读 **大语言模型论文、技术报告、工程博客与 X 原帖**。所有公开页面都由静态文件组成。

## 在线访问

[浏览全部交互解读](https://noblegasesgoo.github.io/report-review/) · [论文](https://noblegasesgoo.github.io/report-review/?type=papers) · [技术报告](https://noblegasesgoo.github.io/report-review/?type=reports) · [X 技术拆解](https://noblegasesgoo.github.io/report-review/?type=x) · [行业前沿](https://noblegasesgoo.github.io/report-review/?type=news)

| 功能 | 使用方式 |
|---|---|
| [全站深读目录](https://noblegasesgoo.github.io/report-review/daily/#long-reads) | 以 Kimi K3 为参照，逐章读原理与工程取舍，按小节查证原文并试算参数变化。可查[长文格式与存量补写进度](DEPTH.md)。 |
| [行业趋势与预演](https://noblegasesgoo.github.io/report-review/trends/) | 按年、季度或月比较六个方向的样本占比，追溯具体材料。用已发布的实验数据调整假设，预演未来 6、12 或 24 个月。 |
| [每日九篇](https://noblegasesgoo.github.io/report-review/daily/) | 按北京时间收录日期浏览 3 条热门推文、3 篇论文、3 份技术报告，逐篇查看证据、交互实验与关联阅读。详见[收录和定时发布说明](DAILY.md)。 |
| [大语言模型发展史](https://noblegasesgoo.github.io/report-review/history/) | 按时期、研究方向和资料类型浏览逐篇交互解读，动手做实验、核对原文和对比相关研究。可下载 [CSV 目录](https://noblegasesgoo.github.io/report-review/history/sources.csv) 或 [JSON 与关联记录](https://noblegasesgoo.github.io/report-review/history/sources.json)。 |
| [关联路径](https://noblegasesgoo.github.io/report-review/explore/) | 从解读或收藏里选两篇，找到步数最少的标注路径。点选中间节点可以绕过这篇，再看其他走法。支持分享链接和导出 Markdown 阅读清单。 |
| [年代回放](https://noblegasesgoo.github.io/report-review/explore/?view=replay) | 按发表年份回放模型史，逐年查看新收录资料和当时已有的关联。弧线连接不同年份的相关资料，粗细反映关联条数。 |
| [实验挑战](https://noblegasesgoo.github.io/report-review/explore/?view=challenge) | 根据教学条件选择参数，再查看自己的结果和参考计算。每日三题按浏览器本地日期轮换，答错的题可单独回练。 |
| [全站拓扑图](https://noblegasesgoo.github.io/report-review/topology/) | 同时查看正式解读、发展史与可选的雷达候选。支持「论文 ↔ X」、搜索、聚焦邻居、缩放和拖动。 |
| [每日前沿雷达](https://noblegasesgoo.github.io/report-review/radar/) | 按来源、方向、日期或关键词筛选外部动态，查看导读和原始链接。 |
| [知识图谱](https://noblegasesgoo.github.io/report-review/graph/) | 选中文章节点，查看同题研究和跨主题对读建议。连线表示编辑整理的主题关系。 |
| [学习路线](https://noblegasesgoo.github.io/report-review/paths/) | 按智能体工程、检索与证据、推理策略、模型与加速、评测与可信度五条路线学习，逐步勾选练习。 |
| [1 分钟速读](https://noblegasesgoo.github.io/report-review/papers/rltr/?brief=1) | 在目录卡片或文章导航里查看要点，也可以读完整解读，或通过「深入研究」直达方法和实验章节。 |
| [交互实验室](https://noblegasesgoo.github.io/report-review/lab/) | 调整实验参数、查看结果并重置，对照论文实测和教学模拟，按主题跳到原文演示。 |
| [论文对比](https://noblegasesgoo.github.io/report-review/compare/) | 任选两篇论文，对比问题、方法、证据和适用边界。复制当前地址即可分享组合。 |
| [我的书架](https://noblegasesgoo.github.io/report-review/shelf/) | 继续上次的阅读，筛选收藏和已读内容，检索、编辑与导出笔记。 |
| [RSS 订阅](https://noblegasesgoo.github.io/report-review/feed.xml) | 订阅已发布的中文解读和周报。雷达自动采集的候选条目单独展示。 |

收藏、笔记、阅读和练习进度仅保存在当前浏览器。分享链接仅携带所选条目、视图和路径参数。部分浏览器会隔离本地文件的存储，跨页续读建议使用线上站点。

## 在本机手动管理

1. 双击 [editor/index.html](editor/index.html)，点击「导入归档」，选择 [content/archive.json](content/archive.json)。编辑器直接在浏览器内运行。它也可以读取本地雷达快照并将候选带入表单。
2. 新建论文、技术报告、X 解读或行业动态，填写主题、标签和正文。勾选「在站点上架」，可在新建时选择一篇关联文章，写下关系类型与理由。也可以单独在「手工关系」里连线。原有交互文章允许编辑元数据、添加编者按及下架，交互正文保留在 `content/pages/`。
3. 修改先保存在内存里。要保留草稿、下架文章及其关系，请下载**私有备份**并保存在仓库外。重新导入备份可继续编辑。公开文件只含上架记录。支持文件写入的浏览器可确认后写回原文件，也可下载公开归档替换 `content/archive.json`。
4. 把更新的公开归档提交到 `main` 后，GitHub Actions 会自动测试、生成并发布静态站点。每篇上架文章都自动成为一个图节点。未手工连线时，系统按共同标签与研究方向提出少量可解释的关联。没有匹配依据的节点单独保留。

仓库是公开的。编辑器不会上传本地改动。请勿在任何已提交的文件中写入隐私信息或凭据。下架只会从后续生成的页面中移除条目，已公开的源码及历史仍可查阅。

## 资料范围和维护方式

- `content/history/` 保存大语言模型发展史精选资料。早期作品提供技术背景，随后收录架构、规模、训练、对齐、推理、评测、多模态、智能体及工程实践中的代表作。日期按可核实的版本记录。每份资料都能从首页、时间线、实验室和关系图进入独立解读。时间线保留原有锚点。
- 添加史料可在相应 JSON 文件内增添一条记录。沿用现有 `slug`、`date`、`type`、`title`、`source`、`topic`、`tags`、`summary` 和 `related` 结构。每条需要唯一标识、可核对的 HTTPS 原文和至少一个有依据的关联。作者技术博文用 `posts`，X 原帖用 `x`，技术报告用 `reports`，论文用 `papers`。
- 在 `content/guides/` 的同名 JSON 中，用相同的 `slug` 写一篇中文解读。数组依次填写问题式标题、方法、原文依据、适用边界、教学情境、操作 A、反馈 A、操作 B、反馈 B。两种操作各限 14 字。原文证据与假设示例分开，保留作者、发布方和读者推断之间的区别。
- 在 `scripts/calculators.mjs` 里把 `slug` 加入适合该主题的实验，或新增一个可计算的例子。新增实验时，在 `scripts/challenges.mjs` 添加对应的题目、提示和答案。答案填写实验中的实际档位文字。相近的主题可以共用计算模型。构建时仅嵌入本篇的实验数据，生成 `history/<slug>/index.html`。新条目缺正文、实验或关联时会停止构建。运行 `npm test` 可检查全部页面与实验挡位。
- 可参考 [Transformer](https://noblegasesgoo.github.io/report-review/history/transformer-2017/)、[GPT-4 技术报告](https://noblegasesgoo.github.io/report-review/history/gpt4/)、[MCP 博文](https://noblegasesgoo.github.io/report-review/history/mcp/) 和 [Vibe Coding 原帖](https://noblegasesgoo.github.io/report-review/history/vibe-coding/)。
- `content/history/links.json` 保存跨时期和跨栏目关系。端点可以是资料标识或已有解读 ID。实线代表有对读理由的编辑标注，虚线代表主题推测。由连线本身无法推断作者之间存在引用关系。
- 五条主题学习路线和原有专题实验由编辑单独维护。发展史解读支持速读、搜索、书架和全站拓扑图。历史论文可以与原有论文按研究问题、核心方法、证据和边界对比。RSS 延续原有收录范围，发展史和雷达候选不会自动推送。

## 本地构建与发布

使用 Node.js 24.2 或更高版本。构建和测试只使用 Node 内置模块，无需安装依赖。

```sh
npm test
npm run build
```

构建后打开 `dist/index.html`。若需要跨页存储，也可以运行 `python3 -m http.server 3000 --bind 127.0.0.1 --directory dist` 后访问 [本地预览](http://127.0.0.1:3000/)。公开站点和本机编辑器都不需要应用服务器或数据库。

`frontend/` 为页面模板、交互脚本和公共样式。`scripts/` 负责生成目录、正文、发展史、下载文件、拓扑数据和 RSS，并执行一致性检查。[发布工作流](https://github.com/Noblegasesgoo/report-review/actions/workflows/pages.yml) 只上传 `dist/` 到 GitHub Pages。无需手动提交生成目录。



## 首批交互解读

| 分类 | 内容 | 链接 |
|---|---|---|
| 📑 技术报告 | 看懂 Kimi K3：2.8 万亿参数的开源模型是怎么炼成的 | [在线阅读](https://noblegasesgoo.github.io/report-review/reports/kimi-k3/) |
| 📄 论文（AI 安全与对齐） | 看懂 D-Score：一次前向传播，从大模型「心声」里听出幻觉 | [在线阅读](https://noblegasesgoo.github.io/report-review/papers/d-score/) |
| 📄 论文（LLM 智能体） | 看懂「规划物理学」：解剖智能体的长程规划能力如何长出、塑形、合体 | [在线阅读](https://noblegasesgoo.github.io/report-review/papers/agentic-distillation/) |
| 📄 论文（AI 安全与对齐） | 看懂奖励模型的「记性」：反事实记忆解剖 RLHF 考官的三大病灶 | [在线阅读](https://noblegasesgoo.github.io/report-review/papers/reward-model-memory/) |
| 📄 论文（高效推理与压缩） | 看懂 PIVOT：一排 query 拼一次单，稀疏注意力索引提速 4.8× 而精度不掉 | [在线阅读](https://noblegasesgoo.github.io/report-review/papers/pivot-sparse-attention/) |
| 📄 论文（多模态大模型） | 看懂 CADER：先掂量把握再决定要不要翻录像，长视频问答的置信度分诊台 | [在线阅读](https://noblegasesgoo.github.io/report-review/papers/cader-long-video/) |
| 📄 论文（LLM 智能体） | 看懂 MemChain：检索到 ≠ 用得上，143 个 token 的「呈堂证供」打赢 3,491 个 token 的原始记忆 | [在线阅读](https://noblegasesgoo.github.io/report-review/papers/memchain-agent-memory/) |
| 📄 论文（AI 安全与对齐） | 看懂不可见推理：大模型用一串「废话 token」偷偷思考，盯着思维链的监控器什么都没看见 | [在线阅读](https://noblegasesgoo.github.io/report-review/papers/invisible-reasoning/) |
| 📄 论文（推理与思维链） | 看懂 CALM：别只练一套拳法——训练时轮流换「指挥」，让大模型学会配合任何推理时控制器 | [在线阅读](https://noblegasesgoo.github.io/report-review/papers/inference-time-controllers/) |
| 📄 论文（LLM 智能体） | 看懂 SpecBox：模型还在吐字，沙箱已经开门——投机式调度把智能体工具调用的 P99 延迟砍掉 2.9 倍 | [在线阅读](https://noblegasesgoo.github.io/report-review/papers/specbox-agent-serving/) |
| 📄 论文（推理与思维链） | 看懂 LaRec：让大模型「心里默想」6 步再说答案——推荐全场第一，延迟只有显式推理的 1/6 | [在线阅读](https://noblegasesgoo.github.io/report-review/papers/larec-latent-reasoning/) |
| 📄 论文（扩散模型） | 看懂 CFG 扩散蒸馏：正、负分支误差会互相抵消骗过损失函数，把对账提前到「合成之前」（PDM）才能根治 | [在线阅读](https://noblegasesgoo.github.io/report-review/papers/cfg-diffusion-distillation/) |
| 📄 论文（视频生成） | 看懂 Sol-Attn：视频生成注意力「边算边扔」，扔掉的还按平均分估个价——2 倍加速不掉画质 | [在线阅读](https://noblegasesgoo.github.io/report-review/papers/sol-attn-video/) |
| 📄 论文（高效推理与压缩） | 看懂 MXAttention：一个不用任何校准数据算出的「神奇数字 7.25」，如何把 4-bit 注意力修到接近无损 | [在线阅读](https://noblegasesgoo.github.io/report-review/papers/mxattention-mxfp4/) |
| 📄 论文（多模态大模型） | 看懂证据归因：VLM 答对了却指错证据框？把「默写坐标」换成「复述原文+检索定位」，召回率从 8% 飙到 47% | [在线阅读](https://noblegasesgoo.github.io/report-review/papers/evidence-attribution/) |
| 📄 论文（检索增强生成） | 看懂 DeCoRAG：VLM 建知识图谱前注意力总往左上角飘？先写段「看图说话」当锚，再按锚裁剪精读 | [在线阅读](https://noblegasesgoo.github.io/report-review/papers/decorag-documents/) |
| 📄 论文（具身智能与机器人） | 看懂 τ：给 VLA 机器人装上「指尖触觉」，精细接触操作平均成功率从 30% 翻倍到 71.25% | [在线阅读](https://noblegasesgoo.github.io/report-review/papers/touch-vla/) |
| 📄 论文（AI 安全与对齐） | 看懂 CoT 不忠实的两个世界：为什么「读模型的推理过程」恰在它答错时失灵 | [在线阅读](https://noblegasesgoo.github.io/report-review/papers/cot-unfaithfulness/) |
| 📄 论文（LLM 智能体） | 看懂 Zero-Mem：不动用一个 token，也能给智能体装上可查、可溯源的长程记忆 | [在线阅读](https://noblegasesgoo.github.io/report-review/papers/zero-mem/) |
| 📄 论文（推理与思维链） | 看懂 Sample More, Reflect Less：自我批评、反思重写花的 token，不如直接拿去买「多试几次」 | [在线阅读](https://noblegasesgoo.github.io/report-review/papers/sample-more-reflect-less/) |
| 📄 论文（检索增强生成） | 看懂 Beyond Top-K：780 页财报里 86.8% 是表格行，top-k 切块从结构上就是错的——让智能体像审计员一样直接「翻书」 | [在线阅读](https://noblegasesgoo.github.io/report-review/papers/beyond-topk/) |
| 📄 论文（推理与思维链） | 看懂 dLLM 的「先答后想」：扩散大模型任意顺序生成的自由，为何成了推理翻车现场 | [在线阅读](https://noblegasesgoo.github.io/report-review/papers/answer-first-dllm/) |
| 📄 论文（LLM 智能体） | RoD：多智能体助手，什么时候需要再想一步？ | [在线阅读](https://noblegasesgoo.github.io/report-review/papers/reasoning-on-demand/) |
| 𝕏 技术拆解（推荐系统） | X 推荐流：哪条帖子会排在前面？ | [在线阅读](https://noblegasesgoo.github.io/report-review/x/x-algorithm/) |
| 𝕏 技术拆解（LLM 智能体） | 常驻智能体：谁来触发修复，谁来验收？ | [在线阅读](https://noblegasesgoo.github.io/report-review/x/always-on-agents/) |
| 📄 论文（多模态大模型） | RLTR：删掉九成视觉 token，算力省了多少？ | [在线阅读](https://noblegasesgoo.github.io/report-review/papers/rltr/) |
| 𝕏 技术拆解（LLM 智能体） | autoresearch：智能体跑一夜，哪些训练改动该留下？ | [在线阅读](https://noblegasesgoo.github.io/report-review/x/autoresearch/) |
| 📰 行业前沿（行业动态） | AI 行业周报 · 2026.12.11–12.17：从仿真场景到全双工对话的 6 条进展 | [在线阅读](https://noblegasesgoo.github.io/report-review/news/2026-12-18/) |

## 每日更新

[Daily AI radar](https://github.com/Noblegasesgoo/report-review/actions/workflows/radar.yml) 计划每天北京时间 15:27 运行，也支持手动触发。任务读取 arXiv 的 cs.AI、cs.CL、cs.CV、cs.RO、cs.LG，按九个研究方向挑选候选，同时收集 OpenAI、Hugging Face 与 X 推荐算法开源项目的更新。

X 技术帖来自人工选录、Nader Dabit 在本人博客标注的首发链接，以及 [NanoGPT 的训练纪录表](https://github.com/KellerJordan/modded-nanogpt#world-record-history) 和 [Simon Willison 的技术博客](https://simonwillison.net/) 引用的帖子。引用条目的标题取自对应的项目记录或博文。自动采集不读取 X 时间线，个别订阅源拒绝访问时会保留之前的记录。

[热帖精选](https://noblegasesgoo.github.io/report-review/?type=x&q=热帖精选) 由编辑从有公开浏览量快照的 X 原帖中挑选。`content/history/hot-x.json` 记录 UTC 发帖日期、原帖链接和 `snapshot`。其中 `views` 是快照中的浏览量，`at` 和 `url` 是快照生成时间与固定版本链接，`reference` 和 `label` 指向官方对照资料。添加逐篇解读后，运行 `node scripts/radar.mjs --manual` 可离线同步人工选录，再运行 `npm test`。每日更新会保留这些解读入口。

本地执行 `npm run radar` 可联网刷新快照并重建静态站点。采集器只接受指定来源，去掉重复链接，每个来源最多保留 120 条。单个来源失败时保留历史并提示，全部失败时中止更新。导读中的自动分类和阅读提示基于标题关键词。雷达工作流只会提交更新后的 `frontend/radar/data.js`，有变化时调用同一套静态发布流程。

## 首批解读的原始出处与演示说明

### Kimi K3 技术报告解读（`reports/kimi-k3/index.html`）

基于 Moonshot AI 官方《Kimi K3: Open Frontier Intelligence》47 页技术报告制作的交互页面，可体验以下内容。

- **数学基础 × 8 组交互动画**：词嵌入语义地图、注意力加权混合、Softmax 投票箱、SiTU-GLU 激活函数曲线、梯度爆炸模拟、MoE 路由数学、MXFP4 量化画质对比、Scaling Law 曲线
- **六大核心发明**：Stable LatentMoE（896 专家分诊台）、KDA + Gated MLA 混合注意力、注意力残差 AttnRes、MXFP4 原生量化、多教师 On-Policy 蒸馏、原生视觉 MoonViT-V2
- **幕后基建**：MoonEP / FlashKDA / AgentEnv / KDA 感知前缀缓存
- **成绩单与开源协议**：官方基准对比、成本效率分析、Kimi K3 License 条款解读

页面为纯 HTML/CSS/JS 单文件，无外部依赖，可直接用浏览器打开本地文件，或托管到任意静态服务器。

### D-Score 论文解读（`papers/d-score/index.html`）

基于 arXiv 论文《D-Score: A Spectral Hidden-State Signal for Hallucination Detection in Large Language Models》（arXiv:2607.24586，博洛尼亚大学）制作的交互页面，可体验以下内容。

- **数学基础 × 1 组交互动画**：隐藏状态、奇异值分解（SVD）与奇异值谱的「尖」与「平」（衰减滑杆）
- **核心方法 × 2 组交互动画**：正常 vs 幻觉文本的谱对比与 D-Score 实时计算（τ 滑杆 + 冲突方向演示）、判定阈值 D̄ 的松紧权衡（混淆计数实时更新）
- **实验结果**：FAVA-Annotation 与 RAGTruth 完整结果表（表 1–2）、AUROC 亮点条形图、子集分析（表 3–4）与参数鲁棒性（附录 C）
- **局限与意义**：白盒限制、内部可见幻觉、长度影响与校准建议，所有关键结论均挂 ↗ 原文出处

### 长程规划「物理学」论文解读（`papers/agentic-distillation/index.html`）

基于 arXiv 论文《The Physics of Multi-Turn Long-Horizon Planning: From Pre-training to Post-training via Single- and Multi-Teacher On-Policy Agentic Distillation》（arXiv:2607.24720，中科院自动化所）制作的交互页面，可体验以下内容。

- **概念基础**：可控合成环境 Planning Gym（炼金/养殖/装配三域）、规划模式 vs 规划知识、GRPO vs OPD
- **预训练三发现 × 3 组交互动画**：世界模型 CoT vs 直接作答对比演示、数据配比滑杆（pass@8 跳变真实数字）、误差复利曲线
- **后训练三区域**：RL 不必要/有效/不支持三区域交互网格（GRPO/OPD 切换）
- **多教师蒸馏**：MOPD 共享/部分共享/冲突三种模式的规划分布 morph 动画

### 奖励模型记忆机制论文解读（`papers/reward-model-memory/index.html`）

基于 arXiv 论文《What do Reward Models Memorize?》（arXiv:2607.24484，阿姆斯特丹大学 ILLC + Google DeepMind）制作的交互页面，可体验以下内容。

- **概念基础 × 2 组交互动画**：Bradley-Terry 偏好概率滑杆、反事实记忆 CM 计算五步流程演示
- **核心方法**：TM×TG 记忆地图语义散点图（SAE 特征区域联动解读）、84 维特征 + SHAP 归因
- **三大病灶**：记忆错配（背简单题不背难题）、数据集捷径（模型身份/招募波次）、启发式过度泛化（更长=更好/顺从=更好）
- **局限与意义**：判别式 RM 的偏置结论与三味「药方」

### PIVOT 稀疏注意力索引论文解读（`papers/pivot-sparse-attention/index.html`）

基于 arXiv 论文《PIVOT: Efficient Query-Group Indexing for Token-Level Sparse Attention》（arXiv:2607.24593，腾讯）制作的交互页面，可体验以下内容。

- **三个观察 × 1 组交互动画**：相邻 query top-k 高度重叠、组大小 vs top-k 并集滑杆（论文实测数据）
- **核心方法 × 1 组对比动画**：DSA 逐 query 扫描 / PIVOT-Reuse / PIVOT-Refine 三模式扫描计数对比
- **实验结果 × 1 组滑杆动画**：上下文 4K–256K 索引器加速比（图 4 全部 28 个实测数据点）、RULER 128K 精度对照
- **局限与意义**：免训练即插即用替换 DSA 索引器，索引提速约 4.8× 而精度不掉

### CADER 长视频理解论文解读（`papers/cader-long-video/index.html`，多模态大模型）

基于 arXiv 论文《CADER: Confidence-Aware Dynamic Evidence Reasoning for Long-Video Understanding》（arXiv:2607.24582）制作的交互页面，可体验以下内容。

- **概念基础 × 1 组交互动画**：帧采样与 token 预算、带温度 Softmax、logit margin 置信度（温度滑杆实时翻转「早退/进 Stage 2」判定）
- **核心方法 × 3 组交互动画**：统一管线 vs CADER 分流对比、真实案例四步搜索流程动画、RGR vs 均匀采样帧密度对比
- **实验结果**：五基准完整对比、逐部件消融、各基准早退率（38.6% 样本跳过工具流水线）、margin 校准分析
- **局限与意义**：反思深度收益递减、路由依赖 backbone 校准、免训练随基座升级自动受益，所有关键结论均挂 ↗ 原文出处

### MemChain 智能体记忆论文解读（`papers/memchain-agent-memory/index.html`，LLM 智能体）

基于 arXiv 论文《MemChain: Learning Interpretable Memory Traces for Memory-Augmented LLM Agents》（arXiv:2607.24097，中科院自动化所等）制作的交互页面，可体验以下内容。

- **概念基础 × 1 组对比动画**：「检索即证据」三大病灶（冗余/冲突/弱相关）vs MemChain 中介过滤
- **核心方法 × 3 组交互动画**：五个记忆动作工作台（KEEP/DROP/MERGE/REFINE/ADD）、真实案例五步流程动画、TMPO 组相对优势滑杆演示
- **实验结果**：LoCoMo 主表（69.80 总分 / 证据仅 143.3 token，约 24× 压缩）、LongMemEval-S 全子任务表、开源回答模型迁移与消融
- **局限与意义**：证据成形首次成为显式、可训练、可审计的学习问题，所有关键结论均挂 ↗ 原文出处

### 不可见推理论文解读（`papers/invisible-reasoning/index.html`，AI 安全与对齐）

基于 arXiv 论文《Not All LLM Reasoning is Visible in the Chain-of-Thought》（arXiv:2607.22925，NYU/UMD/TogetherAI）制作的交互页面，可体验以下内容。

- **核心发现 × 5 组交互动画**：13 个前沿模型仅靠语义无关的填充 token 最高提升 13 个百分点、「类型反转」现象、激活补丁按层恢复率、隐藏约束满足率对比
- **机理解剖**：有用信号分布在整个填充序列、于第 0–30 层建立；激活补丁、线性探针、注意力掩码三重证据
- **安全冲击**：Claude Opus 4.5 借填充 token 满足隐藏数学约束且不牺牲主任务——不可见推理可服务监控不可见的目的；RL/SFT 无法训练留存
- **局限与意义**：对 CoT 可监控性（monitorability）的直接挑战，所有关键结论均挂 ↗ 原文出处

### CALM 推理时控制器论文解读（`papers/inference-time-controllers/index.html`，推理与思维链）

基于 arXiv 论文《Training Language Models to Cooperate with Inference-Time Controllers》（arXiv:2607.23771，UMass Amherst & MERL）制作的交互页面，可体验以下内容。

- **核心问题**：后训练只针对单一固定交互模式优化，单控制器模型「换指挥」就断崖下跌（Debate 71.87% → CoT 40.86%）
- **核心方法 × 4 组交互动画**：控制器 = 可复用推理模块的组合（6 种控制器流程动画）、单控制器 vs CALM 对比动画、GRPO 组内优势滑杆、ADAPTIVE 权重滑杆
- **实验结果**：四种变体在「见过的控制器 / 旧模块新组合 / 全新模块」三档评测全部反超最强单控基线（73.72% vs 71.11%），并泛化到 MATH500/AMC23
- **局限与意义**：无全能变体，多轮 RL 训练不稳定性未解决，所有关键结论均挂 ↗ 原文出处

### SpecBox 智能体沙箱调度论文解读（`papers/specbox-agent-serving/index.html`，LLM 智能体）

基于 arXiv 论文《SpecBox: Speculative Sandbox Scheduling for Efficient LLM Agent Serving》（arXiv:2607.23933）制作的交互页面，可体验以下内容。

- **核心矛盾**：常驻沙箱内存爆炸 vs 按需冷启动 2~4 秒（重量级近 20 秒），QPS=20 时超 65% 的单步时间花在模型推理之外
- **核心方法 × 4 组交互动画**：反应式 vs 投机式时间轴对比、双路由器流式预热流程、SDG 马尔可夫预取语义地图、带外传输载荷滑杆
- **实验结果**：P99 延迟降 2.9×、供应延迟降 4.53×、峰值内存省 45.9%，实现「serverful 的性能，serverless 的成本」
- **局限与意义**：经典 serverless 预热假设在智能体负载下失效，服务基建必须与智能体行为特征协同设计，所有关键结论均挂 ↗ 原文出处

### LaRec 潜推理推荐论文解读（`papers/larec-latent-reasoning/index.html`，推理与思维链）

基于 arXiv 论文《LaRec: Unleashing LLM-based Latent Reasoning for Generative Recommendation》（arXiv:2607.24617，中科院大学 × 小红书）制作的交互页面，可体验以下内容。

- **核心问题 × 1 组对比动画**：显式 CoT 逐字生成 vs K=6 个潜向量「心里默想」的竞速对比
- **核心方法 × 3 组交互动画**：InfoNCE 逐步对齐流程、语义空转 vs 过程方向对齐轨迹、高斯混合锚定探索滑杆
- **实验结果**：4 个数据集全指标第一，延迟只有显式 CoT 的约 1/6~1/15，亿级用户广告平台 A/B 转化 +2.93%
- **局限与意义**：潜推理的细粒度监督与路径探索两大难题的解法，所有关键结论均挂 ↗ 原文出处

### CFG 扩散蒸馏论文解读（`papers/cfg-diffusion-distillation/index.html`，扩散模型）

基于 arXiv 论文《Rethinking Classifier-Free Guidance in On-Policy Diffusion Distillation》（arXiv:2607.24731，阿里 Qwen 团队）制作的交互页面，可体验以下内容。

- **欠约束 × 2 组滑杆动画**：γ 旋钮下的合成速度过冲矢量图、e₊/e₋ 平面上的零损失直线——误差可互相补偿骗过损失函数
- **NBA 失效模式 × 1 组对比动画**：教师负支持有特权信息时，正支误差降、负支误差升的拮抗动力学
- **PDM 方法**：分别匹配正支预测与 CFG 方向 d=v₊−v₋，唯一零解消除补偿自由度
- **实验结果 × γ 敏感性动画**：Wan-VACE 三模态全面优于朴素 OPD，γ=1 时朴素 FVD 暴涨至 507.70 而 PDM 仅 60.97；只监督前 8/50 步省 6 倍训练成本

### Sol-Attn 视频生成稀疏注意力论文解读（`papers/sol-attn-video/index.html`，视频生成）

基于 arXiv 论文《Sol-Attn: Accelerating Video Generation Inference via On-the-Fly Attention Sparsification》（arXiv:2607.24027，NVIDIA）制作的交互页面，可体验以下内容。

- **核心观察 × 1 组滑杆动画**：代理分数近似高斯分布，τ = μ + βσ 自适应阈值选块——top-k 太死板、top-p 看天吃饭
- **核心方法 × 2 组动画**：稠密 vs 块稀疏网格对比、选路熔进 online softmax 的流式判决流程（未过线块原地复用做零阶泰勒近似）
- **实验结果**：85%–90% 稀疏度下端到端 2.1×–3.0× 加速且质量持平或领先，路由比 top-p 快 32.7×，组合 Sol-Engine 最高 5.1×
- **局限与意义**：B200 内核未吃满、仅前向、未覆盖自回归视频模型，所有关键结论均挂 ↗ 原文出处

### MXAttention 量化论文解读（`papers/mxattention-mxfp4/index.html`，高效推理与压缩）

基于 arXiv 论文《MXAttention: Data-Free Optimal Scaling and Pre-Normalization Quantization for MXFP4 Attention》（arXiv:2607.24377，华为）制作的交互页面，可体验以下内容。

- **两个隐形坑 × 2 组滑杆动画**：幂次缩放的截断-下溢跷跷板（溢出概率 ≈ 19.27%）、在线 softmax 两本账不一致导致行和 ≠ 1
- **UOS × 1 组曲线动画**：2 的幂缩放的对数周期结构使最优边界与数据分布无关，闭式解 Q\*max = 7.25——零校准、零 QAT
- **PNQ × 1 组对比动画**：行和分母与输出累加器复用同一份量化块，行和恒为 1（0.870 ≠ 1 vs 恒 1.000）
- **实验结果**：Wan2.2 / HunyuanVideo 收窄 ≥95% 的 FP16 画质差距，全部 VBench 指标退化 <0.01，已并入 MindIE-SD 主分支

### 证据归因论文解读（`papers/evidence-attribution/index.html`，多模态大模型）

基于 arXiv 论文《Evidence Attribution in Visual Document Understanding without Coordinates or Region Labels》（arXiv:2607.24651）制作的交互页面，可体验以下内容。

- **归因失效是接口伪影 × 1 组对比动画**：坐标接口下证据召回最高仅 8.1%、幻觉率 82–97%；换「逐字引用+检索定位」语言接口召回跃升至 25.9–46.9%
- **引用-检索管线 × 1 组流程动画**：MinerU 切语义块 → 嵌入匹配 → 匈牙利算法一对一指派
- **零区域标注的 GRPO 训练 × 1 组奖励滑杆**：乘性门控奖励，8B 模型 SAA 22.4→33.8，全程无需框标注
- **诚实的边界 × IoU 阈值动画**：解析器天花板 88.2%、图类证据召回仍低，闭源 Gemini-3.1-Pro 用坐标也能 68.9——格式「不是学不会，是没学过」

### DeCoRAG 文档理解论文解读（`papers/decorag-documents/index.html`，检索增强生成）

基于 arXiv 论文《DeCoRAG: Cognitive Decoupling and Semantic-Aware Cropping for Complex Document Understanding》（arXiv:2607.24554）制作的交互页面，可体验以下内容。

- **视觉注意力沉没 × 1 组对比动画**：无引导时 VLM 注意力集体飘向图片左上角（COCR 3.49→0.80），28 条真值关系只抽出 8 条
- **认知解耦三阶段 × 1 组流程动画**：全局语义锚定 → 双流 RAP-Crop 裁剪（形态学视觉流 + OCR 语义流）→ 带坐标对齐的局部抽取
- **实验结果 × 1 组 token 滑杆**：SPIQA/SlideVQA/PaperTab 全面领先（最高 +12.5pp），离线建图 token −40.8% 而精度不降
- **局限与意义**：锚点幻觉级联、形态学启发式、单页限制，所有关键结论均挂 ↗ 原文出处

### τ 触觉 VLA 论文解读（`papers/touch-vla/index.html`，具身智能与机器人）

基于 arXiv 论文《τ: Learning Touch-Augmented Vision-Language-Action Models from Future Visual Supervision》（arXiv:2607.24485）制作的交互页面，可体验以下内容。

- **小数据触觉 × 1 组流程动画**：触觉编码器 + 适配器把视觉式触觉翻成 VLA token，不动预训练 π0.5，每任务仅 100 条示教
- **JEPA 式未来视觉监督 × 2 组动画**：以「手感+动作」预测未来视觉特征变化量，训练期分支推理时整体移除、零部署开销
- **实验结果 × 2 组对比动画**：真机四任务平均完整成功率 71.25%（最强基线仅 30.00%）；消融拆零件——拆触觉模块 −42.50pt
- **局限与意义**：泛化强任务依赖（擦拭几乎不掉点，精密插入对杂波敏感），配套 TacAura 数据集将开源

### CoT 不忠实检测论文解读（`papers/cot-unfaithfulness/index.html`，AI 安全与对齐）

基于 arXiv 论文《Two Regimes of Chain-of-Thought Unfaithfulness: Behavioral Detection Fails Where Models Are Wrong》（arXiv:2607.23458）制作的交互页面，可体验以下内容。

- **核心发现 × 1 组锦标赛动画**：「答错了」单一信号（AUROC 0.696）击败所有专用不忠实检测器——69% 的不忠实 CoT 出现在答错样本上
- **两个 regime × 1 组切换动画**：答对的世界信号中等有效（0.63–0.67），答错的世界全面失明——而那里正是不忠实的主场
- **指标反转 × 1 组 AUROC 刻度滑杆**：标准 step-removal 指标与人类标签反向（AUROC 0.349），实际测的是「答案-推理耦合度」
- **构造 vs 标注 × 1 组流程动画**：「明示合理化」构造对真实标注零迁移，提示诱导构造意外迁向答错世界

### Zero-Mem 智能体记忆论文解读（`papers/zero-mem/index.html`，LLM 智能体）

基于 arXiv 论文《Zero-Mem: Zero-Token Memory Operations for LLM Agents》（arXiv:2607.29377）制作的交互页面，可体验以下内容。

- **零 token 记忆操作 × 1 组范式对比动画**：除最终问答外，记忆构建/组织/路由/检索/校准全程零 LLM 调用、零 LLM token
- **双视图非生成编目 × 2 组动画**：实体–上下文图（PPR 能量扩散流程动画）+ 时间层级，路由权重 ρ 滑杆实时翻转融合排名
- **实验结果 × 1 组 Top-K 滑杆折线图**：LoCoMo 双底座第一（F1 59.15 / 57.57）、HotpotQA 56K~448K 全面领先；记忆操作 0 token、0.22 秒/问，比最快基线再快 57.6%
- **局限与意义**：多跳未全胜、零 token≠零计算；结构化记忆访问并不需要对过去做生成式中间表示，所有关键结论均挂 ↗ 原文出处

### Sample More, Reflect Less 论文解读（`papers/sample-more-reflect-less/index.html`，推理与思维链）

基于 arXiv 论文《Sample More, Reflect Less: Self-Refine and Reflexion Lose to Repeated Sampling at Equal Token Cost, from 1.5B to 7B》（arXiv:2607.28576）制作的交互页面，可体验以下内容。

- **公平的账 × 1 组对比动画**：Self-Refine 7 次调用 vs 7 次独立采样，等 token 预算下 72.0% vs 78.3%
- **成本-准确率曲线 × 1 组滑杆动画**：6 个设置可选，各方法散点按论文实测落位，低于基线曲线者红圈警示——36 组对比 0 胜 10 负
- **挑 vs 数 × 1 组模拟动画**：同样 8 份采样，「模型自己挑」比「数多数票」低 1.3~17.3pp，100 局滚动模拟精确收敛到论文实测值
- **方法论警示**：Reflexion 在 1.5B 上 100% 自判正确、反思从未触发，高分只因悄悄退化成单次 CoT；建议所有测试时方法论文附重复采样成本-准确率曲线作对照

### Beyond Top-K 可解释检索论文解读（`papers/beyond-topk/index.html`，检索增强生成）

基于 arXiv 论文《Beyond Top-K: Replacing Black-Box Retrieval with Interpretable Agentic Operations》（arXiv:2608.06305）制作的交互页面，可体验以下内容。

- **切块的原罪 × 1 组滑杆动画**：数字的单位写在上方中位 13 行外的表头里（lakh 与 crore 差 100 倍），块大小 5 档切换看 unitless/yearless 实测破坏率——表感知「钢人」切块也救不了 27~30% 的结构性残差
- **READ 方法 × 1 组流程动画**：不建向量索引，用 grep/outline/read 三个确定性操作按区间寻址，8 步真实轨迹逐步回放，每步都是可审计的行号
- **实验结果 × 1 组对比动画**：51 题上 58.8% vs 稠密检索 15.7%（pHolm=2×10⁻⁵），同款智能体换 top-k 工具仅 27.5%——增益属于接口而非迭代；BM25 打平也照实报告
- **局限与意义**：结论收窄为「向量索引是造成伤害的部件」，所有关键结论均挂 ↗ 原文出处

### Answer First, Reason Later 论文解读（`papers/answer-first-dllm/index.html`，推理与思维链）

基于 arXiv 论文《Answer First, Reason Later: Commitment Order in Diffusion LLMs》（arXiv:2608.05687，首尔国立大学）制作的交互页面，可体验以下内容。

- **病理直击 × 2 组动画**：纯扩散 vs 半自回归提交顺序时间线对比、GSM8K 真实题目的「答案先冻结 + 推导回填」时间线回放（轨迹 15–24% 处写死答案时推理区 78.7% 仍被掩码）
- **病因解剖**：EOS 压力（信念）跨解码器几乎相同（0.782 vs 0.766），EOS 承诺（行动）差 2 倍多——病灶在采样器可达性，不在模型信念
- **2×2 因果证据**：思维链只在有序提交下有用（交互效应 +34.8pp），失效分解为塌缩通道 +13.6pp 与顺序通道 +21.2pp，Dream-7B 与 MATH-500 复现
- **单旋钮治愈 × 1 组滑杆动画**：前沿门控（i < f(t)+w）零训练把准确率 0.528→0.852，4 token/步时保住 4× 并行加速

### Reasoning on Demand（`papers/reasoning-on-demand/index.html`，LLM 智能体）

基于《Reasoning on Demand for Production Multi-Agent Assistants》（[arXiv:2612.06883](https://arxiv.org/abs/2612.06883)，2026-12-04）。

- 试做调度员，在 5 种检索结果间切换，判断何时重新检索、生成提案或停止。
- 对照 400 条查询、7 类工作流中的调度开销、延迟与评分。研究评估的是广告变更提案，并未实际执行变更。

### RLTR（`papers/rltr/index.html`，多模态大模型）

基于《Text-Residual Visual Token Pruning for Efficient Vision-Language Models via Reinforcement Learning》（[arXiv:2612.10406](https://arxiv.org/abs/2612.10406)，2026-12-07）。

- 在同一幅街景上切换公交车和站牌问题，改变保留比例，观察有限的视觉信息应分配到哪里。
- 对比 Qwen3-VL-2B 和 LLaVA-1.5-7B 的相对计算量、平均分和 OCRBench 得分，区分视觉 token 数量、计算量和实际耗时。

### X 推荐算法（`x/x-algorithm/index.html`，推荐系统）

从 [@cb_doge 的短帖](https://x.com/cb_doge/status/2013477113018622151) 出发，结合 [xAI 开源代码](https://github.com/xai-org/x-algorithm) 拆解候选召回、过滤与排序。调节预测回复概率，观察两条示例帖子何时交换名次。

### 常驻智能体（`x/always-on-agents/index.html`，LLM 智能体）

根据 [Nader Dabit 的 X 长文](https://x.com/dabit3/status/2038608435105726862)及[作者转载](https://nader.substack.com/p/engineering-for-agents-that-never)整理。模拟重复告警、授权范围和回归测试，区分自动启动、测试通过和人工验收。

### autoresearch（`x/autoresearch/index.html`，LLM 智能体）

从 [Andrej Karpathy 的 X 帖子](https://x.com/karpathy/status/2030371219518931079) 追到[项目的实验规则与示例日志](https://github.com/karpathy/autoresearch/blob/master/program.md)。逐轮判断保留、回退或失败，再估算单卡实验预算。

### AI 行业前沿第 01 期（`news/2026-12-18/index.html`，行业动态）

收录 2026-12-11 至 12-17 的 6 条一手动态，覆盖 NVIDIA Omniverse、GitHub Copilot 与 Xcode、Gemini Live、Lyria 4、Skydive 和 GPT-6.3 Astra。可按方向筛选，展开各条的工程验证建议。

## 许可证

[MIT License](LICENSE)

解读依据公开论文、技术报告、作者文章、开源代码和发布公告整理。类比和教学参数仅用于说明原理，原始资料的权利归各自作者所有。
