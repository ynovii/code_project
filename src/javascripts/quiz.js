// Shared by the home page and the inline course finder.
module.exports=function mountQuiz(root,booking,showCourse,close){
const $=selector=>root.querySelector(selector);
const all=selector=>[...root.querySelectorAll(selector)];
const questions=[
 ['Для кого подбираем занятие?', 'для себя', 'для ребёнка', 'для подростка', 'для пары (свадебный танец)'],
 ['Как хочется двигаться?', 'Под музыку','Мягко и с опорой','С акцентом на мышцы корпуса'],
 ['Как удобнее заниматься?', 'В группе','Индивидуально','Пока хочу посмотреть']
];
const results=[
 ['Танцы','Начнёте с ритма и базовых движений, затем разучите короткие связки под музыку и соберёте их в танец'],
 ['Йога в гамаках','С опорой на гамак освоите базовые положения, мягкую растяжку и упражнения на баланс'],
 ['Пилатес','В спокойном темпе поработаете с дыханием, осанкой и мышцами корпуса'],
 ['Свадебный танец','Подберёте движения под вашу музыку и отрепетируете шаги и переходы в своём темпе']
];
let answers=[];
function quiz(step=0,initial=false){
  function focusHeading(){
    if(initial&&!close)return;
    const h=$('h3');h.tabIndex=-1;h.focus({preventScroll:true});
  }
  if(step===3){
    const pair=answers[0]===3,[name,desc]=results[pair?3:answers[1]];
    const look=!pair&&answers[2]===2;
    root.innerHTML='<div class="result"><h3>'+name+'</h3><p>'+desc+'</p><button class="pill green">'+(look?'Посмотреть направление':'Записаться')+'</button><button class="pill muted">Пройти ещё раз</button></div>';
    focusHeading();
    $('.result .green').onclick=()=>{if(look){showCourse(answers[1])}else booking(pair?name:[name,questions[0][answers[0]+1],questions[2][answers[2]+1]].join(' — '))};
    $('.result .muted').onclick=()=>{answers=[];quiz()};return;
  }
  const [title,...opts]=questions[step];
  root.innerHTML='<div class="question"><h3>'+title+'</h3><span><small>Вопрос '+(step+1)+' из 3</small>'+[0,1,2].map(n=>'<i class="'+(n<=step?'on':'')+'"></i>').join('')+'</span></div><div class="choices">'+opts.map((a,i)=>'<button><span>'+(i+1)+'</span>'+a+'</button>').join('')+'</div><div class="quiz-nav"><button class="pill muted">Назад</button><button class="pill green">Далее</button></div>';
  focusHeading();
  const next=$('.quiz-nav .green'),back=$('.quiz-nav .muted');
  function update(){all('.choices button').forEach((el,i)=>el.setAttribute('aria-pressed',i===answers[step]));next.disabled=answers[step]===undefined}
  update();back.disabled=!step&&!close;if(!step&&close)back.textContent='Закрыть';back.onclick=()=>step?quiz(step-1):close?.();
  all('.choices button').forEach((b,i)=>b.onclick=()=>{answers[step]=i;update()});
  next.onclick=()=>quiz(answers[0]===3?3:step+1);
}
quiz(0,true);
};
