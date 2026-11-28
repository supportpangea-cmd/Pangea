/* Классический скрипт (не module): работает из file:// и assets в APK. Firebase грузится через import() */
(async()=>{
/* ================= КОНФИГУРАЦИЯ (ВСТАВЬТЕ СВОИ КЛЮЧИ) ================= */
const firebaseConfig = {
  apiKey: "AIzaSyD60JCJX5mU6bOF_nPk7IcJHPdW8QLWIuk",
  authDomain: "pangea-42d94.firebaseapp.com",
  databaseURL: "https://pangea-42d94-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "pangea-42d94",
  storageBucket: "pangea-42d94.firebasestorage.app",
  messagingSenderId: "213920618721",
  appId: "1:213920618721:web:a39c54ab96fc065f9d3fa0",
  measurementId: "G-G9JZP63F67"
};
/* Почта создателя в клиенте НЕ хранится и не проверяется: права проверяет только сервер (database.rules.json). */
/* ====================================================================== */

const {initializeApp}=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js");
const {getAuth,GoogleAuthProvider,signInWithPopup,onAuthStateChanged,signOut}=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js");
const {getDatabase,ref,get,update,push,onValue,onChildAdded,query,limitToLast,limitToFirst,orderByKey,startAt,endAt,serverTimestamp}=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js");

const app=initializeApp(firebaseConfig),auth=getAuth(app),db=getDatabase(app);
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ================= SVG-ИКОНКИ ================= */
const I={
 back:'<path d="M15 5l-7 7 7 7"/>',search:'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4-4"/>',
 send:'<path d="M4 12l16-8-6 16-3-7z"/>',plus:'<path d="M12 5v14M5 12h14"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
 lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 users:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-4 3-6 7-6s7 2 7 6"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
 chat:'<path d="M4 5h16v11H9l-5 4z"/>'};
const ic=(n,s=22)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${I[n]}</svg>`;

/* ================= ЗНАЧКИ (13 SVG) + ГАЛОЧКА ================= */
const SH='<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>';
const B={
 n0:['Новичок','#5f8f6b','<path d="M12 20v-8M12 12c0-4-3-6-6-6 0 4 2 6 6 6M12 14c0-3 2-5 5-5 0 3-2 5-5 5"/>'],
 y1:['1 год в мессенджере','#4f8cff','T1'],y2:['2 года в мессенджере','#4f8cff','T2'],y3:['3 года в мессенджере','#4f8cff','T3'],
 y5:['5 лет — Легенда','#e0a526','<path d="M12 4l2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8z"/>'],
 m1:['Первый диалог','#4fa39a','<path d="M4 5h16v11H9l-5 4z"/>'],
 m100:['Собеседник','#8a6bd6','T100'],
 m1k:['Душа компании','#d65f8a','<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 5.5-7 10-7 10z"/>'],
 grp:['Создатель сообщества','#d68a3d','<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-4 3-6 7-6s7 2 7 6"/>'],
 night:['Ночной житель','#4a4fa8','<path d="M20 14a8 8 0 1 1-10-10 6 6 0 0 0 10 10z"/>'],
 mod:['Модератор','#3aa86a',SH],
 tmod:['Доверенный модератор','#2f7dd1',SH+'<path d="M8.5 12l2.5 2.5 4.5-5"/>'],
 dev:['Создатель','#b8862a','<path d="M4 18h16l1-10-5 4-4-7-4 7-5-4z" fill="#fff"/>']};
const bdg=(k,s=18)=>{const [t,c,g]=B[k];const body=g[0]==='T'?`<text x="12" y="${g.length>2?15:16.5}" text-anchor="middle" font-size="${g.length>2?8:11}" font-weight="700" fill="#fff" stroke="none" font-family="system-ui">${g.slice(1)}</text>`
 :`<g fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" transform="translate(3.6 3.6) scale(.7)">${g}</g>`;
 return `<svg class="bd" width="${s}" height="${s}" viewBox="0 0 24 24" data-t="${t}"><title>${t}</title><circle cx="12" cy="12" r="11.5" fill="${c}"/>${body}</svg>`};
const VF=`<svg class="vf" width="16" height="16" viewBox="0 0 24 24" data-t="Верифицирован"><title>Верифицирован</title><circle cx="12" cy="12" r="11.5" fill="#3b9cff"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/* Значки считаются из данных профиля в базе */
function badgesOf(u){
 const a=[],y=(Date.now()-(u.createdAt||Date.now()))/31536e6,n=u.stats?.n||0;
 if(y<1)a.push('n0');if(y>=1)a.push('y1');if(y>=2)a.push('y2');if(y>=3)a.push('y3');if(y>=5)a.push('y5');
 if(n>=1)a.push('m1');if(n>=100)a.push('m100');if(n>=1000)a.push('m1k');
 if(u.madeGroup)a.push('grp');if(u.nightMsg)a.push('night');
 if(u.role==='mod')a.push('mod');if(u.role==='trusted_mod')a.push('tmod');if(u.isDev)a.push('dev');
 return u.showBadges===false&&u.uid!==me.uid?a.filter(k=>k==='mod'||k==='tmod'||k==='dev'):a}
const nameHtml=u=>`<span class="nmw"><span>${esc(u.displayName||'…')}</span>${u.verified?VF:''}${badgesOf(u).map(k=>bdg(k,14)).join('')}</span>`;

/* ================= АВАТАР (ссылка + кадрирование через CSS transform) ================= */
function av(u,s=40){
 const c=u.avatarCrop||{x:0,y:0,scale:1};
 const inner=u.avatarUrl?`<img src="${esc(u.avatarUrl)}" referrerpolicy="no-referrer" style="transform:translate(${+c.x||0}%,${+c.y||0}%) scale(${+c.scale||1})">`:`<span>${esc((u.displayName||'?')[0].toUpperCase())}</span>`;
 return `<div class="av" style="width:${s}px;height:${s}px;font-size:${s*.45}px">${inner}</div>`}
const grpAv=()=>`<div class="av" style="width:44px;height:44px">${ic('users',24)}</div>`;

/* ================= ОБЩЕЕ ================= */
let me={},U={},vs=[],offAuth=[],mounted=0;
const isDevMe=()=>me.isDev===true; /* только подсказка для интерфейса, реальные права решают Rules */
const isStaff=()=>isDevMe()||me.role==='mod'||me.role==='trusted_mod';
const stopV=()=>{vs.forEach(f=>f());vs=[]};
function toast(t){const e=$('#toast');e.textContent=t;e.className='on';clearTimeout(toast.t);toast.t=setTimeout(()=>e.className='',2300)}
function modal(html,on){const m=$('#modal');m.innerHTML=`<div class="sheet">${html}</div>`;m.classList.add('on');m.onclick=e=>{if(e.target===m)closeM()};on&&on(m.firstChild)}
function closeM(){const m=$('#modal');m.classList.remove('on');m.innerHTML=''}
document.addEventListener('click',e=>{const b=e.target.closest('.bd,.vf');if(b)toast(b.dataset.t)});
async function getUser(uid,fresh){
 if(!fresh&&U[uid])return U[uid];
 try{U[uid]={...((await get(ref(db,'users/'+uid))).val()||{}),uid}}catch(e){U[uid]={uid}}
 return U[uid]}

/* ================= ВХОД / БЛОКИРОВКА ================= */
function loginView(){
 $('#app').innerHTML=`<div class="center"><svg width="72" height="72" viewBox="0 0 24 24" fill="none" stroke="#7aa2ff" stroke-width="1.6" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg><h1>Мессенджер</h1><button class="p" id="g">Войти через Google</button></div>`;
 $('#g').onclick=()=>signInWithPopup(auth,new GoogleAuthProvider()).catch(e=>toast('Ошибка входа: '+e.code))}
function banView(){
 mounted=0;stopV();
 $('#app').innerHTML=`<div class="center">${ic('lock',64)}<h2>Аккаунт заблокирован</h2><button id="o">Выйти</button></div>`;
 $('#o').onclick=()=>signOut(auth)}

onAuthStateChanged(auth,async u=>{
 offAuth.forEach(f=>f());offAuth=[];stopV();mounted=0;me={};
 if(!u)return loginView();
 const r=ref(db,'users/'+u.uid);
 try{
  const s=await get(r),tz=-new Date().getTimezoneOffset();
  if(!s.exists())await update(r,{displayName:(u.displayName||'Пользователь').slice(0,32),createdAt:serverTimestamp(),tzOffset:tz});
  else if(s.val().tzOffset!==tz)await update(r,{tzOffset:tz});
  /* Попытка получить флаг создателя: сервер примет её только для нужного аккаунта */
  if(!s.val()?.isDev)update(r,{isDev:true}).catch(()=>{});
 }catch(e){return toast('Нет доступа к базе')}
 offAuth.push(onValue(r,x=>{
  me={...x.val(),uid:u.uid};U[u.uid]=me;
  if(me.banned)return banView();
  if(!mounted){mounted=1;listView()}else{const b=$('#bP');if(b)b.innerHTML=av(me,30)}
 }));
});

/* ================= СПИСОК ЧАТОВ ================= */
function listView(){
 stopV();
 $('#app').innerHTML=`<header><h1>Чаты</h1><button class="ib" id="bS">${ic('search')}</button><button class="ib" id="bG">${ic('plus')}</button><button class="ib" id="bP">${av(me,30)}</button></header><div id="list"></div>`;
 $('#bS').onclick=searchView;$('#bG').onclick=newGroup;$('#bP').onclick=()=>card(me.uid);
 $('#list').onclick=e=>{const r=e.target.closest('[data-c]');r&&chatView(r.dataset.c)};
 vs.push(onValue(ref(db,'userChats/'+me.uid),async s=>{
  const o=s.val()||{};
  const L=await Promise.all(Object.keys(o).map(async cid=>{
   if(cid.includes(':')){const u=await getUser(cid.split(':').find(x=>x!==me.uid)||me.uid);return{cid,u,t:nameHtml(u),w:+o[cid]||0}}
   let m={};try{m=(await get(ref(db,'chats/'+cid+'/meta'))).val()||{}}catch(e){}
   return{cid,t:esc(m.name||'Группа'),w:+o[cid]||0}}));
  L.sort((a,b)=>b.w-a.w);
  const l=$('#list');if(!l)return;
  l.innerHTML=L.length?L.map(x=>`<div class="row" data-c="${esc(x.cid)}">${x.u?av(x.u,44):grpAv()}<div class="t"><b>${x.t}</b></div></div>`).join(''):`<p class="plate">Чатов пока нет. Найдите человека по @username.</p>`;
 }));
}

/* ================= ПОИСК ПО @USERNAME ================= */
function searchView(){
 modal(`<input id="q" placeholder="@username" autocomplete="off"><div id="res"></div>`,el=>{
  let tm;$('#q').oninput=e=>{clearTimeout(tm);tm=setTimeout(async()=>{
   const q=e.target.value.trim().toLowerCase().replace(/^@/,'');const res=$('#res');
   if(q.length<2){res.innerHTML='';return}
   let o={};try{const s=await get(query(ref(db,'usernames'),orderByKey(),startAt(q),endAt(q+'\uf8ff'),limitToFirst(10)));o=s.val()||{}}catch(e){}
   const us=(await Promise.all(Object.values(o).map(id=>getUser(id)))).filter(u=>u.searchable!==false||u.username==='@'+q);
   res.innerHTML=us.map(u=>`<div class="row" data-u="${u.uid}">${av(u,40)}<div class="t"><b>${nameHtml(u)}</b><div class="rl">${esc(u.username||'')}</div></div></div>`).join('')||'<p class="rl">Никого не найдено</p>'},300)};
  el.onclick=e=>{const r=e.target.closest('[data-u]');r&&card(r.dataset.u)}})}

/* ================= ЧАТ (ЛС И ГРУППА) ================= */
async function chatView(cid){
 closeM();stopV();
 const dm=cid.includes(':'),ou=dm?cid.split(':').find(x=>x!==me.uid):null,C={meta:null,role:null,n:0};
 try{C.meta=(await get(ref(db,'chats/'+cid+'/meta'))).val()}catch(e){}
 try{C.n=(await get(query(ref(db,'messages/'+cid),limitToFirst(1)))).exists()?1:0}catch(e){}
 $('#app').innerHTML=`<header><button class="ib" id="bB">${ic('back')}</button><h1 id="ct"></h1><button class="ib" id="bI">${ic('info')}</button></header><div id="msgs"></div><div id="cb"></div>`;
 $('#bB').onclick=listView;
 $('#ct').innerHTML=dm?nameHtml(await getUser(ou||me.uid)):esc(C.meta?.name||'Группа');
 $('#bI').onclick=()=>dm?card(ou||me.uid):groupInfo(cid,C);
 const box=$('#msgs');
 box.onclick=e=>{const n=e.target.closest('.nm');n&&card(n.dataset.u)};

 /* Проверка прав на стороне интерфейса (дублируется в Firebase Rules) */
 const gate=()=>{
  if(me.mutedUntil>Date.now())return 'Вы в муте до '+new Date(me.mutedUntil).toLocaleString('ru');
  if(me.limitedUntil>Date.now()){if(!dm)return 'Вам временно ограничены сообщения в группах';if(!C.n)return 'Вы можете только отвечать на личные сообщения'}
  if(!dm&&C.meta?.silent&&!isStaff()&&C.role!=='admin'&&C.role!=='mod')return 'Писать в группу могут только администраторы и модераторы';
  if(dm&&!C.n&&U[ou]?.allowDm===false&&!isStaff())return 'Пользователь закрыл личные сообщения';
  if(dm&&!C.n&&!(isDevMe()||me.role==='trusted_mod'||me.canStartDm))return 'Вы не можете первым начать диалог';
  return ''};
 let lg=null;
 const drawC=()=>{const g=gate();if(g===lg)return;lg=g;
  $('#cb').innerHTML=g?`<div class="plate">${esc(g)}</div>`:`<div class="comp"><input id="in" maxlength="500" placeholder="Сообщение" autocomplete="off"><button class="p ib" id="sd">${ic('send')}</button></div>`;
  if(!g){$('#sd').onclick=go;$('#in').onkeydown=e=>e.key==='Enter'&&go()}};

 async function go(){
  const i=$('#in'),t=i.value.trim();
  if(!t)return;if(t.length>500)return toast('Не больше 500 символов');
  const mid=push(ref(db,'messages/'+cid)).key,up={},now=serverTimestamp(),cnt=me.stats?.n||0;
  if(Date.now()-(me.stats?.ts||0)<1600)return toast('Слишком часто');
  up[`messages/${cid}/${mid}`]={uid:me.uid,text:t,ts:now};
  up[`users/${me.uid}/stats`]={n:cnt+1,cid,mid,ts:now};
  if(new Date().getHours()<5&&!me.nightMsg)up[`users/${me.uid}/nightMsg`]=true;
  if(dm){
   up[`userChats/${me.uid}/${cid}`]=now;if(ou&&ou!==me.uid)up[`userChats/${ou}/${cid}`]=now;
   if(!C.meta){up[`chats/${cid}/meta`]={type:'dm',createdBy:me.uid};up[`chats/${cid}/members/${me.uid}`]='member';if(ou&&ou!==me.uid)up[`chats/${cid}/members/${ou}`]='member'}}
  i.value='';me.stats={...me.stats,n:cnt+1};
  try{await update(ref(db),up);if(dm&&!C.meta)chatView(cid)}
  catch(e){me.stats={...me.stats,n:cnt};i.value=t;toast('Сообщение отклонено правами базы')}}

 function addMsg(m){
  const mine=m.uid===me.uid,d=document.createElement('div');d.className='m'+(mine?' me':'');
  const tm=new Date(m.ts).toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'});
  d.innerHTML=(mine||dm?'':`<div class="nm" data-u="${esc(m.uid)}">${nameHtml(U[m.uid]||{})}</div>`)+esc(m.text)+`<small>${tm}</small>`;
  box.appendChild(d);box.scrollTop=box.scrollHeight;
  if(!mine&&!dm&&!U[m.uid])getUser(m.uid).then(u=>box.querySelectorAll('.nm').forEach(e=>{if(e.dataset.u===m.uid)e.innerHTML=nameHtml(u)}))}

 drawC();
 if(!dm){
  vs.push(onValue(ref(db,`chats/${cid}/meta`),s=>{C.meta=s.val()||{};$('#ct').textContent=C.meta.name||'Группа';drawC()},()=>{}));
  vs.push(onValue(ref(db,`chats/${cid}/members/${me.uid}`),s=>{C.role=s.val();drawC()},()=>{}))}
 vs.push(onChildAdded(query(ref(db,'messages/'+cid),limitToLast(100)),s=>{C.n++;addMsg(s.val());drawC()},()=>{}));
 vs.push(onValue(ref(db,`users/${me.uid}/mutedUntil`),()=>drawC()));
 vs.push(onValue(ref(db,`users/${me.uid}/limitedUntil`),()=>drawC()));
}

/* ================= ГРУППЫ ================= */
const RN={member:'участник',mod:'модератор группы',admin:'администратор'};
async function idsByNames(str){
 const out=[];
 for(const raw of str.split(/[\s,]+/)){const n=raw.replace(/^@/,'').toLowerCase();if(!n)continue;
  const v=(await get(ref(db,'usernames/'+n))).val();if(v&&v!==me.uid&&!out.includes(v))out.push(v);else if(!v)toast('Не найден @'+n)}
 return out}
function newGroup(){
 modal(`<h3>Новая группа</h3><input id="gn" maxlength="40" placeholder="Название"><input id="gm" placeholder="Участники: @user1, @user2"><button class="p" id="gc">Создать</button>`,()=>{
  $('#gc').onclick=async()=>{
   const name=$('#gn').value.trim();if(!name)return toast('Введите название');
   const ids=await idsByNames($('#gm').value),cid=push(ref(db,'chats')).key,up={};
   up[`chats/${cid}/meta`]={type:'group',name,createdBy:me.uid,silent:false};
   up[`chats/${cid}/members/${me.uid}`]='admin';up[`userChats/${me.uid}/${cid}`]=true;
   ids.forEach(id=>{up[`chats/${cid}/members/${id}`]='member';up[`userChats/${id}/${cid}`]=true});
   up[`users/${me.uid}/madeGroup`]=cid;
   try{await update(ref(db),up);chatView(cid)}catch(e){toast('Не удалось создать группу')}}})}
async function groupInfo(cid,C){
 const mem=(await get(ref(db,`chats/${cid}/members`))).val()||{},adm=C.role==='admin';
 const rows=await Promise.all(Object.entries(mem).map(async([id,r])=>{const u=await getUser(id);
  return `<div class="row" data-u="${id}">${av(u,36)}<div class="t"><b>${nameHtml(u)}</b><div class="rl">${RN[r]||''}</div></div>${adm&&id!==me.uid?`<button data-r="${id}" data-v="${r}">Роль</button>`:''}</div>`}));
 modal(`<h3>${esc(C.meta?.name||'Группа')}</h3>${adm?`<button id="sl">${C.meta?.silent?'Выключить':'Включить'} режим тишины</button><div style="display:flex;gap:8px"><input id="ad" placeholder="@username"><button class="p" id="adb">Добавить</button></div>`:''}${rows.join('')}`,el=>{
  el.onclick=async e=>{
   const rb=e.target.closest('[data-r]');
   if(rb){const nx={member:'mod',mod:'admin',admin:'member'}[rb.dataset.v];
    try{await update(ref(db,`chats/${cid}/members`),{[rb.dataset.r]:nx});groupInfo(cid,C)}catch(x){toast('Нет прав')}return}
   const ur=e.target.closest('[data-u]');if(ur&&!e.target.closest('button'))card(ur.dataset.u)};
  if(adm){
   $('#sl').onclick=async()=>{try{await update(ref(db,`chats/${cid}/meta`),{silent:!C.meta.silent});closeM()}catch(x){toast('Нет прав')}};
   $('#adb').onclick=async()=>{const ids=await idsByNames($('#ad').value);if(!ids.length)return;
    const up={};ids.forEach(id=>{up[`chats/${cid}/members/${id}`]='member';up[`userChats/${id}/${cid}`]=true});
    try{await update(ref(db),up);groupInfo(cid,C)}catch(x){toast('Нет прав')}}}})}

/* ================= КАРТОЧКА ПРОФИЛЯ + ПАНЕЛЬ УПРАВЛЕНИЯ ================= */
async function card(uid){
 const u=await getUser(uid,true),self=uid===me.uid,dev=isDevMe(),r=me.role;
 const canMod=!self&&!u.isDev&&(dev||((r==='mod'||r==='trusted_mod')&&!u.role));
 let act='';
 if(self)act=`<button data-a="edit">Редактировать профиль</button><button data-a="set">Настройки и приватность</button><button data-a="out">Выйти</button>`;
 else{
  act=`<button class="p" data-a="dm">Написать</button>`;
  if(dev&&!u.isDev)act+=`<button data-a="mod">${u.role==='mod'?'Снять':'Назначить'} модератора</button><button data-a="tmod">${u.role==='trusted_mod'?'Снять':'Назначить'} доверенного модератора</button><button data-a="dm0">${u.canStartDm?'Запретить':'Разрешить'} писать первым в ЛС</button>`;
  if((dev||r==='trusted_mod')&&!u.isDev)act+=`<button data-a="vf">${u.verified?'Снять':'Выдать'} галочку</button>`;
  if(canMod)act+=`<button class="d" data-a="ban">${u.banned?'Разбанить':'Забанить'}</button><button data-a="mu15">Мут 15 мин</button><button data-a="mu60">Мут 1 час</button><button data-a="mu1440">Мут 24 часа</button><button data-a="mu0">Снять мут</button><button data-a="li60">Ограничить на 1 час</button><button data-a="li1440">Ограничить на 24 часа</button><button data-a="li0">Снять ограничение</button>`}
 modal(`<div style="display:flex;gap:14px;align-items:center">${av(u,72)}<div><b style="font-size:18px">${nameHtml(u)}</b><div class="rl">${esc(u.username||'')}</div><div class="rl">В мессенджере с ${u.showSince===false&&!self?'скрыто':u.createdAt?new Date(u.createdAt).toLocaleDateString('ru'):'—'}</div>${u.banned?'<div style="color:var(--r)">Заблокирован</div>':''}${u.mutedUntil>Date.now()?'<div style="color:var(--r)">В муте</div>':''}${u.limitedUntil>Date.now()?'<div style="color:var(--r)">Ограничен: только ответы в ЛС</div>':''}</div></div><div class="bg">${badgesOf(u).map(k=>`<div class="bgi">${bdg(k,28)}${B[k][0]}</div>`).join('')}</div>${act}`,el=>{
  el.onclick=async e=>{
   const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;
   if(a==='dm'){return chatView([me.uid,uid].sort().join(':'))}
   if(a==='edit')return editView();
   if(a==='set')return settingsView();
   if(a==='out'){closeM();return signOut(auth)}
   const p={};
   if(a==='mod')p.role=u.role==='mod'?null:'mod';
   if(a==='tmod')p.role=u.role==='trusted_mod'?null:'trusted_mod';
   if(a==='dm0')p.canStartDm=!u.canStartDm;
   if(a==='vf')p.verified=!u.verified;
   if(a==='ban')p.banned=!u.banned;
   if(a.startsWith('li')){const m=+a.slice(2);p.limitedUntil=m?Date.now()+m*6e4:null}
   if(a.startsWith('mu')){const m=+a.slice(2);p.mutedUntil=m?Date.now()+m*6e4:null}
   try{await update(ref(db,'users/'+uid),p);toast('Готово');card(uid)}catch(x){toast('Нет прав на это действие')}}})}

/* ================= ТЕМА И НАСТРОЙКИ ПРИВАТНОСТИ ================= */
function applyTheme(){
 let t='auto';try{t=localStorage.getItem('theme')||'auto'}catch(e){}
 document.documentElement.dataset.theme=t==='auto'?(matchMedia('(prefers-color-scheme:light)').matches?'light':'dark'):t}
applyTheme();
function settingsView(){
 let T='auto';try{T=localStorage.getItem('theme')||'auto'}catch(e){}
 const sw=(k,t)=>`<label class="sw"><span>${t}</span><input type="checkbox" data-k="${k}" ${me[k]!==false?'checked':''}></label>`;
 modal(`<h3>Тема</h3><div class="seg">${[['auto','Авто'],['dark','Тёмная'],['light','Светлая']].map(([k,n])=>`<button data-th="${k}" class="${T===k?'on':''}">${n}</button>`).join('')}</div><h3>Приватность</h3>${sw('searchable','Находить меня в поиске')}${sw('allowDm','Принимать новые личные сообщения')}${sw('showSince','Показывать дату регистрации')}${sw('showBadges','Показывать значки активности')}`,el=>{
  el.onchange=async e=>{const k=e.target.dataset.k;if(!k)return;
   try{await update(ref(db,'users/'+me.uid),{[k]:e.target.checked})}catch(x){toast('Не удалось сохранить');e.target.checked=!e.target.checked}};
  el.onclick=e=>{const t=e.target.dataset.th;if(!t)return;
   try{localStorage.setItem('theme',t)}catch(x){}applyTheme();
   el.querySelectorAll('[data-th]').forEach(b=>b.classList.toggle('on',b.dataset.th===t))}})}

/* ================= РЕДАКТОР ПРОФИЛЯ И КАДРИРОВАНИЯ АВАТАРА ================= */
function editView(){
 const o=me,c={x:0,y:0,scale:1,...(o.avatarCrop||{})},S=220;let url=o.avatarUrl||'';
 modal(`<h3>Профиль</h3><input id="en" maxlength="32" placeholder="Имя" value="${esc(o.displayName)}"><input id="eu" maxlength="21" placeholder="@username" value="${esc(o.username||'')}"><input id="ea" placeholder="Ссылка на картинку https://..." value="${esc(url)}"><button id="el">Загрузить картинку</button><div class="cr" id="cr"></div><input type="range" id="ez" min="1" max="4" step="0.01" value="${c.scale}"><button class="p" id="es">Сохранить</button>`,()=>{
  const cr=$('#cr');
  const draw=()=>{const im=cr.firstChild;if(!im)return;const m=(c.scale-1)*50;
   c.x=Math.max(-m,Math.min(m,c.x));c.y=Math.max(-m,Math.min(m,c.y));
   im.style.transform=`translate(${c.x}%,${c.y}%) scale(${c.scale})`};
  const load=()=>{const a=$('#ea').value.trim();
   if(!/^https:\/\/\S{4,500}$/.test(a))return toast('Нужна прямая ссылка https://');
   const im=new Image();im.referrerPolicy='no-referrer';
   im.onload=()=>{url=a;cr.innerHTML='';cr.appendChild(im);draw()};
   im.onerror=()=>toast('Не удалось загрузить картинку');im.src=a};
  $('#el').onclick=load;if(url)load();
  $('#ez').oninput=e=>{c.scale=+e.target.value;draw()};
  let d=null;
  cr.onpointerdown=e=>{d={px:e.clientX,py:e.clientY,x:c.x,y:c.y};cr.setPointerCapture(e.pointerId)};
  cr.onpointermove=e=>{if(!d)return;c.x=d.x+(e.clientX-d.px)/S*100;c.y=d.y+(e.clientY-d.py)/S*100;draw()};
  cr.onpointerup=cr.onpointercancel=()=>d=null;
  $('#es').onclick=async()=>{
   const n=$('#en').value.trim(),un=$('#eu').value.trim().toLowerCase().replace(/^@/,'');
   if(n.length<1||n.length>32)return toast('Имя: 1–32 символа');
   if(un&&!/^[a-z0-9_]{3,20}$/.test(un))return toast('Юзернейм: 3–20 символов, латиница, цифры, _');
   const up={[`users/${me.uid}/displayName`]:n};
   try{
    if(un&&'@'+un!==me.username){
     const ex=(await get(ref(db,'usernames/'+un))).val();
     if(ex&&ex!==me.uid)return toast('Юзернейм занят');
     if(me.usernameTs&&Date.now()-me.usernameTs<864e5)return toast('Юзернейм можно менять раз в сутки');
     up[`users/${me.uid}/usernameTs`]=serverTimestamp();
     up['usernames/'+un]=me.uid;if(me.username)up['usernames/'+me.username.slice(1)]=null;
     up[`users/${me.uid}/username`]='@'+un}
    if(url&&cr.firstChild){up[`users/${me.uid}/avatarUrl`]=url;up[`users/${me.uid}/avatarCrop`]={x:+c.x.toFixed(2),y:+c.y.toFixed(2),scale:+c.scale.toFixed(2)}}
    await update(ref(db),up);toast('Сохранено');closeM()
   }catch(e){toast('Не удалось сохранить')}}})}
/* ===== Барьер от случайных манипуляций. Это НЕ защита: настоящая защита только в Firebase Rules ===== */
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('keydown',e=>{const k=e.key.toLowerCase();
 if(e.key==='F12'||(e.ctrlKey&&(k==='u'||k==='s'))||(e.ctrlKey&&e.shiftKey&&'ijc'.includes(k)))e.preventDefault()});
console.log('%cСтоп!','color:#e33;font-size:36px;font-weight:700','Права, роли, значки и баны проверяет сервер. Код из консоли ничего не даст.');
})();
