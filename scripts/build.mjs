import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import {fileURLToPath} from 'node:url'
import '../editor/model.js'
import { guidePages, readGuides } from './guides.mjs'
import { challenges } from './challenges.mjs'
import { feed } from './feed.mjs'
import { getHistory, historyPage, historyCSV } from './history.mjs'
import { dailyPage, readDaily } from './daily.mjs'
import { trendData } from './trends.mjs'
import { loadDepth } from './depth.mjs'
import { withDepth } from './depth-page.mjs'

const project=fileURLToPath(new URL('../',import.meta.url))
const {validate}=globalThis.ArchiveModel
export function publicArchive(root=project){
  return validate(JSON.parse(read(join(root,'content/archive.json'))))
}
const read=file=>readFileSync(file,'utf8')
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const label={papers:'论文',x:'X 技术拆解',posts:'技术博文',reports:'技术报告',news:'行业前沿'}
const json=value=>JSON.stringify(value,null,2).replaceAll('<','\\u003c')
const paragraphs=s=>s.split(/\n{2,}/).map(p=>'<p>'+escape(p).replaceAll('\n','<br>')+'</p>').join('\n')
function card(a){
  const ref=a.arxiv?'<a class="source" href="https://arxiv.org/abs/'+a.arxiv+'" title="'+escape(a.original)+'" target="_blank" rel="noopener">arXiv '+a.arxiv+' ↗</a>':
    '<small>'+escape(a.type==='news'?a.date:label[a.type])+'</small>'
  return `    <article class="${a.color}" data-type="${a.type}" data-search="${escape([label[a.type],a.original,a.source,...a.tags].join(' '))}">
      <svg class="cover" viewBox="0 0 320 144" aria-hidden="true"><use href="#art-${a.art}"/></svg>
      <div class="copy">
        <div class="meta"><span>${escape(a.topic)}</span>${ref}</div>
        <h2><a href="${a.id}/index.html">${escape(a.title)}</a></h2>
        ${a.history?'<div class="work">'+escape(a.original)+'</div>':''}
        <p>${escape(a.summary)}</p>
      </div>
    </article>`
}
function render(a,root){
  const editorNote='<aside class="rr-editor"><strong>编者按</strong>'+paragraphs(a.body)+'</aside>'
  if(a.legacy){
    let page=read(join(root,'content/pages',a.id,'index.html'))
    if(!page.includes('data-article="'+a.id+'"')||!page.includes('id="'+a.deep+'"')) throw Error('交互原文缺少阅读工具或深入链接 '+a.id)
    if(a.body) page=page.replace(/<body\b[^>]*>/i,tag=>tag+editorNote)
    return page
  }
  return `<!doctype html>
<html lang="zh-CN"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(a.title)} · 报告解读</title>
<link rel="stylesheet" href="../../assets/reading.css">
<link rel="stylesheet" href="../../assets/article.css">
<script defer src="../../assets/catalog.js"></script>
<script defer src="../../assets/reading.js" data-article="${a.id}"></script>
</head><body>
<nav><a href="../../index.html">← 全部解读</a><a href="../../topology/index.html#${a.id}">查看关系图 ↗</a></nav>
<main><header><div>${label[a.type]}　/　${escape(a.topic)}　·　${a.date}</div>
<h1>${escape(a.title)}</h1><p>${escape(a.summary)}</p>
${a.tags.map(t=>'<span>'+escape(t)+'</span>').join('')}</header>
<section id="content">${a.body && a.body!==a.summary?paragraphs(a.body):''}
${a.source?'<a class="ref" rel="noopener noreferrer" target="_blank" href="'+escape(a.source)+'">阅读原文 ↗</a>':''}
</section></main></body></html>\n`
}
export function catalog(state){
  return {
    articles:state.articles.map(({body, published,art,...meta})=>({...meta,href:meta.id+'/index.html'})),
    relations:state.relations
  }
}
// Stage a completely new tree so that drafts, removed articles and private files never ship.
export function stage(root=project,state=publicArchive(root)){
  validate(state)
  if(state.articles.some(a=>!a.published)) throw Error('不能构建含草稿的公开站点')
  const temp=mkdtempSync(join(root,'.build-'))
  const output=join(root,'dist')
  function discard(){rmSync(temp,{recursive:true,force:true})}
  try{
    const target=join(temp,'site')
    cpSync(join(root,'frontend'),target,{recursive:true,filter:file=>!file.split('/').at(-1).startsWith('.')})
    const home=read(join(target,'index.html'))
    if(!home.includes('<!-- catalog -->')) throw Error('缺少目录模板')
    const {articles,relations}=catalog(state)
    const issues=readDaily(root)
    const history=getHistory(root,{articles,relations},issues)
    const {documents,index:depthIndex}=loadDepth(root,[...articles,...history.nodes])
    writeFileSync(join(target,'daily/depth.json'),json(depthIndex)+'\n')
    for(const a of state.articles){
      if(!home.includes('id="art-'+a.art+'"')) throw Error('封面缺失 '+a.id)
      mkdirSync(join(target,a.id),{recursive:true})
      writeFileSync(join(target,a.id,'index.html'),withDepth(render(a,root),documents.get(a.id)))
    }
    const guides=readGuides(root,history.nodes,issues)
    for(const {id,body} of guidePages(guides,articles,history.relations)){
      mkdirSync(join(target,id),{recursive:true})
      writeFileSync(join(target,id,'index.html'),withDepth(body,documents.get(id),true))
    }
    writeFileSync(join(target,'explore/tasks.js'),'window.CHALLENGES = '+JSON.stringify(challenges(guides)).replaceAll('<','\\u003c')+';\n')
    const byId=new Map(guides.map(({article})=>[article.id,article]))
    for(const node of history.nodes){
      const article=byId.get(node.id)
      node.reviewHref=article.href
      node.question=article.title
    }
    const cards=[...state.articles,...byId.values()].sort((a,b)=>b.date.localeCompare(a.date))
    const reviews=catalog({articles:cards,relations}).articles
    for(const a of reviews)if(documents.has(a.id)){
      a.deep='deep-reading'
      a.depth=documents.get(a.id).stats
    }
    const timeline=join(target,'history/index.html')
    const digest=join(target,'daily/index.html')
    writeFileSync(digest,dailyPage(read(digest),history.nodes,reviews,depthIndex.pending.length))
    const index=cards.map(a=>({id:a.id,title:a.original||a.title,source:a.source,date:a.date}))
    writeFileSync(join(target,'daily/sources.json'),json(index)+'\n')
    writeFileSync(join(target,'history/sources.csv'),historyCSV(history))
    writeFileSync(join(target,'history/sources.json'),json(history)+'\n')
    writeFileSync(timeline,historyPage(read(timeline),history,{articles,relations}))
    writeFileSync(join(target,'assets/history.js'),'window.HISTORY_INDEX = '+json(history)+';\n')
    const latest=issues.at(-1)?.issue
    const radar=JSON.parse(read(join(target,'radar/data.js')).slice('window.RADAR = '.length,-2))
    writeFileSync(join(target,'trends/data.js'),'window.TREND_DATA = '+json(trendData(reviews,radar.items,latest))+';\n')
    const dailyLink=latest?`<a class="daily-link" href="daily/index.html"><strong>每日九篇</strong><time>${latest}</time><span>热门推文、论文、技术报告各 3 篇</span><b>阅读本期 →</b></a>`:''
    writeFileSync(join(target,'index.html'),home.replaceAll('%%HISTORY%%',String(history.nodes.length)).replace('<!-- daily -->',dailyLink).replace('<!-- catalog -->',()=>cards.map(card).join('\n')))
    writeFileSync(join(target,'assets/catalog.js'),'window.REVIEWS = '+json(reviews)+';\nwindow.ARCHIVE_RELATIONS = '+json(relations)+';\n')
    writeFileSync(join(target,'feed.xml'),feed(articles))
    writeFileSync(join(target,'.nojekyll'),'')
    return {discard,publish(){
      const old=join(temp,'previous')
      if(existsSync(output)) renameSync(output,old)
      try { renameSync(target,output) }
      catch(error){ if(existsSync(old)) renameSync(old,output); throw error }
      discard()
    }}
  }catch(error){ discard(); throw error }
}
if(import.meta.main){
  const state=publicArchive()
  stage(project,state).publish()
  const history=JSON.parse(read(join(project,'dist/history/sources.json')))
  console.log('dist 已更新，'+(state.articles.length+history.nodes.length)+' 篇解读，其中发展史 '+history.nodes.length+' 篇，'+(state.relations.length+history.relations.length)+' 条标注关系。')
}
