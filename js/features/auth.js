/* ================= ВХОД / БЛОКИРОВКА ================= */
function loginView(){
 $('#app').innerHTML=`<div class="center"><svg width="72" height="72" viewBox="0 0 24 24" fill="none" stroke="#7aa2ff" stroke-width="1.6" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg><h1>Мессенджер</h1><button class="p" id="g">Войти через Google</button>${AC.filter(a=>a.n!==CUR).map(a=>`<button data-ac="${esc(a.n)}">Перейти: ${esc(a.name)}</button>`).join('')}</div>`;
 $('#app').onclick=e=>{const n=e.target.dataset.ac;if(n){try{localStorage.setItem('acc',n)}catch(x){}location.reload()}};
 $('#g').onclick=()=>{const p=new GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});signInWithPopup(auth,p).catch(e=>toast('Ошибка входа: '+e.code))}}
function banView(){
 mounted=0;stopV();
 $('#app').innerHTML=`<div class="center">${ic('lock',64)}<h2>Аккаунт заблокирован</h2><p class="rl">${esc(me.banReason||'')}</p><button id="o">Выйти</button></div>`;
 $('#o').onclick=()=>signOut(auth)}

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
Pangea.auth={loginView,banView,onboardView,syncIndex,presence};
