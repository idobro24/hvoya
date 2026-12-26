{
const VER=+(/v=(\d+)/.exec(document.currentScript.src)||[])[1]||0;
const $=s=>document.querySelector(s),view=$('#view'),over=$('#over'),sheet=$('#sheet');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const pic=p=>`img/${p==='cc'?'cow':p}.jpg`;
// Лёгкая миниатюра для списков. Если её нет, берётся большая картинка
const th=p=>`src="img/s/${p==='cc'?'cow':p}.webp" data-full="${pic(p)}"`;
document.addEventListener('error',e=>{const f=e.target.dataset?.full;if(f){delete e.target.dataset.full;e.target.src=f}},true);
const title=p=>p==='cc'?'Корова и кошка':POSES[p].n;
const plural=(n,a,b,c)=>{const x=n%100,y=n%10;return n+' '+(x>10&&x<15?c:y===1?a:y>1&&y<5?b:c)};
const key=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
// iOS в установленном приложении занижает высоту страницы без прокрутки, поэтому берём высоту самого экрана
if(navigator.standalone===true){
  const root=document.documentElement,fit=()=>{const wide=matchMedia('(orientation: landscape)').matches,a=screen.width,b=screen.height;root.style.setProperty('--screen-h',(wide?Math.min(a,b):Math.max(a,b))+'px')};
  root.classList.add('ios-app');fit();addEventListener('resize',fit);addEventListener('orientationchange',()=>setTimeout(fit,300))}
// Записи хранятся только в телефоне
const KEY='hvoya.v1';
let db={min:10,snd:'forest',log:[],my:[],draft:null,mix:{t:['legs','flex','back'],p:null,m:0},care:[],pre:5,br:{n:5,o:4}};
try{db={...db,...JSON.parse(localStorage.getItem(KEY)||localStorage.getItem('roscha.v1')||'{}')}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}};

setSafe(db.care,db.pre);
const careTxt=a=>a.map(c=>CARES[c].toLowerCase()).join(', ');
let tab='home',find='',grp='',month=new Date(),picked=key(new Date());
month.setDate(1);

function nowSet(){const h=new Date().getHours();return h>=5&&h<11?'am':h>=11&&h<17?'back':h>=17&&h<21?'pm':'night'}
// Поиск поз: по названию и разделу, «ё» и «е» равны, «Воин 3» находит «Воин III»
const norm=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]+/g,' ').replace(/(^| )([123])(?= |$)/g,(_,a,n)=>a+'i'.repeat(n)).trim();
const groups=()=>[...new Set(Object.values(POSES).map(p=>p.g))].sort((a,b)=>(a==='Для опытных')-(b==='Для опытных'));
const found=()=>`<p class="soft none" role="status"></p><button class="ghost" data-allposes hidden>Показать все позы</button>`+groups().map(g=>`<section data-of="${g}"><h2>${g}</h2>${g==='Для опытных'?'<p class="soft">Только после разогрева, а осваивать лучше с инструктором. В готовые занятия эти позы не входят.</p>':''}<div class="grid">${Object.keys(POSES).filter(k=>POSES[k].g===g).map(k=>`<button data-pose="${k}"><img ${th(k)} alt=""><span>${POSES[k].n}<small hidden>лучше пропустить</small></span></button>`).join('')}</div></section>`).join('');
// Список рисуется один раз, поиск только прячет лишнее, поэтому картинки не моргают
let posesEl=null;
function filter(){
  const w=norm(find).split(' ').filter(Boolean),hit=k=>{const t=' '+norm(POSES[k].n+' '+POSES[k].g);return w.every(x=>/^i+$/.test(x)?(t+' ').includes(' '+x+' '):t.includes(x))};
  let n=0;
  posesEl.querySelectorAll('[data-of]').forEach(s=>{let c=0;if(!grp||s.dataset.of===grp)s.querySelectorAll('[data-pose]').forEach(b=>{if(!(b.hidden=!hit(b.dataset.pose)))c++});s.hidden=!c;n+=c});
  const p=posesEl.querySelector('.none');p.hidden=!w.length;p.textContent=n?plural(n,'поза','позы','поз'):`Ничего не нашлось${grp?` в разделе «${grp}»`:''}. Попробуй написать короче.`;
  posesEl.querySelector('[data-allposes]').hidden=!!n;
  posesEl.querySelectorAll('[data-pose] small').forEach(x=>x.hidden=!avoid(x.closest('button').dataset.pose));
  posesEl.querySelectorAll('[data-grp]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.grp===grp))}
function clearFind(){find=grp='';if(posesEl){posesEl.querySelector('#find').value='';filter()}}
const tuneBtn=()=>`<button class="tune" data-tune><b>Настроить занятие</b><small>${db.care.length?'Беречь: '+careTxt(db.care)+'. ':''}${db.pre?`Пауза на смену позы ${db.pre} сек`:'Без паузы на смену позы'}</small></button>`;
const screens={
home(){
  let c=nowSet();if(!fitsMe(c,db.min))c=['pm','night','back','lie','am','stand','seat'].find(k=>fitsMe(k,db.min))||c;
  const s=SETS[c];
  return `<div class="hero"><h1>Хвоя<small>озоновый лес</small></h1></div>
  <section class="now"><div class="pick"><img ${th(s.img)} alt="${esc(title(s.img))}"><div><h2>${s.n}</h2><p>${s.d}</p></div></div>
  <div class="mins" role="group" aria-label="Длительность">${[5,10,20].map(m=>`<button data-min="${m}" aria-pressed="${m===db.min}">${m} мин</button>`).join('')}</div>
  <button class="main wide" data-go="${c}">Начать</button>${tuneBtn()}</section>
  <div class="pad"><h2 style="margin-top:0">Другие занятия</h2><div class="list"><button class="row" data-mix><img ${th('dog')} alt=""><span><h3>Смешанная практика</h3><small>Выбери темы, а «Хвоя» соберёт из них занятие с плавными переходами</small></span></button><button class="row" data-breath><img ${th('breath-thumb')} alt=""><span><h3>Дыхание</h3><small>${BREATH.nadi.n}. ${BREATH.nadi.d}</small><small>${brMin()}</small></span></button>${Object.entries(SETS).filter(([k])=>k!==c).sort(([a],[b])=>c==='pm'||c==='night'?(b==='moon')-(a==='moon'):0).map(([k,x])=>`<button class="row" data-go="${k}"><img ${th(x.img)} alt=""><span><h3>${x.n}</h3><small>${x.d}</small><small>${fitsMe(k,db.min)?db.min+' мин':'Сейчас не подходит'}</small></span></button>`).join('')}</div>
  <p class="soft" style="margin-top:20px">Двигайся мягко и не терпи боль: если больно, выйди из позы. При травмах, болезнях или беременности сначала посоветуйся с врачом.</p></div>`},
poses(){
  return `<div class="pad"><h1>Позы</h1><p class="soft">Нажми на позу, чтобы узнать, как её делать и как облегчить.</p>
  <input type="search" id="find" placeholder="Найти позу или раздел" aria-label="Найти позу или раздел" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search">
  <div class="chips" role="group" aria-label="Разделы поз">${['',...groups()].map(g=>`<button data-grp="${g}" aria-pressed="false">${g||'Все'}</button>`).join('')}</div>
  <div id="found">${found()}</div></div>`},
mine(){
  return `<div class="pad"><h1>Мои комплексы</h1><p class="soft">${db.my.length?'Собрано тобой.':'Собери занятие из любимых поз: сколько угодно, в любом порядке.'}</p>
  <div class="list">${db.my.map((m,i)=>`<div class="set"><h3>${esc(m.n)}</h3><p class="soft">${plural(m.p.length,'поза','позы','поз')}, ${fmtMin(mySteps(m))}</p><div class="strip">${m.p.map(p=>`<img ${th(p)} alt="${title(p)}">`).join('')}</div><div class="acts" style="margin-top:0"><button class="main" data-my="${i}">Начать</button><button class="ghost" data-edit="${i}">Изменить</button></div></div>`).join('')}</div>
  <button class="${db.my.length?'ghost':'main'} wide" style="margin-top:18px" data-new>${db.draft&&db.draft.i==null&&db.draft.p.length?'Продолжить сборку':'Собрать комплекс'}</button></div>`},
days(){
  const y=month.getFullYear(),m=month.getMonth(),n=new Date(y,m+1,0).getDate(),off=(new Date(y,m,1).getDay()+6)%7;
  const did=new Set(db.log.map(x=>x.d)),t=key(new Date()),pre=`${y}-${String(m+1).padStart(2,'0')}`;
  const mine=db.log.filter(x=>x.d.startsWith(pre)),mins=mine.reduce((a,x)=>a+x.m,0);
  const day=db.log.map((x,i)=>({...x,i})).filter(x=>x.d===picked);
  const [py,pm,pd]=picked.split('-').map(Number);
  return `<div class="pad"><h1>Дни</h1><p class="soft">${mine.length?`В этом месяце: ${plural(mine.length,'занятие','занятия','занятий')}, ${plural(mins,'минута','минуты','минут')}.`:'Здесь появятся дни с занятиями. Пропуски не считаются.'}</p>
  <div class="mon"><button data-mon="-1" aria-label="Предыдущий месяц">‹</button><h2>${month.toLocaleDateString('ru',{month:'long'})} ${y}</h2><button data-mon="1" aria-label="Следующий месяц">›</button></div>
  <div class="cal">${['пн','вт','ср','чт','пт','сб','вс'].map(d=>`<small>${d}</small>`).join('')}${'<i></i>'.repeat(off)}${Array.from({length:n},(_,i)=>{const k=pre+'-'+String(i+1).padStart(2,'0');return `<button data-day="${k}" class="${did.has(k)?'did':''} ${k===t?'today':''}" aria-label="${i+1}${did.has(k)?', было занятие':''}">${i+1}</button>`}).join('')}</div>
  <h2>${new Date(py,pm-1,pd).toLocaleDateString('ru',{day:'numeric',month:'long'})}</h2>
  ${day.length?`<ul class="log">${day.map(x=>`<li><span>${esc(x.n)}, ${x.m} мин</span><button data-del="${x.i}">Удалить</button></li>`).join('')}</ul>`:'<p class="soft">В этот день занятий не было.</p>'}</div>`}
};
function render(top){
  document.body.dataset.tab=tab;
  view.innerHTML='<button class="inf" data-info aria-label="О приложении и связь">i</button>'+(tab==='poses'&&posesEl?'':screens[tab]());
  if(tab==='poses'){if(posesEl)view.append(posesEl);else{posesEl=view.lastElementChild;filter()}}
  document.querySelectorAll('nav button').forEach(b=>b.dataset.tab===tab?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  if(top)scrollTo(0,0)}
function open(html){over.innerHTML=html;over.hidden=false;over.scrollTop=0;document.body.style.overflow='hidden';document.body.classList.add('deep')}
function close(){over.hidden=true;over.innerHTML='';document.body.style.overflow='';document.body.classList.remove('deep')}
function ask(h,p,btns){sheet.innerHTML=`<div role="dialog" aria-modal="true"><h2>${h}</h2><p>${p}</p>${btns.map((b,i)=>`<button class="${i?'ghost':'main'}" data-ask="${i}">${b[0]}</button>`).join('')}</div>`;
  sheet.hidden=false;sheet.onclick=e=>{const b=e.target.closest('[data-ask]');if(b){sheet.hidden=true;btns[b.dataset.ask][1]()}};sheet.querySelector('button').focus()}

// Предупреждение перед позой для опытных: один раз на каждую позу за запуск
const seen=new Set();
function careful(k,yes,go){
  if(POSES[k]?.g!=='Для опытных'||seen.has(k))return go();
  ask('Эта поза для опытных','«'+title(k)+'»: осваивай её с инструктором и только после разогрева. Не делай при травмах, болезнях или беременности без разрешения врача.',[['Вернуться',()=>{}],[yes,()=>{seen.add(k);go()}]])}
function welcome(){
  if(db.hi)return;
  const done=()=>{db.hi=1;save()};
  ask('Добро пожаловать в «Хвою»','Это тихое место для йоги дома. Выбери занятие на 5, 10 или 20 минут, включи лес или музыку и повторяй за картинками. Гонг подскажет, когда сменить позу.<br><br>Двигайся мягко и не терпи боль. При травмах, болезнях или беременности сначала посоветуйся с врачом.',[['Войти в лес',done],['Как пользоваться',()=>{done();info()}]]);
  sheet.firstChild.classList.add('hello');sheet.firstChild.insertAdjacentHTML('afterbegin','<img src="icon-192.png" alt="" width="96" height="96">');sheet.firstChild.tabIndex=-1;sheet.firstChild.focus()}
// Ник в Telegram без @
const TG='irish_dobr';
function info(){
  sheet.innerHTML=`<div role="dialog" aria-modal="true" aria-label="О приложении" class="about"><h2>О приложении</h2>
  <p>«Хвоя» помогает спокойно заниматься йогой дома. Включи занятие и повторяй за картинками: гонг подскажет, когда сменить позу.</p>
  <h3>Связь</h3><p>Есть идея или что-то не работает? Напиши мне.</p>
  <a class="main tg" href="https://t.me/${TG}" target="_blank" rel="noopener">Написать в Telegram</a>
  <h3>Как пользоваться</h3>
  <ul><li><b>Занятия.</b> Выбери готовое или смешанную практику и время: 5, 10 или 20 минут.</li><li><b>Настроить занятие.</b> Отметь, что нужно беречь, и выбери паузу на смену позы.</li><li><b>Дыхание.</b> Круг растёт на вдохе и уменьшается на выдохе, а звук подсказывает, когда менять пальцы.</li><li><b>Позы.</b> Найди позу по названию или выбери раздел. Нажми на неё: там написано, как её делать, как облегчить и кому не подойдёт.</li><li><b>Мои.</b> Собери свой комплекс из любых поз.</li><li><b>Дни.</b> Здесь отмечаются твои занятия.</li><li><b>Звук.</b> Меняется внизу экрана во время занятия.</li></ul>
  <h3>Твои записи</h3><p>Хранятся только на этом телефоне и никуда не отправляются. Если удалить приложение, они исчезнут.</p>
  <h3>Береги себя</h3><p>Не терпи боль. При травмах, болезнях или беременности сначала посоветуйся с врачом. Позы для опытных осваивай с инструктором.</p>
  <button class="ghost" data-ask="0">Закрыть</button><p class="ver">@${TG}. Версия ${VER}</p></div>`;
  sheet.hidden=false;document.body.style.overflow='hidden';
  const off=()=>{sheet.hidden=true;document.body.style.overflow=''};
  sheet.onclick=e=>{if(e.target===sheet||e.target.closest('[data-ask]')){off();sheet.onclick=null;view.querySelector('.inf')?.focus({preventScroll:true})}};
  sheet.querySelector('.about').scrollTop=0}
// ---- Настройка занятия: что беречь и сколько времени на смену позы
function tune(){
  const draw=()=>{const y=sheet.firstChild?.scrollTop||0;
    sheet.innerHTML=`<div role="dialog" aria-modal="true" aria-label="Настроить занятие" class="about"><h2>Настроить занятие</h2>
    <h3>Беречь себя</h3><p>Отметь, что сейчас болит или требует осторожности. Неподходящие позы заменятся на более мягкие.</p>
    <div class="chips" role="group" aria-label="Беречь себя">${Object.entries(CARES).map(([k,n])=>`<button data-care="${k}" aria-pressed="${db.care.includes(k)}">${n}</button>`).join('')}</div>
    <p class="soft">${db.care.includes('preg')?'При беременности занимайся только с разрешения врача. ':''}Это помощь в выборе поз, а не совет врача. При травме, острой боли или болезни сначала посоветуйся с ним. Отметки хранятся только на этом телефоне.</p>
    <h3>Время на смену позы</h3><p>Пауза перед каждой позой, чтобы спокойно в неё войти. Приветствия солнцу и луне идут по дыханию, там пауза только в начале и перед отдыхом.</p>
    <div class="sec" role="group" aria-label="Время на смену позы">${[0,5,10].map(n=>`<button data-pre="${n}" aria-pressed="${db.pre===n}">${n?n+' сек':'Без паузы'}</button>`).join('')}</div>
    <button class="main" data-ask="0" style="margin-top:8px">Готово</button></div>`;sheet.firstChild.scrollTop=y};
  const off=()=>{sheet.hidden=true;sheet.onclick=null;document.body.style.overflow=over.hidden?'':'hidden';if(posesEl)filter();if(over.hidden)render();else reflow(1)};
  draw();sheet.hidden=false;document.body.style.overflow='hidden';
  sheet.onclick=e=>{const b=e.target.closest('button'),d=b?.dataset||{};
    if(e.target===sheet||'ask' in d)return off();
    if(d.care){const i=db.care.indexOf(d.care);i<0?db.care.push(d.care):db.care.splice(i,1)}else if('pre' in d)db.pre=+d.pre;else return;
    setSafe(db.care,db.pre);db.mix.p=null;save();const k=d.care?`[data-care=${d.care}]`:`[data-pre="${d.pre}"]`;draw();sheet.querySelector(k).focus({preventScroll:true})}}
// Своему комплексу позы не меняем, а спрашиваем
function startMy(m){
  const bad=[...new Set(m.p.filter(avoid))];if(!bad.length)return start(m.n,mySteps(m));
  const ok=m.p.filter(p=>!avoid(p)),b=ok.length?[['Пропустить их',()=>start(m.n,mySteps({...m,p:ok}))]]:[];
  ask('Есть позы, которые лучше пропустить',`Ты бережёшь: ${careTxt(db.care)}. В комплексе есть: ${bad.map(title).join(', ')}.`,[...b,['Оставить все',()=>start(m.n,mySteps(m))],['Отмена',()=>{}]])}
function go(id){
  if(fitsMe(id,db.min))return start(SETS[id].n,buildSteps(id,db.min));
  ask('Сейчас не подходит',`Ты бережёшь: ${careTxt(db.care)}. Для занятия «${SETS[id].n}» осталось слишком мало поз. Выбери другое или измени отметки.`,[['Выбрать другое',()=>{}],['Настроить занятие',tune]])}
let flowId='';
function flow(id,keep){const s=SETS[id],y=over.scrollTop,n=s.rounds[db.min];flowId=id;
  open(`<div class="pose"><div class="pad"><button class="ghost" data-close>Назад</button><h1 style="font-size:34px;margin:16px 0 8px">${s.n}</h1><p class="soft">${s.about} Вдох и выдох подсказывают, как входить в позу. Дальше дыши ровно, дыхание не задерживай.</p></div>
  <section class="now" style="margin-top:18px"><div class="mins" role="group" aria-label="Длительность">${[5,10,20].map(m=>`<button data-min="${m}" aria-pressed="${m===db.min}">${m} мин</button>`).join('')}</div>
  <p>${plural(n,'круг','круга','кругов')} по ${s.pace[db.min]} секунд на позу, в конце отдых</p>${fitsMe(id,db.min)?`<button class="main wide" data-flow="${id}">Начать</button>`:`<p><b>Сейчас не подходит.</b> Ты бережёшь: ${careTxt(db.care)}, а в круге есть: ${[...new Set(s.flow.map(x=>x[0]).filter(avoid))].map(title).join(', ')}.</p>`}${tuneBtn()}</section>
  <div class="pad"><h2 style="margin-top:0">Порядок поз</h2><ol class="sun">${s.flow.map(([p,b,,im],i)=>`<li><button data-pose="${p}"><img ${th(im||(id==='sun'&&i===8?'step2':p))} alt=""><span><b>${i+1}. ${POSES[p].n}</b><small>${b}</small></span></button></li>`).join('')}</ol>
  <p class="soft" style="margin-top:20px">Не успеваешь за темпом, нажми «Пауза». ${s.care}</p></div></div>`);
  if(keep)over.scrollTop=y}
// ---- смешанная практика
const uniqNew=()=>{const x=db.mix;x.p=x.t.length?mixPlan(x.t,db.min):[];x.m=db.min;save()};
function mix(keep){
  const x=db.mix,y=over.scrollTop;flowId='mix';
  if(!x.p||x.m!==db.min||x.p.some(p=>p!=='cc'&&!POSES[p]))uniqNew();
  const st=x.p.length?mixSteps(x.p,db.min):[],need=needs(x.p),rows=st.filter(s=>s.side!==2);
  open(`<div class="pose"><div class="pad"><button class="ghost" data-close>Назад</button><h1 style="font-size:34px;margin:16px 0 8px">Смешанная практика</h1><p class="soft">Отметь, что хочется сегодня. Можно несколько тем сразу.</p>
  <div class="chips" role="group" aria-label="Темы">${Object.entries(THEMES).map(([k,v])=>`<button data-theme-pick="${k}" aria-pressed="${x.t.includes(k)}">${v[0]}</button>`).join('')}</div></div>
  <section class="now" style="margin-top:18px"><div class="mins" role="group" aria-label="Длительность">${[5,10,20].map(m=>`<button data-min="${m}" aria-pressed="${m===db.min}">${m} мин</button>`).join('')}</div>
  <p>${!x.t.length?'Выбери хотя бы одну тему.':!x.p.length?'В этих темах не осталось подходящих поз. Выбери другие или измени отметки.':(db.min===5&&x.t.length>3?'Для 5 минут тем многовато, позы будут короткими. ':'')+(need.length?'Пригодится: '+need.join(', ')+'.':'Ничего, кроме коврика, не нужно.')}</p>
  <button class="main wide" data-mix-go ${x.p.length?'':'disabled'}>Начать</button>${tuneBtn()}</section>
  ${rows.length?`<div class="pad"><h2 style="margin-top:0">Что получилось</h2><ol class="plan">${rows.map(s=>`<li class="${s.tr?'tr':''}"><button data-pose="${s.p==='cc'?'cow':s.p}"><img ${th(s.p)} alt=""><span><b>${title(s.p)}</b><small>${s.tr?'переход':s.side?`по ${s.sec} сек на сторону`:s.sec+' сек'}</small></span></button></li>`).join('')}</ol>
  <div class="acts"><button class="ghost" data-mix-new style="flex:1">Другой вариант</button><button class="ghost" data-mix-save style="flex:1">Сохранить в «Мои»</button></div>
  <p class="soft" style="margin-top:20px">Двигайся мягко и не терпи боль. Если поза не подходит, нажми на неё и прочитай, как облегчить, или во время занятия нажми «Дальше».</p></div>`:''}</div>`);
  if(keep)over.scrollTop=y}
const reflow=k=>flowId==='mix'?mix(k):flowId==='breath'?breath(k):flow(flowId,k);
// ---- дыхание
const sndBar=()=>`<div class="snd" role="group" aria-label="Звук">${Object.entries(Sound.NAMES).map(([k,n])=>`<button data-snd="${k}" aria-pressed="${k===db.snd}">${n}</button>`).join('')}</div>`;
function brMin(){const s=breathSteps(db.br.n,db.br.o).reduce((a,x)=>a+x.sec,0);return `${plural(db.br.n,'цикл','цикла','циклов')}, около ${plural(Math.round(s/60),'минуты','минут','минут')}`}
function breath(keep){
  const x=BREATH.nadi,y=over.scrollTop;flowId='breath';
  open(`<div class="pose"><div class="pad"><button class="ghost" data-close>Назад</button><h1 style="font-size:34px;margin:16px 0 8px">Дыхание</h1><h2 style="margin:0 0 8px">${x.n}</h2><p class="soft">${x.about}</p></div>
  <section class="now" style="margin-top:18px"><p style="margin-top:0">Сколько циклов</p><div class="mins" role="group" aria-label="Сколько циклов">${[5,8,12].map(n=>`<button data-bn="${n}" aria-pressed="${n===db.br.n}">${n}</button>`).join('')}</div>
  <p>Счёт на вдох и выдох</p><div class="mins" role="group" aria-label="Счёт на вдох и выдох">${[4,6].map(o=>`<button data-bo="${o}" aria-pressed="${o===db.br.o}">${IN} и ${o}</button>`).join('')}</div>
  <p>${brMin()}</p><button class="main wide" data-bhand>Начать</button></section>
  <div class="pad"><h2 style="margin-top:0">Положение пальцев</h2>${fingers(x)}<div class="duo">${[['breath-thumb','Большой палец закрывает правую ноздрю'],['breath-pinky','Мизинец закрывает левую ноздрю']].map(([p,t])=>`<figure><img src="img/${p}.jpg" alt=""><figcaption>${t}</figcaption></figure>`).join('')}</div><h2>Как делать</h2><ol class="how">${x.how.map(t=>`<li>${t}</li>`).join('')}</ol><p style="margin-top:14px">${x.tip}</p>
  <dl><dt>Осторожно</dt><dd>${x.care}</dd></dl></div></div>`);
  if(keep)over.scrollTop=y}
const fingers=x=>`<img class="mudra" src="img/mudra.webp" alt="Правая ладонь: указательный и средний пальцы вместе, безымянный согнут, большой и мизинец свободны"><ul class="hand">${x.hand.map(([n,t,s])=>`<li${s?' class="act"':''}><span><b>${n}</b>${t}</span>${s?`<button class="ghost" data-finger="${s}" aria-label="Послушать звук: ${n.toLowerCase()}">Звук</button>`:''}</li>`).join('')}</ul>`;
const FS={drop:'Капля',cup:'Чаша',wood:'Дерево'},brSnd=()=>FS[db.br.s]?db.br.s:'drop';
// Сначала спокойно ставим пальцы, занятие начинается по кнопке
function handScreen(){
  open(`<div class="pose"><div class="pad"><button class="ghost" data-breath>Назад</button><h1 style="font-size:34px;margin:16px 0 8px">Сначала пальцы</h1><p class="soft">Подними правую руку к лицу и поставь пальцы так.</p>${fingers(BREATH.nadi)}
  <p style="margin:16px 0 18px">Перед каждым выдохом пальцы меняются, и ты услышишь мягкий звук: для мизинца выше, для большого пальца ниже. Можно закрыть глаза.</p>
  <p>Звук смены пальцев</p><div class="chips" role="group" aria-label="Звук смены пальцев" style="margin:8px 0 22px">${Object.entries(FS).map(([k,n])=>`<button data-fs="${k}" aria-pressed="${k===brSnd()}">${n}</button>`).join('')}</div>
  <button class="main wide" data-bgo>Пальцы на месте, начать</button></div></div>`)}
function startBreath(){
  Sound.play(db.snd);Sound.low();wake(true);Sound.warmAll();
  const steps=breathSteps(db.br.n,db.br.o);
  P={name:BREATH.nadi.n,steps,i:0,left:steps[0].sec*1000,run:true,last:performance.now(),spent:0,br:true};
  open(`<div class="play br"><button class="x" data-quit>Закончить</button>
  <div class="face">${['thumb','pinky'].map(f=>`<img data-f="${f}" src="img/breath-${f}-face.webp" alt="">`).join('')}</div><div class="air"><div class="orb"><i></i><b role="timer"></b></div></div>
  <div class="talk"><p class="cyc"></p><h2 aria-live="polite"></h2><p class="w"></p><p class="cue"></p></div><div class="bar"><i></i></div>
  <div class="ctl one"><button class="big" data-pause>Пауза</button></div>${sndBar()}</div>`);
  paint();P.iv=setInterval(tick,100)}
function paintBreath(){
  const s=P.steps[P.i],q=x=>over.querySelector(x);
  q('.cyc').textContent=s.pre?BREATH.nadi.n:`Цикл ${s.c} из ${s.n}`;q('.talk h2').textContent=s.t;q('.w').textContent=s.w;q('.cue').textContent=s.f;const f=q('.cue');f.classList.remove('flash');if(s.finger){void f.offsetWidth;f.classList.add('flash')}
  over.querySelectorAll('.face img').forEach(n=>n.classList.toggle('on',n.dataset.f===(s.s==='r'?'pinky':'thumb')));
  tock()}
function tockBreath(){
  const s=P.steps[P.i],k=Math.min(1,1-P.left/(s.sec*1000)),e=(1-Math.cos(Math.PI*k))/2,v=s.pre?0:s.k==='in'?e:1-e;
  over.querySelector('.orb i').style.transform=`scale(${(.5+.5*v).toFixed(3)})`;
  over.querySelector('.orb b').textContent=Math.max(1,Math.ceil(P.left/1000));
  const all=P.steps.reduce((a,x)=>a+x.sec,0),done=P.steps.slice(0,P.i).reduce((a,x)=>a+x.sec,0)+s.sec-P.left/1000;
  over.querySelector('.bar i').style.width=done/all*100+'%'}
let back=null;
function pose(k){const p=POSES[k];
  open(`<article class="pose top"><img style="background-image:url(img/s/${k}.webp)" src="${pic(k)}" alt="${p.n}"><button class="x" data-close>Назад</button><div class="pad"><h1>${p.n}</h1>${avoid(k)?`<p class="warn"><b>Лучше пропустить.</b> Ты бережёшь: ${careTxt(why(k))}.</p>`:''}${p.two?'<p class="soft">Делается на обе стороны</p>':''}<dl><dt>Как делать</dt><dd>${p.how}</dd><dt>Что чувствуешь</dt><dd>${p.feel}</dd><dt>Как облегчить</dt><dd>${p.easy}</dd><dt>Осторожно</dt><dd>${p.care}</dd></dl>${p.pic2?`<figure><img src="${pic(p.pic2)}" alt="${p.n}. ${p.cap}"><figcaption>${p.cap}</figcaption></figure>`:p.other?`<figure><img src="${pic(p.other)}" alt="${p.n}. Другая сторона"><figcaption>Другая сторона</figcaption></figure>`:''}</div></article>`)}

// ---- свой комплекс
const mySteps=m=>{const st=m.p.flatMap(p=>POSES[p]?.two?[{p,side:1,sec:m.s},{p,side:2,sec:m.s}]:[{p,sec:p==='cc'||p==='sava'&&m.link?m.s*2:m.s}]);return m.link?link(st):st};
const fmtMin=st=>{const s=withPre(st).reduce((a,x)=>a+x.sec,0);return s<60?s+' сек':'около '+Math.round(s/60)+' мин'};
function builder(keep){
  const d=db.draft,y=over.scrollTop;
  open(`<div class="pose"><div class="pad"><button class="ghost" data-close>Назад</button><h1 style="font-size:32px;margin-top:16px">${d.i==null?'Новый комплекс':'Изменить комплекс'}</h1>
  <label for="setname">Название</label><input id="setname" type="text" maxlength="40" placeholder="Например, после работы" value="${esc(d.n)}">
  <label>Время на позу</label><div class="sec">${[30,45,60,90].map(s=>`<button data-sec="${s}" aria-pressed="${s===d.s}">${s} сек</button>`).join('')}</div>
  <label>Переходы</label><div class="sec"><button data-link="1" aria-pressed="${!!d.link}">Добавлять</button><button data-link="" aria-pressed="${!d.link}">Без них</button></div><p class="soft" style="font-size:14px;margin-top:6px">Наклон, собака, поза ребёнка или сидя по 12 секунд, чтобы плавно перейти с ног на пол и обратно.</p>
  <h2>${d.p.length?`Порядок, ${fmtMin(mySteps(d))}`:'Выбери позы ниже'}</h2>
  <ol class="steps">${d.p.map((p,i)=>`<li><img ${th(p)} alt=""><b>${title(p)}</b><button data-mv="${i},-1" aria-label="Выше" ${i?'':'disabled'}>↑</button><button data-mv="${i},1" aria-label="Ниже" ${i<d.p.length-1?'':'disabled'}>↓</button><button data-rm="${i}" aria-label="Убрать">×</button></li>`).join('')}</ol>
  <div class="acts"><button class="main" data-saveset ${d.p.length?'':'disabled'}>Сохранить</button>${d.i==null?'':'<button class="ghost" data-delset>Удалить</button>'}</div>
  <h2>Добавить позу</h2><div class="grid">${['cc',...Object.keys(POSES).filter(k=>k!=='cow'&&k!=='cat').sort((a,b)=>(POSES[a].g==='Для опытных')-(POSES[b].g==='Для опытных'))].map(k=>`<button data-add="${k}"><img ${th(k)} alt=""><span>${title(k)}${POSES[k]?.g==='Для опытных'?'<small>для опытных</small>':''}</span></button>`).join('')}</div></div></div>`);
  if(keep)over.scrollTop=y}

// ---- занятие
let P=null,lock=null;
Sound.onfail=k=>{const b=over.querySelector(`[data-snd=${k}]`);if(b){b.textContent='Нет сети';setTimeout(()=>{b.textContent=Sound.NAMES[k]},4000)}};
const wake=async on=>{try{if(on)lock=await navigator.wakeLock.request('screen');else{await lock?.release();lock=null}}catch(e){}};
function start(name,steps){
  steps=withPre(steps);
  Sound.play(db.snd);Sound.chime();wake(true);Sound.warmAll();
  [...new Set(steps.flatMap(s=>s.p==='cc'?['cow','cat']:[s.pic||s.p,POSES[s.p].pic2,POSES[s.p].other].filter(Boolean)))].forEach(p=>{new Image().src=pic(p)});
  P={name,steps,i:0,left:steps[0].sec*1000,run:true,last:performance.now(),spent:0,show:'',warn:false};
  open(`<div class="play"><div class="stage"><img alt=""><img alt=""><button class="x" data-quit>Закончить</button></div><div class="bar"><i></i></div>
  <div class="talk"><p class="side"></p><h2></h2><p class="t" role="timer"></p><p class="cue"></p></div>
  <div class="ctl"><button data-step="-1">Назад</button><button class="big" data-pause>Пауза</button><button data-step="1">Дальше</button></div>
  ${sndBar()}</div>`);
  paint();P.iv=setInterval(tick,200)}
function img(p,flip){
  const id=p+(flip?'~':'');if(P.show===id)return;P.show=id;
  const [a,b]=over.querySelectorAll('.stage img'),n=a.classList.contains('on')?b:a,o=n===a?b:a;
  n.src=pic(p);n.alt=over.querySelector('.talk h2').textContent;n.classList.toggle('flip',!!flip);
  const go=()=>{if(P&&P.show===id){n.classList.add('on');o.classList.remove('on')}};
  n.decode?n.decode().then(go,go):go()}
function paint(){
  if(P.br)return paintBreath();
  const s=P.steps[P.i];P.warn=false;
  over.querySelector('.stage').classList.toggle('breath',s.p==='cc'&&!s.pre);
  over.querySelector('.talk h2').textContent=title(s.p);
  over.querySelector('.cue').textContent=s.p==='cc'?'Двигайся вместе с дыханием, в удобном темпе.':s.cue||POSES[s.p].cue;
  over.querySelector('.talk').scrollTop=0;tock()}
function tock(){
  if(P.br)return tockBreath();
  const s=P.steps[P.i],sec=Math.max(0,Math.ceil(P.left/1000)),nx=P.steps[P.i+1],el=s.sec*1000-P.left;
  over.querySelector('.t').textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
  let t=s.pre?(s.side===2?'Приготовься: другая сторона':'Приготовься'):s.b?s.label+' · '+s.b:s.side?(s.side===1?'Первая сторона':'Другая сторона'):'';
  if(s.tr)t='Переход';
  if(s.pre&&s.p==='cc')img('cow');else if(s.p==='cc'){const inh=Math.floor(el/4500)%2===0;img(inh?'cow':'cat');t=inh?'Вдох: прогнись':'Выдох: округлись'}else{const q=POSES[s.p],half=!s.pre&&q.pic2&&el>s.sec*500,o=s.side===2&&q.other&&!half;img(half?q.pic2:o?q.other:s.pic||s.p,s.side===2&&!o)}
  if(!s.pre&&sec<=(s.b||s.tr?4:7)&&nx)t='Дальше: '+(nx.p===s.p&&nx.side===2?'другая сторона':title(nx.p));
  const e=over.querySelector('.side');if(e.textContent!==t)e.textContent=t;
  const all=P.steps.reduce((a,x)=>a+x.sec,0),done=P.steps.slice(0,P.i).reduce((a,x)=>a+x.sec,0)+el/1000;
  over.querySelector('.bar i').style.width=done/all*100+'%'}
function tick(){
  const n=performance.now(),d=Math.min(n-P.last,2000);P.last=n;if(!P.run)return;
  P.left-=d;P.spent+=d;if(P.left<=0)step(1);else tock()}
function step(k){
  if(k<0&&P.steps[P.i].sec*1000-P.left>4000)k=0;
  let i=Math.max(0,P.i+k);if(i>=P.steps.length)return finish();
  if(k<0)while(i&&P.steps[i].pre)i--;
  P.i=i;P.left=P.steps[i].sec*1000;if(P.run){const s=P.steps[i];P.br?Sound[s.finger||'soft'](brSnd()):s.pre?Sound.low():Sound.chime()}paint()}
function pause(on){
  P.run=!on;P.last=performance.now();const b=over.querySelector('[data-pause]');if(b)b.textContent=on?'Продолжить':'Пауза';
  on?Sound.suspend():(Sound.resume(),wake(true))}
function log(){db.log.push({d:key(new Date()),n:P.name,m:Math.max(1,Math.round(P.spent/60000))});save();picked=key(new Date());month=new Date();month.setDate(1)}
function leave(){clearInterval(P.iv);Sound.resume();Sound.stop();wake(false);P=null;close();render()}
function finish(){
  const real=P.spent>=60000;if(real)log();clearInterval(P.iv);Sound.end();
  const m=Math.round(P.spent/60000);
  ask('Готово',real?`Время для себя: ${plural(m,'минута','минуты','минут')}. Не спеши вставать, подыши спокойно.`:'Занятие пройдено. В календарь попадают занятия от минуты.',[['Закрыть',leave]])}
function quit(){
  const was=P.run;pause(true);
  const b=[['Продолжить занятие',()=>was&&pause(false)]];
  if(P.spent>=60000)b.push(['Закончить и записать',()=>{log();leave()}]);
  b.push([P.spent>=60000?'Закончить без записи':'Закончить',leave]);
  ask('Закончить занятие?',P.spent>=60000?'Можно остановиться в любой момент, это тоже считается.':'Можно вернуться, когда захочется.',b)}
addEventListener('scroll',()=>document.body.classList.toggle('down',scrollY>140),{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&P&&P.run&&sheet.hidden)pause(true)});

document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.dataset.ask)return;const d=b.dataset,has=k=>k in d;
  if(has('tab')){tab=d.tab;clearFind();if(!fresh.go()){render(true);fresh.check()}}
  else if(has('grp')){grp=d.grp;filter()}
  else if(has('allposes')){clearFind();scrollTo(0,0)}
  else if(has('min')){db.min=+d.min;save();render();if(!over.hidden)reflow(1)}
  else if(has('info'))info();
  else if(has('tune'))tune();
  else if(has('breath'))breath();
  else if(has('bn')||has('bo')){has('bn')?db.br.n=+d.bn:db.br.o=+d.bo;save();breath(1)}
  else if(has('bhand'))handScreen();
  else if(has('finger'))Sound[d.finger](brSnd());
  else if(has('fs')){db.br.s=d.fs;save();b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));Sound.pinky(d.fs);clearTimeout(b.parentNode.t);b.parentNode.t=setTimeout(()=>Sound.thumb(d.fs),1300)}
  else if(has('bgo'))startBreath();
  else if(has('care')||has('pre'))return;
  else if(has('mix'))mix();
  else if(has('themePick')){const a=db.mix.t,i=a.indexOf(d.themePick);i<0?a.push(d.themePick):a.splice(i,1);uniqNew();mix(1)}
  else if(has('mixNew')){uniqNew();mix(1)}
  else if(has('mixGo'))start('Смешанная практика',mixSteps(db.mix.p,db.min));
  else if(has('mixSave')){db.my.push({n:'Смесь: '+db.mix.t.map(k=>THEMES[k][0].toLowerCase()).join(', '),s:db.min===5?30:45,p:[...db.mix.p],link:true});save();b.textContent='Сохранено';b.disabled=true}
  else if(SETS[d.go]?.flow)flow(d.go);
  else if(has('flow'))start(SETS[d.flow].n,buildSteps(d.flow,db.min));
  else if(has('go'))go(d.go);
  else if(has('pose'))careful(d.pose,'Понимаю, показать',()=>{back=over.hidden?null:over.scrollTop;pose(d.pose)});
  else if(has('close')){if(back!=null){const y=back;back=null;reflow();over.scrollTop=y}else{close();render()}}
  else if(has('my'))startMy(db.my[d.my]);
  else if(has('new')){if(!db.draft||db.draft.i!=null)db.draft={i:null,n:'',s:45,p:[],link:true};save();builder()}
  else if(has('edit')){const m=db.my[d.edit];db.draft={i:+d.edit,n:m.n,s:m.s,p:[...m.p],link:!!m.link};save();builder()}
  else if(has('sec')){db.draft.s=+d.sec;save();builder(1)}
  else if(has('link')){db.draft.link=!!d.link;save();builder(1)}
  else if(has('add'))careful(d.add,'Понимаю, добавить',()=>{db.draft.p.push(d.add);save();const y=over.scrollHeight-over.scrollTop;builder();over.scrollTop=over.scrollHeight-y});
  else if(has('rm')){db.draft.p.splice(d.rm,1);save();builder(1)}
  else if(has('mv')){const [i,k]=d.mv.split(',').map(Number),p=db.draft.p;[p[i],p[i+k]]=[p[i+k],p[i]];save();builder(1)}
  else if(has('saveset')){const x=db.draft,m={n:x.n.trim()||'Мой комплекс',s:x.s,p:x.p,link:!!x.link};x.i==null?db.my.push(m):db.my[x.i]=m;db.draft=null;save();close();render(true)}
  else if(has('delset'))ask('Удалить комплекс?','Его нельзя будет вернуть.',[['Оставить',()=>{}],['Удалить',()=>{db.my.splice(db.draft.i,1);db.draft=null;save();close();render(true)}]]);
  else if(has('mon')){month.setMonth(month.getMonth()+ +d.mon);render()}
  else if(has('day')){picked=d.day;render()}
  else if(has('del')){const i=+d.del;ask('Удалить запись?',esc(db.log[i].n)+', '+db.log[i].m+' мин',[['Оставить',()=>{}],['Удалить',()=>{db.log.splice(i,1);save();render()}]])}
  else if(has('quit'))quit();
  else if(has('pause'))pause(P.run);
  else if(has('step'))step(+d.step);
  else if(has('snd')){db.snd=d.snd;save();over.querySelectorAll('[data-snd]').forEach(x=>x.setAttribute('aria-pressed',x===b));Sound.play(d.snd);if(!P.run)Sound.suspend()}
});
document.addEventListener('input',e=>{if(e.target.id==='setname'){db.draft.n=e.target.value;save()}else if(e.target.id==='find'){find=e.target.value;filter()}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='find')e.target.blur()});
// Новая версия включается при переходе по вкладкам. Во время занятия и с открытой позой приложение не перезагружается
const fresh={ready:0,busy:false,last:0,tap:0,
  go(){
    if(!this.ready||P||!over.hidden||!sheet.hidden)return false;
    try{if(sessionStorage.getItem('hvoya.upd')===String(this.ready))return false;sessionStorage.setItem('hvoya.upd',this.ready);sessionStorage.setItem('hvoya.tab',tab)}catch(e){return false}
    location.reload();return true},
  // Сразу после нажатия можно обновиться, позже ждём следующего перехода, чтобы не сбить чтение
  soon(){if(Date.now()-this.tap<4000&&scrollY<60&&!find&&!grp&&document.activeElement?.id!=='find')this.go()},
  async check(){
    this.tap=Date.now();if(this.busy||this.ready||this.tap-this.last<5000)return;this.busy=true;this.last=this.tap;
    try{
      const v=+(/app\.js\?v=(\d+)/.exec(await(await fetch('index.html',{cache:'no-store'})).text())||[])[1];
      if(v>VER){const r=navigator.serviceWorker?.controller&&await navigator.serviceWorker.getRegistration();
        if(r)await r.update();else{this.ready=v;this.soon()}}
    }catch(e){}
    this.busy=false}};
try{const t=sessionStorage.getItem('hvoya.tab');if(t in screens)tab=t;sessionStorage.removeItem('hvoya.tab')}catch(e){}
// Для установленной версии ждём, пока телефон скачает новые картинки
if(navigator.serviceWorker?.controller)navigator.serviceWorker.addEventListener('controllerchange',()=>{fresh.ready='sw'+Date.now();fresh.soon()});
render();
welcome();
Sound.warm(db.snd);
// Миниатюры загружаются заранее, чтобы список открывался сразу
const warm=[];addEventListener('load',()=>setTimeout(()=>{for(const k in POSES){const i=new Image();i.src=`img/s/${k}.webp`;warm.push(i)}},600));
// Работа без интернета, только на сайте
if('serviceWorker' in navigator&&/github\.io$|^localhost$/.test(location.hostname))navigator.serviceWorker.register('sw.js').catch(()=>{});
}
