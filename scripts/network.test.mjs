import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'

const script = new vm.Script(readFileSync(new URL('../frontend/assets/network.js',import.meta.url),'utf8'))
function graph(reviews,relations=[],items=[]) {
  const window={REVIEWS:reviews,ARCHIVE_RELATIONS:relations,RADAR:{items}}
  script.runInNewContext({window,URL})
  return structuredClone(window.ARCHIVE_GRAPH)
}
const record = (id,fields={})=>({id,type:id.split('/')[0],title:id,topic:'LLM 智能体',
  tags:['智能体'],href:id+'/index.html',...fields})
const paper=record('papers/a',{arxiv:'2501.12345'})
const post=record('x/b',{source:'https://x.com/author/status/12345678'})
const relation={from:paper.id,to:post.id,kind:'方法对比',reason:'比较两套代理的执行策略。'}

test('Archive takes precedence over radar revisions, renamed X links and tracking URLs',()=>{
  const blog=record('news/item',{source:'https://example.com/report/'})
  const {nodes,edges}=graph([paper,post,blog],[relation],[
    {url:'https://arxiv.org/pdf/2501.12345v3.pdf'},
    {url:'https://twitter.com/previous/status/12345678?s=20',article:'https://example.org/blog'},
    {url:'https://example.com/report?utm_source=a#summary'}
  ])
  assert.equal(nodes.length,3)
  assert(nodes.every(n=>n.scope==='archive'))
  assert.equal(nodes[0].source,'https://arxiv.org/abs/2501.12345')
  assert.equal(nodes[1].source,post.source)
  assert.equal(nodes[1].article,'https://example.org/blog')
  assert.equal(nodes[1].href,post.href)
  assert.deepEqual(edges[0],{...relation,inferred:false})
})
test('Preserve every archived review, ignore repeated edges and keep isolated entries',()=>{
  const alias=record('papers/alias',{source:'https://arxiv.org/abs/2501.12345v1'})
  const other=record('reports/misc',{topic:'其他研究',tags:[]})
  const {nodes,edges}=graph([paper,post,alias,other],[
    {...relation,from:alias.id},relation,{...relation,from:post.id,to:paper.id},
    {...relation,to:paper.id},{...relation,to:'unknown'}
  ])
  assert.equal(nodes.length,4)
  assert.deepEqual(edges,[{...relation,from:alias.id,inferred:false},{...relation,inferred:false}])
})
test('New paper can connect to a paper and an X post without displacing editorial evidence',()=>{
  const added=record('papers/added',{tags:['智能体','长程规划']})
  const {edges}=graph([added,paper,post],[relation])
  assert.equal(edges.length,3)
  assert.deepEqual(new Set(edges.filter(e=>e.inferred).map(e=>e.to)),new Set([paper.id,post.id]))
  assert(edges.slice(1).every(e=>e.reason.includes('智能体') && e.kind==='共同标签'))
})
test('Stable candidate IDs, safe links and no spurious relations from reading prompts',()=>{
  const items=[
    {url:'https://arxiv.org/abs/2612.12345v2',title:'Agent Planning',topic:'LLM 智能体'},
    {url:'https://x.com/name/status/8888',title:'AI Agents'},
    {url:'https://example.com/other',title:'Other',topic:'其他研究',guide:'智能体'},
    {url:'javascript:alert(1)'},{url:'https://login@evil.invalid/'}
  ]
  const {nodes,edges}=graph([paper,post],[relation],items)
  const ids=g=>g.nodes.map(n=>n.id).sort()
  assert.deepEqual(ids({nodes}),ids(graph([paper,post],[relation],items.reverse())))
  assert.equal(nodes.length,5)
  assert.equal(nodes[2].id,'radar/ax-2612.12345')
  assert.equal(nodes[2].type,'papers')
  assert.equal(nodes[3].id,'radar/x-8888')
  assert.equal(nodes[3].type,'x')
  assert.match(nodes[4].id,/^radar\/web-/)
  assert(!edges.some(e=>e.from===nodes[4].id||e.to===nodes[4].id))
  assert(edges.slice(1).every(e=>e.inferred && !e.to.startsWith('radar/')))
})
test('Shared topics alone form a sparse graph, not a clique',()=>{
  const reviews=Array.from({length:32},(_,i)=>record('papers/'+i,{tags:[]}))
  const {edges}=graph(reviews)
  assert(edges.length>0 && edges.length<=reviews.length*2)
  assert(edges.every(e=>e.kind==='同一方向' && e.inferred && e.reason.includes('LLM 智能体')))
})
