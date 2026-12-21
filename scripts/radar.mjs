import guides from "./radar-guides.json" with {type:"json"}
import hotPosts from '../content/history/hot-x.json' with {type:'json'}
import {daily} from './daily.mjs'
import {readFile, writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

const data = new URL('../frontend/radar/data.js',import.meta.url)
const prefix = 'window.RADAR = '
const sources = {
  arxiv: {name:'arXiv · 五个分类', feed:'https://rss.arxiv.org/rss/cs.AI+cs.CL+cs.CV+cs.RO+cs.LG', host:'arxiv.org', limit:27},
  openai: {name:'OpenAI 新闻', feed:'https://openai.com/news/rss.xml', host:'openai.com',limit:6},
  hf: {name:'Hugging Face 博客', feed:'https://huggingface.co/blog/feed.xml',host:'huggingface.co',limit:6},
  github: {name:'X 推荐算法 · 项目更新', feed:'https://github.com/xai-org/x-algorithm/commits/main.atom',host:'github.com',limit:3},
  xblog: {name:'X 原帖 · 作者标注',feed:'https://nader.substack.com/feed',host:'x.com',limit:12},
  xnano: {name:'X 引用 · NanoGPT',feed:'https://raw.githubusercontent.com/KellerJordan/modded-nanogpt/master/README.md',host:'x.com',limit:6},
  xtech: {name:'X 引用 · Simon Willison',feed:'https://simonwillison.net/atom/everything/',host:'x.com',limit:6},
  x: {name:'X 原帖 · 人工选录',host:'x.com'}
}
const projectHistory='https://github.com/KellerJordan/modded-nanogpt#world-record-history'
const techArticle=/^https:\/\/simonwillison\.net\/20\d\d\/[A-Z][a-z]{2}\/\d{1,2}\/[a-zA-Z0-9_-]+\/$/
// Posts linked and cross-checked in the corresponding site reviews. Dates in UTC.
const posts = [
  ['2026-03-30','dabit3/status/2038608435105726862','@dabit3 · 长时间运行的智能体','LLM 智能体','留意任务中断之后，智能体从哪里恢复进度，又在什么时候请求人工确认。'],
  ['2026-03-07','karpathy/status/2030371219518931079','@karpathy · 自动化训练实验','训练与推理','每轮训练限时五分钟。对照实验记录，看哪些代码改动会被保留。'],
  ['2026-01-20','XEng/status/2013471689087086804','@XEng · X 推荐算法开源公告','推荐系统','对照公告日期和仓库提交记录，区分首发时的算法与后续实现。']
].map(([date,path,title,topic,guide])=>({source:'x',title,date,url:'https://x.com/'+path,topic,guide}))
const reviews=[...hotPosts,...daily.filter(row=>row.type==='x')]
for(const {slug,title,date,source,topic,summary} of reviews){
  posts.push({source:'x',title,date,url:source,topic,guide:summary,review:slug})
}

const rules = [
  [/video.{0,30}(?:generat|synthesi|diffusion|editing|prediction)|(?:text|image)[ -]to[ -]video|generat\w* video|\bt2v\b/i,'视频生成','逐帧看画面质量，再观察人物、物体和镜头运动能否在长时间内保持一致。'],
  [/diffusion|denois|flow matching|score.based generat/i,'扩散模型','对比采样步数、噪声设置与生成质量，看看改进依赖训练过程还是采样策略。'],
  [/\brag\b|retriev(al|ing|er).{0,18}(?:augment|generat|llm)|grounded generation/i,'检索增强生成','先检查检索能否找到证据，再看生成的回答能否忠实引用证据。'],
  [/robot|embodied|vision.language.action|\bvla\b|locomotion|humanoid/i,'具身智能与机器人','关注任务是在仿真还是真实环境中完成，换场景或物体之后成功率如何变化。'],
  [/quantiz|(?:model|llm|network|token|cache|weight|layer|context|prompt|attention|transformer).{0,32}(?:pruning|compress)|speculative decod|kv.cache|efficient inference|inference (?:accelerat|efficiency)|accelerat.{0,24}inference/i,'高效推理与压缩','在相同硬件与批量下对照速度、显存和精度，看看加速需要牺牲什么。'],
  [/secur|safe|attack|jailbreak|privacy|defen|alignment|prompt injection/i,'AI 安全与对齐','先找风险出现的条件，再看防护措施覆盖哪些场景，误判会带来什么代价。'],
  [/multimodal|multi-modal|vision.language|\bvlms?\b|visual.question|audio.language/i,'多模态大模型','检查模型怎样关联不同模态的信息，缺少一种输入时表现会发生什么变化。'],

  [/agent|agentic|tool use|computer use/i,'LLM 智能体','看任务是否需要多步操作，失败后能否恢复，以及哪些步骤仍需人工确认。'],
  [/reason|\bmath\b|mathematical|theorem|proof|planning|chain.of.thought/i,'推理与思维链','对照问题难度和推理预算，检查换一组任务后结论是否仍然成立。'],
  [/video|image|vision|visual|multimodal|audio|speech|transcrib|robot|3d/i,'视觉与语音','先确认输入和输出的形式，再找噪声、视角或语言变化下的表现。'],
  [/benchmark|evaluat|measur|assess/i,'评测','看测试样本来自哪里、如何计分，以及测试条件与实际使用有多大差距。'],
  [/train|inference|quantiz|gpu|distill|fine.?tun|accelerat|kernel|scaling|reinforcement/i,'训练与推理','核对模型规模、硬件和延迟，在相同算力预算下比较效果。'],
  [/cod(e|ing)|software|sdk|developer|api\b|deploy/i,'工程实践','从运行环境和接口开始，留意复现步骤、版本依赖与部署限制。'],
  [/retriev|memory|context|knowledge/i,'知识与记忆','看系统保存了哪些信息，如何检索，以及错误记录会怎样影响后续回答。']
]
function classify(source,title){
  if(source==='xblog' && !/agent/i.test(title)) return ['工程实践','先读作者博客中的具体工程场景，再对照原帖，检查哪些条件可以迁移到自己的项目。']
  if(source==='github') return ['推荐系统','打开提交差异，查看推荐管线中哪些文件发生变化。相同标题仅保留最近一次提交。']
  return rules.find(([re])=>re.test(title))?.slice(1) ?? (source==='arxiv'
    ? ['其他研究','从摘要找出研究问题与对照方法，再到实验部分核对证据和局限。']
    : ['行业动态','先看发布方、适用对象和时间，再区分已经提供的功能和后续计划。'])
}
function allowed(source,url){
  try {
    const u = new URL(url)
    if(u.origin!=='https://'+sources[source].host || u.username || u.password || u.href!==url || url.length>500) return false
    return ({
      xblog:/^\/dabit3\/status\/\d{18,19}$/,
      xnano:/^\/\w{1,15}\/status\/\d{18,19}$/,xtech:/^\/\w{1,15}\/status\/\d{18,19}$/,
      github:/^\/xai-org\/x-algorithm\/commit\/[a-f0-9]{40}$/,
      arxiv:/^\/abs\/\d{4}\.\d{4,5}$/,
      hf:/^\/blog\/.+/,openai:/^\/[a-z-]+\/.+/,x:/^\/\w+\/status\/\d+$/
    })[source].test(u.pathname)
  } catch { return false }
}
const entities = {amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' '}
function field(block,tag){
  const raw = block.match(new RegExp('<'+tag+'(?:\\s[^>]*)?>([\\s\\S]*?)</'+tag+'>'))?.[1]?.trim() || ''
  const value = raw.startsWith('<![CDATA[') && raw.endsWith(']]>') ? raw.slice(9,-3) :
    raw.replace(/&(amp|lt|gt|quot|apos|nbsp|#\d+|#x[a-f\d]+);/gi,(all,key)=>{
      if(key[0]!=='#') return entities[key]??all
      const n = Number(key.slice(1).replace(/^x/i,'0x'))
      return n<=0x10ffff ? String.fromCodePoint(n) : ''
    })
  return value.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim()
}
function postDate(id){
  const timestamp=Number(BigInt(id) >> 22n)+1288834974657
  if(timestamp<=Date.now()) return new Date(timestamp).toISOString().slice(0,10)
}
// Only collect first-party, explicitly attributed cross-posts. Never fetch X or render feed HTML.
function authorPost(block,title){
  const article=field(block,'link')
  if(field(block,'dc:creator')!=='Nader Dabit' || !/^https:\/\/nader\.substack\.com\/p\/[a-z0-9-]+$/.test(article)) return
  const html=field(block,'content:encoded')
  const firstQuote=html.match(/<blockquote>\s*<p>([^]*?)<\/p>/i)?.[1]?.slice(0,500)
  if(!firstQuote) return
  const anchor=firstQuote.match(/^([^<]*)<a href="https:\/\/(?:x|twitter)\.com\/dabit3\/status\/(\d{18,19})(?:\?[^"]*)?">([^<]+)<\/a>/i)
  if(!anchor || !/^(?:originally posted on x|original x post here|this is cross-posted from (?:the original on x|this post on x))\.?$/i.test((anchor[1]+anchor[3]).trim())) return
  const date=postDate(anchor[2])
  if(!date || !/(?:agent|programming|devin|openclaw|claude|software|coding|\bai\b|llm)/i.test(title)) return
  const [topic,guide]=classify('xblog',title)
  return {source:'xblog',title:'@dabit3 · '+title,date,
    url:'https://x.com/dabit3/status/'+anchor[2],article,topic,guide}
}
// These sources cite posts by other people. Titles describe the citing material only.
function projectPosts(markdown){
  const records=markdown.split(/^## World record history\s*$/m)[1]?.split(/^## /m)[0]||''
  const result=[]
  for(const line of records.split('\n')){
    const cols=line.split('|').map(c=>c.trim())
    if(cols.length!==6 || !/^\d+$/.test(cols[0]) || !/^\d\d\/\d\d\/\d\d$/.test(cols[3])) continue
    const link=cols[2].match(/^\[([^\]\x00-\x1f\u202a-\u202e\u2066-\u2069]{1,300})\]\(https:\/\/x\.com\/(\w{1,15})\/status\/(\d{18,19})\)$/)
    if(!link) continue
    const date=postDate(link[3])
    if(date) result.push({source:'xnano',title:'项目记录 · '+link[1],date,
      url:'https://x.com/'+link[2]+'/status/'+link[3],article:projectHistory,topic:'训练与推理',
      guide:'对照 NanoGPT 项目记录与引用的 X 帖子，核对训练配置、运行时间和精度要求是否一致。'})
  }
  return result
}
function techPosts(block,title){
  const article=block.match(/<link href="([^"]+)" rel="alternate"\/>/)?.[1]
  if(!techArticle.test(article)||!/<category term="(?:ai|llms|generative-ai)"\/>/.test(block)) return []
  const links=field(block,'summary').matchAll(/<a href="https:\/\/x\.com\/(\w{1,15})\/status\/(\d{18,19})(?:\?[^"]*)?"/g)
  const result=[]
  for(const [,user,id] of links){
    const date=postDate(id)
    if(date) result.push({source:'xtech',title:'引用文章 · '+title+'（@'+user+'）',date,
      url:'https://x.com/'+user+'/status/'+id,article,topic:classify('xtech',title)[0],
      guide:'先读 Simon Willison 引用这条帖子的上下文，再对照原帖，区分作者评价、演示效果和可复现的测试结果。'})
  }
  return result
}
export function parse(source,xml){
  if(source==='xnano') return projectPosts(xml)
  const atom = source==='github'||source==='xtech'
  const pattern = atom ? /<entry>([\s\S]*?)<\/entry>/g : /<item>([\s\S]*?)<\/item>/g
  const items=[]
  for(const [,block] of xml.matchAll(pattern)){
    const title=field(block,'title')
    if(!title || title.length>400) continue
    if(source==='xtech'){
      items.push(...techPosts(block,title))
      continue
    }
    if(source==='xblog'){
      const post=authorPost(block,title)
      if(post && !posts.some(i=>i.url===post.url)) items.push(post)
      continue
    }
    if(source==='arxiv' && field(block,'arxiv:announce_type')!=='new') continue
    let url = atom ? block.match(/<link\s[^>]*href="([^"]+)"/)?.[1] : field(block,'link')
    if(!url) continue
    url=url.replace(/[?#].*$/,'')
    if(source==='arxiv') url=url.replace(/v\d+$/,'')
    const time=Date.parse(field(block,atom?'updated':'pubDate'))
    if(!allowed(source,url) || !Number.isFinite(time) || time>Date.now()) continue
    const [topic,guide]=guides[url] ?? classify(source,title)
    items.push({source,title,date:new Date(time).toISOString().slice(0,10),url,topic,guide})
  }
  return items
}
export function merge(fresh,history){
  const seen=new Set(), counts={}, result=[]
  for(const item of [...fresh,...history].sort((a,b)=>b.date.localeCompare(a.date) || a.source.localeCompare(b.source))){
    const key=item.source+' '+item.title.toLowerCase()
    const urlKey=item.source.startsWith('x')?'status:'+item.url.split('/').at(-1):item.url
    if(seen.has(key)||seen.has(urlKey)||(counts[item.source]||0)>=120) continue
    counts[item.source]=(counts[item.source]||0)+1
    seen.add(key); seen.add(urlKey)
    result.push(item)
  }
  return result
}
async function readResponse(res){
  let size=0
  const chunks=[]
  for await(const chunk of res.body){
    size+=chunk.length
    if(size>12*1024*1024) throw Error('feed too large')
    chunks.push(chunk)
  }
  return Buffer.concat(chunks).toString()
}
// Never follow redirects to unverified hosts. Retry only transient transport failures.
export async function download(feed,request=fetch,wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))){
  for(let attempt=0;attempt<3;attempt++){
    try{
      const res=await request(feed,{
        redirect:'manual',signal:AbortSignal.timeout(45000),
        headers:{'User-Agent':'report-review/1.0 (+https://noblegasesgoo.github.io/report-review/)',
          Accept:'application/rss+xml, application/atom+xml, application/xml, text/xml, */*;q=0.1'}
      })
      if(!res.ok){
        await res.body?.cancel()
        throw Error('HTTP '+res.status)
      }
      const body=await readResponse(res)
      if(/^\s*(?:<!doctype html|<html)/i.test(body)) throw Error('HTML instead of feed')
      return body
    }catch(error){
      const transient=error.name==='TimeoutError'||error instanceof TypeError||/^HTTP (408|5\d\d)$/.test(error.message)
      if(!transient||attempt===2) throw error
      await wait(2500*2**attempt)
    }
  }
}
// Sample round-robin across the nine catalog topics before truncating a large arXiv feed.
export function samplePapers(rows){
  const topics=rules.slice(0,9).map(([,topic])=>topic)
  const unique=Array.from(new Map(rows.map(row=>[row.url,row])).values())
  const groups=topics.map(topic=>unique.filter(i=>i.topic===topic))
  const ranked=[]
  for(let n=0;n<3;n++) for(const group of groups) if(group[n]) ranked.push(group[n])
  return merge([...ranked,...rows],[]).slice(0,sources.arxiv.limit)
}
export async function collect(old,read=download,warn=()=>{}){
  const fresh=[],status={}
  await Promise.all(Object.entries(sources).map(async ([source,{feed,name,limit}])=>{
    status[source]={name,feed}
    if(!feed) return
    try{
      const body=await read(feed)
      const candidates=parse(source,body)
      // An Atom feed may contain a full window of new posts with no X references.
      if(source==='xtech' && !candidates.length && body.includes('<entry>') && body.includes('</feed>')) return
      const rows=source==='arxiv'?samplePapers(candidates):merge(candidates,[]).slice(0,limit)
      if(!rows.length) throw Error('no valid entries')
      fresh.push(...rows)
    }catch(error){
      status[source].stale=true
      // Keep raw remote data, response headers and error objects out of Actions logs.
      const reason=/^(HTTP \d{3}|HTML instead of feed|no valid entries|feed too large)$/.test(error.message)
        ? error.message : error.name==='TimeoutError'?'timeout':'network or parsing error'
      warn('::warning::'+name+' ('+reason+')，保留已有条目')
    }
  }))
  if(!fresh.length) throw Error('全部订阅源读取失败，保留原快照')
  return withPosts(status,[...fresh,...old.items])
}
function withPosts(status,rows){
  const items=merge(posts,rows.filter(i=>i.source!=='x'))
  for(const [source,state] of Object.entries(status)){
    state.latest=items.find(i=>i.source===source)?.date||''
  }
  return {sources:status,items}
}
function render(snapshot){
  return prefix+JSON.stringify(snapshot,null,2).replaceAll('<','\\u003c')+';\n'
}
async function main(){
  const check=process.argv.includes('--check')
  const raw=await readFile(data,'utf8').catch(e=>{
    if(check||e.code!=='ENOENT') throw e
    return ''
  })
  const old=raw?JSON.parse(raw.slice(prefix.length,-2)):{items:[]}
  const snapshot=check?old:process.argv.includes('--manual')?withPosts(old.sources,old.items):await collect(old,download,console.warn)
  assert(snapshot.items.length>0)
  assert.deepEqual(merge(snapshot.items,[]),snapshot.items)
  assert.deepEqual(Object.keys(snapshot.sources),Object.keys(sources))
  for(const item of snapshot.items){
    assert(allowed(item.source,item.url))
    if(item.review) assert(item.source==='x'&&reviews.some(p=>p.slug===item.review&&p.source===item.url))
    if(item.source==='xblog') assert(/^https:\/\/nader\.substack\.com\/p\/[a-z0-9-]+$/.test(item.article))
    if(item.source==='xtech') assert(techArticle.test(item.article))
    if(item.source==='xnano') assert.equal(item.article,projectHistory)
    assert.equal(new Date(item.date).toISOString().slice(0,10),item.date)
    assert(item.title && item.topic && item.guide)
  }
  for(const [source,state] of Object.entries(snapshot.sources)){
    assert.equal(state.feed,sources[source].feed)
    if(check && state.stale) console.warn('::warning::'+state.name+' 无有效新数据，保留历史')
  }
  if(check) assert.equal(raw,render(snapshot))
  else await writeFile(data,render(snapshot))
  console.log('雷达条目',snapshot.items.length)
}
if(import.meta.main) await main()
