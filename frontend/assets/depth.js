(() => {
  for(const panel of document.querySelectorAll('.dp-demo')){
    const picker=panel.querySelector('.dp-pick')
    const steps=panel.querySelectorAll('.dp-step')
    const buttons=Array.from(picker.children)
    function show(index){
      for(const [i,b] of buttons.entries())b.setAttribute('aria-pressed',String(i===index))
      for(const [i,s] of steps.entries())s.hidden=index!==steps.length&&i!==index
    }
    buttons.forEach((b,i)=>b.addEventListener('click',()=>show(i)))
    show(0)
    picker.hidden=false
  }
})()
