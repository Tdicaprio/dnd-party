// ---------- Guided turn (like Dimtor's Battle) ----------
const GT=()=>st.gbt||(st.gbt={on:0,r:1,init:null});
const GSTEPS=[["MOVE","i-boot"],["ACTION","i-axe"],["BONUS","a-bolt"],["EXTRA","a-star"]];
const gsk=i=>`Step ${i+1} of 4 · Round ${GT().r}`;
const gmark=i=>{const b=GT();b.done=b.done||{};b.done[i]=1;save()};
const resL=k=>{const r=pf().res.find(x=>x.k==k);return r?Math.max(0,r.max-(st.gres[k]||0)):0};
const resUse=(k,n=1)=>{st.gres[k]=(st.gres[k]||0)+n;save()};
function nAtk(){const b=st.gen.b,L=b.level,c=b.cls,s=b.scl;if(c=="fighter")return L>=20?4:L>=11?3:L>=5?2:1;
 if(["barbarian","paladin","ranger","monk"].includes(c)&&L>=5)return 2;if(c=="bard"&&["valor","swords"].includes(s)&&L>=6)return 2;if(c=="wizard"&&s=="bladesinging"&&L>=6)return 2;if(c=="artificer"&&["battle-smith","armorer"].includes(s)&&L>=5)return 2;if(c=="warlock"&&(st.gen.b.ch||{}).pact=="blade"&&L>=5)return 2;return 1}
function gWeapons(){const p=pf(),b=st.gen.b,o=[],seen=new Set();
 const add=it=>{const w=CC.weapon(b,it.name);if(w&&!seen.has(w.n)){seen.add(w.n);o.push(w)}};
 for(const k of["main","off"]){const it=itm(st.eq[k]);if(it)add(it)}for(const it of st.items)if(it.slot=="main"||it.slot=="off")add(it);
 if(b.scl=="soulknife"&&b.level>=3){const m=Math.max(p.M.STR,p.M.DEX);o.unshift({n:"Psychic Blade",hit:p.P+m,dmg:"1d6"+sg(m),dt:"psychic",props:["Finesse","Thrown"],rng:0,psy:1})}
 o.push({n:"Unarmed strike",hit:p.ua.hit,dmg:p.ua.dmg,dt:p.ua.dt,props:[]});return o}
const crit=d=>String(d).replace(/(\d+)d(\d+)/g,(m,a,x)=>(2*a)+"d"+x);
function slotsFree(l){const c=pf().cast;if(!c)return [];const u=g().sl||[];const o=[];c.slots.forEach((n,i)=>{if(i+1>=Math.max(1,l)&&(u[i]||0)<n)o.push(i+1)});return o}
function gMove(){const p=pf();X.bshow({k:gsk(0),ic:"wind",c:"dkS",t:"MOVE",p:`Move up to <b>${p.speed} ft</b>. You can split it up.<div class='eg'>e.g. walk 10 ft, attack, then walk ${Math.max(5,p.speed-10)} ft.</div>${st.rg?"<div class='eg'>Raging: keep attacking or taking damage, or the rage ends.</div>":""}`,
 b:[["Done moving","pri",()=>{gmark(0);gAction()}],["Stay put","",()=>{gmark(0);gAction()}]]})}
function gAction(){const p=pf(),c=p.cast,b=GT(),o=[];const na=nAtk();
 o.push([`<span>⚔</span> Attack <small>${na>1?na+" attacks with one Action":"one weapon attack"}</small>`,"pri",()=>{b.ak=na;gAtkPick(1)}]);
 if(c&&c.list.some(s=>/action/i.test(s.t)&&!/bonus/i.test(s.t)))o.push(["<span>⚡</span> Cast a spell","pri",()=>gSpells("A")]);
 const rp=p.rs.filter(s=>/action/i.test(s.t||"1 action")&&!/bonus/i.test(s.t||""));if(rp.length&&!c)o.push(["<span>⚡</span> Use a racial spell","",()=>gSpells("A")]);
 for(const r of p.res){if(["rage","ki","sp","psi","bi","sup","loh"].includes(r.k))continue;const l=r.pool?r.max-(st.gres[r.k]||0):resL(r.k);if(l>0)o.push([`<span>💖</span> ${esc(r.n)} <small>${l} left</small>`,"",()=>X.bshow({k:gsk(1),ic:"star",c:"dkG",t:esc(r.n),p:esc(r.x||"")+"<div class='eg'>Check the Battle tab's Class specials for the details.</div>",b:[[`Use it <small>${r.pool?"take 1 from the pool":"1 use"}</small>`,"pri",()=>{resUse(r.k);gmark(1);toast(r.n+" used");gBonus()}]],foot:[["← Back","ghost",gAction]]})])}
 if(p.res.some(r=>r.k=="loh")&&resL("loh")>0)o.push([`<span>💖</span> Lay on Hands <small>${resL("loh")} HP in the pool</small>`,"",()=>X.bshow({k:gsk(1),ic:"heart",c:"dkS",t:"Lay on Hands",p:"Touch a creature and give it HP from your pool, or spend 5 to cure a disease or poison.",extra:`<input id="gLoh" class="bin" type="number" inputmode="numeric" min="1" placeholder="HP" aria-label="HP to give">`,b:[["Heal","pri",()=>{const a=Math.min(resL("loh"),Math.abs(parseInt($("#gLoh").value,10)||0));if(!a)return toast("Type an amount first");resUse("loh",a);gmark(1);toast(`Healed ${a} HP`);gBonus()}]],foot:[["← Back","ghost",gAction]]})]);
 o.push(["<span>💪</span> Shove or Grapple <small>Athletics, replaces one attack</small>","",gShove]);
 o.push(["<span>🛡</span> Something else <small>Dodge, Dash, Help, Hide…</small>","",gOther]);
 X.bshow({k:gsk(1),ic:"axe",c:"dkG",t:"ACTION",p:"Pick one thing to do.",b:o,foot:[["← Back","ghost",gMove],["Skip action","ghost",()=>{gmark(1);gBonus()}]]})}
function gAtkPick(main){const b=GT(),W=gWeapons();
 X.bshow({k:gsk(main?1:2),ic:"axe",c:"dkG",t:main?(b.ak>1?`Attack ${nAtk()-b.ak+1} of ${nAtk()}`:"Attack"):"Bonus attack",p:"Which weapon?",b:W.map(w=>[`<span>${w.psy?"🗡":"⚔"}</span> ${esc(w.n)} <small>${sg(w.hit)} to hit · ${esc(w.dmg)} ${esc(w.dt)}</small>`,w.psy?"pri":"",()=>gHit(w,main)]),foot:[["← Back","ghost",main?gAction:gBonus]]})}
function gHit(w,main){X.bshow({k:gsk(main?1:2),die:"spin",c:"dkG",t:"Roll to hit",p:`Roll <b>d20 ${sg(w.hit)}</b>${w.n=="Psychic Blade"?"":""}.<br>Did you beat their AC?`,grid:1,
 b:[["HIT","hit",()=>gDmg(w,0,main)],["MISS","miss",()=>gAfter(w,main,`<div class="eg">No damage this time.</div>`,1)],["NAT 20!","crit",()=>gDmg(w,1,main)]],foot:[["← Back","ghost",()=>gAtkPick(main)]]})}
function gDmg(w,cr,main){const p=pf(),bb=st.gen.b,b=GT();let d=cr?crit(w.dmg):w.dmg;let x=[];
 if(w.psy&&b.psy2==null)b.psy2=1;
 if(st.rg&&!w.rng&&!w.psy&&(w.props||[]).indexOf("Finesse")<0||st.rg&&!w.rng&&p.M.STR>=p.M.DEX){const n=(p.notes.find(n=>n[0]=="Rage damage")||[0,"+2"])[1].match(/\+\d+/);if(n)x.push(`<b>${n[0]}</b> rage damage (STR attack)`)}
 const o=[];
 if(bb.cls=="rogue"&&!b.sa&&(w.rng||w.psy||(w.props||[]).includes("Finesse"))){const sd=Math.ceil(bb.level/2);o.push([`Add Sneak Attack <small>+${cr?2*sd:sd}d6 · advantage, or a friend next to them</small>`,"gold",()=>{b.sa=1;save();X.bshow({k:gsk(main?1:2),ic:"axe",c:"dkG",t:"Sneak Attack!",p:`Roll <b>${d} ${esc(w.dt)}</b> + <b>${cr?2*sd:sd}d6</b> sneak attack.`,b:[[gNextL(main),"pri",()=>gAfter(w,main,"",0,1)]]})}])}
 if(bb.cls=="paladin"&&bb.level>=2&&!w.rng){const fs=slotsFree(1);if(fs.length)o.push([`Divine Smite <small>spend a slot: +2d8 radiant (more with higher slots)</small>`,"gold",()=>X.bshow({k:gsk(1),ic:"sun",c:"dkW",t:"Divine Smite",p:"Which slot?",b:fs.map(l=>[`<span class="lgem lv${Math.min(5,l)}">${l}</span>Level ${l} slot <small>+${Math.min(5,l+1)*(cr?2:1)}d8 radiant</small>`,"sp",()=>{const sl=g().sl||(g().sl=[]);sl[l-1]=(sl[l-1]||0)+1;save();X.bshow({k:gsk(1),ic:"sun",c:"dkW",t:"Smite!",p:`Roll <b>${d} ${esc(w.dt)}</b> + <b>${Math.min(5,l+1)*(cr?2:1)}d8 radiant</b>.<div class='eg'>+1d8 more against undead or fiends.</div>`,b:[[gNextL(main),"pri",()=>gAfter(w,main,"",0,1)]]})}])})])}
 o.push([gNextL(main),"pri",()=>gAfter(w,main,"",0,1)]);
 X.bshow({k:gsk(main?1:2),ic:"axe",c:"dkG",t:cr?"Critical hit!":"Hit!",p:`Roll <b>${esc(d)} ${esc(w.dt)}</b>${x.length?"<br>+ "+x.join("<br>+ "):""}${cr?`<div class="eg">Critical hit! Dice are doubled.</div>`:""}${w.psy?`<div class="eg">The blade vanishes after the hit. You can throw a second one as a bonus action.</div>`:""}`,b:o})}
function gNextL(main){const b=GT();return main&&b.ak>1?"Next attack":main?"Next: bonus action":"Next: extras"}
function gAfter(w,main,msg,miss,skip){const b=GT();const go=()=>{if(main&&b.ak>1){b.ak--;save();gAtkPick(1)}else if(main){gmark(1);gBonus()}else{gmark(2);gExtra()}};
 if(skip||!miss)return go();X.bshow({k:gsk(main?1:2),die:1,dv:"✕",c:"dkR",t:"Missed",p:"No damage this time.",b:[[gNextL(main),"pri",go]]})}
function gShove(){const p=pf();X.bshow({k:gsk(1),die:"spin",c:"dkG",t:"Shove or Grapple",p:`Roll <b>Athletics d20 ${sg((p.skills.find(s=>s.k=="athletics")||{bon:p.M.STR}).bon)}</b>. They roll Athletics or Acrobatics.<div class='eg'>They can be at most one size bigger than you. Grapple needs a free hand.</div>Did you win?`,grid:1,
 b:[["WON","hit",()=>X.bshow({k:gsk(1),ic:"fist",c:"dkG",t:"You won!",p:"Pick one:",b:[["Knock them prone <small>attacks on them get advantage</small>","pri",()=>{toast("Knocked prone");gAfter(null,1,"",0,1)}],["Push them 5 ft away","",()=>{toast("Pushed 5 ft");gAfter(null,1,"",0,1)}],["Grapple <small>their speed is 0</small>","",()=>{toast("Grappled");gAfter(null,1,"",0,1)}]]})],["LOST","miss",()=>gAfter(null,1,"",1)]],foot:[["← Back","ghost",gAction]]})}
function gOther(){const A=[["Dodge","Attacks on you have disadvantage until your next turn."],["Dash","Move again, up to your speed."],["Disengage","Move away without getting hit as you leave."],["Help","An ally gets advantage on their next attack or check."],["Hide","Roll Stealth to hide."],["Use an object","Drink a potion, pull a lever, light a torch."]];
 X.bshow({k:gsk(1),ic:"shield",c:"dkG",t:"Something else",b:A.map(([n,d])=>[`${n} <small>${d}</small>`,"",()=>{toast(n);gmark(1);gBonus()}]),foot:[["← Back","ghost",gAction]]})}
function gSpells(kind){const p=pf(),c=p.cast,b=GT(),bon=kind=="B";
 const isB=s=>/bonus/i.test(s.t||""),isA=s=>/action/i.test(s.t||"1 action")&&!isB(s)&&!/reaction/i.test(s.t||"");
 const L=[...(c?c.list:[]),...p.rs.map(s=>Object.assign({rac:1},s))].filter(s=>bon?isB(s):isA(s)).sort((a,z)=>a.l-z.l||a.n.localeCompare(z.n));
 const lim=!bon&&b.bs,lim2=bon&&b.ls;
 X.bshow({k:gsk(bon?2:1),ic:"bolt",c:"dkW",t:bon?"Bonus spell":"Cast a spell",p:lim?"You cast a bonus-action spell, so only cantrips now.":lim2?"You cast a levelled spell, so no bonus spells this turn.":L.length?"":"No spells for this.",
  b:L.map(s=>{const fr=s.rac||!s.l?1:slotsFree(s.l).length;const no=!fr||(s.l&&!s.rac&&(lim||lim2));return [`<span class="lgem lv${Math.min(5,s.l)}">${s.l||"C"}</span>${esc(s.n)} <small>${s.rac?"racial · free":s.l?`${slotsFree(s.l).length?"slot free":"no slots left"}`:"free"}${s.c?" · Conc":""}</small>`,"sp",()=>gPeek(s,kind),no]}),foot:[["← Back","ghost",bon?gBonus:gAction]]})}
function gPeek(s,kind){const c=pf().cast,bon=kind=="B";const fs=s.rac||!s.l?[]:slotsFree(s.l);
 const info=`<div class="pkm">${s.l?ORDN[s.l]+" spell":"Cantrip"} · ${esc([s.t,s.r,s.d].filter(Boolean).join(" · "))}</div>${esc(s.x||"")}${c?`<div class="eg">Save DC <b>${c.dc}</b> · spell attack <b>${sg(c.atk)}</b></div>`:""}${s.c&&st.conc&&st.conc!=s.n?`<div class="eg">This ends ${esc(st.conc)}.</div>`:""}`;
 const cast=l=>{const b=GT();if(l){const sl=g().sl||(g().sl=[]);sl[l-1]=(sl[l-1]||0)+1;if(bon)b.bs=1;else b.ls=1}if(s.c){if(st.conc&&st.conc!=s.n)toast(st.conc+" ends");st.conc=s.n}gmark(bon?2:1);save();
  if(st.gen.b.scl=="wild-magic"&&s.l&&!s.rac)toast("Wild Magic: the DM may ask you to roll a d20");
  X.bshow({k:gsk(bon?2:1),ic:"bolt",c:"dkW",t:"Cast "+esc(s.n),p:`If it needs a save, they roll against <b>DC ${c?c.dc:"?"}</b>. If it's a spell attack, roll <b>d20 ${c?sg(c.atk):""}</b>.${l?`<div class="eg">Used a level ${l} slot.</div>`:""}`,b:[[bon?"Next: extras":"Next: bonus action","pri",bon?gExtra:gBonus]]})};
 X.bshow({k:gsk(bon?2:1),ic:"bolt",c:"lv"+Math.min(5,s.l),t:esc(s.n),p:info,b:fs.length?fs.map(l=>[`Cast it <small>level ${l} slot${l>s.l?" (upcast)":""}</small>`,"pri",()=>cast(l)]):[["Cast it <small>free</small>","pri",()=>cast(0)]],foot:[["← Back","ghost",()=>gSpells(kind)]]})}
function gBonus(){const p=pf(),bb=st.gen.b,b=GT(),o=[],L=bb.level,c=bb.cls;
 if(bb.scl=="soulknife"&&L>=3)o.push(["<span>🗡</span> Second psychic blade <small>1d4"+sg(Math.max(p.M.STR,p.M.DEX))+" psychic</small>","pri",()=>gHit({n:"Second blade",hit:p.P+Math.max(p.M.STR,p.M.DEX),dmg:"1d4"+sg(Math.max(p.M.STR,p.M.DEX)),dt:"psychic",props:["Finesse"],psy:1},0)]);
 if(c=="rogue"&&L>=2)for(const [n,d] of [["Dash","move again"],["Disengage","no opportunity attacks"],["Hide","roll Stealth"]])o.push([`${n} <small>Cunning Action: ${d}</small>`,"",()=>{toast(n);gmark(2);gExtra()}]);
 if(c=="barbarian"&&!st.rg&&resL("rage"))o.push([`<span>💪</span> Start raging <small>${resL("rage")} rages left</small>`,"pri",()=>{resUse("rage");st.rg=1;save();toast("RAGE!");gmark(2);gExtra()}]);
 if(c=="monk"&&L>=2){const k=resL("ki");o.push([`<span>💪</span> Martial Arts strike <small>free unarmed strike after attacking</small>`,"",()=>gHit({n:"Unarmed strike",hit:p.ua.hit,dmg:p.ua.dmg,dt:p.ua.dt,props:[]},0)]);
  if(k)o.push([`<span>💪</span> Flurry of Blows <small>1 ki · two unarmed strikes</small>`,"pri",()=>{resUse("ki");X.bshow({k:gsk(2),die:"spin",c:"dkG",t:"Flurry of Blows",p:`Two unarmed strikes: roll <b>d20 ${sg(p.ua.hit)}</b> each, <b>${esc(p.ua.dmg)}</b> damage on a hit.`,b:[["Next: extras","pri",()=>{gmark(2);gExtra()}]]})}],[`Patient Defense <small>1 ki · Dodge</small>`,"",()=>{resUse("ki");toast("Dodging");gmark(2);gExtra()}],[`Step of the Wind <small>1 ki · Dash or Disengage, jump twice as far</small>`,"",()=>{resUse("ki");toast("Step of the Wind");gmark(2);gExtra()}])}
 if(c=="fighter"&&resL("sw"))o.push([`<span>💖</span> Second Wind <small>heal 1d10+${L}</small>`,"",()=>{resUse("sw");X.bshow({k:gsk(2),ic:"heart",c:"dkS",t:"Second Wind",p:`Roll <b>1d10+${L}</b> and add it with HEAL.`,b:[["Next: extras","pri",()=>{gmark(2);gExtra()}]]})}]);
 const W=gWeapons().filter(w=>(w.props||[]).includes("Light"));if(W.length&&!(bb.scl=="soulknife"))o.push([`<span>⚔</span> Off-hand attack <small>light weapon in each hand, no ability bonus to damage</small>`,"",()=>gAtkPick(0)]);
 const c2=p.cast;if((c2&&c2.list.some(s=>/bonus/i.test(s.t)))||p.rs.some(s=>/bonus/i.test(s.t||"")))o.push(["<span>⚡</span> Cast a bonus spell","",()=>gSpells("B")]);
 X.bshow({k:gsk(2),ic:"bolt",c:"lv2",t:"BONUS ACTION",p:"Optional. Pick one or skip."+(o.length?"":"<div class='eg'>Nothing special for you this turn.</div>"),b:o,foot:[["← Back","ghost",gAction],["Skip bonus action","ghost",()=>{gmark(2);gExtra()}]]})}
function gExtra(){gmark(3);const p=pf(),bb=st.gen.b,b=GT(),r=[];
 r.push("<b>Free:</b> draw or stow a weapon, open a door, shout a few words.");
 if(st.conc)r.push(`<b>Concentrating:</b> ${esc(st.conc)}. Take damage and you roll a CON save.`);
 if(st.rg)r.push("<b>Raging.</b> Attack or take damage before your next turn or it ends.");
 const re=[];re.push("Opportunity attack when someone leaves your reach");if(bb.cls=="rogue"&&bb.level>=5)re.push("Uncanny Dodge: halve one hit's damage");if(bb.cls=="monk"&&bb.level>=3)re.push("Deflect Missiles");
 const c=p.cast;if(c)for(const s of c.list)if(/reaction/i.test(s.t||""))re.push(esc(s.n)+" (spell)");
 r.push(`<b>Reaction ready:</b> ${re.join(", ")}.`);
 if(bb.cls=="rogue")r.push(b.sa?"Sneak Attack used this turn.":"No Sneak Attack this turn. It can still trigger on an opportunity attack.");
 X.bshow({k:gsk(3),ic:"star",c:"dkR",t:"EXTRAS",p:`<ul class="bl">${r.map(x=>`<li>${x}</li>`).join("")}</ul>`,b:[["End my turn","pri",()=>{b.r++;b.done={};b.sa=0;b.bs=0;b.ls=0;b.ak=0;b.psy2=null;save();X.bclose();toast(`Turn over. Round ${b.r} next`)}]]})}
function gTurn(){const b=GT();b.done={};b.sa=0;b.bs=0;b.ls=0;b.ak=0;save();gMove()}
function gTakeHit(a){let r=a;const gg=g(),t=Math.min(gg.thp||0,r);gg.thp=(gg.thp||0)-t;r-=t;gg.hp=Math.max(0,curHP()-r);save();toast(`Took ${a} damage`);
 if(!gg.hp){if(!(st.cond||[]).includes("Unconscious"))(st.cond=st.cond||[]).push("Unconscious");st.dsv={s:0,f:0};save();return X.bshow({ic:"skull",c:"dkR",t:"You're down!",p:"0 HP. On each of your turns roll a <b>d20</b>.<div class='eg'>10+ is a success, 3 successes and you're stable. Under 10 is a fail, 3 fails and you die.</div>",b:[["OK","pri",X.bclose]]})}
 gConc(a)}
function gConc(a){if(!st.conc)return X.bclose();const dc=Math.max(10,Math.floor(a/2)),p=pf();
 X.bshow({die:"spin",dv:dc,c:"dkR",t:"Keep concentrating?",p:`Roll <b>d20 ${sg(p.saves.CON)}</b> CON save. You need <b>${dc}</b> or more to keep <b>${esc(st.conc)}</b>.`,grid:1,b:[["PASSED","hit",()=>{toast(`Still concentrating on ${st.conc}`);X.bclose()}],["FAILED","miss",()=>{toast(`${st.conc} ends`);st.conc="";save();X.bclose()}]]})}
function gHitFlow(){const bb=st.gen.b,b=GT();X.bshow({ic:"skull",c:"dkR",t:"You got hit!",p:"How much damage?",extra:`<input id="bAmt" class="bin" type="number" inputmode="numeric" min="0" placeholder="0" aria-label="Damage">`,
 b:[["Take it","hit",()=>{const a=Math.abs(parseInt($("#bAmt").value,10)||0);if(!a)return toast("Type an amount first");
  const o=[];if(bb.cls=="rogue"&&bb.level>=5&&b.ud!=b.r)o.push([`Uncanny Dodge <small>reaction: take ${Math.floor(a/2)} instead</small>`,"gold",()=>{b.ud=b.r;save();gTakeHit(Math.floor(a/2))}]);
  if(st.rg)o.push([`Rage resists it <small>bludgeoning, piercing or slashing: take ${Math.floor(a/2)}</small>`,"gold",()=>gTakeHit(Math.floor(a/2))]);
  if(!o.length)return gTakeHit(a);o.push([`Take all ${a}`,"",()=>gTakeHit(a)]);X.bshow({ic:"shield",c:"dkR",t:"Soften the blow?",p:"You have a way to take less.",b:o})}]]})}
function gSaveFlow(){const p=pf(),bb=st.gen.b;X.bshow({ic:"ward",c:"dkS",t:"Saving throw",p:"Which save did the DM ask for?",grid:0,
 b:ABL.map(k=>[`${k} <small>${ABF[k]} · ${sg(p.saves[k])}${p.sv.includes(k)?" · trained":""}</small>`,p.sv.includes(k)?"pri":"",()=>{const n=[];
  if(k=="DEX"&&(["rogue","monk"].includes(bb.cls)&&bb.level>=7))n.push("<b>Evasion:</b> on a DEX save for half damage, take none if you pass and half if you fail.");
  if(k=="DEX"&&bb.cls=="barbarian"&&bb.level>=2)n.push("<b>Danger Sense:</b> advantage if you can see the danger.");
  if(st.rg&&k=="STR")n.push("<b>Raging:</b> advantage on STR saves.");
  if(st.conc&&k=="CON")n.push("<b>Concentrating?</b> You need 10, or half the damage if that's higher.");
  if(bb.cls=="paladin"&&bb.level>=6)n.push(`<b>Aura of Protection</b> is already in your number.`);
  X.bshow({die:"spin",dv:sg(p.saves[k]),c:"dkS",t:`${ABF[k]} save`,p:`Roll <b>d20 ${sg(p.saves[k])}</b> and tell the DM the total.${n.map(x=>`<div class='eg'>${x}</div>`).join("")}`,b:[["Done","pri",X.bclose]],foot:[["← Pick another","ghost",gSaveFlow]]})}]).concat([["Death save <small>at 0 HP</small>","",()=>X.bshow({die:"spin",dv:"10",c:"dkR",t:"Death save",p:"Roll a plain <b>d20</b>, no bonus.<div class='eg'>10 or more: success. 9 or less: fail. Natural 20: back up with 1 HP. Natural 1: two fails.</div>",b:[["Done","pri",X.bclose]]})]])})}
function gFightBox(){const p=pf(),b=GT(),c=p.cast,d=b.done||{},chips=[];
 if(!b.on)return `<div class="frame dkG"><div class="fi bst"><div class="port bport gport">${port()}</div><h1>Ready for battle?</h1><p>Roll initiative in real life: <b>d20 ${sg(p.init)}</b>.<br>Tell the DM your number, then tap start.</p>
  <button class="bgb lv1 bstart" data-gb="start"><img src="img/d-battle.jpg" alt=""><span>Start combat<small>Roll initiative first: d20 ${sg(p.init)}</small></span></button><button class="btn ghost" data-groll="1d20${sg(p.init)}" data-gwhat="Initiative" data-ginit="1">Roll it for me</button></div></div>`;
 if(st.conc)chips.push(`Concentrating: ${esc(st.conc)}`);if(st.rg)chips.push("Raging");
 const pw=p.res.filter(r=>!r.pool&&r.max<=12).map(r=>{const l=resL(r.k);return `<div class="bsl bpw${l?"":" none"}"><img src="img/a-star.jpg" alt=""><small>${esc(r.n)}</small><i>${Array.from({length:r.max},(_,j)=>`<u class="${j<l?"":"x"}"></u>`).join("")}</i></div>`}).join("");
 const u=g().sl||[],sl=c?c.slots.map((n,i)=>n?`<div class="bsl${(n-(u[i]||0))>0?"":" none"}"><span class="lgem lv${Math.min(5,i+1)}">${i+1}</span><small>${ORDN[i+1]}</small><i>${Array.from({length:n},(_,j)=>`<u class="${j<n-(u[i]||0)?"":"x"}"></u>`).join("")}</i></div>`:"").join(""):"";
 return `<div class="frame dkG"><div class="fi">
  <div class="btop"><div class="port bmini gport">${port()}</div><div class="bround"><small>ROUND</small><b>${b.r}</b></div><div class="bhp"><div class="hp2"><small>HP</small><div><b>${curHP()}</b><span>/ ${maxHP()}</span></div>${g().thp?`<i>+${g().thp} temp</i>`:""}</div><div class="bar${curHP()/maxHP()<.34?" low":""}"><div style="width:${Math.max(0,Math.min(100,curHP()/maxHP()*100))}%"></div></div></div></div>
  <div class="bgo"><button class="bgb lv1" data-gt="turn"><img src="img/d-battle.jpg" alt=""><span>My turn<small>Move · Action · Bonus</small></span></button><button class="bgb lv5" data-gt="hit"><img src="img/a-skull.jpg" alt=""><span>I got hit<small>Damage${bb2()}</small></span></button></div><button class="bgb dkS svbtn" data-gt="save"><img src="img/a-ward.jpg" alt=""><span>Saving throw<small>Pick STR, DEX, CON, INT, WIS or CHA</small></span></button>
  <div class="bsteps">${GSTEPS.map(([t,im],i)=>`<button class="bstep${d[i]?" done":""}" data-gt="s${i}"><span class="gem">${d[i]?"✓":`<img src="img/${im}.jpg" alt="">`}</span>${t}</button>`).join("")}</div>
  ${chips.length?`<div class="bchips">${chips.map(c=>`<span>${c}</span>`).join("")}</div>`:""}
  ${pw?`<div class="bslh">Powers left</div><div class="bslots bpws">${pw}</div>`:""}${sl?`<div class="bslh">Spell slots left</div><div class="bslots">${sl}</div>`:""}
  <div class="hpc bhpc"><input id="gAmt" type="number" inputmode="numeric" min="0" placeholder="0" aria-label="Amount"><button class="btn heal" data-ghp="heal">HEAL</button><button class="btn tmp" data-ghp="tmp">TEMP</button></div>
  ${curHP()<=0?deathBox():""}
  <button class="btn ghost bend" data-gb="end">End combat</button></div></div>`}
function bb2(){const bb=st.gen.b;return bb.cls=="rogue"&&bb.level>=5?" · Uncanny Dodge":st.rg?" · Rage":""}+(st.conc?" · Concentration":"")
app.addEventListener("click",e=>{if(!isGen()||PTY.ro)return;const t=e.target.closest("[data-gt]");if(!t)return;const a=t.dataset.gt;
 if(a=="turn")gTurn();else if(a=="hit")gHitFlow();else if(a=="save")gSaveFlow();else if(a[0]=="s")[gMove,gAction,gBonus,gExtra][+a[1]]()});
