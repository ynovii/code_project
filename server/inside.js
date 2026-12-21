'use strict';
const enter = require('../src/javascripts/motion.js');
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const pressed = (selector,index) => all(selector).forEach((el,i)=>el.setAttribute('aria-pressed',i===index));
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
function play(){}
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
const days=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
const lessons=require('../src/javascripts/week.js');
function openSchedule(){location.href='schedule.html'}
function booking(choice,day){
  location.href='booking.html?choice='+encodeURIComponent(choice);
}
function fillForm(choice){
  $('#choice').textContent=choice;
  const frm=$('form');
  if(frm.elements.channel){
   frm.onchange=()=>{
    const extra=frm.elements.channel.value!=='Звонок';
    $('#handle').hidden=!extra;frm.elements.handle.required=extra;
   };
   if(dialog.open)frm.querySelector('.return-link').onclick=()=>dialog.close();
  }
  let requestID;
  frm.addEventListener('input',()=>{requestID=null;frm.elements.handle.setCustomValidity('')});
  frm.onsubmit=async e=>{
    e.preventDefault();
    if(!frm.elements.consent.checked){frm.elements.consent.reportValidity();return}
    const form=e.currentTarget, phone=form.elements.phone.value.trim(), client=form.elements.client.value.trim();
    const valid=/^[+()0-9 -]+$/.test(phone)&&/^\d{10,15}$/.test(phone.replace(/\D/g,''));
    const channel=form.elements.channel.value,handle=channel==='Звонок'?'':form.elements.handle.value.trim();
    if(!valid||!client||(channel!=='Звонок'&&!handle)){
      const input=!client?form.elements.client:!valid?form.elements.phone:form.elements.handle;
      input.setCustomValidity(!client?'Введи имя':!valid?'Проверь номер телефона':'Укажи имя пользователя');
      input.reportValidity();input.oninput=()=>input.setCustomValidity('');return
    }
    const button=form.querySelector('button.green'),note=form.querySelector('[role=status]');
    if(button.disabled)return;
    const container=form.closest('.request-body');
    button.disabled=true;button.textContent='Отправляем…';note.textContent='';
    try{
      requestID??=crypto.randomUUID();
      const response=await fetch('/api/booking',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:requestID,consent:form.elements.consent.checked,client,phone:phone.replace(/\D/g,''),choice,channel,handle}),signal:AbortSignal.timeout(15000)});
      if(!response.ok||!(await response.json()).accepted)throw Error();
      container.innerHTML='<div class="booked" role="status"><img src="assets/pink-spark.svg" alt=""><h3 id="modal-heading" tabindex="-1">Заявка принята</h3><p>Мы свяжемся с тобой, чтобы подтвердить занятие и время</p><button class="pill green">Готово</button></div>';
      container.querySelector('button').onclick=()=>dialog.open?dialog.close():location.assign('index.html');
      container.querySelector('h3').focus();
    }catch{
      note.textContent='Не удалось подтвердить отправку заявки — попробуй ещё раз или позвони +7 (920) 011-27-77';
      button.disabled=false;button.textContent='Записаться'
    }
  }

}
const courses=[
 ['Танцы','Для детей, подростков, взрослых','Учишься двигаться под музыку технично и свободно, ставим номера, выступаем, ездим на конкурсы — можно и просто танцевать для себя','eimg','Современная хореография|Танцы для детей|Lady Style|Свадебный танец'],
 ['Йога в гамаках','Занятия в группах','Гамак поддерживает тело и помогает мягко вытянуться, почувствовать баланс и расслабиться','studio-aerial','Знакомство с гамаком|Вытяжение|Равновесие|Расслабление'],
 ['Пилатес','Для взрослых','Спокойная практика для мышц корпуса, подвижности и контроля движений','studio-pilates','Работа с мышцами корпуса|Дыхание|Контроль движений|Осанка']
];
const team=[
 ['Юлия','Танцы и Lady Style','imgPhoto','Помогает почувствовать ритм и собрать отдельные движения в танцевальную связку','pink'],
 ['Дарья','Йога в гамаках','imgPhoto1','Показывает, как опираться на гамак, держать равновесие и расслаблять спину','purple'],
 ['Елена','Пилатес','imgPhoto2','Учит чувствовать работу мышц корпуса и контролировать каждое движение','green'],
 ['Анна','Танцы и растяжка','imgImage95','Разбирает связки по шагам и помогает развивать гибкость в комфортном темпе','pink']
];
if($('.options')){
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
all('.singles button').forEach(b=>b.onclick=()=>booking(b.innerText.replace(/\s+/g,' ')));
}
all('figure button').forEach(b=>b.onclick=()=>modal('<img src="'+b.firstElementChild.src+'" alt=""><p id="modal-heading">'+b.firstElementChild.alt+'</p>',true));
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
if($('.quotes')){quotes();all('.pager button').forEach((b,i)=>b.onclick=()=>quotes(i?1:-1));mobile.onchange=()=>quotes()}
if($('.answers')){const faq=[
 ['Можно ли прийти без опыта?', 'Да, в большинство взрослых групп можно прийти с нуля — скажи тренеру, что ты впервые, и он поможет освоиться'],
 ['Есть ли занятия для детей?', 'Да, у нас есть группы для детей и подростков, в том числе танцы для детей 5–7 лет'],
 ['Как записаться на занятие?', 'Выбери занятие в расписании и свяжись с администратором заранее'],
 ['Сколько стоят занятия?', 'Разовое занятие стоит 600 ₽, индивидуальное — 1 700 ₽<br>Абонементы начинаются от 2 000 ₽ за четыре занятия'],
 ['Где вы находитесь?', 'Нижний Новгород, Казанское шоссе, 8к2'],
 ['Можно ли подарить занятия?', 'Уточни у студии, можно ли оформить занятие в подарок, по телефону +7 (920) 011-27-77']
];
$('.answers').innerHTML=faq.map(([q,a],i)=>'<details name="faq" '+(!i?'open':'')+'><summary><span>'+(i+1)+'</span>'+q+'</summary><p>'+a+'</p></details>').join('');

}
// Scroll choreography
const hasDeck=!!$('.deck');
const bar=$('header'),gallery=$('.photos'),shots=all('.photos figure');
const blocks=all('.feature,.story,main section:not(.hero) h2,.tabs,article,.person,.test,.price-grid,.quote,.answers details,.contact,.links,.wordmark,.photos p');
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
 const box=gallery?.getBoundingClientRect();
 if(!hasDeck && (scrollY>44 || scrollY<12)) bar.classList.toggle('floating',scrollY>44);
 if(box&&!reduce.matches&&box.top<innerHeight+180&&box.bottom>-180){
   const progress=Math.max(-1,Math.min(1,(box.top+box.height/2-innerHeight/2)/((innerHeight+box.height)/2)));
   const speed=mobile.matches?[14,-12,12,16,-14,12]:[48,-70,38,-30,-60,66];
   shots.forEach((el,i)=>{
     el.style.setProperty('--shift',progress*speed[i]+'px');
     el.style.setProperty('--tilt',progress*[0,-3,3,0,5,-4][i]+'deg');
     el.style.setProperty('--zoom',1.045+progress*.04);
   })
 }
}
function queueScroll(){if(!scheduled){scheduled=true;requestAnimationFrame(scrollLayout)}}
addEventListener('scroll',queueScroll,{passive:true});addEventListener('resize',queueScroll);scrollLayout();
const params=new URLSearchParams(location.search);
if($('.calendar')){
 const fields=['Направление','Возраст','Преподаватель','Настроение'];
 const defaults=['Все направления','Все возрасты','Все тренеры','Любое'];
 const list=lessons.flatMap((rows,d)=>rows.map(([time,name,age],i)=>{
  const yoga=name.startsWith('Йога'),pil=name==='Пилатес';
  const coach=yoga?'Дарья':pil?'Елена':'Юлия';
  const goal=yoga?(['13:00','14:00','17:00'].includes(time)?'Укрепить спину':'Расслабиться'):pil?'Стать сильнее':age==='Дети'?'Повеселиться':'Зарядиться';
  return {d,i,time,data:[name,age,coach,goal],tone:yoga?'pink':pil?'purple':'green'};
 }));
 let week=[11,18,25].includes(+params.get('week'))?+params.get('week'):18;
 let day=Number(params.get('day')??2);if(!days[day])day=2;
 $('.calendar-controls').innerHTML=fields.map((f,i)=>'<div class="picker"><select hidden aria-label="'+f+'"><option value="">'+defaults[i]+'</option>'+[...new Set(list.map(r=>r.data[i]))].map(t=>'<option>'+t+'</option>').join('')+'</select></div>').join('');
 const filters=all('.calendar-controls select'),arrows=all('.range button');
 filters.forEach((s,i)=>{s.value=params.get('f'+i)||'';s.onchange=()=>render(true)});
 if(params.has('type')&&!params.has('f0'))filters[0].value=courses[Number(params.get('type'))]?.[0]||'';
 const pickers=filters.map((select,i)=>makePicker(select,fields[i],i));
 const mq=matchMedia('(max-width:900px)');
 function render(jump=false){
  const focusDay=document.activeElement.closest('.calendar-days');
  pickers.forEach(sync=>sync());
  const valid=list.filter(r=>filters.every((s,i)=>!s.value||s.value===r.data[i]||(!i&&s.value==='Танцы'&&r.data[0]==='Lady Style')));
  if(jump&&valid.length&&!valid.some(r=>r.d===day))day=valid[0].d;
  const query=new URLSearchParams({week,day});
  filters.forEach((s,i)=>query.set('f'+i,s.value));
  if(location.protocol!=='file:')history.replaceState(null,'','?'+query);
  $('.range b').textContent=week+'–'+(week+6)+' октября';
  arrows[0].disabled=week===11;arrows[1].disabled=week===25;
  $('.calendar-days').innerHTML=days.map((n,i)=>'<button aria-pressed="'+(day===i)+'">'+n+'<b>'+(week+i)+'</b></button>').join('');
  all('.calendar-days button').forEach((b,i)=>b.onclick=()=>{day=i;render()});
  const slot=r=>'<a class="class-time '+r.tone+'" href="booking.html?'+query+'&slot='+r.i+'&selected='+r.d+'"><time>'+r.time+'</time><div><b>'+r.data[0]+'</b><span>Тренер: '+r.data[2]+'</span><span>'+r.data[1]+'</span><span class="mood">'+r.data[3]+'</span></div></a>';
  const empty='<p class="empty">Попробуй другой день или измени фильтры</p>';
  let html='';
  if(mq.matches){
   const full=['Понедельник','Вторник','Среда','Четверг','Пятница','Суббота','Воскресенье'];
   html='<h3>'+full[day]+', '+(week+day)+'</h3>'+(valid.filter(r=>r.d===day).map(slot).join('')||empty);
  }else if(valid.length){
   html='<table><thead><tr><th>Время</th>'+days.map((d,i)=>'<th>'+d+'<br>'+(week+i)+' окт</th>').join('')+'</tr></thead><tbody>';
   for(let h=11;h<=17;h++){
    html+='<tr><th>'+h+':00</th>'+days.map((_,d)=>'<td>'+valid.filter(r=>r.d===d&&parseInt(r.time)===h).map(slot).join('')+'</td>').join('')+'</tr>';
   }
   html+='</tbody></table>';
  }else html=empty;
  $('.agenda').innerHTML=html;
  all('.class-time').forEach((el,i)=>el.style.setProperty('--lag',Math.min(i,8)*17+'ms'));
  if(focusDay)all('.calendar-days button')[day]?.focus({preventScroll:true});
 }
 arrows.forEach((b,i)=>b.onclick=()=>{week+=i?7:-7;render()});
 mq.onchange=()=>render();render(!params.has('day'));
}
all('.events button').forEach(b=>b.onclick=()=>all('.events button').forEach(el=>el.setAttribute('aria-expanded',el===b)));
if($('.return-link'))all('.request-top a,.return-link').forEach(a=>a.onclick=e=>{
 if(document.referrer.startsWith(location.origin+'/')&&history.length>1){e.preventDefault();history.back()}
});
if($('#choice')){
 const teacher=team[Number(params.get('teacher')??-1)];
 const day=Number(params.get('selected')??params.get('day')??-1),slot=lessons[day]?.[Number(params.get('slot')??-1)];
 let choice=params.get('choice')?.slice(0,160)||'Помогите подобрать направление и время';
 if(teacher)choice=teacher[0]+' — '+teacher[1];
 if(slot){
  choice=days[day]+(params.has('week')?' '+(Number(params.get('week'))+day)+' октября ':' ')+slot.join(' — ');
  $('#change').href='schedule.html?day='+day+'&type='+Number(params.get('type'));
  if(params.has('week')){params.delete('slot');params.delete('selected');$('#change').href='schedule.html?'+params}
  $('#change').textContent='Изменить занятие';
 }
 fillForm(choice);
}

// Both grid tracks share one end point. The browser handles all pinning.
// JavaScript only measures on layout changes and updates the navigation state.
function mountDeck(deck) {
 const pile=deck.querySelector('.pile');
 const cards=Array.from(pile.children);
 const title=deck.querySelector('.deck-title');
 const h1=title.querySelector('h1');
 deck.style.setProperty('--count',cards.length);
 const steps=document.createElement('div');
 steps.className='deck-steps';
 steps.setAttribute('role','group');
 steps.setAttribute('aria-label','Перейти к карточке');
 const controls=cards.map((card,i)=>{
   const btn=document.createElement('button');
   btn.type='button';
   btn.title=card.querySelector('h2').textContent;
   btn.setAttribute('aria-label',btn.title);
   btn.setAttribute('aria-controls',card.id);
   btn.style.setProperty('--tone',getComputedStyle(card).getPropertyValue('--accent'));
   btn.onclick=e=>{
     reveal(i,!e.detail);
     if(!e.detail)card.querySelector('h2').focus({preventScroll:true});
   };
   steps.append(btn);
   return btn;
 });
 title.append(steps);
 let step=0,active=-1,queued=false,free=true;
 function update(){
   queued=false;
   if(!step||free)return;
   const index=Math.max(0,Math.min(cards.length-1,Math.round(-deck.getBoundingClientRect().top/step)));
   if(index!==active){
     controls.forEach((b,i)=>b.setAttribute('aria-current',i===index?'step':'false'));
     active=index;
   }
 }
 function measure(){
   if(dialog.open)return;
   const pin=h1.getBoundingClientRect().height;
   const available=deck.querySelector('.screen-height').getBoundingClientRect().height-pin-16;
   deck.style.removeProperty('--fit');
   let height=cards[0].getBoundingClientRect().height;
   if(height>available){
     deck.style.setProperty('--fit',Math.ceil(height-available)+'px');
     height=cards[0].getBoundingClientRect().height;
   }
   free=reduce.matches||height>available+1;
   step=height+parseFloat(getComputedStyle(pile).rowGap);
   deck.style.setProperty('--card-height',height+'px');
   deck.style.setProperty('--pin',pin+'px');
   deck.classList.toggle('free',free);
   update();
 }
 function reveal(i,instant=false){
   const y=deck.getBoundingClientRect().top+scrollY;
   const target=free?cards[i].getBoundingClientRect().top+scrollY-$('header').getBoundingClientRect().bottom-14:y+i*step;
   window.scrollTo({top:Math.max(0,Math.ceil(target)),behavior:instant||reduce.matches?'instant':'smooth'});
 }
 cards.forEach((card,i)=>{
   card.addEventListener('focusin',e=>{
     if(free||dialog.open||!e.target.matches(':focus-visible'))return;
     const pos=deck.getBoundingClientRect().top+i*step;
     if(Math.abs(pos)>2)reveal(i,true);
   });
   card.querySelector('.enroll').addEventListener('click',e=>{
     if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
     e.preventDefault();
     modal($('#enroll').innerHTML);
     fillForm(e.currentTarget.dataset.choice);
     dialog.querySelector('input').focus();
   });
 });
 const screen=document.createElement('div');
 screen.className='screen-height';screen.setAttribute('aria-hidden','true');deck.append(screen);
 const observer=new ResizeObserver(measure);
 observer.observe(screen);
 observer.observe(h1);
 addEventListener('scroll',()=>{
   if(!queued&&!free){queued=true;requestAnimationFrame(update)}
 },{passive:true});
 dialog.addEventListener('close',measure);
 reduce.addEventListener?.('change',measure);
 measure();
 document.fonts?.ready.then(()=>{
   measure();
   const index=Number(params.get('show'));
   if(Number.isInteger(index)&&index>0&&cards[index]&&scrollY<2)reveal(index,true);
 });
 return reveal;
}
if($('.deck')){
 const revealCard=mountDeck($('.deck'));
 const finder=$('.finder');
 if(finder){
   const intro=$('.finder-intro'),test=finder.querySelector('.test');
   const start=finder.querySelector('.start-quiz');
   start.onclick=e=>{
     if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
     e.preventDefault();
     intro.hidden=true;test.hidden=false;
     require('../src/javascripts/quiz.js')(test,booking,index=>{
       const i=[1,0,2][index];
       revealCard(i,true);
       all('.sheet h2')[i].focus({preventScroll:true});
     },()=>{
       test.hidden=true;intro.hidden=false;
       start.focus({preventScroll:true});
     });
     finder.scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'});
   };
 }
}

// Keep one filter value for the URL, results and the keyboard-accessible picker.
function makePicker(select,label,i){
 const root=select.parentElement;
 const toggle=document.createElement('button'), list=document.createElement('div');
 toggle.type='button';toggle.className='picker-toggle';
 toggle.innerHTML='<small>'+label+'</small><strong></strong>';
 list.id='choices-'+i;list.className='options-list';list.hidden=true;
 list.setAttribute('role','listbox');list.setAttribute('aria-label',label);
 toggle.setAttribute('aria-haspopup','listbox');
 toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls',list.id);
 root.append(toggle,list);
 const options=Array.from(select.options,(o,index)=>{
   const item=document.createElement('button');
   item.type='button';item.setAttribute('role','option');item.tabIndex=-1;
   item.textContent=o.text;list.append(item);
   item.onclick=()=>{select.selectedIndex=index;close(true);select.dispatchEvent(new Event('change',{bubbles:true}))};
   return item
 });
 function sync(){
   if(select.selectedIndex<0)select.selectedIndex=0;
   toggle.lastElementChild.textContent=select.selectedOptions[0].text;
   root.classList.toggle('picked',!!select.value);
   options.forEach((b,j)=>b.setAttribute('aria-selected',select.selectedIndex===j))
 }
 function close(refocus=false){
   list.hidden=true;toggle.setAttribute('aria-expanded','false');
   if(refocus)toggle.focus({preventScroll:true})
 }
 function open(){
   const rect=toggle.getBoundingClientRect();
   const above=rect.top-90,below=innerHeight-rect.bottom-16;
   const up=below<240&&above>below;
   list.classList.toggle('up',up);
   list.style.maxHeight=Math.max(128,Math.min(350,up?above:below))+'px';
   list.hidden=false;toggle.setAttribute('aria-expanded','true');
   options[select.selectedIndex].focus({preventScroll:true});
   list.scrollTop=Math.max(0,options[select.selectedIndex].offsetTop-list.clientHeight/2);
 }
 toggle.onclick=()=>list.hidden?open():close();
 root.onkeydown=e=>{
   if(e.key==='Escape'&&!list.hidden){e.preventDefault();close(true);return}
   if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
   e.preventDefault();
   if(list.hidden){open();return}
   const n=options.indexOf(document.activeElement);
   const next=e.key==='Home'?0:e.key==='End'?options.length-1:n+(e.key==='ArrowDown'?1:-1);
   options[(next+options.length)%options.length].focus()
 };
 root.onfocusout=e=>{if(e.relatedTarget&&!root.contains(e.relatedTarget))close()};
 document.addEventListener('pointerdown',e=>{if(!root.contains(e.target))close()});
 return sync
}
