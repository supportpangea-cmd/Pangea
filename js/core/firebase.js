var initializeApp,getAuth,GoogleAuthProvider,signInWithPopup,onAuthStateChanged,signOut;
var getDatabase,ref,get,update,push,onValue,onChildAdded,query,orderByChild,onDisconnect,limitToLast,limitToFirst,orderByKey,startAt,endAt,serverTimestamp;
var firebaseReady=(async()=>{
  const appSdk=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js");
  const authSdk=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js");
  const dbSdk=await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js");
  ({initializeApp}=appSdk);
  ({getAuth,GoogleAuthProvider,signInWithPopup,onAuthStateChanged,signOut}=authSdk);
  ({getDatabase,ref,get,update,push,onValue,onChildAdded,query,orderByChild,onDisconnect,limitToLast,limitToFirst,orderByKey,startAt,endAt,serverTimestamp}=dbSdk);
  Object.freeze(firebaseConfig);
})();
Pangea.firebaseReady=firebaseReady;
