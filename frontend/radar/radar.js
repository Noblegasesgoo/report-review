(()=>{
  const {items,sources}=window.RADAR
  const el=id=>document.getElementById(id)
  const make=(tag,text)=>{
    const node=document.createElement(tag)
    if(text) node.textContent=text
    return node
  }
  function link(url,text){
    const a=make('a',text)
    if(url.startsWith('https://')){
      a.href=url
      a.target='_blank'
      a.rel='noopener noreferrer'
    }
    return a
  }
  let channel='',limit=12
  el('latest').textContent='最新动态 · '+items[0].date
  const stale=[]
  for(const [id,state] of Object.entries(sources)){
    const li=make('li')
    li.append(state.feed?link(state.feed,state.name+' ↗'):state.name,' · 最近条目 '+(state.latest||'暂无'))
    el('feeds').append(li)
    if(state.stale) stale.push(state.name)
  }
  if(stale.length){
    el('warning').hidden=false
    el('warning').textContent=stale.join('、')+' 暂无有效更新，已保留历史条目。'
  }
  for(const id of ['',...Object.keys(sources)]){
    const btn=make('button',id?sources[id].name:'全部来源')
    btn.type='button'
    btn.dataset.source=id
    btn.onclick=()=>{channel=id;refresh()}
    el('channels').append(btn)
  }
  for(const topic of new Set(items.map(i=>i.topic))) el('topic').add(new Option(topic,topic))
  function card(item){
    const article=make('article')
    const meta=make('div')
    meta.className='meta'
    meta.append(make('b',sources[item.source].name),make('time',item.date))
    const heading=make('h2')
    const citation=item.source==='xtech'||item.source==='xnano'
    heading.append(link(citation?item.article:item.url,item.title))
    const foot=make('div')
    foot.className='meta'
    const tag=make('span',item.topic)
    tag.className='tag'
    foot.append(tag)
    if(item.source==='x'&&/^[a-z0-9-]+$/.test(item.review||'')){
      const review=make('a','阅读交互解读 →')
      review.href='../history/'+item.review+'/index.html'
      foot.append(review)
    }
    if(item.source==='xblog') foot.append(link(item.article,'作者博客 ↗'))
    if(citation) foot.append(link(item.article,item.source==='xnano'?'项目记录 ↗':'引用文章 ↗'))
    foot.append(link(item.url,item.source==='github'?'查看提交 ↗':item.source.startsWith('x')?'X 原帖 ↗':'阅读原文 ↗'))
    article.append(meta,heading,make('p',item.guide),foot)
    return article
  }
  function draw(){
    const query=el('query').value.trim().toLowerCase()
    const topic=el('topic').value
    const days=Number(el('period').value)
    const matches=items.filter(i=>
      (!channel||i.source===channel)&&(!topic||topic===i.topic)&&
      (!days||Date.parse(items[0].date)-Date.parse(i.date)<days*86400000)&&
      [i.title,i.guide,i.url,i.topic,sources[i.source].name].join(' ').toLowerCase().includes(query))
    el('total').textContent=matches.length+' 条动态'
    el('entries').replaceChildren(...matches.slice(0,limit).map(card))
    if(!matches.length) el('entries').append(make('p','没有匹配的动态。试试其他关键词或重置筛选。'))
    el('more').hidden=matches.length<=limit
    el('more').textContent='显示更多 · 还剩 '+Math.max(0,matches.length-limit)+' 条'
  }
  function refresh(){
    limit=12
    for(const btn of el('channels').children) btn.setAttribute('aria-pressed',btn.dataset.source===channel)
    draw()
  }
  el('more').onclick=()=>{limit+=12;draw()}
  el('filters').oninput=refresh
  el('filters').onsubmit=e=>e.preventDefault()
  el('filters').onreset=()=>{channel='';setTimeout(refresh)}
  refresh()
})()
