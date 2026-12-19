import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { historyCSV } from './history.mjs'
import hotPosts from '../content/history/hot-x.json' with {type:'json'}
const read=file=>readFileSync(new URL('../dist/history/'+file,import.meta.url),'utf8')
const {nodes,relations}=JSON.parse(read('sources.json'))

test('精选 X 原帖保留可追溯的浏览量、官方说明和直连论文',()=>{
  assert(hotPosts.length)
  for(const {slug,source,snapshot} of hotPosts){
    const node=nodes.find(n=>n.id==='history/'+slug)
    assert.equal(node.type,'x')
    assert(node.tags.includes('热帖精选'))
    assert.deepEqual(node.snapshot,snapshot)
    const page=read(slug+'/index.html')
    for(const link of [source,snapshot.url,snapshot.reference]){
      assert(page.includes('href="'+link.replaceAll('&','&amp;')+'"'),link)
    }
    assert(page.includes('datetime="'+snapshot.at+'"'))
    assert(page.includes(snapshot.views.toLocaleString('zh-CN')+' 次浏览'))
    assert(relations.some(r=>[r.from,r.to].includes(node.id)&&
      nodes.some(n=>n.type==='papers'&&[r.from,r.to].includes(n.id))),slug)
  }
})

test('历史时间线、下载目录和关系网共用同一批可追溯的来源',()=>{
  const html=read('index.html'), csv=read('sources.csv')
  assert.ok(nodes.length)
  assert.equal(nodes.length,new Set(nodes.map(n=>n.source)).size)
  assert.deepEqual(nodes.map(n=>n.date),nodes.map(n=>n.date).sort())
  const ids=new Set(nodes.map(n=>n.id))
  const linked=new Set(relations.flatMap(r=>[r.from,r.to]))
  for(const n of nodes){
    assert.ok(html.includes('id="'+n.id.slice(8)+'"'))
    assert.ok(html.includes('topology/index.html#'+n.id+'"'))
    assert.ok(csv.includes('"'+n.source+'"'))
    assert.ok(linked.has(n.id),'缺少关联阅读 '+n.id)
    assert.ok(n.summary && n.tags.length>0)
    assert.equal(new URL(n.source).protocol,'https:')
  }
  for(const [,target] of html.matchAll(/href="#([a-z0-9-]+)"/g)){
    assert.ok(ids.has('history/'+target)||target==='site-header',target)
  }
  assert.equal(csv,historyCSV({nodes,relations}))
})
test('CSV 导出处理引号与公式前缀',()=>{
  const row={...nodes[0],title:'=1+2',summary:'one, "two"'}
  const csv=historyCSV({nodes:[row],relations:[]})
  assert.ok(csv.includes('"\'=1+2"'))
  assert.ok(csv.includes('"one, ""two"""'))
})
