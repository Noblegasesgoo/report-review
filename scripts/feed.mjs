import {readFile, writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

const root='https://noblegasesgoo.github.io/report-review/'
const target=new URL('../feed.xml',import.meta.url)
const catalog=new URL('../assets/catalog.js',import.meta.url)
const xml=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
export function feed(reviews){
  assert(reviews.length && reviews.length===new Set(reviews.map(r=>r.href)).size)
  const items=reviews.map(({href,title,summary,date,topic})=>{
    const url=new URL(href,root)
    assert(url.href.startsWith(root) && title && summary && /^\d{4}-\d{2}-\d{2}$/.test(date))
    const when=new Date(date+'T00:00:00+08:00')
    assert(Number.isFinite(+when))
    return `    <item>
      <title>${xml(title)}</title>
      <link>${xml(url.href)}</link>
      <guid isPermaLink="true">${xml(url.href)}</guid>
      <pubDate>${when.toUTCString()}</pubDate>
      <category>${xml(topic)}</category>
      <description>${xml(xml(summary))}</description>
    </item>`
  })
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>报告解读 · 中文交互解读</title>
    <link>${root}</link>
    <atom:link href="${root}feed.xml" rel="self" type="application/rss+xml"/>
    <description>订阅本站收录的 AI 论文、技术报告、X 技术拆解和行业周报。</description>
    <language>zh-CN</language>
${items.join('\n')}
  </channel>
</rss>
`
}
if(import.meta.main){
  const rows=JSON.parse((await readFile(catalog,'utf8')).trim().replace(/^window\.REVIEWS\s*=\s*/,'').replace(/;$/,''))
  const result=feed(rows)
  if(process.argv.includes('--check')) assert((await readFile(target,'utf8'))===result,'请运行 node scripts/feed.mjs 更新 RSS')
  else await writeFile(target,result)
  console.log('RSS 条目',rows.length)
}
