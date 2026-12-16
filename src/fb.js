// Website login layer: stands in for Claude's db + user so the party app runs on its own site.
import {initializeApp} from "firebase/app";
import {getAuth,onAuthStateChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,sendEmailVerification,sendPasswordResetEmail,signOut,setPersistence,browserLocalPersistence} from "firebase/auth";
import {initializeFirestore,memoryLocalCache,doc,getDoc,getDocFromServer,setDoc,deleteDoc,collection,onSnapshot,updateDoc} from "firebase/firestore";

const app=initializeApp(window.FBCONF);
const auth=getAuth(app);
const fs=initializeFirestore(app,{localCache:memoryLocalCache()});
setPersistence(auth,browserLocalPersistence).catch(()=>{});

let me=null,roles=null,readyRes;const ready=new Promise(r=>readyRes=r);
const low=e=>String(e||"").trim().toLowerCase();
const isOwner=()=>!!(me&&roles&&(roles.owners||[]).includes(me.uid));
const isDM=()=>isOwner()||!!(me&&me.emailVerified&&roles&&(roles.dms||[]).map(low).includes(low(me.email)));
const invited=()=>!!(me&&me.emailVerified&&roles&&(roles.invites||[]).map(low).includes(low(me.email)));

// ---- the shim the app expects ----
const snapOf=s=>({exists:s.exists(),data:()=>s.data(),metadata:{fromCache:s.metadata.fromCache},id:s.id});
const dbApi={
 doc:p=>{const r=doc(fs,p);return{get:async()=>snapOf(await getDoc(r)),set:v=>setDoc(r,v),delete:()=>deleteDoc(r)}},
 collection:p=>({onSnapshot:(cb,er)=>onSnapshot(collection(fs,p),s=>cb({docs:s.docs.map(snapOf)}),er)})};
const userApi={id:async()=>me&&me.uid,canEdit:async()=>isDM(),isOwner:async()=>isOwner(),me:async()=>({id:me&&me.uid,name:me&&me.email})};
window.claude={ready,use:async n=>{await ready;return n=="db"?dbApi:n=="user"?userApi:null}};

// ---- login screen ----
const css=`.fbl{position:fixed;inset:0;z-index:50;background:radial-gradient(120% 60% at 50% 25%,#2e2760,#151226 70%);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:calc(40px + env(safe-area-inset-top)) 18px 30px}
.fbl .fbb{width:100%;max-width:400px;text-align:center}
.fbl h1{font:800 30px Cinzel,Georgia,serif;letter-spacing:.06em;color:#fff;text-shadow:0 0 18px #4fc6ec88;margin:0}
.fbl p{color:#a9a3c6;font-size:15px;margin:8px 0 0}
.fbl form{margin-top:22px;border-radius:20px;padding:3px;background:linear-gradient(135deg,#dffaff,#2f8fb5 30%,#dffaff 52%,#2f8fb5 75%,#dffaff)}
.fbl .fbi{border-radius:17px;background:#141126;padding:16px 16px 18px;text-align:left}
.fbl label{display:block;font-weight:700;color:#a9a3c6;font-size:14px;margin-top:10px}
.fbl input{width:100%;margin-top:4px;min-height:48px;border-radius:12px;border:1px solid #433d68;background:#0d0b19;color:#eeeaf8;padding:10px 12px;font-size:16px;box-sizing:border-box}
.fbl button{width:100%;min-height:52px;margin-top:14px;border-radius:12px;border:1px solid #433d68;background:#312c4f;color:#eeeaf8;font-weight:700;font-size:16px}
.fbl button.pri{background:#a8ecff;border-color:#a8ecff;color:#151226}
.fbl .fbk{background:none;border:0;min-height:40px;color:#a8ecff;font-size:14.5px;margin-top:6px}
.fbl .fbe{color:#ff8a8a;font-weight:700;min-height:1.4em;margin-top:10px;font-size:14px}
.fbl textarea{width:100%;min-height:120px;margin-top:4px;border-radius:12px;border:1px solid #433d68;background:#0d0b19;color:#eeeaf8;padding:10px 12px;font-size:15px;box-sizing:border-box}
.pxb{position:fixed;z-index:22;top:calc(10px + env(safe-area-inset-top));display:none;border:1px solid #433d68;background:#272340cc;color:#eeeaf8;border-radius:99px;padding:6px 12px;font-weight:700;font-size:13px}
.fbl[hidden]{display:none!important}body.inparty .pxb{display:block}.pxb.l{left:12px}.pxb.r{right:12px}`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
const L=document.createElement("div");L.className="fbl";L.hidden=true;document.body.appendChild(L);
const show=h=>{L.innerHTML=`<div class="fbb"><h1>The Party</h1>${h}</div>`;L.hidden=false};
const err=(m)=>{const e=L.querySelector(".fbe");if(e)e.textContent=m};
const nice=e=>{const c=(e&&e.code)||"";return c.includes("invalid-credential")||c.includes("wrong-password")||c.includes("user-not-found")?"That email and password don't match.":c.includes("email-already")?"That email already has an account. Sign in instead.":c.includes("weak-password")?"Use at least 6 characters for the password.":c.includes("invalid-email")?"That doesn't look like an email address.":c.includes("too-many")?"Too many tries. Wait a minute and try again.":"Something went wrong. Try again."};
function loginView(mode){
 const up=mode=="up";
 show(`<p>${up?"Make your account with the email you were invited with.":"Sign in to pick your character."}</p>
 <form id="lgF"><div class="fbi"><label>Email<input id="lgE" type="email" autocomplete="email" required></label>
 <label>Password<input id="lgP" type="password" autocomplete="${up?"new-password":"current-password"}" minlength="6" required></label>
 <div class="fbe"></div><button class="pri" type="submit">${up?"Create account":"Sign in"}</button>
 <button class="fbk" type="button" data-m="${up?"in":"up"}">${up?"I already have an account":"New here? Create an account"}</button>
 ${up?"":`<button class="fbk" type="button" data-m="reset">Forgot password</button>`}</div></form>`);
 L.querySelector("#lgF").onsubmit=async e=>{e.preventDefault();const em=L.querySelector("#lgE").value.trim(),pw=L.querySelector("#lgP").value;err("");
  try{if(up){const c=await createUserWithEmailAndPassword(auth,em,pw);await sendEmailVerification(c.user)}else await signInWithEmailAndPassword(auth,em,pw)}catch(x){err(nice(x))}};
 L.onclick=async e=>{const m=e.target.dataset&&e.target.dataset.m;if(!m)return;
  if(m=="reset"){const em=L.querySelector("#lgE").value.trim();if(!em){err("Type your email first.");return}try{await sendPasswordResetEmail(auth,em);err("");L.querySelector(".fbe").style.color="#5fe0b0";L.querySelector(".fbe").textContent="Check your email for a reset link."}catch(x){err(nice(x))}return}
  loginView(m)};
}
function verifyView(){
 show(`<p>We sent a link to <b id="vE"></b>. Open it, then come back and tap the button.</p><form><div class="fbi"><div class="fbe"></div>
 <button class="pri" type="button" data-v="check">I've clicked the link</button><button type="button" data-v="again">Send the link again</button><button class="fbk" type="button" data-v="out">Use a different email</button></div></form>`);
 L.querySelector("#vE").textContent=me.email;
 L.onclick=async e=>{const v=e.target.dataset&&e.target.dataset.v;if(!v)return;
  if(v=="check"){await me.reload();me=auth.currentUser;if(me.emailVerified){await me.getIdToken(true);gate()}else err("Not verified yet. Check your inbox and spam folder.")}
  if(v=="again"){try{await sendEmailVerification(me);err("Sent again.")}catch(x){err(nice(x))}}
  if(v=="out")signOut(auth)};
}
function waitView(){
 show(`<p>You're signed in as <b id="vE"></b>, but this email isn't on the party list yet. Ask the person who runs the party app to add it, then tap the button.</p><form><div class="fbi"><div class="fbe"></div>
 <button class="pri" type="button" data-w="check">Check again</button>${roles||rolesErr?"":`<button type="button" data-w="own">Set me up as the app owner</button>`}<button class="fbk" type="button" data-w="out">Sign out</button></div></form>`);
 L.querySelector("#vE").textContent=me.email;if(rolesErr)err("Couldn't reach the party list ("+(rolesErr.code||"error")+"). Tap Check again.");
 L.onclick=async e=>{const w=e.target.dataset&&e.target.dataset.w;if(!w)return;
  if(w=="check"){await loadRoles();gate()}
  if(w=="out")signOut(auth);
  if(w=="own"){try{await setDoc(doc(fs,"config/roles"),{owners:[me.uid],dms:[],invites:[]});location.reload()}catch(x){await loadRoles();if(isOwner())location.reload();else err("Couldn't set that up ("+(x.code||"error")+"). The app may already have an owner.")}}};
}
let rolesErr=null;
async function loadRoles(){rolesErr=null;const r=doc(fs,"config/roles");try{const s=await getDocFromServer(r);roles=s.exists()?s.data():null}catch(e){try{const s=await getDoc(r);roles=s.exists()?s.data():null}catch(e2){roles=null;rolesErr=e2}}}
let started=false;
function gate(){
 if(!me){loginView("in");return}
 if(!me.emailVerified){verifyView();return}
 if(!(isDM()||invited())){waitView();return}
 L.hidden=true;addButtons();if(!started){started=true;readyRes()}
}
onAuthStateChanged(auth,async u=>{if(started&&(!u||u.uid!==(me&&me.uid))){location.reload();return}me=u;if(u){if(u.emailVerified)await u.getIdToken(true).catch(()=>{});await loadRoles()}gate()});

// ---- sign out + owner settings on the party screen ----
function addButtons(){
 if(document.querySelector(".pxb"))return;
 const o=document.createElement("button");o.className="pxb l";o.textContent="Sign out";o.onclick=()=>signOut(auth);document.body.appendChild(o);
 if(isOwner()){const m=document.createElement("button");m.className="pxb r";m.textContent="Manage";m.onclick=manageView;document.body.appendChild(m)}
}
function manageView(){
 show(`<p>Only you can see this.</p><form id="mgF"><div class="fbi">
 <label>Player emails (one per line)<textarea id="mgI"></textarea></label>
 <label>DM emails (one per line)<textarea id="mgD" style="min-height:70px"></textarea></label>
 <p style="font-size:13.5px">Players can only pick a character once their email is here. DMs can review every character. Each person still makes their own account and confirms their email.</p>
 <div class="fbe"></div><button class="pri" type="submit">Save</button><button type="button" data-x="1">Close</button></div></form>`);
 L.querySelector("#mgI").value=(roles.invites||[]).join("\n");L.querySelector("#mgD").value=(roles.dms||[]).join("\n");
 const list=id=>[...new Set(L.querySelector(id).value.split(/[\s,;]+/).map(low).filter(x=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x)))];
 L.querySelector("#mgF").onsubmit=async e=>{e.preventDefault();try{await updateDoc(doc(fs,"config/roles"),{invites:list("#mgI"),dms:list("#mgD")});await loadRoles();L.hidden=true}catch(x){err("Couldn't save. Try again.")}};
 L.onclick=e=>{if(e.target.dataset&&e.target.dataset.x)L.hidden=true};
}
