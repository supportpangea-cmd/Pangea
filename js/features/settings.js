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
Pangea.settings={applyTheme,settingsView,editView};
