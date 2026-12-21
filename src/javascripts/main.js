'use strict';
const enter = require('./motion.js');
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const pressed = (selector,index) => all(selector).forEach((el,i)=>el.setAttribute('aria-pressed',i===index));
const hero=$('.hero'), scenes=all('.scene'), videos=scenes.map(el=>el.querySelector('video')), pause=$('.motion-control');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const duration=6400, sweep=2100;
const week=require('./week.js').flat();
all('[data-week]').forEach(fact=>{

 const count=week.filter(([,style])=>['Танцы','Lady Style'].includes(style)).length;
 const word=count%10===1&&count%100!==11?'занятие':[2,3,4].includes(count%10)&&![12,13,14].includes(count%100)?'занятия':'занятий';
 fact.querySelector('strong').textContent=count;fact.querySelector('strong').dataset.val=count;
 fact.querySelector('span').innerHTML=word+' по танцам'+'<br>в неделю';
});
videos.forEach(v=>{v.defaultPlaybackRate=.8;v.playbackRate=.8});
let current=0, stopped=reduce.matches, visible=true, timer, startX, startY, serial=0;
// Cubics in the source videos' 1440 × 810 space. Each turn changes depth
// outside the silhouette, sharing an endpoint and tangent with the next.
const curves=[
 ['#ffa6f1',48,[-1500,535],[
  [-200,680,-50,152,247,152],
  [421,152,283,556,483,556],
  [658,556,500,165,692,165],
  [875,165,725,574,922,574],
  [1130,574,1140,276,1500,398],
  [1860,520,2300,640,2900,390]]],
 ['#c5f776',39,[-1500,390],[
  [-260,110,961,-30,961,185],
  [961,354,456,46,456,245],
  [456,420,1085,239,1085,451],
  [1085,631,367,349,367,555],
  [367,808,1630,384,2900,610]]],
 ['#b19afa',35,[-1500,360],[
  [-200,76,959,17,959,175],
  [959,362,485,67,485,241],
  [485,427,1028,195,1028,391],
  [1028,554,377,245,377,455],
  [377,697,1760,304,2900,526]]]
];
const ns='http://www.w3.org/2000/svg';
const tracks=scenes.map((scene,i)=>{
 const [color,width,start,turns]=curves[i],v=videos[i];
 scene.style.setProperty("--ribbon",color);
 const layers=[0,1].map(()=>{
  const svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 1440 810');svg.setAttribute('aria-hidden','true');
  svg.classList.add('flow');return svg
 });
 const film=document.createElement('div');film.className='film';
 v.before(film);film.append(layers[0],v,layers[1]);
 let point=start,total=0;
 const parts=turns.map((coords,j)=>{
  const path=document.createElementNS(ns,'path');
  path.setAttribute('d','M'+point+' C'+coords);
  path.setAttribute('stroke',color);path.setAttribute('stroke-width',width);
  path.setAttribute('stroke-linecap','round');path.setAttribute('fill','none');
  layers[j%2].append(path);
  const length=path.getTotalLength(),offset=total;
  total+=length;point=coords.slice(-2);
  return {path,length,offset}
 });
 let from=0,to=total;
 function bounds(){
   const b=film.getBoundingClientRect(),h=hero.getBoundingClientRect();
   if(!b.width)return;
   function find(x,segments){
    for(const {path,length,offset} of segments){
     if(path.getPointAtLength(length).x<x)continue;
     let l=0,r=length;
     for(let j=0;j<16;j++){let mid=(l+r)/2;if(path.getPointAtLength(mid).x<x)l=mid;else r=mid}
     return offset+(l+r)/2
    }
    return total
   }
   from=find((h.left-b.left)*1440/b.width-75,parts);
   to=find((h.right-b.left)*1440/b.width+75,parts.slice(-1));
 }
 const resize=new ResizeObserver(()=>{bounds();draw(time)});
 let time=0;
 function draw(ms){
  time=ms;
  const ease=t=>{t=Math.min(1,Math.max(0,t));return t*(1.3-.3*t)};
  const head=from+(to-from)*ease(ms/sweep),tail=from+(to-from)*(1-ease((duration-ms)/sweep));
  for(const {path,length,offset} of parts){
   const a=Math.max(0,tail-offset),b=Math.min(length,head-offset);
   path.style.opacity=b>a?1:0;
   if(b<=a)continue;
   path.style.strokeDasharray=a===0&&b===length?'none':(b-a)+' '+(length+2);
   path.style.strokeDashoffset=-a;
  }
 }
 resize.observe(film);resize.observe(hero);bounds();draw(0);return draw
});
let elapsed=0,stamp=0,raf=0;
function advance(now){
 elapsed+=Math.max(0,now-stamp);stamp=now;
 if(elapsed>=duration){show(current+1);return}
 tracks[current](elapsed);hero.style.setProperty('--played',elapsed/duration);raf=requestAnimationFrame(advance);
}

function count(el) {

  const end=Number(el.dataset.val), start=Number(el.dataset.start||0), then=performance.now(), token=serial;
  function tick(now) {
    if(token!==serial)return;
    const t=stopped?1:Math.min(1,(now-then)/930);
    el.textContent=(start+(end-start)*(1-(1-t)**3)).toFixed(end%1?1:0).replace('.',',');
    if(end===10) $('.years').textContent=['лет','год','года','года','года'][Number(el.textContent)]||'лет';
    if(t<1)requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
function play(){
  cancelAnimationFrame(raf);
  pause.textContent=stopped?'Продолжить анимацию':'Приостановить анимацию';
  hero.classList.toggle('on-hold',stopped||!visible||document.hidden||$('dialog').open);

  const v=videos[current];
  if(stopped||!visible||document.hidden||$('dialog').open){v?.pause();return}
  if(v&&!v.ended)v.play()?.catch(()=>{});
  stamp=performance.now();raf=requestAnimationFrame(advance);
}
async function show(i){
  const next=(i+scenes.length)%scenes.length, v=videos[next], token=++serial;
  if(serial>1&&v&&v.readyState<2&&!v.error)await Promise.race([new Promise(res=>v.addEventListener('loadeddata',res,{once:true})),new Promise(res=>setTimeout(res,900))]);
  if(token!==serial)return;
  videos[current]?.pause();current=next; elapsed=stopped?duration/2:100; tracks[next](elapsed);
  if(v?.readyState>0)v.currentTime=0;
  if (v?.error) v.classList.add('still');
  scenes.forEach((s,j)=>{s.classList.toggle('active',j===next);s.setAttribute('aria-hidden',j!==next)});
  pressed('.dots button',next);
  hero.style.setProperty('--tone',curves[next][0]);
  hero.style.setProperty('--played',elapsed/duration);
  scenes[next].querySelectorAll('[data-val]').forEach(count);play();
}
reduce.addEventListener?.('change',()=>{stopped=reduce.matches;show(current)});
function toggleMotion(){
  stopped=!stopped;
  if(stopped){elapsed=Math.min(duration-sweep,Math.max(elapsed,sweep));tracks[current](elapsed);hero.style.setProperty("--played",elapsed/duration)}
  play()
}
pause.onclick=toggleMotion;
all('.dots button').forEach((el,i)=>el.onclick=()=>{if(current===i)toggleMotion();else show(i)});
hero.onkeydown=e=>{if(e.target===hero&&e.key===' '){e.preventDefault();toggleMotion()}if(e.key==='ArrowRight')show(current+1);if(e.key==='ArrowLeft')show(current-1)};
hero.ontouchstart=e=>{startX=e.touches[0].clientX;startY=e.touches[0].clientY};
hero.ontouchend=e=>{const dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-startY))show(current+(dx<0?1:-1))};
document.addEventListener('visibilitychange',play);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;play()}).observe(hero);
show(0);

const burger=$('.burger'), dialog=$('dialog');
function menu(on){burger.setAttribute('aria-expanded',on);$('nav').classList.toggle('open',on);burger.setAttribute('aria-label',on?'Закрыть меню':'Открыть меню')}
$('header').addEventListener('focusout',e=>{if(e.relatedTarget&&!$('header').contains(e.relatedTarget))menu(false)});
matchMedia('(max-width:920px)').addEventListener?.('change',()=>menu(false));
burger.onclick=()=>menu(burger.getAttribute('aria-expanded')==='false');
document.addEventListener('click',e=>{if(!e.target.closest('.burger'))menu(false);if(e.target.closest('[data-schedule]'))openSchedule()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&burger.getAttribute('aria-expanded')==='true'){menu(false);burger.focus()}});
function modal(html,photo=false){
  dialog.classList.toggle('photo',photo);$('#modal-body').innerHTML=html;
  if(!dialog.open)dialog.showModal();dialog.scrollTop=0;play();
}
$('.close').onclick=()=>dialog.close();
dialog.onclose=play;
dialog.onclick=e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()};
function openSchedule(){location.href='schedule.html'}
function booking(choice,day){
  location.href='https://dance-fit-space-nn.twiggypopcorn64.chatgpt.site/booking?choice='+encodeURIComponent(choice);
}
const courses=[
 ['Для детей, подростков и взрослых','Разучиваем связки под музыку и ставим номера — можно выступать на конкурсах или танцевать для себя','dance-class'],
 ['Занятия в группах','Гамак поддерживает тело и помогает мягко вытянуться, почувствовать баланс и расслабиться','aerial-class'],
 ['Для взрослых','Спокойная практика для мышц корпуса, подвижности и контроля движений','pilates-class']
];
const courseLinks=all('.tabs a');
function course(i){
  const [group,text,photo]=courses[i],link=courseLinks[i],name=link.lastChild.textContent;
  const cover=$('.cover');
  if(cover.dataset.index===String(i))return;
  if(cover.dataset.index){enter($('.course'));enter($('article p'),35,6)}
  courseLinks.forEach((a,j)=>a.classList.toggle('selected',j===i));
  cover.href=link.getAttribute('href');
  cover.setAttribute('aria-label',name+' — о направлении');
  cover.dataset.index=i;
  $('.course').src='assets/'+photo+'.webp';$('.course').alt=name;
  $('article h3').textContent=group;$('article p').textContent=text;
}
courseLinks.forEach((a,i)=>{
 a.onfocus=()=>course(i);
 a.onmouseenter=()=>{if(matchMedia('(hover:hover)').matches)course(i)}
});
course(0);
const team=[
 ['Юлия','Танцы и Lady Style','imgPhoto','Помогает почувствовать ритм и собрать отдельные движения в танцевальную связку','pink'],
 ['Дарья','Йога в гамаках','imgPhoto1','Показывает, как опираться на гамак, держать равновесие и расслаблять спину','purple'],
 ['Елена','Пилатес','imgPhoto2','Учит чувствовать работу мышц корпуса и контролировать каждое движение','green'],
 ['Анна','Танцы и растяжка','imgImage95','Разбирает связки по шагам и помогает развивать гибкость в комфортном темпе','pink']
];
$('.team').innerHTML=team.map(([name,course,img,about,color])=>'<button class="person" style="--hover:var(--'+color+')"><img loading="lazy" src="assets/'+img+'.webp" alt=""><div><h3>'+name+'</h3><small>'+course+'</small></div><img class="arrow" src="assets/img2.svg" alt=""></button>').join('');
all('.person').forEach((b,i)=>b.onclick=()=>{
  const [name,subject,img,text]=team[i];
  modal('<h3 id="modal-heading">'+name+'</h3><p><b>'+subject+'</b></p><p>'+text+'</p><button id="join" class="pill green">Записаться</button>');
  $('#join').onclick=()=>booking(subject+' — '+name);
  $('#join').insertAdjacentHTML('afterend','<a class="detail" href="teachers.html?show='+[0,3,2,1][i]+'">Профиль преподавателя</a>')
});
require('./quiz.js')($('.test'),booking,i=>{location.href=courseLinks[i].href});
const money=n=>String(n).replace(/(\d)(?=\d{3}$)/,'$1 ')+' ₽';
$('.options').innerHTML=[4,8,12,16].map(n=>'<button>'+n+(n===4?' занятия':' занятий')+'</button>').join('');
function selectPass(i){
  enter($('.amount strong'),0,7)
  const n=4*(i+1),price=[2000,3000,3700,4400][i];pressed('.options button',i);
  $('.amount strong').textContent=money(price);$('.amount span').textContent=(price%n?'≈ ':'')+money(Math.round(price/n))+' за занятие';
  $('.ticket span').textContent='На '+money(n*600-price)+' дешевле разовых занятий';
  $('.ticket button').onclick=()=>booking('Абонемент — '+$('.options [aria-pressed=true]').textContent+' — '+money(price))
}
all('.options button').forEach((b,i)=>b.onclick=()=>selectPass(i));selectPass(0);
all('figure button:has(img)').forEach(b=>b.onclick=()=>modal('<img src="'+b.firstElementChild.src+'" alt=""><p id="modal-heading">'+b.firstElementChild.alt+'</p>',true));
const reviews=[
 ['Танцы для детей','Всегда идёт на танцы с радостью и возвращается с улыбкой','Яна Ш','10 ноября 2026'],
 ['Йога в гамаках','Тело становится гибким, подтянутым и в то же время сильным','Елена Б','7 февраля 2026'],
 ['Йога и пилатес','Занятия йогой и пилатесом отлично помогают снять напряжение и получить хорошее настроение!','Вероника','11 марта 2023'],
 ['Танцы для детей','Девочки посещают танцы из года в год, образуя дружные команды','Елена Л','7 февраля 2026'],
 ['Йога в гамаках','Говорит, что на занятиях и нагрузка есть и расслабиться можно','Евгения Ш','12 ноября 2024'],
 ['Йога и пилатес','Хожу сюда на йогу и на пилатес<br>Здорово, что рядом с домом есть возможность ходить на такие занятия','Юлия Е','12 декабря 2025']
];
let page=0;
const mobile=matchMedia('(max-width:700px)');
function quotes(delta=0){
  const per=mobile.matches?1:3,total=reviews.length/per;
  page=(page+delta+total)%total;
  $('.quotes').innerHTML=reviews.slice(page*per,(page+1)*per).map(([dir,quote,name,date])=>'<div class="quote"><div>★★★★★<small>'+dir+'</small></div><p>«'+quote+'»</p><div><i>'+name[0]+'</i><b>'+name+'</b><time>'+date+'</time></div></div>').join('');
  $('.pager span').textContent='0'+(page+1)+' / 0'+total;
}
quotes();all('.pager button').forEach((b,i)=>b.onclick=()=>quotes(i?1:-1));mobile.onchange=()=>quotes();
const faq=[
 ['Можно ли прийти без опыта?', 'Да, в большинство взрослых групп можно прийти с нуля — скажи тренеру, что ты впервые, и он поможет освоиться'],
 ['Есть ли занятия для детей?', 'Да, у нас есть группы для детей и подростков, в том числе танцы для детей 5–7 лет'],
 ['Как записаться на занятие?', 'Выбери занятие в расписании и свяжись с администратором заранее'],
 ['Сколько стоят занятия?', 'Разовое занятие стоит 600 ₽, индивидуальное — 1 700 ₽<br>Абонементы начинаются от 2 000 ₽ за четыре занятия'],
 ['Где вы находитесь?', 'Нижний Новгород, Казанское шоссе, 8к2'],
 ['Можно ли подарить занятия?', 'Уточни у студии, можно ли оформить занятие в подарок, по телефону +7 (920) 011-27-77']
];
$('.answers').innerHTML=faq.map(([q,a],i)=>'<details name="faq" '+(!i?'open':'')+'><summary><span>'+(i+1)+'</span>'+q+'</summary><p>'+a+'</p></details>').join('');

// Scroll choreography
const bar=$('header'),gallery=$('.photos'),shots=all('.photos figure');
const blocks=all('main section:not(.hero) h2,.tabs,article,.person,.test,.price-grid,.quote,.answers details,.contact,.links,.wordmark,.photos p');
const reveal=new IntersectionObserver(entries=>{
 for(const e of entries)if(e.isIntersecting){
  e.target.classList.remove('waiting');reveal.unobserve(e.target);
 }
},{rootMargin:'0px 0px 4% 0px'});
if(!reduce.matches)blocks.forEach((el,i)=>{
 if(el.getBoundingClientRect().top<innerHeight)return;
 el.classList.add('rise','waiting');el.style.setProperty('--delay',(i%3)*55+'ms');reveal.observe(el)
});
let scheduled=false;
function scrollLayout(){
 scheduled=false;
 const box=gallery.getBoundingClientRect();
 if(scrollY>44 || scrollY<12) bar.classList.toggle('floating',scrollY>44);
 if(!reduce.matches&&box.top<innerHeight+180&&box.bottom>-180){
   const progress=Math.max(-1,Math.min(1,(box.top+box.height/2-innerHeight/2)/((innerHeight+box.height)/2)));
   const t=Math.min(1,Math.max(0,(innerHeight-box.top)/(innerHeight+box.height)*1.46));
   $('.trace path').style.strokeDashoffset=1-t;
   const speed=innerWidth<=1100?[14,-12,12,16,-14,12]:[30,-44,28,-24,-40,42];
   shots.forEach((el,i)=>{
     el.style.setProperty('--shift',progress*speed[i]+'px');
     el.style.setProperty('--tilt',(mobile.matches?[-2.2,4.5,-5,2.4,-4.6,3][i]:[-1.3,4,-4,2,-1,-1][i])+progress*[0,-3,3,0,5,-4][i]+'deg');
     el.style.setProperty('--zoom',1.045+progress*.04);
   })
 }
}
function queueScroll(){if(!scheduled){scheduled=true;requestAnimationFrame(scrollLayout)}}
addEventListener('scroll',queueScroll,{passive:true});addEventListener('resize',queueScroll);scrollLayout();
