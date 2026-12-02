/* ================= СПИСОК ЧАТОВ, ПОИСК, СОЗДАНИЕ ================= */
async function rowsFrom(o){
 const L=await Promise.all(Object.keys(o).map(async cid=>{
  const w=+o[cid]||0;
  if(cid.includes(':')){const u=await getUser(cid.split(':').find(x=>x!==me.uid)||me.uid);return{cid,u,t:nameHtml(u),w}}
  let m={};try{m=(await get(ref(db,'chats/'+cid+'/meta'))).val()||{}}catch(e){}
  if(!m.type){update(ref(db),{[`userChats/${me.uid}/${cid}`]:null}).catch(()=>{});return null} /* чат удалён */
  return{cid,type:m.type,t:esc(m.name||'Чат'),w,g:{avatarUrl:m.avatarUrl,avatarCrop:m.avatarCrop,displayName:m.name}}}));
 return L.filter(Boolean).sort((a,b)=>b.w-a.w)}
var chatAv=x=>x.u?av(x.u,46):x.g?.avatarUrl?av(x.g,46):`<div class="av" style="width:46px;height:46px">${ic(x.type==='channel'?'chat':'users',24)}</div>`;
var pubRow=([cid,p])=>`<div class="row" data-p="${esc(cid)}" data-n="${esc(p.name)}"><div class="av" style="width:46px;height:46px">${ic(p.type==='channel'?'chat':'users',24)}</div><div class="t"><b>${esc(p.name)}</b><div class="rl">${MY[cid]?'Вы участник':'Открыть'}</div></div></div>`;

function listView(){
 stopV();closeP();
 vs.push(stopListPreviewListeners);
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
  list.innerHTML=L.length?L.map(x=>`<div class="row" data-c="${esc(x.cid)}">${chatAv(x)}<div class="t"><b>${x.t}</b><div class="rl chat-preview">${x.u?'Личный чат':x.type==='channel'?'Канал':'Группа'}</div></div></div>`).join(''):'<p class="plate">Чатов пока нет. Найдите людей, группы и каналы через поиск.</p>';
  updateListPreviewListeners(MY,list)}));
 let tm;$('#sq').oninput=e=>{clearTimeout(tm);const q=e.target.value.trim().toLowerCase();tm=setTimeout(()=>doSearch(q,list,res),300)};
}
var NI=null,NIt=0,PC=null,PCt=0;
var listPreviewStops={};
function updateListPreviewListeners(chats,list){
 const ids=Object.keys(chats);
 Object.keys(listPreviewStops).forEach(cid=>{
  if(ids.includes(cid))return;
  listPreviewStops[cid]();delete listPreviewStops[cid]});
 ids.forEach(cid=>{
  if(listPreviewStops[cid])return;
  listPreviewStops[cid]=onChildAdded(query(ref(db,'messages/'+cid),limitToLast(1)),s=>{
   const row=[...list.querySelectorAll('[data-c]')].find(item=>item.dataset.c===cid);
   const preview=row&&row.querySelector('.chat-preview'),message=s.val();
   if(preview)preview.textContent=messagePreviewText(message?.text,message?.img)
  },()=>{})})}
function stopListPreviewListeners(){
 Object.values(listPreviewStops).forEach(stop=>stop());listPreviewStops={}}

const KEYBOARD_EN_TO_RU={
 q:'й',w:'ц',e:'у',r:'к',t:'е',y:'н',u:'г',i:'ш',o:'щ',p:'з',
 '[':'х',']':'ъ',a:'ф',s:'ы',d:'в',f:'а',g:'п',h:'р',j:'о',k:'л',
 l:'д',';':'ж',"'":'э',z:'я',x:'ч',c:'с',v:'м',b:'и',n:'т',m:'ь',
 ',':'б','.':'ю'
};
const KEYBOARD_RU_TO_EN=Object.fromEntries(
 Object.entries(KEYBOARD_EN_TO_RU).map(([en,ru])=>[ru,en])
);
const TRANSLIT_RU_TO_EN={
 а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'zh',з:'z',и:'i',
 й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',
 у:'u',ф:'f',х:'kh',ц:'ts',ч:'ch',ш:'sh',щ:'shch',ъ:'',ы:'y',
 ь:'',э:'e',ю:'yu',я:'ya'
};
function mapLayout(str,map){return[...str].map(ch=>map[ch]||ch).join('')}
function translitRuToEn(str){return[...str].map(ch=>TRANSLIT_RU_TO_EN[ch]??ch).join('')}
function buildSearchVariants(raw){
 const base=(raw||'').toLowerCase().trim();
 if(!base)return[];
 const enAsRu=mapLayout(base,KEYBOARD_EN_TO_RU);
 return[...new Set([
  base,
  enAsRu,
  mapLayout(base,KEYBOARD_RU_TO_EN),
  translitRuToEn(base),
  translitRuToEn(enAsRu)
 ])].filter(Boolean);
}
function isFuzzyMatch(target,query){
 if(!target||!query)return false;
 if(target.includes(query))return true;
 if(query.length<3||Math.abs(target.length-query.length)>1)return false;
 const a=target,b=query;
 const dp=Array.from({length:a.length+1},(_,i)=>[i]);
 for(let j=1;j<=b.length;j++)dp[0][j]=j;
 for(let i=1;i<=a.length;i++){
  for(let j=1;j<=b.length;j++){
   const cost=a[i-1]===b[j-1]?0:1;
   dp[i][j]=Math.min(dp[i-1][j]+1,dp[i][j-1]+1,dp[i-1][j-1]+cost);
  }
 }
 return dp[a.length][b.length]<=1;
}
function searchScore(fields,variants){
 const cleanFields=fields.map(f=>(f||'').toLowerCase()).filter(Boolean);
 if(!cleanFields.length)return 0;
 let best=0;
 for(const v of variants){
  for(const f of cleanFields){
   if(f===v)best=Math.max(best,100);
   else if(f.startsWith(v))best=Math.max(best,80);
   else if(f.includes(v))best=Math.max(best,60);
   else if(isFuzzyMatch(f,v))best=Math.max(best,40);
  }
 }
 return best;
}
async function doSearch(q,list,res){
 if(!q){res.hidden=true;list.hidden=false;return}
 list.hidden=true;res.hidden=false;
 const at=q[0]==='@',s=q.replace(/^@/,'');
 const variants=buildSearchVariants(s);
 try{if(!NI||Date.now()-NIt>30000){NI=(await get(ref(db,'nameIndex'))).val()||{};NIt=Date.now()}}catch(e){NI=NI||{}}
 try{if(!PC||Date.now()-PCt>30000){PC=(await get(ref(db,'publicChats'))).val()||{};PCt=Date.now()}}catch(e){PC=PC||{}}
 const rankedPeople=Object.entries(NI)
  .filter(([id])=>id!==me.uid)
  .map(([id,v])=>{
   const fields=at?[v.u]:[v.n,v.u,translitRuToEn(v.n||''),mapLayout(v.n||'','ru'==='ru'?KEYBOARD_RU_TO_EN:KEYBOARD_EN_TO_RU)];
   return{id,score:searchScore(fields,variants)};
  })
  .filter(x=>x.score>0)
  .sort((a,b)=>b.score-a.score)
  .slice(0,20);
 const ids=rankedPeople.map(x=>x.id);
 for(const vr of variants){
  if(vr.length>=3)try{const id=(await get(ref(db,'usernames/'+vr))).val();if(id&&id!==me.uid&&!ids.includes(id))ids.unshift(id)}catch(e){}
 }
 const people=await Promise.all(ids.slice(0,20).map(id=>getUser(id)));
 const pubs=at?[]:Object.entries(PC)
  .map(([cid,p])=>{
   const nm=(p.nameLower||p.name||'').toLowerCase();
   const score=searchScore([nm,translitRuToEn(nm),mapLayout(nm,KEYBOARD_RU_TO_EN)],variants);
   return{cid,p,score};
  })
  .filter(x=>x.score>0)
  .sort((a,b)=>b.score-a.score)
  .slice(0,20)
  .map(x=>[x.cid,x.p]);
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

/* ================= ССЫЛКИ НА ГРУППЫ И КАНАЛЫ ================= */
async function openJoin(cid){
 let p=null;try{p=(await get(ref(db,'publicChats/'+cid))).val()}catch(e){}
 if(!p)return toast('Ссылка недействительна или чат закрыт');
 openPublic(cid,p.name)}
function joinHash(){
 const j=location.hash.match(/#join=([\w-]+)/);
 if(j){try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}openJoin(j[1])}}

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
var RN={member:'участник',mod:'модератор',admin:'администратор'};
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
Pangea.chats={rowsFrom,listView,doSearch,openPublic,createView,openJoin,joinHash,chatSettings,groupInfo};oninput=e=>{c.scale=+e.target.value;draw()};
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
var RN={member:'участник',mod:'модератор',admin:'администратор'};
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
Pangea.chats={rowsFrom,listView,doSearch,openPublic,createView,openJoin,joinHash,chatSettings,groupInfo};
