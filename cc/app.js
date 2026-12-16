// The full character app (Sheet, Battle, Spells, Skills, Gear, Journal) for characters made in the creator.
// Runs inside the Dimtor app page and reuses its look, item book, coin purse and journal.
(()=>{
const X=window.GX;let st=X.st;const sync=()=>{st=X.st};
const {save,render,toast,ask,icon,esc,pipsRow,SIL,pAv,phbList,itm,magicList,dollWrap,journal,pDlg,PTY,$,app}=X;
const CONDS=X.CONDS,BIO=X.BIO;
const isGen=()=>{sync();return !!(PTY.k&&PTY.k!="dimtor"&&st&&st.gen&&st.gen.b&&st.gen.b.done)};
const sg=n=>(n>=0?"+":"")+n;
const ORDN=["Cantrips","1st level","2nd level","3rd level","4th level","5th level","6th level","7th level","8th level","9th level"];
const ABL=["STR","DEX","CON","INT","WIS","CHA"],ABF={STR:"Strength",DEX:"Dexterity",CON:"Constitution",INT:"Intelligence",WIS:"Wisdom",CHA:"Charisma"};
const ABW={STR:"Lifting, climbing, shoving and hitting with heavy weapons.",DEX:"Dodging, aiming, sneaking and quick hands.",CON:"Toughness. More hit points, and holding on to concentration.",INT:"Memory, study and working things out.",WIS:"Noticing things, gut feeling and willpower.",CHA:"Charm, bluffing, scaring and leading."};
let P=null,PK="";
function pf(){const b=st.gen.b,k=JSON.stringify(b);if(k!==PK){P=CC.prof(b);PK=k}return P}
const g=()=>st.gen;
const maxHP=()=>pf().hp;
const curHP=()=>{const x=g().hp;return x==null?maxHP():Math.max(0,Math.min(maxHP(),x))};

// ---------- set up a new character's items, coins and journal ----------
const n2=t=>String(t||"").toLowerCase().replace(/armor/g,"armour").replace(/[^a-z ]/g," ").split(/\s+/).filter(Boolean).sort().join(" ");
function bookItem(name){const L=phbList(),k=n2(name);let x=L.find(y=>n2(y.n)==k);if(!x)x=L.find(y=>n2(y.n).startsWith(k)||k.startsWith(n2(y.n)));return x}
function init(){const p=pf();
 if(!Array.isArray(st.items)){st.items=[];st.eq={};let id=0;
  for(const gi of p.gear){const x=bookItem(gi.n);const o=x?x.mk():{name:gi.n,slot:"loot",note:"",det:null};o.id="g"+(id++);o.qty=gi.q>1?gi.q:1;st.items.push(o);
   if(o.slot=="body"&&o.acv&&!st.eq.body)st.eq.body=o.id;else if(o.slot=="off"&&!st.eq.off)st.eq.off=o.id;else if(o.slot=="main"&&!st.eq.main&&o.qty==1)st.eq.main=o.id}
  if(!st.eq.main){const w=st.items.find(x=>x.slot=="main");if(w){if((w.qty||1)>1){w.qty--;const c={...w,id:"g"+(id++),qty:1};st.items.push(c);st.eq.main=c.id}else st.eq.main=w.id}}}
 st.eq=st.eq||{};
 if(!st.coins)st.coins={pp:0,gp:0,ep:0,sp:0,cp:0};
 if(!st.jr){st.jr={pins:[],here:null,notes:[]};(g().jn||[]).forEach((e,i)=>st.jr.notes.push({id:"n"+(e.id||i),n:i+1,date:e.date||"",title:e.title||"",text:e.text||"",priv:e.priv||undefined}))}
 if(!Array.isArray(st.cond))st.cond=[];st.gres=st.gres||{};if(!("conc" in st))st.conc="";
 for(const it of st.items){if(!it||!it.det||!/weapon/i.test(it.det.type||""))continue;const w=CC.weapon(st.gen.b,it.name);if(!w)continue;
  it.note=`${sg(w.hit)} to hit · ${w.dmg} ${w.dt}`;const s=[[sg(w.hit),"to hit"],[w.dmg,w.dt]];if(w.ver)s.push([w.ver,"two hands"]);const rg=(it.det.stats||[]).find(x=>/range/.test(x[1]));if(rg)s.push(rg);it.det.stats=s;
  it.det.desc=`${w.rng?"Ranged":"Melee"} weapon. On a hit: <b>${w.dmg} ${w.dt}</b>.${w.ver?` Two hands: <b>${w.ver}</b>.`:""}${w.prof?"":" <b>You're not trained with it</b>, so no proficiency bonus to hit."}`;it.det.eg=`Roll d20 ${sg(w.hit)} to hit, then ${w.dmg} damage.`}}

// ---------- status: shared with the party screen ----------
function status(){const c=st.cond||[],hp=curHP(),mx=maxHP(),r=hp/mx;
 return{h:hp<=0||c.includes("Unconscious")?"down":r<.25?"low":r<.5?"hurt":"ok",z:st.rest?1:0,c:c.slice(-4),k:st.conc?1:0}}

const CM={Frightened:"fear",Poisoned:"pois",Charmed:"charm",Stunned:"dizzy",Paralyzed:"para",Incapacitated:"dizzy",Blinded:"blind",Prone:"prone",Grappled:"bound",Restrained:"bound",Invisible:"invis",Petrified:"stone",Deafened:"deaf",Exhausted:"tired"};
function stCls(s){const k=[];if(!s)return "";if(s.h=="down")k.push("a-down");else if(s.h=="low")k.push("a-low");else if(s.h=="hurt")k.push("a-hurt");if(s.z)k.push("a-sleep");if(s.k&&s.h!="down")k.push("a-conc");for(const c of s.c||[])if(CM[c])k.push("a-"+CM[c]);return k.join(" ")}
function stMood(s){if(!s)return "";if(s.z)return "Asleep";if(s.h=="down")return "Out cold";const c=(s.c||[]).slice(-1)[0];if(c)return c;return s.h=="low"?"Badly hurt":s.h=="hurt"?"Bruised":s.k?"Concentrating":"Ready"}
const FX=`<div class="flash2"></div>${["glow","mist","rose","dark","cold","dim","arc","dust"].map(x=>`<div class="fx ${x}"></div>`).join("")}<div class="vig"></div><div class="gzz" aria-hidden="true"><i>z</i><i>z</i><i>Z</i></div><div class="gcut" aria-hidden="true"></div>`;
function avSrc(){const a=pAv(PTY.k);return a?`img/${a}.jpg`:null}
function port(){const s=status(),src=avSrc();
 return `<div class="av gav ${stCls(s)}"><div class="ph">${src?`<img src="${src}" class="on" alt="${esc(pf().name)}: ${stMood(s)}">`:`<div class="gsil">${SIL}</div>`}</div>${FX}<div class="mood">${stMood(s)}</div></div>`}

// ---------- shared bits ----------
const fr=(c,body,cls="")=>`<div class="frame ${c}"><div class="fi ${cls}">${body}</div></div>`;
function hpBox(){const hp=curHP(),mx=maxHP(),pct=Math.max(0,Math.min(100,hp/mx*100)),cs=st.cond||[];
 return `<div class="hpst"><div class="sbx"><div class="hp2"><small>HP</small><div><b>${hp}</b><span>/ ${mx}</span></div>${g().thp?`<i>+${g().thp} temp</i>`:""}</div><div class="bar${pct<34?" low":""}"><div style="width:${pct}%"></div></div></div>
 <div class="sbx stb"><small class="sth">STATE</small>${cs.length?`<div class="stc">${cs.map(c=>`<button class="chip2 on" data-cond="${c}" aria-label="Remove ${c}">${c} ✕</button>`).join("")}</div>`:`<div class="stn">${st.rest?"Asleep":hp?"Normal":"Down"}</div>`}
 <select id="condSel" aria-label="Add a condition"><option value="">+ Add</option>${CONDS.filter(([c])=>!cs.includes(c)).map(([c])=>`<option value="${c}">${c}</option>`).join("")}</select></div></div>
 ${cs.length?`<div class="stdesc">${cs.map(c=>`<p><b>${c}:</b> ${(CONDS.find(x=>x[0]==c)||["",""])[1]}</p>`).join("")}</div>`:""}
 ${hp<=0?deathBox():""}
 <div class="hpc"><input id="gAmt" type="number" inputmode="numeric" min="0" placeholder="0" aria-label="Amount"><button class="btn hit" data-ghp="hit">DMG</button><button class="btn heal" data-ghp="heal">HEAL</button><button class="btn tmp" data-ghp="tmp">TEMP</button></div>`}
function deathBox(){const d=st.dsv||{s:0,f:0};const row=(k,n,lab)=>`<div class="gds"><small>${lab}</small>${[0,1,2].map(i=>`<button class="gdp ${k}${i<d[k]?" on":""}" data-gds="${k}" aria-label="${lab} ${i+1}"></button>`).join("")}</div>`;
 return `<div class="gdsb"><b>Death saves</b><p>At the start of your turn roll a d20. 10 or more is a success. 3 successes and you're stable, 3 fails and you die. A 20 brings you back with 1 HP.</p>${row("s",3,"Successes")}${row("f",3,"Fails")}</div>`}
function slotsBox(){const c=pf().cast;if(!c||!c.slots.length)return "";const used=g().sl||[];
 return `<div class="slots2">${c.slots.map((n,i)=>n?`<div class="sl2"><span class="lgem lv${Math.min(5,i+1)}">${i+1}</span>${pipsRow(n,Math.min(n,used[i]||0),`data-gsl="${i}"`,"")}</div>`:"").join("")}</div><p class="slh">${c.pact?"Pact slots come back on a short rest. ":""}Tap to use or return</p>`}
function resRow(r){const u=st.gres[r.k]||0;
 if(r.pool)return `<div class="pwr"><span class="gem">${icon("heart")}</span><div class="pn"><b>${esc(r.n)}</b><small>${r.max-u} of ${r.max} left · ${r.rest=="S"?"short rest":"long rest"}</small></div><div class="gpool"><button class="btn" data-gpool="${r.k}" data-d="1">−1</button><button class="btn" data-gpool="${r.k}" data-d="5">−5</button><button class="btn" data-gpool="${r.k}" data-d="0">Refill</button></div></div>`;
 return `<div class="pwr"><span class="gem">${icon(r.k=="rage"?"fist":r.k=="ki"?"wind":r.k=="cd"?"sun":r.k=="bi"?"voice":r.k=="br"?"fire":"star")}</span><div class="pn"><b>${esc(r.n)}</b><small>${r.rest=="S"?"Back on a short rest":"Back on a long rest"}</small></div>${pipsRow(Math.min(r.max,20),Math.min(u,r.max),`data-gres="${r.k}"`,"cd")}</div>`}
function powers(){const R=pf().res;
 return `${R.length?`<div class="pw2">${R.map(resRow).join("")}</div>`:`<p class="note">No limited powers to track at this level.</p>`}
 <div class="rest"><button class="btn" data-grest="S">Short rest</button><button class="btn pri" data-grest="L">Long rest</button></div>`}
function sleepBanner(){return st.rest?`<div class="frame dkP gslp"><div class="fi"><div class="gzzb">💤</div><div><b>Asleep: long rest</b><small>The party sees you sleeping. Wake up when the rest is over to get everything back.</small></div><button class="btn pri" data-gwake="1">Wake up</button></div></div>`:""}
const feat=(n,src,x,ch)=>`<details class="cc-d gfd"><summary><b>${esc(n)}</b><small>${esc(src||"")}</small></summary><p>${esc(x||"")}</p>${ch&&ch.length?`<p><b>Chosen:</b> ${esc(ch.join(", "))}</p>`:""}</details>`;

// ---------- Sheet ----------
function sheet(){const p=pf(),c=p.cast;
 const stats=[[null,"AC"],[p.speed+" ft","Speed"],[sg(p.init),"Init"],c?["DC "+c.dc,"Save DC"]:[sg(p.P),"Prof"],c?[sg(c.atk),"Spell atk"]:[p.passive,"Passive"]];
 return `${sleepBanner()}<div class="frame dkW"><div class="fi hero2">
  <div class="port gport">${port()}</div>
  <div class="who"><h1>${esc(p.name)}</h1><div class="cls"><span>${esc(p.scl||p.cls)}</span><small>${esc(p.race)} · ${esc(p.cls)}</small></div><button class="lvb" data-gedit="1" aria-label="Level ${p.L}. Tap to change your build">Lvl ${p.L}<i>✎</i></button></div>
  <div class="stats">${stats.map(([v,k])=>k=="AC"?`<div><button class="gacb" data-acinfo="1" aria-label="Armour class, tap for details"><b>${acNow().ac}</b><span>AC</span></button></div>`:`<div><b>${v}</b><span>${k}</span></div>`).join("")}</div>
 </div></div>
 ${fr("dkS",hpBox())}
 ${(m=>m?`<h2 class="turnh mgh2">✦ Magic you're wearing</h2><div class="frame dkG mgf"><div class="fi">${m}</div></div>`:"")(magicList())}
 <h2 class="turnh abh">Ability scores</h2>
 ${fr("dkP",`<div class="abil2">${ABL.map((k,i)=>`<button class="abt${p.sv.includes(k)?" sv":""}" data-gab="${k}" aria-label="${ABF[k]} ${p.S[k]}"><small>${k}</small><b>${p.S[k]}</b><em>${sg(p.M[k])}</em><span>save ${sg(p.saves[k])}${p.sv.includes(k)?" ●":""}</span></button>`).join("")}</div><p class="note">Big number = score. The badge is what you add to a d20. Tap one for details. ● = trained save.</p>`)}
 <a href="#battle" class="bgb lv1 svbtn tobt"><img src="img/d-battle.jpg" alt=""><span>In a fight?<small>The Battle tab has your attacks and powers.</small></span></a>
 ${c&&c.slots.length?`<h2 class="turnh">Spell slots</h2>${fr("dkR",slotsBox())}`:""}
 <h2 class="turnh">Powers</h2>${fr("dkG",powers())}
 <h2 class="turnh">Trained in</h2>${fr("dkP",`<div class="gtr">${[["Armour & weapons",p.pr.join(", ")||"None"],["Saves",p.sv.join(", ")],["Skills",p.skills.filter(s=>s.p).map(s=>s.n+(s.e?" ★":"")).join(", ")||"None"],["Languages",p.langs.join(", ")||"Common"]].map(([k,v])=>`<div><small>${k}</small><b>${esc(v)}</b></div>`).join("")}</div>`)}
 <h2 class="turnh">Features</h2>${fr("dkW",p.notes.map(([n,x])=>feat(n,"In combat",x)).join("")+p.feat.map(f=>feat(f.n,(f.src||"")+(f.lv?" · level "+f.lv:""),f.x,f.ch)).join("")+p.fl.map(f=>feat(f.n,"Feat",f.x)).join(""))}
 ${PTY.ro?"":`<button class="btn wide gedit" data-gedit="1">Change your build (level, spells, feats)</button>`}
 <p class="note gattr">Rules text from the 5e System Reference Document 5.1 (CC BY 4.0). Extra options summarised from the 2014 books.</p>`}

// ---------- Battle ----------
function wRows(){const p=pf(),b=st.gen.b,seen=new Set(),rows=[];
 const add=(it,eq)=>{const w=CC.weapon(b,it.name);if(!w||seen.has(it.name))return;seen.add(it.name);rows.push({w,eq,it})};
 for(const k of["main","off"]){const it=itm(st.eq[k]);if(it)add(it,1)}
 for(const it of st.items)if(it.slot=="main"||it.slot=="off")add(it,0);
 const r=rows.map(({w,eq})=>`<div class="gatk${eq?" on":""}"><div class="gan"><b>${esc(w.n)}</b><small>${eq?"In hand · ":""}${esc(w.dt)}${w.rng?" · ranged":""}${w.props.filter(x=>!/monk/i.test(x)).length?" · "+esc(w.props.filter(x=>!/monk/i.test(x)).join(", ")):""}</small></div><button class="gdie" data-groll="1d20${sg(w.hit)}" data-gwhat="${esc(w.n)} to hit"><b>${sg(w.hit)}</b><small>to hit</small></button><button class="gdie dm" data-groll="${w.dmg}" data-gwhat="${esc(w.n)} damage"><b>${w.dmg}</b><small>damage</small></button></div>`);
 const u=p.ua;r.push(`<div class="gatk"><div class="gan"><b>${u.n}</b><small>Punch or kick</small></div><button class="gdie" data-groll="1d20${sg(u.hit)}" data-gwhat="Unarmed strike to hit"><b>${sg(u.hit)}</b><small>to hit</small></button><button class="gdie dm" data-groll="${u.dmg}" data-gwhat="Unarmed damage"><b>${u.dmg}</b><small>damage</small></button></div>`);
 return r.join("")}
function battle(){const p=pf(),c=p.cast,b=st.gbt||(st.gbt={on:0,r:1,init:null});
 const can=c?c.list.filter(s=>s.l==0):[];
 return `${sleepBanner()}<div class="frame dkG"><div class="fi">
  <div class="btop"><div class="port bmini gport">${port()}</div><div class="bround"><small>${b.on?"ROUND":"INIT"}</small><b>${b.on?b.r:(b.init!=null?b.init:sg(p.init))}</b></div><div class="bhp"><div class="hp2"><small>HP</small><div><b>${curHP()}</b><span>/ ${maxHP()}</span></div>${g().thp?`<i>+${g().thp} temp</i>`:""}</div><div class="bar${curHP()/maxHP()<.34?" low":""}"><div style="width:${Math.max(0,Math.min(100,curHP()/maxHP()*100))}%"></div></div></div></div>
  ${b.on?`<div class="rest"><button class="btn pri" data-gb="next">Next round</button><button class="btn ghost" data-gb="end">End fight</button></div>`:`<p class="note">Roll initiative: <b>d20 ${sg(p.init)}</b>. Tell the DM your number.</p><div class="rest"><button class="btn" data-groll="1d20${sg(p.init)}" data-gwhat="Initiative" data-ginit="1">Roll it for me</button><button class="btn pri" data-gb="start">Start fight</button></div>`}
  <div class="hpc"><input id="gAmt" type="number" inputmode="numeric" min="0" placeholder="0" aria-label="Amount"><button class="btn hit" data-ghp="hit">DMG</button><button class="btn heal" data-ghp="heal">HEAL</button><button class="btn tmp" data-ghp="tmp">TEMP</button></div>
  ${curHP()<=0?deathBox():""}
  ${st.conc?`<div class="bchips"><span>Concentrating: ${esc(st.conc)}</span></div>`:""}
 </div></div>
 ${specials()}
 <h2 class="turnh">Attacks</h2>${fr("dkR",`<p class="note">Tap a number to roll it, or roll your own dice.</p>${wRows()}`)}
 ${c?`<h2 class="turnh">Magic</h2>${fr("dkP",`<div class="gtr"><div><small>Spell save DC</small><b>${c.dc}</b></div><div><small>Spell attack</small><b>${sg(c.atk)}</b></div><div><small>Uses</small><b>${c.abn}</b></div></div>${can.length?`<div class="gcan">${can.map(s=>`<a href="#spells" class="chip2">${esc(s.n)}</a>`).join("")}</div>`:""}${slotsBox()}<a href="#spells" class="btn wide">Cast a spell</a>`)}`:""}
 ${p.notes.length?`<h2 class="turnh">Remember</h2>${fr("dkW",`<ul class="perk">${p.notes.map(([n,x])=>`<li><b>${esc(n)}</b><span>${esc(x)}</span></li>`).join("")}</ul>`)}`:""}
 <h2 class="turnh">Powers</h2>${fr("dkG",powers())}
 ${(m=>m?`<h2 class="turnh mgh2">✦ Your magic gear</h2><div class="frame dkG mgf"><div class="fi">${m}</div></div>`:"")(magicList(1))}
 <h2 class="turnh">Saving throws</h2>${fr("dkS",`<div class="gsv">${ABL.map(k=>`<button class="gdie${p.sv.includes(k)?" on":""}" data-groll="1d20${sg(p.saves[k])}" data-gwhat="${ABF[k]} save"><b>${sg(p.saves[k])}</b><small>${k}${p.sv.includes(k)?" ●":""}</small></button>`).join("")}</div>`)}`}

// ---------- Spells ----------
function spells(){const p=pf(),c=p.cast,used=g().sl||[];
 if(!c&&!p.rs.length)return `<section style="margin-top:6px"><h2>Spells</h2>${fr("dkP",`<p class="note">${esc(p.cls)}s don't cast spells at level ${p.L}. Your power is in your attacks and your <a href="#battle">Battle</a> powers.</p>`)}</section>`;
 const free=l=>{if(!c)return [];const o=[];c.slots.forEach((n,i)=>{if(i+1>=l&&(used[i]||0)<n)o.push(i+1)});return o};
 const card=(s,rac)=>{const lv=free(s.l);const conc=s.c?`<span class="gtag">Concentration</span>`:"",rit=s.rt?`<span class="gtag">Ritual</span>`:"";
  return `<details class="gsp lv${Math.min(5,s.l)}"><summary><span class="lgem lv${Math.min(5,Math.max(1,s.l))}">${s.l||"C"}</span><span><b>${esc(s.n)}</b><small>${esc([s.t,s.r,s.d].filter(Boolean).join(" · "))}</small></span>${s.al?`<i class="gal">always</i>`:""}</summary>
  <div class="gspb">${conc}${rit}${s.s?`<span class="gtag">${esc(s.s)}</span>`:""}<p>${esc(s.x||"")}</p>${rac?`<p class="note">From your race: once per long rest, no slot needed.</p>`:""}
  ${PTY.ro||rac?"":s.l==0?`<button class="btn wide" data-gcast="${esc(s.n)}" data-lv="0" data-c="${s.c?1:0}">Cast it (free)</button>`:lv.length?`<div class="gcl"><small>Cast with a slot:</small>${lv.map(l=>`<button class="btn${l==s.l?" pri":""}" data-gcast="${esc(s.n)}" data-lv="${l}" data-c="${s.c?1:0}">${ORDN[l].replace(" level","")}</button>`).join("")}</div>`:`<p class="note">No ${ORDN[s.l]} slots left. Rest to get them back.</p>`}</div></details>`};
 let h=`<section style="margin-top:6px"><h2>Spells</h2>`;
 if(c){h+=fr("dkR",`<div class="gtr"><div><small>Save DC</small><b>${c.dc}</b></div><div><small>Spell attack</small><b>${sg(c.atk)}</b></div><div><small>Ability</small><b>${c.abn}</b></div></div>${slotsBox()}${st.conc?`<div class="bchips"><span>Concentrating: ${esc(st.conc)}</span></div>`:""}`);
  const grp={};for(const s of c.list)(grp[s.l]=grp[s.l]||[]).push(s);
  for(const l of Object.keys(grp).sort((a,z)=>a-z))h+=`<h2 class="turnh">${ORDN[l]}</h2><div class="gspl">${grp[l].map(s=>card(s)).join("")}</div>`;
  if(c.book)h+=`<p class="note">In your spellbook: ${esc(c.book.map(s=>s.n).join(", "))}. Change what's prepared with <b>Change your build</b> on the Sheet.</p>`;
  else if(c.prep)h+=`<p class="note">You can swap prepared spells after a long rest with <b>Change your build</b> on the Sheet.</p>`}
 if(p.rs.length)h+=`<h2 class="turnh">From your race</h2><div class="gspl">${p.rs.map(s=>card(s,1)).join("")}</div>`;
 return h+`</section>`}

// ---------- Skills ----------
function skills(){const p=pf(),sec=(im,c,k,t,body)=>`<div class="frame ${c} bsec"><div class="fi"><div class="bsh"><img src="img/${im}.jpg" alt=""><div><small>${k}</small><h3>${esc(t)}</h3></div></div>${body}</div></div>`;
 return `<section style="margin-top:6px"><h2>Skills</h2><p class="sub">Add the number to a d20. ● trained, ★ expert. Tap one to roll it.</p>
 ${fr("dkS",`<div class="gsk">${p.skills.map(s=>`<button class="gsr${s.p?" on":""}" data-groll="1d20${sg(s.bon)}" data-gwhat="${esc(s.n)}"><span>${esc(s.n)}${s.e?" ★":s.p?" ●":""}</span><small>${s.ab}</small><b>${sg(s.bon)}</b></button>`).join("")}</div><p class="note">Passive Perception <b>${p.passive}</b>: what the DM checks when you're not looking.</p>`)}
 </section><section><h2>Who you are</h2><div class="bgrid">
 ${sec("a-mount","dkG","Race",p.race,`<ul class="perk">${p.race.length?"":""}${pf().traits.map(t=>`<li><b>${esc(t.n)}</b><span>${esc(t.x)}</span></li>`).join("")}</ul>`)}
 ${p.bg?sec("i-book","dkR","Background",p.bg.n,`<p>${esc(p.bg.x)}</p>`):""}
 ${sec("a-voice","dkP","Languages",p.langs.length+" you can speak",`<div class="lang">${(p.langs.length?p.langs:["Common"]).map(l=>`<span>${esc(l)}</span>`).join("")}</div>`)}
 ${sec("a-ward","dkW","Trained with",p.cls,`<div class="lang">${p.pr.map(l=>`<span>${esc(l)}</span>`).join("")}</div>`)}
 </div></section>
 <section><h2>Your story</h2><p class="sub">Fill these in when you like.</p>
 ${sec("i-letter","dkS","Roleplay","Personality & beliefs",`<div class="bio">${BIO.map(([k,l])=>`<div class="row"><small>${l}</small><textarea data-bio="${k}" aria-label="${l}">${esc((st.bio||{})[k]||"")}</textarea></div>`).join("")}</div>`)}</section>`}

// ---------- Gear (reuses the item book, pack and coins) ----------
function gAC(){const b=itm(st.eq.body),o=itm(st.eq.off);
 const body=b&&(b.acv||/armou?r|mail|plate|hide|padded|leather|breastplate|splint/i.test(b.name))?b.name:null;
 const sh=o&&(o.sh||/shield/i.test(o.name))?2+(+((/\+([123])/.exec(o.name)||[])[1]||0)):0;
 const xb=Object.values(st.eq).map(itm).filter(Boolean).reduce((a,x)=>a+(x.acb||0),0);
 return CC.armourAC(st.gen.b,body,sh,xb)}
const acNow=()=>gAC();
function gDoll(){const src=avSrc();
 return dollWrap(src?`<img src="${src}" alt="" class="doll">`:`<div class="doll gsil">${SIL}</div>`).replace(/aria-label="Dimtor"/,`aria-label="${esc(pf().name)}"`)}
function gEquip(){return X.equip0().replace(/<div class="colr">[\s\S]*?<\/div><\/div>/,"").replace(/<p class="colh">Wear plate[^<]*<\/p>/,"")}

// ---------- class specials ----------
const crT=c=>c==0.25?"1/4":c==0.5?"1/2":String(c);
function wsMax(b){const L=b.level,moon=b.scl=="moon";let cr=L>=8?1:L>=4?0.5:0.25;if(moon)cr=L>=6?Math.floor(L/3):1;return{cr,fly:L>=8||moon&&L>=8,swim:L>=4||moon&&L>=4}}
function hpRow(key,max,lab){const o=st[key];return `<div class="gsph"><div><small>${lab||"HP"}</small><b>${o.hp}</b><span>/ ${max}</span></div><input type="number" inputmode="numeric" id="gx-${key}" placeholder="0" aria-label="Amount"><button class="btn hit" data-gxhp="${key}" data-d="-1" data-mx="${max}">DMG</button><button class="btn heal" data-gxhp="${key}" data-d="1" data-mx="${max}">HEAL</button></div>`}
function beastCard(x,extra){return `<div class="gbst"><b>${esc(x[0])}</b><small>CR ${crT(x[1])} · AC ${x[2]} · ${x[3]} HP · ${esc(x[4])}</small><p>${esc(x[5])}</p>${extra||""}</div>`}
function wsW(p,b){const S=window.SPEC;if(st.wsf){const x=[...S.beasts,...S.elements].find(y=>y[0]==st.wsf.n);if(x)return beastCard(x,hpRow("wsf",x[3],x[0]+" HP")+`<p class="note">You keep your INT, WIS and CHA, skills and saves. When this HP hits 0 you change back and extra damage carries over to you.</p><button class="btn wide" data-gws="">Change back</button>`)}
 const m=wsMax(b),left=Math.max(0,2-(st.gres.ws||0));const ok=x=>x[1]<=m.cr&&(m.fly||!/fly/.test(x[4]))&&(m.swim||!/swim/.test(x[4]));const L=S.beasts.filter(ok);const grp={};for(const x of L)(grp[x[1]]=grp[x[1]]||[]).push(x);
 return `<p class="note">You can turn into beasts up to <b>CR ${crT(m.cr)}</b>${m.fly?"":", no flying"}${m.swim?"":", no swimming"}. ${left} of 2 uses left.</p>${Object.keys(grp).sort((a,z)=>a-z).map(c=>`<details class="gbg"><summary>CR ${crT(+c)} <small>${grp[c].length} beasts</small></summary>${grp[c].map(x=>beastCard(x,PTY.ro?"":`<button class="btn" data-gws="${esc(x[0])}">Turn into a ${esc(x[0].toLowerCase())}</button>`)).join("")}</details>`).join("")}
 ${b.scl=="moon"&&b.level>=10?`<details class="gbg"><summary>Elementals <small>2 uses each</small></summary>${S.elements.map(x=>beastCard(x,PTY.ro?"":`<button class="btn" data-gws="${esc(x[0])}" data-two="1">Become an ${esc(x[0].toLowerCase())}</button>`)).join("")}</details>`:""}`}
function compW(p,b){const S=window.SPEC,P=p.P,L=b.level;if(st.comp){const x=S.beasts.find(y=>y[0]==st.comp.n);if(x){const mx=Math.max(x[3],4*L);return beastCard([x[0],x[1],x[2]+P,mx,x[4],x[5]],hpRow("comp",mx,"Companion HP")+`<p class="note">Add <b>+${P}</b> to its attack rolls and damage (already added to AC). It moves and acts on your turn; tell it to attack with your action${L>=5?" (you can attack once yourself too)":""}.</p><button class="btn wide" data-gcomp="">Pick a different companion</button>`)}}
 return `<p class="note">Pick your companion: a beast of CR 1/4 or less.</p>${S.beasts.filter(x=>x[1]<=0.25&&x[1]>0).map(x=>beastCard(x,PTY.ro?"":`<button class="btn" data-gcomp="${esc(x[0])}">Choose ${esc(x[0].toLowerCase())}</button>`)).join("")}`}
function cannonW(p,b){const L=b.level,I=p.M.INT,d=L>=9?"3d8":"2d8",T=[["Flamethrower",`15 ft cone: DEX save (DC ${p.cast?p.cast.dc:8+p.P+I}) or ${d} fire, half on a save. Sets unattended things alight.`],["Force Ballista",`Ranged spell attack ${sg(p.cast?p.cast.atk:p.P+I)}, 120 ft: ${d} force and pushes 5 ft.`],["Protector",`Creatures of your choice within 10 ft get 1d8${I>=0?"+"+I:I} temp HP.`]];
 if(st.can){return `<div class="gbst"><b>Eldritch Cannon: ${esc(st.can.t)}</b><small>AC 18 · ${5*L} HP · moves 15 ft · lasts 1 hour</small><p>${esc((T.find(x=>x[0]==st.can.t)||[0,""])[1])} Bonus action to fire it.</p>${hpRow("can",5*L,"Cannon HP")}${L>=9?`<p class="note">Explosive Cannon: action to blow it up, 3d8 force in 20 ft (DEX save).</p>`:""}<button class="btn wide" data-gcan="">Dismiss cannon</button></div>`}
 return T.map(([n,x])=>`<div class="gbst"><b>${n}</b><p>${esc(x)}</p>${PTY.ro?"":`<button class="btn" data-gcan="${n}">Make it</button>`}</div>`).join("")+`<p class="note">Free once per long rest, or spend a spell slot. AC 18, ${5*L} HP.</p>`}
function defW(p,b){const L=b.level,I=p.M.INT,mx=2+I+5*L;if(!st.def)st.def={hp:mx};
 return `<div class="gbst"><b>Steel Defender</b><small>AC 15 · ${mx} HP · 40 ft · acts on your turn</small><p>Force-Empowered Rend: ${sg(p.cast?p.cast.atk:p.P+I)} to hit, 1d8+${p.P} force. Repair (3 a day): heals 2d8+${p.P}. Deflect Attack: reaction, give an attack against a friend next to it disadvantage.</p>${hpRow("def",mx,"Defender HP")}</div>`}
function bladesW(p){const m=Math.max(p.M.STR,p.M.DEX),h=m+p.P;return `<div class="gatk"><div class="gan"><b>Psychic Blade</b><small>psychic · finesse · thrown 60 ft</small></div><button class="gdie" data-groll="1d20${sg(h)}" data-gwhat="Psychic Blade to hit"><b>${sg(h)}</b><small>to hit</small></button><button class="gdie dm" data-groll="1d6${sg(m)}" data-gwhat="Psychic Blade damage"><b>1d6${sg(m)}</b><small>damage</small></button></div><div class="gatk"><div class="gan"><b>Second blade</b><small>bonus action after the first</small></div><button class="gdie" data-groll="1d20${sg(h)}" data-gwhat="Second blade to hit"><b>${sg(h)}</b><small>to hit</small></button><button class="gdie dm" data-groll="1d4${sg(m)}" data-gwhat="Second blade damage"><b>1d4${sg(m)}</b><small>damage</small></button></div>`}
function rageW(p){const on=!!st.rg;return `<div class="gtog${on?" on":""}">${on?`<b>RAGING</b><p>+${(p.notes.find(n=>n[0]=="Rage damage")||[0,"+2"])[1].match(/\+\d+/)[0]} damage on STR hits, resist bludgeoning, piercing and slashing, advantage on STR checks and saves.</p>`:""}${PTY.ro?"":`<button class="btn ${on?"":"pri"} wide" data-grage="${on?0:1}">${on?"End rage":"Start raging"}</button>`}</div>`}
function smiteW(p){const c=p.cast;if(!c)return "";const used=g().sl||[];const lv=c.slots.map((n,i)=>(used[i]||0)<n?i+1:0).filter(Boolean);
 return `<p class="note">On a melee hit, spend a slot: +1d8 radiant per slot level, plus 1d8 (max 5d8). +1d8 more against undead or fiends.</p><div class="gcl">${lv.length?lv.map(l=>{const d=Math.min(5,l+1);return `<button class="btn" data-gsmite="${l}">${["","1st","2nd","3rd","4th","5th"][l]||l+"th"}: ${d}d8</button>`}).join(""):"<small>No slots left.</small>"}</div>`}
function sneakW(p){const n=p.notes.find(x=>x[0]=="Sneak Attack");const d=n?(n[1].match(/\d+d6/)||["1d6"])[0]:"1d6";return `<button class="gdie dm wide" data-groll="${d}" data-gwhat="Sneak Attack"><b>${d}</b><small>tap to roll sneak attack</small></button>`}
function kiW(p){const dc=8+p.P+p.M.WIS;return `<ul class="perk">${[["Flurry of Blows",1,"After attacking, two unarmed strikes as a bonus action."],["Patient Defence",1,"Dodge as a bonus action."],["Step of the Wind",1,"Dash or Disengage as a bonus action, and jump twice as far."],["Stunning Strike",1,`On a melee hit: CON save DC ${dc} or stunned until the end of your next turn.`]].map(([n,c,x])=>`<li><b>${n} · ${c} ki</b><span>${x}</span>${PTY.ro?"":`<button class="btn" data-gki="${c}" data-n="${n}">Use</button>`}</li>`).join("")}</ul>`}
function elixW(){const E=[["Healing","Heals 2d4 + your INT."],["Swiftness","+10 ft walking speed for 1 hour."],["Resilience","+1 AC for 10 minutes."],["Boldness","+1d4 to attacks and saves for 1 minute."],["Flight","Fly 10 ft for 10 minutes."],["Transformation","Change your look like Alter Self for 10 minutes."]];
 return `<p class="note">After a long rest, roll a d6 for today's free elixir (or spend a slot to make one of your choice).</p><div class="gcl">${E.map(([n,x],i)=>`<span class="gtag" title="${esc(x)}">${i+1}. ${n}</span>`).join("")}</div>${st.elx?`<p><b>Today: ${E[st.elx-1][0]}.</b> ${E[st.elx-1][1]}</p>`:""}${PTY.ro?"":`<button class="btn wide" data-gelx="1">Roll today's elixir</button>`}`}
function portW(){const pt=st.port||[];return `<p class="note">After a long rest, roll two d20s and keep them. Swap one in for any attack, check or save you can see.</p><div class="gcl">${pt.map((v,i)=>`<button class="gdie" data-gport="${i}"><b>${v}</b><small>use</small></button>`).join("")}</div>${PTY.ro?"":`<button class="btn wide" data-gport="new">Roll Portent dice</button>`}`}
const WID={ws:wsW,comp:compW,cannon:cannonW,defender:defW,blades:bladesW,rage:rageW,smite:smiteW,sneak:sneakW,ki:kiW,elixir:elixW,portent:portW,
 surge:()=>`<p class="note gsurge">🌀 After every sorcerer spell of 1st level or higher, ask the DM: do I roll for a surge? The app will remind you when you cast.</p>`,surgeb:()=>`<p class="note gsurge">🌀 Every time you rage, roll on the Wild Magic table at the table.</p>`};
function specials(){const p=pf(),b=st.gen.b,S=window.SPEC;if(!S)return "";const L=b.level;
 const list=[...(S.cls[b.cls]||[]).map(x=>[x[0],x[1],x[2],x[3]||null,p.cls]),...((S.sub[b.scl]||[]).map(x=>[x[0],x[1],x[2],x[3]||null,p.scl]))].filter(x=>x[0]<=L);if(!list.length)return "";
 return `<h2 class="turnh">Class specials</h2>${fr("dkP",list.map(([lv,t,x,w,src])=>{const body=w&&WID[w]?WID[w](p,b):"";return `<details class="gspc"${w&&WID[w]?" open":""}><summary><b>${esc(t)}</b><small>${esc(src||"")} · level ${lv}</small></summary><p>${esc(x)}</p>${body}</details>`}).join(""))}`}

// ---------- DM overview ----------
function dos(){const p=pf(),c=p.cast,used=g().sl||[],worn=Object.values(st.eq||{});const ORD=["","1st","2nd","3rd","4th","5th","6th","7th","8th","9th"];
 const pass=n=>10+((p.skills.find(x=>x.n==n)||{}).bon||0);const grp={};if(c)for(const s of c.list)(grp[s.l]=grp[s.l]||[]).push(s.n);for(const s of p.rs)(grp[s.l||0]=grp[s.l||0]||[]).push(s.n+" (race)");
 return{name:p.name,line:p.line+(p.scl?" · "+p.scl:""),port:port(),hp:curHP(),max:maxHP(),tmp:g().thp||0,cond:st.cond||[],conc:st.conc,rest:!!st.rest,dsv:st.dsv,
  stats:[[acNow().ac,"AC"],[p.speed+" ft","Speed"],[sg(p.init),"Init"],...(c?[["DC "+c.dc,"Spell DC"],[sg(c.atk),"Spell atk"]]:[[sg(p.P),"Prof"]])],
  res:p.res.map(r=>[r.n,Math.max(0,r.max-(st.gres[r.k]||0)),r.max]),slots:c?c.slots.map((n,i)=>n?[ORD[i+1],Math.max(0,n-(used[i]||0)),n]:null).filter(Boolean):[],
  saves:ABL.map(k=>[k,sg(p.saves[k]),p.sv.includes(k)]),pass:[["Perception",pass("Perception")],["Insight",pass("Insight")],["Investigation",pass("Investigation")]],
  gear:X.ESL.map(([k,n])=>{const it=itm(st.eq[k]);return it?[n,it.name,!!X.mgRow(it.name)]:null}).filter(Boolean),pack:(st.items||[]).filter(x=>!worn.includes(x.id)).length,coins:["pp","gp","ep","sp","cp"].filter(k=>(st.coins||{})[k]).map(k=>st.coins[k]+" "+k).join(", "),
  spells:Object.keys(grp).sort((a,z)=>a-z).map(l=>[+l?ORD[l]+" level":"Cantrips",grp[l]]),langs:p.langs.join(", ")}}

// ---------- routing ----------
const VIEWS={dm:()=>X.dos(dos()),sheet,battle,spells,skills,equip:gEquip,journal:()=>journal().replace(/ Purple = Skullport\./,'')};
function renderG(){sync();init();const h=location.hash.slice(1),v=VIEWS[h]&&(h!="dm"||PTY.ro)?h:"sheet";
 app.innerHTML=VIEWS[v]();
 for(const a of document.querySelectorAll("#tabs a"))a.toggleAttribute("aria-current",a.dataset.v==v);
 $("#conc").classList.toggle("on",!!st.conc);$("#concName").textContent=st.conc?"Concentrating: "+st.conc:""}
window.GA={isGen,render:renderG,status:()=>isGen()?status():null,prof:pf,doll:gDoll,ac:gAC};

// ---------- taps ----------
const redraw=()=>{const y=scrollY;render();scrollTo(0,y)};
function roll(expr){const m=/^(\d+)d(\d+)([+-]\d+)?$/.exec(expr.replace(/\s/g,""));if(!m){const v=+expr;return{t:v,r:[]}}const r=[];for(let i=0;i<+m[1];i++)r.push(1+Math.floor(Math.random()*+m[2]));return{t:r.reduce((a,x)=>a+x,0)+(+m[3]||0),r,d:+m[2]}}
function longRest(){const gg=g();st.rg=0;st.wsf=null;st.can=null;st.port=null;st.elx=0;if(st.def)st.def=null;gg.hp=maxHP();gg.thp=0;gg.sl=[];st.gres={};st.conc="";st.mchg={};st.dsv={s:0,f:0};st.rest=null;st.cond=(st.cond||[]).filter(c=>c!="Unconscious");
 if(st.cond.includes("Exhausted"))st.cond.splice(st.cond.indexOf("Exhausted"),1)}
app.addEventListener("click",e=>{if(!isGen())return;const b=e.target.closest("button,[data-gab]");if(!b)return;const d=b.dataset;
 if(d.ghp){const a=Math.abs(parseInt(($("#gAmt")||{}).value,10)||0);if(!a)return toast("Type an amount first");const gg=g(),mx=maxHP();let cur=curHP(),t=gg.thp||0;
  if(d.ghp=="hit"){const u=Math.min(t,a);t-=u;cur=Math.max(0,cur-(a-u));toast(cur?`Took ${a} damage`:"Down to 0 HP! Start death saves");if(st.conc&&a&&cur)setTimeout(()=>toast(`Concentration: CON save ${sg(pf().saves.CON)}, need ${Math.max(10,Math.floor(a/2))}`),2300);if(!cur)st.conc=""}
  if(d.ghp=="heal"){if(cur<=0)st.dsv={s:0,f:0};cur=Math.min(mx,cur+a);toast(`Healed ${a}`)}
  if(d.ghp=="tmp"){t=Math.max(t,a);toast(`Temp HP ${t}`)}
  gg.hp=cur;gg.thp=t;save();redraw();return}
 if(d.gds){const s=st.dsv||(st.dsv={s:0,f:0}),k=d.gds;const i=[...b.parentNode.querySelectorAll(".gdp")].indexOf(b);s[k]=i<s[k]?i:i+1;if(s.s>=3)toast("Stable! You stay at 0 HP but stop rolling");if(s.f>=3)toast("Three fails. Talk to your DM");save();redraw();return}
 if(d.gsl){const i=+d.gsl,n=pf().cast.slots[i],sl=g().sl||(g().sl=[]);const u=sl[i]||0;if(b.classList.contains("used"))sl[i]=Math.max(0,u-1);else if(u<n){sl[i]=u+1;X.pop({k:`data-gsl="${i}"`,i:n-sl[i]})}save();redraw();X.pop(null);return}
 if(d.gres){const r=pf().res.find(x=>x.k==d.gres);if(!r)return;const u=st.gres[r.k]||0;if(b.classList.contains("used"))st.gres[r.k]=Math.max(0,u-1);else if(u<r.max){st.gres[r.k]=u+1;X.pop({k:`data-gres="${r.k}"`,i:r.max-u-1});toast(r.x.length<90?r.n+": "+r.x:r.n+" used")}save();redraw();X.pop(null);return}
 if(d.gpool){const r=pf().res.find(x=>x.k==d.gpool);const u=st.gres[r.k]||0;st.gres[r.k]=+d.d?Math.min(r.max,u+(+d.d)):0;save();redraw();return}
 if(d.grest){const L=d.grest=="L";if(L)ask("Go to sleep for a long rest?","The party will see you asleep. Tap Wake up when the rest is over: HP, spell slots and powers all come back.",()=>{st.rest={at:Date.now()};save();render();scrollTo(0,0);toast("Sleeping… 💤")});
  else ask("Short rest?","Powers that come back on a short rest refill"+(pf().cast&&pf().cast.pact?", and your pact slots":"")+". Roll hit dice yourself and add them with Heal.",()=>{for(const r of pf().res)if(r.rest=="S")st.gres[r.k]=0;if(pf().cast&&pf().cast.pact)g().sl=[];save();redraw();toast("Short rest done")});return}
 if(d.gwake){longRest();save();render();scrollTo(0,0);toast("Fully rested");return}
 if(d.gedit){ask("Change your build?","Opens the character builder. Your HP, gear, coins and journal stay as they are.",()=>{st.gen.b.done=false;st.gen.b.step=0;save();render();scrollTo(0,0)});return}
 if(d.gab){const k=d.gab,p=pf();const sk=p.skills.filter(s=>s.ab==k);pDlg(`<h3>${ABF[k]} ${p.S[k]}</h3><p class="sub">Modifier ${sg(p.M[k])} · save ${sg(p.saves[k])}${p.sv.includes(k)?" (trained)":""}</p><p>${ABW[k]}</p>${sk.length?`<p>${sk.map(s=>`<b>${esc(s.n)}</b> ${sg(s.bon)}`).join(" · ")}</p>`:""}<div class="rest"><button class="btn pri" data-pa="x">OK</button></div>`).onclick=ev=>{if(ev.target.closest("[data-pa]"))$("#pdlg").close()};return}
 if(d.groll){const r=roll(d.groll),nat=r.d==20&&r.r.length==1?r.r[0]:0;toast(`${d.gwhat}: ${r.t}${r.r.length?` (rolled ${r.r.join("+")})`:""}${nat==20?" Natural 20!":nat==1?" Natural 1…":""}`);if(d.ginit){(st.gbt||(st.gbt={on:0,r:1})).init=r.t;save();redraw()}return}
 if(d.gb){const bt=st.gbt||(st.gbt={on:0,r:1,init:null});if(d.gb=="start"){bt.on=1;bt.r=1;toast("Fight started. Round 1")}if(d.gb=="next"){bt.r++;toast("Round "+bt.r)}if(d.gb=="end"){bt.on=0;bt.r=1;bt.init=null;toast("Fight over")}save();redraw();return}
 if(d.gws!=null){if(!d.gws){st.wsf=null;save();redraw();toast("Back to your own shape");return}const two=d.two?2:1,u=st.gres.ws||0;if(u+two>2){toast("No Wild Shape uses left");return}const x=[...SPEC.beasts,...SPEC.elements].find(y=>y[0]==d.gws);st.gres.ws=u+two;st.wsf={n:x[0],hp:x[3]};save();redraw();toast("You are now a "+x[0].toLowerCase());return}
 if(d.gcomp!=null){if(!d.gcomp){st.comp=null}else{const x=SPEC.beasts.find(y=>y[0]==d.gcomp);st.comp={n:x[0],hp:Math.max(x[3],4*st.gen.b.level)};toast(x[0]+" joins you")}save();redraw();return}
 if(d.gcan!=null){st.can=d.gcan?{t:d.gcan,hp:5*st.gen.b.level}:null;save();redraw();if(d.gcan)toast("Eldritch Cannon ready");return}
 if(d.gxhp){const o=st[d.gxhp];if(!o)return;const a=Math.abs(parseInt(($("#gx-"+d.gxhp)||{}).value,10)||0);if(!a)return toast("Type an amount first");const mx=+d.mx;o.hp=Math.max(0,Math.min(mx,o.hp+(+d.d)*a));
  if(o.hp<=0){if(d.gxhp=="wsf"){st.wsf=null;toast("Back to your own shape. Leftover damage hits you")}else toast("It's down")}save();redraw();return}
 if(d.grage){const r=pf().res.find(x=>x.k=="rage");if(d.grage=="1"){if(r&&(st.gres.rage||0)>=r.max)return toast("No rages left");st.gres.rage=(st.gres.rage||0)+1;st.rg=1;toast(st.gen.b.scl=="wild-magic-barb"?"RAGE! Roll on the Wild Magic table":"RAGE!")}else{st.rg=0;toast("Rage over")}save();redraw();return}
 if(d.gsmite){const l=+d.gsmite,sl=g().sl||(g().sl=[]);sl[l-1]=(sl[l-1]||0)+1;const n=Math.min(5,l+1),r=roll(n+"d8");save();redraw();toast(`Smite: ${n}d8 radiant = ${r.t} (+1d8 vs undead or fiends)`);return}
 if(d.gki){const r=pf().res.find(x=>x.k=="ki");if(!r)return;const u=st.gres.ki||0;if(u+(+d.gki)>r.max)return toast("Not enough ki");st.gres.ki=u+(+d.gki);save();redraw();toast(d.n+": "+(r.max-st.gres.ki)+" ki left");return}
 if(d.gelx){st.elx=1+Math.floor(Math.random()*6);save();redraw();toast("Elixir rolled");return}
 if(d.gport!=null){if(d.gport=="new"){st.port=[1+Math.floor(Math.random()*20),1+Math.floor(Math.random()*20)];toast("Portent: "+st.port.join(" and "))}else{const v=(st.port||[]).splice(+d.gport,1)[0];toast("Portent used: "+v)}save();redraw();return}
 if(d.gcast){const l=+d.lv,n=d.gcast;if(l){const sl=g().sl||(g().sl=[]);sl[l-1]=(sl[l-1]||0)+1}
  if(l&&st.gen.b.scl=="wild-magic")setTimeout(()=>toast("🌀 Wild Magic: ask the DM if you roll a d20 for a surge"),2400);
  if(d.c=="1"){const was=st.conc;st.conc=n;toast(was&&was!=n?`Casting ${n}. ${was} ends`:`Casting ${n}. Concentrating`)}else toast(`Cast ${n}${l?" with a "+ORDN[l].replace(" level","")+" slot":""}`);save();redraw();return}
});
})();
