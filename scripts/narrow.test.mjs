import assert from 'node:assert/strict'
import {spawn,spawnSync} from 'node:child_process'
import {EventEmitter,once} from 'node:events'
import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {createServer} from 'node:http'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import test from 'node:test'

const pages=JSON.parse(readFileSync(new URL('../content/daily/2026-12-27.json',import.meta.url)))
const chrome=[process.env.CHROME_BIN,'google-chrome','chromium','chromium-browser'].find(bin=>
  bin&&spawnSync(bin,['--version'],{timeout:3000}).status===0)

// Chrome DevTools Protocol over a private pipe. Commands and events are NUL-delimited.
function connect(browser){
  const messages=new EventEmitter()
  const stopped=new AbortController()
  const signal=AbortSignal.any([stopped.signal,AbortSignal.timeout(45000)])
  browser.once('exit',()=>stopped.abort())
  const next=event=>once(messages,event,{signal})
  let pending='',id=0
  browser.stdio[4].setEncoding('utf8').on('data',chunk=>{
    const parts=(pending+chunk).split('\0')
    pending=parts.pop()
    for(const part of parts){
      const message=JSON.parse(part)
      messages.emit(message.id??message.method,message)
    }
  })
  async function send(method,params={},sessionId){
    const reply=next(++id)
    browser.stdio[3].write(JSON.stringify({id,method,params,sessionId})+'\0')
    const [message]=await reply
    if(message.error)throw Error(method+': '+message.error.message)
    return message.result
  }
  return {send,next}
}

// Runs in the loaded article. Check visible content as well as the root scroll area.
async function measure(){
  await document.fonts.ready
  const all=selector=>[...document.querySelectorAll(selector)]
  const root=document.documentElement
  const boxes=all('.calculator,.dp-chapter,.dp-demo,.dp-figure,.dp-grid,.dp-curves')
  return {
    width:innerWidth,client:root.clientWidth,scroll:root.scrollWidth,
    body:!!document.querySelector('.dp-part > p')?.offsetHeight,
    demo:!!document.querySelector('.dp-pick button[aria-pressed=true]')?.offsetHeight,
    calculator:!!document.querySelector('.calculator #dial[aria-valuetext]')?.offsetWidth,
    figures:all('.dp-figure').length,
    rendered:all('.dp-figure').filter(box=>
      box.querySelector('.dp-result')?.offsetHeight&&
      box.querySelector('.dp-grid button[aria-pressed],input[type=range]')?.offsetWidth).length,
    overflow:boxes.filter(b=>!b.clientWidth||b.scrollWidth>b.clientWidth)
      .map(b=>[b.id||b.className,b.scrollWidth,b.clientWidth])
  }
}

test('2026-12-27 九篇精读在 320 和 375 像素移动视口下均不横向溢出',async t=>{
  if(!chrome&&!process.env.GITHUB_ACTIONS)return t.skip('未找到 Chrome 或 Chromium，可设置 CHROME_BIN')
  assert(chrome,'GitHub runner 缺少 Chrome 或 Chromium')
  assert.equal(new Set(pages.map(p=>p.slug)).size,9)
  const server=createServer((req,res)=>{
    const path=req.url
    if(!/^\/(history\/[a-z0-9-]+\/index\.html|assets\/[a-z]+\.(css|js))$/.test(path))
      return res.writeHead(404).end()
    const mime={js:'text/javascript',css:'text/css',html:'text/html'}[path.split('.').pop()]
    try{res.setHeader('Content-Type',mime+'; charset=utf-8').end(readFileSync('dist'+path))}
    catch{res.writeHead(404).end()}
  })
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const profile=mkdtempSync(join(tmpdir(),'rr-viewport-'))
  const browser=spawn(chrome,['--headless','--remote-debugging-pipe','--user-data-dir='+profile],
    {stdio:['ignore','ignore','inherit','pipe','pipe']})
  const {send,next}=connect(browser)
  const closed=once(browser,'close')
  let label='Chrome'
  try{
    const {targetId}=await send('Target.createTarget',{url:'about:blank'})
    const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true})
    const page=(method,params)=>send(method,params,sessionId)
    await page('Page.enable')
    for(const width of [320,375]){
      await page('Emulation.setDeviceMetricsOverride',{width,height:720,deviceScaleFactor:1,mobile:true})
      for(const {slug} of pages){
        label=slug+' '+width+'px'
        const url='http://127.0.0.1:'+server.address().port+'/history/'+slug+'/index.html'
        await Promise.all([next('Page.loadEventFired'),page('Page.navigate',{url})])
        const {result}=await page('Runtime.evaluate',{expression:'('+measure+')()',awaitPromise:true,returnByValue:true})
        const m=result.value
        t.diagnostic(label+' '+JSON.stringify(m))
        assert(m?.width===width&&m.client===width&&m.scroll<=m.client)
        assert(m.body&&m.demo&&m.calculator&&m.figures>0&&m.figures===m.rendered)
        assert.deepEqual(m.overflow,[])
      }
    }
  }catch(error){
    throw Error(label+': '+error.message,{cause:error})
  }finally{
    server.close()
    browser.kill()
    const force=setTimeout(()=>browser.kill('SIGKILL'),3000)
    await closed
    clearTimeout(force)
    rmSync(profile,{recursive:true,force:true,maxRetries:3})
  }
})
