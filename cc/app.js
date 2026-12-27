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
const maxHP=()=>{const m=+(g()||{}).mx;return m>0?m:pf().hp};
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
const FX=`${["glow","mist","rose","dark","cold","dim","arc","dust"].map(x=>`<div class="fx ${x}"></div>`).join("")}<div class="vig"></div><div class="gzz" aria-hidden="true"><i>z</i><i>z</i><i>Z</i></div><div class="gcut" aria-hidden="true"></div>`;
function avSrc(){const a=pAv(PTY.k);if(!a)return null;const L=X.avL(X.pAvO(PTY.k),g().cz);return `img/${L&&L.s||a}.jpg`}
function port(){const s=status(),A=X.avL(X.pAvO(PTY.k),g().cz),gg=g(),bg=X.pBgOk(gg.pbg),alt=esc(pf().name)+": "+stMood(s);
 const hb=(A&&A.hb)||[140,0,280],w=(A&&A.w)||560,sty=`width:${(w*100/hb[2]).toFixed(2)}%;left:${(-hb[0]*100/hb[2]).toFixed(2)}%;top:${(-hb[1]*100/hb[2]).toFixed(2)}%`;
 const bgi=bg?`<img src="img/bg-${bg}.jpg" class="on pbgi" alt="">`:"";
 const ph=A?(A.c&&bg?`${bgi}<img src="img/${A.c}.webp" class="on phs" style="${sty}" alt="${alt}">`:`<img src="img/${A.s}.jpg" class="on phs" style="${sty}" alt="${alt}">`)+X.avLayers(A,gg.cz,"on phs",sty):`${bgi}<div class="gsil">${SIL}</div>`;
 return `<div class="av gav ${stCls(s)}"><div class="ph">${ph}</div>${FX}${X.pFxHTML(gg.pfx)}<div class="mood">${stMood(s)}</div></div>`}

// ---------- shared bits ----------
const fr=(c,body,cls="")=>`<div class="frame ${c}"><div class="fi ${cls}">${body}</div></div>`;
function hpBox(){const hp=curHP(),mx=maxHP(),pct=Math.max(0,Math.min(100,hp/mx*100)),cs=st.cond||[];
 return `<div class="hpst"><div class="sbx"><div class="hp2 hph2">${X.hpHeart(hp,mx)}${g().thp?`<i>+${g().thp} temp</i>`:""}${PTY.ro?"":`<button class="gmxb" data-gmx="1" aria-label="Change max HP">Max ✎</button>`}</div><div class="bar${pct<34?" low":""}"><div style="width:${pct}%"></div></div></div>
 <div class="sbx stb"><small class="sth">STATE</small>${cs.length?`<div class="stc">${cs.map(c=>`<button class="chip2 on" data-cond="${c}" aria-label="Remove ${c}">${c} ✕</button>`).join("")}</div>`:`<div class="stn">${st.rest?"Asleep":hp?"Normal":"Down"}</div>`}
 <select id="condSel" aria-label="Add a condition"><option value="">+ Add</option>${CONDS.filter(([c])=>!cs.includes(c)).map(([c])=>`<option value="${c}">${c}</option>`).join("")}</select></div></div>
 ${cs.length?`<div class="stdesc">${cs.map(c=>`<p><b>${c}:</b> ${(CONDS.find(x=>x[0]==c)||["",""])[1]}</p>`).join("")}</div>`:""}
 ${hp<=0?deathBox():""}
 <div class="hpc"><input id="gAmt" type="number" inputmode="numeric" min="0" placeholder="0" aria-label="Amount"><button class="jmed amed hpm hit" data-ghp="hit"><span class="pjr"><img src="img/a-skull.jpg" alt=""></span><small>Damage</small></button><button class="jmed amed hpm heal" data-ghp="heal"><span class="pjr"><img src="img/a-heart.jpg" alt=""></span><small>Heal</small></button><button class="jmed amed hpm tmp" data-ghp="tmp"><span class="pjr"><img src="img/a-ward.jpg" alt=""></span><small>Temp HP</small></button></div>`}
function deathBox(){const d=st.dsv||{s:0,f:0};const row=(k,n,lab)=>`<div class="gds"><small>${lab}</small>${[0,1,2].map(i=>`<button class="gdp ${k}${i<d[k]?" on":""}" data-gds="${k}" aria-label="${lab} ${i+1}"></button>`).join("")}</div>`;
 return `<div class="gdsb"><b>Death saves</b><p>At the start of your turn roll a d20. 10 or more is a success. 3 successes and you're stable, 3 fails and you die. A 20 brings you back with 1 HP.</p>${row("s",3,"Successes")}${row("f",3,"Fails")}</div>`}
function slotsBox(){const c=pf().cast;if(!c||!c.slots.length)return "";const used=g().sl||[];
 return `<div class="pw2 slw">${c.slots.map((n,i)=>n?`<div class="pwr">${X.slm(i+1)}<div class="pn"><b>${ORDN[i+1]}${c.pact?" (pact)":""}</b></div>${pipsRow(n,Math.min(n,used[i]||0),`data-gsl="${i}"`,"")}</div>`:"").join("")}</div><p class="slh">${c.pact?"Pact slots come back on a short rest. ":""}Tap to use or return</p>`}
const RIM={rage:"a-fist",bi:"a-voice",cd:"a-sun",ws:"a-paw",sw:"a-heart",as:"a-bolt",ind:"a-ward",sup:"a-dice",ki:"a-wind",loh:"a-heart",ds:"a-eye",sp:"a-arcane",ar:"a-hourglass",fg:"a-star",psi:"a-hammer",rep:"a-anvil",cnn:"a-fire",toc:"a-dice",pt:"a-eye",br:"a-fire",ma:"a-arcane",dint:"a-angel",wrath:"a-thunder",flare:"a-sun",wpr:"a-fist",eog:"a-skull",ebond:"a-bell",vig:"a-eye",bof:"a-anvil",blh:"a-heart",fsp:"a-fist",ash:"a-bolt",uinc:"a-wind",gm:"a-mount",wman:"a-ward",ctch:"a-sun",pa:"a-mount",sol:"a-dice",hexc:"a-skull",dool:"a-dice",fpres:"a-star",hl:"a-sun",gw:"a-cloud",tent:"a-water",aw:"a-ward",bsong:"a-voice",wsp:"a-fire",sm:"a-star",nrec:"a-hourglass",dpres:"a-fire",rev:"a-bug",ro:"a-compass",perf:"a-star",ston:"a-mount",hh:"a-heart",crev:"a-angel",sface:"a-ward",fury:"a-fist",jaws:"a-paw",roar:"a-voice",shift:"a-paw",fag:"a-wind",gcow:"a-voice",dcry:"a-voice",hstep:"a-cloud",mma:"a-arcane",mad:"a-dice",ftm:"a-cloud",stinv:"a-cloud",mi:"a-arcane",chef:"a-fire",tdt:"a-eye",ai:"a-anvil",rq:"a-skull",fey:"a-star",re:"a-fist",luck:"a-dice"};
const pmed=(k,n)=>`<button class="pmed" data-pwi="${k}" data-im="${RIM[k]||"a-star"}" aria-label="About ${esc(n||"")}"><img src="img/${RIM[k]||"a-star"}.jpg" alt=""></button>`;
function resRow(r){const u=st.gres[r.k]||0,rs=r.rest=="S"?"short rest":"long rest",x=r.x?`<small class="pwx">${esc(r.x)}</small>`:"";
 if(r.pool)return `<div class="pwr pool">${pmed(r.k,r.n)}<div class="pn"><b>${esc(r.n)}</b><small>${r.max-u} of ${r.max} left</small></div><div class="gpool"><button class="btn" data-gpool="${r.k}" data-d="1">−1</button><button class="btn" data-gpool="${r.k}" data-d="5">−5</button><button class="btn" data-gpool="${r.k}" data-d="0">Refill</button></div></div>`;
 return `<div class="pwr">${pmed(r.k,r.n)}<div class="pn"><b>${esc(r.n)}</b></div>${pipsRow(Math.min(r.max,20),Math.min(u,r.max),`data-gres="${r.k}"`,"cd")}</div>`}
function powers(){const R=pf().res;
 return R.length?`<div class="pw2">${R.map(resRow).join("")}</div>`:`<p class="note">No limited powers to track at this level.</p>`}
function styleBox(){const gg=g(),bg=X.pBgOk(gg.pbg),fx=X.pFxOk(gg.pfx)||"none";
 return `<div class="lab2">Background</div><div class="pbgg">${X.PBG.map(([k,n])=>`<button class="pbgt${bg==k?" on":""}" data-gbg="${k}" aria-label="${n}"><img src="img/bg-${k}.jpg" alt=""><small>${n}</small></button>`).join("")}</div>${bg?`<button class="btn sddm" data-gbg="">No background</button>`:""}
 <div class="lab2">Effect</div><div class="pfxg">${X.PFX.map(([k,n])=>`<button class="chip2${fx==k?" on":""}" data-gfx="${k}">${n}</button>`).join("")}</div><p class="note">Your party card shows the same look.</p>`}
function restBox(){return `${X.hdRow()}<div class="amedrow"><button class="jmed amed" data-grest="S"><span class="pjr"><img src="img/a-hourglass.jpg" alt=""></span><small>Short rest</small></button><button class="jmed amed" data-grest="L"><span class="pjr"><img src="img/i-bed.jpg" alt=""></span><small>Long rest</small></button></div>`}
function sleepBanner(){return st.rest?`<div class="frame dkP gslp"><div class="fi"><div class="gzzb">💤</div><div><b>Asleep: long rest</b><small>The party sees you sleeping. Wake up when the rest is over to get everything back.</small></div><button class="btn pri" data-gwake="1">Wake up</button></div></div>`:""}
const feat=(n,src,x,ch)=>`<details class="cc-d gfd"><summary><b>${esc(n)}</b><small>${esc(src||"")}</small></summary><p>${esc(x||"")}</p>${ch&&ch.length?`<p><b>Chosen:</b> ${esc(ch.join(", "))}</p>`:""}</details>`;

// ---------- Sheet ----------
// Rows for "Trained in": the class list mixes armour, weapons and tools, so sort each into its own row
function trained(p){const G={Armour:[],Weapons:[],Tools:[]};
 for(const x of p.pr){const n=x.replace(/^(\w+), (\w+)$/,"$2 $1").replace(/armor/i,"armour").toLowerCase().replace(/^./,c=>c.toUpperCase());
  G[/armour|shield/i.test(n)?"Armour":/tools|kit|supplies|instrument/i.test(n)?"Tools":"Weapons"].push(n)}
 return [["Armour",G.Armour],["Weapons",G.Weapons],...(G.Tools.length?[["Tools",G.Tools]]:[]),["Saves",p.sv.map(a=>a+" "+sg(p.saves[a]))],["Skills",p.skills.filter(s=>s.p).map(s=>s.n+(s.e?" ★":""))],["Languages",p.langs.length?p.langs:["Common"]],["Proficiency",[sg(p.P)]]]}
function sheet(){const p=pf(),c=p.cast;
 const stats=[[null,"AC"],[p.speed+" ft","Speed"],[sg(p.init),"Init"],c?["DC "+c.dc,"Save DC"]:[sg(p.P),"Prof"],c?[sg(c.atk),"Spell atk"]:[p.passive,"Passive"]];
 return `${sleepBanner()}<div class="frame dkW"><div class="fi hero2">
  <div class="port gport">${port()}</div>
  <div class="who whi"><dl class="wfx">${[["Race",p.race],["Class",p.cls],["Subclass",p.scl],["Background",(p.bg||{}).n]].filter(x=>x[1]).map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl><button class="lvrow" data-gedit="1" aria-label="Level ${p.L}. Tap to change your build"><span class="lvm2"><img src="img/a-star.jpg" alt=""><b class="lvn">${p.L}</b></span><span class="lvt"><b>Level ${p.L}</b><small>Tap to level up</small></span></button></div>
  <div class="stats">${stats.map(([v,k])=>k=="AC"?`<div><button class="gacb" data-acinfo="1" aria-label="Armour class, tap for details"><b>${acNow().ac}</b><span>AC</span></button></div>`:`<div><b>${v}</b><span>${k}</span></div>`).join("")}</div>
 </div></div>
 ${fr("dkS",hpBox())}
 ${(m=>m?`<h2 class="turnh mgh2">✦ Magic you're wearing</h2><div class="frame dkG mgf"><div class="fi">${m}</div></div>`:"")(magicList())}
 <h2 class="turnh abh">Ability scores</h2>
 ${fr("dkP",`<div class="abil2">${ABL.map((k,i)=>`<button class="abt${p.sv.includes(k)?" sv":""}" data-gab="${k}" aria-label="${ABF[k]} ${p.S[k]}"><small>${k}</small><b>${p.S[k]}</b><em>${sg(p.M[k])}</em><span>save ${sg(p.saves[k])}${p.sv.includes(k)?" ●":""}</span></button>`).join("")}</div><p class="note">Big number = score. The badge is what you add to a d20. Tap one for details. ● = trained save.</p>`)}
 <button class="bgb dkS svbtn" data-gt="save"><img src="img/a-ward.jpg" alt=""><span>Saving throw<small>The DM asks you to save? Tap here.</small></span></button>
 ${X.sdd("tr","d-profs","Trained in","Armour, weapons, saves, skills and languages","dkP",`<dl class="trn">${trained(p).map(([k,v])=>`<dt>${k}</dt><dd>${v.map(x=>`<span>${esc(x)}</span>`).join(", ")||"None"}</dd>`).join("")}</dl>`)}
 ${c&&c.slots.length?X.sdd("sl","a-arcane","Spell slots",`${c.slots.reduce((a,n,i)=>a+Math.max(0,n-((g().sl||[])[i]||0)),0)} slots left${c.pact?" · back on a short rest":" today"}`,"dkR",slotsBox()):""}
 ${X.sdd("pw","a-bolt","Powers",p.res.length?p.res.map(r=>r.n).join(", "):"Nothing to track yet","dkG",powers())}
 ${PTY.ro?"":X.sdd("rs","i-bed","Rest","Short rest or long rest","dkP",`<div class="grest">${restBox()}</div>`)}
 ${PTY.ro?"":X.sdd("look","a-eye","Portrait style","Pick your background and effect","dkW",styleBox())}
 ${X.sdd("ft","d-rules","Features","Class, race and feat abilities","dkW",p.notes.map(([n,x])=>feat(n,"In combat",x)).join("")+p.feat.map(f=>feat(f.n,(f.src||"")+(f.lv?" · level "+f.lv:""),f.x,f.ch)).join("")+p.fl.map(f=>feat(f.n,"Feat",f.x)).join("")+(p.traits||[]).map(t=>feat(t.n,t.src,t.x)).join(""))}
 ${PTY.ro?"":`<div class="amedrow"><button class="jmed amed" data-gedit="1"><span class="pjr"><img src="img/i-scroll.jpg" alt=""></span><small>Change build</small></button></div>`}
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
 return `${sleepBanner()}${gFightBox()}
 ${specials()}
 <h2 class="turnh">Attacks</h2>${fr("dkR",`<p class="note">Tap a number to roll it, or roll your own dice.</p>${wRows()}`)}
 ${c?`<h2 class="turnh">Magic</h2>${fr("dkP",`<div class="gmg"><div><small>Spell save DC</small><b>${c.dc}</b></div><div><small>Spell attack</small><b>${sg(c.atk)}</b></div><div><small>Uses</small><b>${c.abn}</b></div></div>${can.length?`<div class="gcan">${can.map(s=>`<a href="#spells" class="chip2">${esc(s.n)}</a>`).join("")}</div>`:""}${slotsBox()}<div class="amedrow"><a class="jmed amed" href="#spells"><span class="pjr"><img src="img/a-arcane.jpg" alt=""></span><small>Cast a spell</small></a></div>`)}`:""}
 ${p.notes.length?`<h2 class="turnh">Remember</h2>${fr("dkW",`<ul class="perk">${p.notes.map(([n,x])=>`<li><b>${esc(n)}</b><span>${esc(x)}</span></li>`).join("")}</ul>`)}`:""}
 <h2 class="turnh">Powers</h2>${fr("dkG",powers())}
 ${(m=>m?`<h2 class="turnh mgh2">✦ Your magic gear</h2><div class="frame dkG mgf"><div class="fi">${m}</div></div>`:"")(magicList(1))}
 <h2 class="turnh">Saving throws</h2>${fr("dkS",`<div class="gsv">${ABL.map(k=>`<button class="gdie${p.sv.includes(k)?" on":""}" data-groll="1d20${sg(p.saves[k])}" data-gwhat="${ABF[k]} save"><b>${sg(p.saves[k])}</b><small>${k}${p.sv.includes(k)?" ●":""}</small></button>`).join("")}</div>`)}`}

// ---------- Spells ----------
// the same card decks Dimtor has, for every created character
const GTH={fire:"fire",boom:"fire",meteor:"fire",ice:"ice",bolt:"bolt",thun:"thunder",holy:"sun",heal:"heart",doom:"skull",vile:"bug",mind:"eye",arc:"arcane",web:"paw",water:"water",wind:"wind",shade:"blind",ward:"ward",call:"angel",port:"compass",time:"hourglass",rock:"mount"},GDI=["d-cant","d-l1","d-l2","d-l3","d-l4","d-l5"];
function gSlots(s){const c=pf().cast,used=g().sl||[],o=[];if(c)c.slots.forEach((n,i)=>{if(i+1>=s.l&&(used[i]||0)<n)o.push(i+1)});return o}
function gDeck(k){const p=pf(),c=p.cast,rac=k=="r",l=+k,L=rac?p.rs:c?c.list.filter(s=>s.l==l):[];if(!L.length)return null;const n=l&&c?c.slots[l-1]||0:0,u=Math.min(n,(g().sl||[])[l-1]||0);
 const med=(s,v,t)=>`<button class="jmed amed${v?" sm":" act"}" data-gcast="${esc(s.n)}" data-lv="${v}"><span class="pjr"><img src="img/a-arcane.jpg" alt="">${v?`<i>${v}</i>`:""}</span><small>${t}</small></button>`;
 return {title:rac?"From your race":ORDN[l],cls:"lv"+(rac?0:l),im:GDI[rac?0:Math.min(5,l)],sub:rac?"<span>Once per long rest, no slot needed</span>":l?(n?`<div class="mini">${Array.from({length:n},(_,i)=>`<i class="${i<u?"used":""}"></i>`).join("")}</div><span>${n-u} of ${n} slots left</span>`:""):"<span>Cantrips are free. Cast them as often as you like.</span>",
  cards:L.map(s=>{const m=(window.SPM||{})[s.n]||{},best=(o,x)=>{const q=Object.keys(o||{}).map(Number).filter(z=>z<=x).sort((a,z)=>z-a)[0];return q!=null?o[q]:""},dm=m.cl?best(m.cl,p.L):best(m.sl,s.l),hl=best(m.hl,s.l),b=[];if(dm)b.push([dm,m.dt||"damage"]);if(hl)b.push([hl,"healing"]);
   const fr=gSlots(s),foot=PTY.ro||rac?"":!s.l?med(s,0,"Cast (free)"):fr.length?`<div class="gcl"><small>Cast with a slot:</small>${fr.slice(0,5).map(v=>med(s,v,"Lvl "+v)).join("")}</div>`:`<p class="note">No slots left. Rest to get them back.</p>`;
   return {sp:1,s:s.s,cls:"lv"+(rac?0:s.l),gem:s.l||"C",t:esc(s.n),th:GTH[X.cfLook({n:s.n,s:s.s})]||"arcane",b,type:esc([s.l?ORDN[s.l]:"Cantrip",s.s,s.c?"Concentration":"",s.rt?"Ritual":""].filter(Boolean).join(" · ")),p:esc(s.x||""),f1:esc([s.t,s.r].filter(Boolean).join(" · ")),f2:esc(s.d||""),sv:c&&m.sv?`<div class="svb"><div class="svh">They roll a <b>${m.sv} save</b> · DC ${c.dc}</div></div>`:"",foot}})}}
const gFlick=(k,n)=>`<button class="jbar flgo" data-open="g${k}">Flick through ${n>1?`the ${n} cards`:"the card"}</button>`;
function spells(){const p=pf(),c=p.cast,used=g().sl||[];
 if(!c&&!p.rs.length)return `<section style="margin-top:6px"><h2>Spells</h2>${fr("dkP",`<p class="note">${esc(p.cls)}s don't cast spells at level ${p.L}. Your power is in your attacks and your <a href="#battle">Battle</a> powers.</p>`)}</section>`;
 const free=l=>{if(!c)return [];const o=[];c.slots.forEach((n,i)=>{if(i+1>=l&&(used[i]||0)<n)o.push(i+1)});return o};
 const card=(s,rac)=>{const lv=free(s.l);const conc=s.c?`<span class="gtag">Concentration</span>`:"",rit=s.rt?`<span class="gtag">Ritual</span>`:"";
  return `<details class="gsp lv${Math.min(5,s.l)}"><summary><span class="lgem lv${Math.min(5,Math.max(1,s.l))}">${s.l||"C"}</span><span><b>${esc(s.n)}</b><small>${esc([s.t,s.r,s.d].filter(Boolean).join(" · "))}</small></span>${s.al?`<i class="gal">always</i>`:""}</summary>
  <div class="gspb">${conc}${rit}${s.s?`<span class="gtag">${esc(s.s)}</span>`:""}<p>${esc(s.x||"")}</p>${rac?`<p class="note">From your race: once per long rest, no slot needed.</p>`:""}
  ${PTY.ro||rac?"":s.l==0?`<div class="amedrow"><button class="jmed amed" data-gcast="${esc(s.n)}" data-lv="0" data-c="${s.c?1:0}"><span class="pjr"><img src="img/a-arcane.jpg" alt=""></span><small>Cast (free)</small></button></div>`:lv.length?`<div class="gcl"><small>Cast with a slot:</small>${lv.map(l=>`<button class="jmed amed sm${l==s.l?" on":""}" data-gcast="${esc(s.n)}" data-lv="${l}" data-c="${s.c?1:0}"><span class="pjr"><img src="img/a-arcane.jpg" alt=""><i>${l}</i></span><small>Lvl ${l}</small></button>`).join("")}</div>`:`<p class="note">No ${ORDN[s.l]} slots left. Rest to get them back.</p>`}</div></details>`};
 let h=`<section style="margin-top:6px"><h2>Spells</h2>`;
 if(c){h+=fr("dkR",`<div class="gmg"><div><small>Save DC</small><b>${c.dc}</b></div><div><small>Spell attack</small><b>${sg(c.atk)}</b></div><div><small>Ability</small><b>${c.abn}</b></div></div>${slotsBox()}${st.conc?`<div class="bchips"><span>Concentrating: ${esc(st.conc)}</span></div>`:""}`);
  const grp={};for(const s of c.list)(grp[s.l]=grp[s.l]||[]).push(s);
  for(const l of Object.keys(grp).sort((a,z)=>a-z))h+=`<h2 class="turnh">${ORDN[l]}</h2>${gFlick(l,grp[l].length)}<div class="gspl">${grp[l].map(s=>card(s)).join("")}</div>`;
  if(c.book)h+=`<p class="note">In your spellbook: ${esc(c.book.map(s=>s.n).join(", "))}. Change what's prepared with <b>Change your build</b> on the Sheet.</p>`;
  else if(c.prep)h+=`<p class="note">You can swap prepared spells after a long rest with <b>Change your build</b> on the Sheet.</p>`}
 if(p.rs.length)h+=`<h2 class="turnh">From your race</h2>${gFlick("r",p.rs.length)}<div class="gspl">${p.rs.map(s=>card(s,1)).join("")}</div>`;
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
 const A=X.avL(X.pAvO(PTY.k),g().cz),bg=X.pBgOk(g().pbg);return dollWrap(src?(A&&A.c&&bg?`<img src="img/bg-${bg}.jpg" alt="" class="doll"><img src="img/${A.c}.webp" alt="" class="doll dcut">`:`<img src="${src}" alt="" class="doll">`)+`${A?X.avLayers(A,g().cz,"czly"):""}`:`<div class="doll gsil">${SIL}</div>`).replace(/aria-label="Dimtor"/,`aria-label="${esc(pf().name)}"`)}
function gEquip(){const A=X.pAvO(PTY.k);return X.equip0().replace(/<div class="czb">[\s\S]*?<\/button><\/div>/,A&&A.cz&&!PTY.ro?`<div class="czb"><button class="jmed amed" data-gczo="1"><span class="pjr"><img src="img/a-arcane.jpg" alt=""></span><small>Customise</small></button></div>`:"").replace(/<div class="colr">[\s\S]*?<\/div><\/div>/,"").replace(/<p class="colh">Wear plate[^<]*<\/p>/,"")}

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
// ---------- Guided turn (like Dimtor's Battle) ----------
const GT=()=>st.gbt||(st.gbt={on:0,r:1,init:null});
const GSTEPS=[["MOVE","i-boot"],["ACTION","i-axe"],["BONUS","a-bolt"],["EXTRA","a-star"]];
const gsk=i=>`Step ${i+1} of 4 · Round ${GT().r}`;
const gmark=i=>{const b=GT();b.done=b.done||{};b.done[i]=1;save()};
const GSTN=["Move","Action","Bonus action"];
function gLk(i){const b=GT();if(!(b.done&&b.done[i]))return 0;const f=[gMove,gAction,gBonus,gExtra];let j=i+1;while(j<3&&b.done[j])j++;
 X.bshow({k:gsk(i),ic:"ward",c:"dkS",t:`${GSTN[i]} used`,p:`Your ${GSTN[i].toLowerCase()} is locked in for this round. You get a new one on your next turn.`,b:[[["","Next: action","Next: bonus action","Next: extras"][j],"pri",f[j]]]});return 1}
const resL=k=>{const r=pf().res.find(x=>x.k==k);return r?Math.max(0,r.max-(st.gres[k]||0)):0};
const resUse=(k,n=1)=>{st.gres[k]=(st.gres[k]||0)+n;save()};
function nAtk(){const b=st.gen.b,L=b.level,c=b.cls,s=b.scl;if(c=="fighter")return L>=20?4:L>=11?3:L>=5?2:1;
 if(["barbarian","paladin","ranger","monk"].includes(c)&&L>=5)return 2;if(c=="bard"&&["valor","swords"].includes(s)&&L>=6)return 2;if(c=="wizard"&&s=="bladesinging"&&L>=6)return 2;if(c=="artificer"&&["battle-smith","armorer"].includes(s)&&L>=5)return 2;if(c=="warlock"&&(st.gen.b.ch||{}).pact=="blade"&&L>=5)return 2;return 1}
function gWeapons(){const p=pf(),b=st.gen.b,o=[],seen=new Set();
 // "Vorpal sword" or "Sword of life stealing" doesn't name its weapon, so look up what it is made from
 const mk=n=>{const w=CC.weapon(b,n);if(w)return w;const m=X.wBase&&X.wBase(n);if(!m)return null;const v=CC.weapon(b,m.base+(m.b?" +"+m.b:""));return v?Object.assign(v,{n,mb:m.b||0}):null};
 const add=it=>{const w=mk(it.name);if(w&&!seen.has(w.n)){seen.add(w.n);o.push(w)}};
 for(const k of["main","off"]){const it=itm(st.eq[k]);if(it)add(it)}for(const it of st.items)if(it.slot=="main"||it.slot=="off")add(it);
 if(b.scl=="soulknife"&&b.level>=3){const m=Math.max(p.M.STR,p.M.DEX);o.unshift({n:"Psychic Blade",hit:p.P+m,dmg:"1d6"+sg(m),dt:"psychic",props:["Finesse","Thrown"],rng:0,psy:1})}
 o.push({n:"Unarmed strike",hit:p.ua.hit,dmg:p.ua.dmg,dt:p.ua.dt,props:[]});return o}
const crit=d=>String(d).replace(/(\d+)d(\d+)/g,(m,a,x)=>(2*a)+"d"+x);
function slotsFree(l){const c=pf().cast;if(!c)return [];const u=g().sl||[];const o=[];c.slots.forEach((n,i)=>{if(i+1>=Math.max(1,l)&&(u[i]||0)<n)o.push(i+1)});return o}
function gMove(){X.bfMove()}
function gAction(){if(gLk(1))return;const p=pf(),c=p.cast,b=GT(),o=[];const na=nAtk();
 o.push([`<span>⚔</span> Attack <small>${na>1?na+" attacks with one Action":"one weapon attack"}</small>`,"pri",()=>{if(!b.akS){b.akS=1;b.ak=na;save()}gAtkPick(1)}]);
 if(c&&c.list.some(s=>/action/i.test(s.t)&&!/bonus/i.test(s.t)))o.push(["<span>⚡</span> Cast a spell","pri",()=>gSpells("A")]);
 const rp=p.rs.filter(s=>/action/i.test(s.t||"1 action")&&!/bonus/i.test(s.t||""));if(rp.length&&!c)o.push(["<span>⚡</span> Use a racial spell","",()=>gSpells("A")]);
 for(const r of p.res){if(["rage","ki","sp","psi","bi","sup","loh"].includes(r.k))continue;const l=r.pool?r.max-(st.gres[r.k]||0):resL(r.k);if(l>0)o.push([`<span>💖</span> ${esc(r.n)} <small>${l} left</small>`,"",()=>X.bshow({k:gsk(1),ic:"star",c:"dkG",t:esc(r.n),p:esc(r.x||"")+"<div class='eg'>Check the Battle tab's Class specials for the details.</div>",b:[[`Use it <small>${r.pool?"take 1 from the pool":"1 use"}</small>`,"pri",()=>{resUse(r.k);gmark(1);toast(r.n+" used");gBonus()}]],foot:[["← Back","ghost",gAction]]})])}
 if(p.res.some(r=>r.k=="loh")&&resL("loh")>0)o.push([`<span>💖</span> Lay on Hands <small>${resL("loh")} HP in the pool</small>`,"",()=>X.bshow({k:gsk(1),ic:"heart",c:"dkS",t:"Lay on Hands",p:"Touch a creature and give it HP from your pool, or spend 5 to cure a disease or poison.",extra:`<input id="gLoh" class="bin" type="number" inputmode="numeric" min="1" placeholder="HP" aria-label="HP to give">`,b:[["Heal","pri",()=>{const a=Math.min(resL("loh"),Math.abs(parseInt($("#gLoh").value,10)||0));if(!a)return toast("Type an amount first");resUse("loh",a);gmark(1);toast(`Healed ${a} HP`);gBonus()}]],foot:[["← Back","ghost",gAction]]})]);
 o.push(["<span>💪</span> Shove or Grapple <small>Athletics, replaces one attack</small>","",gShove]);
 o.push(["<span>🛡</span> Something else <small>Dodge, Dash, Help, Hide…</small>","",gOther]);
 X.bshow({k:gsk(1),ic:"axe",c:"dkG",t:"ACTION",p:"Pick one thing to do.",b:o,foot:[["← Back","ghost",gMove],["Skip action","ghost",()=>{gmark(1);gBonus()}]]})}
function gAtkPick(main){const b=GT(),W=gWeapons();
 X.bshow({k:gsk(main?1:2),ic:"axe",c:"dkG",t:main?(b.ak>1?`Attack ${nAtk()-b.ak+1} of ${nAtk()}`:"Attack"):"Bonus attack",p:"Which weapon?",b:W.map(w=>[`<span>${w.psy?"🗡":"⚔"}</span> ${esc(w.n)} <small>${sg(w.hit)} to hit · ${esc(w.dmg)} ${esc(w.dt)}</small>`,w.psy?"pri":"",()=>gHit(w,main)]),foot:[["← Back","ghost",main?gAction:gBonus]]})}
function gHit(w,main){if(X.rlGo){const b=GT();return X.rlGo({t:"at",wn:w.n,cb:{miss:()=>gAfter(w,main,"",1),done:(d,at)=>{if(d.sn)b.sa=1;if(d.sml){const sl=g().sl||(g().sl=[]);sl[d.sml-1]=(sl[d.sml-1]||0)+1}if(w.psy&&b.psy2==null)b.psy2=1;save();
  X.bshow({k:gsk(main?1:2),ic:"axe",c:"dkG",t:at&&at.h=="crit"?"Critical hit!":"Hit!",p:`You dealt <b>${d.v} damage</b>${at&&at.tg?` to <b>${esc(at.tg)}</b>`:""}.<div class="eg">Tell the DM. It's in your roll history.</div>${w.psy?`<div class="eg">The blade vanishes after the hit. You can throw a second one as a bonus action.</div>`:""}`,b:[[gNextL(main),"pri",()=>gAfter(w,main,"",0,1)]]})}}})}
 X.bshow({k:gsk(main?1:2),die:"spin",c:"dkG",t:"Roll to hit",p:`Roll <b>d20 ${sg(w.hit)}</b>${w.n=="Psychic Blade"?"":""}.<br>Did you beat their AC?`,grid:1,
 b:[["HIT","hit",()=>gDmg(w,0,main)],["MISS","miss",()=>gAfter(w,main,`<div class="eg">No damage this time.</div>`,1)],["NAT 20!","crit",()=>gDmg(w,1,main)]],foot:[["← Back","ghost",()=>gAtkPick(main)]]})}
function gDmg(w,cr,main){const p=pf(),bb=st.gen.b,b=GT();let d=cr?crit(w.dmg):w.dmg;let x=[];
 if(w.psy&&b.psy2==null)b.psy2=1;
 if(st.rg&&!w.rng&&!w.psy&&((w.props||[]).indexOf("Finesse")<0||p.M.STR>=p.M.DEX)){const n=(p.notes.find(n=>n[0]=="Rage damage")||[0,"+2"])[1].match(/\+\d+/);if(n)x.push(`<b>${n[0]}</b> rage damage (STR attack)`)}
 const o=[];
 if(bb.cls=="rogue"&&!b.sa&&(w.rng||w.psy||(w.props||[]).includes("Finesse"))){const sd=Math.ceil(bb.level/2);o.push([`Add Sneak Attack <small>+${cr?2*sd:sd}d6 · advantage, or a friend next to them</small>`,"gold",()=>{b.sa=1;save();X.bshow({k:gsk(main?1:2),ic:"axe",c:"dkG",t:"Sneak Attack!",p:`Roll <b>${d} ${esc(w.dt)}</b> + <b>${cr?2*sd:sd}d6</b> sneak attack.`,b:[[gNextL(main),"pri",()=>gAfter(w,main,"",0,1)]]})}])}
 if(bb.cls=="paladin"&&bb.level>=2&&!w.rng){const fs=slotsFree(1);if(fs.length)o.push([`Divine Smite <small>spend a slot: +2d8 radiant (more with higher slots)</small>`,"gold",()=>X.bshow({k:gsk(1),ic:"sun",c:"dkW",t:"Divine Smite",p:"Which slot?",b:fs.map(l=>[`<span class="lgem lv${Math.min(5,l)}">${l}</span>Level ${l} slot <small>+${Math.min(5,l+1)*(cr?2:1)}d8 radiant</small>`,"sp",()=>{const sl=g().sl||(g().sl=[]);sl[l-1]=(sl[l-1]||0)+1;save();X.bshow({k:gsk(1),ic:"sun",c:"dkW",t:"Smite!",p:`Roll <b>${d} ${esc(w.dt)}</b> + <b>${Math.min(5,l+1)*(cr?2:1)}d8 radiant</b>.<div class='eg'>+1d8 more against undead or fiends.</div>`,b:[[gNextL(main),"pri",()=>gAfter(w,main,"",0,1)]]})}])})])}
 o.push([gNextL(main),"pri",()=>gAfter(w,main,"",0,1)]);
 X.bshow({k:gsk(main?1:2),ic:"axe",c:"dkG",t:cr?"Critical hit!":"Hit!",p:`Roll <b>${esc(d)} ${esc(w.dt)}</b>${x.length?"<br>+ "+x.join("<br>+ "):""}${cr?`<div class="eg">Critical hit! Dice are doubled.</div>`:""}${w.psy?`<div class="eg">The blade vanishes after the hit. You can throw a second one as a bonus action.</div>`:""}`,b:o})}
function gNextL(main){const b=GT();return main&&b.ak>1?"Next attack":main?"Next: bonus action":"Next: extras"}
function gAfter(w,main,msg,miss,skip){const b=GT();const go=()=>{if(main&&b.ak>1){b.ak--;save();gAtkPick(1)}else if(main){gmark(1);gBonus()}else{gmark(2);gExtra()}};
 if(skip||!miss)return go();X.bshow({k:gsk(main?1:2),die:1,dv:"✕",c:"dkR",t:"Missed",p:"No damage this time.",b:[[gNextL(main),"pri",go]]})}
function gShove(){const p=pf();if(X.rlGo){const ok=()=>X.bshow({k:gsk(1),ic:"fist",c:"dkG",t:"You won!",p:"Pick one:",b:[["Knock them prone <small>attacks on them get advantage</small>","pri",()=>{toast("Knocked prone");gAfter(null,1,"",0,1)}],["Push them 5 ft away","",()=>{toast("Pushed 5 ft");gAfter(null,1,"",0,1)}],["Grapple <small>their speed is 0</small>","",()=>{toast("Grappled");gAfter(null,1,"",0,1)}]]});return X.rlGo({t:"cn",w:"Athletics",n:"Shove or grapple",cb:{won:ok,lost:()=>gAfter(null,1,"",1)}})}X.bshow({k:gsk(1),die:"spin",c:"dkG",t:"Shove or Grapple",p:`Roll <b>Athletics d20 ${sg((p.skills.find(s=>s.k=="athletics")||{bon:p.M.STR}).bon)}</b>. They roll Athletics or Acrobatics.<div class='eg'>They can be at most one size bigger than you. Grapple needs a free hand.</div>Did you win?`,grid:1,
 b:[["WON","hit",()=>X.bshow({k:gsk(1),ic:"fist",c:"dkG",t:"You won!",p:"Pick one:",b:[["Knock them prone <small>attacks on them get advantage</small>","pri",()=>{toast("Knocked prone");gAfter(null,1,"",0,1)}],["Push them 5 ft away","",()=>{toast("Pushed 5 ft");gAfter(null,1,"",0,1)}],["Grapple <small>their speed is 0</small>","",()=>{toast("Grappled");gAfter(null,1,"",0,1)}]]})],["LOST","miss",()=>gAfter(null,1,"",1)]],foot:[["← Back","ghost",gAction]]})}
function gOther(){const A=[["Dodge","Attacks on you have disadvantage until your next turn."],["Dash","Move again, up to your speed."],["Disengage","Move away without getting hit as you leave."],["Help","An ally gets advantage on their next attack or check."],["Hide","Roll Stealth to hide."],["Use an object","Drink a potion, pull a lever, light a torch."]];
 X.bshow({k:gsk(1),ic:"shield",c:"dkG",t:"Something else",b:A.map(([n,d])=>[`${n} <small>${d}</small>`,"",()=>{gmark(1);if(n=="Dash")return X.bfDash();toast(n);gBonus()}]),foot:[["← Back","ghost",gAction]]})}
function gSpells(kind){const p=pf(),c=p.cast,b=GT(),bon=kind=="B";
 const isB=s=>/bonus/i.test(s.t||""),isA=s=>/action/i.test(s.t||"1 action")&&!isB(s)&&!/reaction/i.test(s.t||"");
 const L=[...(c?c.list:[]),...p.rs.map(s=>Object.assign({rac:1},s))].filter(s=>bon?isB(s):isA(s)).sort((a,z)=>a.l-z.l||a.n.localeCompare(z.n));
 const two=X.hrOn&&X.hrOn("sp"),lim=!bon&&b.bs&&!two,lim2=bon&&b.ls&&!two;
 X.bshow({k:gsk(bon?2:1),ic:"bolt",c:"dkW",t:bon?"Bonus spell":"Cast a spell",p:lim?"You cast a bonus-action spell, so only cantrips now.":lim2?"You cast a levelled spell, so no bonus spells this turn.":L.length?"":"No spells for this.",
  b:L.map(s=>{const fr=s.rac||!s.l?1:slotsFree(s.l).length;const no=!fr||(s.l&&!s.rac&&(lim||lim2));return [`<span class="lgem lv${Math.min(5,s.l)}">${s.l||"C"}</span>${esc(s.n)} <small>${s.rac?"racial · free":s.l?`${slotsFree(s.l).length?"slot free":"no slots left"}`:"free"}${s.c?" · Conc":""}</small>`,"sp",()=>gPeek(s,kind),no]}),foot:[["← Back","ghost",bon?gBonus:gAction]]})}
// attack / save / damage / healing dice for a spell (SRD table window.SPM); null if unknown
function gSpellMech(s,l){const m=(window.SPM||{})[s.n];if(!m)return null;const p=pf(),c=p.cast||{},L=(st.gen.b||{}).level||1,mod=c.ab?p.M[c.ab]:0;
 const pick=(o,k)=>{let v=null;for(const x of Object.keys(o).map(Number).sort((a,b)=>a-b))if(x<=k)v=o[x];return v};
 let dice=m.cl?pick(m.cl,L):m.sl?pick(m.sl,Math.max(l||s.l,s.l)):null,heal=m.hl?pick(m.hl,Math.max(l||s.l,s.l)):null;
 if(heal)return {kind:"heal",dice:heal.replace(/MOD/,String(mod)),fl:"Spell modifier"};
 if(m.a)return {kind:"atk",dice:dice&&dice.replace(/MOD/,String(mod)),dt:m.dt||"",fx:dice?"":esc(s.x||""),rays:m.ry?pick(m.ry,m.cl?L:Math.max(l||s.l,s.l)):1};
 if(m.sv)return {kind:"save",dice,dt:m.dt||"",sv:m.sv,dc:c.dc,half:!!m.h,fx:esc(s.x||"")};
 if(dice)return {kind:"dmg",dice,dt:m.dt||""};return null}
function gPeek(s,kind){const c=pf().cast,bon=kind=="B";const fs=s.rac||!s.l?[]:slotsFree(s.l);
 const info=`<div class="pkm">${s.l?ORDN[s.l]+" spell":"Cantrip"} · ${esc([s.t,s.r,s.d].filter(Boolean).join(" · "))}</div>${esc(s.x||"")}${c?`<div class="eg">Save DC <b>${c.dc}</b> · spell attack <b>${sg(c.atk)}</b></div>`:""}${s.c&&st.conc&&st.conc!=s.n?`<div class="eg">This ends ${esc(st.conc)}.</div>`:""}`;
 const cast=l=>{const b=GT();if(l){const sl=g().sl||(g().sl=[]);sl[l-1]=(sl[l-1]||0)+1;if(bon)b.bs=1;else b.ls=1}if(s.c){if(st.conc&&st.conc!=s.n)toast(st.conc+" ends");st.conc=s.n}gmark(bon?2:1);save();
  if(st.gen.b.scl=="wild-magic"&&s.l&&!s.rac)toast("Wild Magic: the DM may ask you to roll a d20");
  X.bfCast({n:s.n,l:s.l?l||s.l:0,s:s.s},()=>{const F={show:X.bshow,k:gsk(bon?2:1),nl:bon?"Next: extras":"Next: bonus action",next:bon?gExtra:gBonus};const sm=gSpellMech(s,l);
  if(sm&&X.rlSpell)return X.rlSpell(Object.assign(sm,{n:s.n,F,note:l&&l>s.l?`Cast with a level ${l} slot.`:""}));
  X.bshow({k:gsk(bon?2:1),ic:"bolt",c:"dkW",t:"Cast "+esc(s.n),p:`If it needs a save, they roll against <b>DC ${c?c.dc:"?"}</b>. If it's a spell attack, roll <b>d20 ${c?sg(c.atk):""}</b>.${l?`<div class="eg">Used a level ${l} slot.</div>`:""}`,b:[[bon?"Next: extras":"Next: bonus action","pri",bon?gExtra:gBonus]]})})};
 X.bshow({k:gsk(bon?2:1),ic:"bolt",c:"lv"+Math.min(5,s.l),t:esc(s.n),p:info,b:fs.length?fs.map(l=>[`Cast it <small>level ${l} slot${l>s.l?" (upcast)":""}</small>`,"pri",()=>cast(l)]):[["Cast it <small>free</small>","pri",()=>cast(0)]],foot:[["← Back","ghost",()=>gSpells(kind)]]})}
function gBonus(){if(gLk(2))return;const p=pf(),bb=st.gen.b,b=GT(),o=[],L=bb.level,c=bb.cls;
 if(bb.scl=="soulknife"&&L>=3)o.push(["<span>🗡</span> Second psychic blade <small>1d4"+sg(Math.max(p.M.STR,p.M.DEX))+" psychic</small>","pri",()=>gHit({n:"Second blade",hit:p.P+Math.max(p.M.STR,p.M.DEX),dmg:"1d4"+sg(Math.max(p.M.STR,p.M.DEX)),dt:"psychic",props:["Finesse"],psy:1},0)]);
 for(const [k,n] of [["rq","Blessing of the Raven Queen"],["fey","Fey Step"]])if(p.res.some(r=>r.k==k)&&resL(k))o.push([`<span>✨</span> ${n} <small>teleport up to 30 ft${k=="rq"&&L>=3?", resist all damage until your next turn":""}</small>`,"pri",()=>{resUse(k);toast(n);gmark(2);gExtra()}]);
 if(resL("dcry"))o.push([`<span>✨</span> Draconic Cry <small>${resL("dcry")} left · allies get advantage on enemies within 10 ft</small>`,"pri",()=>{resUse("dcry");toast("Draconic Cry!");gmark(2);gExtra()}]);
 if(c=="rogue"&&L>=2)for(const [n,d] of [["Dash","move again"],["Disengage","no opportunity attacks"],["Hide","roll Stealth"]])o.push([`${n} <small>Cunning Action: ${d}</small>`,"",()=>{gmark(2);if(n=="Dash")return X.bfDash();toast(n);gExtra()}]);
 if(c=="barbarian"&&!st.rg&&resL("rage"))o.push([`<span>💪</span> Start raging <small>${resL("rage")} rages left</small>`,"pri",()=>{resUse("rage");st.rg=1;save();toast("RAGE!");gmark(2);gExtra()}]);
 if(c=="monk"&&L>=2){const k=resL("ki");o.push([`<span>💪</span> Martial Arts strike <small>free unarmed strike after attacking</small>`,"",()=>gHit({n:"Unarmed strike",hit:p.ua.hit,dmg:p.ua.dmg,dt:p.ua.dt,props:[]},0)]);
  if(k)o.push([`<span>💪</span> Flurry of Blows <small>1 ki · two unarmed strikes</small>`,"pri",()=>{resUse("ki");X.bshow({k:gsk(2),die:"spin",c:"dkG",t:"Flurry of Blows",p:`Two unarmed strikes: roll <b>d20 ${sg(p.ua.hit)}</b> each, <b>${esc(p.ua.dmg)}</b> damage on a hit.`,b:[["Next: extras","pri",()=>{gmark(2);gExtra()}]]})}],[`Patient Defense <small>1 ki · Dodge</small>`,"",()=>{resUse("ki");toast("Dodging");gmark(2);gExtra()}],...["Dash","Disengage"].map(n=>[`Step of the Wind: ${n} <small>1 ki · jump twice as far</small>`,"",()=>{resUse("ki");gmark(2);if(n=="Dash")return X.bfDash();toast(n);gExtra()}]))}
 if(c=="fighter"&&resL("sw"))o.push([`<span>💖</span> Second Wind <small>heal 1d10+${L}</small>`,"",()=>{resUse("sw");const nx=[["Next: extras","pri",()=>{gmark(2);gExtra()}]];if(X.rlGo)return X.rlGo({t:"hl",w:"Second Wind",dice:`1d10+${L}`,fl:"Fighter level",cb:{done:d=>{const was=curHP();g().hp=Math.min(maxHP(),was+d.v);save();X.bshow({k:gsk(2),ic:"heart",c:"dkS",t:"Second Wind",p:`You rolled <b>${d.v}</b> and got back <b>${curHP()-was} HP</b>.`,b:nx})}}});X.bshow({k:gsk(2),ic:"heart",c:"dkS",t:"Second Wind",p:`Roll <b>1d10+${L}</b> and add it with HEAL.`,b:nx})}]);
 const W=gWeapons().filter(w=>(w.props||[]).includes("Light"));if(W.length&&!(bb.scl=="soulknife"))o.push([`<span>⚔</span> Off-hand attack <small>light weapon in each hand, no ability bonus to damage</small>`,"",()=>gAtkPick(0)]);
 const c2=p.cast;if((c2&&c2.list.some(s=>/bonus/i.test(s.t)))||p.rs.some(s=>/bonus/i.test(s.t||"")))o.push(["<span>⚡</span> Cast a bonus spell","",()=>gSpells("B")]);
 if(X.potList&&X.potList().length)o.push(["<span>🧪</span> Drink a potion <small>Home Brew rule</small>","",()=>X.potOpen({show:X.bshow,k:gsk(2),spend:()=>gmark(2),next:gExtra,back:gBonus})]);
 X.bshow({k:gsk(2),ic:"bolt",c:"lv2",t:"BONUS ACTION",p:"Optional. Pick one or skip."+(o.length?"":"<div class='eg'>Nothing special for you this turn.</div>"),b:o,foot:[["← Back","ghost",gAction],["Skip bonus action","ghost",()=>{gmark(2);gExtra()}]]})}
function gExtra(){gmark(3);const p=pf(),bb=st.gen.b,b=GT(),r=[];
 r.push("<b>Free:</b> draw or stow a weapon, open a door, shout a few words.");
 if(st.conc)r.push(`<b>Concentrating:</b> ${esc(st.conc)}. Take damage and you roll a CON save.`);
 if(p.res.some(x=>x.k=="luck")&&resL("luck"))r.push(`<b>Lucky:</b> ${resL("luck")} luck point${resL("luck")>1?"s":""} left. Use one to roll an extra d20 on an attack, check or save.`);
 if(st.rg)r.push("<b>Raging.</b> Attack or take damage before your next turn or it ends.");
 const re=[];re.push("Opportunity attack when someone leaves your reach");if(bb.cls=="rogue"&&bb.level>=5)re.push("Uncanny Dodge: halve one hit's damage");if(bb.cls=="monk"&&bb.level>=3)re.push("Deflect Missiles");
 const c=p.cast;if(c)for(const s of c.list)if(/reaction/i.test(s.t||""))re.push(esc(s.n)+" (spell)");
 r.push(`<b>Reaction ready:</b> ${re.join(", ")}.`);
 if(bb.cls=="rogue")r.push(b.sa?"Sneak Attack used this turn.":"No Sneak Attack this turn. It can still trigger on an opportunity attack.");
 X.bshow({k:gsk(3),ic:"star",c:"dkR",t:"EXTRAS",p:`<ul class="bl">${r.map(x=>`<li>${x}</li>`).join("")}</ul>`,b:[["End my turn","pri",()=>X.bfEnd(gEnd)]]})}
function gEnd(){const b=GT();b.r++;b.done={};b.akS=0;b.sa=0;b.bs=0;b.ls=0;b.ak=0;b.psy2=null;save();X.bclose();toast(`Turn over. Round ${b.r} next`)}
function gTurn(){const b=GT();X.bfReset();b.done={};b.akS=0;b.sa=0;b.bs=0;b.ls=0;b.ak=0;save();gMove()}
function gTakeHit(a){let r=a;const gg=g(),t=Math.min(gg.thp||0,r);gg.thp=(gg.thp||0)-t;r-=t;gg.hp=Math.max(0,curHP()-r);save();toast(`Took ${a} damage`);
 if(!gg.hp){if(!(st.cond||[]).includes("Unconscious"))(st.cond=st.cond||[]).push("Unconscious");st.dsv={s:0,f:0};save();return X.bshow({ic:"skull",c:"dkR",t:"You're down!",p:"0 HP. On each of your turns roll a <b>d20</b>.<div class='eg'>10+ is a success, 3 successes and you're stable. Under 10 is a fail, 3 fails and you die.</div>",b:[["OK","pri",X.bclose]]})}
 gConc(a)}
function gConc(a){if(!st.conc)return X.bclose();const dc=Math.max(10,Math.floor(a/2)),p=pf();
 if(X.rlConc)return X.rlConc(dc,X.bshow,X.bclose,()=>{toast(`${st.conc} ends`);st.conc="";save()});
 X.bshow({die:"spin",dv:dc,c:"dkR",t:"Keep concentrating?",p:`Roll <b>d20 ${sg(p.saves.CON)}</b> CON save. You need <b>${dc}</b> or more to keep <b>${esc(st.conc)}</b>.`,grid:1,b:[["PASSED","hit",()=>{toast(`Still concentrating on ${st.conc}`);X.bclose()}],["FAILED","miss",()=>{toast(`${st.conc} ends`);st.conc="";save();X.bclose()}]]})}
function gHitFlow(){if(curHP()<=0&&X.rlDownHit)return X.rlDownHit();const bb=st.gen.b,b=GT();X.bshow({ic:"skull",c:"dkR",t:"You got hit!",p:"How much damage?",extra:`<input id="bAmt" class="bin" type="number" inputmode="numeric" min="0" placeholder="0" aria-label="Damage">`,
 b:[["Take it","hit",()=>{const a=Math.abs(parseInt($("#bAmt").value,10)||0);if(!a)return toast("Type an amount first");
  const o=[];if(bb.cls=="rogue"&&bb.level>=5&&b.ud!=b.r)o.push([`Uncanny Dodge <small>reaction: take ${Math.floor(a/2)} instead</small>`,"gold",()=>{b.ud=b.r;save();gTakeHit(Math.floor(a/2))}]);
  if(st.rg&&!(window.DTL&&DTL.t&&Date.now()-DTL.at<3000))o.push([`Rage resists it <small>bludgeoning, piercing or slashing: take ${Math.floor(a/2)}</small>`,"gold",()=>gTakeHit(Math.floor(a/2))]);
  if(!o.length)return gTakeHit(a);o.push([`Take all ${a}`,"",()=>gTakeHit(a)]);X.bshow({ic:"shield",c:"dkR",t:"Soften the blow?",p:"You have a way to take less.",b:o})}]]})}
function gSaveFlow(){const p=pf(),bb=st.gen.b;X.bshow({ic:"ward",c:"dkS",t:"Saving throw",p:"Which save did the DM ask for?",grid:0,
 b:ABL.map(k=>[`${k} <small>${ABF[k]} · ${sg(p.saves[k])}${p.sv.includes(k)?" · trained":""}</small>`,p.sv.includes(k)?"pri":"",()=>{const n=[];
  if(k=="DEX"&&(["rogue","monk"].includes(bb.cls)&&bb.level>=7))n.push("<b>Evasion:</b> on a DEX save for half damage, take none if you pass and half if you fail.");
  if(k=="DEX"&&bb.cls=="barbarian"&&bb.level>=2)n.push("<b>Danger Sense:</b> advantage if you can see the danger.");
  if(st.rg&&k=="STR")n.push("<b>Raging:</b> advantage on STR saves.");
  if(st.conc&&k=="CON")n.push("<b>Concentrating?</b> You need 10, or half the damage if that's higher.");
  if(bb.cls=="paladin"&&bb.level>=6)n.push(`<b>Aura of Protection</b> is already in your number.`);
  if(X.rlGo)return X.rlGo({t:"sv",ab:k,cb:{done:r=>X.rlSvRes(r,{show:X.bshow,close:X.bclose,hit:gHitFlow,again:gSaveFlow})}});
  X.bshow({die:"spin",dv:sg(p.saves[k]),c:"dkS",t:`${ABF[k]} save`,p:`Roll <b>d20 ${sg(p.saves[k])}</b> and tell the DM the total.${n.map(x=>`<div class='eg'>${x}</div>`).join("")}`,b:[["Done","pri",X.bclose]],foot:[["← Pick another","ghost",gSaveFlow]]})}]).concat([["Death save <small>at 0 HP</small>","",()=>X.rlDeath?X.rlDeath():X.bshow({die:"spin",dv:"10",c:"dkR",t:"Death save",p:"Roll a plain <b>d20</b>, no bonus.<div class='eg'>10 or more: success. 9 or less: fail. Natural 20: back up with 1 HP. Natural 1: two fails.</div>",b:[["Done","pri",X.bclose]]})]])})}
function gFightBox(){const p=pf(),b=GT(),c=p.cast,d=b.done||{},chips=[];
 if(!b.on)return `<div class="frame dkG"><div class="fi bst"><div class="port bport gport">${port()}</div><h1>Ready for battle?</h1><p>Got your d20 handy? Your initiative is <b>d20 ${sg(p.init)}</b>.</p>
  <button class="bgb lv1 bstart" data-gb="start"><img src="img/d-battle.jpg" alt=""><span>Start combat<small>Then roll for initiative</small></span></button></div></div>`;
 if(st.conc)chips.push(`Concentrating: ${esc(st.conc)}`);if(st.rg)chips.push("Raging");
 const pw=p.res.filter(r=>!r.pool&&r.max<=12).map(r=>{const l=resL(r.k);return `<div class="bsl bpw${l?"":" none"}"><img src="img/a-star.jpg" alt=""><small>${esc(r.n)}</small><i>${Array.from({length:r.max},(_,j)=>`<u class="${j<l?"":"x"}"></u>`).join("")}</i></div>`}).join("");
 const u=g().sl||[],sl=c?c.slots.map((n,i)=>n?`<div class="bsl${(n-(u[i]||0))>0?"":" none"}"><span class="lgem lv${Math.min(5,i+1)}">${i+1}</span><small>${ORDN[i+1]}</small><i>${Array.from({length:n},(_,j)=>`<u class="${j<n-(u[i]||0)?"":"x"}"></u>`).join("")}</i></div>`:"").join(""):"";
 return `<div class="frame dkG"><div class="fi">
  <div class="btop"><div class="port bmini gport">${port()}</div><div class="bround rmed" aria-label="Round ${b.r}"><span class="pjr"><img src="img/a-hourglass.jpg" alt=""><b class="lvn">R${b.r}</b></span></div><div class="bhp"><div class="hp2 hph2">${X.hpHeart(curHP(),maxHP(),1)}${g().thp?`<i>+${g().thp} temp</i>`:""}</div><div class="bar${curHP()/maxHP()<.34?" low":""}"><div style="width:${Math.max(0,Math.min(100,curHP()/maxHP()*100))}%"></div></div></div></div>${X.bfStrip()}
  <div class="bgo"><button class="bgb lv1" data-gt="turn"><img src="img/d-battle.jpg" alt=""><span>My turn<small>Move · Action · Bonus</small></span></button><button class="bgb lv5" data-gt="hit"><img src="img/a-skull.jpg" alt=""><span>I got hit<small>Damage${bb2()}</small></span></button></div><button class="bgb dkS svbtn" data-gt="save"><img src="img/a-ward.jpg" alt=""><span>Saving throw<small>Pick STR, DEX, CON, INT, WIS or CHA</small></span></button>
  <div class="bsteps">${GSTEPS.map(([t,im],i)=>`<button class="bstep${d[i]?" done":""}" data-gt="s${i}"><span class="gem"><img src="img/${im}.jpg" alt="">${d[i]?'<i class="bck">✓</i>':""}</span>${t}${i?"":X.bfTile()}</button>`).join("")}</div>
  ${chips.length?`<div class="bchips">${chips.map(c=>`<span>${c}</span>`).join("")}</div>`:""}
  ${pw?`<div class="bslh">Powers left</div><div class="bslots bpws">${pw}</div>`:""}${sl?`<div class="bslh">Spell slots left</div><div class="bslots">${sl}</div>`:""}
  <div class="hpc bhpc"><input id="gAmt" type="number" inputmode="numeric" min="0" placeholder="0" aria-label="Amount"><button class="jmed amed hpm heal" data-ghp="heal"><span class="pjr"><img src="img/a-heart.jpg" alt=""></span><small>Heal</small></button><button class="jmed amed hpm tmp" data-ghp="tmp"><span class="pjr"><img src="img/a-ward.jpg" alt=""></span><small>Temp HP</small></button></div>
  ${curHP()<=0?deathBox():""}
  <button class="btn ghost bend" data-gb="end">End combat</button></div></div>`}
function bb2(){const bb=st.gen.b;return (bb.cls=="rogue"&&bb.level>=5?" · Uncanny Dodge":st.rg?" · Rage":"")+(st.conc?" · Concentration":"")}
app.addEventListener("click",e=>{if(!isGen()||PTY.ro)return;const t=e.target.closest("[data-gt]");if(!t)return;const a=t.dataset.gt;
 if(a=="turn")gTurn();else if(a=="hit")gHitFlow();else if(a=="save")gSaveFlow();else if(a[0]=="s")[gMove,gAction,gBonus,gExtra][+a[1]]()});

const VIEWS={dm:()=>X.dos(dos()),sheet,battle,rolls:()=>X.rolls?X.rolls():"",spells,skills,equip:gEquip,journal:()=>journal().replace(/ Purple = Skullport\./,'')};
function renderG(){sync();init();{const f=X.hpFix&&X.hpFix();const gg=g();if(f&&!PTY.ro&&gg&&gg.mxf!==f.id){gg.mx=f.mx;gg.mxf=f.id;save()}}const h=location.hash.slice(1),v=VIEWS[h]&&(h!="dm"||PTY.ro)?h:"sheet";
 app.innerHTML=VIEWS[v]();
 for(const a of document.querySelectorAll("#tabs a"))a.toggleAttribute("aria-current",a.dataset.v==v);
 $("#conc").classList.toggle("on",!!st.conc);$("#concName").textContent=st.conc?"Concentrating: "+st.conc:""}
window.GA={isGen,deck:k=>gDeck(k),max:()=>maxHP(),turn:{act:()=>gAction(),bon:()=>gBonus(),ext:()=>gExtra(),mark:i=>gmark(i),lk:i=>gLk(i),end:()=>gEnd(),k:()=>gsk(0)},hp:()=>curHP(),render:renderG,status:()=>isGen()?status():null,prof:pf,doll:gDoll,ac:gAC,hd:()=>{const p=pf(),b=st.gen.b||{};return{d:((window.CDATA||{}).classes||{})[b.cls]?.hd||8,n:p.L,con:p.M.CON}},heal:x=>{const gg=g();gg.hp=Math.min(maxHP(),curHP()+x)},rlp:()=>{sync();const p=pf(),b=st.gen.b||{};let wp=[];try{wp=gWeapons();const k=wp.find(w=>w.n=="Psychic Blade");if(k)wp.push(Object.assign({},k,{n:"Second blade",dmg:k.dmg.replace("1d6","1d4"),props:["Finesse"]}))}catch(e){}return{M:p.M,P:p.P,L:p.L,cls:b.cls,scl:b.scl,race:p.race,saves:p.saves,sv:p.sv,skills:p.skills.map(s=>({n:s.n,ab:s.ab,p:s.p,e:s.e,bon:s.bon})),init:p.init,cast:p.cast?{ab:p.cast.ab,atk:p.cast.atk,list:p.cast.list}:null,wp,notes:p.notes,feats:(p.fl||[]).map(f=>f.n).concat((p.feat||[]).map(f=>f.n)),rg:!!st.rg,bg:b.bg||"",ch:Object.values(b.ch||{}).flat().map(String)}}};

// ---------- taps ----------
const redraw=()=>{const y=scrollY;render();scrollTo(0,y)};
function roll(expr){const m=/^(\d+)d(\d+)([+-]\d+)?$/.exec(expr.replace(/\s/g,""));if(!m){const v=+expr;return{t:v,r:[]}}const r=[];for(let i=0;i<+m[1];i++)r.push(1+Math.floor(Math.random()*+m[2]));return{t:r.reduce((a,x)=>a+x,0)+(+m[3]||0),r,d:+m[2]}}
function longRest(){st.tres=[];X.hdLong(pf().L);const gg=g();st.rg=0;st.wsf=null;st.can=null;st.port=null;st.elx=0;if(st.def)st.def=null;gg.hp=maxHP();gg.thp=0;gg.sl=[];st.gres={};st.conc="";st.mchg={};st.dsv={s:0,f:0};st.rest=null;st.cond=(st.cond||[]).filter(c=>c!="Unconscious");
 if(st.cond.includes("Exhausted"))st.cond.splice(st.cond.indexOf("Exhausted"),1)}
app.addEventListener("click",e=>{if(!isGen())return;const b=e.target.closest("button,[data-gab]");if(!b)return;const d=b.dataset;if(d.open&&d.open[0]=="g")return X.openDeck(d.open,+(d.start||0));
 if(d.gbg!=null&&b.matches("[data-gbg]")&&!PTY.ro){g().pbg=X.pBgOk(d.gbg);save();render();return}
 if(d.gfx&&!PTY.ro){g().pfx=X.pFxOk(d.gfx);save();render();return}
 if(d.gmx&&!PTY.ro){const base=pf().hp;X.bshow({ic:"heart",c:"dkS",t:"Max HP",p:`Worked out from your build: <b>${base}</b>. If your DM gave you a different total (rolled hit dice, a magic item…), type it here.<div class="hpc"><input id="gMx" type="number" inputmode="numeric" min="1" max="999" value="${maxHP()}" aria-label="Max HP"></div>`,b:[["Save","pri",()=>{const v=parseInt(($("#gMx")||{}).value,10);if(!(v>0&&v<1000))return toast("Type a number");const gg=g();gg.mx=v==base?0:v;if(gg.hp!=null)gg.hp=Math.min(gg.hp,v);X.bclose();save();render();toast("Max HP is now "+v)}],["Use "+base+" (from build)","",()=>{const gg=g();gg.mx=0;if(gg.hp!=null)gg.hp=Math.min(gg.hp,base);X.bclose();save();render();toast("Max HP is now "+base)}]]});return}
 if(d.ghp){const a=Math.abs(parseInt(($("#gAmt")||{}).value,10)||0);if(!a)return toast("Type an amount first");const gg=g(),mx=maxHP();let cur=curHP(),t=gg.thp||0;
  if(d.ghp=="hit"){const u=Math.min(t,a);t-=u;cur=Math.max(0,cur-(a-u));toast(cur?`Took ${a} damage`:"Down to 0 HP! Start death saves");if(st.conc&&a&&cur)setTimeout(()=>toast(`Concentration: CON save ${sg(pf().saves.CON)}, need ${Math.max(10,Math.floor(a/2))}`),2300);if(!cur)st.conc=""}
  if(d.ghp=="heal"){if(cur<=0)st.dsv={s:0,f:0};cur=Math.min(mx,cur+a);toast(`Healed ${a}`)}
  if(d.ghp=="tmp"){t=Math.max(t,a);toast(`Temp HP ${t}`)}
  gg.hp=cur;gg.thp=t;save();redraw();return}
 if(d.gds){const s=st.dsv||(st.dsv={s:0,f:0}),k=d.gds;const i=[...b.parentNode.querySelectorAll(".gdp")].indexOf(b);s[k]=i<s[k]?i:i+1;if(s.s>=3)toast("Stable! You stay at 0 HP but stop rolling");if(s.f>=3)toast("Three fails. Talk to your DM");save();redraw();return}
 if(d.gsl){const i=+d.gsl,n=pf().cast.slots[i],sl=g().sl||(g().sl=[]);const u=sl[i]||0;if(b.classList.contains("used"))sl[i]=Math.max(0,u-1);else if(u<n){sl[i]=u+1;X.pop({k:`data-gsl="${i}"`,i:n-sl[i]})}save();redraw();X.pop(null);return}
 if(d.gres){const r=pf().res.find(x=>x.k==d.gres);if(!r)return;const u=st.gres[r.k]||0;if(b.classList.contains("used"))st.gres[r.k]=Math.max(0,u-1);else if(u<r.max){st.gres[r.k]=u+1;X.pop({k:`data-gres="${r.k}"`,i:r.max-u-1});toast(r.x.length<90?r.n+": "+r.x:r.n+" used")}save();redraw();X.pop(null);return}
 if(d.gpool){const r=pf().res.find(x=>x.k==d.gpool);const u=st.gres[r.k]||0;st.gres[r.k]=+d.d?Math.min(r.max,u+(+d.d)):0;save();redraw();return}
 if(d.grest){const L=d.grest=="L";if(L)ask("Go to sleep for a long rest?","A night's sleep. The party will see you asleep. Tap Wake up when the rest is over: HP, spell slots and every power come back.",()=>{st.rest={at:Date.now()};save();render();scrollTo(0,0);toast("Sleeping… 💤")});
  else ask("Short rest?",(n=>"An hour of downtime. "+(n.length?"These come back: "+n.join(", ")+". ":"None of your powers come back on a short rest. "))([...pf().res.filter(r=>r.rest=="S").map(r=>r.n),...(pf().cast&&pf().cast.pact?["pact slots"]:[])])+"Roll hit dice yourself and add them with Heal.",()=>{for(const r of pf().res)if(r.rest=="S")st.gres[r.k]=0;if(pf().cast&&pf().cast.pact)g().sl=[];save();redraw();toast("Short rest done")});return}
 if(d.gwake){longRest();save();render();scrollTo(0,0);toast("Fully rested");return}
 if(d.gczo){X.avCzOpen();return}
 if(d.gedit){ask("Change your build?","Opens the character builder. Your HP, gear, coins and journal stay as they are.",()=>{st.gen.b.done=false;st.gen.b.step=0;save();render();scrollTo(0,0)});return}
 if(d.gab){const k=d.gab,p=pf();const sk=p.skills.filter(s=>s.ab==k);pDlg(`<h3>${ABF[k]} ${p.S[k]}</h3><p class="sub">Modifier ${sg(p.M[k])} · save ${sg(p.saves[k])}${p.sv.includes(k)?" (trained)":""}</p><p>${ABW[k]}</p>${sk.length?`<p>${sk.map(s=>`<b>${esc(s.n)}</b> ${sg(s.bon)}`).join(" · ")}</p>`:""}<div class="rest"><button class="btn pri" data-pa="x">OK</button></div>`).onclick=ev=>{if(ev.target.closest("[data-pa]"))$("#pdlg").close()};return}
 if(d.groll){const r=roll(d.groll),nat=r.d==20&&r.r.length==1?r.r[0]:0;const say=()=>toast(`${d.gwhat}: ${r.t}${r.r.length?` (rolled ${r.r.join("+")})`:""}${nat==20?" Natural 20!":nat==1?" Natural 1…":""}`);if(nat==20&&!/damage/i.test(d.gwhat))X.bfNat20(/to hit/i.test(d.gwhat)?"at":"any",say);else if(nat==1&&!/damage/i.test(d.gwhat))X.bfNat1(/to hit/i.test(d.gwhat)?"at":"any",say);else{const sv=/^(\w+) save$/.exec(d.gwhat),sk=pf().skills.find(x=>x.n==d.gwhat);if(nat&&(sv||sk))X.bfCheck({t:sv?"sv":"sk",w:d.gwhat,ab:sv?ABL.find(k=>ABF[k]==sv[1]):"",v:r.t,num:r.t});say()};if(d.ginit){(st.gbt||(st.gbt={on:0,r:1})).init=r.t;save();redraw()}return}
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
 if(d.gcast){const l=+d.lv,n=d.gcast;X.bfCast({n,l,s:((pf().cast||{list:[]}).list.find(x=>x.n==n)||{}).s});if(l){const sl=g().sl||(g().sl=[]);sl[l-1]=(sl[l-1]||0)+1}
  if(l&&st.gen.b.scl=="wild-magic")setTimeout(()=>toast("🌀 Wild Magic: ask the DM if you roll a d20 for a surge"),2400);
  if(d.c=="1"){const was=st.conc;st.conc=n;toast(was&&was!=n?`Casting ${n}. ${was} ends`:`Casting ${n}. Concentrating`)}else toast(`Cast ${n}${l?" with a "+ORDN[l].replace(" level","")+" slot":""}`);save();redraw();return}
});
})();
