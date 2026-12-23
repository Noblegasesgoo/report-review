// Acts only on article IDs validated by the trusted checkout. Never check out inbox code.
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {appendFileSync,closeSync,existsSync,mkdirSync,openSync,readFileSync,unlinkSync,writeFileSync} from 'node:fs'
import {dirname,join} from 'node:path'
import assert from 'node:assert/strict'
import {depthPath,firstRequiredIssue,limit,validateDepth} from './depth.mjs'
import {getHistory} from './history.mjs'
import {readDaily,validateIssue} from './daily.mjs'

const repo='Noblegasesgoo/report-review'
const issueLimit=256*1024
const checks=['clarity','evidence','interactive','independent']
const exact=(obj,keys)=>obj&&typeof obj==='object'&&!Array.isArray(obj)&&
  Object.keys(obj).length===keys.length&&keys.every(key=>Object.hasOwn(obj,key))
const blob=bytes=>createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex')
function api(path,maxBuffer=limit){
  return execFileSync('gh',['api','-H','Accept: application/vnd.github.raw+json','repos/'+repo+'/'+path],{maxBuffer})
}

function parseJSON(bytes){
  let text,data,members=0
  try{
    // Preserve a BOM so JSON.parse rejects it, just like the downstream readers.
    text=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes)
    data=JSON.parse(text,(_,v)=>{
      if(v&&typeof v==='object'&&!Array.isArray(v))members+=Object.keys(v).length
      return v
    })
  }catch{throw Error('收件文件须为无 BOM 的 UTF-8 JSON')}
  // In valid JSON each colon outside a string introduces one member. JSON.parse
  // drops earlier duplicate keys, including differently escaped spellings.
  const separators=text.replace(/"(?:[^"\\]|\\.)*"/g,'').match(/:/g)
  assert.equal(separators?.length??0,members,'JSON 中有重复字段或重复编号')
  return data
}

function prepareSet(ids,articles,read,folder,passed){
  assert(Array.isArray(ids)&&(passed?ids.length===9:ids.length>0&&ids.length<=3)&&new Set(ids).size===ids.length,'交稿数量或重复编号错误')
  const files=[],seen=new Map()
  for(const id of ids){
    const path=depthPath(id)
    const a=articles.find(item=>item.id===id)
    assert(a&&id!=='reports/kimi-k3','未知或保留编号 '+id)
    if(existsSync(join(folder,path))){
      assert(!passed,'新日报与已有长文冲突 '+id)
      continue
    }
    const input=read(path)
    if(passed)assert(passed[id].blob===blob(input),'长文版本与验收不一致 '+id)
    const doc=passed?parseJSON(input):input
    validateDepth(a,doc,seen)
    const json=JSON.stringify(doc,null,2)+'\n'
    assert(Buffer.byteLength(json)<limit,'超过长文大小限制')
    files.push({path,bytes:passed?input:json})
  }
  return files
}

// Only create files after every check has passed. Never replace an existing file.
function writeSet(files,folder){
  const added=[]
  try{
    for(const {path,bytes} of files){
      const target=join(folder,path)
      mkdirSync(dirname(target),{recursive:true})
      const fd=openSync(target,'wx')
      added.push(path)
      try{writeFileSync(fd,bytes)}finally{closeSync(fd)}
    }
  }catch(error){
    for(const path of added)unlinkSync(join(folder,path))
    throw error
  }
  return added
}

export function importSet(ids,articles,fetchJSON,folder='.'){
  const files=prepareSet(ids,articles,fetchJSON,folder)
  return writeSet(files,folder)
}

function inboxRef(request,env){
  // A workflow_run must stay on its triggering push even if the branch moves.
  const sha=env.GITHUB_EVENT_NAME==='workflow_run'?
    JSON.parse(readFileSync(env.GITHUB_EVENT_PATH,'utf8')).workflow_run?.head_sha:
    JSON.parse(request('git/ref/heads/codex/daily-inbox')).object.sha
  assert(typeof sha==='string'&&/^[a-f0-9]{40}$/.test(sha),'无效的收件版本')
  return sha
}
export function importDaily(day,folder='.',request=api,env=process.env){
  assert(typeof day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(day),'无效的日期')
  const path='content/daily/'+day+'.json'
  if(existsSync(join(folder,path)))return []
  const ref=inboxRef(request,env)
  function read(file,max=limit){
    const bytes=request('contents/'+file+'?ref='+ref,max)
    assert(Buffer.isBuffer(bytes)&&bytes.length>0&&bytes.length<max,'收件文件为空或过大 '+file)
    return Buffer.from(bytes)
  }
  const issue=read(path,issueLimit)
  const rows=validateIssue(day,parseJSON(issue))
  const archive=JSON.parse(readFileSync(join(folder,'content/archive.json'),'utf8'))
  const {nodes}=getHistory(folder,archive,[...readDaily(folder),...rows])
  const ids=rows.map(row=>'history/'+row.slug)
  let files=[]
  if(day>=firstRequiredIssue){
    const review='content/daily-review/'+day+'/'
    const draft=read(review+'draft.json',issueLimit)
    assert(issue.equals(draft),'最终日报与验收草稿字节不一致')
    const receipt=parseJSON(read(review+'approved.json'))
    assert(exact(receipt,['day','issueBlob','passed'])&&receipt.day===day,'验收清单字段或日期错误')
    assert(receipt.issueBlob===blob(draft),'验收草稿版本错误')
    assert(exact(receipt.passed,ids),'验收清单必须恰好包含本期九个完整编号')
    for(const id of ids){
      const entry=receipt.passed[id]
      assert(exact(entry,['blob',...checks])&&checks.every(key=>entry[key]===true),'逐篇验收未通过 '+id)
    }
    files=prepareSet(ids,nodes,read,folder,receipt.passed)
  }
  const batch=[...files,{path,bytes:issue}]
  writeSet(batch,folder)
  if(env.GITHUB_OUTPUT){
    // Only validated IDs and the issue date enter this list of expected index objects.
    const objects=batch.map(f=>blob(f.bytes)+' '+f.path)
    appendFileSync(env.GITHUB_OUTPUT,'verified<<FILES\n'+objects.join('\n')+'\nFILES\n')
  }
  return files.map(f=>f.path)
}

if(import.meta.main){
  const [mode,value,...extra]=process.argv.slice(2)
  assert(['daily','backfill','initial'].includes(mode))
  let paths
  if(mode==='daily')paths=importDaily(value)
  else{
    const archive=JSON.parse(readFileSync('content/archive.json','utf8'))
    const {nodes}=getHistory('.',archive,readDaily())
    const ref=mode==='backfill'?value:inboxRef(api,{})
    assert(/^[a-f0-9]{40}$/.test(ref),'无效的收件版本')
    const read=path=>JSON.parse(api('contents/'+path+'?ref='+ref))
    const ids=mode==='initial'?[value,...extra]:read('content/depth-ready.json')
    paths=importSet(ids,nodes.concat(archive.articles),read)
  }
  console.log('已校验长文',paths)
  if(process.env.GITHUB_OUTPUT)appendFileSync(process.env.GITHUB_OUTPUT,'added='+paths.length+'\n')
}
