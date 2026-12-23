import {sourceKey} from './daily.mjs'

// Only public, published reviews enter this index. A reviewed source wins over radar.
export function trendData(articles,radar,issued){
  const seen=new Set(),rows=[]
  function add(row){
    const key=row.source?sourceKey(row.source):row.id
    if(seen.has(key))return
    seen.add(key)
    rows.push(row)
  }
  for(const {id,source,href,date,title,topic,type,tags} of articles)
    add({id,source,href,date,title,topic,type,tags})
  for(const item of radar){
    const u=new URL(item.url)
    if(u.protocol!=='https:'||u.username||u.password)throw Error('雷达来源无效')
    add({source:item.url,date:item.date,title:item.title,topic:item.topic,type:'radar',tags:[]})
  }
  rows.sort((a,b)=>b.date.localeCompare(a.date))
  return {rows,issued}
}

// Parse the public payload as data. Never run JavaScript downloaded from Pages.
export function checkTrendIssue(script,day,issue){
  const prefix='window.TREND_DATA = '
  const text=script.trim()
  if(!text.startsWith(prefix)||!text.endsWith(';'))throw Error('趋势索引格式错误')
  const {issued,rows}=JSON.parse(text.slice(prefix.length,-1))
  if(!issued||issued<day)throw Error('趋势索引尚未更新至 '+day)
  const byId=new Map(rows.map(row=>[row.id,row]))
  for(const {slug,source,date} of issue){
    const article=byId.get('history/'+slug)
    if(!article||article.source!==source||article.date!==date)
      throw Error(slug+' 的来源或日期尚未同步至趋势索引')
  }
}
