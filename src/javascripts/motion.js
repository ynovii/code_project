// Animate content within the layout. Never move sticky shells or hide content pending JS.
const quiet = matchMedia('(prefers-reduced-motion: reduce)')
function enter(node, delay=0, offset=14) {
  if (!node?.animate || quiet.matches) return
  node.animate([{opacity:0,translate:'0 '+offset+'px'}, {opacity:1,translate:'0 0'}],
    {duration:420,delay,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'})
}
if (!quiet.matches && 'IntersectionObserver' in window) {
  const view=new IntersectionObserver(entries=>{
    let i=0
    for(const entry of entries) if(entry.isIntersecting){
      view.unobserve(entry.target)
      enter(entry.target, Math.min(i++,3)*55, 22)
    }
  })
  document.querySelectorAll('.why>div,.reel-wall button,.passes>div,.price-row,.help>div>div').forEach(el=>view.observe(el))
}
module.exports=enter

// Scroll-linked motion uses layout boxes as anchors, never the translated pictures.
const firstScreen = document.querySelector('.hero')
const story = document.querySelector('.why-stage')
const collages = Array.from(document.querySelectorAll('.why .collage'))
const signature = document.querySelector('.footer-line')
const clamp01 = n=>Math.min(1,Math.max(0,n))
let pending=0
function paintScroll(){
  pending=0
  if(quiet.matches)return
  const h=innerHeight, compact=innerWidth<=700
  const heroBox=firstScreen?.getBoundingClientRect()
  const why=story?.getBoundingClientRect()
  const loop=signature?.getBoundingClientRect()
  if(heroBox && heroBox.bottom>=-50){
    const t=clamp01(-heroBox.top/Math.max(1,heroBox.height))
    firstScreen.style.setProperty('--travel',t.toFixed(4))
  }
  if(why && why.bottom>-80 && why.top<h+80){
    const fraction=clamp01((h-why.top)/(why.height+h))
    const drawn=clamp01((h*.97-why.top)/Math.max(1,why.height+h*.22))
    story.style.setProperty('--pending',1-drawn)
    story.style.setProperty('--trail',((fraction-.5)*(compact?26:42))+'px')
    collages.forEach((card,i)=>{
      const offset=(fraction-.5)*[1,-1,.85,-.85][i]*(compact?38:82)
      card.style.setProperty('--float',offset.toFixed(2)+'px')
    })
  }
  if(loop && loop.height){
    const remaining=Math.max(0,document.documentElement.scrollHeight-scrollY-h)
    // Let the final loop finish before reaching the bottom, including short pages.
    const distance=Math.max(1,remaining+h-loop.top+loop.height*.32)
    const ink=1-clamp01((remaining-12)/distance)
    signature.style.setProperty('--pending',1-ink)
  }
}
// Build the mobile path through the photos, even when text wraps differently.
function fitStory(){
  if(!story)return
  const path=story.querySelector('.narrow path')
  if(innerWidth>600){
    const wide=story.querySelector('.wide path')
    if(!wide.dataset.full)wide.dataset.full=wide.getAttribute('d')
    const tablet='M-240 194 C138 34 420 252 720 160 S1610 13 1475 177 C1340 341 720 87 720 350 C720 649 673 800 393 688 S-116 569 55 766 C226 963 361 651 773 671 S1300 869 1700 629'
    wide.setAttribute('d', innerWidth<=980 ? tablet : wide.dataset.full)
    return
  }
  const rect=story.getBoundingClientRect()
  if(!rect.height)return
  const [a,b,c,d]=collages.map(box=>{
    const r=box.getBoundingClientRect()
    return Math.round((r.top+r.height*.46-rect.top)*1500/rect.height)
  })
  path.setAttribute('d',[
    'M-62 '+(a+36),'C42 '+(a-93)+' 368 '+(a-96)+' 368 '+(a+78),
    'S354 '+(b+25)+' 192 '+b,
    'C26 '+(b-25)+' 17 '+(b+12)+' 17 '+(b+155),
    'S26 '+(c+26)+' 189 '+c,
    'C355 '+(c-26)+' 374 '+(c+8)+' 374 '+(c+132),
    'S356 '+(d+42)+' 188 '+d,
    'C19 '+(d-42)+' 153 '+(d-125)+' 256 '+(d-52),
    'S371 '+(d+76)+' 462 '+(d+53)
  ].join(' '))
}
if(story){
  fitStory()
  document.fonts?.ready.then(fitStory)
  if('ResizeObserver' in window)new ResizeObserver(fitStory).observe(story)
  window.addEventListener('resize',fitStory)
  window.addEventListener('load',fitStory)
}
function queuePaint(){if(!pending)pending=requestAnimationFrame(paintScroll)}
window.addEventListener('scroll',queuePaint,{passive:true})
window.addEventListener('resize',queuePaint)
window.addEventListener('pageshow',queuePaint)
window.addEventListener('load',queuePaint)
quiet.addEventListener?.('change',queuePaint)
if('ResizeObserver' in window)new ResizeObserver(queuePaint).observe(document.body)
queuePaint()

// Only damp discrete notches from a desktop wheel. Leave gestures and nested panels native.
if(!document.querySelector('.deck')&&matchMedia('(hover: hover) and (pointer: fine)').matches){
  let aim=0,frame=0,last=0,painted=0
  const cancel=()=>{cancelAnimationFrame(frame);frame=0}
  const tick=now=>{
    if(quiet.matches || Math.abs(scrollY-painted)>2){cancel();return}
    const gap=aim-scrollY
    const weight=1-Math.exp(-Math.max(8,Math.min(48,now-last))/54)
    last=now
    const done=Math.abs(gap)<5
    scrollTo({top:done?aim:scrollY+gap*weight,behavior:'instant'})
    const previous=painted
    painted=scrollY
    frame=done||previous===painted?0:requestAnimationFrame(tick)
  }
  window.addEventListener('wheel',e=>{
    const discrete=e.deltaMode===1||(!e.deltaMode&&[100,120].includes(Math.abs(e.deltaY)))
    if(!discrete||!e.cancelable||quiet.matches||e.defaultPrevented||e.ctrlKey||e.shiftKey||e.altKey||e.metaKey||e.deltaX||
       e.target.closest?.('dialog,textarea,input,select,.options-list,nav.open,[contenteditable]')||document.querySelector('dialog[open]')){
      cancel();return
    }
    const step=e.deltaY*(e.deltaMode===1?16:1)*.9
    const origin=frame && step*(aim-scrollY)>0 ? aim : scrollY
    aim=Math.max(0,Math.min(document.documentElement.scrollHeight-innerHeight,origin+step))
    if(aim===scrollY){cancel();return}
    e.preventDefault()
    if(!frame){painted=scrollY;last=performance.now();frame=requestAnimationFrame(tick)}
  },{passive:false})
  for(const event of ['pointerdown','keydown','touchstart','blur','hashchange'])window.addEventListener(event,cancel,{passive:true})
}

// Silent footage plays only in view, without a click target.
const visibleClips=new Set();
function updateClip(v){
 if(visibleClips.has(v)&&!document.hidden&&!quiet.matches){
  if(v.dataset.clip&&!v.hasAttribute("src"))v.src=v.dataset.clip;
  v.play().catch(()=>{});
 }
 else v.pause()
}
const monitor=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
  if(isIntersecting)visibleClips.add(target);else visibleClips.delete(target);
  updateClip(target)
 }
},{threshold:.05});
document.querySelectorAll('video.mini').forEach(v=>{
 v.defaultMuted=v.muted=true;v.disablePictureInPicture=true;
 v.autoplay=false;monitor.observe(v)
});
document.addEventListener('visibilitychange',()=>visibleClips.forEach(updateClip));
quiet.addEventListener?.('change',()=>visibleClips.forEach(updateClip));
const trace=document.querySelector('.story-frames .trace')
if(trace){
 const fitTrace=()=>{
  const w=trace.clientWidth,h=trace.clientHeight;
  if(!w||!h)return;
  trace.setAttribute('viewBox','0 0 '+w+' '+h);
  const x=w*.66,y=h*.32,u=w*.35,v=h*.69,r=Math.min(w*.104,h*.085)
  trace.querySelector('path').setAttribute('d',[
   'M',-60,h*.23,'C',w*.23,h*.22,x-r,y+r*2,x,y,
   'C',x+r,y-r*2,x-r*1.6,y-r*1.55,x-r*.6,y,
   'C',x+r*.4,y+r*1.55,w*.87,h*.57,w*.65,h*.60,
   'C',w*.47,h*.625,w*.12,h*.39,w*.19,h*.59,
   'C',w*.26,h*.79,u+r*2,v-r,u+r,v+r,
   'C',u,v+r*3,u-r*.36,v+r*.15,u+r*1.4,v+r*.15,
   'S',w*.73,h*.94,w+70,h*.68
  ].join(' '))
 }
 new ResizeObserver(fitTrace).observe(trace);fitTrace()
}
const mark=document.querySelector('footer .wordmark');
if(mark){
 const label=document.createElement('span');label.textContent=mark.textContent;mark.replaceChildren(label);
 const fit=()=>{label.style.transform='scaleX('+mark.clientWidth/Math.max(1,label.offsetWidth)+')'};
 document.fonts?.ready.then(fit);
 new ResizeObserver(fit).observe(mark);
}
