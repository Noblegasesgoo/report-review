import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {runInNewContext} from 'node:vm'
import {depthPath,loadDepth,validateDepth} from './depth.mjs'
import {withDepth} from './depth-page.mjs'
import {importSet} from './import-depth.mjs'

const article={id:'history/fixture',source:'https://example.org/work',issue:'2026-12-24'}
function document(seed=1,id=article.id){
  // Synthetic validator input only. Do not commit text fixtures to content/.
  const text=()=>Array.from({length:370},()=>{
    seed=(seed*48271)%2147483647
    return String.fromCharCode(0x4e00+seed%20000)
  }).join('')
  const chapters=Array.from({length:10},(_,i)=>({
    title:'章节 '+i,parts:[0,1].map(j=>({
      title:'小节 '+i+' / '+j,where:'原文第 '+i+' 节',url:article.source,body:text(),
      demo:(!j&&i<6)?{title:'参数 '+i,steps:[['甲','小'],['乙','中'],['丙','大']],
        chart:{label:'长度',unit:'米',values:[1,2,3]}}:undefined
    }))
  }))
  return {id,chapters}
}
test('全站队列覆盖全部在架文章，所有已完成稿件均在正文中展示',()=>{
  const read=file=>readFileSync(new URL('../dist/'+file,import.meta.url),'utf8')
  const {reference,pending,done}=JSON.parse(read('daily/depth.json'))
  const articles=JSON.parse(read('daily/sources.json'))
  assert.deepEqual([reference,...pending.map(a=>a.id),...done.map(a=>a.id)].sort(),articles.map(a=>a.id).sort())
  for(const a of done){
    const page=read(a.id+'/index.html')
    assert(page.includes('data-depth="'+a.han+'"'))
    assert.equal(page.split('class="dp-source"').length-1,a.parts)
    assert.equal(page.split('class="dp-demo"').length-1,a.demos)
    assert.equal(page.split('class="dp-chapter"').length-1,a.chapters)
    assert(page.includes('assets/depth.js'))
    assert(read('daily/index.html').includes('href="../'+a.id+'/index.html"'))
  }
})

test('按小节正文计字，缺少图表、实质内容、出处、独立推演均中止发布',()=>{
  const doc=document(),entry=doc.chapters[0].parts[0]
  assert.deepEqual(validateDepth(article,doc),{chapters:10,parts:20,han:7400,demos:6,charts:6})
  const bad=(edit,error)=>{
    const copy=structuredClone(doc)
    edit(copy.chapters[0].parts[0],copy)
    assert.throws(()=>validateDepth(article,copy),error)
  }
  bad(p=>p.body=p.body.slice(0,165),/7200/)
  bad(p=>p.body='摘要'.repeat(990),/重复填充/)
  bad(p=>p.body=doc.chapters[1].parts[0].body+'少量改写',/高度雷同/)
  bad(p=>p.url='javascript:alert(1)',/HTTPS/)
  bad(p=>p.where='',/定位/)
  bad(p=>p.demo.chart.values[1]=-1,/非负值/)
  bad(p=>p.visual={type:'mix',names:['A','B'],rows:[[1,-3],[2,3]],unit:'分',label:'权重'},/图解/)
  bad(p=>p.visual={type:'overlap',names:['A','B'],rows:[[1,0,1],[1,1]]},/图解/)
  bad(p=>p.demo.steps[0]=p.demo.steps[2],/重复/)
  bad(p=>delete p.demo,/6 组/)
  bad((_,d)=>d.chapters.pop(),/10 章/)
  bad((_,d)=>d.chapters.forEach(c=>delete c.parts[0].demo?.chart),/两组/)
  const seen=new Map()
  validateDepth(article,doc,seen)
  assert.throws(()=>validateDepth(article,doc,seen),/重复段落/)
  entry.title='<b>题目</b> & $&'
  entry.formula='1 < 2'
  const page=withDepth('<head></head><div class="chapters"></div><section id="experiment"></section>',{doc,stats:validateDepth(article,doc)},true)
  assert(page.includes('&lt;b&gt;题目&lt;/b&gt; &amp; $&')&&page.includes('1 &lt; 2'))
  assert(page.indexOf('data-depth=')<page.indexOf('id="experiment"'))
  assert(page.includes('id="depth-10"')&&page.includes('href="#depth-10"'))
  const old=withDepth('<head></head><header></header><main><h2 id="old"></h2></main>',{doc,stats:validateDepth(article,doc)})
  assert(old.includes('id="old"')&&old.includes('class="dp-jump"')&&old.includes('id="deep-reading"'))
})

test('缺稿阻止新日报，旧文可增量提交，一批最多三篇，整批验证后写入且不覆盖',t=>{
  const root=mkdtempSync(join(tmpdir(),'rr-depth-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const second={...article,id:'history/other'}
  const list=[article,second]
  assert.throws(()=>loadDepth(root,list),/新一期缺少/)
  assert.equal(loadDepth(root,[{...article,issue:'2026-12-23'}]).index.pending.length,1)
  const run=(ids,f)=>importSet(ids,list,f,root)
  assert.throws(()=>run(['history/../../x'],document),/编号/)
  assert.throws(()=>run([article.id,article.id],document),/重复/)
  assert.throws(()=>run(['a','b','c','d'],document),/数量/)
  assert.throws(()=>run([article.id,second.id],()=>document()),/不一致/)
  assert(!existsSync(join(root,depthPath(article.id))))
  assert.equal(run([article.id],()=>document()).length,1)
  assert.equal(run([article.id],()=>assert.fail('不应覆盖已发布稿件')).length,0)
  assert.equal(run([second.id],()=>document(42,second.id)).length,1)
  assert.equal(loadDepth(root,list).index.pending.length,0)
})

function renderFigure(slug,type){
  const read=file=>readFileSync(new URL('../dist/'+file,import.meta.url),'utf8')
  const page=read('history/'+slug+'/index.html')
  const figure=Array.from(page.matchAll(/data-figure="([^"]+)"/g),m=>m[1].replaceAll('&quot;','"'))
    .find(s=>JSON.parse(s).type===type)
  assert(figure,slug)
  const nodes=[]
  function createElement(tag){
    const node={tag,style:{setProperty(){}},append(){},setAttribute(k,v){this[k]=v},
      get valueAsNumber(){return Number(this.value)}}
    nodes.push(node)
    return node
  }
  const box={dataset:{figure},hidden:true,append(){}}
  runInNewContext(read('assets/depth.js'),{document:{
    createElement,createElementNS:(_,tag)=>createElement(tag),
    querySelectorAll:selector=>selector==='.dp-figure'?[box]:[]
  }})
  assert.equal(box.hidden,false)
  return {
    text:()=>nodes.map(n=>n.textContent).join(' '),
    buttons:nodes.filter(n=>n.tag==='button'),
    input:nodes.find(n=>n.tag==='input')
  }
}

test('七张矩阵按列的实际含义读数，点击和重置后同步更新',()=>{
  for(const [slug,item,initial,cell,changed] of [
    ['claude-rust-shadow-replay','工单',/新增匹配 1 张.*两次都不匹配 2 张/,2,/新增匹配 0 张/],
    ['codex-approval-reviewer','审批卡',/纠正 1 张.*两版都判错 1 张/,4,/新增误判 1 张/],
    ['rsibench-harness','错表',/2 \+ 3 − 1 = 4 份.*漏检 0 份/,6,/漏检 1 份/],
    ['game-agent-requirements','要求',/保留率为 2\/3.*疑似回归比例为 1\/3/,7,/保留率为 3\/3.*疑似回归比例为 0\/2/],
    ['deeprsi-v11-rule-audit','棋题',/完整解出 1 道.*完整解出 2 道/,5,/新解出 0 道/],
    ['sglang-h200-first-token','数学题',/翻转 3 道.*净变化.*为 1 道/,3,/翻转 2 道.*净变化.*为 0 道/],
    ['myned-voice-turn-benchmark','录音',/= 5 段.*配成 3 组/,0,/= 5 段.*配成 2 组/]
  ]){
    const {text,buttons}=renderFigure(slug,'overlap')
    const before=text()
    assert.doesNotMatch(before,/程序|测试|过关/)
    assert.match(before,initial)
    const button=buttons[cell],pressed=button['aria-pressed']
    assert(button['aria-label'].includes(item))
    button.onclick()
    assert.notEqual(button['aria-pressed'],pressed)
    assert.match(text(),changed)
    buttons.at(-1).onclick()
    assert.equal(text(),before)
  }
  const {buttons,text}=renderFigure('game-agent-requirements','overlap')
  for(const i of [0,1,2,7,10,11])buttons[i].onclick()
  assert.match(text(),/无适用样本.*无适用样本/)
  assert.doesNotMatch(text(),/NaN|Infinity|\/0/)
})

test('占比图按原文算例显示对应指标和百分点差，保留交点与重置',()=>{
  for(const [slug,x,metric,values] of [
    ['gemini-simulation-timing',2,'全程节时率',/全程节时率 1\.08%.*全程节时率 2%.*高出 0\.92 个百分点.*上限/],
    ['claude-rust-shadow-replay',75,'输入匹配率',/25%.*100%.*高出 75 个百分点/],
    ['codex-approval-reviewer',10,'全部动作的有效批准率',/99\.91%.*99%.*高出 0\.91 个百分点/],
    ['kvbits-shared-cache',25,'总正确率',/87\.5%.*85%.*高出 2\.5 个百分点/]
  ]){
    const {text,input,buttons}=renderFigure(slug,'mix')
    const before=text()
    input.value=x
    input.oninput()
    assert.equal(input['aria-valuetext'],x+'%')
    assert(text().includes(metric))
    assert.match(text(),values)
    if(slug!=='kvbits-shared-cache')assert.doesNotMatch(text(),/题目|正确率|得分/)
    buttons.find(b=>b.textContent==='查看交点').onclick()
    assert.match(text(),/相交/)
    buttons.at(-1).onclick()
    assert.equal(text(),before)
  }
})
