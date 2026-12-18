// Shared by the offline editor and the static site builder.
;(() => {
'use strict'
const types = ['papers','x','reports','news']
function requireInput(ok,message){
  if(!ok) throw new Error(message)
}
function text(value,max=240){
  if(value==null) return ''
  requireInput(typeof value==='string' && value.length<=max,'文本格式有误或长度超过 '+max+' 字符')
  requireInput(!/[\x00-\x08\x0b\x0c\x0e-\x1f\u202a-\u202e\u2066-\u2069]/u.test(value),'请移除不可见控制字符')
  return value.trim()
}
const day=()=>new Date(Date.now()+8*3600000).toISOString().slice(0,10)
function validateSource(value){
  const raw=text(value,2048)
  if(!raw) return ''
  let url
  try{ url=new URL(raw) }catch{}
  requireInput(url?.protocol==='https:' && !url.username && !url.password,'原文地址须为不含登录信息的 HTTPS 链接')
  return url.href
}
function validateId(id,type){
  requireInput(types.includes(type) && typeof id==='string' && id.startsWith(type+'/') &&
    /^(papers|x|reports|news)\/[a-z0-9][a-z0-9_-]{0,99}$/.test(id),'内容标识或分类无效')
}
function article(input,previous){
  const type=input.type
  requireInput(types.includes(type),'请选择内容分类')
  const title=text(input.title), topic=text(input.topic,100)
  requireInput(title && topic,'请填写标题与研究方向')
  const source=validateSource(input.source)
  const detected=source.match(/^https:\/\/arxiv\.org\/(?:abs|pdf)\/(\d{4}\.\d{4,5})(?:v\d+)?(?:\.pdf)?(?:[?#].*)?$/)?.[1]
  const arxiv=text(input.arxiv,32).replace(/^arxiv:\s*/i,'').replace(/v\d+$/,'') || (type==='papers' && detected || '')
  requireInput(!arxiv||type==='papers' && /^\d{4}\.\d{4,5}$/.test(arxiv),'arXiv 编号格式应为 2612.10406')
  requireInput(!arxiv||!detected||detected===arxiv,'arXiv 编号与来源链接不一致')
  const date=text(input.date,10)||day()
  requireInput(/^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isFinite(Date.parse(date))&&new Date(date).toISOString().slice(0,10)===date,'请填写有效日期')
  requireInput(Array.isArray(input.tags??[]) && (input.tags||[]).length<=30,'最多可添加 30 个标签')
  const tags=[...new Set((input.tags||[]).map(t=>text(t,64)).filter(Boolean))]
  const id=previous?.id || type+'/'+(arxiv?'arxiv-'+arxiv.replace('.','-'):crypto.randomUUID().slice(0,12))
  validateId(id,type)
  const body=text(input.body,180000), summary=text(input.summary,2000)||body.slice(0,150)||title
  requireInput(Array.isArray(input.brief??[]) && (input.brief||[]).length<=3,'速读最多三段')
  const brief=[summary,body && body!==summary?body.slice(0,280):'阅读正文，了解具体方法和上下文。','查看原始出处，核对适用范围与限制。']
    .map((fallback,i)=>text(input.brief?.[i],3000)||fallback)
  requireInput(typeof (input.published??false)==='boolean','发布状态无效')
  return {
    id,type,title,topic,summary,date,tags,arxiv,source:source||(arxiv?'https://arxiv.org/abs/'+arxiv:''),
    brief,body,legacy:previous?.legacy??false,published:input.published??false,
    original:previous?.legacy?previous.original:title,deep:previous?.deep||'content',
    focus:previous?.focus||'正文与原始出处',color:previous?.color||({papers:'blue',reports:'indigo',news:'blue',x:'teal'})[type],
    art:previous?.art||({papers:'document',reports:'boxes',news:'weekly',x:'flask'})[type]
  }
}
const samePair=(a,b)=>a.from===b.from && a.to===b.to || a.from===b.to && a.to===b.from
function relation(input,items){
  const {from,to}=input
  requireInput(from!==to && [from,to].every(id=>items.some(a=>a.id===id)),'请选择两篇不同且存在的内容')
  const kind=text(input.kind,44), reason=text(input.reason,1200)
  requireInput(kind && reason,'请填写关联类型和具体理由')
  return {from,to,kind,reason}
}
function putRelation(state,input){
  const rel=relation(input,state.articles)
  const i=state.relations.findIndex(other=>samePair(rel,other))
  if(i<0) state.relations.push(rel)
  else state.relations[i]=rel
}
function validate(state){
  requireInput(Array.isArray(state?.articles) && Array.isArray(state?.relations),'请打开包含 articles 和 relations 的归档文件')
  const ids=new Set(),papers=new Set(),pairs=new Set()
  for(const a of state.articles){
    validateId(a.id,a.type)
    requireInput(!a.arxiv || !papers.has(a.arxiv),'已收录此 arXiv 编号，请编辑原有记录')
    if(a.arxiv) papers.add(a.arxiv)
    requireInput(!ids.has(a.id),'重复的内容标识 '+a.id)
    ids.add(a.id)
    requireInput(typeof a.published==='boolean' && typeof a.legacy==='boolean' && /^[\w-]+$/.test(a.deep) &&
      /^[a-z-]+$/.test(a.art) && /^[a-z-]+$/.test(a.color) && a.brief?.length===3,'归档格式错误 '+a.id)
    const clean=article(a,a)
    requireInput(['title','topic','summary','body','original','arxiv','deep','focus','color','art','source','date'].every(key=>typeof a[key]==='string') &&
      Array.isArray(a.tags) && a.tags.every(t=>typeof t==='string') && Array.isArray(a.brief) && a.brief.every(t=>typeof t==='string') &&
      a.arxiv===clean.arxiv && a.date===clean.date,'请核对内容格式 '+a.id)
  }
  for(const r of state.relations){
    relation(r,state.articles)
    const key=[r.from,r.to].sort().join('|')
    requireInput(!pairs.has(key),'重复的人工关系 '+key)
    pairs.add(key)
  }
  return state
}
function change(current,resource,method,input){
  requireInput(input && typeof input==='object' && !Array.isArray(input),'请求格式无效')
  const state=structuredClone(current)
  if(resource==='articles'){
    const old=state.articles.find(a=>a.id===input.id)
    if(input.id) requireInput(old,'此条目已不存在')
    if(method==='DELETE'){
      requireInput(old && !old.legacy,'原有交互文章支持下架，不能删除源文件')
      state.articles=state.articles.filter(a=>a!==old)
      state.relations=state.relations.filter(r=>r.from!==old.id && r.to!==old.id)
    }else{
      const next=article(input,old)
      if(old) Object.assign(old,next)
      else state.articles.unshift(next)
      if(input.connect?.to) putRelation(state,{...input.connect,from:next.id})
    }
  }else if(resource==='relations'){
    if(method==='DELETE'){
      const i=state.relations.findIndex(r=>samePair(r,input))
      requireInput(i>=0,'此关联已不存在')
      state.relations.splice(i,1)
    }else putRelation(state,input)
  }else throw new Error('未知操作')
  return validate(state)
}

function partition(state){
  const ids=new Set(state.articles.filter(a=>a.published).map(a=>a.id))
  const visible=r=>ids.has(r.from)&&ids.has(r.to)
  return [true,false].map(publicOnly=>({
    articles:state.articles.filter(a=>a.published===publicOnly),
    relations:state.relations.filter(r=>visible(r)===publicOnly)
  }))
}
globalThis.ArchiveModel={validate,change,partition}
})()
