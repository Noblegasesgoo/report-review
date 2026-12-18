// Shared by the static pages and the Node checks. No requests or storage here.
(() => {
  function network(articles,relations) {
    const byId=new Map(articles.map(a=>[a.id,a]))
    const links=new Map(articles.map(a=>[a.id,[]]))
    const annotated=[]
    for(const edge of relations) {
      if(edge.inferred || !links.has(edge.from) || !links.has(edge.to))continue
      links.get(edge.from).push({id:edge.to,edge})
      links.get(edge.to).push({id:edge.from,edge})
      annotated.push(edge)
    }
    // Unit-cost breadth-first search. Keep the original reason when traversing backwards.
    function route(start,end,skip) {
      if(!links.has(start)||!links.has(end)||skip===start||skip===end)return []
      const queue=[start], previous=new Map([[start,null]])
      for(const id of queue){
        if(id===end)break
        for(const neighbor of links.get(id)) {
          if(neighbor.id===skip||previous.has(neighbor.id))continue
          previous.set(neighbor.id,{id,edge:neighbor.edge})
          queue.push(neighbor.id)
        }
      }
      if(!previous.has(end))return []
      const path=[]
      for(let id=end;id;id=previous.get(id)?.id){
        path.push({item:byId.get(id),edge:previous.get(id)?.edge})
      }
      return path.reverse()
    }
    // Only source dates from the historical collection belong on this timeline.
    const year=a=>Number(a.date.slice(0,4))
    const rows=articles.filter(a=>a.history).sort((a,b)=>a.date.localeCompare(b.date))
    const groups=new Map()
    for(const article of rows) {
      const y=year(article)
      if(!groups.has(y))groups.set(y,{year:y,items:[],edges:[],prior:new Map()})
      groups.get(y).items.push(article)
    }
    for(const edge of annotated) {
      const a=byId.get(edge.from),b=byId.get(edge.to)
      if(!a.history||!b.history)continue
      const first=Math.min(year(a),year(b)),last=Math.max(year(a),year(b))
      const frame=groups.get(last)
      frame.edges.push(edge)
      if(first!==last)frame.prior.set(first,(frame.prior.get(first)||0)+1)
    }
    let total=0,edges=0
    const frames=Array.from(groups.values(),f=>({...f,total:total+=f.items.length,edgeCount:edges+=f.edges.length}))
    return {byId,links,route,frames}
  }
  // The same three exercises all day, with the next set starting at local midnight.
  function dayNumber(date) {
    return Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000)
  }
  function daily(tasks,day) {
    return Array.from({length:Math.min(3,tasks.length)},(_,i)=>tasks[((day*3+i)%tasks.length+tasks.length)%tasks.length])
  }
  function grade(previous,correct,day) {
    return {day,correct,attempts:(Number(previous?.attempts)||0)+1,
      errors:(Number(previous?.errors)||0)+Number(!correct)}
  }
  window.ExploreEngine={network,daily,dayNumber,grade}
})()
