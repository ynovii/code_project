(() => {
  const fine = matchMedia('(hover:hover) and (pointer:fine) and (forced-colors:none)')
  const dot = document.createElement('span')
  dot.className = 'mouse-dot'
  dot.setAttribute('aria-hidden','true')
  document.body.append(dot)
  const root = document.documentElement
  const hide = () => root.classList.remove('dot-visible')
  const interactive = 'a[href],button:enabled,summary,label[for],[role="button"],[role="option"],.sheet .advance'
  let target
  function updateColor() {
    let black = false
    for (let node = target; node; node = node.parentElement) {
      const color = getComputedStyle(node).backgroundColor
      const rgba = color.match(/[0-9.]+/g)
      if (!rgba || Number(rgba[3] ?? 1) < 0.6) continue
      black = rgba.slice(0,3).every(channel => Number(channel) <= 45)
      break
    }
    dot.classList.toggle('on-black', black)
  }
  document.addEventListener('transitionend', e => {
    if (e.propertyName === 'background-color' && e.target.contains(target)) updateColor()
  })
  function move(e) {
    if (!fine.matches || e.pointerType !== 'mouse' ||
        e.target.closest('iframe,dialog,input,textarea,select,[contenteditable],video[controls]') ||
        document.querySelector('dialog[open]')) return hide()
    if (target !== e.target || e.type === 'pointerover') {
      target = e.target
      updateColor()
    }
    dot.style.transform = 'translate3d(' + (e.clientX-7) + 'px,' + (e.clientY-7) + 'px,0)'
    dot.classList.toggle('large', !!e.target.closest(interactive))
    root.classList.add('dot-visible')
  }
  document.addEventListener('pointermove',move,{passive:true})
  document.addEventListener('pointerover',move,{passive:true})
  root.addEventListener('pointerleave',hide)
  document.addEventListener('pointercancel',hide)
  window.addEventListener('blur',hide)
  window.addEventListener('pagehide',hide)
  fine.addEventListener('change',hide)
})()
