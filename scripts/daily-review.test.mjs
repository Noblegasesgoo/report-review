import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {syncBuiltinESMExports} from 'node:module'
import fs,{existsSync,mkdirSync,mkdtempSync,readFileSync,readdirSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {importDaily} from './import-depth.mjs'

const day='2026-12-24',ref='a'.repeat(40),branch='git/ref/heads/codex/daily-inbox'
const final='content/daily/'+day+'.json',review='content/daily-review/'+day+'/'
const draft=review+'draft.json',approved=review+'approved.json'
const depth=id=>'content/depth/'+id+'.json'
// Use Git as the independent oracle. Multi-byte UTF-8, CRLF and no terminal newline are deliberate.
const bytes=obj=>Buffer.from(JSON.stringify(obj,null,2).replaceAll('\n','\r\n'))
const blob=input=>execFileSync('git',['hash-object','--stdin'],{input,encoding:'utf8'}).trim()
const rows=JSON.parse(readFileSync(new URL('../content/daily/2026-12-21.json',import.meta.url)))
for(const [i,row] of rows.entries())row.related=[1,2].map(n=>({to:rows[(i+n)%9].slug,kind:'对读',reason:'样例'}))
const ids=rows.map(r=>'history/'+r.slug),first=ids[0],last=ids.at(-1)
const issue=bytes(rows),files=new Map([[final,issue],[draft,issue]])
const approval={day,issueBlob:blob(issue),passed:{}}
let seed=1987
function body(){
  return Array.from({length:370},()=>{
    seed=seed*48271%2147483647
    return String.fromCharCode(0x4e00+seed%20000)
  }).join('')
}
for(const [i,id] of ids.entries()){
  const chapters=Array.from({length:10},(_,n)=>({
    title:'章'+n,parts:[0,1].map(j=>({
      title:'节'+n+'-'+j,body:body(),url:rows[i].source,where:'原文第'+n+'节',
      demo:!j&&n<6?{title:'例'+n,steps:[['甲','小'],['乙','中'],['丙','大']],
        chart:{label:'长度',unit:'米',values:[1,2,3]}}:undefined
    }))
  }))
  const raw=bytes({id,chapters})
  files.set(depth(id),raw)
  approval.passed[id]={blob:blob(raw),clarity:true,evidence:true,interactive:true,independent:true}
}
files.set(approved,bytes(approval))

function fixture(t,event='workflow_dispatch',head=ref){
  const root=mkdtempSync(join(tmpdir(),'rr-daily-review-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  mkdirSync(join(root,'content'))
  writeFileSync(join(root,'content/archive.json'),'{"articles":[]}')
  const env={GITHUB_EVENT_NAME:event,GITHUB_EVENT_PATH:join(root,'event.json')}
  writeFileSync(env.GITHUB_EVENT_PATH,bytes({workflow_run:{head_sha:head}}))
  const inbox=new Map(files),calls=[]
  function request(path){
    calls.push(path)
    // Any later branch resolution would see a newer submission.
    if(path===branch)return bytes({object:{type:'commit',sha:calls.length===1?head:'b'.repeat(40)}})
    const match=/^contents\/(.+)\?ref=([a-f0-9]{40})$/.exec(path)
    if(!match||match[2]!==ref||!inbox.has(match[1]))throw Error('unavailable '+path)
    return Buffer.from(inbox.get(match[1]))
  }
  const run=(date=day)=>importDaily(date,root,request,env)
  function reject(label){
    assert.throws(()=>run(),label)
    assert.deepEqual(readdirSync(join(root,'content'),{recursive:true}).filter(p=>p.endsWith('.json')),['archive.json'],label)
  }
  return {root,inbox,calls,run,reject,env,request}
}

for(const event of ['workflow_dispatch','schedule','workflow_run']){
  test(event+' 只读一个固定提交，核对 Git 原始字节，重跑跳过已发布期次',t=>{
    const {root,calls,run,env}=fixture(t,event)
    env.GITHUB_OUTPUT=join(root,'step-output')
    const paths=ids.map(depth)
    assert.deepEqual(run().sort(),[...paths].sort())
    const verified=[...paths,final].map(path=>blob(files.get(path))+' '+path)
    assert.equal(readFileSync(env.GITHUB_OUTPUT,'utf8'),'verified<<FILES\n'+verified.join('\n')+'\nFILES\n')
    const expected=[final,draft,approved,...paths].map(path=>'contents/'+path+'?ref='+ref)
    if(event!=='workflow_run')expected.push(branch)
    assert.deepEqual(calls.sort(),expected.sort())
    for(const path of [final,...paths])assert.deepEqual(readFileSync(join(root,path)),files.get(path))
    assert(!existsSync(join(root,'content/daily-review')))
    calls.length=0
    assert.deepEqual(run(),[])
    assert.deepEqual(calls,[])
  })
}
test('收件提交缺失或不是完整 SHA 时立即失败，workflow_run 不回退分支',t=>{
  for(const event of ['workflow_run','workflow_dispatch']){
    for(const value of [null,'','main',ref.slice(1),[ref],ref+'\n']){
      const f=fixture(t,event,value)
      f.reject(event+': '+JSON.stringify(value))
      assert.deepEqual(f.calls,event==='workflow_run'?[]:[branch])
    }
  }
  const f=fixture(t,'workflow_run')
  writeFileSync(f.env.GITHUB_EVENT_PATH,'{"workflow_run":{}}')
  f.reject('missing head_sha')
  assert.deepEqual(f.calls,[])
})
test('缺件、末篇被替换、目录与草稿仅空白不同均不落盘',t=>{
  for(const path of files.keys()){
    const f=fixture(t)
    f.inbox.delete(path)
    f.reject('missing '+path)
  }
  for(const path of [draft,final,depth(last)]){
    const f=fixture(t)
    f.inbox.set(path,Buffer.concat([files.get(path),Buffer.from('\n')]))
    f.reject('changed bytes '+path)
  }
  const f=fixture(t),changed=Buffer.concat([issue,Buffer.from(' ')])
  f.inbox.set(draft,changed)
  f.inbox.set(approved,bytes({...approval,issueBlob:blob(changed)}))
  f.reject('approved draft differs from final')
})
test('核准日期、版本、九个完整编号与四个布尔值逐项核验',t=>{
  const bad=(label,edit)=>{
    const f=fixture(t),a=structuredClone(approval)
    edit(a,a.passed,a.passed[first])
    f.inbox.set(approved,bytes(a))
    f.reject(label)
  }
  bad('错期',a=>a.day='2026-12-23')
  bad('错版',a=>a.issueBlob=ref)
  bad('错文',(_,p,r)=>r.blob=p[last].blob)
  bad('少篇',(_,p)=>delete p[last])
  bad('多篇',(_,p)=>p['history/other']=p[last])
  bad('替换',(_,p)=>{p['history/other']=p[last];delete p[last]})
  for(const key of ['clarity','evidence','interactive','independent']){
    for(const value of [false,1,'true',null,undefined])bad(key+'='+value,(_,p)=>p[last][key]=value)
  }
})
test('原文重号、Unicode 等价键或重复标记不能被 JSON.parse 静默覆盖',t=>{
  const raw=JSON.stringify(approval)
  const failed=JSON.stringify({...approval.passed[first],clarity:false})
  for(const [key,prefix] of [
    ['"passed":{','"'+first+'":'+failed+','],
    ['"passed":{','"\\u0068'+first.slice(1)+'":'+failed+','],
    ['{','"day":"2026-12-23",'],['{','"issueBlob":"x",'],['{','"passed":{},'],
    ['"blob":','"x","blob":'],['"clarity":','false,"\\u0063larity":']
  ]){
    const f=fixture(t),duplicate=raw.replace(key,key+prefix)
    assert.deepEqual(JSON.parse(duplicate),approval)
    f.inbox.set(approved,Buffer.from(duplicate))
    f.reject(prefix)
  }
})
test('旧期只收日报，无需追加核准和长文',t=>{
  const {root,inbox,calls,run,env}=fixture(t)
  env.GITHUB_OUTPUT=join(root,'step-output')
  const old='2026-12-23',path='content/daily/'+old+'.json'
  inbox.clear()
  inbox.set(path,issue)
  assert.deepEqual(run(old),[])
  assert.equal(readFileSync(env.GITHUB_OUTPUT,'utf8'),'verified<<FILES\n'+blob(issue)+' '+path+'\nFILES\n')
  assert.deepEqual(calls,[branch,'contents/'+path+'?ref='+ref])
  assert.deepEqual(readFileSync(join(root,path)),issue)
})
test('原始文件无效、超限或正文不达标，重新计算全部版本也不能通过',t=>{
  const padded=(buf,n)=>Buffer.concat([buf,Buffer.alloc(n-buf.length,32)])
  const invalid=Buffer.from(issue)
  invalid[invalid.findIndex(byte=>byte>127)]=0xff
  const copied=JSON.parse(files.get(depth(last)))
  copied.chapters[0].parts[0].body=JSON.parse(files.get(depth(first))).chapters[0].parts[0].body
  const short=JSON.parse(files.get(depth(last)))
  short.chapters.pop()
  const duplicate=structuredClone(rows)
  duplicate[1].slug=duplicate[0].slug
  const wrongQuota=structuredClone(rows)
  wrongQuota[0].type='papers'
  for(const [label,path,raw] of [
    ['invalid UTF-8',final,invalid],
    ['BOM',final,Buffer.concat([Buffer.from([0xef,0xbb,0xbf]),issue])],
    ['issue size',final,padded(issue,256*1024)],
    ['duplicate slug',final,bytes(duplicate)],['quota',final,bytes(wrongQuota)],
    ['approval size',approved,padded(files.get(approved),192*1024)],
    ['depth size',depth(last),padded(files.get(depth(last)),192*1024)],
    ['duplicate body',depth(last),bytes(copied)],['short',depth(last),bytes(short)]
  ]){
    const f=fixture(t),a=structuredClone(approval)
    if(path===final){
      f.inbox.set(draft,raw)
      a.issueBlob=blob(raw)
    }else if(path===depth(last))a.passed[last].blob=blob(raw)
    f.inbox.set(approved,bytes(a))
    f.inbox.set(path,raw)
    f.reject(label)
  }
})
test('验证期间同名文件被创建，禁止覆盖并回滚本批新增',t=>{
  for(const conflict of [final,depth(last)]){
    const {root,request,env}=fixture(t)
    const target=join(root,conflict)
    const read=path=>{
      const raw=request(path)
      if(path.startsWith('contents/'+depth(last)+'?')){
        mkdirSync(join(target,'..'),{recursive:true})
        writeFileSync(target,'already here',{flag:'wx'})
      }
      return raw
    }
    assert.throws(()=>importDaily(day,root,read,env))
    assert.equal(readFileSync(target,'utf8'),'already here')
    for(const path of [final,...ids.map(depth)])if(path!==conflict)assert(!existsSync(join(root,path)))
  }
})
test('收件回调复用缓冲区也不能修改已经验证的原始数据',t=>{
  const {root,request,env}=fixture(t)
  let previous
  importDaily(day,root,path=>{
    previous?.fill(32)
    return previous=request(path)
  },env)
  for(const path of [final,...ids.map(depth)])assert.deepEqual(readFileSync(join(root,path)),files.get(path))
})
test('磁盘写到一半失败时清除残缺文件与已写入的同批文件',t=>{
  const {run,root,env}=fixture(t)
  env.GITHUB_OUTPUT=join(root,'step-output')
  const write=fs.writeFileSync
  let writes=0
  const stub=t.mock.method(fs,'writeFileSync',(fd,...args)=>{
    if(++writes===5){
      write(fd,'partial')
      throw Object.assign(Error('simulated disk full'),{code:'ENOSPC'})
    }
    return write(fd,...args)
  })
  syncBuiltinESMExports()
  try{assert.throws(()=>run(),{code:'ENOSPC'})}
  finally{stub.mock.restore();syncBuiltinESMExports()}
  assert(!existsSync(env.GITHUB_OUTPUT))
  for(const path of [final,...ids.map(depth)])assert(!existsSync(join(root,path)))
})
