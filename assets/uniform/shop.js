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

// Keep every example and its full-size image available without JavaScript.
;(() => {
  const picker = document.querySelector('.choices')
  if (!picker) return
  const buttons = [...picker.querySelectorAll('button')]
  function select(current) {
    for (const button of buttons) {
      const active = button === current
      button.setAttribute('aria-pressed', String(active))
      document.getElementById(button.getAttribute('aria-controls')).hidden = !active
    }
  }
  select(buttons[0])
  picker.hidden = false
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => select(button))
    button.addEventListener('keydown', event => {
      const next = {ArrowRight:index+1, ArrowLeft:index-1, Home:0, End:buttons.length-1}[event.key]
      if (next === undefined) return
      event.preventDefault()
      const target = buttons[(next + buttons.length) % buttons.length]
      select(target)
      target.focus()
    })
  })

  const modal = document.querySelector('#zoom')
  if (!modal?.showModal) return
  const zoom = modal.querySelector('.actual')
  const area = modal.querySelector('.zoom-area')
  let source
  function magnify(active) {
    zoom.setAttribute('aria-pressed', String(active))
    zoom.textContent = active ? '全体表示' : '等倍表示'
    area.classList.toggle('large', active)
    area.scrollTo(0, 0)
  }
  zoom.addEventListener('click', () => magnify(!area.classList.contains('large')))
  modal.querySelector('.dismiss').addEventListener('click', () => modal.close())
  modal.addEventListener('click', event => {
    if (event.target === modal) modal.close()
  })
  modal.addEventListener('close', () => {
    area.replaceChildren()
    source?.focus({preventScroll:true})
  })
  for (const link of document.querySelectorAll('.enlarge')) {
    link.setAttribute('aria-haspopup', 'dialog')
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      source = link
      const photo = new Image()
      photo.alt = link.querySelector('img').alt
      photo.src = link.href
      area.replaceChildren(photo)
      modal.querySelector('#zoom-title').textContent = link.closest('.use-panel').getAttribute('aria-label')
      magnify(false)
      modal.showModal()
    })
  }
})()
