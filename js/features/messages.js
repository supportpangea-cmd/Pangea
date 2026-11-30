/* ================= ОТПРАВКА СООБЩЕНИЯ (общая для чата и пересылки) ================= */
async function sendMsg(cid,b,meta){
 const dm=cid.includes(':'),ou=dm?cid.split(':').find(x=>x!==me.uid):null,t=b.text.trim();
 if(!t)return false;if(t.length>500){toast('Не больше 500 символов');return false}
 if(t.startsWith('[sticker:')&&!stickerNumber(t)){toast('Неизвестный стикер');return false}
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

/* ================= ЧАТ ================= */
var dayLabel=ts=>{const d=new Date(ts||Date.now()),n=new Date(),f=x=>x.toDateString();
 return f(d)===f(n)?'Сегодня':f(d)===f(new Date(Date.now()-864e5))?'Вчера':d.toLocaleDateString('ru',{day:'numeric',month:'long',year:d.getFullYear()===n.getFullYear()?undefined:'numeric'})};
async function chatView(cid){
 closeM();closeP();stopV();MS={};
 const dm=cid.includes(':'),ou=dm?cid.split(':').find(x=>x!==me.uid):null,C={meta:null,role:null,n:0,theirs:false};
 let rep=null,sw0=0,lastDay='';const SEL=new Set();
 let pickerCleanup=()=>{},chatStickerCleanup=()=>{};
 vs.push(()=>{pickerCleanup();chatStickerCleanup()});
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
 chatStickerCleanup=setupLazyVideos(box,box);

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
 function setupLazyVideos(container,root){
  const videos=[];let observer=null;
  const activate=(video,visible)=>{
   if(!visible){video.pause();return}
   if(!video.src)video.src=video.dataset.src;
   const playing=video.play();if(playing&&playing.catch)playing.catch(()=>{})};
  const check=()=>{
   const bounds=root.getBoundingClientRect();
   const picker=container.closest('.sticker-picker'),pickerOpen=!picker||picker.classList.contains('is-open');
   videos.forEach(video=>{const r=video.getBoundingClientRect();activate(video,pickerOpen&&r.bottom>bounds.top&&r.top<bounds.bottom)})};
  const observe=video=>{videos.push(video);if(observer)observer.observe(video)};
  if('IntersectionObserver' in window)observer=new IntersectionObserver(entries=>entries.forEach(entry=>activate(entry.target,entry.isIntersecting)),{root,threshold:.1});
  else{root.addEventListener('scroll',check,{passive:true});window.addEventListener('resize',check)}
  const cleanup=()=>{
   if(observer)observer.disconnect();
   else{root.removeEventListener('scroll',check);window.removeEventListener('resize',check)}
   videos.forEach(video=>video.pause())};
  cleanup.observe=video=>{observe(video);if(!observer)check()};
  if(!observer)cleanup.refresh=check;
  container.querySelectorAll('video[data-src]').forEach(observe);
  if(!observer)check();
  return cleanup}
 function closeStickerPicker(){
  const picker=$('#sticker-picker'),button=$('#sticker-toggle');
  if(!picker)return;
  picker.classList.remove('is-open');picker.setAttribute('aria-hidden','true');
  if(button)button.setAttribute('aria-expanded','false');
  picker.querySelectorAll('video').forEach(video=>video.pause())}
 async function sendSticker(id){
  if(!stickerUrl(id))return;
  closeStickerPicker();
  if(await sendMsg(cid,{text:`[sticker:${id}]`},C.meta)){rep=null;$('#rb').hidden=true;if(dm&&!C.meta)chatView(cid)}}
 const drawC=()=>{const g=gate();if(g===lg)return;lg=g;
  pickerCleanup();pickerCleanup=()=>{};
  $('#cb').innerHTML=g?`<div class="plate">${esc(g)}</div>`:`<section class="sticker-picker" id="sticker-picker" aria-hidden="true"><div class="sticker-grid" id="sticker-grid">${Array.from({length:120},(_,i)=>{const id=String(i+1).padStart(3,'0');return `<button class="sticker-option" type="button" data-sticker="${id}" aria-label="Стикер ${id}"><video data-src="${stickerUrl(id)}" autoplay loop muted playsinline></video></button>`}).join('')}</div></section><div class="comp"><button class="ib sticker-toggle" id="sticker-toggle" type="button" aria-label="Выбрать стикер" aria-expanded="false">${ic('sticker',24)}</button><textarea id="in" rows="1" maxlength="500" placeholder="Сообщение"></textarea><button class="p ib" id="sd">${ic('send')}</button></div>`;
  if(!g){
   const picker=$('#sticker-picker'),grid=$('#sticker-grid'),toggle=$('#sticker-toggle');
   pickerCleanup=setupLazyVideos(grid,grid);
   toggle.onclick=()=>{
    const open=picker.classList.toggle('is-open');
    picker.setAttribute('aria-hidden',String(!open));toggle.setAttribute('aria-expanded',String(open));
     if(!open)picker.querySelectorAll('video').forEach(video=>video.pause());
     else if(pickerCleanup.refresh)requestAnimationFrame(pickerCleanup.refresh)};
   grid.onclick=e=>{const button=e.target.closest('[data-sticker]');if(button)sendSticker(button.dataset.sticker)};
  }
  if(!g){const i=$('#in');$('#sd').onclick=go;
   i.oninput=()=>{i.style.height='auto';i.style.height=Math.min(i.scrollHeight,120)+'px'};
   i.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&matchMedia('(pointer:fine)').matches){e.preventDefault();go()}}}};
 const setReply=k=>{const m=MS[k];if(!m)return;rep={mid:k,uid:m.uid,text:messagePreviewText(m.text,m.img).slice(0,80)};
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
 $('#sy').onclick=()=>{copyText(picked().map(m=>messagePreviewText(m.text,m.img)).join('\n'));toast('Скопировано');SEL.clear();selUpdate()};
 $('#sf').onclick=()=>{const l=picked();SEL.clear();selUpdate();forwardView(l)};

 function addMsg(k,m){
  MS[k]=m;const mine=m.uid===me.uid,row=document.createElement('div');row.className='mr'+(mine?' me':'');row.dataset.k=k;
  const dl=dayLabel(m.ts);if(dl!==lastDay){lastDay=dl;const d=document.createElement('div');d.className='day';d.textContent=dl;box.appendChild(d)}
  const tm=new Date(m.ts).toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'});
  const sticker=stickerNumber(m.text),rp=m.reply?`<div class="rp"><b>${esc(U[m.reply.uid]?.displayName||'…')}</b><br>${esc(messagePreviewText(m.reply.text))}</div>`:'';
  const avt=!mine&&!dm?`<div class="mav" data-u="${esc(m.uid)}">${av(U[m.uid]||{},30)}</div>`:'';
  const content=sticker?`<video class="chat-sticker" data-src="${stickerUrl(sticker)}" autoplay loop muted playsinline aria-label="Стикер"></video>`:m.img?`<img class="pic" src="${esc(m.img)}" referrerpolicy="no-referrer" loading="lazy">`:linkify(m.text);
  row.innerHTML=`<div class="mi">${avt}<div class="m${sticker?' sticker-message':''}">${mine||dm?'':`<div class="nm" data-u="${esc(m.uid)}">${nameHtml(U[m.uid]||{})}</div>`}${m.fwd?`<div class="fw">Переслано от ${esc(m.fwd)}</div>`:''}${rp}${content}<small>${tm}</small></div></div><span class="swi">${ic('reply',22)}</span>`;
  box.appendChild(row);box.scrollTop=box.scrollHeight;
  if(sticker)chatStickerCleanup.observe(row.querySelector('video.chat-sticker'));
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
Pangea.messages={sendMsg,forwardView,chatView};
