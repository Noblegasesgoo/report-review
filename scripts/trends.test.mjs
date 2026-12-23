import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {trendData,checkTrendIssue} from './trends.mjs'
import {daily} from './daily.mjs'

const read=name=>readFileSync(new URL('../dist/'+name,import.meta.url),'utf8')
const window={}
for(const name of ['trends/engine','trends/scenarios','trends/data','assets/catalog','radar/data']){
  runInNewContext(read(name+'.js'),{window})
}
const {TrendEngine:E,IndustryScenarios:cases,TREND_DATA:data,REVIEWS:catalog,RADAR}=window
const rows=data.rows.map(r=>({...r,group:E.classify(r)}))
const all=rows.filter(r=>r.type!=='radar')

test('趋势索引从公开数据重建，同一 X 原帖和论文版本只计一次',()=>{
  assert.equal(data.issued,catalog.filter(a=>a.issue).map(a=>a.issue).sort().at(-1))
  const rebuilt=trendData(catalog,RADAR.items,data.issued)
  assert.equal(data.rows.length,rebuilt.rows.length)
  for(const [i,row] of data.rows.entries())assert.equal(JSON.stringify(row),JSON.stringify(rebuilt.rows[i]))
  assert(all.every(r=>r.href===r.id+'/index.html'))
  assert.equal(all.length,catalog.length)
  const sample=trendData([
    {id:'a',source:'https://x.com/a/status/100',date:'2026-01-01'},
    {id:'b',source:'https://arxiv.org/abs/2612.10001',date:'2026-01-02'}
  ],[
    {url:'https://twitter.com/b/status/100?utm_medium=feed'},
    {url:'https://arxiv.org/pdf/2612.10001v2.pdf'},
    {url:'https://example.org/next',date:'2026-01-03'}
  ])
  assert.deepEqual(sample.rows.map(r=>r.id||r.type),['radar','b','a'])
  assert.throws(()=>trendData([],[{url:'javascript:open()'}]))
})

test('每日发布核对趋势索引的期次、来源和原文日期',()=>{
  const script=read('trends/data.js')
  for(const row of daily)checkTrendIssue(script,row.issue,[row])
  const row=daily.at(-1)
  assert.throws(()=>checkTrendIssue(script,'9999-01-01',[row]),/尚未更新/)
  for(const key of ['slug','source','date'])
    assert.throws(()=>checkTrendIssue(script,row.issue,[{...row,[key]:'missing'}]),/尚未同步/)
  assert.throws(()=>checkTrendIssue('untrusted()',row.issue,[row]),/格式错误/)
})

test('季度跨年、原始时间精度、来源过滤、无样本与零占比',()=>{
  const fixtures=[
    {date:'2025-12-31',type:'papers',group:'agents'},
    {date:'2026-01',type:'x',group:'trust'},
    {date:'2026',type:'papers',group:'memory'},
    {date:'2026-02-03',type:'radar',group:'trust'},
    {date:'2026-03-01',type:'papers',group:'other'}
  ]
  const end=E.period('2026-03-31',4)
  assert.equal(E.periodName(end-1,4),'2025 Q4')
  assert.equal(E.periodName(E.period('2026-01',12)-1,12),'2025-12')
  const {cols,other}=E.series(fixtures,4,'all',end)
  assert.equal(other.length,1)
  assert.equal(E.measure(cols[4],'trust').percent,null)
  assert.equal(E.measure(cols[5],'trust').percent,0)
  assert.equal(E.measure(cols[6],'trust').percent,100)
  assert.equal(E.series(fixtures,4,'expanded',end).cols[6].rows.length,2)
  assert.equal(E.series(fixtures,4,'papers',end).cols[6].rows.length,0)
  assert.equal(E.series(fixtures,1,'all',2026).cols[6].rows.length,2)
})

test('所有主题合计等于各期样本，线索只能指向当前筛选的资料',()=>{
  for(const scale of [1,4,12])for(const scope of ['all','research','papers','reports','x','posts','expanded']){
    const {cols}=E.series(rows,scale,scope,E.period(rows[0].date,scale))
    for(const [i,c] of cols.entries()){
      assert.equal(new Set(Object.values(c.groups).flat()).size,c.rows.length)
      if(scope==='research'){
        const expected=rows.filter(a=>['papers','reports'].includes(a.type)&&a.group!=='other'&&E.period(a.date,scale)===c.key)
        assert.deepEqual([...c.rows],[...expected])
      }
      if(!i)continue
      for(const k of Object.keys(E.themes)){
        const signals=E.signals(c.groups[k],cols[i-1].groups[k],k)
        for(const s of signals){
          assert(s.rows.length>=2&&s.rows.every(row=>c.groups[k].includes(row)))
          assert(s.prior<=cols[i-1].groups[k].length)
        }
      }
    }
  }
})

test('六组预演有可追溯解读，极值参数下所有月份均有有效数值',()=>{
  assert.deepEqual(Object.keys(E.themes).sort(),Object.keys(cases).sort())
  for(const model of Object.values(cases)){
    assert(model.evidence.length>=2)
    for(const [slug,note] of model.evidence){
      const article=all.find(a=>a.id==='history/'+slug)
      assert(note&&article?.source&&read(article.href).includes('id="evidence"'),slug)
    }
    for(const m of [6,12,24])for(let mask=0;mask<8;mask++){
      const params=model.controls.map((c,i)=>c[(mask&(1<<i))?3:2])
      const {points,delta}=E.project(model,params,m)
      assert.equal(points.length,m+1)
      assert(Number.isFinite(delta)&&points.every(pair=>pair.length===2&&pair.every(n=>Number.isFinite(n)&&n>=0)))
    }
  }
})

test('预演使用约定的基线和首次反转月份，平局不等于反转',()=>{
  const plan=E.project(cases.agents,[2,5,250],12)
  assert.equal(plan.points[0][0],1457)
  assert.equal(plan.crossing,8)
  assert.equal(plan.delta.toFixed(2),'-191.54')
  assert.equal(E.project(cases.agents,[0,0,654],12).crossing,-1)
  assert.equal(E.project(cases.trust,[2.5,0,0],6).delta,0)
  assert.equal(E.project(cases.compute,[30,18,12],12).delta,0)
  assert.equal(cases.vision.at(0,[0,0,80])[0].toFixed(1),'45.8')
  assert.equal(cases.training.at(0,[4,5,2])[0],23.35)
  assert.equal(E.project(cases.memory,[1000,100,600],12).crossing,7)
})
