// طبقة الواجهة الخلفية: محلية (بدون إنترنت) أو Firebase (مزامنة + حسابات حقيقية)
const Backend=(()=>{
 function local(){
  const K='ist_db_';const L={};
  const rd=c=>{try{return JSON.parse(localStorage.getItem(K+c))||{}}catch(e){return{}}};
  const wr=(c,o)=>{try{localStorage.setItem(K+c,JSON.stringify(o))}catch(e){};(L[c]||[]).forEach(f=>f())};
  const snap=c=>{const o=rd(c);return{docs:Object.keys(o).map(id=>({id,data:()=>o[id]}))}};
  return{collection:c=>({
   onSnapshot(next){(L[c]=L[c]||[]).push(()=>next(snap(c)));next(snap(c))},
   where(f,o,v){const b=this;return{onSnapshot(n){b.onSnapshot(s=>n({docs:s.docs.filter(d=>d.data()[f]===v)}))}}},
   doc:id=>({
    async set(d){const o=rd(c);o[id]=d;wr(c,o)},
    async delete(){const o=rd(c);delete o[id];wr(c,o)},
    async update(d){const o=rd(c);o[id]={...(o[id]||{}),...d};wr(c,o)}})})}};
 const load=u=>new Promise((r,j)=>{const e=document.createElement('script');e.src=u;e.onload=r;e.onerror=j;document.head.appendChild(e)});
 const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
 async function hash(p,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(p),'PBKDF2',false,['deriveBits']);
  return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(salt),iterations:100000},k,256))}
 const sess=()=>sessionStorage.getItem('ist_session')||localStorage.getItem('ist_session');
 const rdA=()=>{try{return JSON.parse(localStorage.getItem('ist_accts'))||{}}catch(e){return{}}};
 async function localAccount(mode,c){
  const A=rdA();
  if(mode==='account'&&!c){const u=sess();if(!u||!A[u])throw new Error('no session');return{uid:A[u].uid,name:u,un:u,db:local()}}
  const u=c.user.toLowerCase();
  if(mode==='register'){
   if(A[u])throw new Error('اسم المستخدم مستخدم، اختر اسمًا آخر');
   const salt=Math.random().toString(36).slice(2),uid='u'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
   A[u]={uid,salt,h:await hash(c.pass,salt)};localStorage.setItem('ist_accts',JSON.stringify(A));
  }else{
   if(!A[u]||A[u].h!==await hash(c.pass,A[u].salt))throw new Error('اسم المستخدم أو كلمة السر غير صحيحة');
  }
  (c&&c.remember===false?sessionStorage:localStorage).setItem('ist_session',u);
  return{uid:A[u].uid,name:u,un:u,db:local()};
 }
 async function open(mode,c){
  const fb=window.FIREBASE_CONFIG;
  if(!fb){
   if(mode==='register'||mode==='login'||mode==='account')return localAccount(mode,c);
   let id=localStorage.getItem('ist_uid');if(!id){id='u'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);localStorage.setItem('ist_uid',id)}
   return{uid:id,name:c&&c.user,db:local()};
  }
  const v='10.12.2',b='https://www.gstatic.com/firebasejs/'+v+'/';
  await load(b+'firebase-app-compat.js');await load(b+'firebase-auth-compat.js');await load(b+'firebase-firestore-compat.js');
  if(!firebase.apps.length)firebase.initializeApp(fb);
  const a=firebase.auth();
  try{await a.setPersistence(c&&c.remember===false?firebase.auth.Auth.Persistence.SESSION:firebase.auth.Auth.Persistence.LOCAL)}catch(e){}
  await new Promise(r=>{const un=a.onAuthStateChanged(()=>{un();r()})});
  let u=a.currentUser;
  if(!u){
   if(mode==='register'||mode==='login'){
    const email=c.user.toLowerCase()+'@istighfar.app';
    if(mode==='register'){u=(await a.createUserWithEmailAndPassword(email,c.pass)).user;await u.updateProfile({displayName:c.user})}
    else u=(await a.signInWithEmailAndPassword(email,c.pass)).user;
   }else if(mode==='google'){
    const cap=window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform();
    if(cap){const r=await window.Capacitor.Plugins.FirebaseAuthentication.signInWithGoogle();
     await a.signInWithCredential(firebase.auth.GoogleAuthProvider.credential(r.credential.idToken));u=a.currentUser}
    else u=(await a.signInWithPopup(new firebase.auth.GoogleAuthProvider())).user;
   }else if(mode==='guest'&&c){u=(await a.signInAnonymously()).user}else throw new Error('no session');
  }
  return{uid:u.uid,name:u.displayName||(u.email||'').split('@')[0]||(c&&c.user)||'',un:(u.email||'').split('@')[0],db:firebase.firestore()};
 }
 async function reauth(pw){if(!window.FIREBASE_CONFIG){const A=rdA(),u=sess();if(!u||!A[u]||A[u].h!==await hash(pw||'',A[u].salt))throw new Error('كلمة السر غير صحيحة');return}const u=firebase.auth().currentUser;if(!u)throw new Error('لا توجد جلسة');if(u.providerData.some(x=>x.providerId==='password'))await u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email,pw||''))}
 async function removeUser(){if(!window.FIREBASE_CONFIG){const A=rdA(),u=sess();delete A[u];localStorage.setItem('ist_accts',JSON.stringify(A));return}await firebase.auth().currentUser.delete()}
 return{open,reauth,removeUser};
})();
