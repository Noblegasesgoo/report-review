import {test} from 'node:test'
import assert from 'node:assert/strict'
import {parse,collect,merge,download} from './radar.mjs'
import {feed} from './feed.mjs'
import hotPosts from '../content/history/hot-x.json' with {type:'json'}

const row=(url,title='A &amp; B')=>`<item><title>${title}</title><link>${url}</link><pubDate>Wed, 02 Jan 2019 03:04:00 GMT</pubDate><arxiv:announce_type>new</arxiv:announce_type></item>`
const arxiv=row('https://arxiv.org/abs/1901.00001v2')
const news=row('https://openai.com/index/example','<![CDATA[</script><script>alert(0)</script>]]>')
test('Retry temporary feed failures with backoff and stop on redirects or access errors',async()=>{
  const calls=[], waits=[]
  const request=async (url,options)=>{
    calls.push(options.redirect)
    if(calls.length===1) throw new DOMException('timeout','TimeoutError')
    return calls.length===2?new Response('',{status:503}):new Response(arxiv)
  }
  assert.equal(await download('https://example.org',request,n=>waits.push(n)),arxiv)
  assert.deepEqual(calls,['manual','manual','manual'])
  assert.deepEqual(waits,[2500,5000])
  for(const status of [301,403,429]){
    await assert.rejects(download('https://example.org',async()=>new Response('',{status}),assert.fail),new RegExp('HTTP '+status))
  }
  await assert.rejects(download('https://example.org',async()=>new Response('<!DOCTYPE html>'),assert.fail),/HTML instead of feed/)
})
test('Report only bounded error categories from failing feeds',async()=>{
  const warnings=[]
  await collect({items:[]},async url=>{
    if(url.includes('arxiv')) return arxiv
    if(url.includes('substack')) throw Error('HTTP 403')
    throw Error('private response body')
  },message=>warnings.push(message))
  assert.ok(warnings.some(message=>message.includes('HTTP 403')))
  assert.ok(warnings.every(message=>!message.includes('private response body')))
})
test('Reject foreign domains, schemes, credentials and invalid dates',()=>{
  for(const url of ['https://openai.com.invalid/index/a','javascript:alert(1)','https://attacker@openai.com/index/a','http://openai.com/index/a']) assert.deepEqual(parse('openai',row(url)),[])
  assert.deepEqual(parse('openai',news.replace('2019','bad')),[])
  assert.equal(parse('openai',news)[0].title,'</script><script>alert(0)</script>')
})
test('Canonicalize paper versions and deduplicate by source/title and URL',()=>{
  const [paper]=parse('arxiv',arxiv)
  assert.equal(paper.title,'A & B')
  assert.equal(paper.url,'https://arxiv.org/abs/1901.00001')
  assert.deepEqual(merge([paper],[{...paper,title:'Updated'},{...paper,url:paper.url+'2'}]),[paper])
})
test('Stable repeat, partial failure and total failure',async()=>{
  const read=async url=>url.includes('arxiv')?arxiv:news
  const first=await collect({items:[]},read)
  assert.deepEqual(await collect(first,read),first)
  const partial=await collect(first,async url=>{
    if(!url.includes('arxiv')) throw Error('network error')
    return arxiv
  })
  assert.equal(partial.sources.openai.stale,true)
  assert.deepEqual(partial.items,first.items)
  await assert.rejects(collect(first,async()=>''),/全部订阅源/)
})
test('雷达更新保留精选原帖的解读入口，并按帖子编号合并重复引用',async()=>{
  const old={items:hotPosts.map(p=>({source:'xtech',url:p.source,date:p.date,title:'引用 '+p.slug}))}
  const result=await collect(old,async url=>url.includes('arxiv')?arxiv:news)
  for(const post of hotPosts){
    const matches=result.items.filter(item=>item.url===post.source)
    assert.equal(matches.length,1)
    assert.equal(matches[0].source,'x')
    assert.equal(matches[0].review,post.slug)
  }
})
test('Feed escapes raw titles, HTML descriptions and limits item links to site',()=>{
  const review={title:'a & b',href:'papers/a/index.html',summary:'<img>',date:'2026-03-04',topic:'测试'}
  assert.match(feed([review]),/a &amp; b/)
  assert.match(feed([review]),/&amp;lt;img&amp;gt;/)
  assert.throws(()=>feed([review,review]))
  assert.throws(()=>feed([{...review,href:'https://example.com'}]))
})

const authorFeed=`<item><title>How to Run a Fleet of Cloud Agents</title>
<dc:creator>Nader Dabit</dc:creator><link>https://nader.substack.com/p/how-to-run-a-fleet-of-cloud-agents</link>
<content:encoded><![CDATA[<blockquote><p>Originally <a href="https://x.com/dabit3/status/2028905998560436502?s=20">posted on X</a>.</p></blockquote>]]></content:encoded></item>`
test('Discover only explicit first-party cross-posts and retain attribution offline',async()=>{
  const [post]=parse('xblog',authorFeed)
  assert.equal(post.url,'https://x.com/dabit3/status/2028905998560436502')
  assert.equal(post.article,'https://nader.substack.com/p/how-to-run-a-fleet-of-cloud-agents')
  for(const [from,to] of [['Nader Dabit','Guest'],['dabit3','twitter'],['x.com/','x.com.evil/'],['posted on X','mentioned on X'],['nader.substack.com','other.substack.com'],['2028905998560436502','2038608435105726862']])
    assert.deepEqual(parse('xblog',authorFeed.replace(from,to)),[])
  const first=await collect({items:[]},async url=>url.includes('substack')?authorFeed:arxiv)
  const fallback=await collect(first,async()=>arxiv)
  assert(fallback.sources.xblog.stale)
  assert.deepEqual(fallback.items.find(i=>i.source==='xblog'),post)
})
test('Pick across nine research directions even when one dominates the combined feed',async()=>{
  const titles=['AI Agents','Reasoning','Diffusion','Video Generation','Model Compression','Vision-Language Models','RAG','Robot Manipulation','AI Safety']
  const xml=[...Array.from({length:40},(_,i)=>'AI Agents '+i),...titles].map((title,i)=>row('https://arxiv.org/abs/1901.'+(10000+i),title)).join('')
  const snapshot=await collect({items:[]},async()=>xml+xml)
  const papers=snapshot.items.filter(i=>i.source==='arxiv')
  assert.equal(new Set(papers.map(i=>i.topic)).size,9)
  assert.equal(new Set(papers.map(i=>i.url)).size,27)
})

test('Accept only direct X links from the project history description column',()=>{
  const record='3 | 24.9 minutes | [Introduced the Muon optimizer](https://x.com/kellerjordan0/status/1842300916864844014) | 10/04/24 | none | @kellerjordan0, @jxbz'
  const body='## World record history\n'+record+'\n## Rules\n'+record
  const entries=parse('xnano',body)
  assert.equal(entries.length,1)
  assert.equal(entries[0].title,'项目记录 · Introduced the Muon optimizer')
  assert.equal(entries[0].url,'https://x.com/kellerjordan0/status/1842300916864844014')
  assert.match(entries[0].article,/^https:\/\/github\.com\/KellerJordan\//)
  for(const [a,b] of [['x.com','x.com.invalid'],['https:','http:'],['World record history','Other heading'],['10/04/24','unknown']]){
    assert.deepEqual(parse('xnano',body.replace(a,b)),[])
  }
})
test('Link AI blog citations to both sources and deduplicate X post IDs',async()=>{
  const article='https://simonwillison.net/2026/Dec/13/astra-is-a-beast/'
  const post='https://x.com/zeeg/status/2131913871875281297'
  const body='<feed><entry><title>Demo</title><link href="'+article+'" rel="alternate"/><summary type="html">&lt;a href="'+post+'"&gt;example&lt;/a&gt;</summary><category term="ai"/></entry></feed>'
  const [item]=parse('xtech',body)
  assert.equal(item.article,article)
  assert.equal(item.url,post)
  assert.equal(merge([item],[{...item,title:'Other',url:post.replace('zeeg','other')}]).length,1)
  for(const [a,b] of [['x.com','x.com.invalid'],['simonwillison.net','simonwillison.net.invalid'],['term="ai"','term="other"'],['status/','intent/']]){
    assert.deepEqual(parse('xtech',body.replace(a,b)),[])
  }
  const quiet=await collect({items:[item]},async url=>url.includes('arxiv')?arxiv:body.replace('term="ai"','term="other"'))
  assert.ok(!quiet.sources.xtech.stale)
  assert.ok(quiet.items.some(i=>i.url===post))
})
