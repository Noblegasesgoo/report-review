// Acts only on public article IDs known to the trusted checkout. No checkout of inbox code.
import {execFileSync} from 'node:child_process'
import {existsSync,mkdirSync,readFileSync,writeFileSync,appendFileSync} from 'node:fs'
import {dirname} from 'node:path'
import assert from 'node:assert/strict'
import {depthPath,firstRequiredIssue,limit,validateDepth} from './depth.mjs'
import {getHistory} from './history.mjs'
import {daily} from './daily.mjs'

const repo='Noblegasesgoo/report-review'
function api(path){
  return execFileSync('gh',['api','-H','Accept: application/vnd.github.raw+json','repos/'+repo+'/'+path],
    {encoding:'utf8',maxBuffer:limit})
}
export function importSet(ids,articles,fetchJSON,folder='.',dailyBatch=false){
  assert(Array.isArray(ids)&&ids.length>0&&ids.length<=(dailyBatch?9:3)&&new Set(ids).size===ids.length,'交稿数量或重复编号错误')
  const files=[],seen=new Map()
  for(const id of ids){
    const path=depthPath(id)
    const a=articles.find(item=>item.id===id)
    assert(a&&id!=='reports/kimi-k3','未知或保留编号 '+id)
    if(existsSync(folder+'/'+path))continue
    const doc=fetchJSON(path)
    validateDepth(a,doc,seen)
    const json=JSON.stringify(doc,null,2)+'\n'
    assert(Buffer.byteLength(json)<limit,'超过长文大小限制')
    files.push({path,json})
  }
  // Validate the whole submission before writing any article.
  for(const {path,json} of files){
    mkdirSync(dirname(folder+'/'+path),{recursive:true})
    writeFileSync(folder+'/'+path,json,{flag:'wx'})
  }
  return files.map(f=>f.path)
}
if(import.meta.main){
  const [mode,value,...extra]=process.argv.slice(2)
  assert(['daily','backfill','initial'].includes(mode))
  const dailyBatch=mode==='daily'
  const archive=JSON.parse(readFileSync('content/archive.json','utf8'))
  const {nodes}=getHistory('.',archive,daily)
  const articles=nodes.concat(archive.articles)
  const ref=mode==='backfill'?value:JSON.parse(api('git/ref/heads/codex/daily-inbox')).object.sha
  assert(/^[a-f0-9]{40}$/.test(ref),'无效的收件版本')
  const read=path=>JSON.parse(api('contents/'+path+'?ref='+ref))
  const ids=mode==='initial'?[value,...extra]:dailyBatch?nodes.filter(n=>n.issue===value).map(n=>n.id):read('content/depth-ready.json')
  if(dailyBatch){
    assert.equal(ids.length,9)
    if(value<firstRequiredIssue)process.exit(0)
  }
  const paths=importSet(ids,articles,read,'.',dailyBatch)
  console.log('已校验长文',paths)
  if(process.env.GITHUB_OUTPUT)appendFileSync(process.env.GITHUB_OUTPUT,'added='+paths.length+'\n')
}
