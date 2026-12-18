(() => {
  const $=id=>document.getElementById(id)
  const params=new URLSearchParams(location.search)
  const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  const types={papers:'论文',reports:'技术报告',x:'X 原帖',posts:'技术博文',news:'行业前沿'}
  const labels={
    'shannon-communication-1948':'Shannon','nnlm-2003':'NNLM','rnnlm-2010':'RNNLM',
    'transformer-2017':'Transformer','transformer-blog-2017':'Transformer 博文','gpt-2018':'GPT',
    'gpt2-2019':'GPT-2','gpt3-2020':'GPT-3','instructgpt':'InstructGPT','chatgpt-post':'ChatGPT 原帖',
    'chatgpt':'ChatGPT','vibe-coding':'Vibe Coding','codex-2021':'Codex','gsm8k-2021':'GSM8K',
    'seq2seq-2014':'Seq2Seq','lstm-1997':'LSTM','cot':'思维链','self-consistency':'自洽性',
    'step-verification':'逐步验证','deepseekmath':'DeepSeekMath','deepseek-r1':'DeepSeek-R1',
    'rag-2020':'RAG','webgpt-2021':'WebGPT','react':'ReAct','toolformer':'Toolformer','mcp':'MCP',
    'flashattention':'FlashAttention','dpo':'DPO','llama3':'Llama 3','gpt4':'GPT-4'
  }
  const short=a=>a.history?labels[a.id.slice(8)]||a.original.split(/[:：]/)[0]:a.title
  const articles=window.REVIEWS
  const graph=ExploreEngine.network(articles,[...window.ARCHIVE_RELATIONS,...window.HISTORY_INDEX.relations])
  function sync(settings){
    const url=new URL(location.href)
    url.search=''
    url.hash=''
    for(const [key,value] of Object.entries(settings)){
      if(value)url.searchParams.set(key,value)
    }
    try{history.replaceState(null,'',url)}catch{}
  }
  const tidy=s=>s.normalize('NFKC').toLowerCase().replace(/[\s_‐‑–—-]+/g,'')
  const meta=a=>`<small>${a.date}　·　${types[a.type]}　·　${esc(a.topic)}</small>`
  const links=a=>`<div class="actions"><a class="primary" href="../${a.href}">阅读解读 →</a>
    <button data-brief="${a.id}">1 分钟速读</button><a href="../topology/index.html#${a.id}">关系图 ↗</a></div>`
  document.querySelector('main').addEventListener('click',e=>{
    const brief=e.target.closest('[data-brief]')
    if(brief)Reading.open(graph.byId.get(brief.dataset.brief))
  })
  let timer
  $('share').onclick=async()=>{
    const url=new URL(location.href)
    const value=url.protocol==='file:'?'https://noblegasesgoo.github.io/report-review/explore/'+url.search:url.href
    try{
      await navigator.clipboard.writeText(value)
      $('notice').textContent='链接已复制'
      clearTimeout(timer)
      timer=setTimeout(()=>$('notice').textContent='',2500)
    }catch{window.prompt('请复制这个链接',value)}
  }
  const view=['replay','challenge'].includes(params.get('view'))?params.get('view'):'trail'
  const tab=document.querySelector('[data-view="'+view+'"]')
  tab.setAttribute('aria-current','page')
  document.title=tab.textContent+' · 报告解读'
  $(view).hidden=false
  const ui={$,esc,params,types,short,articles,graph,sync,tidy,meta,links}
  if(view==='trail')window.showTrail(ui)
  if(view==='replay')window.showReplay(ui)
  if(view==='challenge'){
    const script=document.createElement('script')
    script.src='tasks.js'
    script.onload=()=>window.showChallenge(ui,window.CHALLENGES)
    script.onerror=()=>{$('exercise').textContent='实验数据加载失败，请刷新后重试。'}
    document.head.append(script)
  }
})()
