async function startApp(){
  await firebaseReady;
  app=initializeApp(firebaseConfig,CUR==='main'?undefined:CUR);
  auth=getAuth(app);
  db=getDatabase(app);
  applyTheme();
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
  /* ===== Барьер от случайных манипуляций. Это НЕ защита: настоящая защита только в Firebase Rules ===== */
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('keydown',e=>{const k=e.key.toLowerCase();
 if(e.key==='F12'||(e.ctrlKey&&(k==='u'||k==='s'))||(e.ctrlKey&&e.shiftKey&&'ijc'.includes(k)))e.preventDefault()});
document.addEventListener('selectstart',e=>{const t=e.target.nodeType===3?e.target.parentElement:e.target;if(!t||!t.closest('input,textarea'))e.preventDefault()});
var inField=e=>e.target.closest&&e.target.closest('input,textarea');
document.addEventListener('copy',e=>{if(!allowCopy&&!inField(e))e.preventDefault()});
document.addEventListener('cut',e=>{if(!allowCopy&&!inField(e))e.preventDefault()});
document.addEventListener('dragstart',e=>e.preventDefault());
console.log('%cСтоп!','color:#e33;font-size:36px;font-weight:700','Права, роли, значки и баны проверяет сервер. Код из консоли ничего не даст.');
}
Pangea.start=startApp;
startApp().catch(e=>{console.error('Не удалось запустить Pangea',e);toast('Не удалось загрузить приложение')});
document.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
document.addEventListener('gesturestart',e=>e.preventDefault());
