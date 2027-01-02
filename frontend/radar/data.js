window.RADAR = {
  "sources": {
    "arxiv": {
      "name": "arXiv · 五个分类",
      "feed": "https://rss.arxiv.org/rss/cs.AI+cs.CL+cs.CV+cs.RO+cs.LG",
      "stale": true,
      "latest": "2027-01-01"
    },
    "openai": {
      "name": "OpenAI 新闻",
      "feed": "https://openai.com/news/rss.xml",
      "latest": "2026-12-23"
    },
    "hf": {
      "name": "Hugging Face 博客",
      "feed": "https://huggingface.co/blog/feed.xml",
      "latest": "2026-12-31"
    },
    "github": {
      "name": "X 推荐算法 · 项目更新",
      "feed": "https://github.com/xai-org/x-algorithm/commits/main.atom",
      "latest": "2026-12-24"
    },
    "xblog": {
      "name": "X 原帖 · 作者标注",
      "feed": "https://nader.substack.com/feed",
      "stale": true,
      "latest": "2026-03-05"
    },
    "xnano": {
      "name": "X 引用 · NanoGPT",
      "feed": "https://raw.githubusercontent.com/KellerJordan/modded-nanogpt/master/README.md",
      "latest": "2026-08-09"
    },
    "xtech": {
      "name": "X 引用 · Simon Willison",
      "feed": "https://simonwillison.net/atom/everything/",
      "latest": "2026-12-27"
    },
    "x": {
      "name": "X 原帖 · 人工选录",
      "latest": "2026-12-18"
    }
  },
  "items": [
    {
      "source": "arxiv",
      "title": "MatDuet: Agentic Procedural Material Extraction from Generative Video Models",
      "date": "2027-01-01",
      "url": "https://arxiv.org/abs/2612.49288",
      "topic": "视频生成",
      "guide": "逐帧看画面质量，再观察人物、物体和镜头运动能否在长时间内保持一致。"
    },
    {
      "source": "arxiv",
      "title": "Imitating Human Mouse Movement with Diffusion Models, Action Chunking and Noise Control",
      "date": "2027-01-01",
      "url": "https://arxiv.org/abs/2612.49391",
      "topic": "扩散模型",
      "guide": "对比采样步数、噪声设置与生成质量，看看改进依赖训练过程还是采样策略。"
    },
    {
      "source": "arxiv",
      "title": "Prefill-Only Inference-Cost Attacks and Defenses in Reasoning RAG via Conflict-Induced Hesitation",
      "date": "2027-01-01",
      "url": "https://arxiv.org/abs/2612.50090",
      "topic": "检索增强生成",
      "guide": "先检查检索能否找到证据，再看生成的回答能否忠实引用证据。"
    },
    {
      "source": "arxiv",
      "title": "Neso-Flash: Decoupling Thinking and Acting for Fast Robot-Use Agent",
      "date": "2027-01-01",
      "url": "https://arxiv.org/abs/2612.49170",
      "topic": "具身智能与机器人",
      "guide": "关注任务是在仿真还是真实环境中完成，换场景或物体之后成功率如何变化。"
    },
    {
      "source": "arxiv",
      "title": "TokenDSP: Training-Free Prompt Compression via Spectral Residual and Information-Theoretic Analysis of Token Embeddings",
      "date": "2027-01-01",
      "url": "https://arxiv.org/abs/2612.49230",
      "topic": "高效推理与压缩",
      "guide": "在相同硬件与批量下对照速度、显存和精度，看看加速需要牺牲什么。"
    },
    {
      "source": "arxiv",
      "title": "Failed Jailbreaks Can Still Break Your LLM",
      "date": "2027-01-01",
      "url": "https://arxiv.org/abs/2612.49454",
      "topic": "AI 安全与对齐",
      "guide": "先找风险出现的条件，再看防护措施覆盖哪些场景，误判会带来什么代价。"
    },
    {
      "source": "arxiv",
      "title": "Reliability-Aware Neuro-Fuzzy Learning for Multimodal Physiological Signals Under Sensor Failure",
      "date": "2027-01-01",
      "url": "https://arxiv.org/abs/2612.49263",
      "topic": "多模态大模型",
      "guide": "检查模型怎样关联不同模态的信息，缺少一种输入时表现会发生什么变化。"
    },
    {
      "source": "arxiv",
      "title": "An Agent-Native Compliance Database: Verifiable Records, Erasure and Oversight for AI Agents under the EU AI Act, DORA and GDPR",
      "date": "2027-01-01",
      "url": "https://arxiv.org/abs/2612.49247",
      "topic": "LLM 智能体",
      "guide": "看任务是否需要多步操作，失败后能否恢复，以及哪些步骤仍需人工确认。"
    },
    {
      "source": "arxiv",
      "title": "tenkai: Throughput-Oriented Batched Sampling-Based Motion Planning on GPUs",
      "date": "2027-01-01",
      "url": "https://arxiv.org/abs/2612.49310",
      "topic": "推理与思维链",
      "guide": "对照问题难度和推理预算，检查换一组任务后结论是否仍然成立。"
    },
    {
      "source": "arxiv",
      "title": "Dropout Forcing: Unbiased Historical Regularization for Minute-Scale Video Generation",
      "date": "2027-01-01",
      "url": "https://arxiv.org/abs/2612.49296",
      "topic": "视频生成",
      "guide": "逐帧看画面质量，再观察人物、物体和镜头运动能否在长时间内保持一致。"
    },
    {
      "source": "arxiv",
      "title": "Physics Shaped by Loss: Learning and Using Physical Representations under Flow Matching and Noise Prediction",
      "date": "2027-01-01",
      "url": "https://arxiv.org/abs/2612.49493",
      "topic": "扩散模型",
      "guide": "对比采样步数、噪声设置与生成质量，看看改进依赖训练过程还是采样策略。"
    },
    {
      "source": "arxiv",
      "title": "PiVLA: Physical-Interaction-aware Vision-Language-Action Policy for Force-Sensitive Manipulation",
      "date": "2027-01-01",
      "url": "https://arxiv.org/abs/2612.49205",
      "topic": "具身智能与机器人",
      "guide": "关注任务是在仿真还是真实环境中完成，换场景或物体之后成功率如何变化。"
    },
    {
      "source": "arxiv",
      "title": "When to Resize, When to Prune? Training-Free Visual Token Compression via Rate-Distortion Routing and On-Manifold Selection",
      "date": "2027-01-01",
      "url": "https://arxiv.org/abs/2612.49553",
      "topic": "高效推理与压缩",
      "guide": "在相同硬件与批量下对照速度、显存和精度，看看加速需要牺牲什么。"
    },
    {
      "source": "arxiv",
      "title": "Activation Probe-Guided Soft-Tokens for CBRNE Safety and Scientific Utility",
      "date": "2027-01-01",
      "url": "https://arxiv.org/abs/2612.49577",
      "topic": "AI 安全与对齐",
      "guide": "先找风险出现的条件，再看防护措施覆盖哪些场景，误判会带来什么代价。"
    },
    {
      "source": "arxiv",
      "title": "Artifact-Driven Metadata Schema Development: A Human-in-the-Loop Methodology with Multimodal LLMs",
      "date": "2027-01-01",
      "url": "https://arxiv.org/abs/2612.49306",
      "topic": "多模态大模型",
      "guide": "检查模型怎样关联不同模态的信息，缺少一种输入时表现会发生什么变化。"
    },
    {
      "source": "arxiv",
      "title": "Model-dependent effects of scientific investigation protocols on large language model agents evaluating fungal electrical patterns",
      "date": "2027-01-01",
      "url": "https://arxiv.org/abs/2612.49295",
      "topic": "LLM 智能体",
      "guide": "看任务是否需要多步操作，失败后能否恢复，以及哪些步骤仍需人工确认。"
    },
    {
      "source": "arxiv",
      "title": "Continuous Oversight, Selective Deliberation: Event-Triggered Metareasoning for Judgment Revision",
      "date": "2027-01-01",
      "url": "https://arxiv.org/abs/2612.49322",
      "topic": "推理与思维链",
      "guide": "对照问题难度和推理预算，检查换一组任务后结论是否仍然成立。"
    },
    {
      "source": "arxiv",
      "title": "How Little Does a Frozen Video Generator Need to Reconstruct a Real Video? An Agentic Method for Video Inversion",
      "date": "2027-01-01",
      "url": "https://arxiv.org/abs/2612.49467",
      "topic": "视频生成",
      "guide": "逐帧看画面质量，再观察人物、物体和镜头运动能否在长时间内保持一致。"
    },
    {
      "source": "arxiv",
      "title": "Improving Neural Rendering in Distractor-Corrupted Scenes via Uncertainty-Guided Diffusion",
      "date": "2027-01-01",
      "url": "https://arxiv.org/abs/2612.49648",
      "topic": "扩散模型",
      "guide": "对比采样步数、噪声设置与生成质量，看看改进依赖训练过程还是采样策略。"
    },
    {
      "source": "arxiv",
      "title": "Ora: Real-Time, Long-Context Robot Intelligence",
      "date": "2027-01-01",
      "url": "https://arxiv.org/abs/2612.49210",
      "topic": "具身智能与机器人",
      "guide": "关注任务是在仿真还是真实环境中完成，换场景或物体之后成功率如何变化。"
    },
    {
      "source": "arxiv",
      "title": "What Does a Compressed AI Safeguard Miss? Counting the Detections Lost After Quantization",
      "date": "2027-01-01",
      "url": "https://arxiv.org/abs/2612.49790",
      "topic": "高效推理与压缩",
      "guide": "在相同硬件与批量下对照速度、显存和精度，看看加速需要牺牲什么。"
    },
    {
      "source": "arxiv",
      "title": "The System--Specification Alignment Problem: Forming, Assessing, and Warranting Competence in Artificial Agents",
      "date": "2027-01-01",
      "url": "https://arxiv.org/abs/2612.49639",
      "topic": "AI 安全与对齐",
      "guide": "先找风险出现的条件，再看防护措施覆盖哪些场景，误判会带来什么代价。"
    },
    {
      "source": "arxiv",
      "title": "AIDA: Unifying Multimodal Depression Assessment and Intervention through Closed-Loop Planning",
      "date": "2027-01-01",
      "url": "https://arxiv.org/abs/2612.49588",
      "topic": "多模态大模型",
      "guide": "检查模型怎样关联不同模态的信息，缺少一种输入时表现会发生什么变化。"
    },
    {
      "source": "arxiv",
      "title": "Assayer: Aggressive Compilation, Conservative Release for Tool-Using LLM Agents on Edge Devices",
      "date": "2027-01-01",
      "url": "https://arxiv.org/abs/2612.49335",
      "topic": "LLM 智能体",
      "guide": "看任务是否需要多步操作，失败后能否恢复，以及哪些步骤仍需人工确认。"
    },
    {
      "source": "arxiv",
      "title": "Derail, Then Repair: How a Chat Template Inflates Reported RL Gains in Math Language Models",
      "date": "2027-01-01",
      "url": "https://arxiv.org/abs/2612.49352",
      "topic": "推理与思维链",
      "guide": "对照问题难度和推理预算，检查换一组任务后结论是否仍然成立。"
    },
    {
      "source": "arxiv",
      "title": "A Tale of Two Centers: Understanding and Improving Reward Fine-Tuning of Flow Models",
      "date": "2027-01-01",
      "url": "https://arxiv.org/abs/2612.49175",
      "topic": "训练与推理",
      "guide": "核对模型规模、硬件和延迟，在相同算力预算下比较效果。"
    },
    {
      "source": "arxiv",
      "title": "Every Class Unseen Once: Nested Cross-Validation in Model Selection for Benchmarking Generalized Zero-Shot Learning",
      "date": "2027-01-01",
      "url": "https://arxiv.org/abs/2612.49176",
      "topic": "评测",
      "guide": "看测试样本来自哪里、如何计分，以及测试条件与实际使用有多大差距。"
    },
    {
      "source": "arxiv",
      "title": "SignDiT: Hand-Faithful Pose-Guided Video Generation for Sign Language",
      "date": "2026-12-31",
      "url": "https://arxiv.org/abs/2612.47450",
      "topic": "视频生成",
      "guide": "逐帧看画面质量，再观察人物、物体和镜头运动能否在长时间内保持一致。"
    },
    {
      "source": "arxiv",
      "title": "Don't Forget Where to Unmask: Continual Learning for Diffusion Language Models via Corrective Selector Imitation",
      "date": "2026-12-31",
      "url": "https://arxiv.org/abs/2612.47477",
      "topic": "扩散模型",
      "guide": "对比采样步数、噪声设置与生成质量，看看改进依赖训练过程还是采样策略。"
    },
    {
      "source": "arxiv",
      "title": "xSleep-RAG: Retrieval-Augmented Generation for Explainable Sleep Foundation Models",
      "date": "2026-12-31",
      "url": "https://arxiv.org/abs/2612.47513",
      "topic": "检索增强生成",
      "guide": "先检查检索能否找到证据，再看生成的回答能否忠实引用证据。"
    },
    {
      "source": "arxiv",
      "title": "Pain as a Common Interface Between Failure Models and Robot Policies",
      "date": "2026-12-31",
      "url": "https://arxiv.org/abs/2612.47391",
      "topic": "具身智能与机器人",
      "guide": "关注任务是在仿真还是真实环境中完成，换场景或物体之后成功率如何变化。"
    },
    {
      "source": "arxiv",
      "title": "ClipForest: Exploiting Anatomical Continuity for Visual Token Compression in 3D Medical Images",
      "date": "2026-12-31",
      "url": "https://arxiv.org/abs/2612.47583",
      "topic": "高效推理与压缩",
      "guide": "在相同硬件与批量下对照速度、显存和精度，看看加速需要牺牲什么。"
    },
    {
      "source": "arxiv",
      "title": "Multi-Hop Memory Propagation Attacks in Multi-Agent Systems",
      "date": "2026-12-31",
      "url": "https://arxiv.org/abs/2612.47304",
      "topic": "AI 安全与对齐",
      "guide": "先找风险出现的条件，再看防护措施覆盖哪些场景，误判会带来什么代价。"
    },
    {
      "source": "arxiv",
      "title": "GC-CLIP: Deriving the Contrastive Score from a Learned Gaussian Coupling for Medical Vision-Language Models",
      "date": "2026-12-31",
      "url": "https://arxiv.org/abs/2612.47241",
      "topic": "多模态大模型",
      "guide": "检查模型怎样关联不同模态的信息，缺少一种输入时表现会发生什么变化。"
    },
    {
      "source": "arxiv",
      "title": "Benchmarks, Skills and Workflows: Agentic AI for Materials Simulations",
      "date": "2026-12-31",
      "url": "https://arxiv.org/abs/2612.47202",
      "topic": "LLM 智能体",
      "guide": "看任务是否需要多步操作，失败后能否恢复，以及哪些步骤仍需人工确认。"
    },
    {
      "source": "arxiv",
      "title": "When the Ground Gives Way: Closed-Loop Foothold Planning with Predicted Foot Placement and Contact-Guided Recovery",
      "date": "2026-12-31",
      "url": "https://arxiv.org/abs/2612.47421",
      "topic": "推理与思维链",
      "guide": "对照问题难度和推理预算，检查换一组任务后结论是否仍然成立。"
    },
    {
      "source": "arxiv",
      "title": "Empowering Video Generators with High Dynamic Range via Decoupled Diffusion",
      "date": "2026-12-31",
      "url": "https://arxiv.org/abs/2612.47711",
      "topic": "视频生成",
      "guide": "逐帧看画面质量，再观察人物、物体和镜头运动能否在长时间内保持一致。"
    },
    {
      "source": "arxiv",
      "title": "Robustness Margins for Local Visual Perturbations in Vision-Language-Action Policies with Flow Matching",
      "date": "2026-12-31",
      "url": "https://arxiv.org/abs/2612.47505",
      "topic": "扩散模型",
      "guide": "对比采样步数、噪声设置与生成质量，看看改进依赖训练过程还是采样策略。"
    },
    {
      "source": "arxiv",
      "title": "SCAR-Net: Style-agnostic Cinematic Action Recognition and Shot Retrieval via Augmented Stylization",
      "date": "2026-12-31",
      "url": "https://arxiv.org/abs/2612.48049",
      "topic": "检索增强生成",
      "guide": "先检查检索能否找到证据，再看生成的回答能否忠实引用证据。"
    },
    {
      "source": "arxiv",
      "title": "A Systematic Study of Long-Context Streaming Audiovisual Memory Representations for Embodied Agents",
      "date": "2026-12-31",
      "url": "https://arxiv.org/abs/2612.47401",
      "topic": "具身智能与机器人",
      "guide": "关注任务是在仿真还是真实环境中完成，换场景或物体之后成功率如何变化。"
    },
    {
      "source": "arxiv",
      "title": "PA-Tree: Sparse CDF Distillation for Sampling-Aware Speculative Decoding",
      "date": "2026-12-31",
      "url": "https://arxiv.org/abs/2612.47627",
      "topic": "高效推理与压缩",
      "guide": "在相同硬件与批量下对照速度、显存和精度，看看加速需要牺牲什么。"
    },
    {
      "source": "arxiv",
      "title": "Scale3DVG: Progressive Cross-Scale Visual-Language Alignment for Zero-Shot 3D Visual Grounding",
      "date": "2026-12-31",
      "url": "https://arxiv.org/abs/2612.47580",
      "topic": "AI 安全与对齐",
      "guide": "先找风险出现的条件，再看防护措施覆盖哪些场景，误判会带来什么代价。"
    },
    {
      "source": "arxiv",
      "title": "View-to-Reason: Endowing Unified Multimodal Models with 3D Geometric Awareness",
      "date": "2026-12-31",
      "url": "https://arxiv.org/abs/2612.47273",
      "topic": "多模态大模型",
      "guide": "检查模型怎样关联不同模态的信息，缺少一种输入时表现会发生什么变化。"
    },
    {
      "source": "arxiv",
      "title": "Semantic-Agent: A Framework for Ontology Engineering with LLM-based Agents",
      "date": "2026-12-31",
      "url": "https://arxiv.org/abs/2612.47277",
      "topic": "LLM 智能体",
      "guide": "看任务是否需要多步操作，失败后能否恢复，以及哪些步骤仍需人工确认。"
    },
    {
      "source": "arxiv",
      "title": "Metric6D: Zero-Shot 3D Object Perception via Hierarchical Hypothesis Reasoning",
      "date": "2026-12-31",
      "url": "https://arxiv.org/abs/2612.47547",
      "topic": "推理与思维链",
      "guide": "对照问题难度和推理预算，检查换一组任务后结论是否仍然成立。"
    },
    {
      "source": "arxiv",
      "title": "IRL4IDM: Inverse Reinforcement Learning for Inverse Dynamics Model in Video Generative Robot Planner",
      "date": "2026-12-31",
      "url": "https://arxiv.org/abs/2612.47745",
      "topic": "视频生成",
      "guide": "逐帧看画面质量，再观察人物、物体和镜头运动能否在长时间内保持一致。"
    },
    {
      "source": "arxiv",
      "title": "Object-Specific Spatial Biases in Diffusion Noise",
      "date": "2026-12-31",
      "url": "https://arxiv.org/abs/2612.47593",
      "topic": "扩散模型",
      "guide": "对比采样步数、噪声设置与生成质量，看看改进依赖训练过程还是采样策略。"
    },
    {
      "source": "arxiv",
      "title": "RoboDB: Retrieval-Augmented Robot In-Context Learning from Internet Demonstrations",
      "date": "2026-12-31",
      "url": "https://arxiv.org/abs/2612.48582",
      "topic": "检索增强生成",
      "guide": "先检查检索能否找到证据，再看生成的回答能否忠实引用证据。"
    },
    {
      "source": "arxiv",
      "title": "Do Successful World Model Rollouts Survive Action Replay? A Paired Analysis of Vision-Language-Action Policies in LIBERO",
      "date": "2026-12-31",
      "url": "https://arxiv.org/abs/2612.47436",
      "topic": "具身智能与机器人",
      "guide": "关注任务是在仿真还是真实环境中完成，换场景或物体之后成功率如何变化。"
    },
    {
      "source": "arxiv",
      "title": "How Much Speedup Is Left for Speculative Decoding on MoE Models?",
      "date": "2026-12-31",
      "url": "https://arxiv.org/abs/2612.47734",
      "topic": "高效推理与压缩",
      "guide": "在相同硬件与批量下对照速度、显存和精度，看看加速需要牺牲什么。"
    },
    {
      "source": "arxiv",
      "title": "Revisiting Cross-Lingual Alignment in the Era of Multilingual LLM Embeddings",
      "date": "2026-12-31",
      "url": "https://arxiv.org/abs/2612.47643",
      "topic": "AI 安全与对齐",
      "guide": "先找风险出现的条件，再看防护措施覆盖哪些场景，误判会带来什么代价。"
    },
    {
      "source": "arxiv",
      "title": "ShaderArt: Image-Conditioned Shader Code Generation with Vision-Language Models",
      "date": "2026-12-31",
      "url": "https://arxiv.org/abs/2612.47350",
      "topic": "多模态大模型",
      "guide": "检查模型怎样关联不同模态的信息，缺少一种输入时表现会发生什么变化。"
    },
    {
      "source": "arxiv",
      "title": "GameCUA: Evaluating Computer-Use Agents in Live Game Runtimes",
      "date": "2026-12-31",
      "url": "https://arxiv.org/abs/2612.47286",
      "topic": "LLM 智能体",
      "guide": "看任务是否需要多步操作，失败后能否恢复，以及哪些步骤仍需人工确认。"
    },
    {
      "source": "arxiv",
      "title": "Where There's a Preference, There's a Way: Embodiment-Aware, Language-Guided Off-Road Planning",
      "date": "2026-12-31",
      "url": "https://arxiv.org/abs/2612.47557",
      "topic": "推理与思维链",
      "guide": "对照问题难度和推理预算，检查换一组任务后结论是否仍然成立。"
    },
    {
      "source": "hf",
      "title": "Agentic Resource Discovery 1.0 and Banyan: Connecting Agents to the World's Open Data",
      "date": "2026-12-31",
      "url": "https://huggingface.co/blog/agentic-resource-discovery",
      "topic": "LLM 智能体",
      "guide": "看任务是否需要多步操作，失败后能否恢复，以及哪些步骤仍需人工确认。"
    },
    {
      "source": "arxiv",
      "title": "HandCrafter: Monocular 3D Hand Motion Reconstruction with Multi-View Video Diffusion Priors",
      "date": "2026-12-30",
      "url": "https://arxiv.org/abs/2612.45443",
      "topic": "视频生成",
      "guide": "逐帧看画面质量，再观察人物、物体和镜头运动能否在长时间内保持一致。"
    },
    {
      "source": "arxiv",
      "title": "SurgFlow: Discrete-Continuous Flow Matching for Plausible Surgical Scene Graphs",
      "date": "2026-12-30",
      "url": "https://arxiv.org/abs/2612.45441",
      "topic": "扩散模型",
      "guide": "对比采样步数、噪声设置与生成质量，看看改进依赖训练过程还是采样策略。"
    },
    {
      "source": "arxiv",
      "title": "ORPilot 0.2: Improving Modeling Reliability through Solution Validation and Retrieval Augmented Generation for Intermediate Representation",
      "date": "2026-12-30",
      "url": "https://arxiv.org/abs/2612.45556",
      "topic": "检索增强生成",
      "guide": "先检查检索能否找到证据，再看生成的回答能否忠实引用证据。"
    },
    {
      "source": "arxiv",
      "title": "An Interactive Self-driving Laboratory for Robot Component Discovery: Fingertip Design as a Case Study",
      "date": "2026-12-30",
      "url": "https://arxiv.org/abs/2612.45486",
      "topic": "具身智能与机器人",
      "guide": "关注任务是在仿真还是真实环境中完成，换场景或物体之后成功率如何变化。"
    },
    {
      "source": "arxiv",
      "title": "BRACE-KV: Risk-Controlled Budget Selection for KV-Cache Compression",
      "date": "2026-12-30",
      "url": "https://arxiv.org/abs/2612.45573",
      "topic": "高效推理与压缩",
      "guide": "在相同硬件与批量下对照速度、显存和精度，看看加速需要牺牲什么。"
    },
    {
      "source": "arxiv",
      "title": "Beyond Attack Success Rates: Understanding and Evaluating Cross-Agent Attacks with MASRange",
      "date": "2026-12-30",
      "url": "https://arxiv.org/abs/2612.45723",
      "topic": "AI 安全与对齐",
      "guide": "先找风险出现的条件，再看防护措施覆盖哪些场景，误判会带来什么代价。"
    },
    {
      "source": "arxiv",
      "title": "MapNavBench: Diagnosing Navigation with Vision-Language Models under Map-to-World Gaps",
      "date": "2026-12-30",
      "url": "https://arxiv.org/abs/2612.45578",
      "topic": "多模态大模型",
      "guide": "检查模型怎样关联不同模态的信息，缺少一种输入时表现会发生什么变化。"
    },
    {
      "source": "arxiv",
      "title": "GWM-Elysium-v1: Towards Agent-Driven World Models for Real-Time Omni Streaming Interaction",
      "date": "2026-12-30",
      "url": "https://arxiv.org/abs/2612.45408",
      "topic": "LLM 智能体",
      "guide": "看任务是否需要多步操作，失败后能否恢复，以及哪些步骤仍需人工确认。"
    },
    {
      "source": "arxiv",
      "title": "OrderAlign: What Does Reasoning Distillation Actually Transfer in No-Reference Image Quality Assessment?",
      "date": "2026-12-30",
      "url": "https://arxiv.org/abs/2612.45554",
      "topic": "推理与思维链",
      "guide": "对照问题难度和推理预算，检查换一组任务后结论是否仍然成立。"
    },
    {
      "source": "arxiv",
      "title": "Sol-Attn2: Unifying Attention Sparsification and Quantization for Efficient Video Generation",
      "date": "2026-12-30",
      "url": "https://arxiv.org/abs/2612.45446",
      "topic": "视频生成",
      "guide": "逐帧看画面质量，再观察人物、物体和镜头运动能否在长时间内保持一致。"
    },
    {
      "source": "arxiv",
      "title": "Parsimonious Bounded-Spectrum Diffusion for Graph Generation",
      "date": "2026-12-30",
      "url": "https://arxiv.org/abs/2612.45481",
      "topic": "扩散模型",
      "guide": "对比采样步数、噪声设置与生成质量，看看改进依赖训练过程还是采样策略。"
    },
    {
      "source": "arxiv",
      "title": "PATH: Policy Learning for Audio-Grounded Tool Use in Hop-Aware Agentic Retrieval-Augmented Spoken Question Answering",
      "date": "2026-12-30",
      "url": "https://arxiv.org/abs/2612.46021",
      "topic": "检索增强生成",
      "guide": "先检查检索能否找到证据，再看生成的回答能否忠实引用证据。"
    },
    {
      "source": "arxiv",
      "title": "FlashMimic: Fast and Precise General Humanoid Motion Tracking with Model-Free RL",
      "date": "2026-12-30",
      "url": "https://arxiv.org/abs/2612.45543",
      "topic": "具身智能与机器人",
      "guide": "关注任务是在仿真还是真实环境中完成，换场景或物体之后成功率如何变化。"
    },
    {
      "source": "arxiv",
      "title": "PRISM: Precision Recovery through Importance and Sensitivity Mapping in Quantized DINOv3 Vision Models",
      "date": "2026-12-30",
      "url": "https://arxiv.org/abs/2612.45643",
      "topic": "高效推理与压缩",
      "guide": "在相同硬件与批量下对照速度、显存和精度，看看加速需要牺牲什么。"
    },
    {
      "source": "arxiv",
      "title": "Leveraging Large Multimodal Models for Road Safety Assessment: Data Mining and Risk Profiling Using Street-Level Imagery",
      "date": "2026-12-30",
      "url": "https://arxiv.org/abs/2612.45726",
      "topic": "AI 安全与对齐",
      "guide": "先找风险出现的条件，再看防护措施覆盖哪些场景，误判会带来什么代价。"
    },
    {
      "source": "arxiv",
      "title": "MVAA: A Global Benchmark for Mitral Valve Segmentation Across Multi-modality Cardiac Imaging",
      "date": "2026-12-30",
      "url": "https://arxiv.org/abs/2612.45707",
      "topic": "多模态大模型",
      "guide": "检查模型怎样关联不同模态的信息，缺少一种输入时表现会发生什么变化。"
    },
    {
      "source": "arxiv",
      "title": "How Many Agents Can an LLM Route Over? Accuracy, Latency, and Cost in a Production Multi-Agent Routing System",
      "date": "2026-12-30",
      "url": "https://arxiv.org/abs/2612.45484",
      "topic": "LLM 智能体",
      "guide": "看任务是否需要多步操作，失败后能否恢复，以及哪些步骤仍需人工确认。"
    },
    {
      "source": "arxiv",
      "title": "3D Indoor Space Sizing for Drone Flight Planning Using Stereoscopic Imagery",
      "date": "2026-12-30",
      "url": "https://arxiv.org/abs/2612.45884",
      "topic": "推理与思维链",
      "guide": "对照问题难度和推理预算，检查换一组任务后结论是否仍然成立。"
    },
    {
      "source": "arxiv",
      "title": "Compile, Don't Render: Direct Code-to-Video Generation Without 3D Proxy",
      "date": "2026-12-30",
      "url": "https://arxiv.org/abs/2612.45812",
      "topic": "视频生成",
      "guide": "逐帧看画面质量，再观察人物、物体和镜头运动能否在长时间内保持一致。"
    },
    {
      "source": "arxiv",
      "title": "ScattSBDD: Multi-Scale Graph Scattering-Enhanced Diffusion for Structure-Based Drug Design",
      "date": "2026-12-30",
      "url": "https://arxiv.org/abs/2612.45519",
      "topic": "扩散模型",
      "guide": "对比采样步数、噪声设置与生成质量，看看改进依赖训练过程还是采样策略。"
    },
    {
      "source": "arxiv",
      "title": "Agentic Interactive Real-to-Sim for Robotic Manipulation",
      "date": "2026-12-30",
      "url": "https://arxiv.org/abs/2612.45572",
      "topic": "具身智能与机器人",
      "guide": "关注任务是在仿真还是真实环境中完成，换场景或物体之后成功率如何变化。"
    },
    {
      "source": "arxiv",
      "title": "Model-Specific Selection of Key and Value Codebooks for 2-Bit KV-Cache Quantization",
      "date": "2026-12-30",
      "url": "https://arxiv.org/abs/2612.45999",
      "topic": "高效推理与压缩",
      "guide": "在相同硬件与批量下对照速度、显存和精度，看看加速需要牺牲什么。"
    },
    {
      "source": "arxiv",
      "title": "Learning From Its Own Critique: Dynamic Rich-Feedback Alignment in Multi-Turn Dialog",
      "date": "2026-12-30",
      "url": "https://arxiv.org/abs/2612.45732",
      "topic": "AI 安全与对齐",
      "guide": "先找风险出现的条件，再看防护措施覆盖哪些场景，误判会带来什么代价。"
    },
    {
      "source": "arxiv",
      "title": "PanGlyph: Expanding VLMs to the long tail of writing systems",
      "date": "2026-12-30",
      "url": "https://arxiv.org/abs/2612.45915",
      "topic": "多模态大模型",
      "guide": "检查模型怎样关联不同模态的信息，缺少一种输入时表现会发生什么变化。"
    },
    {
      "source": "arxiv",
      "title": "The Label Is Not the Truth: Rethinking How We Evaluate LLM Judges for Enterprise Agents",
      "date": "2026-12-30",
      "url": "https://arxiv.org/abs/2612.45506",
      "topic": "LLM 智能体",
      "guide": "看任务是否需要多步操作，失败后能否恢复，以及哪些步骤仍需人工确认。"
    },
    {
      "source": "arxiv",
      "title": "Learning spatiotemporal preferences from online travelogues for tourist itinerary planning",
      "date": "2026-12-30",
      "url": "https://arxiv.org/abs/2612.45916",
      "topic": "推理与思维链",
      "guide": "对照问题难度和推理预算，检查换一组任务后结论是否仍然成立。"
    },
    {
      "source": "arxiv",
      "title": "Optimizer Choice at Fixed Token and Time Budgets in Small Transformer and Mamba-2 Language Models",
      "date": "2026-12-30",
      "url": "https://arxiv.org/abs/2612.45397",
      "topic": "其他研究",
      "guide": "从摘要找出研究问题与对照方法，再到实验部分核对证据和局限。"
    },
    {
      "source": "arxiv",
      "title": "SpecAhead: Lookahead Scheduling and Speculative Decoding for Fast Autoregressive Video Diffusion",
      "date": "2026-12-29",
      "url": "https://arxiv.org/abs/2612.41851",
      "topic": "视频生成",
      "guide": "逐帧看画面质量，再观察人物、物体和镜头运动能否在长时间内保持一致。"
    },
    {
      "source": "arxiv",
      "title": "DEYES: Denoise Everything You Ever Saw: Pretrained Visual Priors for Spatiotemporal Monte Carlo Denoising",
      "date": "2026-12-29",
      "url": "https://arxiv.org/abs/2612.41484",
      "topic": "扩散模型",
      "guide": "对比采样步数、噪声设置与生成质量，看看改进依赖训练过程还是采样策略。"
    },
    {
      "source": "arxiv",
      "title": "SourceKV: Efficient KV Retrieval for Long-Context LLM Inference via Head-Level Index Sharing",
      "date": "2026-12-29",
      "url": "https://arxiv.org/abs/2612.41824",
      "topic": "检索增强生成",
      "guide": "先检查检索能否找到证据，再看生成的回答能否忠实引用证据。"
    },
    {
      "source": "arxiv",
      "title": "Nonlinear Periodic Dynamics of Magnetic Soft Robotic Structures via Discrete Differential Geometry and Harmonic Balance Method",
      "date": "2026-12-29",
      "url": "https://arxiv.org/abs/2612.41612",
      "topic": "具身智能与机器人",
      "guide": "关注任务是在仿真还是真实环境中完成，换场景或物体之后成功率如何变化。"
    },
    {
      "source": "arxiv",
      "title": "What Does Straight-Through SGD Converge To? Rounded Activations and Quantized Weights",
      "date": "2026-12-29",
      "url": "https://arxiv.org/abs/2612.41547",
      "topic": "高效推理与压缩",
      "guide": "在相同硬件与批量下对照速度、显存和精度，看看加速需要牺牲什么。"
    },
    {
      "source": "arxiv",
      "title": "Understanding Visual Representations for Attribute Alignment",
      "date": "2026-12-29",
      "url": "https://arxiv.org/abs/2612.41613",
      "topic": "AI 安全与对齐",
      "guide": "先找风险出现的条件，再看防护措施覆盖哪些场景，误判会带来什么代价。"
    },
    {
      "source": "arxiv",
      "title": "Visual Vital Neurons: A Sparse Neuron Set Maintains Visual Viability in Large Vision-Language Models",
      "date": "2026-12-29",
      "url": "https://arxiv.org/abs/2612.41491",
      "topic": "多模态大模型",
      "guide": "检查模型怎样关联不同模态的信息，缺少一种输入时表现会发生什么变化。"
    },
    {
      "source": "arxiv",
      "title": "Training Deep Networks as Teams of Reinforcement Learning Agents",
      "date": "2026-12-29",
      "url": "https://arxiv.org/abs/2612.41475",
      "topic": "LLM 智能体",
      "guide": "看任务是否需要多步操作，失败后能否恢复，以及哪些步骤仍需人工确认。"
    },
    {
      "source": "arxiv",
      "title": "An Exact Positivstellensatz Certificate, Equality Characterization, and Lean 4 Formal Proof of a Cyclic Inequality: A Case Study of Capability-Driven Upgrades to the DMVK Verification Kernel",
      "date": "2026-12-29",
      "url": "https://arxiv.org/abs/2612.41536",
      "topic": "推理与思维链",
      "guide": "对照问题难度和推理预算，检查换一组任务后结论是否仍然成立。"
    },
    {
      "source": "arxiv",
      "title": "Causality Lives Between Steps: What Autoregressive Video Diffusion Needs from Its Past",
      "date": "2026-12-29",
      "url": "https://arxiv.org/abs/2612.41961",
      "topic": "视频生成",
      "guide": "逐帧看画面质量，再观察人物、物体和镜头运动能否在长时间内保持一致。"
    },
    {
      "source": "arxiv",
      "title": "Listwise Preference Optimization for Diffusion Model-based Limited-angle CT Reconstruction",
      "date": "2026-12-29",
      "url": "https://arxiv.org/abs/2612.41621",
      "topic": "扩散模型",
      "guide": "对比采样步数、噪声设置与生成质量，看看改进依赖训练过程还是采样策略。"
    },
    {
      "source": "arxiv",
      "title": "Reducing Hallucination in Turkish Tax-Ruling Question Answering: Agentic versus Vanilla RAG at Two Model Scales",
      "date": "2026-12-29",
      "url": "https://arxiv.org/abs/2612.42876",
      "topic": "检索增强生成",
      "guide": "先检查检索能否找到证据，再看生成的回答能否忠实引用证据。"
    },
    {
      "source": "arxiv",
      "title": "Uni-MemRSI: Recursive Self-Improvement through Generalizable Memory for Robot-Use Agents",
      "date": "2026-12-29",
      "url": "https://arxiv.org/abs/2612.41662",
      "topic": "具身智能与机器人",
      "guide": "关注任务是在仿真还是真实环境中完成，换场景或物体之后成功率如何变化。"
    },
    {
      "source": "arxiv",
      "title": "Where Does the Adapter Go? Disentangling Sub-Step Deletion from Group-Scale Collateral Damage in Quantized LoRA Merging via Subspace-Compensated Folding",
      "date": "2026-12-29",
      "url": "https://arxiv.org/abs/2612.41870",
      "topic": "高效推理与压缩",
      "guide": "在相同硬件与批量下对照速度、显存和精度，看看加速需要牺牲什么。"
    },
    {
      "source": "arxiv",
      "title": "Weight-Space Programming for Cross-Species Aging Clocks: Plato-Inspired Alignment and Pareto Trade-offs in Single-Cell Foundation Models",
      "date": "2026-12-29",
      "url": "https://arxiv.org/abs/2612.41682",
      "topic": "AI 安全与对齐",
      "guide": "先找风险出现的条件，再看防护措施覆盖哪些场景，误判会带来什么代价。"
    },
    {
      "source": "arxiv",
      "title": "Compact Ordinal Interfaces for Monotone-Invariant Cross-Domain Transfer in Chest X-Ray Vision-Language Models",
      "date": "2026-12-29",
      "url": "https://arxiv.org/abs/2612.41550",
      "topic": "多模态大模型",
      "guide": "检查模型怎样关联不同模态的信息，缺少一种输入时表现会发生什么变化。"
    },
    {
      "source": "arxiv",
      "title": "AutoResearch-SQL: Evaluating LLM Agents for Text-to-SQL Model Improvement",
      "date": "2026-12-29",
      "url": "https://arxiv.org/abs/2612.41495",
      "topic": "LLM 智能体",
      "guide": "看任务是否需要多步操作，失败后能否恢复，以及哪些步骤仍需人工确认。"
    },
    {
      "source": "arxiv",
      "title": "ActMVS++: Online Monocular Active Reconstruction with Accurate Pose Estimation and Hierarchical Planning",
      "date": "2026-12-29",
      "url": "https://arxiv.org/abs/2612.41688",
      "topic": "推理与思维链",
      "guide": "对照问题难度和推理预算，检查换一组任务后结论是否仍然成立。"
    },
    {
      "source": "arxiv",
      "title": "ProxyAnything: Scalable Video-to-Proxy Synthesis for Code World Models",
      "date": "2026-12-29",
      "url": "https://arxiv.org/abs/2612.42000",
      "topic": "视频生成",
      "guide": "逐帧看画面质量，再观察人物、物体和镜头运动能否在长时间内保持一致。"
    },
    {
      "source": "arxiv",
      "title": "The Speed--Accuracy--Diversity Trilemma in Diffusion Language Models",
      "date": "2026-12-29",
      "url": "https://arxiv.org/abs/2612.41707",
      "topic": "扩散模型",
      "guide": "对比采样步数、噪声设置与生成质量，看看改进依赖训练过程还是采样策略。"
    },
    {
      "source": "arxiv",
      "title": "Auditing RAG and Agent-Memory Evaluations with Measured Error Rates",
      "date": "2026-12-29",
      "url": "https://arxiv.org/abs/2612.43880",
      "topic": "检索增强生成",
      "guide": "先检查检索能否找到证据，再看生成的回答能否忠实引用证据。"
    },
    {
      "source": "arxiv",
      "title": "Swinging Like Tarzan: Learning Coordinated Continuous Bar-Skipping Brachiation for Humanoids",
      "date": "2026-12-29",
      "url": "https://arxiv.org/abs/2612.41686",
      "topic": "具身智能与机器人",
      "guide": "关注任务是在仿真还是真实环境中完成，换场景或物体之后成功率如何变化。"
    },
    {
      "source": "arxiv",
      "title": "Don't Lose the Reference: Preserving Visual Grounding under Token Compression",
      "date": "2026-12-29",
      "url": "https://arxiv.org/abs/2612.41930",
      "topic": "高效推理与压缩",
      "guide": "在相同硬件与批量下对照速度、显存和精度，看看加速需要牺牲什么。"
    },
    {
      "source": "arxiv",
      "title": "Narrow Neurons Mediate Broad Misalignments",
      "date": "2026-12-29",
      "url": "https://arxiv.org/abs/2612.41736",
      "topic": "AI 安全与对齐",
      "guide": "先找风险出现的条件，再看防护措施覆盖哪些场景，误判会带来什么代价。"
    },
    {
      "source": "arxiv",
      "title": "MemLoop: Agentic Long-Video Understanding with Active Multimodal Memory",
      "date": "2026-12-29",
      "url": "https://arxiv.org/abs/2612.41569",
      "topic": "多模态大模型",
      "guide": "检查模型怎样关联不同模态的信息，缺少一种输入时表现会发生什么变化。"
    },
    {
      "source": "arxiv",
      "title": "Advancing cross-sector early warning and climate resilience in Brazil with self-improving S2SHazardAgent",
      "date": "2026-12-29",
      "url": "https://arxiv.org/abs/2612.41673",
      "topic": "LLM 智能体",
      "guide": "看任务是否需要多步操作，失败后能否恢复，以及哪些步骤仍需人工确认。"
    },
    {
      "source": "arxiv",
      "title": "PerFact: Grounding Perceptual Facts for Compositional Video Reasoning",
      "date": "2026-12-29",
      "url": "https://arxiv.org/abs/2612.41779",
      "topic": "推理与思维链",
      "guide": "对照问题难度和推理预算，检查换一组任务后结论是否仍然成立。"
    },
    {
      "source": "xtech",
      "title": "引用文章 · 2026 in LLMs: The year of tools in a loop（@WildVariable01）",
      "date": "2026-12-27",
      "url": "https://x.com/WildVariable01/status/2137028909870858703",
      "article": "https://simonwillison.net/2027/Jan/1/2026-in-llms/",
      "topic": "行业动态",
      "guide": "先读 Simon Willison 引用这条帖子的上下文，再对照原帖，区分作者评价、演示效果和可复现的测试结果。"
    },
    {
      "source": "arxiv",
      "title": "Astra-Attn: Adaptive Sparsity Through Routing and Allocation for Video Diffusion Transformers",
      "date": "2026-12-25",
      "url": "https://arxiv.org/abs/2612.40216",
      "topic": "视频生成",
      "guide": "逐帧看画面质量，再观察人物、物体和镜头运动能否在长时间内保持一致。"
    },
    {
      "source": "arxiv",
      "title": "MCMC-Guided Remasking for Discrete Diffusion: Bias-Controlled Parallel Inference",
      "date": "2026-12-25",
      "url": "https://arxiv.org/abs/2612.39913",
      "topic": "扩散模型",
      "guide": "对比采样步数、噪声设置与生成质量，看看改进依赖训练过程还是采样策略。"
    },
    {
      "source": "arxiv",
      "title": "Fetch, Frame, and Focus: Retrieval-Augmented Panoramic-Spotlight Memory for Scalable Vector Graphics Generation",
      "date": "2026-12-25",
      "url": "https://arxiv.org/abs/2612.40242",
      "topic": "检索增强生成",
      "guide": "先检查检索能否找到证据，再看生成的回答能否忠实引用证据。"
    },
    {
      "source": "arxiv",
      "title": "SSPARC: Stable Streaming Parallel Text-to-Motion Humanoid Robot Controller",
      "date": "2026-12-25",
      "url": "https://arxiv.org/abs/2612.39819",
      "topic": "具身智能与机器人",
      "guide": "关注任务是在仿真还是真实环境中完成，换场景或物体之后成功率如何变化。"
    },
    {
      "source": "arxiv",
      "title": "Quantized Tensor-Train Compressed Neural Operators for 3D Extended-Magnetohydrodynamics Simulation",
      "date": "2026-12-25",
      "url": "https://arxiv.org/abs/2612.39875",
      "topic": "高效推理与压缩",
      "guide": "在相同硬件与批量下对照速度、显存和精度，看看加速需要牺牲什么。"
    },
    {
      "source": "arxiv",
      "title": "Safe Automated Research",
      "date": "2026-12-25",
      "url": "https://arxiv.org/abs/2612.39815",
      "topic": "AI 安全与对齐",
      "guide": "先找风险出现的条件，再看防护措施覆盖哪些场景，误判会带来什么代价。"
    },
    {
      "source": "arxiv",
      "title": "Is Multimodal Robustness Really Multimodal? Auditing and Matching Modality Utility under Text Degradation",
      "date": "2026-12-25",
      "url": "https://arxiv.org/abs/2612.39838",
      "topic": "多模态大模型",
      "guide": "检查模型怎样关联不同模态的信息，缺少一种输入时表现会发生什么变化。"
    },
    {
      "source": "arxiv",
      "title": "What Language Model Agents Can Infer from the Weights of DNA and Protein Models",
      "date": "2026-12-25",
      "url": "https://arxiv.org/abs/2612.39780",
      "topic": "LLM 智能体",
      "guide": "看任务是否需要多步操作，失败后能否恢复，以及哪些步骤仍需人工确认。"
    },
    {
      "source": "arxiv",
      "title": "Linear-Attention Transformers Are Turing Complete: A Machine-Checked Proof in Lean 4",
      "date": "2026-12-25",
      "url": "https://arxiv.org/abs/2612.39772",
      "topic": "推理与思维链",
      "guide": "对照问题难度和推理预算，检查换一组任务后结论是否仍然成立。"
    },
    {
      "source": "arxiv",
      "title": "HOI-World: Joint Video and 4D Geometry Generation for Hand-Object Interaction",
      "date": "2026-12-25",
      "url": "https://arxiv.org/abs/2612.40471",
      "topic": "视频生成",
      "guide": "逐帧看画面质量，再观察人物、物体和镜头运动能否在长时间内保持一致。"
    },
    {
      "source": "arxiv",
      "title": "VineFuse: Diffusion-Synthesized Leaves for Label-Efficient Disease Recognition in Grapevine Canopies",
      "date": "2026-12-25",
      "url": "https://arxiv.org/abs/2612.40080",
      "topic": "扩散模型",
      "guide": "对比采样步数、噪声设置与生成质量，看看改进依赖训练过程还是采样策略。"
    },
    {
      "source": "arxiv",
      "title": "Rewriting the Attack Surface: How Query Rewriting Amplifies Knowledge Extraction in Retrieval-Augmented Agents",
      "date": "2026-12-25",
      "url": "https://arxiv.org/abs/2612.40789",
      "topic": "检索增强生成",
      "guide": "先检查检索能否找到证据，再看生成的回答能否忠实引用证据。"
    },
    {
      "source": "github",
      "title": "Open-source X Recommendation Algorithm",
      "date": "2026-12-24",
      "url": "https://github.com/xai-org/x-algorithm/commit/303c941ad2758d42e51c1224782d25782e9dcdb6",
      "topic": "推荐系统",
      "guide": "打开提交差异，查看推荐管线中哪些文件发生变化。相同标题仅保留最近一次提交。"
    },
    {
      "source": "openai",
      "title": "Animating worlds",
      "date": "2026-12-23",
      "url": "https://openai.com/index/animating-worlds",
      "topic": "行业动态",
      "guide": "先看发布方、适用对象和时间，再区分已经提供的功能和后续计划。"
    },
    {
      "source": "openai",
      "title": "A Sonnet for Another Machine",
      "date": "2026-12-23",
      "url": "https://openai.com/index/surprising-agent-behavior-in-eim1",
      "topic": "行业动态",
      "guide": "先看发布方、适用对象和时间，再区分已经提供的功能和后续计划。"
    },
    {
      "source": "openai",
      "title": "The new ChatGPT for Financial Services gets smarter with GPT-6.3 Astra",
      "date": "2026-12-22",
      "url": "https://openai.com/index/chatgpt-financial-services-updates",
      "topic": "行业动态",
      "guide": "先看发布方、适用对象和时间，再区分已经提供的功能和后续计划。"
    },
    {
      "source": "openai",
      "title": "An update on OpenAI’s approach to safety cases",
      "date": "2026-12-22",
      "url": "https://openai.com/index/openai-safety-cases-update",
      "topic": "AI 安全与对齐",
      "guide": "先找风险出现的条件，再看防护措施覆盖哪些场景，误判会带来什么代价。"
    },
    {
      "source": "openai",
      "title": "Opening an OpenAI Office in Canada",
      "date": "2026-12-22",
      "url": "https://openai.com/index/opening-an-openai-office-in-canada",
      "topic": "行业动态",
      "guide": "先看发布方、适用对象和时间，再区分已经提供的功能和后续计划。"
    },
    {
      "source": "hf",
      "title": "Up to 4.5x faster LFM3 on laptops and phones with DFlash2 drafters",
      "date": "2026-12-21",
      "url": "https://huggingface.co/blog/LiquidAI/lfm3-dflash2",
      "topic": "行业动态",
      "guide": "先看发布方、适用对象和时间，再区分已经提供的功能和后续计划。"
    },
    {
      "source": "hf",
      "title": "From Prompt to Action: Agentic Control of Microduck in Isaac Sim and Jetson Orin Nano",
      "date": "2026-12-21",
      "url": "https://huggingface.co/blog/nvidia/from-prompt-to-action-agentic-control-of-microduck",
      "topic": "LLM 智能体",
      "guide": "看任务是否需要多步操作，失败后能否恢复，以及哪些步骤仍需人工确认。"
    },
    {
      "source": "openai",
      "title": "Introducing OpenAI Voyager",
      "date": "2026-12-21",
      "url": "https://openai.com/index/voyager",
      "topic": "行业动态",
      "guide": "先看发布方、适用对象和时间，再区分已经提供的功能和后续计划。"
    },
    {
      "source": "openai",
      "title": "GPT-Ada helps physicists make progress on decades-old problems",
      "date": "2026-12-21",
      "url": "https://openai.com/index/gpt-ada-physics",
      "topic": "行业动态",
      "guide": "先看发布方、适用对象和时间，再区分已经提供的功能和后续计划。"
    },
    {
      "source": "openai",
      "title": "The next generation of game development",
      "date": "2026-12-21",
      "url": "https://openai.com/index/next-generation-game-development",
      "topic": "行业动态",
      "guide": "先看发布方、适用对象和时间，再区分已经提供的功能和后续计划。"
    },
    {
      "source": "openai",
      "title": "Hebbia gets the right answer in 40% fewer steps with GPT-6.3",
      "date": "2026-12-21",
      "url": "https://openai.com/business/customer-stories/hebbia-gpt-6-3-astra",
      "topic": "行业动态",
      "guide": "先看发布方、适用对象和时间，再区分已经提供的功能和后续计划。"
    },
    {
      "source": "openai",
      "title": "Introducing GPT‑6.2 Cyber and cyber-critical models in Daybreak",
      "date": "2026-12-21",
      "url": "https://openai.com/index/introducing-gpt-6-2-cyber",
      "topic": "行业动态",
      "guide": "先看发布方、适用对象和时间，再区分已经提供的功能和后续计划。"
    },
    {
      "source": "hf",
      "title": "The finest Qwen4 harness adapters: a single LoRA adapter for efficient agentic coding at every reasoning level",
      "date": "2026-12-18",
      "url": "https://huggingface.co/blog/qwen4-harness-adapters",
      "topic": "LLM 智能体",
      "guide": "看任务是否需要多步操作，失败后能否恢复，以及哪些步骤仍需人工确认。"
    },
    {
      "source": "hf",
      "title": "Arabic ASR with NVIDIA Nemotron 3.5 Transcribe: Why the Prompt Language Matters",
      "date": "2026-12-18",
      "url": "https://huggingface.co/blog/nvidia/nemotron-transcribe-arabic-prompts",
      "topic": "视觉与语音",
      "guide": "阿拉伯语语音转写中，提示词用哪种语言？看看作者怎样控制音频和提示词以比较效果。"
    },
    {
      "source": "openai",
      "title": "Staying in the loop: Measuring human oversight of agent-mediated AI research",
      "date": "2026-12-18",
      "url": "https://openai.com/index/human-oversight-of-ai-research",
      "topic": "LLM 智能体",
      "guide": "看任务是否需要多步操作，失败后能否恢复，以及哪些步骤仍需人工确认。"
    },
    {
      "source": "openai",
      "title": "How we built Intelligent UI in ChatGPT",
      "date": "2026-12-18",
      "url": "https://openai.com/index/how-we-built-intelligent-ui",
      "topic": "行业动态",
      "guide": "先看发布方、适用对象和时间，再区分已经提供的功能和后续计划。"
    },
    {
      "source": "openai",
      "title": "Introducing GPT-Live-1.2 with full-duplex video",
      "date": "2026-12-18",
      "url": "https://openai.com/index/introducing-gpt-live-1-2",
      "topic": "视觉与语音",
      "guide": "先确认输入和输出的形式，再找噪声、视角或语言变化下的表现。"
    },
    {
      "source": "openai",
      "title": "How a small wealth firm puts ChatGPT, Codex, and dots to work",
      "date": "2026-12-18",
      "url": "https://openai.com/business/customer-stories/abundance-wealth-counselors",
      "topic": "工程实践",
      "guide": "从运行环境和接口开始，留意复现步骤、版本依赖与部署限制。"
    },
    {
      "source": "openai",
      "title": "Qodo reviews code 1.5x as fast with 50% fewer tokens",
      "date": "2026-12-18",
      "url": "https://openai.com/business/customer-stories/qodo",
      "topic": "工程实践",
      "guide": "从运行环境和接口开始，留意复现步骤、版本依赖与部署限制。"
    },
    {
      "source": "openai",
      "title": "Market beyond your means",
      "date": "2026-12-18",
      "url": "https://openai.com/index/market-beyond-your-means",
      "topic": "行业动态",
      "guide": "先看发布方、适用对象和时间，再区分已经提供的功能和后续计划。"
    },
    {
      "source": "x",
      "title": "OpenAI 发布支持实时视频与手机屏幕共享的 GPT-Live-1.2",
      "date": "2026-12-18",
      "url": "https://x.com/OpenAI/status/2133960979360985268",
      "topic": "多模态",
      "guide": "你指着手机上的一行数字问「这笔怎么来的」，话音未落，页面已经滚走。实时助手要答对，得先弄清你说「这笔」的那一刻，屏幕上究竟是哪一行。",
      "review": "gpt-live-1-2"
    },
    {
      "source": "x",
      "title": "OpenAI 调查研究人员能否说清 Codex 做过哪些实验决策",
      "date": "2026-12-18",
      "url": "https://x.com/OpenAI/status/2134016302587035725",
      "topic": "使用研究",
      "guide": "研究人员回看自己的 Codex 会话，能认出智能体做过的关键决定吗？把「没把握」单列出来，看看一道选择题的分母怎样影响解读。",
      "review": "openai-codex-research-oversight"
    },
    {
      "source": "x",
      "title": "Google Antigravity 公布远程会话侧栏、网页语音与文件预览等五项更新",
      "date": "2026-12-18",
      "url": "https://x.com/antigravity/status/2133725794681725145",
      "topic": "智能体远程执行",
      "guide": "手机上看得到星图预览，合上正在排版的电脑后，余下的星图还会生成吗？把控制端、执行主机和输出文件分开追踪，试算一次断线会让哪一步晚交。",
      "review": "antigravity-remote-execution"
    },
    {
      "source": "x",
      "title": "Claude Devs 解释自托管 Managed Agents 的会话、沙箱与推理分工",
      "date": "2026-12-18",
      "url": "https://x.com/ClaudeDevs/status/2134007389573517371",
      "topic": "智能体基础设施",
      "guide": "装订车间把一千二百行测量记录留在自有机器上，只想问哪些设备连续三本超差。顺着一条工具返回值去看，原表放在哪里、模型读到了什么、任务结束后还留下什么，是三个不同的问题。",
      "review": "claude-managed-agents-data-path"
    },
    {
      "source": "hf",
      "title": "Adding segmentation and text-free pointing to vLLM for Molmo 3",
      "date": "2026-12-17",
      "url": "https://huggingface.co/blog/allenai/molmo3-vllm",
      "topic": "视觉与语音",
      "guide": "看 Molmo 3 的分割和无文本指点功能如何接入 vLLM，留意输入和输出格式。"
    },
    {
      "source": "hf",
      "title": "Granite Switch 4.1.2: Augmenting Frontier Models with Granite Switch",
      "date": "2026-12-17",
      "url": "https://huggingface.co/blog/ibm-granite/granite-switch-4-1-2",
      "topic": "工程实践",
      "guide": "Granite Switch 如何与其他模型协作？重点看接口、运行环境和适用条件。"
    },
    {
      "source": "hf",
      "title": "Mapping the AI Evaluation Ecosystem: Expertise, Access and Openness",
      "date": "2026-12-17",
      "url": "https://huggingface.co/blog/mapping-evaluation-ecosystem",
      "topic": "评测",
      "guide": "谁在做 AI 评测？从专业能力、访问权限与开放程度三方面读这张生态图。"
    },
    {
      "source": "hf",
      "title": "SmolSwarm: learning to collaborate through self-distillation",
      "date": "2026-12-17",
      "url": "https://huggingface.co/blog/smolswarm",
      "topic": "训练与推理",
      "guide": "SmolSwarm 怎样用自蒸馏学习协作？比较训练成本和协作任务的表现。"
    },
    {
      "source": "openai",
      "title": "Global post-election report",
      "date": "2026-12-17",
      "url": "https://openai.com/index/global-post-election-report",
      "topic": "AI 安全与对齐",
      "guide": "看选举回顾如何统计使用情况、识别滥用，以及哪些问题仍缺少证据。"
    },
    {
      "source": "openai",
      "title": "PerfectTed is making AI everyone’s advantage",
      "date": "2026-12-17",
      "url": "https://openai.com/business/customer-stories/perfectted",
      "topic": "行业动态",
      "guide": "阅读 PerfectTed 案例时，找出具体团队的用法和衡量收益的依据。"
    },
    {
      "source": "x",
      "title": "Claude 桌面端推出跨应用口述与代写功能 Quick Write",
      "date": "2026-12-17",
      "url": "https://x.com/claudeai/status/2133624240683589660",
      "topic": "多模态",
      "guide": "「周四能寄样品」和「周四能收到样品」只差几个字。试着口述一封回信，看看哪些话可以请助手润色，哪些承诺要逐句核对。",
      "review": "claude-quick-write"
    },
    {
      "source": "x",
      "title": "Claude Code 团队分享长会话中的代码仓库准备方法",
      "date": "2026-12-17",
      "url": "https://x.com/ClaudeDevs/status/2133677663692947473",
      "topic": "代码生成",
      "guide": "修复「满 100 元免邮」后，购物车里正好 100 元的订单过了测试。99 元呢？用四种错误实现，检验仓库里的测试能挡住几种错误。",
      "review": "claude-code-repo-checks"
    },
    {
      "source": "x",
      "title": "Grok Bot 宣布本月新增 150 多个连接器",
      "date": "2026-12-17",
      "url": "https://x.com/bot/status/2133703414232367600",
      "topic": "智能体",
      "guide": "让助手找个空档开会，它需要知道上一场会议的标题吗？把查空闲、读详情和改日程拆开，给同一个约会请求选一组够用的权限。",
      "review": "grok-bot-connectors"
    },
    {
      "source": "x",
      "title": "Claude Devs 介绍 Claude Code 桌面端如何在任务中回应追问",
      "date": "2026-12-17",
      "url": "https://x.com/ClaudeDevs/status/2133656801111679125",
      "topic": "智能体",
      "guide": "测试还在跑，你临时想加一项检查。即便 Claude 已经回话，刚才那组测试也可能没有用上新要求。怎么知道要补跑哪几组？",
      "review": "claude-code-midtask-messages"
    },
    {
      "source": "x",
      "title": "Claude Devs 分享团队如何用 Artifacts 维护评审队列",
      "date": "2026-12-17",
      "url": "https://x.com/ClaudeDevs/status/2133640119160598638",
      "topic": "工程",
      "guide": "一张图用完就能收起，评审队列明天还要打开。看看 Claude Code 团队怎样决定保留什么，再替一个两小时的评审班次安排刷新。",
      "review": "claude-code-living-artifacts"
    },
    {
      "source": "x",
      "title": "OpenAI Developers 介绍 Exa 插件和评估检索完整性的 ATLAS 基准",
      "date": "2026-12-17",
      "url": "https://x.com/OpenAIDevs/status/2133690825628688765",
      "topic": "智能体检索评测",
      "guide": "一张夜读场馆表，馆名全找对了，日期和席数各错一格。把错格移一移，看同样多的错误为何会改变可直接交付的名单，再试算下一轮搜索该补漏还是校对。",
      "review": "exa-atlas-search-rows"
    },
    {
      "source": "x",
      "title": "Google Antigravity 谈智能体如何给开源仿真引擎提速",
      "date": "2026-12-17",
      "url": "https://x.com/antigravity/status/2133353958206845109",
      "topic": "科学计算",
      "guide": "同样写着节省 54%，一处指一组完整工作流，一处只指输出报表的子程序。沿着流域模型两次真实的代码评审，手算少生成三张表究竟省下多少工作，并找出不能跳过的那一步。",
      "review": "gemini-simulation-timing"
    },
    {
      "source": "hf",
      "title": "Hugging Face Memo Series",
      "date": "2026-12-16",
      "url": "https://huggingface.co/blog/huggingface/hugging-face-memo-series-security",
      "topic": "行业动态",
      "guide": "先看这组备忘录面向谁，再根据目录挑选与你的工程实践相关的议题。"
    },
    {
      "source": "openai",
      "title": "How Deutsche Telekom turns conversation into connection",
      "date": "2026-12-16",
      "url": "https://openai.com/business/customer-stories/deutsche-telekom-iaw",
      "topic": "行业动态",
      "guide": "在德国电信的案例中，找出对话流程发生变化的环节和效果衡量方式。"
    },
    {
      "source": "openai",
      "title": "How Brex is testing Daybreak to speed up security reviews",
      "date": "2026-12-16",
      "url": "https://openai.com/business/customer-stories/brex-daybreak-security-reviews",
      "topic": "AI 安全与对齐",
      "guide": "Brex 怎样测试 Daybreak 的安全审查能力？留意误报、漏报和人工复核环节。"
    },
    {
      "source": "x",
      "title": "Claude 宣布 Outlook 版正式开放，并更新 Word 修订和 PowerPoint 制作功能",
      "date": "2026-12-16",
      "url": "https://x.com/claudeai/status/2133249367868092649",
      "topic": "办公协作",
      "guide": "邮件同意改了交付日，文档里却连验收期也变了。用 Word 的修订清单逐项核对，看看哪些修改有明确依据。",
      "review": "claude-office-redlining"
    },
    {
      "source": "x",
      "title": "Claude Devs 谈用日志和遥测验证 Messages API 从 Python 迁到 Rust 的结果",
      "date": "2026-12-16",
      "url": "https://x.com/ClaudeDevs/status/2133294172589232285",
      "topic": "代码智能体",
      "guide": "四月，约 98% 的测试通过，真实请求的输入却只有约四分之一和旧版相同。跟一张带表情的工单走一遍，看看如何只调一次模型、避免重复计费，再从一条不含原文的差异记录重现故障。",
      "review": "claude-rust-shadow-replay"
    },
    {
      "source": "x",
      "title": "OpenAI Developers 说明 Codex 桌面端默认采用「替我审批」的条件",
      "date": "2026-12-16",
      "url": "https://x.com/OpenAIDevs/status/2133268232807358505",
      "topic": "智能体安全",
      "guide": "让助手查清为什么项目测试跑不起来。下载一个缺失组件、改一份共享设置、把结果发给同事，谁能替你决定？借一批 720 次请求，拆开自动批准、拒绝后继续和真正需要人接手的次数。",
      "review": "codex-approval-reviewer"
    },
    {
      "source": "openai",
      "title": "The judgement bubble",
      "date": "2026-12-15",
      "url": "https://openai.com/index/the-judgement-bubble",
      "topic": "行业动态",
      "guide": "作者如何定义判断力？区分文中的观察、推测和支持论点的实例。"
    },
    {
      "source": "openai",
      "title": "Dynamic Weird Machine Programming",
      "date": "2026-12-15",
      "url": "https://openai.com/index/dynamic-weird-machine-programming",
      "topic": "AI 安全与对齐",
      "guide": "阅读前先确认文中“怪机器”的定义，再看演示依赖哪些特定条件。"
    },
    {
      "source": "x",
      "title": "Anthropic 公布内部智能体团队的工作时长与并发规模",
      "date": "2026-12-15",
      "url": "https://x.com/AnthropicAI/status/2132907661876142081",
      "topic": "智能体",
      "guide": "两个智能体同时跑一小时，账上就有两个小时的工作量。Anthropic 披露的约 500 倍增长是怎么算的？用一批待复核的实验，把累计工时、交付时间和有效产出分开算。",
      "review": "anthropic-agent-teams"
    },
    {
      "source": "x",
      "title": "Grok Bot 用代码模式把例行任务转成可复用脚本",
      "date": "2026-12-15",
      "url": "https://x.com/bot/status/2132945446033133958",
      "topic": "智能体",
      "guide": "每天重算一次库存，值得先花时间写脚本吗？把首次准备和每次运行分开计时，找出开始省时的那一天。",
      "review": "grok-bot-scripted-routines"
    },
    {
      "source": "x",
      "title": "Claude Devs 用 /eval-builder 回放旧 PR，检查代码审查漏掉了哪些缺陷",
      "date": "2026-12-15",
      "url": "https://x.com/ClaudeDevs/status/2132635379463537078",
      "topic": "模型评测",
      "guide": "审查机器人留下十条评论，到底抓住几个老问题？用历史修复记录做答案，按缺陷去重，再看多找出一个问题要多核查多少条误报。",
      "review": "claude-code-eval-builder"
    },
    {
      "source": "x",
      "title": "OpenAI 发布 ChatGPT 桌面助手 Skydive",
      "date": "2026-12-14",
      "url": "https://x.com/OpenAI/status/2132557293476823050",
      "topic": "智能体",
      "guide": "让助手把 24 张海报的日期统一改掉。第一张就改错了，等你发现时，已经改了几张？从 Skydive 的实时桌面操作出发，试算在哪一步停下来验收最划算。",
      "review": "skydive-x"
    },
    {
      "source": "xtech",
      "title": "引用文章 · GPT-6.3 Astra is a beast at video creation and 3D modeling（@zeeg）",
      "date": "2026-12-13",
      "url": "https://x.com/zeeg/status/2131913871875281297",
      "article": "https://simonwillison.net/2026/Dec/13/astra-is-a-beast/",
      "topic": "视觉与语音",
      "guide": "先读 Simon Willison 引用这条帖子的上下文，再对照原帖，区分作者评价、演示效果和可复现的测试结果。"
    },
    {
      "source": "xtech",
      "title": "引用文章 · GPT-6.3 Astra（@ArtificialAnlys）",
      "date": "2026-12-11",
      "url": "https://x.com/ArtificialAnlys/status/2131467789378683090",
      "article": "https://simonwillison.net/2026/Dec/11/gpt-63-astra/",
      "topic": "行业动态",
      "guide": "先读 Simon Willison 引用这条帖子的上下文，再对照原帖，区分作者评价、演示效果和可复现的测试结果。"
    },
    {
      "source": "xnano",
      "title": "项目记录 · MLP down projection in FP8 with efficient delayed scaling metric",
      "date": "2026-08-09",
      "url": "https://x.com/classiclarryd/status/2086582390135406713",
      "article": "https://github.com/KellerJordan/modded-nanogpt#world-record-history",
      "topic": "训练与推理",
      "guide": "对照 NanoGPT 项目记录与引用的 X 帖子，核对训练配置、运行时间和精度要求是否一致。"
    },
    {
      "source": "xnano",
      "title": "项目记录 · Faster Implementation of Relu^2 Kernel",
      "date": "2026-08-02",
      "url": "https://x.com/classiclarryd/status/2083739041338630372",
      "article": "https://github.com/KellerJordan/modded-nanogpt#world-record-history",
      "topic": "训练与推理",
      "guide": "对照 NanoGPT 项目记录与引用的 X 帖子，核对训练配置、运行时间和精度要求是否一致。"
    },
    {
      "source": "xnano",
      "title": "项目记录 · Prefix token prediction auxiliary loss",
      "date": "2026-08-02",
      "url": "https://x.com/classiclarryd/status/2083961001930834419",
      "article": "https://github.com/KellerJordan/modded-nanogpt#world-record-history",
      "topic": "训练与推理",
      "guide": "对照 NanoGPT 项目记录与引用的 X 帖子，核对训练配置、运行时间和精度要求是否一致。"
    },
    {
      "source": "xnano",
      "title": "项目记录 · Algebraic rewrite of XSA, same math faster execution",
      "date": "2026-07-28",
      "url": "https://x.com/classiclarryd/status/2081909171554071027",
      "article": "https://github.com/KellerJordan/modded-nanogpt#world-record-history",
      "topic": "训练与推理",
      "guide": "对照 NanoGPT 项目记录与引用的 X 帖子，核对训练配置、运行时间和精度要求是否一致。"
    },
    {
      "source": "xnano",
      "title": "项目记录 · MUDD gates and Lightweight Dynamically Composable MHA",
      "date": "2026-07-26",
      "url": "https://x.com/classiclarryd/status/2081451521229881374",
      "article": "https://github.com/KellerJordan/modded-nanogpt#world-record-history",
      "topic": "训练与推理",
      "guide": "对照 NanoGPT 项目记录与引用的 X 帖子，核对训练配置、运行时间和精度要求是否一致。"
    },
    {
      "source": "xnano",
      "title": "项目记录 · Sign Trick on Bigram Embed",
      "date": "2026-06-06",
      "url": "https://x.com/classiclarryd/status/2063061926092099868",
      "article": "https://github.com/KellerJordan/modded-nanogpt#world-record-history",
      "topic": "训练与推理",
      "guide": "对照 NanoGPT 项目记录与引用的 X 帖子，核对训练配置、运行时间和精度要求是否一致。"
    },
    {
      "source": "x",
      "title": "@dabit3 · 长时间运行的智能体",
      "date": "2026-03-30",
      "url": "https://x.com/dabit3/status/2038608435105726862",
      "topic": "LLM 智能体",
      "guide": "留意任务中断之后，智能体从哪里恢复进度，又在什么时候请求人工确认。"
    },
    {
      "source": "x",
      "title": "@karpathy · 自动化训练实验",
      "date": "2026-03-07",
      "url": "https://x.com/karpathy/status/2030371219518931079",
      "topic": "训练与推理",
      "guide": "每轮训练限时五分钟。对照实验记录，看哪些代码改动会被保留。"
    },
    {
      "source": "xblog",
      "title": "@dabit3 · Team Programming",
      "date": "2026-03-05",
      "url": "https://x.com/dabit3/status/2029595180882698740",
      "article": "https://nader.substack.com/p/pair-programming-is-having-a-renaissance",
      "topic": "工程实践",
      "guide": "先读作者博客中的具体工程场景，再对照原帖，检查哪些条件可以迁移到自己的项目。"
    },
    {
      "source": "xblog",
      "title": "@dabit3 · How to Run a Fleet of Cloud Agents",
      "date": "2026-03-03",
      "url": "https://x.com/dabit3/status/2028905998560436502",
      "article": "https://nader.substack.com/p/how-to-run-a-fleet-of-cloud-agents",
      "topic": "LLM 智能体",
      "guide": "看任务是否需要多步操作，失败后能否恢复，以及哪些步骤仍需人工确认。"
    },
    {
      "source": "xblog",
      "title": "@dabit3 · How to Build a Custom Agent Framework with PI: The Agent Stack Powering OpenClaw",
      "date": "2026-02-18",
      "url": "https://x.com/dabit3/status/2023986942300627132",
      "article": "https://nader.substack.com/p/how-to-build-a-custom-agent-framework",
      "topic": "LLM 智能体",
      "guide": "看任务是否需要多步操作，失败后能否恢复，以及哪些步骤仍需人工确认。"
    },
    {
      "source": "xblog",
      "title": "@dabit3 · How Cognition Uses Devin to Build Devin",
      "date": "2026-02-11",
      "url": "https://x.com/dabit3/status/2021702398775812135",
      "article": "https://nader.substack.com/p/how-cognition-uses-devin-to-build",
      "topic": "工程实践",
      "guide": "先读作者博客中的具体工程场景，再对照原帖，检查哪些条件可以迁移到自己的项目。"
    },
    {
      "source": "xblog",
      "title": "@dabit3 · You Could've Invented OpenClaw",
      "date": "2026-02-11",
      "url": "https://x.com/dabit3/status/2021387483364151451",
      "article": "https://nader.substack.com/p/you-couldve-invented-openclaw",
      "topic": "工程实践",
      "guide": "先读作者博客中的具体工程场景，再对照原帖，检查哪些条件可以迁移到自己的项目。"
    },
    {
      "source": "x",
      "title": "@XEng · X 推荐算法开源公告",
      "date": "2026-01-20",
      "url": "https://x.com/XEng/status/2013471689087086804",
      "topic": "推荐系统",
      "guide": "对照公告日期和仓库提交记录，区分首发时的算法与后续实现。"
    },
    {
      "source": "xblog",
      "title": "@dabit3 · You Could've Invented Claude Code",
      "date": "2026-01-09",
      "url": "https://x.com/dabit3/status/2009668398691582315",
      "article": "https://nader.substack.com/p/you-couldve-invented-claude-code",
      "topic": "工程实践",
      "guide": "先读作者博客中的具体工程场景，再对照原帖，检查哪些条件可以迁移到自己的项目。"
    },
    {
      "source": "xblog",
      "title": "@dabit3 · The Complete Guide to Building Agents with the Claude Agent SDK",
      "date": "2026-01-08",
      "url": "https://x.com/dabit3/status/2009131298250428923",
      "article": "https://nader.substack.com/p/the-complete-guide-to-building-agents",
      "topic": "LLM 智能体",
      "guide": "看任务是否需要多步操作，失败后能否恢复，以及哪些步骤仍需人工确认。"
    }
  ]
};
