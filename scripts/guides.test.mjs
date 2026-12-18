import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {runInNewContext} from 'node:vm'
import {readGuides} from './guides.mjs'
import {calculator} from './calculators.mjs'

const read=file=>readFileSync(new URL('../dist/'+file,import.meta.url),'utf8')
const {nodes,relations}=JSON.parse(read('history/sources.json'))
const context={window:{},URL}
for(const name of ['catalog','history','network']) runInNewContext(read('assets/'+name+'.js'),context)
const {REVIEWS,ARCHIVE_GRAPH}=context.window
const articles=new Map(REVIEWS.map(a=>[a.id,a]))
const esc=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')

test('每份史料都有完整解读，目录、时间线、下载和图谱指向同一页',()=>{
  const home=read('index.html'), timeline=read('history/index.html'), csv=read('history/sources.csv')
  const scenarios=new Set()
  for(const n of nodes){
    const a=articles.get(n.id)
    assert(a.history&&a.evidence&&a.focus,n.id)
    assert.equal(a.original,n.title)
    assert.equal(a.title,n.question)
    assert.equal(a.source,n.source)
    assert.equal(a.href,n.reviewHref)
    assert.equal(a.date,n.date)
    assert(!scenarios.has(a.focus),n.id)
    scenarios.add(a.focus)
    assert(home.includes('href="'+a.href+'"'),a.id)
    assert(timeline.includes('href="../'+a.href+'"'),a.id)
    assert(csv.includes('/report-review/'+a.href+'"'),a.id)
    const matches=ARCHIVE_GRAPH.nodes.filter(g=>g.id===a.id)
    assert.equal(matches.length,1)
    assert.equal(matches[0].scope,'history')
    assert.equal(matches[0].reviewHref,a.href)
    assert.equal(matches[0].href,n.href)
    const html=read(a.href)
    for(const section of ['method','experiment','evidence','limits','related']){
      assert(html.includes('<section id="'+section+'">'),a.id+' '+section)
    }
    for(const value of [...a.brief,a.focus,a.evidence,n.title,n.source]){
      assert(html.includes(esc(value)),a.id+' '+value)
    }
    assert(html.includes('href="../../topology/index.html#'+n.id+'"'))
    assert.equal((html.match(/<div id="outcome-[01]">/g)||[]).length,2)
    assert(!/%%\w+%%/.test(html))
    for(const {from,to,reason} of relations){
      if(from!==a.id&&to!==a.id)continue
      const other=articles.get(from===a.id?to:from)
      assert(html.includes('href="../../'+other.href+'"')&&html.includes(esc(reason)),a.id)
      if(a.type==='papers'&&other.type==='papers'){
        assert(html.includes('compare/index.html?a='+a.id+'&amp;b='+other.id+'"'),a.id)
      }
    }
  }
})

test('逐页检查实验数据，滑杆各挡位的文字、单位和条长均可渲染',()=>{
  for(const node of nodes){
    const id=node.id.slice(8)
    const lab=calculator(id)
    const html=read(node.reviewHref)
    assert(html.includes('id="dial" type="range"'),id)
    const data=html.match(/<script type="application\/json" id="values">([^<]+)<\/script>/)
    assert(data,id)
    const steps=JSON.parse(data[1])
    assert.deepEqual(steps,lab.steps)
    assert(steps.length>1 && steps[lab.initial],id)
    assert.notDeepEqual(steps[0].bars,steps.at(-1).bars,id)
    for(const {value,bars,text} of steps){
      assert(value&&text&&bars.length>=2&&bars.length===steps[0].bars.length,id)
      assert(!/NaN|Infinity|undefined/.test(JSON.stringify([text,bars])),id)
      for(const [label,width,number] of bars){
        assert(label&&number&&Number.isFinite(width)&&width>=0&&width<=100,id+' '+width)
      }
    }
  }
})

test('注意力权重、专家激活、分页和检索计算使用示例约定',()=>{
  const at=(id,x)=>calculator(id).steps.find(s=>s.value===x).bars
  assert(Math.abs(at('transformer-2017','2').reduce((sum,b)=>sum+b[1],0)-100)<1e-8)
  assert.equal(at('mixtral','2 / 8')[1][2],'40 万')
  assert.equal(at('vllm','17')[1][2],'24')
  assert.deepEqual(at('rag-2020','4').map(b=>b[2]),['50%','66.67%'])
  assert.equal(at('flashattention','64')[1][2],'4096')
  assert.equal(at('self-consistency','4')[1][2],'5 票')
})

test('缺少解读、错位、重复或无效的选项都会中止构建',t=>{
  const folder=mkdtempSync(join(tmpdir(),'rr-guides-'))
  t.after(()=>rmSync(folder,{recursive:true,force:true}))
  const dir=join(folder,'content/guides')
  mkdirSync(dir,{recursive:true})
  const row=['问题？','方法','证据','边界','例子','左','左侧结果','右','右侧结果']
  const input=[{id:'history/a',title:'原始标题',summary:'摘要',topic:'示意'}]
  const put=(name,rows)=>writeFileSync(join(dir,name+'.json'),JSON.stringify(rows))
  assert.throws(()=>readGuides(folder,input),/缺少逐篇解读/)
  put('first',{a:row.slice(1)})
  assert.throws(()=>readGuides(folder,input),/九个字段/)
  put('first',{a:row.with(7,'左')})
  assert.throws(()=>readGuides(folder,input),/两种不同/)
  put('first',{a:row})
  assert.throws(()=>readGuides(folder,[]),/找不到对应史料/)
  assert.equal(readGuides(folder,input)[0].article.title,row[0])
  put('second',{a:row})
  assert.throws(()=>readGuides(folder,input),/重复解读/)
})
