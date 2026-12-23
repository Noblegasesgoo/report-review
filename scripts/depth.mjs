import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {join} from 'node:path'

export const firstRequiredIssue='2026-12-24'
export const reference='reports/kimi-k3'
export const limit=192*1024
const filled=s=>typeof s==='string'&&s.trim().length>0
const han=s=>(s.match(/\p{Script=Han}/gu)||[]).length
const canonical=s=>s.normalize('NFKC').replace(/[^\p{L}\p{N}]/gu,'')
const only=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>keys.includes(k))
const validId=/^(history|reports|papers|x|news|posts)\/[a-z0-9][a-z0-9_-]*$/
function validVisual(v){
  if(!only(v,['type','names','rows','label','unit'])||!['overlap','mix','growth'].includes(v.type))return false
  if(!Array.isArray(v.names)||v.names.length!==2||!v.names.every(filled)||new Set(v.names).size!==2)return false
  if(!Array.isArray(v.rows)||v.rows.length!==2||!v.rows.every(Array.isArray))return false
  if(v.type==='overlap')return v.rows[0].length>=3&&v.rows[0].length<=8&&
    v.rows[0].length===v.rows[1].length&&v.rows.flat().every(n=>n===0||n===1)
  return filled(v.label)&&filled(v.unit)&&v.rows.every(row=>row.length===2)&&
    v.rows.flat().every(n=>Number.isFinite(n)&&n>=0&&n<1e8)&&v.rows.flat().some(n=>n>0)
}
export function depthPath(id){
  assert(validId.test(id),'无效的文章编号')
  return 'content/depth/'+id+'.json'
}
export function validateDepth(article,doc,seen=new Map()){
  const check=(ok,why)=>assert(ok,article.id+' · '+why)
  check(only(doc,['id','chapters'])&&doc.id===article.id,'深读与来源编号不一致')
  const raw=JSON.stringify(doc)
  check(Buffer.byteLength(raw)<limit,'长文文件过大')
  check(!/[\w.+-]+@[\w.-]+\.[a-z]{2,}|\/Users\/|github_pat_|ghp_\w{20}|<\s*\/?\s*(script|iframe|img|object|style)\b/i.test(raw),'含隐私信息或可执行标记')
  const {chapters}=doc
  check(Array.isArray(chapters)&&chapters.length>=10,'不足 10 章')
  let count=0,words=0,demos=0,charts=0
  const titles=new Set(),bodies=new Set(),refs=new Set(),labels=new Set(),examples=new Set()
  const passages=[]
  const add=(set,value,error)=>{
    check(filled(value)&&canonical(value)&&!set.has(canonical(value)),error)
    set.add(canonical(value))
  }
  for(const chapter of chapters){
    check(only(chapter,['title','parts'])&&Array.isArray(chapter.parts)&&chapter.parts.length,'章节缺少小节')
    add(titles,chapter.title,'章标题为空或重复')
    for(const part of chapter.parts){
      check(only(part,['title','body','url','where','demo','formula','visual']),'小节字段错误')
      if(part.visual!==undefined)check(validVisual(part.visual),'图解参数无效')
      if(part.formula!==undefined)check(filled(part.formula),'缺少算式')
      const {title,body,url,where,demo}=part
      add(labels,title,'小节标题为空或重复')
      check(filled(body)&&han(body)>=160,title+' 正文不足 160 个汉字')
      check(filled(where)&&where.trim().length>=3&&filled(url)&&URL.canParse(url),'缺少一手材料定位')
      const u=new URL(url)
      check(u.protocol==='https:'&&!u.username&&!u.password&&!/[\s\\]/.test(url)&&
        ![...u.searchParams.keys()].some(k=>/^(token|key|access_token|signature|api_key)$/i.test(k)),'来源须为公开 HTTPS 链接')
      refs.add(url)
      const paragraphs=body.split(/\n+/).map(canonical).filter(s=>s.length>=80)
      check(new Set(paragraphs).size===paragraphs.length,'同节出现重复段落')
      const fragments=canonical(body).match(/.{18}/gu)||[]
      check(new Set(fragments).size>=fragments.length*.7,'正文含重复填充 '+title)
      const reused=fragments.filter(s=>passages.some(p=>p.includes(s)))
      check(reused.length<fragments.length*.5,'小节高度雷同 '+title)
      passages.push(canonical(body))
      for(const p of new Set([...paragraphs,canonical(body)])){
        check(!bodies.has(p)&&!seen.has(p),'重复段落 '+title+(seen.has(p)?' / '+seen.get(p):''))
        bodies.add(p)
      }
      words+=han(body)
      count++
      if(demo===undefined)continue
      check(only(demo,['title','steps','chart'])&&Array.isArray(demo.steps)&&demo.steps.length>=3&&demo.steps.length<=8,'演示需 3 至 8 档')
      add(examples,demo.title,'演示题目为空或重复')
      const choices=new Set(),results=new Set()
      for(const row of demo.steps){
        check(Array.isArray(row)&&row.length===2&&row.every(filled),'演示缺少参数或结果')
        check(!choices.has(row[0].trim())&&!results.has(row[1].trim()),'演示档位或结果重复')
        choices.add(row[0].trim())
        results.add(row[1].trim())
      }
      if(demo.chart!==undefined){
        const chart=demo.chart
        check(only(chart,['label','unit','values'])&&filled(chart.label)&&typeof chart.unit==='string'&&
          Array.isArray(chart.values)&&chart.values.length===demo.steps.length&&new Set(chart.values).size>=2&&
          chart.values.every(n=>Number.isFinite(n)&&n>=0),'图表需要每档对应一个非负值，且有变化')
        charts++
      }
      demos++
    }
  }
  check(count>=20&&words>=7200,'需 20 节、7200 正文汉字，实际 '+count+' 节、'+words+' 字')
  check(demos>=6,'不足 6 组教学演示')
  check(article.source?refs.has(article.source):refs.size>=2,'缺少原始出处')
  for(const p of bodies)seen.set(p,article.id)
  check(charts>=2,'长文需至少两组数值图表')
  return {chapters:chapters.length,parts:count,han:words,demos,charts}
}

export function loadDepth(root,articles){
  const documents=new Map(),seen=new Map(),pending=[],done=[]
  for(const a of articles){
    if(a.id===reference)continue
    const file=join(root,depthPath(a.id))
    if(!existsSync(file)){
      assert(!a.issue||a.issue<firstRequiredIssue,'新一期缺少完整长文 '+a.id)
      pending.push({id:a.id,title:a.original||a.title,source:a.source,date:a.date,issue:a.issue})
      continue
    }
    const doc=JSON.parse(readFileSync(file,'utf8'))
    const stats=validateDepth(a,doc,seen)
    documents.set(a.id,{doc,stats})
    done.push({id:a.id,...stats})
  }
  pending.sort((a,b)=>(b.issue||'').localeCompare(a.issue||'')||b.date.localeCompare(a.date)||a.id.localeCompare(b.id))
  return {documents,index:{reference,done,pending}}
}
