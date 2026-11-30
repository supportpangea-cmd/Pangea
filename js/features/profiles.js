/* ================= ПРОФИЛЬ (полный экран) + ПАНЕЛЬ МОДЕРАЦИИ ================= */
var GB=['m1','m100','m1k','grp','night']; /* значки за достижения, которые может выдать создатель (значки за стаж выдать нельзя) */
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
Pangea.profiles={card,modPanel,badgesOf};
