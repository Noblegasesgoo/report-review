const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const number=i=>String(i+1).padStart(2,'0')

function experiment({title,steps,chart}){
  const scale=chart?Math.max(...chart.values):0
  const row=(i)=>!chart?'':`<div class="dp-measure">
    <span>${esc(chart.label)}</span>
    <div><i style="width:${chart.values[i]/scale*100}%"></i></div>
    <b>${chart.values[i]}${esc(chart.unit)}</b></div>`
  return `<div class="dp-demo">
    <div class="dp-kicker">动手推演 · 教学示例</div>
    <h4>${esc(title)}</h4>
    <div class="dp-pick" role="group" aria-label="选择演示条件" hidden>
      ${steps.map(([label])=>`<button type="button">${esc(label)}</button>`).join('')}
      <button type="button">逐项对照</button>
    </div>
    <div class="dp-results" aria-live="polite">${steps.map(([label,explain],i)=>
      `<div class="dp-step"><strong>${esc(label)}</strong>${row(i)}<p>${esc(explain)}</p></div>`).join('')}</div>
  </div>`
}
function section(part,index,id){
  const {title,body,where,url,demo,formula}=part
  const host=new URL(url).hostname.replace(/^www\./,'')
  return `<div class="dp-part"><h3>${esc(title)}</h3>
    ${body.split(/\n+/).filter(Boolean).map(p=>`<p>${esc(p)}</p>`).join('\n')}
    ${formula?`<div class="dp-formula">${esc(formula)}</div>`:''}
    ${part.visual?`<div class="dp-figure" id="figure-${index.replace('.','-')}" hidden data-figure="${esc(JSON.stringify({...part.visual,article:id}))}"></div>`:''}
    ${demo?experiment(demo):''}
    <a class="dp-source" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${index} · ${esc(host)} ↗　${esc(where)}</a></div>`
}
function longform({doc:{id,chapters},stats}){
  const diagrams=chapters.flatMap(({parts},i)=>parts.flatMap((p,j)=>p.visual?
    [`<a href="#figure-${number(i)}-${number(j)}">可调图解 · ${esc(p.title)} ↓</a>`]:[]))
  return `<div class="dp" id="deep-reading" data-depth="${stats.han}">
    <div class="dp-toc">
      <div class="dp-kicker">全文导览　/　${stats.chapters} 章　·　${stats.parts} 节　·　${stats.demos} 组推演</div>
      <div class="dp-links">${chapters.map(({title},i)=>`<a href="#depth-${i+1}"><b>${number(i)}</b>${esc(title)}</a>`).join('\n')}</div>
      ${diagrams.length?`<div class="dp-jumps">${diagrams.join('<br>')}</div>`:''}
    </div>
    ${chapters.map(({title,parts},i)=>`<div class="dp-chapter" id="depth-${i+1}">
      <div class="dp-row"><span class="dp-kicker">第 ${number(i)} 章　/　${chapters.length}</span><a href="#deep-reading">回到导览 ↑</a></div>
      <h2>${esc(title)}</h2>
      ${parts.map((part,j)=>section(part,number(i)+'.'+number(j),id)).join('\n')}
    </div>`).join('\n')}
  </div>`
}

// Keep all previous section IDs, interactive labs, and links from comparison pages.
export function withDepth(page,entry,guide=false){
  if(!entry)return page
  const assets='<link rel="stylesheet" href="../../assets/depth.css">\n<script defer src="../../assets/depth.js"></script>\n'
  const text=longform(entry)
  const html=page.replace('</head>',assets+'</head>')
  if(guide)return html
    .replace('<div class="chapters">','<div class="chapters"><a href="#deep-reading">精读</a>')
    .replace('<section id="experiment">',()=>text+'\n  <section id="experiment">')
  const marker=html.includes('</main>')?'</main>':html.includes('<footer')?'<footer':'</body>'
  return html.replace('</header>','</header>\n<a class="dp-jump" href="#deep-reading">深入阅读 · '+entry.stats.chapters+' 章完整讲解 ↓</a>')
    .replace(marker,()=>text+'\n'+marker)
}
