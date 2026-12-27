(() => {
  const group = document.getElementById('switches')
  const answers = document.querySelectorAll('.outcomes > div')
  function show(index) {
    Array.from(group.children).forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)))
    answers.forEach((answer,i)=>{ answer.hidden=index<2 && index!==i })
  }
  Array.from(group.children).forEach((button,i)=>{ button.onclick=()=>show(i) })
  show(0)
  group.hidden=false

  const dial=document.getElementById('dial')
  const steps=JSON.parse(document.getElementById('values').textContent)
  const practice=document.querySelector('.calculator .practice')
  const challenge=new URL(practice.href)
  const chart=document.getElementById('chart')
  const bars=steps[0].bars.map(()=>{
    const row=document.createElement('div')
    row.innerHTML='<span></span><div><i></i></div><b></b>'
    chart.append(row)
    return row
  })
  function draw(){
    const {value,bars:values,text}=steps[dial.valueAsNumber]
    challenge.searchParams.set('step',dial.valueAsNumber)
    practice.href=challenge.href
    document.querySelector('output').textContent=value
    dial.setAttribute('aria-valuetext',value)
    values.forEach(([label,percent,number],i)=>{
      const row=bars[i]
      row.firstElementChild.textContent=label
      row.querySelector('i').style.width=percent+'%'
      row.lastElementChild.textContent=number
    })
    document.getElementById('explanation').textContent=text
  }
  dial.oninput=draw
  document.getElementById('reset').onclick=()=>{ dial.value=dial.defaultValue; draw() }
  dial.closest('.calculator').hidden=false
  draw()
})()
