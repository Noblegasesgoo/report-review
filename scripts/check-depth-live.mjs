import {readFileSync} from 'node:fs'
import {setTimeout as delay} from 'node:timers/promises'
import assert from 'node:assert/strict'
import {depthPath} from './depth.mjs'

const files=process.argv.slice(2)
assert(files.length)
const base='https://noblegasesgoo.github.io/report-review/'
async function read(path){
  const res=await fetch(base+path+'?verify='+Date.now(),{redirect:'error',signal:AbortSignal.timeout(15000)})
  assert.equal(res.status,200,path)
  return res.text()
}
async function verify(){
  const {done}=JSON.parse(await read('daily/depth.json'))
  await Promise.all(files.map(async path=>{
    const {id,chapters}=JSON.parse(readFileSync(path,'utf8'))
    assert.equal(path,depthPath(id))
    const report=done.find(d=>d.id===id)
    assert(report&&report.han>=7200,id+' 目录尚未更新')
    const page=await read(id+'/')
    assert(page.includes('data-depth="'+report.han+'"'),id+' 正文尚未更新')
    assert.equal(page.split('class="dp-chapter"').length-1,chapters.length)
    assert.equal(page.split('class="dp-demo"').length-1,report.demos)
    assert.equal(page.split('class="dp-source"').length-1,report.parts)
    console.log(id,report.han,'字',report.demos,'组推演')
  }))
}
for(let i=0;i<6;i++){
  try{await verify();break}
  catch(err){if(i===5)throw err;await delay(10000)}
}
