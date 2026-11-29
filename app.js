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
const VERSION='v4';
const SHARE_URL=''; /* адрес сайта на GitHub Pages для ссылок на группы, например https://ник.github.io/репозиторий/ */
/* ====================================================================== */

const {initializeApp}=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js");
const {getAuth,GoogleAuthProvider,signInWithPopup,onAuthStateChanged,signOut}=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js");
const {getDatabase,ref,get,update,push,onValue,onChildAdded,query,orderByChild,onDisconnect,limitToLast,limitToFirst,orderByKey,startAt,endAt,serverTimestamp}=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js");

Object.freeze(firebaseConfig);
/* Несколько аккаунтов: у каждого свой экземпляр Firebase, переключение перезагружает приложение */
let AC=[];try{AC=JSON.parse(localStorage.getItem('accts')||'[]')}catch(e){}
const CUR=localStorage.getItem('acc')||'main';
const saveAC=()=>{try{localStorage.setItem('accts',JSON.stringify(AC))}catch(e){}};
function saveAcc(){const i=AC.findIndex(a=>a.n===CUR),e={n:CUR,name:me.displayName||'Аккаунт',uid:me.uid};if(i<0)AC.push(e);else AC[i]=e;saveAC()}
const app=initializeApp(firebaseConfig,CUR==='main'?undefined:CUR),auth=getAuth(app),db=getDatabase(app);
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ================= SVG-ИКОНКИ ================= */
const I={
 back:'<path d="M15 5l-7 7 7 7"/>',search:'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4-4"/>',
 send:'<path d="M4 12l16-8-6 16-3-7z"/>',plus:'<path d="M12 5v14M5 12h14"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
 lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 users:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-4 3-6 7-6s7 2 7 6"/>',
 reply:'<path d="M10 8V4L3 11l7 7v-4c6 0 9 2 11 6-1-6-4-10-11-12z"/>',
 copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',
 fwd:'<path d="M14 8V4l7 7-7 7v-4c-6 0-9 2-11 6 1-6 4-10 11-12z"/>',
 x:'<path d="M6 6l12 12M18 6L6 18"/>',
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
 Object.keys(u.granted||{}).forEach(k=>{if(B[k]&&!a.includes(k))a.push(k)});
 return u.showBadges===false&&u.uid!==me.uid?a.filter(k=>k==='mod'||k==='tmod'||k==='dev'):a}
const nameHtml=u=>`<span class="nmw"><span>${esc(u.displayName||'…')}</span>${u.verified?VF:''}</span>`;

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
function closeP(){const p=$('#prof');if(p)p.remove()}
function closeM(){const m=$('#modal');m.classList.remove('on');m.innerHTML=''}
document.addEventListener('click',e=>{const b=e.target.closest('.bd,.vf');if(b)toast(b.dataset.t)});
async function getUser(uid,fresh){
 if(!fresh&&U[uid])return U[uid];
 try{U[uid]={...((await get(ref(db,'users/'+uid))).val()||{}),uid}}catch(e){U[uid]={uid}}
 return U[uid]}

/* ================= ВХОД / БЛОКИРОВКА ================= */
function loginView(){
 $('#app').innerHTML=`<div class="center"><svg width="72" height="72" viewBox="0 0 24 24" fill="none" stroke="#7aa2ff" stroke-width="1.6" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg><h1>Мессенджер</h1><button class="p" id="g">Войти через Google</button>${AC.filter(a=>a.n!==CUR).map(a=>`<button data-ac="${esc(a.n)}">Перейти: ${esc(a.name)}</button>`).join('')}</div>`;
 $('#app').onclick=e=>{const n=e.target.dataset.ac;if(n){try{localStorage.setItem('acc',n)}catch(x){}location.reload()}};
 $('#g').onclick=()=>{const p=new GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});signInWithPopup(auth,p).catch(e=>toast('Ошибка входа: '+e.code))}}
function banView(){
 mounted=0;stopV();
 $('#app').innerHTML=`<div class="center">${ic('lock',64)}<h2>Аккаунт заблокирован</h2><p class="rl">${esc(me.banReason||'')}</p><button id="o">Выйти</button></div>`;
 $('#o').onclick=()=>signOut(auth)}

onAuthStateChanged(auth,async u=>{
 offAuth.forEach(f=>f());offAuth=[];stopV();mounted=0;me={};
 if(!u)return loginView();
 const r=ref(db,'users/'+u.uid);
 try{
  const s=await get(r),tz=-new Date().getTimezoneOffset();
  if(!s.exists())await update(r,{createdAt:serverTimestamp(),tzOffset:tz});
  else if(s.val().tzOffset!==tz)await update(r,{tzOffset:tz});
  /* Попытка получить флаг создателя: сервер примет её только для нужного аккаунта */
  if(!s.val()?.isDev)update(r,{isDev:true}).catch(()=>{});
 }catch(e){return toast('Нет доступа к базе')}
 offAuth.push(onValue(r,x=>{
  me={...x.val(),uid:u.uid};U[u.uid]=me;
  if(me.banned)return banView();
  if(!me.displayName){mounted=0;return onboardView()}
  if(!mounted){mounted=1;listView();presence();saveAcc();syncIndex();joinHash()}else{const b=$('#bP');if(b)b.innerHTML=av(me,30)}
 }));
});

/* ================= СЛУЖЕБНОЕ: копирование, статус «в сети», ссылки ================= */
let MY={},MS={},allowCopy=false,pOn=0;
const statusText=u=>u.showOnline===false&&u.uid!==me.uid?'':u.online?'в сети':u.lastSeen?'был(а) '+new Date(u.lastSeen).toLocaleString('ru',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'не в сети';
function presence(){
 if(pOn)return;pOn=1;const pr=ref(db,'users/'+me.uid);
 onValue(ref(db,'.info/connected'),s=>{if(s.val()===true)onDisconnect(pr).update({online:false,lastSeen:serverTimestamp()}).then(()=>update(pr,{online:true,lastSeen:serverTimestamp()})).catch(()=>{})})}
const linkify=s=>esc(s).replace(/https?:\/\/[^\s<]+/g,u=>`<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`);
const IMG=/^https:\/\/\S+\.(png|jpe?g|gif|webp)(\?\S*)?$/i;
function copyText(t){
 if(navigator.clipboard&&window.isSecureContext)return navigator.clipboard.writeText(t).catch(()=>{});
 const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';
 document.body.appendChild(a);a.select();allowCopy=true;try{document.execCommand('copy')}catch(e){}allowCopy=false;a.remove()}

/* ================= СПИСОК ЧАТОВ, ПОИСК, СОЗДАНИЕ ================= */
async function rowsFrom(o){
 const L=await Promise.all(Object.keys(o).map(async cid=>{
  const w=+o[cid]||0;
  if(cid.includes(':')){const u=await getUser(cid.split(':').find(x=>x!==me.uid)||me.uid);return{cid,u,t:nameHtml(u),w}}
  let m={};try{m=(await get(ref(db,'chats/'+cid+'/meta'))).val()||{}}catch(e){}
  if(!m.type){update(ref(db),{[`userChats/${me.uid}/${cid}`]:null}).catch(()=>{});return null} /* чат удалён */
  return{cid,type:m.type,t:esc(m.name||'Чат'),w,g:{avatarUrl:m.avatarUrl,avatarCrop:m.avatarCrop,displayName:m.name}}}));
 return L.filter(Boolean).sort((a,b)=>b.w-a.w)}
const chatAv=x=>x.u?av(x.u,46):x.g?.avatarUrl?av(x.g,46):`<div class="av" style="width:46px;height:46px">${ic(x.type==='channel'?'chat':'users',24)}</div>`;
const pubRow=([cid,p])=>`<div class="row" data-p="${esc(cid)}" data-n="${esc(p.name)}"><div class="av" style="width:46px;height:46px">${ic(p.type==='channel'?'chat':'users',24)}</div><div class="t"><b>${esc(p.name)}</b><div class="rl">${MY[cid]?'Вы участник':'Открыть'}</div></div></div>`;

function listView(){
 stopV();closeP();
 $('#app').innerHTML=`<header><h1>Чаты <span class="rl" style="width:auto">${VERSION}</span></h1><button class="ib" id="bG">${ic('plus')}</button><button class="ib" id="bP">${av(me,32)}</button></header><div class="sb"><input id="sq" placeholder="Поиск людей, групп и каналов" autocomplete="off"></div><div id="inv"></div><div id="list"></div><div id="res" hidden></div>`;
 $('#bG').onclick=createView;$('#bP').onclick=()=>card(me.uid);
 const list=$('#list'),res=$('#res'),inv=$('#inv');
 list.onclick=e=>{const r=e.target.closest('[data-c]');r&&chatView(r.dataset.c)};
 res.onclick=e=>{const r=e.target.closest('[data-u],[data-p]');if(!r)return;r.dataset.u?card(r.dataset.u):openPublic(r.dataset.p,r.dataset.n)};
 inv.onclick=e=>{const a=e.target.dataset.ia,d=e.target.dataset.id;
  if(a)update(ref(db),{[`chats/${a}/members/${me.uid}`]:'member',[`userChats/${me.uid}/${a}`]:true,[`invites/${me.uid}/${a}`]:null}).catch(()=>toast('Не удалось принять'));
  else if(d)update(ref(db),{[`invites/${me.uid}/${d}`]:null})};
 vs.push(onValue(ref(db,'invites/'+me.uid),s=>{inv.innerHTML=Object.entries(s.val()||{}).map(([cid,i])=>`<div class="row"><div class="t"><b>${esc(i.name)}</b><div class="rl">Приглашение в ${i.type==='channel'?'канал':'группу'}</div></div><button class="p" data-ia="${esc(cid)}">Принять</button><button data-id="${esc(cid)}">Отклонить</button></div>`).join('')}));
 vs.push(onValue(ref(db,'userChats/'+me.uid),async s=>{
  MY=s.val()||{};const L=await rowsFrom(MY);
  list.innerHTML=L.length?L.map(x=>`<div class="row" data-c="${esc(x.cid)}">${chatAv(x)}<div class="t"><b>${x.t}</b><div class="rl">${x.u?'Личный чат':x.type==='channel'?'Канал':'Группа'}</div></div></div>`).join(''):'<p class="plate">Чатов пока нет. Найдите людей, группы и каналы через поиск.</p>'}));
 let tm;$('#sq').oninput=e=>{clearTimeout(tm);const q=e.target.value.trim().toLowerCase();tm=setTimeout(()=>doSearch(q,list,res),300)};
}
let NI=null,NIt=0,PC=null,PCt=0;
async function doSearch(q,list,res){
 if(!q){res.hidden=true;list.hidden=false;return}
 list.hidden=true;res.hidden=false;
 const at=q[0]==='@',s=q.replace(/^@/,'');
 try{if(!NI||Date.now()-NIt>30000){NI=(await get(ref(db,'nameIndex'))).val()||{};NIt=Date.now()}}catch(e){NI=NI||{}}
 try{if(!PC||Date.now()-PCt>30000){PC=(await get(ref(db,'publicChats'))).val()||{};PCt=Date.now()}}catch(e){PC=PC||{}}
 const ids=Object.entries(NI).filter(([id,v])=>id!==me.uid&&(at?(v.u||'').includes(s):((v.n||'').includes(s)||(v.u||'').includes(s)))).slice(0,20).map(([id])=>id);
 if(s.length>=3)try{const id=(await get(ref(db,'usernames/'+s))).val();if(id&&id!==me.uid&&!ids.includes(id))ids.unshift(id)}catch(e){}
 const people=await Promise.all(ids.map(id=>getUser(id)));
 const pubs=at?[]:Object.entries(PC).filter(([,p])=>(p.nameLower||'').includes(s)).slice(0,20);
 const sec=(t,a)=>a.length?`<div class="sec">${t}</div>${a.join('')}`:'';
 res.innerHTML=sec('Люди',people.map(u=>`<div class="row" data-u="${u.uid}">${av(u,46)}<div class="t"><b>${nameHtml(u)}</b><div class="rl">${esc(u.username||'')}</div></div></div>`))
  +sec('Группы',pubs.filter(([,p])=>p.type==='group').map(pubRow))+sec('Каналы',pubs.filter(([,p])=>p.type==='channel').map(pubRow))||'<p class="plate">Ничего не найдено</p>'}
function openPublic(cid,name){
 if(MY[cid])return chatView(cid);
 modal(`<h3>${esc(name)}</h3><button class="p" id="jn">Вступить</button>`,()=>{
  $('#jn').onclick=async()=>{try{await update(ref(db),{[`chats/${cid}/members/${me.uid}`]:'member',[`userChats/${me.uid}/${cid}`]:true});chatView(cid)}catch(e){toast('Не удалось вступить')}}})}
async function idsByNames(str){
 const out=[];
 for(const raw of str.split(/[\s,]+/).slice(0,20)){const n=raw.replace(/^@/,'').toLowerCase();if(!n)continue;
  const v=(await get(ref(db,'usernames/'+n))).val();if(v&&v!==me.uid&&!out.includes(v))out.push(v);else if(!v)toast('Не найден @'+n)}
 return out}
/* Приглашения: человек сам принимает или отклоняет, никого нельзя добавить насильно */
function inviteUps(up,cid,meta,ids){
 ids.forEach(id=>{up[`invites/${id}/${cid}`]={name:meta.name,type:meta.type,from:me.uid}});
 if(ids.length)up[`users/${me.uid}/inviteTs`]=serverTimestamp()}
function createView(){
 let tp='group';const lim=me.verified?15:5;
 modal(`<h3>Создать</h3><div class="rl">Лимит: ${me.groups?.n||0} из ${lim}${me.verified?'':' (с галочкой — 15)'}</div><div class="seg" id="tp"><button data-t="group" class="on">Группа</button><button data-t="channel">Канал</button></div><input id="gn" maxlength="40" placeholder="Название"><input id="gm" placeholder="Пригласить: @user1, @user2 (необязательно)"><label class="sw"><span>Показывать в поиске</span><input type="checkbox" id="gp" checked></label><button class="p" id="gc">Создать</button>`,el=>{
  $('#tp').onclick=e=>{const t=e.target.dataset.t;if(!t)return;tp=t;el.querySelectorAll('#tp button').forEach(b=>b.classList.toggle('on',b.dataset.t===t))};
  $('#gc').onclick=async()=>{
   const name=$('#gn').value.trim(),pub=$('#gp').checked;if(!name)return toast('Введите название');
   if((me.groups?.n||0)>=lim)return toast(`Лимит: не больше ${lim} групп и каналов`);
   if(Date.now()-(me.groups?.ts||0)<60000)return toast('Следующую можно создать через минуту');
   const ids=await idsByNames($('#gm').value),cid=push(ref(db,'chats')).key,up={},now=serverTimestamp(),meta={type:tp,name,createdBy:me.uid,silent:false,public:pub};
   up[`chats/${cid}/meta`]=meta;up[`chats/${cid}/members/${me.uid}`]='admin';up[`userChats/${me.uid}/${cid}`]=true;
   up[`users/${me.uid}/groups`]={n:(me.groups?.n||0)+1,ts:now,cid};up[`users/${me.uid}/madeGroup`]=cid;
   if(pub)up[`publicChats/${cid}`]={name,nameLower:name.toLowerCase(),type:tp,createdBy:me.uid};
   inviteUps(up,cid,meta,ids);
   try{await update(ref(db),up);chatView(cid)}catch(e){toast('Не удалось создать (лимит или правила базы)')}}})}

/* ================= ОТПРАВКА СООБЩЕНИЯ (общая для чата и пересылки) ================= */
async function sendMsg(cid,b,meta){
 const dm=cid.includes(':'),ou=dm?cid.split(':').find(x=>x!==me.uid):null,t=b.text.trim();
 if(!t)return false;if(t.length>500){toast('Не больше 500 символов');return false}
 if(Date.now()-(me.stats?.ts||0)<1600){toast('Слишком часто');return false}
 const mid=push(ref(db,'messages/'+cid)).key,up={},now=serverTimestamp(),cnt=me.stats?.n||0;
 const m={uid:me.uid,text:t,ts:now};if(b.reply)m.reply=b.reply;if(b.fwd)m.fwd=b.fwd;if(b.img)m.img=b.img;
 up[`messages/${cid}/${mid}`]=m;
 up[`users/${me.uid}/stats`]={n:cnt+1,cid,mid,ts:now};
 up[`chats/${cid}/senders/${me.uid}`]=true;
 if(new Date().getHours()<5&&!me.nightMsg)up[`users/${me.uid}/nightMsg`]=true;
 if(dm){up[`userChats/${me.uid}/${cid}`]=now;if(ou&&ou!==me.uid)up[`userChats/${ou}/${cid}`]=now;
  if(!meta){up[`chats/${cid}/meta`]={type:'dm',createdBy:me.uid};up[`chats/${cid}/members/${me.uid}`]='member';if(ou&&ou!==me.uid)up[`chats/${cid}/members/${ou}`]='member'}}
 me.stats={...me.stats,n:cnt+1};
 try{await update(ref(db),up);return true}
 catch(e){me.stats={...me.stats,n:cnt};toast('Сообщение отклонено правами базы');return false}}
/* ================= ПЕРЕСЫЛКА (одно или несколько сообщений) ================= */
async function forwardView(list){
 const ms=[].concat(list).slice(0,5);
 const L=await rowsFrom((await get(ref(db,'userChats/'+me.uid))).val()||{});
 modal(`<h3>Переслать${ms.length>1?` (${ms.length})`:''}</h3>${L.map(x=>`<div class="row" data-c="${esc(x.cid)}">${chatAv(x)}<div class="t"><b>${x.t}</b></div></div>`).join('')||'<p class="rl">Нет чатов</p>'}`,el=>{
  el.onclick=async e=>{const r=e.target.closest('[data-c]');if(!r)return;
   closeM();toast('Пересылаю…');
   let meta=null;try{meta=(await get(ref(db,'chats/'+r.dataset.c+'/meta'))).val()}catch(x){}
   const ok_=meta?.type==='channel'||meta?.type==='group';let n=0;
   for(const m of ms){const nm=((await getUser(m.uid)).displayName||'').slice(0,32);
    if(!(await sendMsg(r.dataset.c,{text:m.img&&!ok_?m.img:m.text,fwd:nm,img:ok_?m.img:null},meta)))break;
    n++;await new Promise(z=>setTimeout(z,1700))}
   if(n)toast('Переслано: '+n)}})}

/* ================= ССЫЛКИ НА ГРУППЫ И КАНАЛЫ ================= */
async function openJoin(cid){
 let p=null;try{p=(await get(ref(db,'publicChats/'+cid))).val()}catch(e){}
 if(!p)return toast('Ссылка недействительна или чат закрыт');
 openPublic(cid,p.name)}
function joinHash(){
 const j=location.hash.match(/#join=([\w-]+)/);
 if(j){try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}openJoin(j[1])}}

/* ================= ЭКРАН ИМЕНИ ПРИ РЕГИСТРАЦИИ + ИНДЕКС ПОИСКА ================= */
function syncIndex(){
 const n=(me.displayName||'').toLowerCase(),u=(me.username||'').slice(1);
 update(ref(db),{['nameIndex/'+me.uid]:me.searchable===false?null:(u?{n,u}:{n})}).catch(()=>{})}
function onboardView(){
 if($('#ob'))return;
 $('#app').innerHTML=`<div class="center" id="ob"><h2>Как вас называть?</h2><div class="rl">Это имя увидят другие. Настоящее имя из Google не показывается.</div><input id="on" maxlength="32" placeholder="Отображаемое имя"><input id="ou" maxlength="21" placeholder="@username (необязательно)"><button class="p" id="oo">Продолжить</button><button id="oq">Выйти</button></div>`;
 $('#oq').onclick=()=>signOut(auth);
 $('#oo').onclick=async()=>{
  const n=$('#on').value.trim(),un=$('#ou').value.trim().toLowerCase().replace(/^@/,'');
  if(!n||n.length>32)return toast('Имя: 1–32 символа');
  if(un&&!/^[a-z0-9_]{3,20}$/.test(un))return toast('Юзернейм: 3–20 символов, латиница, цифры, _');
  const up={[`users/${me.uid}/displayName`]:n};
  try{
   if(un){const ex=(await get(ref(db,'usernames/'+un))).val();if(ex&&ex!==me.uid)return toast('Юзернейм занят');
    up['usernames/'+un]=me.uid;up[`users/${me.uid}/username`]='@'+un;up[`users/${me.uid}/usernameTs`]=serverTimestamp()}
   up['nameIndex/'+me.uid]=un?{n:n.toLowerCase(),u:un}:{n:n.toLowerCase()};
   await update(ref(db),up)
  }catch(e){toast('Не удалось сохранить: '+(e.code||e.message))}}}

/* ================= ЧАТ ================= */
const dayLabel=ts=>{const d=new Date(ts||Date.now()),n=new Date(),f=x=>x.toDateString();
 return f(d)===f(n)?'Сегодня':f(d)===f(new Date(Date.now()-864e5))?'Вчера':d.toLocaleDateString('ru',{day:'numeric',month:'long',year:d.getFullYear()===n.getFullYear()?undefined:'numeric'})};
async function chatView(cid){
 closeM();closeP();stopV();MS={};
 const dm=cid.includes(':'),ou=dm?cid.split(':').find(x=>x!==me.uid):null,C={meta:null,role:null,n:0,theirs:false};
 let rep=null,sw0=0,lastDay='';const SEL=new Set();
 try{C.meta=(await get(ref(db,'chats/'+cid+'/meta'))).val()}catch(e){}
 try{C.n=(await get(query(ref(db,'messages/'+cid),limitToFirst(1)))).exists()?1:0}catch(e){}
 if(dm)await getUser(ou||me.uid,true);
 $('#app').innerHTML=`<header id="hh"><button class="ib" id="bB">${ic('back')}</button><h1 id="th"><span id="ct"></span><span class="rl" id="st"></span></h1><button class="ib" id="bI">${ic('users')}</button></header><header id="sh" hidden><button class="ib" id="sx">${ic('x')}</button><h1><span id="sc">0</span>&nbsp;выбрано</h1><button class="ib" id="sr">${ic('reply')}</button><button class="ib" id="sy">${ic('copy')}</button><button class="ib" id="sf">${ic('fwd')}</button></header><div id="msgs"></div><div id="rb" class="rbar" hidden></div><div id="cb"></div>`;
 $('#bB').onclick=listView;
 $('#ct').innerHTML=dm?nameHtml(U[ou||me.uid]):esc(C.meta?.name||'Чат');
 if(dm)$('#st').textContent=statusText(U[ou||me.uid]);
 $('#th').onclick=()=>dm?card(ou||me.uid):chatSettings(cid,C);
 $('#bI').onclick=()=>dm?card(ou||me.uid):groupInfo(cid,C);
 const box=$('#msgs');

 /* Проверка прав в интерфейсе (то же самое сервер проверяет в Firebase Rules) */
 const gate=()=>{
  const now=Date.now(),priv=isStaff()||C.role==='admin'||C.role==='mod';
  if(me.mutedUntil>now)return `Вы в муте до ${new Date(me.mutedUntil).toLocaleString('ru')}. Причина: ${me.muteReason||'не указана'}`;
  if(me.limited){if(!dm)return 'Вам запрещено писать в группы и каналы';if(!C.theirs)return 'Вам можно отвечать только тем, кто написал первым'}
  if(!dm&&!priv&&(C.meta?.type==='channel'||C.meta?.silent))return C.meta.type==='channel'?'В канале пишут только администраторы и модераторы':'Писать в группу могут только администраторы и модераторы';
  if(dm&&!C.n){if(U[ou]?.allowDm===false&&U[ou]?.verified&&!isStaff())return 'Пользователь закрыл личные сообщения';
   if(!(isDevMe()||me.role==='trusted_mod'||me.canStartDm))return 'Вы не можете первым начать диалог'}
  return ''};
 let lg=null;
 const drawC=()=>{const g=gate();if(g===lg)return;lg=g;
  $('#cb').innerHTML=g?`<div class="plate">${esc(g)}</div>`:`<div class="comp"><textarea id="in" rows="1" maxlength="500" placeholder="Сообщение"></textarea><button class="p ib" id="sd">${ic('send')}</button></div>`;
  if(!g){const i=$('#in');$('#sd').onclick=go;
   i.oninput=()=>{i.style.height='auto';i.style.height=Math.min(i.scrollHeight,120)+'px'};
   i.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&matchMedia('(pointer:fine)').matches){e.preventDefault();go()}}}};
 const setReply=k=>{const m=MS[k];if(!m)return;rep={mid:k,uid:m.uid,text:m.text.slice(0,80)};
  const rb=$('#rb');rb.hidden=false;rb.innerHTML=`<span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">Ответ: ${esc(rep.text)}</span><button class="ib" id="rx">${ic('x',18)}</button>`;
  $('#rx').onclick=()=>{rep=null;rb.hidden=true};const i=$('#in');i&&i.focus()};
 async function go(){
  const i=$('#in'),t=i.value.trim();if(!t)return;
  const b={text:t};if(rep)b.reply=rep;
  if((C.meta?.type==='channel'||C.meta?.type==='group')&&IMG.test(t)){b.img=t;b.text='Фото'}
  i.value='';i.style.height='auto';
  if(!(await sendMsg(cid,b,C.meta))){i.value=t;return}
  rep=null;$('#rb').hidden=true;if(dm&&!C.meta)chatView(cid)}

 /* Выделение сообщений (долгое нажатие) */
 const selUpdate=()=>{const n=SEL.size;$('#sh').hidden=!n;$('#hh').hidden=!!n;$('#sc').textContent=n;$('#sr').hidden=n!==1;
  box.querySelectorAll('.mr').forEach(r=>r.classList.toggle('sel',SEL.has(r.dataset.k)))};
 const toggleSel=k=>{SEL.has(k)?SEL.delete(k):SEL.add(k);selUpdate()};
 const picked=()=>[...box.querySelectorAll('.mr')].filter(r=>SEL.has(r.dataset.k)).map(r=>MS[r.dataset.k]);
 $('#sx').onclick=()=>{SEL.clear();selUpdate()};
 $('#sr').onclick=()=>{const k=[...SEL][0];SEL.clear();selUpdate();setReply(k)};
 $('#sy').onclick=()=>{copyText(picked().map(m=>m.img||m.text).join('\n'));toast('Скопировано');SEL.clear();selUpdate()};
 $('#sf').onclick=()=>{const l=picked();SEL.clear();selUpdate();forwardView(l)};

 function addMsg(k,m){
  MS[k]=m;const mine=m.uid===me.uid,row=document.createElement('div');row.className='mr'+(mine?' me':'');row.dataset.k=k;
  const dl=dayLabel(m.ts);if(dl!==lastDay){lastDay=dl;const d=document.createElement('div');d.className='day';d.textContent=dl;box.appendChild(d)}
  const tm=new Date(m.ts).toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'});
  const rp=m.reply?`<div class="rp"><b>${esc(U[m.reply.uid]?.displayName||'…')}</b><br>${esc(m.reply.text)}</div>`:'';
  const avt=!mine&&!dm?`<div class="mav" data-u="${esc(m.uid)}">${av(U[m.uid]||{},30)}</div>`:'';
  row.innerHTML=`<div class="mi">${avt}<div class="m">${mine||dm?'':`<div class="nm" data-u="${esc(m.uid)}">${nameHtml(U[m.uid]||{})}</div>`}${m.fwd?`<div class="fw">Переслано от ${esc(m.fwd)}</div>`:''}${rp}${m.img?`<img class="pic" src="${esc(m.img)}" referrerpolicy="no-referrer" loading="lazy">`:linkify(m.text)}<small>${tm}</small></div></div><span class="swi">${ic('reply',22)}</span>`;
  box.appendChild(row);box.scrollTop=box.scrollHeight;
  if(!mine&&!dm&&!U[m.uid])getUser(m.uid).then(u=>box.querySelectorAll('.nm,.mav').forEach(e=>{if(e.dataset.u===m.uid)e.innerHTML=e.classList.contains('mav')?av(u,30):nameHtml(u)}));
  if(m.reply&&!U[m.reply.uid])getUser(m.reply.uid).then(u=>{const b=row.querySelector('.rp b');if(b)b.textContent=u.displayName||''})}

 box.onclick=e=>{
  const a=e.target.closest('a');
  if(a){const j=(a.getAttribute('href')||'').match(/#join=([\w-]+)/);if(j){e.preventDefault();openJoin(j[1])}return}
  if(Date.now()-sw0<500)return;
  const n=e.target.closest('[data-u]');if(n&&!SEL.size)return card(n.dataset.u);
  const r=e.target.closest('.mr');if(r&&SEL.size)toggleSel(r.dataset.k)};
 box.oncontextmenu=e=>{const r=e.target.closest('.mr');if(r){e.preventDefault();toggleSel(r.dataset.k)}};
 /* Свайп влево = ответ (с плавной анимацией), долгое нажатие = выделить */
 let tp=null,tmr=null,lp=false;
 box.addEventListener('touchstart',e=>{const r=e.target.closest('.mr');if(!r){tp=null;return}
  lp=false;tp={r,mi:r.firstChild,x:e.touches[0].clientX,y:e.touches[0].clientY,d:0,hit:false};
  clearTimeout(tmr);tmr=setTimeout(()=>{if(tp&&!tp.d){lp=true;sw0=Date.now();navigator.vibrate&&navigator.vibrate(15);toggleSel(r.dataset.k)}},420)},{passive:true});
 box.addEventListener('touchmove',e=>{if(!tp)return;
  const dx=e.touches[0].clientX-tp.x,dy=e.touches[0].clientY-tp.y;
  if(Math.abs(dy)>14&&!tp.d){clearTimeout(tmr);tp=null;return}
  if(SEL.size||lp||dx>-6)return;
  clearTimeout(tmr);tp.d=Math.max(-90,dx);
  tp.mi.style.transition='none';tp.mi.style.transform=`translateX(${tp.d}px)`;
  const s=tp.r.querySelector('.swi');s.style.opacity=Math.min(1,-tp.d/60);s.style.transform=`scale(${.6+Math.min(.4,-tp.d/150)})`;
  if(tp.d<=-60&&!tp.hit){tp.hit=true;navigator.vibrate&&navigator.vibrate(10)}},{passive:true});
 box.addEventListener('touchend',()=>{clearTimeout(tmr);if(!tp)return;
  const {r,mi}=tp;mi.style.transition='';mi.style.transform='';r.querySelector('.swi').style.opacity=0;
  if(lp)sw0=Date.now();
  if(tp.d<=-60){sw0=Date.now();setReply(r.dataset.k)}tp=null});

 drawC();
 if(!dm){
  vs.push(onValue(ref(db,`chats/${cid}/meta`),s=>{C.meta=s.val()||{};$('#ct').textContent=C.meta.name||'Чат';drawC()},()=>{}));
  vs.push(onValue(ref(db,`chats/${cid}/members/${me.uid}`),s=>{C.role=s.val();drawC()},()=>{}))}
 else{
  vs.push(onValue(ref(db,`chats/${cid}/senders/${ou}`),s=>{C.theirs=s.exists();drawC()},()=>{}));
  vs.push(onValue(ref(db,'users/'+ou),s=>{const v={...s.val(),uid:ou};U[ou]=v;$('#st').textContent=statusText(v);drawC()},()=>{}))}
 vs.push(onChildAdded(query(ref(db,'messages/'+cid),limitToLast(100)),s=>{C.n++;addMsg(s.key,s.val());drawC()},()=>{}));
 vs.push(onValue(ref(db,'users/'+me.uid),()=>drawC()));
}

/* ================= НАСТРОЙКИ ГРУППЫ / КАНАЛА (аватар, название, удаление) ================= */
function chatSettings(cid,C){
 const adm=C.role==='admin',canDel=isDevMe()||me.role==='trusted_mod'||C.meta?.createdBy===me.uid;
 if(!adm&&!canDel)return groupInfo(cid,C);
 const m=C.meta||{},c={x:0,y:0,scale:1,...(m.avatarCrop||{})},S=220;let url=m.avatarUrl||'';
 modal(`<h3>${m.type==='channel'?'Канал':'Группа'}</h3>${adm?`<input id="cn" maxlength="40" placeholder="Название" value="${esc(m.name)}"><input id="ca" placeholder="Ссылка на аватар https://..." value="${esc(url)}"><button id="cl">Загрузить картинку</button><div class="cr" id="cr"></div><input type="range" id="cz" min="1" max="4" step="0.01" value="${c.scale}"><button class="p" id="cs">Сохранить</button>`:''}<button id="cm">Участники</button>${m.public?'<button id="cl2">Копировать ссылку</button>':''}${canDel?'<button class="d" id="cd">Удалить навсегда</button>':''}`,()=>{
  $('#cm').onclick=()=>groupInfo(cid,C);
  if($('#cl2'))$('#cl2').onclick=()=>{copyText((SHARE_URL||location.href.split('#')[0])+'#join='+cid);toast('Ссылка скопирована')};
  if(adm){
   const cr=$('#cr');
   const draw=()=>{const im=cr.firstChild;if(!im)return;const k=(c.scale-1)*50;c.x=Math.max(-k,Math.min(k,c.x));c.y=Math.max(-k,Math.min(k,c.y));im.style.transform=`translate(${c.x}%,${c.y}%) scale(${c.scale})`};
   const load=()=>{const a=$('#ca').value.trim();if(!/^https:\/\/\S{4,500}$/.test(a))return toast('Нужна прямая ссылка https://');
    const im=new Image();im.referrerPolicy='no-referrer';im.onload=()=>{url=a;cr.innerHTML='';cr.appendChild(im);draw()};im.onerror=()=>toast('Не удалось загрузить картинку');im.src=a};
   $('#cl').onclick=load;if(url)load();
   $('#cz').oninput=e=>{c.scale=+e.target.value;draw()};
   let d=null;
   cr.onpointerdown=e=>{d={px:e.clientX,py:e.clientY,x:c.x,y:c.y};cr.setPointerCapture(e.pointerId)};
   cr.onpointermove=e=>{if(!d)return;c.x=d.x+(e.clientX-d.px)/S*100;c.y=d.y+(e.clientY-d.py)/S*100;draw()};
   cr.onpointerup=cr.onpointercancel=()=>d=null;
   $('#cs').onclick=async()=>{
    const n=$('#cn').value.trim();if(!n)return toast('Введите название');
    const up={[`chats/${cid}/meta/name`]:n};
    if(url&&cr.firstChild){up[`chats/${cid}/meta/avatarUrl`]=url;up[`chats/${cid}/meta/avatarCrop`]={x:+c.x.toFixed(2),y:+c.y.toFixed(2),scale:+c.scale.toFixed(2)}}
    if(m.public){up[`publicChats/${cid}/name`]=n;up[`publicChats/${cid}/nameLower`]=n.toLowerCase()}
    try{await update(ref(db),up);toast('Сохранено');closeM()}catch(e){toast('Не удалось сохранить')}}}
  if(canDel)$('#cd').onclick=async()=>{
   if(!confirm('Удалить безвозвратно вместе с сообщениями?'))return;
   /* Удаляем по шагам: так видно, на каком именно шаге правила базы отказали */
   let step='';
   try{
    step='сообщения';await update(ref(db),{[`messages/${cid}`]:null});
    step='поиск';if((await get(ref(db,'publicChats/'+cid))).exists())await update(ref(db),{[`publicChats/${cid}`]:null});
    step='чат';await update(ref(db),{[`chats/${cid}`]:null});
    await update(ref(db),{[`userChats/${me.uid}/${cid}`]:null}).catch(()=>{});
    toast('Удалено');listView()
   }catch(e){toast('Не удалось удалить, шаг: '+step)}}})}

/* ================= УЧАСТНИКИ ================= */
const RN={member:'участник',mod:'модератор',admin:'администратор'};
async function groupInfo(cid,C){
 const mem=(await get(ref(db,`chats/${cid}/members`))).val()||{},adm=C.role==='admin',ch=C.meta?.type==='channel';
 const rows=await Promise.all(Object.entries(mem).slice(0,100).map(async([id,r])=>{const u=await getUser(id);
  return `<div class="row" data-u="${id}">${av(u,36)}<div class="t"><b>${nameHtml(u)}</b><div class="rl">${RN[r]||''}</div></div>${adm&&id!==me.uid?`<button data-r="${id}" data-v="${r}">Роль</button>`:''}</div>`}));
 modal(`<h3>${esc(C.meta?.name||'Чат')}</h3>${adm?`${ch?'':`<button id="sl">${C.meta?.silent?'Выключить':'Включить'} режим тишины</button>`}<div style="display:flex;gap:8px"><input id="ad" placeholder="Пригласить @username"><button class="p" id="adb">Пригласить</button></div>`:''}${rows.join('')}`,el=>{
  el.onclick=async e=>{
   const rb=e.target.closest('[data-r]');
   if(rb){const nx={member:'mod',mod:'admin',admin:'member'}[rb.dataset.v];
    try{await update(ref(db,`chats/${cid}/members`),{[rb.dataset.r]:nx});groupInfo(cid,C)}catch(x){toast('Нет прав')}return}
   const ur=e.target.closest('[data-u]');if(ur&&!e.target.closest('button'))card(ur.dataset.u)};
  if(adm){
   if($('#sl'))$('#sl').onclick=async()=>{try{await update(ref(db,`chats/${cid}/meta`),{silent:!C.meta.silent});closeM()}catch(x){toast('Нет прав')}};
   $('#adb').onclick=async()=>{const ids=await idsByNames($('#ad').value);if(!ids.length)return;
    const up={};inviteUps(up,cid,C.meta,ids);
    try{await update(ref(db),up);toast('Приглашение отправлено')}catch(x){toast('Нельзя так часто приглашать')}}}})}

/* ================= ПРОФИЛЬ (полный экран) + ПАНЕЛЬ МОДЕРАЦИИ ================= */
const GB=['m1','m100','m1k','grp','night']; /* значки за достижения, которые может выдать создатель (значки за стаж выдать нельзя) */
function reasonForm(t,wm,build,uid){
 modal(`<h3>${t}</h3>${wm?'<input id="rm" type="number" min="1" max="525600" placeholder="Время в минутах">':''}<input id="rr" maxlength="200" placeholder="Причина (обязательно)"><button class="p" id="ro">Подтвердить</button>`,()=>{
  $('#ro').onclick=async()=>{
   const reason=$('#rr').value.trim(),min=wm?+$('#rm').value:0;
   if(reason.length<3)return toast('Укажите причину, минимум 3 символа');
   if(wm&&!(min>=1))return toast('Укажите время в минутах');
   try{await update(ref(db,'users/'+uid),build(reason,min));toast('Готово');card(uid)}catch(x){toast('Нет прав на это действие')}}})}
/* Только создатель: сменить отображаемое имя и юзернейм любого пользователя */
function renameForm(u){
 modal(`<h3>Сменить имя пользователя</h3><input id="rn" maxlength="32" value="${esc(u.displayName||'')}" placeholder="Отображаемое имя"><input id="ru" maxlength="21" value="${esc(u.username||'')}" placeholder="@username"><button class="p" id="rs">Сохранить</button>`,()=>{
  $('#rs').onclick=async()=>{
   const n=$('#rn').value.trim(),un=$('#ru').value.trim().toLowerCase().replace(/^@/,'');
   if(!n||n.length>32)return toast('Имя: 1–32 символа');
   if(un&&!/^[a-z0-9_]{3,20}$/.test(un))return toast('Юзернейм: 3–20 символов, латиница, цифры, _');
   const up={[`users/${u.uid}/displayName`]:n};
   try{
    if(un&&'@'+un!==u.username){
     const ex=(await get(ref(db,'usernames/'+un))).val();if(ex&&ex!==u.uid)return toast('Юзернейм занят');
     up['usernames/'+un]=u.uid;if(u.username)up['usernames/'+u.username.slice(1)]=null;
     up[`users/${u.uid}/username`]='@'+un;up[`users/${u.uid}/usernameTs`]=serverTimestamp()}
    const fu=un||(u.username||'').slice(1);
    if(u.searchable!==false)up['nameIndex/'+u.uid]=fu?{n:n.toLowerCase(),u:fu}:{n:n.toLowerCase()};
    await update(ref(db),up);toast('Сохранено');card(u.uid)
   }catch(e){toast('Нет прав: '+(e.code||''))}}})}
function modAccess(u){
 const uid=u.uid,self=uid===me.uid,dev=isDevMe(),r=me.role;
 return{canMod:!self&&!u.isDev&&(dev||((r==='mod'||r==='trusted_mod')&&!u.role)),
  canVf:!self&&!u.isDev&&(dev||r==='trusted_mod'),dev:dev&&!self&&!u.isDev}}
/* Кнопка «Модерация»: показывает только то, что разрешено роли */
function modPanel(u){
 const uid=u.uid,A=modAccess(u);let act='';
 if(A.dev)act+=`<button data-a="ren">Сменить имя и юзернейм</button><button data-a="mod">${u.role==='mod'?'Снять':'Назначить'} модератора</button><button data-a="tmod">${u.role==='trusted_mod'?'Снять':'Назначить'} доверенного модератора</button><button data-a="dm0">${u.canStartDm?'Запретить':'Разрешить'} писать первым в ЛС</button><div class="rl">Выдать значок за достижение</div><div class="bg">${GB.map(k=>`<button class="bgi" data-g="${k}">${bdg(k,22)}${u.granted?.[k]?'Снять: ':''}${B[k][0]}</button>`).join('')}</div>`;
 if(A.canVf)act+=`<button data-a="vf">${u.verified?'Снять':'Выдать'} галочку</button>`;
 if(A.canMod)act+=`<button data-a="muf">Мут на время (всё запрещено)</button>${u.mutedUntil>Date.now()?'<button data-a="mu0">Снять мут</button>':''}<button class="d" data-a="${u.banned?'ban0':'banf'}">${u.banned?'Разбанить':'Забанить'}</button>`;
 if(A.dev)act+=`<button data-a="${u.limited?'li0':'lif'}">${u.limited?'Снять мут навсегда':'Мут навсегда (без групп и первых ЛС)'}</button>`;
 const why=`${u.mutedUntil>Date.now()?`<div class="rl">Мут: ${esc(u.muteReason||'')}</div>`:''}${u.banned?`<div class="rl">Бан: ${esc(u.banReason||'')}</div>`:''}${u.limited?`<div class="rl">Мут навсегда: ${esc(u.limitedReason||'')}</div>`:''}`;
 modal(`<h3>Модерация: ${esc(u.displayName||'')}</h3>${why}${act}`,el=>{
  el.onclick=async e=>{
   const g=e.target.closest('[data-g]')?.dataset.g;
   if(g){try{await update(ref(db,`users/${uid}/granted`),{[g]:u.granted?.[g]?null:true});toast('Готово');card(uid)}catch(x){toast('Нет прав')}return}
   const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;
   if(a==='ren')return renameForm(u);
   if(a==='muf')return reasonForm('Мут на время',true,(rs,m)=>({mutedUntil:Date.now()+m*6e4,muteReason:rs}),uid);
   if(a==='banf')return reasonForm('Бан',false,rs=>({banned:true,banReason:rs}),uid);
   if(a==='lif')return reasonForm('Мут навсегда',false,rs=>({limited:true,limitedReason:rs}),uid);
   const p={};
   if(a==='mod')p.role=u.role==='mod'?null:'mod';
   if(a==='tmod')p.role=u.role==='trusted_mod'?null:'trusted_mod';
   if(a==='dm0')p.canStartDm=!u.canStartDm;
   if(a==='vf')p.verified=!u.verified;
   if(a==='mu0'){p.mutedUntil=null;p.muteReason=null}
   if(a==='ban0'){p.banned=null;p.banReason=null}
   if(a==='li0'){p.limited=null;p.limitedReason=null}
   try{await update(ref(db,'users/'+uid),p);toast('Готово');card(uid)}catch(x){toast('Нет прав на это действие')}}})}

async function card(uid){
 closeM();
 const u=await getUser(uid,true),self=uid===me.uid,A=modAccess(u),hasMod=A.canMod||A.canVf||A.dev;
 let p=$('#prof');if(!p){p=document.createElement('div');p.id='prof';document.body.appendChild(p)}
 const dmcid=[me.uid,uid].sort().join(':');
 p.innerHTML=`<div class="pf"><button class="ib pb" id="pb">${ic('back')}</button>${self?`<button class="ib pm" data-a="set">${ic('gear')}</button>`:''}<div class="pa">${av(u,104)}</div><h2>${nameHtml(u)}</h2><div class="rl pc">${statusText(u)}</div>${u.banned?'<div class="pc" style="color:var(--r)">Заблокирован</div>':''}${u.mutedUntil>Date.now()?'<div class="pc" style="color:var(--r)">В муте</div>':''}${u.limited?'<div class="pc" style="color:var(--r)">Мут навсегда: только ответы в ЛС</div>':''}
 <div class="pbt"><button data-a="${self?'edit':'dm'}">${ic('chat')}<span>${self?'Профиль':'Чат'}</span></button>${self?`<button data-a="set">${ic('gear')}<span>Настройки</span></button>`:''}${hasMod?`<button data-a="mod">${ic('lock')}<span>Модерация</span></button>`:''}</div>
 <div class="pcard"><b>${esc(u.username||'—')}</b><div class="rl">Имя пользователя</div></div>
 <div class="pcard"><div class="rl">В мессенджере с ${u.showSince===false&&!self?'скрыто':u.createdAt?new Date(u.createdAt).toLocaleDateString('ru'):'—'}</div></div>
 <div class="bg">${badgesOf(u).map(k=>`<div class="bgi">${bdg(k,28)}${B[k][0]}</div>`).join('')}</div>
 ${self?'':`<div class="tabs" id="tb"><button class="on" data-t="media">Фото</button><button data-t="links">Ссылки</button><button data-t="groups">Группы</button></div><div id="tc"></div>`}
 ${self?'<button class="d" data-a="out">Выйти</button>':''}</div>`;
 p.onclick=async e=>{
  if(e.target.closest('#pb'))return closeP();
  const c=e.target.closest('[data-c]');if(c){closeP();return chatView(c.dataset.c)}
  const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;
  if(a==='dm'){closeP();return chatView(dmcid)}
  if(a==='edit')return editView();
  if(a==='set')return settingsView();
  if(a==='mod')return modPanel(u);
  if(a==='out'){AC=AC.filter(x=>x.n!==CUR);saveAC();closeP();return signOut(auth)}};
 if(!self){
  let cache=null;
  const msgs=()=>cache||(cache=(async()=>{try{return Object.values((await get(query(ref(db,'messages/'+dmcid),limitToLast(100)))).val()||{})}catch(e){return[]}})());
  const T={
   media:async()=>{const a=(await msgs()).filter(m=>m.img||IMG.test(m.text||'')).map(m=>m.img||m.text);
    return a.length?`<div class="grid">${a.map(x=>`<img src="${esc(x)}" referrerpolicy="no-referrer" loading="lazy">`).join('')}</div>`:'<p class="rl pad">Пока нет фото</p>'},
   links:async()=>{const a=[];(await msgs()).forEach(m=>{if(!IMG.test(m.text||''))(String(m.text||'').match(/https?:\/\/[^\s<]+/g)||[]).forEach(x=>a.push(x))});
    return a.length?a.map(x=>{let h=x;try{h=new URL(x).hostname}catch(e){}return `<a class="lk" href="${esc(x)}" target="_blank" rel="noopener noreferrer"><b>${esc(h)}</b><div class="rl">${esc(x)}</div></a>`}).join(''):'<p class="rl pad">Пока нет ссылок</p>'},
   groups:async()=>{const rows=(await rowsFrom((await get(ref(db,'userChats/'+me.uid))).val()||{})).filter(x=>!x.u),mine=[];
    await Promise.all(rows.map(async x=>{try{if((await get(ref(db,`chats/${x.cid}/members/${uid}`))).exists())mine.push(x)}catch(e){}}));
    return mine.length?mine.map(x=>`<div class="row" data-c="${esc(x.cid)}">${chatAv(x)}<div class="t"><b>${x.t}</b><div class="rl">${x.type==='channel'?'Канал':'Группа'}</div></div></div>`).join(''):'<p class="rl pad">Общих групп нет</p>'}};
  const show=async t=>{const tc=$('#tc');if(!tc)return;tc.innerHTML='<p class="rl pad">…</p>';const h=await T[t]();if($('#tc'))$('#tc').innerHTML=h};
  show('media');
  $('#tb').onclick=e=>{const t=e.target.dataset.t;if(!t)return;$('#tb').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));show(t)}}}

/* ================= ТЕМА И НАСТРОЙКИ ПРИВАТНОСТИ ================= */
function applyTheme(){
 let t='auto';try{t=localStorage.getItem('theme')||'auto'}catch(e){}
 document.documentElement.dataset.theme=t==='auto'?(matchMedia('(prefers-color-scheme:light)').matches?'light':'dark'):t}
applyTheme();
function settingsView(){
 let T='auto';try{T=localStorage.getItem('theme')||'auto'}catch(e){}
 const sw=(k,t)=>`<label class="sw"><span>${t}</span><input type="checkbox" data-k="${k}" ${me[k]!==false?'checked':''}></label>`;
 modal(`<h3>Тема</h3><div class="seg">${[['auto','Авто'],['dark','Тёмная'],['light','Светлая']].map(([k,n])=>`<button data-th="${k}" class="${T===k?'on':''}">${n}</button>`).join('')}</div><h3>Приватность</h3>${sw('searchable','Находить меня в поиске')}${me.verified?sw('allowDm','Принимать новые личные сообщения'):'<p class="rl">Закрыть новые личные сообщения могут только пользователи с галочкой.</p>'}${sw('showSince','Показывать дату регистрации')}${sw('showBadges','Показывать значки активности в профиле')}${sw('showOnline','Показывать статус «в сети»')}<h3>Аккаунты</h3>${AC.map(a=>`<button data-ac="${esc(a.n)}" class="${a.n===CUR?'p':''}">${esc(a.name)}${a.n===CUR?' (текущий)':''}</button>`).join('')}<button data-ac="+">Добавить аккаунт</button>`,el=>{
  el.onchange=async e=>{const k=e.target.dataset.k;if(!k)return;
   try{await update(ref(db,'users/'+me.uid),{[k]:e.target.checked});if(k==='searchable'){me.searchable=e.target.checked;syncIndex()}}catch(x){toast('Не удалось сохранить');e.target.checked=!e.target.checked}};
  el.onclick=e=>{const ac=e.target.dataset.ac;
   if(ac){if(ac==='+'){try{localStorage.setItem('acc','a'+Date.now().toString(36))}catch(x){}location.reload();return}
    if(ac!==CUR){try{localStorage.setItem('acc',ac)}catch(x){}location.reload()}return}
   const t=e.target.dataset.th;if(!t)return;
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
    const fu=un||(me.username||'').slice(1);if(me.searchable!==false)up['nameIndex/'+me.uid]=fu?{n:n.toLowerCase(),u:fu}:{n:n.toLowerCase()};
    await update(ref(db),up);toast('Сохранено');closeM()
   }catch(e){toast('Не удалось сохранить: '+(e.code||e.message))}}})}
/* ===== Барьер от случайных манипуляций. Это НЕ защита: настоящая защита только в Firebase Rules ===== */
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('keydown',e=>{const k=e.key.toLowerCase();
 if(e.key==='F12'||(e.ctrlKey&&(k==='u'||k==='s'))||(e.ctrlKey&&e.shiftKey&&'ijc'.includes(k)))e.preventDefault()});
document.addEventListener('selectstart',e=>{const t=e.target.nodeType===3?e.target.parentElement:e.target;if(!t||!t.closest('input,textarea'))e.preventDefault()});
const inField=e=>e.target.closest&&e.target.closest('input,textarea');
document.addEventListener('copy',e=>{if(!allowCopy&&!inField(e))e.preventDefault()});
document.addEventListener('cut',e=>{if(!allowCopy&&!inField(e))e.preventDefault()});
document.addEventListener('dragstart',e=>e.preventDefault());
console.log('%cСтоп!','color:#e33;font-size:36px;font-weight:700','Права, роли, значки и баны проверяет сервер. Код из консоли ничего не даст.');
})();
