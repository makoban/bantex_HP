(() => {
  const video=document.querySelector('video'), player=document.querySelector('.player')
  const chapters=[...document.querySelectorAll('button[data-start]')]
  if(!matchMedia('(max-width:820px)').matches) video.poster='poster-1200.webp?v=voice1'
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const highlight=()=>{
    let active=chapters.filter(x=>+x.dataset.start<=video.currentTime).pop()
    for(let b of chapters) if (b===active) b.setAttribute('aria-current','true'); else b.removeAttribute('aria-current')
  }
  video.addEventListener('timeupdate',highlight)
  video.addEventListener('ended',()=>chapters.forEach(b=>b.removeAttribute('aria-current')))
  document.querySelectorAll('[data-start]').forEach(button=>button.addEventListener('click',ev=>{
    ev.preventDefault()
    const at=Number(button.dataset.start)
    video.currentTime=at
    video.play().catch(()=>{video.controls=true})
    if(button.tagName==='A'||player.getBoundingClientRect().top<0||player.getBoundingClientRect().bottom>innerHeight) {
      player.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'center'})
    }
    if(button.tagName==='A') video.focus({preventScroll:true})
  }))
  const tabs=[...document.querySelectorAll('[data-case]')]
  for(let b of tabs) b.addEventListener('click',()=>{
    for(let tab of tabs) {
      const show=tab===b
      document.getElementById(tab.getAttribute('aria-controls')).hidden=!show
      tab.setAttribute('aria-pressed',show?'true':'false')
    }
  })
})()
