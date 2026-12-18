import test from 'node:test'
import assert from 'node:assert/strict'
import {cpSync,existsSync,mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {runInNewContext} from 'node:vm'
import {publicArchive,stage} from './build.mjs'

const {change,partition}=globalThis.ArchiveModel
const empty={articles:[],relations:[]}
const first={type:'x',title:'用工具进行自动实验',topic:'智能体',tags:['评测'],published:true}
const second={type:'papers',title:'测试论文 <img src=x>',topic:'智能体',tags:['评测','评测'],
  body:'测试文本\n\n</script><script>unexpected()</script>',source:'https://arxiv.org/abs/2601.00001v2',published:true}
const post=(state,data)=>change(state,'articles','POST',data)

test('一次编辑即可连线，双向修改同一关系，删除自动清理关联',()=>{
  const initial=post(empty,first)
  const x=initial.articles[0].id
  const added=post(initial,{...second,connect:{to:x,kind:'场景延伸',reason:'验证工具调用'}})
  assert.equal(added.articles[0].arxiv,'2601.00001')
  assert.deepEqual(added.articles[0].tags,['评测'])
  const paper=added.articles[0].id
  const updated=change(added,'relations','POST',{from:x,to:paper,kind:'补充',reason:'测量失败率'})
  assert.equal(updated.relations.length,1)
  assert.equal(updated.relations[0].kind,'补充')
  assert.equal(change(updated,'relations','DELETE',{from:paper,to:x}).relations.length,0)
  assert.deepEqual(change(updated,'articles','DELETE',{id:paper}),initial)
  assert.throws(()=>post(updated,second),/已收录/)
  assert.throws(()=>post(updated,{...second,source:'javascript:alert(1)'}),/HTTPS/)
  assert.throws(()=>post(updated,{...first,id:'../path'}))
  assert.throws(()=>change(updated,'relations','POST',{from:paper,to:paper}),/不同/)
  assert.equal(empty.articles.length,0)
})

test('只发布上架内容和关系，被移除的页面不会遗留在输出目录',t=>{
  const folder=mkdtempSync(join(tmpdir(),'rr-archive-'))
  t.after(()=>rmSync(folder,{recursive:true,force:true}))
  cpSync(new URL('../frontend',import.meta.url),join(folder,'frontend'),{recursive:true})
  const read=file=>readFileSync(join(folder,'dist',file),'utf8')
  const build=data=>stage(folder,data).publish()
  const x=post(empty,first)
  const mixed=post(x,second)
  const article=mixed.articles[0], file=article.id+'/index.html'
  build(mixed)
  assert.ok(read(file).includes('&lt;script&gt;unexpected()'))
  assert.ok(read('index.html').includes('&lt;img src=x&gt;'))
  assert.ok(read('feed.xml').includes(file))
  const {ARCHIVE_GRAPH:graph}=runInNewContext(read('assets/catalog.js')+'\n'+read('assets/network.js')+';window',{window:{},URL})
  assert.equal(graph.nodes.length,2)
  assert.ok(graph.edges.some(e=>e.inferred && [e.from,e.to].includes(article.id)))
  const linked=change(mixed,'relations','POST',{from:article.id,to:x.articles[0].id,kind:'补充',reason:'手工理由'})
  const draft=post(linked,{...article,published:false})
  assert.throws(()=>build(draft),/草稿/)
  const [visible,hidden]=partition(draft)
  assert.equal(hidden.articles.length,1)
  assert.equal(hidden.relations.length,1)
  assert.equal(visible.relations.length,0)
  build(visible)
  assert.equal(existsSync(join(folder,'dist',file)),false)
  for(const path of ['assets/catalog.js','feed.xml','index.html']) {
    assert.ok(!read(path).includes('测试论文') && !read(path).includes('手工理由'))
  }
  for(const name of ['editor','content','scripts','.git']) assert.ok(!existsSync(join(folder,'dist',name)))
})

test('既有互动页面可以下架及恢复，源文件保持完整',()=>{
  const data=publicArchive()
  const original=data.articles.find(a=>a.legacy)
  if(!original) return
  const draft=post(data,{...original,published:false})
  const [published]=partition(draft)
  assert.ok(!published.relations.some(r=>r.from===original.id||r.to===original.id))
  assert.throws(()=>change(data,'articles','DELETE',{id:original.id}),/下架/)
  assert.equal(post(draft,original).articles.length,data.articles.length)
})
