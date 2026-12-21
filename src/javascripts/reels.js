(() => {
 const wall = document.querySelector('.studio-clips')
 const cards = [...wall.querySelectorAll('.clip')]
 const reduce = matchMedia('(prefers-reduced-motion: reduce)')
 let paused = reduce.matches || !!navigator.connection?.saveData
 const dialog = document.createElement('dialog')
 dialog.className = 'viewer'
 dialog.setAttribute('aria-label','Видео студии')
 dialog.innerHTML = '<video controls playsinline></video><nav><button aria-label="Предыдущее видео">←</button><span aria-live="polite"></span><button aria-label="Следующее видео">→</button><button aria-label="Закрыть видео">×</button></nav>'
 document.body.append(dialog)
 const player = dialog.querySelector('video')
 const [prev,next,close] = dialog.querySelectorAll('button')
 const visible = new Set()
 let index = 0, pending = false
 function refresh(){
  for (const card of cards) {
   const video = card.firstElementChild
   if(video.ended || paused || document.hidden || dialog.open || !visible.has(card)) video.pause()
   else {
    if(!video.hasAttribute('src')) video.src = video.dataset.file
    video.muted = true
    video.play().catch(()=>{})
   }
  }
  scrollMotion()
 }
 function scrollMotion(){
  if(pending)return
  pending=true
  requestAnimationFrame(()=>{
   pending=false
   const box=wall.getBoundingClientRect()
   const amount = Math.max(-1,Math.min(1,(box.top+box.height/2-innerHeight/2)*2/(innerHeight+box.height)))
   const shift = paused || reduce.matches ? 0 : amount*(innerWidth<=700 ? 7 : Math.min(innerWidth*.032,48))
   wall.style.setProperty('--offset',shift+'px')
  })
 }
 function show(i){
  index=(i+cards.length)%cards.length
  const card=cards[index]
  player.poster=card.firstElementChild.poster
  player.src=card.dataset.film
  player.setAttribute('aria-label',card.getAttribute('aria-label'))
  dialog.querySelector('span').textContent=(index+1)+' / '+cards.length
  if(!dialog.open)dialog.showModal()
  refresh()
  player.play().catch(()=>{})
 }
 const observer = new IntersectionObserver(entries=>{
  entries.forEach(e=>e.intersectionRatio>=.15?visible.add(e.target):visible.delete(e.target))
  refresh()
 },{threshold:[0,.15]})
 cards.forEach((card,i)=>{observer.observe(card);card.onclick=()=>show(i)})
 prev.onclick=()=>show(index-1)
 next.onclick=()=>show(index+1)
 close.onclick=()=>dialog.close()
 dialog.onclose=()=>{player.pause();player.removeAttribute('src');player.load();refresh()}
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
 reduce.onchange=()=>{paused=reduce.matches;refresh()}
 document.addEventListener('visibilitychange',refresh)
 addEventListener('scroll',()=>{if(visible.size)scrollMotion()},{passive:true})
 refresh()
})()
