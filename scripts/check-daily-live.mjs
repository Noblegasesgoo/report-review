import assert from 'node:assert/strict'
import {setTimeout as delay} from 'node:timers/promises'
import {daily} from './daily.mjs'
import {checkTrendIssue} from './trends.mjs'
import {firstRequiredIssue} from './depth.mjs'

const day=process.argv[2]
const rows=daily.filter(row=>row.issue===day)
assert.equal(rows.length,9,'未找到完整的指定期次')
const base='https://noblegasesgoo.github.io/report-review/'
async function read(path){
  const res=await fetch(base+path+'?check='+Date.now(),{redirect:'error',signal:AbortSignal.timeout(15000)})
  assert.equal(res.status,200,path+' HTTP '+res.status)
  return res.text()
}
async function verify(){
  const [html,trendIndex]=await Promise.all([read('daily/'),read('trends/data.js')])
  checkTrendIssue(trendIndex,day,rows)
  const section=html.split(`<section id="d${day}">`)[1]?.split('</section>')[0]
  assert(section,'公开目录尚未包含 '+day)
  assert.equal((section.match(/<article>/g)||[]).length,9,'公开目录应有 9 条')
  for(const row of rows)assert(section.includes(`href="../history/${row.slug}/index.html"`),row.slug+' 未进入当期目录')
  await Promise.all(rows.map(async row=>{
    const page=await read('history/'+row.slug+'/')
    if(day>=firstRequiredIssue)assert(Number(page.match(/data-depth="(\d+)"/)?.[1])>=7200,row.slug+' 缺少长文')
    assert(page.includes(`href="../../daily/index.html#d${day}"`),row.slug+' 收录日期不符')
    for(const id of ['method','experiment','evidence','limits','related','dial'])
      assert(page.includes(`id="${id}"`),row.slug+' 缺少 '+id)
  }))
}
for(let attempt=1;attempt<=6;attempt++){
  try{
    await verify()
    console.log(day+' 已上线，三类各 3 篇，9 个解读页面及交互实验可访问，趋势索引已同步。')
    break
  }catch(error){
    if(attempt===6)throw error
    console.warn('等待 Pages 同步 · '+error.message)
    await delay(10000)
  }
}
