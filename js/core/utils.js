var $=s=>document.querySelector(s);
var esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ================= SVG-ИКОНКИ ================= */
var I={
 back:'<path d="M15 5l-7 7 7 7"/>',search:'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4-4"/>',
 send:'<path d="M4 12l16-8-6 16-3-7z"/>',plus:'<path d="M12 5v14M5 12h14"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
 lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 users:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-4 3-6 7-6s7 2 7 6"/>',
 reply:'<path d="M10 8V4L3 11l7 7v-4c6 0 9 2 11 6-1-6-4-10-11-12z"/>',
 copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',
 fwd:'<path d="M14 8V4l7 7-7 7v-4c-6 0-9 2-11 6 1-6 4-10 11-12z"/>',
 x:'<path d="M6 6l12 12M18 6L6 18"/>',
 sticker:'<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5s1.2 1.5 3.5 1.5 3.5-1.5 3.5-1.5M9 9.5h.01M15 9.5h.01"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
 chat:'<path d="M4 5h16v11H9l-5 4z"/>'};
var ic=(n,s=22)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${I[n]}</svg>`;

/* ================= ЗНАЧКИ (13 SVG) + ГАЛОЧКА ================= */
var SH='<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>';
var B={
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
var bdg=(k,s=18)=>{const [t,c,g]=B[k];const body=g[0]==='T'?`<text x="12" y="${g.length>2?15:16.5}" text-anchor="middle" font-size="${g.length>2?8:11}" font-weight="700" fill="#fff" stroke="none" font-family="system-ui">${g.slice(1)}</text>`
 :`<g fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" transform="translate(3.6 3.6) scale(.7)">${g}</g>`;
 return `<svg class="bd" width="${s}" height="${s}" viewBox="0 0 24 24" data-t="${t}"><title>${t}</title><circle cx="12" cy="12" r="11.5" fill="${c}"/>${body}</svg>`};
var VF=`<svg class="vf" width="16" height="16" viewBox="0 0 24 24" data-t="Верифицирован"><title>Верифицирован</title><circle cx="12" cy="12" r="11.5" fill="#3b9cff"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/* Значки считаются из данных профиля в базе */
function badgesOf(u){
 const a=[],y=(Date.now()-(u.createdAt||Date.now()))/31536e6,n=u.stats?.n||0;
 if(y<1)a.push('n0');if(y>=1)a.push('y1');if(y>=2)a.push('y2');if(y>=3)a.push('y3');if(y>=5)a.push('y5');
 if(n>=1)a.push('m1');if(n>=100)a.push('m100');if(n>=1000)a.push('m1k');
 if(u.madeGroup)a.push('grp');if(u.nightMsg)a.push('night');
 if(u.role==='mod')a.push('mod');if(u.role==='trusted_mod')a.push('tmod');if(u.isDev)a.push('dev');
 Object.keys(u.granted||{}).forEach(k=>{if(B[k]&&!a.includes(k))a.push(k)});
 return u.showBadges===false&&u.uid!==me.uid?a.filter(k=>k==='mod'||k==='tmod'||k==='dev'):a}
var nameHtml=u=>`<span class="nmw"><span>${esc(u.displayName||'…')}</span>${u.verified?VF:''}</span>`;

/* ================= АВАТАР (ссылка + кадрирование через CSS transform) ================= */
function av(u,s=40){
 const c=u.avatarCrop||{x:0,y:0,scale:1};
 const inner=u.avatarUrl?`<img src="${esc(u.avatarUrl)}" referrerpolicy="no-referrer" style="transform:translate(${+c.x||0}%,${+c.y||0}%) scale(${+c.scale||1})">`:`<span>${esc((u.displayName||'?')[0].toUpperCase())}</span>`;
 return `<div class="av" style="width:${s}px;height:${s}px;font-size:${s*.45}px">${inner}</div>`}
var grpAv=()=>`<div class="av" style="width:44px;height:44px">${ic('users',24)}</div>`;

/* ================= ОБЩЕЕ ================= */
var me={},U={},vs=[],offAuth=[],mounted=0;
var isDevMe=()=>me.isDev===true; /* только подсказка для интерфейса, реальные права решают Rules */
var isStaff=()=>isDevMe()||me.role==='mod'||me.role==='trusted_mod';
var stopV=()=>{vs.forEach(f=>f());vs=[]};
function toast(t){const e=$('#toast');e.textContent=t;e.className='on';clearTimeout(toast.t);toast.t=setTimeout(()=>e.className='',2300)}
function modal(html,on){const m=$('#modal');m.innerHTML=`<div class="sheet">${html}</div>`;m.classList.add('on');m.onclick=e=>{if(e.target===m)closeM()};on&&on(m.firstChild)}
function closeP(){const p=$('#prof');if(p)p.remove()}
function closeM(){const m=$('#modal');m.classList.remove('on');m.innerHTML=''}
document.addEventListener('click',e=>{const b=e.target.closest('.bd,.vf');if(b)toast(b.dataset.t)});
async function getUser(uid,fresh){
 if(!fresh&&U[uid])return U[uid];
 try{U[uid]={...((await get(ref(db,'users/'+uid))).val()||{}),uid}}catch(e){U[uid]={uid}}
 return U[uid]}

/* ================= СЛУЖЕБНОЕ: копирование, статус «в сети», ссылки ================= */
var MY={},MS={},allowCopy=false,pOn=0;
var statusText=u=>u.showOnline===false&&u.uid!==me.uid?'':u.online?'в сети':u.lastSeen?'был(а) '+new Date(u.lastSeen).toLocaleString('ru',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'не в сети';
function presence(){
 if(pOn)return;pOn=1;const pr=ref(db,'users/'+me.uid);
 onValue(ref(db,'.info/connected'),s=>{if(s.val()===true)onDisconnect(pr).update({online:false,lastSeen:serverTimestamp()}).then(()=>update(pr,{online:true,lastSeen:serverTimestamp()})).catch(()=>{})})}
var linkify=s=>esc(s).replace(/https?:\/\/[^\s<]+/g,u=>`<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`);
var IMG=/^https:\/\/\S+\.(png|jpe?g|gif|webp)(\?\S*)?$/i;
var stickerNumber=text=>{
 const match=/^\[sticker:(\d{3})\]$/.exec(String(text||''));
 if(!match)return null;
 const number=Number(match[1]);
 return number>=1&&number<=120?match[1]:null};
var stickerUrl=id=>/^\d{3}$/.test(String(id))&&+id>=1&&+id<=120?`assets/sticker/${id}.webm`:null;
var messagePreviewText=(text,img)=>stickerNumber(text)?'Стикер':img?'Фото':String(text||'');
function copyText(t){
 if(navigator.clipboard&&window.isSecureContext)return navigator.clipboard.writeText(t).catch(()=>{});
 const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';
 document.body.appendChild(a);a.select();allowCopy=true;try{document.execCommand('copy')}catch(e){}allowCopy=false;a.remove()}
Pangea.utils={esc,ic,bdg,badgesOf,av,grpAv,nameHtml,statusText,linkify,copyText,stickerNumber,stickerUrl,messagePreviewText};
