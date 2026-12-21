import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {daily,dedupeDaily,sourceKey,validateIssue} from './daily.mjs'

const read=file=>readFileSync(new URL('../dist/'+file,import.meta.url),'utf8')

test('跨版本、跨 X 账号与不同 URL 形式查重',()=>{
  assert.equal(sourceKey('https://x.com/a/status/100?s=1'),sourceKey('https://twitter.com/b/status/100'))
  assert.equal(sourceKey('https://arxiv.org/pdf/2612.11012v2.pdf'),sourceKey('https://huggingface.co/papers/2612.11012'))
  const orig={title:'Model A: Report',source:'https://example.org/research/report/'}
  assert.throws(()=>dedupeDaily([{title:'model a report',source:'https://example.org/other'}],[orig]),/重复/)
  assert.throws(()=>dedupeDaily([{title:'B',source:'https://example.org/research/report?ref=test'}],[orig]),/重复/)
})

test('拒绝不完整、跨日和档位有误的日报',()=>{
  assert.throws(()=>validateIssue('2026-02-30',[]),/日期/)
  assert.throws(()=>validateIssue('2026-02-28',[]),/9 篇/)
  assert.throws(()=>validateIssue('2026-02-28',Array(9).fill({type:'papers'})),/3 篇/)
  if(!daily.length)return
  const copy=structuredClone(daily.slice(-9))
  const day=copy[0].issue
  const x=copy.find(n=>n.type==='x'),original=x.snapshot
  x.snapshot=undefined
  assert.throws(()=>validateIssue(day,copy),/浏览量/)
  x.snapshot={...original,at:'2099-12-31T20:00:00.000Z'}
  assert.throws(()=>validateIssue(day,copy),/时序/)
  x.snapshot={...original,url:'javascript:void(0)'}
  assert.throws(()=>validateIssue(day,copy),/HTTPS/)
  x.snapshot=original
  x.lab.answer=x.lab.steps.length
  assert.throws(()=>validateIssue(day,copy),/下标/)
  x.lab.answer=1
  x.lab.steps[0].bars[0][1]=101
  assert.throws(()=>validateIssue(day,copy),/图表/)
})

test('每日目录、逐篇依据、完整来源索引和上下期入口一致',()=>{
  const home=read('index.html'),page=read('daily/index.html')
  const index=JSON.parse(read('daily/sources.json'))
  const ids=new Map(index.map(item=>[item.id,item]))
  assert.equal(ids.size,index.length)
  assert.equal(page.match(/<article>/g)?.length||0,daily.length)
  if(daily.length)assert(home.includes('href="daily/index.html"')&&home.includes(daily.at(-1).issue))
  for(const row of daily){
    const id='history/'+row.slug
    assert.equal(ids.get(id).source,row.source)
    assert(page.includes('id="d'+row.issue+'"')&&page.includes('href="../'+id+'/index.html"'))
    const html=read(id+'/index.html')
    assert(html.includes('href="../../daily/index.html#d'+row.issue+'"'))
    const ref=row.snapshot||row.popularity
    assert(html.includes('href="'+ref.url.replaceAll('&','&amp;')+'"'))
    if(row.snapshot)assert(html.includes(row.snapshot.views.toLocaleString('zh-CN')+' 次浏览'))
  }
})
