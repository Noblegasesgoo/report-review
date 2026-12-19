import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {calculator} from './calculators.mjs'

const read=name=>readFileSync(new URL('../dist/'+name,import.meta.url),'utf8')
const ctx={window:{}}
for(const file of ['assets/catalog','assets/history','explore/engine','explore/tasks']){
  runInNewContext(read(file+'.js'),ctx)
}
const {ExploreEngine:engine,REVIEWS:reviews,ARCHIVE_RELATIONS:edges,HISTORY_INDEX:history}=ctx.window
const tasks=structuredClone(ctx.window.CHALLENGES)
const graph=engine.network(reviews,[...edges,...history.relations])
const ids=path=>Array.from(path,p=>p.item.id)

test('关联路径按标注双向寻路，能绕过一篇，拒绝推测的捷径和无效端点',()=>{
  const g=engine.network(['a','b','c','d','e','f'].map(id=>({id})),[
    {from:'b',to:'a',reason:'反向阅读'},{from:'b',to:'c'},
    {from:'a',to:'d'},{from:'d',to:'e'},{from:'e',to:'c'},
    {from:'a',to:'c',inferred:true},{from:'f',to:'hidden'}
  ])
  assert.deepEqual(ids(g.route('a','c')),['a','b','c'])
  assert.equal(g.route('a','c')[1].edge.reason,'反向阅读')
  assert.deepEqual(ids(g.route('c','a','b')),['c','e','d','a'])
  assert.deepEqual(ids(g.route('c','a','a')),[])
  assert.deepEqual(ids(g.route('a','a')),['a'])
  assert.deepEqual(ids(g.route('a','f')),[])
  assert.deepEqual(ids(g.route('a','hidden')),[])
})

test('起点、终点和中间每一步都对应已发布文章及可核对的关联理由',()=>{
  for(const r of reviews){
    const route=graph.route('history/transformer-2017',r.id)
    // The editor can publish isolated material.
    if(!route.length)continue
    const path=ids(route)
    assert.equal(new Set(path).size,path.length)
    assert.equal(path.at(-1),r.id)
    for(const [i,{edge}] of route.entries()){
      if(i===0)continue
      assert(edge.kind&&edge.reason&&!edge.inferred)
      assert.deepEqual(new Set([edge.from,edge.to]),new Set([path[i-1],path[i]]))
    }
  }
  for(const edge of [...history.relations,...edges]){
    assert.equal(graph.route(edge.from,edge.to).length,2)
  }
})

test('年代回放只计算模型史内部关系，连线从较晚一篇出现的年份开始计入',()=>{
  const appeared=new Set()
  for(const frame of graph.frames){
    for(const item of frame.items){
      assert(item.history)
      assert.equal(Number(item.date.slice(0,4)),frame.year)
      appeared.add(item.id)
    }
    assert.equal(frame.total,appeared.size)
    assert.equal(frame.edgeCount,history.relations.filter(e=>appeared.has(e.from)&&appeared.has(e.to)).length)
    for(const e of frame.edges){
      assert(appeared.has(e.from)&&appeared.has(e.to))
      assert([e.from,e.to].some(id=>graph.byId.get(id).date.startsWith(String(frame.year))))
    }
    for(const y of frame.prior.keys())assert(y<frame.year)
  }
  assert.equal(appeared.size,history.nodes.length)
})

test('挑战与文章中的实验一致，所有历史解读都有入口，题目和档位可用',()=>{
  const all=new Set()
  for(const t of tasks){
    assert(t.hint&&t.question&&t.steps[t.answer]&&t.articles.length)
    assert.equal(t.steps.filter(s=>s.value===t.steps[t.answer].value).length,1)
    assert.deepEqual(t.steps,calculator(t.key).steps)
    for(const id of t.articles){
      assert(!all.has(id))
      all.add(id)
      assert.equal(calculator(id.slice(8)),calculator(t.key))
      assert(read(graph.byId.get(id).href).includes('view=challenge&amp;id='+id+'"'))
    }
  }
  assert.deepEqual(all,new Set(history.nodes.map(n=>n.id)))
  assert.equal(tasks.length,new Set(tasks.map(t=>t.question)).size)
})

test('最低档与最高档题目在计算边界的两侧均能得出正确判断',()=>{
  const check=(key,valid,which='min')=>{
    const t=tasks.find(lab=>lab.key===key)
    const candidates=t.steps.filter(s=>valid(s.bars.map(b=>parseFloat(b[2]))))
    assert(candidates.length,key)
    assert.equal(t.steps[t.answer],which==='min'?candidates[0]:candidates.at(-1),key)
  }
  check('backprop-1986',([p])=>p<10)
  check('transformer-2017',([cat])=>cat>50)
  check('ulmfit-2018',([on,off])=>on>off)
  check('transformer-xl-2019',([,available])=>available>=1024,'max')
  check('megatron-lm',([,time])=>time<=30)
  check('zero-memory',([,gb])=>gb<=2)
  check('realm-2020',([,recall])=>recall===100)
  check('realtoxicityprompts-2020',([,p])=>p>50)
  check('codex-2021',([p])=>p>90)
  check('gsm8k-2021',([,p])=>p>50)
  check('red-team-lm',([a,b])=>a<=3&&b<=3)
  check('opt',([,gb])=>gb<=44)
  check('flashattention',([,size])=>size<=1024,'max')
  check('react',([,p])=>p>=50,'max')
  check('speculative',([,accepted])=>accepted>=3)
  check('gpt-live-1-2',([hit])=>hit===100)
  check('anthropic-agent-teams',([,,time])=>time<=80)
  check('skydive-x',([,redo])=>redo<=4,'max')
  check('tree-of-thoughts',([,p])=>p>=90)
  check('vllm',([,capacity])=>capacity===32)
  check('rl-capacity',([a,b])=>b>a)
})

test('每日三题按本地日期轮换，答错可重新验证，保留尝试次数',()=>{
  const day=engine.dayNumber(new Date(2026,11,18,23,59))
  const next=engine.dayNumber(new Date(2026,11,19,0,0))
  assert.equal(next,day+1)
  const picks=engine.daily(tasks,day)
  assert.equal(new Set(picks).size,3)
  assert(engine.daily(tasks,next).every(t=>!picks.includes(t)))
  assert.equal(engine.daily([],day).length,0)
  assert.equal(engine.daily(tasks.slice(0,2),day).length,2)
  const miss=engine.grade(null,false,day)
  assert(!miss.correct)
  const solved=engine.grade(miss,true,next)
  assert(solved.correct&&solved.day===next)
  assert.equal(solved.errors,1)
  assert.equal(solved.attempts,2)
})
