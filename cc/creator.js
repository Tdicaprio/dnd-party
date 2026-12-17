// Character creator + sheet for party members (5e 2014 rules). Uses window.CDATA (free rules data) and window.CX (extra PHB options).
(()=>{
const D=window.CDATA,X=window.CX;
// SRD data fixes: Rogue gets two expertise picks at 1st level (skills or thieves' tools); text fixes for the later picks
(()=>{try{const R=D.classes.rogue,B=D.classes.bard;const f1=R&&R.f.find(f=>f.i=="rogue-expertise-1");if(f1&&f1.ch){f1.ch.n=2;if(!f1.ch.o.some(o=>o[0]=="thieves-tools"))f1.ch.o.push(["thieves-tools","Thieves' Tools",""])}
 const f2=R&&R.f.find(f=>f.i=="rogue-expertise-2");if(f2)f2.x="At 6th level, choose two more of your proficiencies (skills or thieves' tools) to gain expertise.";
 const b2=B&&B.f.find(f=>f.i=="bard-expertise-2");if(b2)b2.x="At 10th level, choose two more of your skill proficiencies to gain expertise."}catch(e){}})();
const PHBR=new Set(Object.keys(D.races));
if(X.races&&!D.races.aasimar)for(const[k,r]of Object.entries(X.races)){const tr=r.tr.map(([n,x],i)=>{const id="x-"+k+"-"+i;D.traits[id]={n,x};return id});D.races[k]=Object.assign({},r,{abo:r.abo||null,tr,sub:[],skf:[],skc:r.skc||null})}
const AB=["STR","DEX","CON","INT","WIS","CHA"];
const ABN={STR:"Strength",DEX:"Dexterity",CON:"Constitution",INT:"Intelligence",WIS:"Wisdom",CHA:"Charisma"};
const ABX={STR:"Hit hard, lift, climb",DEX:"Dodge, aim, sneak",CON:"Hit points, stay standing",INT:"Know things, wizard magic",WIS:"Notice things, cleric and druid magic",CHA:"Talk, bard/sorcerer/warlock/paladin magic"};
const PRIME={artificer:["INT","CON","DEX"],barbarian:["STR","CON","DEX"],bard:["CHA","DEX","CON"],cleric:["WIS","CON","STR"],druid:["WIS","CON","DEX"],fighter:["STR","CON","DEX"],monk:["DEX","WIS","CON"],paladin:["STR","CHA","CON"],ranger:["DEX","WIS","CON"],rogue:["DEX","CON","WIS"],sorcerer:["CHA","CON","DEX"],warlock:["CHA","CON","DEX"],wizard:["INT","CON","DEX"]};
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const mod=v=>Math.floor((v-10)/2),sg=n=>(n>=0?"+":"")+n,pb=L=>2+Math.floor((L-1)/4);
const SP={};for(const s of D.spells)SP[s.i]=s;
const SPN={};for(const s of D.spells)SPN[s.n.toLowerCase()]=s;
const FEAT={};for(const f of X.feats)FEAT[f[0]]=f;
const BG={};for(const g of X.backgrounds)BG[g[0]]=g;
const SKL=Object.keys(D.skills);
const ord=n=>n+(n==1?"st":n==2?"nd":n==3?"rd":"th");
const subOf=k=>D.subraces[k]||X.subraces[k];
const sclOf=k=>D.subclasses[k]||X.subclasses[k];
const cls=b=>D.classes[b.cls];
const lvl=b=>cls(b)&&cls(b).lv[b.level]||{};
function subsFor(r){const o=[];for(const k in X.subraces)if(X.subraces[k].r==r&&r=="human")o.push(k);for(const k in D.subraces)if(D.subraces[k].r==r)o.push(k);for(const k in X.subraces)if(X.subraces[k].r==r&&r!="human")o.push(k);return o}
function sclsFor(c){const o=[];for(const k in D.subclasses)if(D.subclasses[k].c==c)o.push(k);for(const k in X.subclasses)if(X.subclasses[k].c==c)o.push(k);return o}
const needSub=b=>b.cls&&b.level>=X.subLevel[b.cls];

// ---------- rules maths ----------
function raceBonuses(b){const r=D.races[b.race],s=subOf(b.sub),o=[];if(!r)return o;
 if(!(s&&s.replace))for(const k in r.ab)o.push([k,r.ab[k]]);if(s)for(const k in s.ab)o.push([k,s.ab[k]]);return o}
function racial(b){const r=D.races[b.race],o={};if(!r)return o;
 const add=(k,v)=>o[k]=(o[k]||0)+v;const co=b.co&&Array.isArray(b.coa)?b.coa:null;
 raceBonuses(b).forEach(([k,v],i)=>add(co&&v>0&&co[i]?co[i]:k,v));
 const ar=aboRule(b);for(const k of b.abo||[])add(k,(ar&&ar.v)||1);return o}
function aboRule(b){const s=subOf(b.sub);return (s&&s.abo)||(D.races[b.race]||{}).abo||null}
function asiCount(b){return lvl(b).asi||0}
function asiBonus(b){const o={};(b.asi||[]).slice(0,asiCount(b)).forEach(a=>{if(!a)return;if(a.t=="asi")for(const k of a.a||[])o[k]=(o[k]||0)+(a.a.length==1?2:1);if(a.t=="feat"&&a.fa)o[a.fa]=(o[a.fa]||0)+1});
 if(b.vf&&b.vf.fa&&isVariant(b))o[b.vf.fa]=(o[b.vf.fa]||0)+1;return o}
const isVariant=b=>b.sub=="variant-human"||b.race=="custom-lineage";
const raceSkc=b=>(subOf(b.sub)||{}).skc||(D.races[b.race]||{}).skc||X.raceSkillChoice[b.race]||(isVariant(b)?{n:1}:null);
const arr=v=>Array.isArray(v)?v:[];
const raceSk=b=>[...arr(X.raceSkills[b.race]),...arr((D.races[b.race]||{}).sk),...arr((subOf(b.sub)||{}).sk)];
function scores(b){const r=racial(b),a=asiBonus(b),o={};for(const k of AB)o[k]=Math.min(20,(b.base&&b.base[k]||8)+(r[k]||0)+(a[k]||0));return o}
function featList(b){const o=[];(b.asi||[]).slice(0,asiCount(b)).forEach(a=>{if(a&&a.t=="feat"&&a.f)o.push(a)});if(isVariant(b)&&b.vf&&b.vf.f)o.push(b.vf);return o}
function bgSkills(b){const g=BG[b.bg];if(!g)return[];return g[2].map((s,i)=>(b.bgr||{})[i]||s)}
function fixedSkills(b){const s=new Set();raceSk(b).forEach(x=>s.add(x));(b.rsk||[]).forEach(x=>s.add(x));bgSkills(b).forEach(x=>s.add(x));return s}
function allSkills(b){const s=fixedSkills(b);(b.csk||[]).forEach(x=>s.add(x));featList(b).forEach(f=>(f.sk||[]).forEach(x=>s.add(x)));return s}
function feats(b){const c=cls(b);if(!c)return[];const L=b.level,out=c.f.filter(f=>f.lv<=L).map(f=>({...f,src:c.n}));
 const sc=D.subclasses[b.scl];if(sc&&needSub(b))sc.f.filter(f=>f.lv<=L).forEach(f=>out.push({...f,src:sc.n}));
 const xs=X.subclasses[b.scl];if(xs&&xs.fx&&needSub(b))xs.fx.filter(f=>f[0]<=L).forEach(([lv,n,x],j)=>out.push({n,lv,x,i:"x-"+b.scl+"-"+j,src:xs.n}));
 if(X.opt&&X.opt[b.cls])X.opt[b.cls].filter(f=>f[0]<=L).forEach(([lv,n,x],j)=>out.push({n,lv,x,i:"opt-"+b.cls+"-"+j,src:"Optional (Tasha's)"}));
 return out}
function choiceFeats(b){return feats(b).filter(f=>f.ch&&f.ch.k!="exp")}
function expFeats(b){return feats(b).filter(f=>f.ch&&f.ch.k=="exp")}
function choiceN(b,f){if(f.ch.k=="inv")return (lvl(b).cs||{}).invocations_known||0;if(f.ch.k=="inf")return (lvl(b).cs||{}).infusions_known||0;return f.ch.n||1}
function expertise(b){const s=new Set();expFeats(b).forEach(f=>((b.ch||{})[f.i]||[]).forEach(x=>s.add(x)));return s}
function casting(b){const c=cls(b);if(!c)return null;const L=b.level,sc=lvl(b).sc,xs=X.subclasses[b.scl];
 const pick=t=>{let v=0;for(const k in t)if(+k<=L)v=t[k];return v};
 if(xs&&xs.cast&&L>=3){const ca=xs.cast,sl=pick(ca.slots)||[];return{ab:"INT",list:ca.list,cantrips:pick(ca.cantrips),known:pick(ca.known),slots:sl,max:sl.length,note:xs.c=="fighter"?"Most should be abjuration or evocation spells.":"Most should be enchantment or illusion spells. Mage Hand is free."}}
 if(!sc||!c.spa)return null;
 const slots=[];for(let i=1;i<=9;i++)slots.push(sc["spell_slots_level_"+i]||0);while(slots.length&&!slots[slots.length-1])slots.pop();
 const max=slots.length;if(!max&&!sc.cantrips_known)return null;
 const S=scores(b),m=mod(S[c.spa]),p=X.prepared[b.cls];
 const o={ab:c.spa,list:b.cls,cantrips:sc.cantrips_known||0,slots,max,pact:b.cls=="warlock"};
 if(p=="full")o.prep=Math.max(1,m+L);else if(p=="half")o.prep=Math.max(1,m+Math.floor(L/2));else if(p=="halfup")o.prep=Math.max(1,m+Math.ceil(L/2));else if(p=="book"){o.book=6+2*(L-1);o.prep=Math.max(1,m+L)}else o.known=sc.spells_known||0;
 if(b.cls=="bard"){o.any=(L>=10?2:0)+(L>=14?2:0)+(L>=18?2:0);if(b.scl=="lore"&&L>=6)o.extraAny=2}
 return o}
function alwaysSpells(b){const out=[];if(!needSub(b)||b.cls=="warlock")return out;const s=D.subclasses[b.scl];
 if(s&&b.scl!="land")s.sp.filter(x=>x.lv<=b.level).forEach(x=>SP[x.i]&&out.push(SP[x.i].n));
 const xs=X.subclasses[b.scl];if(xs&&xs.sp)xs.sp.filter(x=>x[0]<=b.level).forEach(x=>out.push(...x.slice(1)));return out}
function expanded(b){if(b.cls!="warlock"||!needSub(b))return[];const s=D.subclasses[b.scl],o=[];if(s)s.sp.filter(x=>x.lv<=b.level).forEach(x=>o.push(x.i));
 const xs=X.subclasses[b.scl];if(xs&&xs.sp)xs.sp.filter(x=>x[0]<=b.level).forEach(x=>[x[1],x[2]].filter(Boolean).forEach(n=>{const z=SPN[String(n).toLowerCase()];if(z)o.push(z.i)}));return o}
function racialSpells(b){const o=[];const s=subOf(b.sub),r=D.races[b.race]||{};if(s&&s.rsp)s.rsp.forEach(i=>SP[i]&&o.push(SP[i].n));
 for(const[n,l]of[...(r.rsp||[]),...((s&&s.rsps)||[])])if(b.level>=l)o.push(n);
 if(b.race=="tiefling"){const t=(s&&s.tsp)||["Thaumaturgy","Hellish Rebuke","Darkness"];o.push(t[0]);if(b.level>=3)o.push(t[1]);if(b.level>=5)o.push(t[2])}if(b.sub=="high-elf"&&b.hec&&SP[b.hec])o.push(SP[b.hec].n);return o}
function hp(b){const c=cls(b);if(!c)return 0;const S=scores(b),L=b.level,cm=mod(S.CON);let h=c.hd+cm+(L-1)*(c.hd/2+1+cm);
 if(b.sub=="hill-dwarf")h+=L;if(featList(b).some(f=>f.f=="tough"))h+=2*L;if(b.scl=="draconic")h+=L;return Math.max(1,h)}
function speed(b){const r=D.races[b.race];let s=(subOf(b.sub)||{}).sp||(r?r.sp:30);const L=b.level;
 if(b.cls=="monk"&&L>=2)s+=L>=18?30:L>=14?25:L>=10?20:L>=6?15:10;if(b.cls=="barbarian"&&L>=5)s+=10;if(featList(b).some(f=>f.f=="mobile"))s+=10;return s}
function gearItems(b){const c=cls(b);if(!c)return[];const o=[];c.eq.forEach(([i,q])=>o.push([i,q]));
 (c.eqo||[]).forEach((g,gi)=>{const pick=(b.eq||{})[gi];const opts=g.from&&g.from.options||[];const op=opts[pick==null?0:pick];if(!op)return;
  const one=x=>{if(x.option_type=="counted_reference")o.push([x.of.index,x.count]);else if(x.option_type=="choice"){const v=(b.eqc||{})[gi+"-"+opts.indexOf(op)];if(v)o.push([v,1])}else if(x.option_type=="multiple")x.items.forEach(one)};
  if(g.from.option_set_type=="equipment_category"){const v=(b.eqc||{})[gi+"-c"];if(v)o.push([v,1])}else one(op)});return o}
function ac(b){const S=scores(b),d=mod(S.DEX),R=D.races[b.race]||{};let best=R.nat=="tortle"?17:R.nat=="lizard"?13+d:10+d,armored=false,shield=false;
 for(const[i]of gearItems(b)){const e=D.eq[i];if(!e||!e.ac)continue;if(e.acat=="Shield"){shield=true;continue}
  const v=e.ac[0]+(e.ac[1]?Math.min(d,e.ac[2]==null?99:e.ac[2]):0);if(v>best){best=v;armored=true}}
 if(!armored){if(b.cls=="barbarian")best=Math.max(best,10+d+mod(S.CON));if(b.cls=="monk"&&!shield)best=Math.max(best,10+d+mod(S.WIS));if(b.scl=="draconic")best=Math.max(best,13+d)}
 if(shield)best+=2;if(R.acp)best+=1;if(armored&&Object.values(b.ch||{}).flat().some(x=>/defense$/.test(x)))best+=1;return best}
function saves(b){const s=new Set((cls(b)||{}).sv||[]);featList(b).forEach(f=>{if(f.f=="resilient"&&f.fa)s.add(f.fa)});if(b.cls=="monk"&&b.level>=14)AB.forEach(a=>s.add(a));return s}
function line(b){const s=subOf(b.sub),r=D.races[b.race],c=cls(b);return [s&&!/human/.test(b.sub)?s.n:(r?r.n:""),c?c.n:"","level "+b.level].filter(Boolean).join(" · ")}

// ---------- steps ----------
const STEPS=[
 {id:"name",t:"Who are you?"},
 {id:"race",t:"Pick your race"},
 {id:"class",t:"Pick your class"},
 {id:"bg",t:"Pick your background"},
 {id:"look",t:"How do you look?"},
 {id:"abil",t:"Set your ability scores"},
 {id:"asi",t:"Level-up boosts",show:b=>asiCount(b)>0||isVariant(b)},
 {id:"skills",t:"Choose your skills"},
 {id:"choices",t:"Class choices",show:b=>choiceFeats(b).length>0||expFeats(b).length>0},
 {id:"spells",t:"Choose your spells",show:b=>!!casting(b)||b.sub=="high-elf"},
 {id:"gear",t:"Pick your gear",show:b=>!!cls(b)&&(cls(b).eqo||[]).length>0},
 {id:"review",t:"Ready to go"}];
const vis=b=>STEPS.filter(s=>!s.show||s.show(b));

const card=(on,attrs,title,sub,extra)=>`<button type="button" class="cc-o${on?" on":""}" ${attrs}><b>${esc(title)}</b>${sub?`<small>${esc(sub)}</small>`:""}${extra||""}</button>`;
const chip=(on,attrs,t)=>`<button type="button" class="cc-c${on?" on":""}" ${attrs}>${esc(t)}</button>`;
const sel=(attrs,opts,v,ph)=>`<select class="cc-s" ${attrs}><option value="">${esc(ph||"Choose…")}</option>${opts.map(([k,n])=>`<option value="${esc(k)}"${k==v?" selected":""}>${esc(n)}</option>`).join("")}</select>`;
const H=(t,s)=>`<h3 class="cc-h">${esc(t)}</h3>${s?`<p class="cc-p">${s}</p>`:""}`;
const skn=k=>D.skills[k]?D.skills[k][0]:k;

const R={};
R.name=b=>`${H("Character name","What does everyone call you?")}<input class="cc-i" data-in="name" maxlength="40" value="${esc(b.name||"")}" placeholder="e.g. Lyra Swiftwind" autocomplete="off">
 ${H("Level","Everyone in this campaign starts at level 10.")}<div class="cc-row">${[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20].map(n=>chip(b.level==n,`data-set="level" data-v="${n}" data-num="1"`,n)).join("")}</div>`;
R.race=b=>{const rc=([k,r])=>card(b.race==k,`data-set="race" data-v="${k}" data-reset="sub,abo,rsk,anc,vf,hec,co,coa"`,r.n,[Object.entries(r.ab).map(([a,v])=>`${a} ${sg(v)}`).join(", ")+(r.abo?`, +1 to ${r.abo.n} more`:""),`${r.sp} ft`].filter(Boolean).join(" · ")),ents=Object.entries(D.races);
 let h=H("Player's Handbook")+`<div class="cc-g">${ents.filter(([k])=>PHBR.has(k)).map(rc).join("")}</div>`+H("From other books","Volo's, Mordenkainen's, Elemental Evil, Eberron, Theros and more.")+`<div class="cc-g">${ents.filter(([k])=>!PHBR.has(k)).map(rc).join("")}</div>`;
 const r=D.races[b.race];if(!r)return h;
 h+=`<div class="cc-tr">${r.tr.map(t=>D.traits[t]?`<p><b>${esc(D.traits[t].n)}.</b> ${esc(D.traits[t].x)}</p>`:"").join("")}</div>`;
 const subs=subsFor(b.race);if(subs.length)h+=H("Subrace")+`<div class="cc-g">${subs.map(k=>{const s=subOf(k);return card(b.sub==k,`data-set="sub" data-v="${k}" data-reset="abo,vf,hec,rsk,coa"`,s.n,(Object.entries(s.ab).map(([a,v])=>`${a} ${sg(v)}`).join(", ")+" ").trim()+(s.x?" · "+s.x:""))}).join("")}</div>`;
 const rb=raceBonuses(b).filter(x=>x[1]>0);
 if(rb.length&&b.race!="custom-lineage"){h+=H("Customise your origin","Optional rule from Tasha's: move your race's ability bonuses to any abilities, each to a different one.")+`<div class="cc-row">${chip(!b.co,`data-set="co" data-v="" data-reset="coa"`,"Standard bonuses")}${chip(!!b.co,`data-set="co" data-v="1"`,"Move my bonuses")}</div>`;
  if(b.co){const co=b.coa||[];h+=`<div class="cc-ab">${raceBonuses(b).map(([k,v],i)=>v>0?`<div class="cc-abr"><div><b>+${v}</b><small>normally ${ABN[k]}</small></div>${sel(`data-sel="coa.${i}"`,AB.map(a=>[a,ABN[a]]),co[i]||k,"")}<div></div></div>`:"").join("")}</div>`}}
 const ar=aboRule(b);if(ar)h+=H(`Pick ${ar.n} abilities to get +${ar.v||1}`)+`<div class="cc-row">${ar.of.map(a=>chip((b.abo||[]).includes(a),`data-tog="abo" data-v="${a}" data-max="${ar.n}"`,a)).join("")}</div>`;
 const rs=raceSkc(b);if(rs)h+=H(`Pick ${rs.n} skill${rs.n>1?"s":""}`)+`<div class="cc-row">${SKL.filter(s=>!rs.of||rs.of.includes(s)).filter(s=>!raceSk(b).includes(s)).map(s=>chip((b.rsk||[]).includes(s),`data-tog="rsk" data-v="${s}" data-max="${rs.n}"`,skn(s))).join("")}</div>`;
 if(b.race=="dragonborn")h+=H("Dragon ancestor","Sets your breath weapon and what damage you resist.")+`<div class="cc-g">${X.dragon.map(([k,n,dt,sh])=>card(b.anc==k,`data-set="anc" data-v="${k}"`,n+" dragon",dt+" · "+sh)).join("")}</div>`;
 if(isVariant(b))h+=H("Your level 1 feat")+featPicker(b,"vf");
 return h};
R.class=b=>{let h=`<div class="cc-g">${Object.entries(D.classes).map(([k,c])=>card(b.cls==k,`data-set="cls" data-v="${k}" data-reset="scl,csk,ch,spl,can,bk,any,eq,eqc,asi"`,c.n,`d${c.hd} hit die · ${PRIME[k][0]}${c.spa?" · casts spells":""}`)).join("")}</div>`;
 const c=cls(b);if(!c)return h;
 h+=`<div class="cc-tr">${feats(b).filter(f=>f.src==c.n).map(f=>`<p><b>${esc(f.n)}</b> <i>(level ${f.lv})</i>. ${esc(f.x)}</p>`).join("")}</div>`;
 if(needSub(b))h+=H(`Pick your ${({artificer:"Artificer Specialist",barbarian:"Primal Path",bard:"Bard College",cleric:"Divine Domain",druid:"Druid Circle",fighter:"Martial Archetype",monk:"Monastic Tradition",paladin:"Sacred Oath",ranger:"Ranger Archetype",rogue:"Roguish Archetype",sorcerer:"Sorcerous Origin",warlock:"Otherworldly Patron",wizard:"Arcane Tradition"})[b.cls]}`)+`<div class="cc-g">${sclsFor(b.cls).map(k=>{const s=sclOf(k);return card(b.scl==k,`data-set="scl" data-v="${k}" data-reset="ch"`,s.n,s.x)}).join("")}</div>`;
 return h};
R.bg=b=>{let h=`<p class="cc-p">Your life before adventuring. Each gives two skills.</p><div class="cc-g">${X.backgrounds.map(([k,n,sk,f])=>card(b.bg==k,`data-set="bg" data-v="${k}" data-reset="bgr"`,n,sk.map(skn).join(", ")+" · "+f)).join("")}</div>`;
 const g=BG[b.bg];if(!g)return h;const fixed=new Set([...raceSk(b),...(b.rsk||[])]);
 g[2].forEach((s,i)=>{if(fixed.has(s))h+=H(`You already have ${skn(s)}`,"Pick a different skill instead.")+sel(`data-sel="bgr.${i}"`,SKL.filter(x=>!fixed.has(x)&&!g[2].includes(x)).map(x=>[x,skn(x)]),(b.bgr||{})[i])});
 return h};
const LOOK={
 body:["Feminine","Masculine","Androgynous"],age:["Young","Adult","Middle-aged","Old"],build:["Slim","Average","Athletic","Muscular","Stocky","Heavy"],
 hair:["Bald","Shaved sides","Short","Messy","Long","Braided","Ponytail","Topknot","Curly","Mohawk"],
 hairc:[["black","#1b1b1f"],["dark brown","#3b2618"],["brown","#6b4423"],["auburn","#8a3b1e"],["red","#b5371f"],["blond","#d8b45a"],["platinum","#e8e2cf"],["grey","#8d8d92"],["white","#f2f2f2"],["blue","#3a6fd8"],["green","#3f9a5a"],["purple","#7a45c2"]],
 beard:["None","Stubble","Short beard","Long beard","Braided beard","Moustache"],
 eyes:[["brown","#6b4423"],["hazel","#8e7a3c"],["green","#3f9a5a"],["blue","#3a6fd8"],["grey","#8d8d92"],["amber","#d08a1e"],["violet","#7a45c2"],["red","#c0392b"],["gold","#e0b43a"],["black","#111"]],
 col:[["crimson","#a3202c"],["royal blue","#2b4fb5"],["forest green","#2f6b3a"],["black","#1b1b1f"],["white","#ecebe6"],["gold","#c9a227"],["purple","#5e2f8f"],["teal","#1f8a8a"],["brown","#6b4423"],["silver grey","#9aa0a8"]]};
function skins(b){if(b.race=="tiefling")return[["crimson","#9b2a2a"],["deep red","#6d1a1a"],["purple","#5b3277"],["blue","#2f4f8f"],["ashen","#8a8077"],["human-toned","#c58c6b"]];
 if(b.race=="dragonborn"){const d={black:"#1d1d22",blue:"#2b5fc2",brass:"#b8913a",bronze:"#8c5a2b",copper:"#b0603a",gold:"#d6a93a",green:"#2f7a3e",red:"#a3202c",silver:"#b8bfc6",white:"#e8ecef"};return Object.entries(d).map(([k,v])=>[k+" scales",v])}
 if(b.sub=="drow")return[["obsidian","#22222a"],["dark grey","#3a3a44"],["blue-black","#1c2333"],["violet-grey","#3e3448"]];
 const H0=[["pale","#f1d6c4"],["fair","#e4b99a"],["light brown","#c58c6b"],["olive","#a97b52"],["brown","#7a4e2d"],["dark brown","#4a2c1a"]];
 const SUB={"shadar-kai":[["ashen grey","#8d8f93"],["pale grey","#b9bcc2"],["bone white","#e6e2da"],["slate","#5d636c"],["blue-grey","#7a8796"],["shadow black","#2a2b30"]],
  eladrin:[["spring green","#a9c98d"],["summer gold","#d8b25a"],["autumn copper","#b86a3a"],["winter blue","#bcd3e6"],["moonlit silver","#d9dde3"]],
  "sea-elf":[["sea green","#6fa58f"],["ocean blue","#4f7fa8"],["teal","#3f8a8a"],["pearl","#e9e4da"],["silver-blue","#a9bccb"]],
  "pallid-elf":[["moon white","#efeef0"],["pale lavender","#d8cfe3"],["silver-grey","#b7b9c0"],["pale blue","#cfdbe6"]],
  "air-genasi":[["sky blue","#9cc3e6"],["pale grey","#c9ced6"],["cloud white","#eef2f6"]],"earth-genasi":[["stone grey","#7d7a72"],["clay","#9a6a4a"],["dark earth","#4e3b2a"],["mossy","#6c7a4f"]],
  "fire-genasi":[["ember red","#b0412a"],["charcoal","#2c2624"],["flame orange","#d6702e"],["ash grey","#8b8580"]],"water-genasi":[["sea green","#5f9c88"],["deep blue","#2f5f8f"],["teal","#3f8a8a"]],
  githyanki:[["yellow","#c9b45a"],["mottled green","#7d8a4f"],["sallow","#b9a978"]],githzerai:[["yellow","#c9b45a"],["pale green","#a3b07a"],["sallow","#b9a978"]],
  "duergar":[["ash grey","#8a8a86"],["slate","#5d636c"],["iron grey","#6f6f72"]],"deep-gnome":[["stone grey","#8a8580"],["grey-brown","#7a6e62"],["slate","#5d636c"]],
  "protector-aasimar":null,"scourge-aasimar":null,"fallen-aasimar":null};
 const RC={elf:[...H0,["golden","#d9b36c"],["copper","#b87333"],["bronze","#a0724a"],["ivory","#f3ead8"]],
  aasimar:[...H0,["radiant gold","#e8c66a"],["silver-touched","#d9dde3"],["pearl","#f2ece2"]],
  goliath:[["stone grey","#9a978f"],["grey-brown","#8a7a68"],["slate with dark marks","#6d6c6a"],["pale stone","#c9c4ba"]],
  firbolg:[["blue-grey","#8396a8"],["grey-pink","#c4a6a6"],["sky grey","#a9b6c2"],["mossy grey","#8f9a85"]],
  triton:[["sea blue","#4f7fa8"],["teal","#3f8a8a"],["silver-blue","#a9bccb"],["green-blue","#4d8c7a"]],
  tabaxi:[["tawny fur","#c99a5a"],["spotted gold","#d8b25a"],["black fur","#232326"],["snow fur","#ecebe6"],["striped orange","#d6702e"],["grey fur","#8f8f92"]],
  lizardfolk:[["green scales","#4f7a3e"],["brown scales","#7a5a3a"],["grey scales","#7d807a"],["red scales","#8f3a2a"]],
  kenku:[["black feathers","#1f1f24"],["brown feathers","#5a4030"],["grey feathers","#6c6c70"]],aarakocra:[["red plumage","#a3202c"],["blue plumage","#2b5fc2"],["brown plumage","#7a4e2d"],["white plumage","#eef0f2"],["gold plumage","#d6a93a"]],
  tortle:[["green shell","#5f7f4a"],["brown shell","#7a5a3a"],["olive shell","#8f8a55"]],warforged:[["steel","#8f969e"],["bronze","#a0724a"],["dark iron","#3e4146"],["stone","#9a978f"],["wood and steel","#7a5a3a"]],
  bugbear:[["brown fur","#7a5a3a"],["red-brown","#8f4a2a"],["yellow-brown","#a88a4a"]],goblin:[["green","#6c8a3e"],["yellow-green","#a3a04a"],["orange","#c9783a"],["grey","#7d807a"]],
  hobgoblin:[["red-orange","#b0502a"],["dark red","#7a2a22"],["grey-red","#8a5a52"]],kobold:[["red scales","#8f3a2a"],["brown scales","#7a5a3a"],["black scales","#26262a"],["blue scales","#2f4f8f"]],
  orc:[["grey-green","#7d8f6a"],["green","#5f7f4a"],["grey","#8a8a86"]],"yuan-ti":[...H0,["with green scales","#4f7a3e"],["with red scales","#8f3a2a"]],
  changeling:[["chalk white","#eceae6"],["pale grey","#c9ccd2"],["pale blue","#cfdbe6"]],shifter:[...H0,["with grey fur","#8f8f92"],["with brown fur","#7a5a3a"]],
  centaur:[...H0],minotaur:[["brown fur","#6a4a30"],["black fur","#232326"],["white fur","#e6e2da"],["red-brown","#8f4a2a"]],satyr:[...H0],leonin:[["golden fur","#d8b25a"],["tawny","#c99a5a"],["dark brown","#5a4030"],["white","#ecebe6"]],kalashtar:[...H0],gnome:[...H0,["grey","#9a978f"]],dwarf:[...H0,["grey","#8a8a86"]]};
 if(SUB[b.sub])return [...SUB[b.sub],...(RC[b.race]||[])];if(RC[b.race])return RC[b.race];
 if(b.race=="half-orc")return[["grey-green","#7d8f6a"],["green","#5f7f4a"],["grey","#8a8a86"],["olive","#8f8a55"],["tan","#b58a62"]];
 return[["pale","#f1d6c4"],["fair","#e4b99a"],["light brown","#c58c6b"],["olive","#a97b52"],["brown","#7a4e2d"],["dark brown","#4a2c1a"]]}
const sw=(path,list,cur)=>`<div class="cc-row">${list.map(([n,h])=>`<button type="button" class="cc-sw${cur==n?" on":""}" data-set="${path}" data-v="${esc(n)}" style="--c:${h}" aria-label="${esc(n)}" title="${esc(n)}"></button>`).join("")}</div><p class="cc-p cc-sm">${cur?esc(cur):"Tap a colour"}</p>`;
R.look=b=>{const L=b.look||{};const ch=(k,list)=>`<div class="cc-row">${list.map(v=>chip(L[k]==v,`data-set="look.${k}" data-v="${esc(v)}"`,v)).join("")}</div>`;
 return `<p class="cc-p">This is used to paint your character's portrait card. Skip anything you don't mind about.</p>
 ${H("Look")}${ch("body",LOOK.body)}${H("Age")}${ch("age",LOOK.age)}${H("Build")}${ch("build",LOOK.build)}
 ${H(b.race=="dragonborn"?"Scales":"Skin")}${sw("look.skin",skins(b),L.skin)}
 ${b.race=="dragonborn"?"":H("Hair")+ch("hair",LOOK.hair)+sw("look.hairc",LOOK.hairc,L.hairc)}
 ${b.race=="dragonborn"||b.race=="elf"||b.race=="half-elf"?"":H("Facial hair")+ch("beard",LOOK.beard)}
 ${H("Eyes")}${sw("look.eyes",LOOK.eyes,L.eyes)}
 ${H("Main outfit colour")}${sw("look.c1",LOOK.col,L.c1)}${H("Second colour")}${sw("look.c2",LOOK.col,L.c2)}
 ${H("Anything else?","Scars, tattoos, horns, jewellery, a pet, a pose… one short line.")}<input class="cc-i" data-in="look.x" maxlength="140" value="${esc(L.x||"")}" placeholder="e.g. scar over left eye, curled horns, silver earrings" autocomplete="off">`};
const COST={8:0,9:1,10:2,11:3,12:4,13:5,14:7,15:9};
R.abil=b=>{const m=b.method||"array",base=b.base||{},r=racial(b),a=asiBonus(b);
 let h=`<div class="cc-row">${chip(m=="array",`data-set="method" data-v="array" data-reset="base"`,"Standard array")}${chip(m=="buy",`data-set="method" data-v="buy" data-reset="base"`,"Point buy")}${chip(m=="roll",`data-set="method" data-v="roll" data-reset="base"`,"🎲 I rolled")}<button type="button" class="cc-c" data-sug="1">${m=="roll"?"✨ Arrange for my class":"✨ Suggest for my class"}</button></div>`;
 if(m=="buy"){const used=AB.reduce((s,k)=>s+COST[base[k]||8],0);h+=`<p class="cc-p">Spend <b>27 points</b>. Left: <b>${27-used}</b>. Scores go from 8 to 15 before bonuses.</p>`}
 else if(m=="roll")h+=`<p class="cc-p">Enter the six scores you rolled at the table, before race bonuses. Tap <b>Arrange for my class</b> to move your best rolls to the abilities your class needs.</p>`;
 else h+=`<p class="cc-p">Give each of <b>15, 14, 13, 12, 10, 8</b> to one ability.</p>`;
 const usedV=AB.map(k=>base[k]).filter(Boolean);
 h+=`<div class="cc-ab">${AB.map(k=>{const v=base[k]||(m=="buy"?8:0),tot=Math.min(20,(v||8)+(r[k]||0)+(a[k]||0));
  const ctl=m=="buy"?`<div class="cc-pm"><button type="button" class="cc-c" data-pb="${k}" data-d="-1">−</button><b>${v}</b><button type="button" class="cc-c" data-pb="${k}" data-d="1">+</button></div>`
   :m=="roll"?sel(`data-sel="base.${k}" data-num="1"`,Array.from({length:16},(_,i)=>18-i).map(x=>[x,String(x)]),v||"","–")
   :sel(`data-sel="base.${k}" data-num="1"`,[15,14,13,12,10,8].filter(x=>x==v||usedV.filter(y=>y==x).length<1).map(x=>[x,String(x)]),v||"","–");
  return `<div class="cc-abr"><div><b>${ABN[k]}</b><small>${ABX[k]}</small></div>${ctl}<div class="cc-tot"><small>${r[k]?"race "+sg(r[k]):""}${a[k]?" boost +"+a[k]:""}</small><b>${v?tot:"–"}</b><i>${v?sg(mod(tot)):""}</i></div></div>`}).join("")}</div>`;
 return h};
function featPicker(b,path){const cur=path=="vf"?(b.vf||{}):((b.asi||[])[+path.split(".")[1]]||{});const S=scores(b),cast=!!casting(b);
 const ok=f=>{const p=f[4];if(!p)return true;if(/^(STR|DEX|INT|WIS|CHA) 13$/.test(p))return S[p.slice(0,3)]>=13;if(p=="INT or WIS 13")return S.INT>=13||S.WIS>=13;if(p=="Can cast spells")return cast;return true};
 let h=`<div class="cc-g">${X.feats.filter(f=>ok(f)||cur.f==f[0]).map(f=>card(cur.f==f[0],`data-set="${path}.f" data-v="${f[0]}" data-reset="${path}.fa,${path}.sk"`,f[1],f[2]+(f[4]?` (needs ${f[4]})`:""))).join("")}</div>`;
 const f=FEAT[cur.f];if(f&&f[3])h+=H(f[3].length>1?"Which ability gets +1?":"+1 to "+f[3][0])+`<div class="cc-row">${f[3].map(a=>chip(cur.fa==a,`data-set="${path}.fa" data-v="${a}"`,a)).join("")}</div>`;
 if(cur.f=="skilled"){const have=allSkills(b);h+=H("Pick 3 skills")+`<div class="cc-row">${SKL.filter(s=>!have.has(s)||(cur.sk||[]).includes(s)).map(s=>chip((cur.sk||[]).includes(s),`data-tog="${path}.sk" data-v="${s}" data-max="3"`,skn(s))).join("")}</div>`}
 return h}
R.asi=b=>{const n=asiCount(b),c=cls(b);let h=`<p class="cc-p">${c?c.n:"Your class"} gets ${n} boost${n==1?"":"s"} by level ${b.level}. Each one is either <b>+2 to one ability</b>, <b>+1 to two</b>, or a <b>feat</b> (a special talent). Nothing can go above 20.</p>`;
 const lvs=c?c.f.filter(f=>f.n=="Ability Score Improvement"&&f.lv<=b.level).map(f=>f.lv):[];
 for(let i=0;i<n;i++){const a=(b.asi||[])[i]||{};h+=`<div class="cc-box">${H(`Boost ${i+1}${lvs[i]?` (level ${lvs[i]})`:""}`)}<div class="cc-row">${chip(a.t=="asi",`data-set="asi.${i}.t" data-v="asi" data-reset="asi.${i}.a,asi.${i}.f,asi.${i}.fa"`,"Ability boost")}${chip(a.t=="feat",`data-set="asi.${i}.t" data-v="feat" data-reset="asi.${i}.a"`,"Feat")}</div>`;
  if(a.t=="asi")h+=`<p class="cc-p">Tap one ability for +2, or two for +1 each.</p><div class="cc-row">${AB.map(k=>chip((a.a||[]).includes(k),`data-tog="asi.${i}.a" data-v="${k}" data-max="2"`,`${k} ${scores(b)[k]}`)).join("")}</div>`;
  if(a.t=="feat")h+=featPicker(b,"asi."+i);h+=`</div>`}
 if(isVariant(b))h+=`<p class="cc-p">Your Variant Human feat is set on the Race step.</p>`;return h};
R.skills=b=>{const c=cls(b);if(!c)return"";const fixed=fixedSkills(b);
 let h=`<p class="cc-p">Proficient skills add your proficiency bonus (<b>${sg(pb(b.level))}</b>). Example: Stealth with DEX 16 and proficiency = ${sg(3+pb(b.level))}.</p>`;
 if(fixed.size)h+=`<p class="cc-p">Already from race/background: <b>${[...fixed].map(skn).join(", ")}</b></p>`;
 h+=H(`${c.n}: pick ${c.skn}`)+`<div class="cc-row">${c.sk.filter(s=>!fixed.has(s)).map(s=>chip((b.csk||[]).includes(s),`data-tog="csk" data-v="${s}" data-max="${c.skn}"`,skn(s))).join("")}</div>`;return h};
R.choices=b=>{let h="";const have=allSkills(b);
 for(const f of expFeats(b)){const cur=(b.ch||{})[f.i]||[],other=new Set(expFeats(b).filter(x=>x.i!=f.i).flatMap(x=>(b.ch||{})[x.i]||[]));
  h+=`<div class="cc-box">${H(`${f.n} (level ${f.lv})`,"Double your proficiency bonus for these. Pick "+f.ch.n+".")}<div class="cc-row">${f.ch.o.filter(o=>(have.has(o[0])||/thieves/.test(o[0]))&&!other.has(o[0])).map(o=>chip(cur.includes(o[0]),`data-tog="ch.${f.i}" data-v="${o[0]}" data-max="${f.ch.n}"`,o[1])).join("")}</div></div>`}
 for(const f of choiceFeats(b)){const n=choiceN(b,f),cur=(b.ch||{})[f.i]||[],pre=f.n.replace(/ \(.*\)$/,"");
  h+=`<div class="cc-box">${H(`${f.n} (level ${f.lv})`,esc(f.x)+(n>1?` Pick ${n}.`:""))}<div class="cc-g">${f.ch.o.filter(o=>!o[3]||o[3]<=b.level).map(o=>card(cur.includes(o[0]),`data-tog="ch.${f.i}" data-v="${o[0]}" data-max="${n}"`,o[1].replace(new RegExp("^"+pre.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+": "),"").replace(/^[^:]+: /,""),o[2])).join("")}</div></div>`}
 return h};
function spellChips(b,path,pool,max,cur){return `<div class="cc-sp">${pool.map(s=>`<button type="button" class="cc-spi${cur.includes(s.i)?" on":""}" data-tog="${path}" data-v="${s.i}" data-max="${max}"><b>${esc(s.n)}</b><small>${s.l?ord(s.l)+" level":"Cantrip"} · ${esc(s.t)} · ${esc(s.r)}${s.c?" · concentration":""}</small><span>${esc(s.x)}</span></button>`).join("")}</div>`}
R.spells=b=>{const k=casting(b);let h="";
 if(b.sub=="high-elf"){h+=H("High Elf cantrip","One wizard cantrip, free.")+spellChips(b,"hec1",D.spells.filter(s=>!s.l&&s.cl.includes("wizard")),1,b.hec?[b.hec]:[])}
 if(!k)return h;const S=scores(b),m=mod(S[k.ab]),dc=8+pb(b.level)+m;
 const flt=(b.q||"").toLowerCase(),f=s=>!flt||s.n.toLowerCase().includes(flt);
 const exp=expanded(b);
 const pool=lv=>D.spells.filter(s=>(s.cl.includes(k.list)||exp.includes(s.i))&&(lv==0?!s.l:s.l>=1&&s.l<=k.max)).filter(f);
 h+=`<p class="cc-p">You cast with <b>${ABN[k.ab]}</b>: spell save DC <b>${dc}</b>, spell attack <b>${sg(pb(b.level)+m)}</b>. Highest spell level: <b>${k.max?ord(k.max):"none yet"}</b>.${k.note?" "+k.note:""}</p>`;
 const al=alwaysSpells(b);if(al.length)h+=`<p class="cc-p">Always prepared from your ${esc(sclOf(b.scl).n)}: <b>${esc(al.join(", "))}</b>. These don't count against your picks.</p>`;
 h+=`<input class="cc-i" data-in="q" value="${esc(b.q||"")}" placeholder="Search spells…" autocomplete="off">`;
 if(k.cantrips)h+=H(`Cantrips: ${(b.can||[]).length} of ${k.cantrips}`,"Free spells you can cast any time.")+spellChips(b,"can",pool(0),k.cantrips,b.can||[]);
 if(k.book){h+=H(`Spellbook: ${(b.bk||[]).length} of ${k.book}`,"Spells written in your book.")+spellChips(b,"bk",pool(1),k.book,b.bk||[]);
  const bk=(b.bk||[]).map(i=>SP[i]).filter(Boolean);h+=H(`Prepared today: ${(b.spl||[]).filter(i=>(b.bk||[]).includes(i)).length} of ${k.prep}`,"Pick from your book. You can change these after each long rest.")+spellChips(b,"spl",bk,k.prep,b.spl||[])}
 else if(k.prep)h+=H(`Prepared: ${(b.spl||[]).length} of ${k.prep}`,`${ABN[k.ab]} modifier + ${b.cls=="paladin"?"half your":"your"} level. You can swap these after each long rest.`)+spellChips(b,"spl",pool(1),k.prep,b.spl||[]);
 else if(k.known){const anyN=(k.any||0);h+=H(`Spells known: ${(b.spl||[]).length} of ${k.known-anyN}`,b.cls=="warlock"?"Warlock slots are all the highest level and come back on a short rest.":"")+spellChips(b,"spl",pool(1),k.known-anyN,b.spl||[])}
 const anyT=(k.any||0)+(k.extraAny||0);if(anyT)h+=H(`Magical Secrets: ${(b.any||[]).length} of ${anyT}`,"Spells from any class's list.")+spellChips(b,"any",D.spells.filter(s=>s.l<=k.max).filter(f),anyT,b.any||[]);
 h+=`<p class="cc-p cc-sm">Spells from the free 5e rules are listed. If you want a Player's Handbook spell that isn't here, tell your DM and note it on your sheet.</p>`;
 return h};
R.gear=b=>{const c=cls(b);let h=`<p class="cc-p">Your starting kit. Armour sets your AC.</p>`;
 c.eqo.forEach((g,gi)=>{const opts=g.from.options||[];h+=`<div class="cc-box">${H(g.desc||"Choose")}`;
  if(g.from.option_set_type=="equipment_category"){const cat=D.cats[g.from.equipment_category.index]||[];h+=sel(`data-sel="eqc.${gi}-c"`,cat.map(i=>[i,(D.eq[i]||{}).n||i]),(b.eqc||{})[gi+"-c"]);h+=`</div>`;return}
  const cur=(b.eq||{})[gi]==null?0:(b.eq||{})[gi];
  h+=`<div class="cc-g">${opts.map((o,oi)=>{const nm=o.option_type=="counted_reference"?(o.count>1?o.count+" × ":"")+((D.eq[o.of.index]||{}).n||o.of.name):o.option_type=="multiple"?o.items.map(x=>x.of?(x.count>1?x.count+" × ":"")+((D.eq[x.of.index]||{}).n||x.of.name):(x.choice&&x.choice.desc)||"").join(", "):(o.choice&&o.choice.desc)||"Choice";
   let ex="";const ch=o.option_type=="choice"?o.choice:o.option_type=="multiple"?((o.items.find(x=>x.option_type=="choice")||{}).choice):null;
   if(ch&&cur==oi&&ch.from&&ch.from.equipment_category){const cat=D.cats[ch.from.equipment_category.index]||[];ex=sel(`data-sel="eqc.${gi}-${oi}"`,cat.map(i=>[i,(D.eq[i]||{}).n||i]),(b.eqc||{})[gi+"-"+oi])}
   return `<div>${card(cur==oi,`data-set="eq.${gi}" data-v="${oi}" data-num="1"`,nm,"")}${ex}</div>`}).join("")}</div></div>`});
 return h};
R.review=b=>{const e=problems(b);return (e.length?`<div class="cc-warn"><b>Still to do:</b><ul>${e.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`:`<p class="cc-p">All set. Tap <b>Finish</b> to save your character.</p>`)+sheetHTML(b,{},true)};

function problems(b){const e=[];if(!b.name)e.push("Give your character a name");if(!b.race)e.push("Pick a race");if(b.co){const ks=raceBonuses(b).map(([k,v],i)=>v>0?((b.coa||[])[i]||k):null).filter(Boolean);if(new Set(ks).size<ks.length)e.push("Put each moved race bonus on a different ability")}if(b.race&&subsFor(b.race).length&&!b.sub)e.push("Pick a subrace");
 const ar=aboRule(b);if(ar&&(b.abo||[]).length<ar.n)e.push(`Pick ${ar.n} abilities for +1`);
 const rs=raceSkc(b);if(rs&&(b.rsk||[]).length<rs.n)e.push("Pick your race skills");
 if(b.race=="dragonborn"&&!b.anc)e.push("Pick a dragon ancestor");if(isVariant(b)&&!(b.vf&&b.vf.f))e.push("Pick your Variant Human feat");
 if(!b.cls)e.push("Pick a class");if(needSub(b)&&!b.scl)e.push("Pick your subclass");if(!b.bg)e.push("Pick a background");
 if(!AB.every(k=>b.base&&b.base[k]))e.push("Set all six ability scores");
 for(let i=0;i<asiCount(b);i++){const a=(b.asi||[])[i];if(!a||!a.t||(a.t=="asi"&&!(a.a||[]).length)||(a.t=="feat"&&!a.f))e.push(`Finish boost ${i+1}`)}
 const c=cls(b);if(c&&(b.csk||[]).length<c.skn)e.push(`Pick ${c.skn} class skills`);
 const k=casting(b);if(k){if(k.cantrips&&(b.can||[]).length<k.cantrips)e.push("Pick your cantrips");const need=k.book||k.prep||k.known-(k.any||0);if(need&&(k.book?(b.bk||[]).length:(b.spl||[]).length)<need)e.push("Pick your spells")}
 return e}

// ---------- sheet ----------
function sheetHTML(b,g,preview){const S=scores(b),L=b.level,P=pb(L),sv=saves(b),sk=allSkills(b),ex=expertise(b),k=casting(b),mh=hp(b),c=cls(b);
 const cur=g.hp==null?mh:g.hp,sl=g.sl||[];
 const rel=b.cls=="rogue"&&L>=11;
 let h=`<div class="frame dkP"><div class="fi cc-sh">
 <div class="cc-top">${g.av?`<img class="cc-av" src="${esc(g.av)}" alt="">`:""}<div><h2>${esc(b.name||"Unnamed")}</h2><p>${esc(line(b))}${b.scl&&sclOf(b.scl)?" · "+esc(sclOf(b.scl).n):""}</p></div></div>
 <div class="cc-st"><div><b>${ac(b)}</b><small>AC</small></div><div><b>${sg(mod(S.DEX)+(featList(b).some(f=>f.f=="alert")?5:0))}</b><small>Init</small></div><div><b>${speed(b)}</b><small>ft speed</small></div><div><b>${sg(P)}</b><small>Prof</small></div><div><b>${10+mod(S.WIS)+(sk.has("perception")?P*(ex.has("perception")?2:1):0)}</b><small>Passive</small></div></div>
 ${preview?`<div class="cc-hp"><b>${mh}</b><small>max HP</small></div>`:`<div class="cc-hp"><div><b>${cur}</b><span>/ ${mh}${g.thp?` <i>+${g.thp} temp</i>`:""}</span><small>Hit points</small></div><div class="cc-hpc"><input type="number" inputmode="numeric" id="ccAmt" placeholder="0"><button type="button" class="btn" data-hp="hit">Hit</button><button type="button" class="btn" data-hp="heal">Heal</button><button type="button" class="btn" data-hp="tmp">Temp</button></div></div>`}
 <div class="cc-abs">${AB.map(a=>`<div class="${sv.has(a)?"pv":""}"><small>${a}</small><b>${sg(mod(S[a]))}</b><i>${S[a]}</i><em>save ${sg(mod(S[a])+(sv.has(a)?P:0))}</em></div>`).join("")}</div>
 </div></div>`;
 if(k){const m=mod(S[k.ab]);h+=`<div class="frame dkW"><div class="fi cc-sh"><h3 class="cc-h">Spells</h3><p class="cc-p">Save DC <b>${8+P+m}</b> · attack <b>${sg(P+m)}</b> · ${ABN[k.ab]}</p>`;
  if(k.slots.length)h+=`<div class="cc-sl">${k.slots.map((n,i)=>n?`<div><small>${k.pact?"Pact ":""}${ord(i+1)}</small>${Array.from({length:n},(_,j)=>`<button type="button" class="cc-pip${j<(sl[i]||0)?" used":""}" ${preview?"disabled":`data-slot="${i}"`} aria-label="${ord(i+1)} level slot"></button>`).join("")}</div>`:"").join("")}</div>`;
  const grp={};[...(b.can||[]),...(k.book?(b.spl||[]).filter(i=>(b.bk||[]).includes(i)):(b.spl||[])),...(b.any||[])].forEach(i=>{const s=SP[i];if(s)(grp[s.l]=grp[s.l]||[]).push(s)});
  Object.keys(grp).sort((a,z)=>a-z).forEach(l=>{h+=`<p class="cc-lv">${+l?ord(+l)+" level":"Cantrips"}</p>`+grp[l].map(s=>`<details class="cc-d"><summary><b>${esc(s.n)}</b><small>${esc(s.t)} · ${esc(s.r)}${s.c?" · conc.":""}</small></summary><p>${esc(s.x)}</p></details>`).join("")});
  const al=alwaysSpells(b);if(al.length)h+=`<p class="cc-p">Always prepared: ${esc(al.join(", "))}</p>`;
  if(k.book)h+=`<p class="cc-p cc-sm">In your spellbook: ${esc((b.bk||[]).map(i=>SP[i]&&SP[i].n).filter(Boolean).join(", "))}</p>`;
  h+=`</div></div>`}
 const rsp=racialSpells(b);
 h+=`<div class="frame dkS"><div class="fi cc-sh"><h3 class="cc-h">Skills</h3><div class="cc-sk">${SKL.map(s=>{const a=D.skills[s][1],p=sk.has(s),e=ex.has(s);return `<div class="${p?"pv":""}"><span>${esc(D.skills[s][0])}${e?" ★":""}</span><small>${a}</small><b>${sg(mod(S[a])+(p?P*(e?2:1):(b.cls=="bard"&&L>=2?Math.floor(P/2):0)))}</b></div>`}).join("")}</div>${rel?`<p class="cc-p cc-sm">Reliable Talent: any proficient check of 9 or less counts as 10.</p>`:""}</div></div>`;
 const fe=feats(b).filter(f=>f.n!="Ability Score Improvement"),r=D.races[b.race],s=subOf(b.sub),chs=b.ch||{};
 h+=`<div class="frame dkG"><div class="fi cc-sh"><h3 class="cc-h">Features</h3>
  ${fe.map(f=>`<details class="cc-d"><summary><b>${esc(f.n)}</b><small>${esc(f.src)} · level ${f.lv}</small></summary><p>${esc(f.x)}</p>${(chs[f.i]||[]).length?`<p><b>Chosen:</b> ${esc((chs[f.i]||[]).map(v=>{const o=f.ch&&f.ch.o.find(x=>x[0]==v);return o?o[1].replace(/^[^:]+: /,""):skn(v)}).join(", "))}</p>`:""}</details>`).join("")}
  ${needSub(b)&&X.subclasses[b.scl]?`<details class="cc-d"><summary><b>${esc(X.subclasses[b.scl].n)}</b><small>subclass</small></summary><p>${esc(X.subclasses[b.scl].x)} Check the Player's Handbook for exact features at each level.</p></details>`:""}
  ${r?r.tr.map(t=>D.traits[t]?`<details class="cc-d"><summary><b>${esc(D.traits[t].n)}</b><small>${esc(r.n)}</small></summary><p>${esc(D.traits[t].x)}</p></details>`:"").join(""):""}
  ${s&&s.x?`<details class="cc-d"><summary><b>${esc(s.n)}</b><small>subrace</small></summary><p>${esc(s.x)}</p></details>`:""}
  ${b.anc?`<details class="cc-d"><summary><b>Breath weapon</b><small>${esc((X.dragon.find(d=>d[0]==b.anc)||[])[1])} dragon</small></summary><p>${esc(brTxt(b))}</p></details>`:""}
  ${featList(b).map(f=>FEAT[f.f]?`<details class="cc-d"><summary><b>${esc(FEAT[f.f][1])}</b><small>feat</small></summary><p>${esc(FEAT[f.f][2])}</p></details>`:"").join("")}
  ${rsp.length?`<p class="cc-p">Racial spells: ${esc(rsp.join(", "))}</p>`:""}
  ${BG[b.bg]?`<p class="cc-p"><b>${esc(BG[b.bg][1])}.</b> ${esc(BG[b.bg][3])}</p>`:""}
 </div></div>`;
 const gi=gearItems(b);if(gi.length)h+=`<div class="frame dkR"><div class="fi cc-sh"><h3 class="cc-h">Gear</h3><ul class="cc-gl">${gi.map(([i,q])=>{const e=D.eq[i]||{n:i};return `<li><b>${q>1?q+" × ":""}${esc(e.n)}</b>${e.dmg?` <small>${esc(e.dmg)} ${esc(e.dt)}</small>`:""}${e.ac&&e.acat!="Shield"?` <small>AC ${e.ac[0]}${e.ac[1]?" + DEX":""}</small>`:""}</li>`}).join("")}</ul></div></div>`;
 return h}

// ---------- mount ----------
const css=`.cc{max-width:640px;margin:0 auto;padding-bottom:110px}.cc-nav{display:flex;gap:4px;flex-wrap:wrap;margin:6px 0 10px}.cc-nav button{flex:1 1 0;min-width:22px;height:8px;border:0;border-radius:99px;background:#ffffff22;padding:0}.cc-nav button.on{background:var(--bolt)}.cc-nav button.done{background:#a8ecff77}
.cc-t{font:800 24px var(--title);color:#fff;margin:4px 0 2px}.cc-n{color:var(--mute);font-size:13.5px;font-weight:700;letter-spacing:.04em}
.cc-h{font:800 17px var(--title);color:#fff;margin:18px 0 6px}.cc-p{color:var(--mute);font-size:14.5px;margin:4px 0 8px}.cc-p b{color:#fff}.cc-sm{font-size:12.5px}
.cc-i,.cc-s{width:100%;min-height:48px;border-radius:12px;border:1px solid var(--line);background:#0d0b19;color:var(--ink);padding:10px 12px;font-size:16px;margin-top:6px}
.cc-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
.cc-o{text-align:left;border-radius:14px;padding:10px 12px;border:2px solid transparent;background:linear-gradient(#1b1733,#141126) padding-box,linear-gradient(135deg,#5b5390,#2a2550) border-box;color:var(--ink);min-height:64px;width:100%}
.cc-o b{display:block;font:800 15px/1.2 var(--title);color:#fff}.cc-o small{display:block;color:var(--mute);font-size:12.5px;margin-top:4px;line-height:1.35}
.cc-o.on{background:linear-gradient(160deg,#20395a,#141126) padding-box,linear-gradient(135deg,#dffaff,#2f8fb5,#dffaff) border-box;box-shadow:0 0 16px #4fc6ec55}
.cc-row{display:flex;flex-wrap:wrap;gap:6px}.cc-c{border-radius:99px;border:1px solid var(--line);background:var(--panel2);color:var(--ink);padding:8px 12px;font-weight:700;font-size:14px;min-height:40px}.cc-c.on{background:var(--bolt);border-color:var(--bolt);color:#151226}
.cc-tr{margin-top:10px;background:#0d0b19aa;border-radius:12px;padding:6px 12px}.cc-tr p{font-size:13.5px;color:var(--mute);margin:6px 0}.cc-tr b{color:#fff}
.cc-box{background:#0d0b1966;border:1px solid var(--line);border-radius:14px;padding:4px 12px 12px;margin-top:10px}
.cc-ab{display:grid;gap:8px;margin-top:8px}.cc-abr{display:grid;grid-template-columns:minmax(0,1fr) 112px 64px;gap:8px;align-items:center;background:#0d0b19aa;border-radius:12px;padding:8px 10px}
.cc-abr b{color:#fff}.cc-abr small{display:block;color:var(--mute);font-size:11.5px}.cc-abr .cc-s{margin:0;min-height:40px}
.cc-pm{display:flex;align-items:center;justify-content:space-between}.cc-pm .cc-c{min-width:36px;padding:0}.cc-tot{text-align:center}.cc-tot b{display:block;font:800 20px var(--title)}.cc-tot i{font-style:normal;color:var(--bolt);font-weight:800;font-size:13px}.cc-tot small{font-size:10px}
.cc-sp{display:grid;gap:6px}.cc-spi{text-align:left;border-radius:12px;border:1px solid var(--line);background:#141126;color:var(--ink);padding:8px 12px}.cc-spi b{color:#fff}.cc-spi small{display:block;color:var(--bolt);font-size:12px}.cc-spi span{display:block;color:var(--mute);font-size:12.5px;margin-top:2px}.cc-spi.on{border-color:var(--bolt);background:#1c3550;box-shadow:0 0 10px #4fc6ec44}
.cc-foot{position:fixed;left:0;right:0;bottom:0;z-index:25;background:var(--deep);border-top:1px solid var(--line);padding:10px 16px calc(10px + var(--sab));display:flex;gap:10px}.cc-foot .btn{flex:1;min-height:52px}
.cc-warn{background:#3a1d26;border:1px solid #ff8a8a77;border-radius:12px;padding:8px 14px;margin:8px 0;color:#ffd0d0}.cc-warn ul{margin:4px 0;padding-left:18px}
.cc-sh{padding:12px 14px 16px}.cc-top h2{font:800 26px var(--title);color:#fff}.cc-top p{color:var(--mute);margin:2px 0 0;font-size:14px}
.cc-st{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;margin-top:12px}.cc-st div{background:#0d0b19cc;border:1px solid var(--rim2);border-radius:12px;text-align:center;padding:6px 2px}.cc-st b{display:block;font:800 20px var(--title);color:#fff}.cc-st small{font-size:11px;color:var(--mute)}
.cc-hp{margin-top:10px;background:#0d0b19cc;border-radius:12px;padding:10px 12px}.cc-hp b{font:800 30px var(--title);color:#fff}.cc-hp span{color:var(--mute);font-weight:700}.cc-hp span i{color:var(--bolt);font-style:normal}.cc-hp small{display:block;color:var(--mute);font-size:12px}
.cc-hpc{display:grid;grid-template-columns:70px repeat(3,minmax(0,1fr));gap:6px;margin-top:8px}.cc-hpc input{min-height:44px;border-radius:10px;border:1px solid var(--line);background:#0d0b19;color:var(--ink);font-size:18px;padding:0 8px;width:100%}.cc-hpc .btn{min-height:44px;padding:0 6px}
.cc-abs{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px;margin-top:10px}.cc-abs div{background:#0d0b19cc;border-radius:10px;text-align:center;padding:6px 2px;border:1px solid transparent}.cc-abs div.pv{border-color:var(--bolt)}.cc-abs small{display:block;font-size:11px;color:var(--mute);font-weight:800}.cc-abs b{display:block;font:800 18px var(--title);color:#fff}.cc-abs i{display:block;font-style:normal;font-size:11px;color:var(--mute)}.cc-abs em{display:block;font-style:normal;font-size:10px;color:var(--bolt)}
.cc-sl{display:grid;gap:6px;margin:6px 0}.cc-sl div{display:flex;align-items:center;gap:6px}.cc-sl small{width:62px;color:var(--mute);font-weight:700}.cc-pip{width:30px;height:30px;border-radius:50%;border:2px solid var(--bolt);background:radial-gradient(circle,#a8ecff,#2f8fb5);padding:0}.cc-pip.used{background:#141126;opacity:.5}
.cc-lv{font:800 14px var(--title);color:var(--bolt);margin:12px 0 4px}.cc-d{background:#0d0b19aa;border-radius:10px;margin:5px 0;padding:0 12px}.cc-d summary{padding:9px 0;cursor:pointer;list-style:none}.cc-d summary b{color:#fff}.cc-d summary small{display:block;color:var(--mute);font-size:12px}.cc-d p{color:var(--mute);font-size:13.5px;margin:0 0 10px}
.cc-sk{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}.cc-sk div{display:flex;align-items:center;gap:6px;background:#0d0b19aa;border-radius:10px;padding:6px 10px;border:1px solid transparent}.cc-sk div.pv{border-color:var(--rim2)}.cc-sk span{flex:1;font-size:13.5px;color:var(--mute)}.cc-sk .pv span{color:#fff;font-weight:700}.cc-sk small{font-size:10px;color:var(--mute)}.cc-sk b{color:#fff;font:800 16px var(--title)}
.cc-sw{width:40px;height:40px;border-radius:50%;border:3px solid #ffffff33;background:var(--c);padding:0}.cc-sw.on{border-color:#fff;box-shadow:0 0 0 2px var(--bolt),0 0 12px var(--bolt)}
.cc-av{float:right;width:96px;aspect-ratio:2/3;object-fit:cover;border-radius:12px;margin:0 0 6px 10px;box-shadow:0 0 0 2px var(--rim2),0 0 16px #4fc6ec55}
.cc-gl{margin:0;padding-left:18px;color:var(--mute)}.cc-gl b{color:#fff}.cc-acts{display:flex;gap:8px;margin-top:16px}.cc-acts .btn{flex:1}
.cc-jf{display:grid;gap:8px;margin:8px 0 14px}.cc-jf input,.cc-jf textarea{border-radius:10px;border:1px solid var(--line);background:#0d0b19;color:var(--ink);padding:10px;font-size:16px;min-height:44px}
.cc-jp{display:flex;gap:8px;align-items:center;color:var(--mute)}.cc-jp input{min-height:0;width:20px;height:20px}
.cc-je{background:#0d0b19cc;border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-top:8px}.cc-jh{display:flex;justify-content:space-between;gap:8px}.cc-jh small{color:var(--mute)}.cc-je p{margin:6px 0 0;white-space:pre-wrap}
.cc-jx{margin-top:6px;background:none;border:0;color:#ff8a8a;font-weight:700;padding:6px 0;min-height:36px}
@media(max-width:420px){.cc-abr{grid-template-columns:minmax(0,1fr) 96px 56px}.cc-st b{font-size:17px}}`;
function jnHTML(gen,ro){const L=(gen.jn||[]).slice().sort((a,b)=>(b.date||"").localeCompare(a.date||"")||b.id-a.id);const today=new Date().toISOString().slice(0,10);
 return `<h3 class="cc-h">Journal</h3><p class="cc-p cc-sm">${ro?"This player's journal.":"Notes from your adventures. Entries also go in the Party Journal for everyone, unless you tick Keep private."}</p>
 ${ro?"":`<div class="cc-jf"><input type="date" id="ccJd" value="${today}" aria-label="Date"><input id="ccJt" maxlength="80" placeholder="Title, e.g. The goblin ambush" aria-label="Title"><textarea id="ccJx" rows="4" placeholder="What happened?" aria-label="Entry"></textarea><label class="cc-jp"><input type="checkbox" id="ccJp"> Keep private</label><button type="button" class="btn pri" data-jadd="1">Add to journal</button></div>`}
 ${L.length?L.map(e=>`<div class="cc-je"><div class="cc-jh"><b>${esc(e.title||"Untitled")}</b><small>${esc(e.date||"")}${e.priv?" · private":""}</small></div><p>${esc(e.text||"")}</p>${ro?"":`<button type="button" class="cc-jx" data-jdel="${e.id}">Delete</button>`}</div>`).join(""):`<p class="cc-p cc-sm">No entries yet.</p>`}`}
function mount(app,gen,o){
 if(!document.getElementById("ccCss")){const s=document.createElement("style");s.id="ccCss";s.textContent=css;document.head.appendChild(s)}
 const b=gen.b||(gen.b={level:10,step:0});
 const ro=!!o.ro,save=()=>{gen.n=b.name||"";gen.c=b.cls?line(b):"";o.save()};
 const draw=()=>{const y=scrollY;render();scrollTo(0,y)};
 function render(){const old=document.querySelector(".cc-foot");if(old)old.remove();
  if(b.done){app.innerHTML=`<section class="cc">${sheetHTML(b,gen,false)}${jnHTML(gen,ro)}${ro?"":`<div class="cc-acts"><button type="button" class="btn" data-lr="1">Long rest</button><button type="button" class="btn" data-edit="1">Edit character</button></div>`}<p class="cc-p cc-sm" style="margin-top:14px">Rules text from the 5e System Reference Document 5.1 (CC BY 4.0). Extra options summarised from the 2014 Player's Handbook.</p></section>`;return}
  if(ro){app.innerHTML=`<section class="cc"><p class="cc-p">This player is still making their character.</p>${sheetHTML(b,{},true)}</section>`;return}
  const vs=vis(b);let i=Math.min(b.step||0,vs.length-1);const st=vs[i];
  app.innerHTML=`<section class="cc"><div class="cc-nav">${vs.map((s,j)=>`<button type="button" class="${j==i?"on":j<i?"done":""}" data-go="${j}" aria-label="${esc(s.t)}"></button>`).join("")}</div><div class="cc-n">STEP ${i+1} OF ${vs.length}</div><h2 class="cc-t">${esc(st.t)}</h2>${R[st.id](b)}</section>`;
  const f=document.createElement("div");f.className="cc-foot";f.innerHTML=`<button type="button" class="btn" data-nav="-1"${i?"":" disabled"}>‹ Back</button>${i==vs.length-1?`<button type="button" class="btn pri" data-fin="1">Finish</button>`:`<button type="button" class="btn pri" data-nav="1">Next ›</button>`}`;document.body.appendChild(f);
  f.onclick=onClick}
 const setP=(path,v)=>{const ks=path.split(".");let t=b;for(let j=0;j<ks.length-1;j++){const k=ks[j],nk=ks[j+1];if(t[k]==null||typeof t[k]!="object")t[k]=/^\d+$/.test(nk)&&(k=="asi"||k=="coa")?[]:{};t=t[k]}t[ks[ks.length-1]]=v};
 const getP=path=>path.split(".").reduce((t,k)=>t==null?t:t[k],b);
 const delP=path=>{const ks=path.split(".");let t=b;for(let j=0;j<ks.length-1;j++){t=t[ks[j]];if(t==null)return}delete t[ks[ks.length-1]]};
 function onClick(e){const t=e.target.closest("button");if(!t||t.disabled)return;const d=t.dataset;
  if(d.nav){b.step=Math.max(0,(b.step||0)+(+d.nav));if(b.step>=vis(b).length)b.step=vis(b).length-1;save();render();scrollTo(0,0);return}
  if(d.go){b.step=+d.go;save();render();scrollTo(0,0);return}
  if(d.fin){const p=problems(b);if(p.length){draw();window.dispatchEvent(new CustomEvent("cctoast",{detail:p[0]}));return}b.done=true;gen.hp=hp(b);gen.sl=[];save();render();scrollTo(0,0);return}
  if(d.set){const v=d.num?+d.v:d.v;if(getP(d.set)===v)return;if(d.reset)d.reset.split(",").forEach(delP);setP(d.set,v);save();draw();return}
  if(d.tog){if(d.tog=="hec1"){b.hec=b.hec==d.v?undefined:d.v;save();draw();return}const a=(getP(d.tog)||[]).slice(),i2=a.indexOf(d.v),max=+d.max||99;if(i2>=0)a.splice(i2,1);else{if(a.length>=max){if(max==1)a.length=0;else{window.dispatchEvent(new CustomEvent("cctoast",{detail:`You can pick ${max}. Untick one first.`}));return}}a.push(d.v)}setP(d.tog,a);save();draw();return}
  if(d.pb){const base=b.base||(b.base={}),v=(base[d.pb]||8)+(+d.d);if(v<8||v>15)return;const tmp={...base,[d.pb]:v};if(AB.reduce((s,k)=>s+COST[tmp[k]||8],0)>27){window.dispatchEvent(new CustomEvent("cctoast",{detail:"Not enough points left"}));return}base[d.pb]=v;AB.forEach(k=>{if(!base[k])base[k]=8});save();draw();return}
  if(d.sug){const p=PRIME[b.cls]||["STR","DEX","CON"],order=[...p,...AB.filter(k=>!p.includes(k))];const vals=(b.method=="buy")?[15,15,15,8,8,8]:b.method=="roll"?(()=>{const v=AB.map(k=>(b.base||{})[k]).filter(Boolean).sort((x,y)=>y-x);if(v.length<6){window.dispatchEvent(new CustomEvent("cctoast",{detail:"Enter all six rolls first"}));return null}return v})():[15,14,13,12,10,8];if(!vals)return;b.base={};order.forEach((k,j)=>b.base[k]=vals[j]);save();draw();return}
  if(d.jadd){const x=(document.getElementById("ccJx").value||"").trim(),ti=(document.getElementById("ccJt").value||"").trim();if(!x&&!ti){window.dispatchEvent(new CustomEvent("cctoast",{detail:"Write something first"}));return}
   gen.jn=gen.jn||[];gen.jn.push({id:Date.now(),date:document.getElementById("ccJd").value||new Date().toISOString().slice(0,10),title:ti,text:x,priv:document.getElementById("ccJp").checked||undefined});save();draw();window.dispatchEvent(new CustomEvent("cctoast",{detail:"Added to your journal"}));return}
  if(d.jdel){if(t.dataset.sure!="1"){t.dataset.sure="1";t.textContent="Tap again to delete";return}gen.jn=(gen.jn||[]).filter(e=>String(e.id)!==d.jdel);save();draw();return}
  if(d.edit){b.done=false;b.step=0;save();render();scrollTo(0,0);return}
  if(d.lr){gen.hp=hp(b);gen.thp=0;gen.sl=[];save();draw();window.dispatchEvent(new CustomEvent("cctoast",{detail:"Long rest: HP and spell slots back"}));return}
  if(d.slot){const i3=+d.slot,k=casting(b),n=k.slots[i3];gen.sl=gen.sl||[];const u=gen.sl[i3]||0;const j=[...t.parentNode.querySelectorAll(".cc-pip")].indexOf(t);gen.sl[i3]=j<u?u-1:Math.min(n,u+1);save();draw();return}
  if(d.hp){const a=Math.abs(parseInt((document.getElementById("ccAmt")||{}).value,10)||0);if(!a){window.dispatchEvent(new CustomEvent("cctoast",{detail:"Type an amount first"}));return}const mh=hp(b);let cur=gen.hp==null?mh:gen.hp,thp=gen.thp||0;
   if(d.hp=="hit"){const tt=Math.min(thp,a);thp-=tt;cur=Math.max(0,cur-(a-tt))}if(d.hp=="heal")cur=Math.min(mh,cur+a);if(d.hp=="tmp")thp=Math.max(thp,a);gen.hp=cur;gen.thp=thp;save();draw();return}}
 app.onclick=onClick;
 app.oninput=e=>{const t=e.target;if(t.dataset.in){setP(t.dataset.in,t.value);if(t.dataset.in=="q"){clearTimeout(mount.qt);mount.qt=setTimeout(()=>{const pos=t.selectionStart;draw();const n=app.querySelector('[data-in="q"]');if(n){n.focus();try{n.setSelectionRange(pos,pos)}catch(x){}}},350)}save()}};
 app.onchange=e=>{const t=e.target;if(t.dataset.sel){const v=t.value;if(!v)delP(t.dataset.sel);else setP(t.dataset.sel,t.dataset.num?+v:v);save();draw()}};
 render();
}
function pub(b){if(!b)return null;const g=gearItems(b).map(([i])=>D.eq[i]).filter(Boolean);const arm=g.find(e=>e.ac&&e.acat!="Shield"),sh=g.some(e=>e.acat=="Shield"),wp=g.filter(e=>e.dmg).map(e=>e.n).slice(0,2);
 return{name:b.name||"",race:(subOf(b.sub)&&!/human-standard/.test(b.sub)?subOf(b.sub).n:(D.races[b.race]||{}).n)||"",cls:(cls(b)||{}).n||"",scl:(sclOf(b.scl)||{}).n||"",anc:b.anc||"",look:b.look||{},armor:arm?arm.n:"",shield:sh,weapons:wp,done:!!b.done}}

// ---------- full profile for the character app ----------
const nrm=t=>String(t||"").toLowerCase().replace(/[^a-z ]/g," ").split(/\s+/).filter(Boolean).sort().join(" ");
let WIX=null;function wIdx(){if(WIX)return WIX;WIX={};for(const[i,e]of Object.entries(D.eq))if(e.cat=="weapon"&&e.dmg)WIX[nrm(e.n)]=e;return WIX}
function wFind(name){const I=wIdx(),n=String(name||"").replace(/\+\d/g,"");let e=I[nrm(n)];if(e)return e;const pm=/\(([^)]+)\)/.exec(n);if(pm&&(e=I[nrm(pm[1])]))return e;
 const L=" "+n.toLowerCase().replace(/[^a-z ]/g," ")+" ";let best=null;for(const w of Object.values(I)){const wn=w.n.toLowerCase().replace(/[^a-z ]/g," ");const ws=wn.split(/\s+/).filter(Boolean);if(ws.every(x=>L.includes(" "+x+" ")||L.includes(" "+x+"s ")))if(!best||wn.length>best.n.length)best=w}return best}
const DUP={"1d4":"1d6","1d6":"1d8","1d8":"1d10","1d10":"1d12"};
function wProf(b,e){const pr=((cls(b)||{}).pr||[]).map(x=>x.toLowerCase());if(pr.includes((e.wc||"").toLowerCase()+" weapons"))return true;const n=e.n.toLowerCase(),rn=n.split(", ").reverse().join(" ");
 if(pr.some(p=>{const q=p.replace(/s$/,"").replace(/s,/,",");return q==n||q==rn||p==n+"s"||p==rn+"s"||q.split(", ").reverse().join(" ")==rn}))return true;
 const r=b.race||"",s=b.sub||"";if((r=="elf"||/elf/.test(s))&&/longsword|shortsword|shortbow|longbow/.test(n)&&s!="drow"&&!/sea|pallid|eladrin|shadar/.test(s))return true;if(s=="drow"&&/rapier|shortsword|hand/.test(n))return true;
 if(r=="dwarf"&&/battleaxe|handaxe|light hammer|warhammer/.test(n))return true;if(featList(b).some(f=>f.f=="weapon-master"))return true;return false}
function weapon(b,name){const e=wFind(name);if(!e)return null;const S=scores(b),P=pb(b.level),st=mod(S.STR),dx=mod(S.DEX),pp=(e.pp||[]).map(x=>x.toLowerCase());
 const rng=e.wr=="Ranged",fin=pp.includes("finesse"),monkW=b.cls=="monk"&&!rng&&((e.wc=="Simple"&&!pp.includes("two-handed")&&!pp.includes("heavy"))||/shortsword/i.test(e.n));
 let m=rng?dx:(fin||monkW)?Math.max(st,dx):st;const prof=wProf(b,e);const plus=+((/\+([123])\b/.exec(name)||[])[1]||0);const fs=Object.values(b.ch||{}).flat().join(" ");
 let hit=m+(prof?P:0)+plus+(rng&&/archery/.test(fs)?2:0),dmgB=m+plus+(!rng&&!pp.includes("two-handed")&&/dueling/.test(fs)?2:0)+(pp.includes("thrown")&&/thrown-weapon/.test(fs)?2:0);
 let die=e.dmg;if(monkW){const ma=(lvl(b).cs||{}).martial_arts;if(ma){const md="1d"+ma.dice_value;if(+ma.dice_value>+(die.split("d")[1]||0))die=md}}
 const ver=pp.includes("versatile")?DUP[die]:null;
 return{n:name,base:e.n,hit,die,dmg:die+(dmgB?(dmgB>0?"+":"")+dmgB:""),ver:ver?ver+(dmgB?(dmgB>0?"+":"")+dmgB:""):null,dt:(e.dt||"").toLowerCase(),props:e.pp||[],rng,prof,wc:e.wc,wr:e.wr}}
function armourAC(b,body,shield,extra){const S=scores(b),d=mod(S.DEX),R=D.races[b.race]||{};let base=R.nat=="tortle"?17:R.nat=="lizard"?13+d:10+d,txt=R.nat?"Natural armour "+base:"No armour 10 + DEX "+d,armored=false;
 const fs=Object.values(b.ch||{}).flat().join(" ");
 if(body){const n=String(body).toLowerCase().replace(/armou?r/,"").replace(/\+\d/,"").trim();const e=Object.values(D.eq).find(x=>x.ac&&x.acat!="Shield"&&(x.n.toLowerCase().replace(/armou?r/,"").trim()==n||n.includes(x.n.toLowerCase().replace(/ armou?r/,""))));
  if(e){const v=e.ac[0]+(e.ac[1]?Math.min(d,e.ac[2]==null?99:e.ac[2]):0)+(+((/\+([123])/.exec(body)||[])[1]||0));if(v>=base){base=v;armored=true;txt=e.n+" "+v}}}
 if(!armored&&!R.nat){const S2=scores(b);if(b.cls=="barbarian"){const v=10+d+mod(S2.CON);if(v>base){base=v;txt="Unarmoured 10 + DEX + CON"}}if(b.cls=="monk"&&!shield){const v=10+d+mod(S2.WIS);if(v>base){base=v;txt="Unarmoured 10 + DEX + WIS"}}if(b.scl=="draconic"){const v=13+d;if(v>base){base=v;txt="Dragon scales 13 + DEX"}}}
 let ac=base;if(shield){ac+=shield;txt+=" + Shield "+shield}if(R.acp){ac+=1;txt+=" + 1"}if(armored&&/defense$|defense\b/.test(fs)){ac+=1;txt+=" + Defense style 1"}if(extra){ac+=extra;txt+=" + magic "+extra}return{ac,txt}}
function brTxt(b){const d=X.dragon.find(x=>x[0]==b.anc)||[],L=b.level,S=scores(b);return (d[2]?d[2]+" damage, "+d[3]+". ":"")+(L>=17?"4d10":L>=11?"3d10":L>=5?"2d10":"1d10")+", DC "+(8+mod(S.CON)+pb(L))+" (half on a save). Use it in place of one attack when you take the Attack action. Proficiency bonus times per long rest (Fizban's Treasury of Dragons)."}
function resources(b){const c=cls(b),L=b.level,cs=lvl(b).cs||{},S=scores(b),M=k=>mod(S[k]),o=[];if(!c)return o;const R=(k,n,max,rest,x,pool)=>{if(max>0)o.push({k,n,max,rest,x,pool:!!pool})};
 if(b.cls=="barbarian")R("rage","Rage",L>=20?99:cs.rage_count,"L","Bonus action. +"+cs.rage_damage_bonus+" damage on STR hits, resist bludgeoning, piercing and slashing, advantage on STR checks and saves. Lasts 1 minute.");
 if(b.cls=="bard")R("bi","Bardic Inspiration",Math.max(1,M("CHA")),L>=5?"S":"L","Bonus action: give a friend a d"+(cs.bardic_inspiration_die||6)+" to add to one roll.");
 if(b.cls=="cleric"&&L>=2)R("cd","Channel Divinity",cs.channel_divinity_charges||1,"S","Turn Undead or your domain's power.");
 if(b.cls=="druid"&&L>=2)R("ws","Wild Shape",2,"S","Action: turn into a beast (CR "+(cs.wild_shape_max_cr||"1/4")+") for up to "+Math.floor(L/2)+" hours.");
 if(b.cls=="fighter"){R("sw","Second Wind",1,"S","Bonus action: heal 1d10+"+L+".");if(L>=2)R("as","Action Surge",cs.action_surges||1,"S","Take one extra action on your turn.");if(L>=9)R("ind","Indomitable",cs.indomitable_uses||1,"L","Reroll a failed saving throw.");if(b.scl=="battle-master"&&L>=3)R("sup","Superiority dice",L>=15?6:L>=7?5:4,"S","d"+(L>=18?12:L>=10?10:8)+" for manoeuvres.")}
 if(b.cls=="monk"&&L>=2)R("ki","Ki points",cs.ki_points||L,"S","Flurry of Blows, Patient Defence, Step of the Wind (1 each), Stunning Strike (1). Save DC "+(8+pb(L)+M("WIS"))+".");
 if(b.cls=="paladin"){R("loh","Lay on Hands",5*L,"L","Action: touch to heal from this pool, or spend 5 to cure a disease or poison.",1);R("ds","Divine Sense",1+M("CHA"),"L","Action: sense celestials, fiends and undead within 60 ft.");if(L>=3)R("cd","Channel Divinity",1,"S","Your oath's power.")}
 if(b.cls=="sorcerer"&&L>=2)R("sp","Sorcery points",cs.sorcery_points||L,"L","Fuel Metamagic or turn into spell slots.");
 if(b.cls=="wizard")R("ar","Arcane Recovery",1,"L","Once a day after a short rest, get back slots adding up to "+Math.ceil(L/2)+" levels.");
 if(b.cls=="artificer"&&L>=7)R("fg","Flash of Genius",Math.max(1,M("INT")),"L","Reaction: add +"+M("INT")+" to a check or save you or a friend makes.");
 if((b.scl=="soulknife"||b.scl=="psi-warrior")&&L>=3)R("psi","Psionic Energy dice",2*pb(L),"L","Each die is a d"+(L>=17?12:L>=11?10:L>=5?8:6)+". One comes back on a short rest (bonus action, once per short rest).");
 if(b.scl=="battle-smith"&&L>=3)R("rep","Defender: Repair",3,"L","Defender heals itself or an object 2d8 + "+pb(L)+".");
 if(b.scl=="artillerist"&&L>=3)R("cnn","Free cannon",1,"L","Make an Eldritch Cannon without a slot.");
 if(b.scl=="wild-magic")R("toc","Tides of Chaos",1,"L","Advantage on one attack, check or save. Also comes back if the DM makes you surge.");
 if(b.scl=="divination"&&L>=2)R("pt","Portent",L>=14?3:2,"L","Swap a foretold d20 into a roll.");
 if(b.race=="dragonborn")R("br","Breath weapon",pb(L),"L",brTxt(b));
 if(b.cls=="warlock"&&L>=11)R("ma","Mystic Arcanum",L>=17?4:L>=15?3:L>=13?2:1,"L","Cast your 6th+ level arcanum spell once each, no slot needed.");
 const P=pb(L),sc=b.scl,FL0=featList(b).map(f=>f.f);
 // subclass powers
 if(b.cls=="cleric"&&L>=10)R("dint","Divine Intervention",1,"L","Ask your god for help: roll d100, it works if you roll "+L+" or lower. Once it works, wait 7 days.");
 if(sc=="tempest")R("wrath","Wrath of the Storm",Math.max(1,M("WIS")),"L","Reaction when hit by someone within 5 ft: they take 2d8 lightning or thunder (DEX save for half).");
 if(sc=="light")R("flare","Warding Flare",Math.max(1,M("WIS")),"L","Reaction: give an attacker within 30 ft disadvantage.");
 if(sc=="war")R("wpr","War Priest",Math.max(1,M("WIS")),"L","After the Attack action, make one weapon attack as a bonus action.");
 if(sc=="grave")R("eog","Eyes of the Grave",Math.max(1,M("WIS")),"L","Action: sense undead within 60 ft until your next turn ends.");
 if(sc=="peace")R("ebond","Emboldening Bond",P,"L","Action: bond up to "+P+" creatures for 10 minutes; once per turn each adds a d4 to a roll.");
 if(sc=="twilight")R("vig","Vigilant Blessing",1,"L","Action: give a creature advantage on its next initiative roll. Comes back each long rest (no limit in the book, tracked as a reminder).");
 if(sc=="forge")R("bof","Blessing of the Forge",1,"L","At the end of a long rest, give one weapon or armour +1.");
 if(sc=="life"&&L>=6)R("blh","Blessed Healer",1,"L","Reminder: healing others with a spell also heals you 2 + spell level.");
 if(sc=="samurai"&&L>=3)R("fsp","Fighting Spirit",3,"L","Bonus action: advantage on weapon attacks this turn and 5 temp HP.");
 if(sc=="arcane-archer"&&L>=3)R("ash","Arcane Shot",2,"S","Once per turn when you fire an arrow, add a magical effect.");
 if(sc=="echo-knight"&&L>=3)R("uinc","Unleash Incarnation",Math.max(1,M("CON")),"L","When you take the Attack action, one more melee attack from your echo.");
 if(sc=="rune-knight"&&L>=3)R("gm","Giant's Might",P,"L","Bonus action: become Large for 1 minute, advantage on STR checks and saves, +1d6 damage once a turn.");
 if(sc=="cavalier"&&L>=3)R("wman","Warding Maneuver",Math.max(1,M("CON")),"L","Reaction: add 1d8 to a friend's AC against a hit; they resist the damage if it still hits.");
 if(b.cls=="paladin"&&L>=14)R("ctch","Cleansing Touch",Math.max(1,M("CHA")),"L","Action: end one spell on yourself or a willing creature you touch.");
 if(b.cls=="paladin"&&sc=="glory"&&L>=3)R("pa","Peerless Athlete",1,"S","Uses your Channel Divinity: advantage on Athletics and Acrobatics for 10 minutes.");
 if(b.cls=="rogue"&&L>=20)R("sol","Stroke of Luck",1,"S","Turn a miss into a hit, or a failed check into a 20.");
 if(sc=="hexblade")R("hexc","Hexblade's Curse",1,"S","Bonus action: curse a creature for 1 minute: +"+P+" damage, crit on 19-20, heal when it dies.");
 if(sc=="fiend"&&L>=6)R("dool","Dark One's Own Luck",1,"S","Add a d10 to a check or save.");
 if(sc=="archfey")R("fpres","Fey Presence",1,"S","Action: charm or frighten creatures in a 10 ft cube (WIS save).");
 if(sc=="celestial")R("hl","Healing Light",1+L,"L","Bonus action: spend up to "+Math.max(1,M("CHA"))+" dice (d6) to heal someone within 60 ft.",1);
 if(sc=="genie")R("gw","Genie's Vessel: Bottled Respite",1,"L","Action: step inside your vessel for up to "+(2*P)+" hours.");
 if(sc=="fathomless")R("tent","Tentacle of the Deeps",P,"L","Bonus action: summon a tentacle for 1 minute (1d8 cold, slows).");
 if(sc=="abjuration")R("aw","Arcane Ward",2*L+M("INT"),"L","Your ward soaks damage for you. Casting an abjuration spell refills it by 2 x spell level.",1);
 if(sc=="bladesinging")R("bsong","Bladesong",P,"S","Bonus action: +"+Math.max(1,M("INT"))+" AC, +10 ft speed, advantage on Acrobatics, + INT to concentration saves, for 1 minute.");
 if(sc=="wildfire"&&L>=2)R("wsp","Summon Wildfire Spirit",1,"L","Uses a Wild Shape: call your fire spirit.");
 if(sc=="stars"&&L>=2)R("sm","Star Map: Guiding Bolt",P,"L","Cast Guiding Bolt without a slot.");
 if(sc=="land"&&L>=2)R("nrec","Natural Recovery",1,"L","After a short rest, get back slots adding up to "+Math.ceil(L/2)+" levels.");
 if(sc=="draconic"&&L>=18)R("dpres","Draconic Presence",1,"L","Spend 5 sorcery points: aura of awe or fear for 1 minute.");
 if(sc=="aberrant-mind"&&L>=6)R("rev","Revelation in Flesh",1,"L","Spend sorcery points to change your body for 10 minutes.");
 if(sc=="clockwork-soul")R("ro","Restore Balance",P,"L","Reaction: cancel advantage or disadvantage on a roll within 60 ft.");
 if(sc=="creation"&&L>=3)R("perf","Performance of Creation",1,"L","Action: make a nonmagical item worth up to "+(20*L)+" gp.");
 if(sc=="phantom"&&L>=3)R("wail","Wails from the Grave",P,"L","After sneak attack damage, deal half the sneak attack dice as necrotic to a second creature within 30 ft.");
 if(sc=="wildfire"&&L>=10)R("caut","Cauterizing Flames",P,"L","When a creature dies near your spirit, make a flame that heals 2d10+WIS or deals 2d10+WIS fire.");
 if(sc=="wild-magic-barb"){R("mawr","Magic Awareness",P,"L","Action: sense spells and magic items within 60 ft until your next turn.");if(L>=6)R("bolm","Bolstering Magic",P,"L","Touch a creature: +1d3 to its attacks and checks for 10 minutes, or it gets back a low-level spell slot.")}
 if(sc=="swarmkeeper"&&L>=7)R("wtide","Writhing Tide",P,"L","Bonus action: fly 10 ft and hover for 1 minute.");
 if(sc=="fey-wanderer"&&L>=7)R("mwan","Misty Wanderer",Math.max(1,M("WIS")),"L","Cast Misty Step without a slot; you can bring a willing creature within 5 ft.");
 if(sc=="scribes"&&L>=2)R("asc","Awakened Spellbook",1,"L","When you cast a spell, swap its damage type for one from another spell in your book.");
 // race powers
 if(b.race=="goliath")R("ston","Stone's Endurance",P,"L","Reaction when hit: roll 1d12 + "+M("CON")+" and take that much less damage.");
 if(b.race=="aasimar"){R("hh","Healing Hands",1,"L","Action: heal a creature you touch by "+L+" HP.");if(L>=3)R("crev","Celestial Revelation",1,"L","Action: transform for 1 minute (extra "+L+" damage once a turn).")}
 if(b.race=="hobgoblin")R("sface","Saving Face",P,"L","After a miss or failed check or save, add +1 for each ally you can see (up to +5).");
 if(b.race=="goblin")R("fury","Fury of the Small",P,"L","On a hit against a bigger creature, add "+P+" damage (once a turn).");
 if(b.race=="lizardfolk")R("jaws","Hungry Jaws",P,"L","Bonus action: bite attack, and gain "+P+" temp HP on a hit.");
 if(b.race=="leonin")R("roar","Daunting Roar",1,"S","Bonus action: creatures within 10 ft make a WIS save or are frightened.");
 if(b.race=="shifter")R("shift","Shifting",P,"L","Bonus action: shift for 1 minute, gain "+(2*P)+" temp HP plus your shifter perk.");
 if(b.race=="tabaxi")R("fag","Feline Agility",1,"S","Double your speed for a turn. Comes back after a turn where you don't move.");
 if(b.race=="kobold")R("dcry","Draconic Cry",pb(L),"L","Bonus action: roar. Until your next turn, you and your allies have advantage on attacks against enemies within 10 ft of you that can hear you.");
 if(b.race=="firbolg")R("hstep","Hidden Step",P,"L","Bonus action: turn invisible until your next turn or until you attack.");
 // feat powers
 if(FL0.includes("metamagic-adept"))R("mma","Metamagic Adept points",2,"L","2 sorcery points just for your Metamagic Adept options.");
 if(FL0.includes("martial-adept"))R("mad","Martial Adept die",1,"S","A d6 superiority die for your manoeuvres.");
 if(FL0.includes("fey-touched"))R("ftm","Fey Touched: Misty Step",1,"L","Cast Misty Step without a slot.");
 if(FL0.includes("shadow-touched"))R("stinv","Shadow Touched: Invisibility",1,"L","Cast Invisibility without a slot.");
 if(FL0.includes("magic-initiate"))R("mi","Magic Initiate spell",1,"L","Cast your 1st-level Magic Initiate spell without a slot.");
 if(FL0.includes("chef"))R("chef","Chef's treats",P,"L","Bake treats after a long rest; a creature can eat one as a bonus action for "+P+" temp HP.");
 if(FL0.includes("telepathic"))R("tdt","Telepathic: Detect Thoughts",1,"L","Cast Detect Thoughts without a slot.");
 if(FL0.includes("artificer-initiate"))R("ai","Artificer Initiate spell",1,"L","Cast your 1st-level spell without a slot.");
 if(b.sub=="shadar-kai")R("rq","Blessing of the Raven Queen",P,"L","Bonus action: teleport up to 30 ft"+(L>=3?". You resist all damage until your next turn.":"."));
 if(b.sub=="eladrin")R("fey","Fey Step",P,"L","Bonus action: teleport up to 30 ft.");
 if(b.race=="half-orc")R("re","Relentless Endurance",1,"L","Drop to 0 HP but not killed outright: go to 1 HP instead.");
 const FL=featList(b).map(f=>f.f);
 if(FL.includes("lucky"))R("luck","Lucky",3,"L","Spend a luck point: roll an extra d20 for an attack, check or save and pick which to use, or make an enemy reroll an attack on you.");
 return o}
function prof(b){const S=scores(b),L=b.level,P=pb(L),sv=saves(b),sk=allSkills(b),ex=expertise(b),k=casting(b),c=cls(b),M={};for(const a of AB)M[a]=mod(S[a]);
 const jack=b.cls=="bard"&&L>=2;
 const skills=SKL.map(s=>{const a=D.skills[s][1],p=sk.has(s),e=ex.has(s);return{k:s,n:D.skills[s][0],ab:a,p,e,bon:M[a]+(p?P*(e?2:1):(jack?Math.floor(P/2):0))}});
 const svs={};for(const a of AB)svs[a]=M[a]+(sv.has(a)?P:0);
 let cast=null;if(k){const m=M[k.ab],ids=new Set([...(b.can||[]),...(k.book?(b.spl||[]).filter(i=>(b.bk||[]).includes(i)):(b.spl||[])),...(b.any||[]),...expanded(b)]);
  const list=[...ids].map(i=>SP[i]).filter(Boolean).map(s=>({...s}));
  for(const n of alwaysSpells(b)){const s=SPN[String(n).toLowerCase()];if(s&&!list.some(x=>x.i==s.i))list.push({...s,al:1});else if(!s&&!list.some(x=>x.n==n))list.push({i:"x-"+n,n,l:1,t:"",r:"",d:"",c:0,x:"Always prepared. See the Player's Handbook for the full text.",al:1,nx:1})}
  cast={ab:k.ab,abn:ABN[k.ab],dc:8+P+m,atk:P+m,slots:k.slots,pact:!!k.pact,prep:k.prep,book:k.book?(b.bk||[]).map(i=>SP[i]).filter(Boolean):null,list:list.sort((a,z)=>a.l-z.l||a.n.localeCompare(z.n))}}
 const rs=racialSpells(b).map(n=>SPN[String(n).toLowerCase()]||{n,l:0,x:""});
 const fe=feats(b).filter(f=>f.n!="Ability Score Improvement"),chs=b.ch||{};
 const feat=fe.map(f=>({n:f.n,src:f.src,lv:f.lv,x:f.x,ch:(chs[f.i]||[]).map(v=>{const o=f.ch&&f.ch.o.find(x=>x[0]==v);return o?o[1].replace(/^[^:]+: /,""):(D.skills[v]?D.skills[v][0]:v)})}));
 const xs=X.subclasses[b.scl];if(needSub(b)&&xs&&!xs.fx)feat.push({n:xs.n,src:"Subclass",lv:0,x:xs.x+" Check the Player's Handbook for exact features at each level.",ch:[]});
 const r=D.races[b.race],s=subOf(b.sub),traits=[];if(r)r.tr.forEach(t=>{if(D.traits[t])traits.push({n:D.traits[t].n,x:t=="breath-weapon"&&b.anc?brTxt(b):D.traits[t].x,src:r.n})});if(s&&s.tr)s.tr.forEach(([n,x])=>traits.push({n,x,src:s.n}));else if(s&&s.x)traits.push({n:s.n,x:s.x,src:"Subrace"});
 const fl=featList(b).map(f=>FEAT[f.f]).filter(Boolean).map(f=>({n:f[1],x:f[2]}));
 const g=BG[b.bg];const langs=[...new Set([...(r&&r.lang||[]),...((s&&s.lang)||[])])];
 const cs=lvl(b).cs||{},notes=[];
 if(cs.extra_attacks||(["barbarian","paladin","ranger","monk"].includes(b.cls)&&L>=5)||(b.cls=="fighter"&&L>=5)){const n=1+(cs.extra_attacks||(L>=5?1:0));notes.push(["Extra Attack","Attack "+n+" times when you take the Attack action."])}
 if(cs.sneak_attack)notes.push(["Sneak Attack","+"+cs.sneak_attack.dice_count+"d6 once per turn when you have advantage or a friend is next to the target (finesse or ranged weapon)."]);
 if(cs.rage_damage_bonus)notes.push(["Rage damage","+"+cs.rage_damage_bonus+" on STR weapon hits while raging."]);
 if(cs.martial_arts)notes.push(["Martial Arts","Unarmed and monk weapons use d"+cs.martial_arts.dice_value+". Bonus action: one unarmed strike after attacking."]);
 if(b.cls=="paladin"&&L>=2)notes.push(["Divine Smite","On a hit, spend a slot: +2d8 radiant (+1d8 per slot level above 1st, +1d8 vs undead or fiends)."+(L>=11?" Improved Divine Smite: every melee hit does +1d8 radiant.":"")]);
 if(b.cls=="cleric"&&L>=8&&!["knowledge","light","arcana","forge","grave","order","twilight"].includes(b.scl))notes.push(["Divine Strike","Once per turn, weapon hits do +"+(L>=14?"2d8":"1d8")+" extra damage."]);
 const ua=b.cls=="monk"?{n:"Unarmed strike",hit:Math.max(M.STR,M.DEX)+P,dmg:"1d"+cs.martial_arts.dice_value+sg(Math.max(M.STR,M.DEX)),dt:"bludgeoning",prof:true}:{n:"Unarmed strike",hit:M.STR+P,dmg:String(Math.max(1,1+M.STR)),dt:"bludgeoning",prof:true};
 return{name:b.name||"Adventurer",line:line(b),scl:(sclOf(b.scl)||{}).n||"",race:(s&&!/human-standard/.test(b.sub)?s.n:(r||{}).n)||"",cls:(c||{}).n||"",L,P,S,M,saves:svs,sv:[...sv],skills,hp:hp(b),speed:speed(b),init:M.DEX+(featList(b).some(f=>f.f=="alert")?5:0),
  passive:10+skills.find(x=>x.k=="perception").bon,cast,rs,feat,traits,fl,bg:g?{n:g[1],x:g[3]}:null,langs,pr:(c||{}).pr||[],res:resources(b),notes,ua,gear:gearItems(b).map(([i,q])=>({n:(D.eq[i]||{n:i}).n,q,e:D.eq[i]||null})),look:b.look||{},
  fx:xs&&xs.fx?xs.fx.filter(f=>f[0]<=L).map(f=>({lv:f[0],n:f[1],x:f[2]})):[]}}
window.CC={mount,line,pub,prof,weapon,armourAC,hp,ready:true,_t:{ac,racialSpells,scores,hp,speed,problems,fixedSkills,subsFor,raceSkc}};
})();
