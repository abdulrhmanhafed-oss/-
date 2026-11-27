// طبقة الواجهة الخلفية: محلية (بدون إنترنت) أو Firebase (مزامنة + Google)
const Backend=(()=>{
 function local(){
  const K='ist_db_';const L={};
  const rd=c=>{try{return JSON.parse(localStorage.getItem(K+c))||{}}catch(e){return{}}};
  const wr=(c,o)=>{try{localStorage.setItem(K+c,JSON.stringify(o))}catch(e){};(L[c]||[]).forEach(f=>f())};
  const snap=c=>{const o=rd(c);return{docs:Object.keys(o).map(id=>({id,data:()=>o[id]}))}};
  return{collection:c=>({
   onSnapshot(next){(L[c]=L[c]||[]).push(()=>next(snap(c)));next(snap(c))},
   doc:id=>({
    async set(d){const o=rd(c);o[id]=d;wr(c,o)},
    async update(d){const o=rd(c);o[id]={...(o[id]||{}),...d};wr(c,o)}})})}};
 const load=u=>new Promise((r,j)=>{const e=document.createElement('script');e.src=u;e.onload=r;e.onerror=j;document.head.appendChild(e)});
 async function open(mode){
  if(!window.FIREBASE_CONFIG){
   let id=localStorage.getItem('ist_uid');if(!id){id='u'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);localStorage.setItem('ist_uid',id)}
   return{uid:id,db:local()};
  }
  const v='10.12.2',b='https://www.gstatic.com/firebasejs/'+v+'/';
  await load(b+'firebase-app-compat.js');await load(b+'firebase-auth-compat.js');await load(b+'firebase-firestore-compat.js');
  if(!firebase.apps.length)firebase.initializeApp(window.FIREBASE_CONFIG);
  const a=firebase.auth();let u=a.currentUser;
  if(!u){
   if(mode==='google'){
    const p=new firebase.auth.GoogleAuthProvider();
    const cap=window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform();
    if(cap){const pl=window.Capacitor.Plugins.FirebaseAuthentication;const r=await pl.signInWithGoogle();
     await a.signInWithCredential(firebase.auth.GoogleAuthProvider.credential(r.credential.idToken));u=a.currentUser}
    else u=(await a.signInWithPopup(p)).user;
   }else u=(await a.signInAnonymously()).user;
  }
  return{uid:u.uid,name:u.displayName,db:firebase.firestore()};
 }
 return{open};
})();
