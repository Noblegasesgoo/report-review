import {existsSync,readFileSync,readdirSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'

const root=fileURLToPath(new URL('..',import.meta.url))
const categories={x:'热门推文',papers:'研究论文',reports:'技术报告'}
const filled=s=>typeof s==='string'&&s.trim().length>0
const validDay=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().startsWith(s)
function https(value){
  const u=new URL(value)
  assert(u.protocol==='https:'&&!u.username&&!u.password&&!u.searchParams.has('token'),'需使用公开的 HTTPS 来源')
  return u
}

// Identity follows a work across revisions, PDF links, tracking parameters and X account renames.
export function sourceKey(url){
  const u=new URL(url)
  const host=u.hostname.replace(/^www\./,'')
  if(['x.com','twitter.com'].includes(host)){
    const id=u.pathname.match(/\/status\/(\d+)/)?.[1]
    if(id)return 'x/'+id
  }
  const paper=/^\/(?:abs|pdf|html|papers)\/(\d{4}\.\d{4,5})(?:v\d+)?(?:\.pdf)?\/?$/.exec(u.pathname)
  if(paper&&['arxiv.org','huggingface.co'].includes(host))return 'arxiv/'+paper[1]
  return host+u.pathname.replace(/\/$/,'')
}
const titleKey=s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
export function dedupeDaily(entries,older){
  const urls=new Set(),titles=new Set()
  function add(e){
    if(e.source) urls.add(sourceKey(e.source))
    for(const title of [e.title,e.original])if(title)titles.add(titleKey(title))
    if(e.arxiv) urls.add('arxiv/'+e.arxiv)
  }
  older.forEach(add)
  for(const row of entries){
    assert(!urls.has(sourceKey(row.source))&&!titles.has(titleKey(row.title)),'日报与已有来源或标题重复 '+row.slug)
    add(row)
  }
}

export function validateIssue(day,rows){
  assert(validDay(day),'期号应为有效的上海日期')
  assert(Array.isArray(rows)&&rows.length===9,'每日必须完整收录 9 篇')
  for(const [type,label] of Object.entries(categories))
    assert.equal(rows.filter(e=>e.type===type).length,3,label+'必须为 3 篇')
  for(const row of rows){
    const {slug,date,type,source,related,guide,lab,snapshot,popularity}=row
    assert(filled(slug)&&/^[a-z0-9][a-z0-9-]{0,79}$/.test(slug)&&validDay(date)&&date<=day,'无效的编号或来源日期 '+slug)
    assert([row.title,row.summary,row.topic].every(filled)&&Array.isArray(row.tags)&&row.tags.length&&row.tags.every(filled),'缺少基本资料 '+slug)
    assert(!/[\w.+-]+@[\w.-]+\.[a-z]{2,}|\/Users\/|github_pat_|ghp_\w{20}|<\s*\/?\s*(?:script|iframe)\b/i.test(JSON.stringify(row)),'内容含敏感信息或脚本 '+slug)
    assert(Array.isArray(related)&&new Set(related.map(x=>x.to)).size>=2&&related.every(x=>[x.to,x.kind,x.reason].every(filled)),'需两条具有关联理由的阅读建议 '+slug)
    assert(Array.isArray(guide)&&guide.length===9&&guide.every(filled),'缺少逐篇解读 '+slug)
    https(source)
    if(type==='x'){
      assert(/^https:\/\/x\.com\/\w{1,15}\/status\/\d{18,19}$/.test(source)&&row.tags.includes('热帖精选')&&!popularity,'请使用 X 原帖与热帖精选标签 '+slug)
      const posted=Number(BigInt(source.split('/').at(-1))>>22n)+1288834974657
      assert.equal(new Date(posted).toISOString().slice(0,10),date,'发帖日期与 X 编号不符 '+slug)
      assert(snapshot&&Number.isSafeInteger(snapshot.views)&&snapshot.views>0&&Date.parse(snapshot.at)>=posted&&Date.parse(snapshot.at)<Date.parse(day)+16*3600000,'缺少浏览量或快照时序错误 '+slug)
      if(snapshot.observedAt)assert(Date.parse(snapshot.observedAt)>=posted&&Date.parse(snapshot.observedAt)<=Date.parse(snapshot.at),'观测时间错误 '+slug)
      assert(filled(snapshot.label)&&typeof snapshot.at==='string','请填写快照时间与对照资料标题 '+slug)
      https(snapshot.url)
      https(snapshot.reference)
    }else{
      assert(filled(popularity?.label)&&!snapshot,'缺少入选依据 '+slug)
      https(popularity.url)
      if(type==='papers')assert(/^https:\/\/arxiv\.org\/abs\/\d{4}\.\d{4,5}$/.test(source),'论文请用 arXiv 原始编号 '+slug)
    }
    assert(lab&&[lab.title,lab.intro,lab.label,lab.question,lab.hint].every(filled),'缺少实验或挑战 '+slug)
    const {steps,answer,initial}=lab
    assert(Array.isArray(steps)&&steps.length>=4&&steps.length<=40&&[answer,initial].every(i=>Number.isInteger(i)&&steps[i]),'实验档位下标错误 '+slug)
    assert.equal(new Set(steps.map(s=>s.value)).size,steps.length,'档位值重复 '+slug)
    for(const {value,text,bars} of steps){
      assert(filled(value)&&filled(text)&&Array.isArray(bars)&&bars.length>=2&&bars.length===steps[0].bars.length,'档位数据不完整 '+slug)
      for(const [name,width,display] of bars)assert(filled(name)&&Number.isFinite(width)&&width>=0&&width<=100&&filled(display),'图表数据错误 '+slug)
    }
  }
  return rows.map(row=>({...row,issue:day}))
}
export function readDaily(project=root){
  const dir=join(project,'content/daily')
  if(!existsSync(dir))return []
  return readdirSync(dir).filter(f=>f.endsWith('.json')).sort().flatMap(file=>{
    const raw=readFileSync(join(dir,file),'utf8')
    assert(Buffer.byteLength(raw)<256*1024,'单期数据过大')
    return validateIssue(file.slice(0,-5),JSON.parse(raw))
  })
}
export const daily=readDaily()

const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function dailyPage(template,nodes,reviews=[],pending=0){
  const articles=new Map(reviews.map(r=>[r.id,r]))
  const full=reviews.filter(r=>r.depth||r.id==='reports/kimi-k3')
  const library=full.length?`<details id="long-reads">
    <summary>全站深读目录 · ${full.length} 篇<span>${pending?'另有 '+pending+' 篇待补写':'全部完成'}</span></summary>
    <p>以 Kimi K3 的讲解深度为参照。新长文从基础概念讲到复现与反例，每节附出处。字数仅统计小节正文中的汉字。</p>
    <ol>${full.map(({href,title,depth})=>`<li><a href="../${href}">${esc(title)}</a><small>${depth?
      depth.chapters+' 章 · '+depth.parts+' 节 · '+depth.han+' 字 · '+depth.demos+' 组推演':'原版示例 · 10 章'}</small></li>`).join('')}</ol>
  </details>`:''
  const groups=Map.groupBy(nodes.filter(n=>n.issue),n=>n.issue)
  const days=[...groups.keys()].sort().reverse()
  function card(n){
    const note=n.snapshot?n.snapshot.views.toLocaleString('zh-CN')+' 次浏览 · 快照':n.topic
    const depth=articles.get(n.id)?.depth
    return `<article><small>${esc(note)}</small><h3><a href="../${n.reviewHref}">${esc(n.question)}</a></h3>
      <p>${esc(n.summary)}</p>
      ${depth?`<a class="long-link" href="../${n.reviewHref}#deep-reading">精读 ${depth.chapters} 章 · ${depth.demos} 组推演 →</a>`:''}
      <a class="source" href="${esc(n.source)}" target="_blank" rel="noopener noreferrer">${esc(n.title)} ↗</a></article>`
  }
  const issues=days.map(day=>`<section id="d${day}"><h2><a href="#d${day}"><time>${day}</time></a> <span>收录 9 篇</span></h2>
    <div class="columns">${Object.entries(categories).map(([type,label])=>
      `<div class="${type}"><h3>${label}</h3>${groups.get(day).filter(n=>n.type===type).map(card).join('')}</div>`
    ).join('')}</div></section>`)
  return template.replace('<!-- issues -->',()=>issues.join('\n')||'<p>首期正在整理。</p>')
    .replace('<!-- depth -->',()=>library)
    .replace('<!-- dates -->',()=>days.map(day=>`<a href="#d${day}">${day}</a>`).join(''))
}
