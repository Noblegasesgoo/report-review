// Load after catalog.js and (optionally) radar/data.js. All links are undirected reading suggestions.
(() => {
  'use strict'
  const nodes = [], edges = []
  const byId = new Map(), bySource = new Map()
  const neighbors = new Map()
  const paperNumber = /^(\d{4}\.\d{4,5})(?:v\d+)?$/i
  const clean = value => typeof value === 'string' ? value.trim() : ''
  function https(value) {
    if (!value) return ''
    try {
      const u = new URL(value)
      return u.protocol === 'https:' && !u.username && !u.password ? u.href : ''
    } catch { return '' }
  }

  // A paper may be linked through its abstract, PDF or a specific revision.
  // X post IDs survive account renames, tracking links and the domain change.
  function identity(href, arxiv) {
    const number = clean(arxiv).match(paperNumber)
    if (number) return 'ax-' + number[1]
    if (!href) return ''
    const u = new URL(href)
    if (/^(?:www\.|export\.)?arxiv\.org$/.test(u.hostname)) {
      const match = u.pathname.match(/^\/(?:abs|pdf|html)\/(\d{4}\.\d{4,5})(?:v\d+)?(?:\.pdf)?\/?$/i)
      if (match) return 'ax-' + match[1]
    }
    if (/^(?:www\.|mobile\.)?(?:x|twitter)\.com$/.test(u.hostname)) {
      const post = u.pathname.match(/^\/(?:\w+|i\/web)\/status\/(\d+)(?:\/|$)/)
      if (post) return 'x-' + post[1]
    }
    u.hash = ''
    for (const key of [...u.searchParams.keys()]) {
      if (/^(?:utm_.*|fbclid|gclid)$/i.test(key)) u.searchParams.delete(key)
    }
    u.searchParams.sort()
    return u.href.replace(/\/$/, '')
  }

  // Keep IDs short and stable when feeds change order. Deduplication uses the full URL.
  function radarId(key) {
    if (!key.startsWith('https:')) return 'radar/' + key
    let hash = 14695981039346656037n
    for (const ch of key) hash = BigInt.asUintN(64, (hash ^ BigInt(ch.codePointAt(0))) * 1099511628211n)
    return 'radar/web-' + hash.toString(36)
  }

  const concepts = [
    ['智能体', /\bagents?\b|\bagentic\b|智能体/i],
    ['工具调用', /tool[ -](?:call|use)|工具调用/i],
    ['编程助手', /\b(?:devin|claude code|copilot)\b|编程助手/i],
    ['记忆管理', /\bmemory\b|长期记忆|记忆管理/i],
    ['长程规划', /long.horizon planning|长程规划/i],
    ['自动实验', /autoresearch|autonomous experiments?|自动实验/i],
    ['训练预算', /training budget|训练预算/i],
    ['推荐系统', /recommendation|recommender|推荐系统|推荐算法/i],
    ['候选排序', /re.ranking|候选排序/i],
    ['思维链', /chain.of.thought|\bcot\b|思维链/i],
    ['数学推理', /math(?:ematical)? reasoning|数学推理/i],
    ['证据检索', /retriev(?:al|ing)|\brag\b|证据检索/i],
    ['文档检索', /document retrieval|文档检索/i],
    ['幻觉检测', /hallucination detection|幻觉检测/i],
    ['知识蒸馏', /distillation|蒸馏/i],
    ['扩散模型', /diffusion|扩散模型/i],
    ['多模态', /multi.modal|multimodal|多模态/i],
    ['视频生成', /video generat|generat\w* videos?|video creation|视频生成/i],
    ['机器人', /robot|机器人/i],
    ['注意力机制', /attention|注意力机制/i],
    ['低比特量化', /quantization|\b(?:mx)?fp[48]\b|低比特量化/i],
    ['推理加速', /inference acceleration|efficient inference|推理加速/i],
    ['稀疏计算', /sparse attention|稀疏计算/i]
  ]
  function labels(item) {
    const tags = new Set((item.tags || []).map(clean).filter(Boolean))
    // Never infer from generic radar reading prompts.
    if (!tags.size) {
      for (const [tag, pattern] of concepts) if (pattern.test(item.title)) tags.add(tag)
    }
    return [...tags]
  }

  function add(item, archive, scope=archive?'archive':'radar') {
    const source = https(archive ? item.source : item.url)
      || (archive && paperNumber.test(item.arxiv) ? 'https://arxiv.org/abs/' + item.arxiv : '')
    if (!archive && !source) return
    const key = identity(source, item.arxiv)
    const id = archive ? item.id : radarId(key)
    const linkKey = identity(source)
    // Separate reviews of one source each have their own editorial identity.
    const prior = byId.get(id) || (!archive && (bySource.get(key) || bySource.get(linkKey)))
    if (prior) {
      if (!prior.article) prior.article = https(item.article)
      return
    }
    const type = archive ? item.type : key.startsWith('ax-') ? 'papers' : key.startsWith('x-') ? 'x' : 'news'
    const node = {
      id, title:clean(item.title), type, topic:clean(item.topic),
      href:archive ? item.href : source, summary:clean(archive ? item.summary : item.guide),
      tags:labels(item), scope, reviewHref:item.reviewHref, question:clean(item.question),
      source, article:https(item.article), date:clean(item.date)
    }
    nodes.push(node)
    byId.set(id,node)
    if (key) bySource.set(key,node)
    if (linkKey) bySource.set(linkKey,node)
    neighbors.set(id,new Set())
  }
  for (const review of window.REVIEWS || []) if(!review.history) add(review,true)
  for (const item of window.HISTORY_INDEX?.nodes || []) add(item,true,'history')
  for (const item of window.RADAR?.items || []) add(item,false)

  function connect(from,to,kind,reason,inferred) {
    if (from===to || !byId.has(from) || !byId.has(to) || neighbors.get(from).has(to)) return
    neighbors.get(from).add(to)
    neighbors.get(to).add(from)
    edges.push({from,to,kind,reason,inferred})
  }
  for (const {from,to,kind,reason} of [...(window.ARCHIVE_RELATIONS || []),...(window.HISTORY_INDEX?.relations || [])]) {
    connect(from,to,kind,reason,false)
  }

  // Preserve the editorial graph. New entries get at most two outgoing suggestions,
  // and only point to the archive. Avoid matching unrelated items in catch-all sections.
  const broadTopics = new Set(['','其他','其他研究','技术报告','行业动态','工程实践','评测','训练与推理','未分类'])
  const archive = nodes.filter(n => n.scope!=='radar')
  const pending = nodes.filter(n => !neighbors.get(n.id).size)
  for (const node of pending) {
    if (neighbors.get(node.id).size >= 2) continue
    const candidates = []
    for (const target of archive) {
      if (node===target || neighbors.get(node.id).has(target.id)) continue
      const shared = target.tags.filter(tag => node.tags.includes(tag))
      const same = node.topic===target.topic && !broadTopics.has(node.topic)
      if (!shared.length && !same) continue
      const kind = shared.length ? '共同标签' : '同一方向'
      const reason = shared.length
        ? '两条内容的共同标签为「'+shared.join('」「')+'」。'
        : '两条内容都归入「'+node.topic+'」方向，可对照阅读。'
      candidates.push({target,kind,reason,score:shared.length*3 + Number(same)})
    }
    candidates.sort((a,b) => b.score-a.score ||
      neighbors.get(a.target.id).size-neighbors.get(b.target.id).size ||
      a.target.id.localeCompare(b.target.id))
    const first = node.type==='papers' ? candidates.find(c => c.target.type==='papers') || candidates[0] : candidates[0]
    if (!first) continue
    connect(node.id,first.target.id,first.kind,first.reason,true)
    if (neighbors.get(node.id).size >= 2) continue
    const second = candidates.find(c => c.target.type==='x' && first.target.type!=='x' && (node.scope==='archive' || c.kind==='共同标签'))
      || candidates.find(c => c!==first && c.kind==='共同标签')
    if (second) connect(node.id,second.target.id,second.kind,second.reason,true)
  }
  window.ARCHIVE_GRAPH = {nodes,edges}
})()
