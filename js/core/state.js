window.Pangea = window.Pangea || {};
var Pangea = window.Pangea;
var firebaseConfig = {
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
var VERSION='v4';
var SHARE_URL=''; /* адрес сайта на GitHub Pages для ссылок на группы, например https://ник.github.io/репозиторий/ */
var AC=[];try{AC=JSON.parse(localStorage.getItem('accts')||'[]')}catch(e){}
var CUR=localStorage.getItem('acc')||'main';
var saveAC=()=>{try{localStorage.setItem('accts',JSON.stringify(AC))}catch(e){}};
function saveAcc(){const i=AC.findIndex(a=>a.n===CUR),e={n:CUR,name:me.displayName||'Аккаунт',uid:me.uid};if(i<0)AC.push(e);else AC[i]=e;saveAC()}
var app,auth,db;
