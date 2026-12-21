import assert from 'node:assert/strict'
import {existsSync,readFileSync,readdirSync} from 'node:fs'
import {join} from 'node:path'
import {calculator} from './calculators.mjs'

const template=file=>readFileSync(new URL('./guide/'+file, import.meta.url),'utf8')
const html=template('index.html'), css=template('style.css'), js=template('interactive.js')
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const labels={papers:'论文',reports:'技术报告',posts:'技术博文',x:'X 原帖',news:'行业前沿'}
const evidenceTitle={papers:'论文给出了什么证据？',reports:'报告披露了什么？',posts:'作者如何解释？',x:'原帖说了什么？'}
const colors=['blue','teal','indigo','amber','rose']
const arts={模型架构:'matrix',智能体:'branches',神经网络:'matrix',多模态:'picture',代码生成:'boxes',训练数据:'document',
  对齐:'split',安全:'focus',微调:'flask',评测:'flask',检索增强:'document',推理:'branches',分词:'tokens',
  词向量:'matrix',工程:'boxes',上下文:'memory',模型压缩:'split',可解释性:'focus',预训练:'tokens',语言建模:'tokens'}

export function readGuides(root,nodes,daily=[]){
  const dir=join(root,'content/guides')
  const content=new Map(), titles=new Set(), scenarios=new Set()
  const tables=(existsSync(dir)?readdirSync(dir):[]).filter(f=>f.endsWith('.json')).sort()
    .map(file=>JSON.parse(readFileSync(join(dir,file),'utf8')))
  tables.push(Object.fromEntries(daily.map(row=>[row.slug,row.guide])))
  for(const entries of tables){
    for(const [slug,row] of Object.entries(entries)){
      const id='history/'+slug
      assert(!content.has(id),'重复解读 '+id)
      assert(Array.isArray(row)&&row.length===9&&row.every(s=>typeof s==='string'&&s.trim()),'解读需要完整的九个字段 '+id)
      const [title,method,evidence,limits,scenario,a,left,b,right]=row.map(s=>s.trim())
      assert(!titles.has(title),'解读标题重复 '+id)
      assert(a!==b&&left!==right&&a.length<=14&&b.length<=14,'示例需有两种不同的操作与反馈，选项限 14 字 '+id)
      assert(!scenarios.has(scenario),'重复的教学示例 '+id)
      scenarios.add(scenario)
      titles.add(title)
      content.set(id,{title,method,evidence,limits,scenario,choices:[[a,left],[b,right]]})
    }
  }
  const guides=nodes.map(node=>{
    const {id,title:original,...meta}=node
    const entry=content.get(id)
    assert(entry,'缺少逐篇解读 '+id)
    content.delete(id)
    const {title,method,evidence,limits,scenario,choices}=entry
    const article={...meta,id,original,title,href:id+'/index.html',history:true,
      art:arts[node.topic]||'document',color:colors[[...id].reduce((sum,c)=>sum+c.charCodeAt(0),0)%colors.length],
      brief:[node.summary,method,limits],deep:'experiment',focus:scenario,evidence}
    return {article,choices}
  })
  assert(!content.size,'解读找不到对应史料 '+[...content.keys()].join(', '))
  return guides
}

function snapshotLinks(snapshot){
  if(!snapshot) return ''
  const {views,at,url,reference,label,observedAt}=snapshot
  const beijing=time=>new Date(Date.parse(time)+8*3600000).toISOString().slice(0,16).replace('T',' ')
  return `
    <a class="reference" href="${esc(reference)}" rel="noopener noreferrer" target="_blank"><small>对照资料 · 官方说明</small>${esc(label)} ↗</a>
    <aside class="snapshot">
      <strong>${views.toLocaleString('zh-CN')} 次浏览</strong> · <a href="${esc(url)}" rel="noopener noreferrer" target="_blank">第三方数据快照 ↗</a>
      <small>${observedAt?'采集记录为北京时间 '+beijing(observedAt)+'。':''}快照生成于北京时间 <time datetime="${esc(at)}">${beijing(at)}</time>。浏览量可能包含重复查看，页面不实时更新。</small>
    </aside>`
}

function readingLink(a,{other,kind,reason}){
  const compare=a.type==='papers'&&other.type==='papers'
    ? `<a class="compare" href="../../compare/index.html?a=${a.id}&amp;b=${other.id}">并排对比 →</a>`:''
  return `<li>
    <div><span>${esc(kind)}</span> · ${labels[other.type]} · ${other.date}</div>
    <a class="title" href="../../${other.href}">${esc(other.title)} →</a>
    ${other.history?'<small>'+esc(other.original)+'</small>':''}
    <p>${esc(reason)}</p>${compare}
  </li>`
}

export function guidePages(guides,archive,relations){
  const all=new Map([...archive,...guides.map(g=>g.article)].map(a=>[a.id,a]))
  const adjacent=new Map(guides.map(({article})=>[article.id,[]]))
  for(const {from,to,kind,reason} of relations){
    for(const [id,other] of [[from,to],[to,from]]){
      adjacent.get(id)?.push({other:all.get(other),kind,reason})
    }
  }
  return guides.map(({article:a,choices})=>{
    const related=adjacent.get(a.id).sort((x,y)=>x.other.date.localeCompare(y.other.date))
    const lab=calculator(a.id.slice(8))
    assert(lab,'请为解读指定延伸实验 '+a.id)
    assert(related.length,'请为解读指定关联阅读 '+a.id)
    const source=esc(a.source)
    const host=a.arxiv?'arXiv '+a.arxiv:new URL(a.source).hostname.replace(/^www\./,'')
    const fields={
      css,js,slug:a.id.slice(8),title:esc(a.title),original:esc(a.original),topic:esc(a.topic),
      summary:esc(a.summary),label:labels[a.type],date:a.date,source,host:esc(host),
      snapshot:snapshotLinks(a.snapshot)+(a.popularity?
        `<a class="reference" href="${esc(a.popularity.url)}" rel="noopener noreferrer" target="_blank"><small>入选依据 · ${a.issue} 收录</small>${esc(a.popularity.label)} ↗</a>`:''),
      tags:(a.issue?`<a href="../../daily/index.html#d${a.issue}">每日九篇 · ${a.issue} →</a>`:'')+a.tags.map(tag=>tag==='热帖精选'
        ? `<a href="../../index.html?type=x&amp;q=${encodeURIComponent(tag)}">${tag} →</a>`
        : `<a target="_blank" rel="noopener noreferrer" href="${source}">${esc(tag)} ↗</a>`).join(''),
      method:esc(a.brief[1]),scenario:esc(a.focus),evidence:esc(a.evidence),limits:esc(a.brief[2]),
      evidenceTitle:evidenceTitle[a.type],linkCount:related.length,
      choices:choices.map(([name],i)=>`<button type="button" aria-controls="outcome-${i}" aria-pressed="${!i}"><b>${'AB'[i]}</b>${esc(name)}</button>`).join(''),
      outcomes:choices.map(([name,result],i)=>`<div id="outcome-${i}"><strong>${'AB'[i]} · ${esc(name)}</strong><p>${esc(result)}</p></div>`).join(''),
      lab:`<div class="calculator" hidden>
        <small>延伸实验 · 拖动滑杆查看变化</small>
        <div class="bar-head"><h3>${esc(lab.title)}</h3><button type="button" id="reset">重置</button></div>
        <p>${esc(lab.intro)}</p>
        <div class="bar-head"><label for="dial">${esc(lab.label)}</label><output for="dial"></output></div>
        <input id="dial" type="range" min="0" max="${lab.steps.length-1}" value="${lab.initial}">
        <div id="chart"></div><p id="explanation" aria-live="polite"></p>
        <a class="practice" href="../../explore/index.html?view=challenge&amp;id=${a.id}">用这组参数挑战一道题 →</a>
        <script type="application/json" id="values">${JSON.stringify(lab.steps).replaceAll('<','\\u003c')}</script>
      </div>`,
      related:related.map(link=>readingLink(a,link)).join('\n')
    }
    return {id:a.id,body:html.replace(/%%(\w+)%%/g,(_,name)=>{
      assert(Object.hasOwn(fields,name),'解读模板字段错误 '+name)
      return fields[name]
    })}
  })
}
