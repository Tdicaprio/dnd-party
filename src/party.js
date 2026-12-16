// ---- party: everyone's characters, each player locked to their own, DM sees all ----
const PCH=[
 {k:"p2",n:"Adventurer",cls:"lv5"},
 {k:"p3",n:"Adventurer",cls:"lv2"},
 {k:"dimtor",n:"Dimtor Ironov",c:"Tempest Cleric · level 10",cls:"dkW",real:1,res:1},
 {k:"p4",n:"Adventurer",cls:"lv3"},
 {k:"p5",n:"Adventurer",cls:"lv6"},
 {k:"dm",n:"Dungeon Master",cls:"dmc",dmo:1}];
const PTY={k:null,owner:null,ro:false};
let pHadLocal=false;try{pHadLocal=!!localStorage.getItem("dimtor")}catch(e){}
let pBlank=false,pdb=null,pusr=null,puid=null,pDM=false,pOwn=false,pClaims={},pSel="dimtor",pState="wait",pLook="",pT=null,pBusy=false,pAgain=false;
const SIL=`<svg viewBox="0 0 100 150" aria-hidden="true"><defs><linearGradient id="silg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a5196"/><stop offset="1" stop-color="#16122b"/></linearGradient></defs><path d="M50 8C36 8 27 20 27 36c0 9 3 16 8 20-15 5-26 16-28 33L4 150h92l-3-61c-2-17-13-28-28-33 5-4 8-11 8-20 0-16-9-28-23-28z" fill="url(#silg)" stroke="#9a91d6" stroke-width="1.2"/><text x="50" y="44" text-anchor="middle" font-family="Cinzel,serif" font-size="24" font-weight="800" fill="#d8d2ff">?</text></svg>`;
const pTO=(p,ms)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error("timeout")),ms))]);
const pOf=k=>{let b=null;for(const [u,c] of Object.entries(pClaims))if(c&&c.k==k&&(!b||(+c.t||0)<(+b[1].t||0)))b=[u,c];return b};
const myK=()=>{const c=puid&&pClaims[puid];if(!c)return null;const o=pOf(c.k);return o&&o[0]==puid?c.k:null};
const pCh=k=>PCH.find(c=>c.k==k);
const pAv=k=>{const A=window.AVATARS||{},a=A[k],o=pOf(k);return a&&o&&+a.t==+o[1].t&&/^[a-z0-9-]{1,40}$/.test(a.s)?a.s:null};
const pName=k=>{const c=pCh(k);if(!c)return "Adventurer";if(c.real)return c.n;const o=pOf(k);return (o&&typeof o[1].n=="string"&&o[1].n.trim())||c.n};
const pLine=k=>{const c=pCh(k);if(c.real)return c.c;const o=pOf(k);return (o&&typeof o[1].c=="string"&&o[1].c.trim())||(o?"Being set up":c.dmo?"The DM's own hero":"Free to pick")};
function pLookNow(){const t=document.createElement("template");t.innerHTML=dollStk();
 return [...t.content.querySelectorAll("img")].filter(i=>i.classList.contains("doll")||i.classList.contains("on")).map(i=>{const m=(i.getAttribute("src")||"").match(/^img\/([a-z0-9-]+)\.(jpg|webp)/);if(!m)return null;const S=i.style;
  return {s:m[1],e:m[2],x:parseFloat(S.left)||0,y:parseFloat(S.top)||0,w:parseFloat(S.width)||100,h:parseFloat(S.height)||100,f:S.filter||""}}).filter(Boolean)}
function pArt(el,look){
 if(!Array.isArray(look)||!look.length)look=[{s:"body",e:"jpg",x:0,y:0,w:100,h:100}];
 const n=v=>Math.max(-50,Math.min(150,+v||0));
 for(const L of look.slice(0,40)){if(!L||!/^[a-z0-9-]{1,40}$/.test(L.s)||!/^(jpg|webp)$/.test(L.e))continue;
  const i=new Image();i.alt="";i.decoding="async";i.src=`img/${L.s}.${L.e}?b=2`;
  Object.assign(i.style,{left:n(L.x)+"%",top:n(L.y)+"%",width:n(L.w)+"%",height:n(L.h)+"%"});
  if(typeof L.f=="string"&&/^[a-z0-9().,%#\s-]{0,240}$/i.test(L.f)&&!/url/i.test(L.f))i.style.filter=L.f;el.appendChild(i)}}
function renderParty(){
 const P=$("#party");document.body.classList.add("inparty");P.hidden=false;
 const mk=myK(),on=pState=="on";
 P.innerHTML=`<div class="pt"><h1>The Party</h1><p id="pSub"></p>${pDM&&on?'<span class="pdm">DM ACCESS</span>':""}${on?'<button class="pjic" data-pact="pj" aria-label="Party journal and map"><span class="pjr"><img src="img/i-book.jpg" alt=""></span><small>Journal</small>'+(pjNew()?'<i>'+pjNew()+'</i>':'')+'</button>':""}<button class="pcfg" id="pcfg" data-pact="cfg" aria-label="Settings" hidden>⚙</button></div><div class="fan" id="fan"></div><div class="pplate" id="pPlate"></div><p class="pnote" id="pNote"></p>`;
 $("#pSub").textContent=pState=="wait"?"Gathering the party…":pState=="slow"?"Still connecting…":pState=="off"?"Not signed in, so only Dimtor works, on this device.":mk?"Swipe to look around":"Swipe to find your character";
 const fan=$("#fan");
 const si=Math.max(0,PCH.findIndex(c=>c.k==pSel));
 PCH.forEach((c,i)=>{const off=i-si,sel=c.k==pSel;
  const b=document.createElement("button");b.className="fc "+c.cls+(sel?" sel":"");b.dataset.pk=c.k;b.setAttribute("aria-label",pName(c.k));
  const f=document.createElement("div");f.className="fi2";const a=document.createElement("div");a.className="art";f.appendChild(a);b.appendChild(f);
  if(c.real){const o=pOf(c.k);pArt(a,(mk==c.k||(!on&&c.k=="dimtor"))?pLookNow():o&&o[1].look)}else if(pAv(c.k))pArt(a,[{s:pAv(c.k),e:"jpg",x:0,y:0,w:100,h:100}]);else a.innerHTML=SIL;
  const nm=document.createElement("div");nm.className="nm";nm.textContent=pName(c.k);const sm=document.createElement("small");sm.textContent=pLine(c.k);nm.appendChild(sm);a.appendChild(nm);
  if(c.dmo){const t=document.createElement("span");t.className="dmtag";t.textContent="DM";a.appendChild(t)}
  const o=pOf(c.k);if(on&&o){const lk=document.createElement("span");lk.className="lk";lk.textContent=o[0]==puid?"★":pDM?"👁":"🔒";a.appendChild(lk)}
  fan.appendChild(b)});
 pPose(0);pPlate()}
function pPose(dr){const fan=$("#fan");if(!fan)return;const si=Math.max(0,PCH.findIndex(c=>c.k==pSel));
 [...fan.children].forEach((b,i)=>{const sel=b.dataset.pk==pSel;b.classList.toggle("sel",sel);const off=i-si+dr,ao=Math.abs(off),lift=Math.max(0,1-ao);
  b.style.transform=`translateX(calc(-50% + ${off*50}%)) translateY(${off*off*7-lift*18}px) rotate(${off*7}deg) scale(${.9+.16*lift})`;
  b.style.zIndex=Math.round(10-ao*2);const hid=ao>2.5;b.style.opacity=hid?0:"";b.style.pointerEvents=hid?"none":"";b.tabIndex=hid?-1:0})}
function pPlate(){const mk=myK(),on=pState=="on";
 const pl=$("#pPlate");pl.textContent="";const k=pSel,c=pCh(k),o=pOf(k);
 const h=document.createElement("h2");h.textContent=pName(k);const p=document.createElement("p");pl.append(h,p);
 const acts=document.createElement("div");acts.className="pacts";pl.appendChild(acts);pCfgL=[];
 const btn=(t,a,pri)=>{if(!pri){pCfgL.push([t,a]);return}const x=document.createElement("button");x.className="dndb";x.textContent=t;x.dataset.pact=a;acts.appendChild(x)};
 const ico=L=>{const r=document.createElement("div");r.className="picos";for(const [i,t,a] of L){const x=document.createElement("button");x.className="pico";x.dataset.pact=a;x.setAttribute("aria-label",t);x.innerHTML=`<span>${i}</span><small>${t}</small>`;r.appendChild(x)}acts.appendChild(r)};
 if(!on){
  if(c.real&&pState!="wait"){p.textContent="Opens with the data saved on this device.";btn("Open Dimtor","local",1)}
  else p.textContent=pState=="wait"?"Connecting…":"Sign in to pick a character.";
 }else if(o&&o[0]==puid){p.textContent="Your character.";btn("Select","play",1);if(k=="dimtor"&&window.claude&&window.claude.ready)btn("Bring in old data","imp")}
 else if(o){if(pDM){p.textContent="Another player's character. You can review it as DM.";ico([["👁","View","review"],[LETTER,"Whisper","wh"],["💀","Delete","free"]])}else p.textContent="Another player's character. Only they and the DM can open it."}
 else if(c.dmo&&!pDM){p.textContent="The Dungeon Master's own character, just for fun. Only the DM can make it."}
 else if(mk){p.textContent=`You're playing ${pName(mk)}. Ask the DM to remove your card if you need to switch.`}
 else if(c.res&&!pOwn){p.textContent="Reserved for its player."}
 else if(c.dmo&&!o){p.textContent="Your own character, just for fun. Build one like the players do.";btn("This is me","claim",1)}
 else{p.textContent="Nobody has picked this one yet.";btn("This is me","claim",1)}
 if(!(window.claude&&window.claude.ready)&&pHadLocal&&k=="dimtor")btn("Copy for website","exp");
 if(document.querySelector(".pxb.r"))pCfgL.push(["Manage players & DMs","pxb-r"]);if(document.querySelector(".pxb.l"))pCfgL.push(["Sign out","pxb-l"]);
 const g=$("#pcfg");if(g)g.hidden=!pCfgL.length;
 $("#pNote").textContent=on?(pDM?"DM: you can open every character. Players only ever see their own.":"Your character is locked to your account. Nobody else can open it except the DM."):"";
}
$("#party").addEventListener("click",e=>{const b=e.target.closest("button");if(!b){if(pmMove&&e.target.closest("#pmi"))pmClick(e);return}
 if(b.dataset.pjback){pmMove=false;renderParty();return}
 if(b.closest("#pmw")||b.dataset.pm){pmClick(e);return}
 if(b.dataset.pk){if(pSwiped)return;pSel=b.dataset.pk;pPose(0);pPlate();return}
 if(b.dataset.pact)pAct(b.dataset.pact)});
function pAct(a){const k=pSel,o=pOf(k);
 if(a=="cfg"){pCfg();return}
 if(a=="pxb-l"||a=="pxb-r"){const x=document.querySelector(".pxb."+a.slice(-1));if(x)x.click();return}
 if(a=="exp"||a=="imp"){pMove(a);return}
 if(a=="pj"){pjOpen();return}
 if(a=="wh"&&o){whCompose(o[0],pName(k));return}
 if(a=="local"){PTY.k="dimtor";PTY.owner=null;PTY.ro=false;pShowApp();return}
 if(a=="play"&&o)pEnter(k,o[0],false);
 if(a=="review"&&o)pEnter(k,o[0],true);
 if(a=="free"&&o)ask(`Delete ${pName(k)} from the party?`,"The player loses this card and can pick a character again. Their saved sheet is kept.",async()=>{try{await pdb.doc("party/"+o[0]).delete();toast("Deleted from the party")}catch(e){toast("Couldn't free it")}});
 if(a=="claim")ask(`Play as ${pName(k)}?`,"This character gets locked to your account. Other players won't be able to open it.",async()=>{
  try{await pdb.doc("party/"+puid).set({k,t:Date.now(),look:k=="dimtor"?pLookNow():null,n:"",c:""})}catch(e){toast("Couldn't pick it. Try again");return}
  setTimeout(()=>{const w=pOf(k);if(w&&w[0]==puid)pEnter(k,puid,false);else toast("Someone else just picked that one")},400)});
}
let pCfgL=[];const LETTER='<svg viewBox="0 0 32 24" width="30" height="22" aria-hidden="true"><rect x="1.5" y="1.5" width="29" height="21" rx="2" fill="#efe2c2" stroke="#c9a96a" stroke-width="1.5"/><path d="M2 3l14 11L30 3" fill="none" stroke="#8a6a3a" stroke-width="1.6"/><circle cx="16" cy="14" r="4.2" fill="#9b2a2a" stroke="#5e1414" stroke-width="1"/><path d="M14.3 14h3.4M16 12.3v3.4" stroke="#e8c66a" stroke-width="1"/></svg>';
function pCfg(){const d=pDlg(`<h3>Settings</h3><p class="sub">${pEsc(pName(pSel))}</p><div class="pcfgl">${pCfgL.map(([t,a])=>`<button class="dndb2" data-pa="${a}">${pEsc(t)}</button>`).join("")}</div><div class="rest"><button class="btn" data-pa="x">Close</button></div>`);
 d.onclick=e=>{const b=e.target.closest("[data-pa]");if(!b)return;d.close();if(b.dataset.pa!="x")pAct(b.dataset.pa)}}
async function pEnter(k,owner,ro){
 let data=null;
 try{const s=await pTO(pdb.doc("chars/"+owner).get(),10000);
  if(s.exists)data=s.data();else if(s.metadata&&s.metadata.fromCache){toast("Couldn't reach the party save. Try again");return}}
 catch(e){toast(ro?"Couldn't open that sheet":"Couldn't load your sheet. Try again");return}
 PTY.k=k;PTY.owner=owner;PTY.ro=ro;pLook="";
 let saved=null;try{saved=data&&JSON.parse(data.j)}catch(e){}
 if(k=="dimtor"){if(saved)st=Object.assign(def(),saved);else if(ro)st=def();else{pBlank=!pHadLocal;pSaveNow()}
  if(saved&&!ro&&data.b&&pHadLocal)setTimeout(()=>ask("Use this device's Dimtor?","Your account has an almost empty Dimtor, but this device has Dimtor's saved trackers and gear. Copy this device's Dimtor into your account?",()=>{try{st=Object.assign(def(),JSON.parse(localStorage.getItem("dimtor")))}catch(e){}pBlank=false;pSaveNow();render();toast("Copied into your account")}),300)}
 else{st=saved&&typeof saved=="object"?saved:{};if(!st.gen||typeof st.gen!="object")st.gen={};if(!data&&!ro)pSaveNow()}
 pShowApp();if(!ro)setTimeout(cloudSave,1500);
}
function pShowApp(){
 document.body.classList.remove("inparty");$("#party").hidden=true;
 const bar=$("#dmbar");bar.textContent="";bar.hidden=!PTY.ro;
 if(PTY.ro){const s=document.createElement("span");s.textContent=`DM view of ${pName(PTY.k)}. Changes here aren't saved.`;const b=document.createElement("button");b.textContent="Back to party";b.dataset.pback=1;bar.append(s,b)}
 const real=!PTY.k||PTY.k=="dimtor";
 $("#tabs").style.display=real?"":"none";
 $(".brand b").textContent=real?"Dimtor Ironov":((st.gen&&st.gen.n)||pName(PTY.k));$(".brand small").textContent=real?"Tempest Cleric · level 10":((st.gen&&st.gen.c)||"Party member");
 $("#foot").textContent=!PTY.owner?"Not signed in: saving on this device only.":PTY.ro?"DM view: read only.":"Saved to your account. Only you and the DM can see this character.";
 render();scrollTo(0,0);
}
function pBack(){
 {const f=document.querySelector(".cc-foot");if(f)f.remove()}
 if(pT){clearTimeout(pT);pT=null;pSaveNow()}
 PTY.k=null;PTY.owner=null;PTY.ro=false;
 try{st=Object.assign(def(),JSON.parse(localStorage.getItem("dimtor")||"{}"))}catch(e){st=def()}
 renderParty();scrollTo(0,0);
}
$("#toParty").addEventListener("click",pBack);
let pSwiped=false,pX=null,pY=null,pDrag=false;
{const P=$("#party"),cw=()=>{const f=$("#fan .fc");return f?f.offsetWidth*.9:140};
 P.addEventListener("pointerdown",e=>{if(!e.target.closest("#fan"))return;pX=e.clientX;pY=e.clientY;pDrag=false;pSwiped=false});
 P.addEventListener("pointermove",e=>{if(pX==null)return;const dx=e.clientX-pX,dy=e.clientY-pY;if(!pDrag&&Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)){pDrag=true;$("#fan").classList.add("drag")}
  if(pDrag){const si=PCH.findIndex(c=>c.k==pSel);let dr=dx/cw();dr=Math.max(-(PCH.length-1-si)-.3,Math.min(si+.3,dr));pPose(dr)}});
 const end=e=>{if(pX==null)return;const dx=e.clientX-pX;const f=$("#fan");if(f)f.classList.remove("drag");
  if(pDrag){pSwiped=true;setTimeout(()=>pSwiped=false,60);const si=PCH.findIndex(c=>c.k==pSel);let n=si-Math.round(dx/cw());if(Math.abs(dx)>40&&n==si)n=si-(dx>0?1:-1);n=Math.max(0,Math.min(PCH.length-1,n));pSel=PCH[n].k;pPose(0);pPlate()}
  pX=null;pDrag=false};
 P.addEventListener("pointerup",end);P.addEventListener("pointercancel",e=>{pX=null;pDrag=false;const f=$("#fan");if(f)f.classList.remove("drag");pPose(0)});
 addEventListener("keydown",e=>{if(!document.body.classList.contains("inparty")||!/^Arrow(Left|Right)$/.test(e.key))return;const si=PCH.findIndex(c=>c.k==pSel),n=Math.max(0,Math.min(PCH.length-1,si+(e.key=="ArrowRight"?1:-1)));pSel=PCH[n].k;pPose(0);pPlate()});}
// DM view is look-only: block edits inside the app
{const blk=e=>{if(!PTY.ro||document.body.classList.contains("inparty"))return;const t=e.target;if(!t.closest||t.closest("#dmbar,#tabs,#toParty,#party,summary"))return;
  if(t.closest("#app button,#app input,#app select,#app textarea,#app label,#app [contenteditable]")){e.preventDefault();e.stopPropagation();if(e.type=="click")toast("DM view: look only, no changes")}};
 for(const ev of["click","beforeinput","change","keydown"])document.addEventListener(ev,e=>{if(ev=="keydown"&&!/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName||""))return;blk(e)},true);
 const sync=()=>document.body.classList.toggle("dmro",!!PTY.ro);setInterval(sync,500);}
$("#dmbar").addEventListener("click",e=>{if(e.target.closest("[data-pback]"))pBack()});
function cloudSave(){if(!pdb||!PTY.k||PTY.ro||PTY.owner!=puid)return;clearTimeout(pT);pT=setTimeout(()=>{pT=null;pSaveNow()},700)}
async function pSaveNow(){
 if(!pdb||!PTY.k||PTY.ro||!puid||PTY.owner!=puid)return;if(pBusy){pAgain=true;return}pBusy=true;
 const k=PTY.k;
 try{const d={k,t:Date.now(),j:JSON.stringify(st)};if(pBlank&&k=="dimtor")d.b=1;await pdb.doc("chars/"+puid).set(d);pBlank=false;
  const c=pClaims[puid]||{},g=st.gen||{};
  const pub={k,t:+c.t||Date.now(),look:k=="dimtor"?pLookNow():null,n:k=="dimtor"?"":String(g.n||"").slice(0,40),c:k=="dimtor"?"":String(g.c||"").slice(0,60)};
  if(k!="dimtor"&&window.CC&&CC.pub)try{pub.d=CC.pub(g.b||{})}catch(e){}
  try{const pj={k,n:pName(k),e:pjEntries()},pjs=JSON.stringify(pj);if(pjs!=pJS){await pdb.doc("pj/"+puid).set(pj);pJS=pjs}}catch(e){}
  const js=JSON.stringify(pub);if(js!=pLook){await pdb.doc("party/"+puid).set(pub);pLook=js;
   if(pub.d&&window.claude&&window.claude.ready)pdb.doc("looks/"+puid).set({k,t:pub.t,d:pub.d,u:Date.now()}).catch(()=>{})}
 }catch(e){toast("Couldn't save to your account. Trying again soon");setTimeout(cloudSave,5000)}
 pBusy=false;if(pAgain){pAgain=false;pSaveNow()}
}
let pJS="",pJ={},whMsgs=[];
function pjEntries(){const L=PTY.k=="dimtor"?((st.jr||{}).notes||[]):((st.gen||{}).jn||[]);
 return L.filter(e=>e&&!e.priv&&(e.text||e.title)).slice(-150).map(e=>({id:String(e.id||e.date+"-"+(e.title||"")).slice(0,60),d:String(e.date||"").slice(0,10),ti:String(e.title||"").slice(0,80),x:String(e.text||"").slice(0,3000)}))}
function pDlg(html){let d=$("#pdlg");if(!d){d=document.createElement("dialog");d.id="pdlg";d.className="pdlg";document.body.appendChild(d)}d.innerHTML=html;try{d.showModal()}catch(e){d.setAttribute("open","")}return d}
const pEsc=t=>String(t==null?"":t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pDate=d=>{if(!d)return"";const x=new Date(d+(d.length==10?"T12:00":""));return isNaN(x)?d:x.toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"})};
// ---- party journal: everyone's shared entries as a scrapbook ----
let pMap=null,pmMove=false;
function pmHTML(){const PL=typeof PLACES!="undefined"?PLACES:[];const m=pMap&&typeof pMap.x=="number"?pMap:null;
 return `<section class="pmap"><div class="pmh"><h2>Where we are</h2>${pDM?`<button class="btn${pmMove?" pri":""}" data-pm="move">${pmMove?"Tap the map…":"Move the party"}</button>`:""}</div>
 <p class="pnote">${m?`The party is at <b>${pEsc(m.n||"this spot")}</b>.`:pDM?"Tap Move the party, then tap the map.":"The DM hasn't marked the party yet."}${pDM?"":" Only the DM can move the marker."}</p>
 <div class="pmw${pmMove?" moving":""}" id="pmw"><div class="pmi" id="pmi"><img src="img/map.jpg" alt="Map of the Sword Coast" draggable="false">
 ${PL.map(([id,n,x,y])=>`<button class="pmp" data-pmp="${id}" style="left:${x}%;top:${y}%"><i></i><span>${pEsc(n)}</span></button>`).join("")}
 ${m?`<div class="pmx" style="left:${Math.max(0,Math.min(100,m.x))}%;top:${Math.max(0,Math.min(100,m.y))}%"><span>⚔️</span><b>The party</b></div>`:""}</div></div></section>`}
async function pmSet(x,y,n){try{await pdb.doc("pmap/main").set({x:Math.round(x*10)/10,y:Math.round(y*10)/10,n:String(n||"").slice(0,60),t:Date.now()});pmMove=false;if($("#pjs"))pjOpen();toast("Party moved"+(n?" to "+n:""))}catch(e){toast("Couldn't move the party")}}
function pmClick(e){const b=e.target.closest("[data-pm],[data-pmp]");const PL=typeof PLACES!="undefined"?PLACES:[];
 if(b&&b.dataset.pm=="move"){pmMove=!pmMove;pjOpen();return true}
 if(!pDM||!pmMove)return !!b;
 if(b&&b.dataset.pmp){const p=PL.find(q=>q[0]==b.dataset.pmp);if(p)pmSet(p[2],p[3],p[1]);return true}
 const mi=e.target.closest("#pmi");if(!mi)return false;const r=mi.getBoundingClientRect();const x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*100;
 let best=null,bd=4;for(const q of PL){const d=Math.hypot(q[2]-x,(q[3]-y)*.75);if(d<bd){bd=d;best=q}}
 pmSet(x,y,best?"near "+best[1]:"");return true}
function pjAll(){const o=[];for(const [u,v] of Object.entries(pJ)){if(!v||!Array.isArray(v.e))continue;const c=pOf(v.k);if(!c||c[0]!=u)continue;for(const e of v.e)o.push([u,e])}return o}
function pjNew(){let seen;try{seen=localStorage.getItem("pjSeen-"+puid)}catch(e){}const all=pjAll();if(seen==null)return 0;const S=new Set(JSON.parse(seen||"[]"));return all.filter(([u,e])=>u!=puid&&!S.has(u+"|"+e.id)).length}
function pjMark(){try{localStorage.setItem("pjSeen-"+puid,JSON.stringify(pjAll().map(([u,e])=>u+"|"+e.id)))}catch(e){}}
function pjOpen(){pjMark();const P=$("#party");const all=[];
 for(const [u,v] of Object.entries(pJ)){if(!v||!Array.isArray(v.e))continue;const o=pOf(v.k);if(!o||o[0]!=u)continue;const c=pCh(v.k);for(const e of v.e)all.push(Object.assign({who:pName(v.k),cls:c?c.cls:"",u},e))}
 all.sort((a,b)=>(b.d||"").localeCompare(a.d||""));
 P.innerHTML=`<div class="pt"><h1>Party Scrapbook</h1><p>Where we are, and everything the party has written.</p><button class="btn pjback" data-pjback="1">‹ Back to the party</button></div>${pmHTML()}<h2 class="pjh2">Journal</h2><div class="pjs" id="pjs"></div>`;
 const w=$("#pmw");if(w&&pMap&&typeof pMap.x=="number")requestAnimationFrame(()=>{w.scrollLeft=w.scrollWidth*pMap.x/100-w.clientWidth/2;w.scrollTop=w.scrollHeight*pMap.y/100-w.clientHeight/2});
 const box=$("#pjs");if(!all.length){box.innerHTML=`<p class="pnote">Nothing yet. When anyone adds to their journal, it shows up here.</p>`;return}
 all.forEach((e,i)=>{const n=document.createElement("article");n.className="pjn "+e.cls;n.style.setProperty("--tilt",((i*37)%7-3)*.6+"deg");
  n.innerHTML=`<div class="pjh"><b></b><span></span></div><h3></h3><p></p>`;n.querySelector("b").textContent=e.who;n.querySelector("span").textContent=pDate(e.d);n.querySelector("h3").textContent=e.ti||"";if(!e.ti)n.querySelector("h3").remove();n.querySelector("p").textContent=e.x;box.appendChild(n)});
}
// ---- whispers: DM -> one player, only that player (and DMs) can read ----
async function whCompose(uid,name){let prev=[];try{const s=await pdb.doc("wh/"+uid).get();if(s.exists)prev=(s.data().m||[])}catch(e){}
 const d=pDlg(`<h3>Whisper to ${pEsc(name)}</h3><p class="sub">Only this player sees it.</p><textarea id="whT" maxlength="1000" rows="4" placeholder="e.g. You notice the innkeeper slip a note under the bar…"></textarea><div class="rest"><button class="btn" data-wh="x">Cancel</button><button class="btn pri" data-wh="send">Send whisper</button></div>${prev.length?`<h4>Sent before</h4><div class="whl">${prev.slice(-10).reverse().map(m=>`<div class="whm"><small>${pEsc(new Date(m.t).toLocaleString(undefined,{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}))}</small><p>${pEsc(m.x)}</p></div>`).join("")}</div>`:""}`);
 d.onclick=async e=>{const b=e.target.closest("[data-wh]");if(!b)return;if(b.dataset.wh=="x"){d.close();return}
  const x=$("#whT").value.trim();if(!x){toast("Write something first");return}b.disabled=true;
  try{let m=[];const s=await pdb.doc("wh/"+uid).get();if(s.exists)m=s.data().m||[];m=m.concat([{t:Date.now(),x}]).slice(-60);await pdb.doc("wh/"+uid).set({m});d.close();toast("Whisper sent")}catch(er){b.disabled=false;toast("Couldn't send it")}}}
const whSeen=()=>{try{return +localStorage.getItem("whSeen-"+puid)||0}catch(e){return 0}};
function whBadge(){let b=$("#whb");const n=whMsgs.filter(m=>m.t>whSeen()).length;
 if(!whMsgs.length){if(b)b.hidden=true;return}
 if(!b){b=document.createElement("button");b.id="whb";b.className="whb";b.setAttribute("aria-label","Whispers from the DM");b.onclick=whShow;document.body.appendChild(b)}
 b.hidden=false;b.innerHTML=`${LETTER}${n?`<i>${n}</i>`:""}`;b.classList.toggle("new",n>0)}
function whShow(){const d=pDlg(`<h3>Whispers from the DM</h3><p class="sub">Only you can see these.</p><div class="whl">${whMsgs.slice().reverse().map(m=>`<div class="whm${m.t>whSeen()?" new":""}"><small>${pEsc(new Date(m.t).toLocaleString(undefined,{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}))}</small><p>${pEsc(m.x)}</p></div>`).join("")}</div><div class="rest"><button class="btn pri" data-wh="x">Got it</button></div>`);
 d.onclick=e=>{if(e.target.closest("[data-wh]"))d.close()};try{localStorage.setItem("whSeen-"+puid,String(Date.now()))}catch(e){}whBadge()}
async function whPoll(){if(!pdb||!puid||!myK())return;try{const s=await pdb.doc("wh/"+puid).get();const m=s.exists&&Array.isArray(s.data().m)?s.data().m.filter(x=>x&&typeof x.x=="string"):[];
 const had=whMsgs.length?whMsgs[whMsgs.length-1].t:0;whMsgs=m;whBadge();const last=m.length?m[m.length-1].t:0;if(last>had&&last>whSeen())toast("✉ The DM whispered to you")}catch(e){}}
let ccLoad=null;
function ccScripts(){if(window.CC)return Promise.resolve();if(ccLoad)return ccLoad;
 const one=src=>new Promise((res,rej)=>{const t=document.createElement("script");t.src=src;t.onload=res;t.onerror=rej;document.head.appendChild(t)});
 ccLoad=one("cc/cdata.js?v=1").then(()=>one("cc/cx.js?v=2")).then(()=>one("cc/tce.js?v=1")).then(()=>one("cc/creator.js?v=5")).catch(e=>{ccLoad=null;throw e});return ccLoad}
addEventListener("cctoast",e=>toast(e.detail));
function genView(){
 if(!st.gen||typeof st.gen!="object")st.gen={};
 if(!window.CC){app.innerHTML=`<section class="gen"><p class="sub">Loading the character builder…</p></section>`;ccScripts().then(()=>{if(PTY.k&&PTY.k!="dimtor")genView()}).catch(()=>{app.innerHTML=`<section class="gen"><p class="sub">Couldn't load the character builder. Check your connection and reload.</p></section>`});return}
 const k=PTY.k,av=pAv(k);if(av)st.gen.av="img/"+av+".jpg";else delete st.gen.av;
 window.CC.mount(app,st.gen,{ro:PTY.ro,save:()=>{if(PTY.k!==k)return;save();$(".brand b").textContent=st.gen.n||"Adventurer";$(".brand small").textContent=st.gen.c||"Party member"}});
}
async function partyBoot(){
 renderParty();
 {const t=document.createElement("script");t.src="cc/avatars.js?v="+Math.floor(Date.now()/6e5);t.onload=()=>{if(document.body.classList.contains("inparty"))renderParty()};t.onerror=()=>{};document.head.appendChild(t)}
 setTimeout(()=>{if(pState=="wait"){pState="slow";renderParty()}},10000);
 const C=window.claude;
 if(C&&C.ready)await C.ready;
 if(C&&C.use)try{[pdb,pusr]=await pTO(Promise.all([C.use("db"),C.use("user")]),70000)}catch(e){}
 if(pdb&&pusr)try{puid=await pusr.id();pDM=!!(await pusr.canEdit());pOwn=!!(await pusr.isOwner())}catch(e){}
 if(!pdb||!puid){pState="off";pdb=null;if(document.body.classList.contains("inparty"))renderParty();return}
 pdb.collection("party").onSnapshot(s=>{const o={};for(const d of s.docs)if(d.id)o[d.id]=d.data();pClaims=o;
  if(pState!="on"){pState="on";const m=myK();if(m)pSel=m}
  if(document.body.classList.contains("inparty")){if($("#pjs")){if(!pmMove)pjOpen()}else renderParty()}},
  ()=>{pState="off";pdb=null;if(document.body.classList.contains("inparty"))renderParty()});
 try{pdb.collection("pmap").onSnapshot(s=>{const d=s.docs.find(x=>x.id=="main");pMap=d?d.data():null;if($("#pjs")&&!pmMove)pjOpen()},()=>{})}catch(e){}
 try{pdb.collection("pj").onSnapshot(s=>{const o={};for(const d of s.docs)if(d.id)o[d.id]=d.data();pJ=o;try{if(localStorage.getItem("pjSeen-"+puid)==null)pjMark()}catch(e){}if($("#pjs"))pjOpen();else if(document.body.classList.contains("inparty")&&$("#fan"))renderParty()},()=>{})}catch(e){}
 setTimeout(whPoll,1500);setInterval(whPoll,30000);
}
function pMove(a){
 let d=$("#pmv");if(!d){d=document.createElement("dialog");d.id="pmv";document.body.appendChild(d)}
 const ex=a=="exp";
 d.innerHTML=`<h3>${ex?"Copy Dimtor for the website":"Bring in Dimtor from the old app"}</h3><p class="sub">${ex?"Copy this text. Then on the website, tap Dimtor, then Bring in old data, and paste it.":"Paste the text you copied from the old app. It replaces what's saved here."}</p><textarea id="pmvT" style="width:100%;min-height:160px;border-radius:12px;border:1px solid var(--line);background:#0d0b19;color:var(--ink);padding:10px;font-size:16px"></textarea><div class="rest"><button class="btn" data-mv="x">Cancel</button><button class="btn pri" data-mv="${ex?"copy":"go"}">${ex?"Copy":"Bring it in"}</button></div>`;
 const t=d.querySelector("#pmvT");
 if(ex){let raw="";try{raw=localStorage.getItem("dimtor")||""}catch(e){}t.value="DIMTOR1:"+raw;t.readOnly=true}
 d.onclick=async e=>{const m=e.target.dataset&&e.target.dataset.mv;if(!m)return;
  if(m=="x"){d.close();return}
  if(m=="copy"){t.select();try{await navigator.clipboard.writeText(t.value);toast("Copied")}catch(x){try{document.execCommand("copy");toast("Copied")}catch(y){toast("Select the text and copy it")}}return}
  if(m=="go"){const v=t.value.trim();let o=null;try{if(v.startsWith("DIMTOR1:"))o=JSON.parse(v.slice(8))}catch(x){}
   if(!o||typeof o!="object"||!("hp" in o)){toast("That doesn't look like Dimtor's data");return}
   const w=pOf("dimtor");if(!w||w[0]!=puid){toast("Pick Dimtor first");return}
   PTY.k="dimtor";PTY.owner=puid;PTY.ro=false;st=Object.assign(def(),o);try{localStorage.setItem("dimtor",JSON.stringify(st))}catch(x){}
   pLook="";await pSaveNow();d.close();pShowApp();toast("Dimtor brought in")}};
 try{d.showModal()}catch(e){}
}
