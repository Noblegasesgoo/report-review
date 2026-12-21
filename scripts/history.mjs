import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import {dedupeDaily} from './daily.mjs'

const labels={papers:'论文',reports:'技术报告',x:'X 原帖',posts:'技术博文'}
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const read=file=>JSON.parse(readFileSync(file,'utf8'))
const keyOf=slug=>'history/'+slug
export function getHistory(root,archive,daily=[]){
  const dir=join(root,'content/history')
  const sources=new Set(),ids=new Set(),edges=new Map(),nodes=[]
  const tables=(existsSync(dir)?readdirSync(dir):[]).filter(f=>f.endsWith('.json') && f!=='links.json').sort()
  const previous=tables.flatMap(f=>read(join(dir,f)))
  if(daily.length)dedupeDaily(daily,[...archive.articles,...previous])
  const records=[...previous,...daily].sort((a,b)=>a.date.localeCompare(b.date))
  for(const r of records){
    const {slug,title,summary,topic,tags,source,date,type,snapshot}=r
    assert.ok(/^[a-z0-9][a-z0-9-]*$/.test(slug) && !ids.has(slug),'无效或重复的史料编号 '+slug)
    assert.ok(Object.hasOwn(labels,type) && [title,summary,topic,source].every(v=>typeof v==='string'&&v.trim()),'请补齐史料条目 '+slug)
    assert.ok(Array.isArray(tags)&&tags.length&&tags.every(v=>typeof v==='string'&&v.trim()),'缺少标签 '+slug)
    assert.ok(/^\d{4}(-\d\d(-\d\d)?)?$/.test(date)&&Number.isFinite(Date.parse(date))&&new Date(date).toISOString().startsWith(date),'日期无效 '+slug)
    const u=new URL(source)
    assert.ok(u.protocol==='https:'&&!u.username&&!u.password,'来源须为 HTTPS '+source)
    if(type==='x') assert.match(source,/^https:\/\/(?:www\.)?(?:twitter|x)\.com\/\w+\/status\/\d+/)
    if(snapshot!==undefined){
      assert.ok(type==='x'&&Number.isSafeInteger(snapshot?.views)&&snapshot.views>0,'X 浏览量无效 '+slug)
      assert.ok(typeof snapshot.at==='string'&&Date.parse(snapshot.at)>=Date.parse(date)&&new Date(snapshot.at).toISOString()===snapshot.at,'热度快照时间无效 '+slug)
      assert.ok(typeof snapshot.label==='string'&&snapshot.label.trim(),'缺少对照资料标题 '+slug)
      for(const link of [snapshot.url,snapshot.reference]){
        const ref=new URL(link)
        assert.ok(ref.protocol==='https:'&&!ref.username&&!ref.password,'快照与对照资料须为 HTTPS '+slug)
      }
    }
    const arxiv=source.match(/^https:\/\/arxiv\.org\/(?:abs|pdf)\/(\d{4}\.\d{4,5})/)?.[1]||''
    const key=arxiv||source.split('?')[0].replace(/\/$/,'')
    assert.ok(!sources.has(key),'重复的史料链接 '+key)
    sources.add(key)
    ids.add(slug)
    nodes.push({id:keyOf(slug),type,title,summary,topic,tags,source,date,arxiv,href:'history/index.html#'+slug,snapshot,issue:r.issue,popularity:r.popularity})
  }
  function connect(from,to,kind,reason){
    assert.ok(from!==to&&kind?.trim()&&reason?.trim(),'关系类型或理由缺失 '+from+' '+to)
    const key=[from,to].sort().join('|')
    if(!edges.has(key)) edges.set(key,{from,to,kind,reason})
  }
  for(const r of records) for(const link of r.related||[]){
    assert.ok(ids.has(link.to),'未知史料 '+r.slug+' → '+link.to)
    connect(keyOf(r.slug),keyOf(link.to),link.kind,link.reason)
  }
  const extra=join(dir,'links.json')
  if(existsSync(extra)) for(const {from,to,kind,reason} of read(extra)){
    const a=from.includes('/')?from:keyOf(from),b=to.includes('/')?to:keyOf(to)
    for(const id of [a,b]) if(id.startsWith('history/')) assert.ok(ids.has(id.slice(8)),'请检查跨时期关系 '+id)
    if([a,b].every(id=>id.startsWith('history/')||archive.articles.some(article=>article.id===id))) connect(a,b,kind,reason)
  }
  return {nodes,relations:[...edges.values()]}
}
export function historyPage(template,history,archive){
  const {nodes,relations}=history
  const byId=new Map([...nodes,...archive.articles].map(n=>[n.id,n]))
  const related=new Map(nodes.map(n=>[n.id,[]]))
  for(const {from,to,reason,kind} of relations){
    for(const [id,other] of [[from,to],[to,from]]){
      const entry=byId.get(other)
      if(!related.has(id)) continue
      const target=other.startsWith('history/')?'#'+other.slice(8):'../'+entry.href
      related.get(id).push(`<li><a href="${target}">${esc(entry.title)} →</a><p>${esc(kind)} · ${esc(reason)}</p></li>`)
    }
  }
  const years=new Map()
  for(const n of nodes){
    const y=n.date.slice(0,4),links=related.get(n.id)
    if(!years.has(y)) years.set(y,[])
    const url=new URL(n.source)
    years.get(y).push(`<article id="${n.id.slice(8)}" data-type="${n.type}" data-topic="${esc(n.topic)}">
      <div class="meta"><time>${n.date}</time><span class="${n.type}">${labels[n.type]}</span><strong>${esc(n.topic)}</strong></div>
      <h3><a href="../${n.reviewHref}">${esc(n.question)}</a></h3>
      <div class="original">${esc(n.title)}</div>
      <p>${esc(n.summary)}</p>
      <div class="tags">${n.tags.map(tag=>'<span>'+esc(tag)+'</span>').join('')}</div>
      <div class="links"><a class="guide" href="../${n.reviewHref}">阅读交互解读 →</a><a href="${esc(n.source)}" target="_blank" rel="noopener noreferrer">${n.arxiv?'arXiv '+n.arxiv:esc(url.hostname.replace(/^www\./,''))} ↗</a><a href="../topology/index.html#${n.id}">在关系图中定位 →</a></div>
      ${links.length?'<details><summary>关联阅读 · '+links.length+'</summary><ul>'+links.join('')+'</ul></details>':''}
    </article>`)
  }
  const sections=[...years].map(([year,rows])=>`<section class="year" data-year="${year}" id="y${year}"><h2>${year}</h2><div>${rows.join('\n')}</div></section>`).join('\n')
  return template.replace('<!-- entries -->',()=>sections)
    .replaceAll('%%COUNT%%',String(nodes.length)).replaceAll('%%FIRST%%',nodes[0]?.date.slice(0,4)||'')
    .replaceAll('%%LAST%%',nodes.at(-1)?.date.slice(0,4)||'')
}

// Quote all fields and keep spreadsheet applications from treating text as a formula.
export function historyCSV({nodes,relations}){
  const rows=[['日期','类型','标题','方向','标签','中文导读','原文','arXiv','时间线','关系图','关联条目','解读标题','交互解读']]
  const base='https://noblegasesgoo.github.io/report-review/'
  const neighbors=new Map(nodes.map(n=>[n.id,[]]))
  for(const {from,to} of relations){
    neighbors.get(from)?.push(to)
    neighbors.get(to)?.push(from)
  }
  for(const n of nodes) rows.push([n.date,labels[n.type],n.title,n.topic,n.tags.join('、'),n.summary,n.source,n.arxiv,
    base+n.href,base+'topology/#'+n.id,neighbors.get(n.id).join(' | '),n.question,base+n.reviewHref])
  const field=value=>'"'+value.replace(/^([\t\r\n =@+\-])/,"'$1").replaceAll('"','""')+'"'
  return '\ufeff'+rows.map(row=>row.map(field).join(',')).join('\r\n')+'\r\n'
}
