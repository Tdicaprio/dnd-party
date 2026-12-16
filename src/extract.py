import json,re,sys
D=sys.argv[1]
J=lambda n:json.load(open(f"{D}/5e-SRD-{n}.json"))
def short(t,n=170):
    if isinstance(t,list): t=" ".join(x for x in t if not x.startswith('|'))
    t=re.sub(r"\s+"," ",t or "").strip()
    m=re.match(r"(.+?[.!?])(\s|$)",t)
    s=m.group(1) if m else t
    if len(s)>n: s=s[:n-1].rsplit(" ",1)[0]+"…"
    return s
AB={"str":"STR","dex":"DEX","con":"CON","int":"INT","wis":"WIS","cha":"CHA"}
skills={s["index"].replace("skill-",""):[s["name"],AB[s["ability_score"]["index"]]] for s in J("Skills")}
def opts(o):
    out=[]
    for x in o.get("from",{}).get("options",[]):
        it=x.get("item") or x.get("of") or {}
        if it: out.append(it["index"])
    return out
# spells
spells=[]
for s in J("Spells"):
    spells.append({"i":s["index"],"n":s["name"],"l":s["level"],"s":s["school"]["name"],"t":s["casting_time"],"r":s["range"],"d":s["duration"],"c":1 if s.get("concentration") else 0,"rt":1 if s.get("ritual") else 0,
      "cl":[c["index"] for c in s.get("classes",[])],"sc":[c["index"] for c in s.get("subclasses",[])],"x":short(s["desc"])})
# features
FIDX={f["index"]:f for f in J("Features")}
def fchoice(f):
    fs=f.get("feature_specific") or {}
    if "invocations" in fs:
        return {"k":"inv","o":[[x["index"],x["name"].replace("Eldritch Invocation: ",""),short(FIDX.get(x["index"],{}).get("desc",[]),160)] for x in fs["invocations"]]}
    for key,kind in (("subfeature_options","feat"),("enemy_type_options","str"),("terrain_type_options","str"),("expertise_options","exp")):
        if key in fs:
            o=fs[key];out=[]
            for x in o["from"]["options"]:
                if isinstance(x,str): out.append([x,x.title(),""])
                elif x.get("item"):
                    it=x["item"];out.append([it["index"].replace("skill-",""),it["name"].replace("Skill: ",""),short(FIDX.get(it["index"],{}).get("desc",[]),160)])
                elif x.get("choice"):
                    for y in x["choice"]["from"]["options"]:
                        it=y.get("item")
                        if it: out.append([it["index"].replace("skill-",""),it["name"].replace("Skill: ",""),""])
            return {"k":kind,"n":o["choose"],"o":out}
    return None
feats_by={}
for f in J("Features"):
    k=(f["class"]["index"], f.get("subclass",{}).get("index"))
    if f.get("parent"): continue
    e={"n":f["name"],"lv":f["level"],"x":short(f.get("desc",[]),200),"i":f["index"]}
    ch=fchoice(f)
    if ch: e["ch"]=ch
    feats_by.setdefault(k,[]).append(e)
levels=J("Levels")
classes={}
for c in J("Classes"):
    ci=c["index"]
    sk=[x for x in c["proficiency_choices"] if "Skill" in json.dumps(x)][0]
    lv={}
    for l in levels:
        if l.get("class",{}).get("index")==ci and "subclass" not in l:
            lv[l["level"]]={"asi":l.get("ability_score_bonuses",0),"pb":l.get("prof_bonus"),"sc":l.get("spellcasting"),"cs":l.get("class_specific")}
    sub={}
    for l in levels:
        if l.get("class",{}).get("index")==ci and "subclass" in l:
            sub.setdefault(l["subclass"]["index"],{})[l["level"]]=l.get("subclass_specific")
    classes[ci]={"n":c["name"],"hd":c["hit_die"],"sv":[AB[s["index"]] for s in c["saving_throws"]],
      "skn":sk["choose"],"sk":[o.replace("skill-","") for o in opts(sk)],
      "pr":[p["name"] for p in c.get("proficiencies",[]) if not p["index"].startswith("saving-throw")],
      "spa":AB[c["spellcasting"]["spellcasting_ability"]["index"]] if c.get("spellcasting") else None,
      "eq":[[e["equipment"]["index"],e["quantity"]] for e in c.get("starting_equipment",[])],
      "eqo":c.get("starting_equipment_options",[]),
      "lv":lv,"f":sorted(feats_by.get((ci,None),[]),key=lambda f:f["lv"])}
subclasses={}
for s in J("Subclasses"):
    subclasses[s["index"]]={"n":s["name"],"c":s["class"]["index"],"x":short(s["desc"],220),"f":sorted(feats_by.get((s["class"]["index"],s["index"]),[]),key=lambda f:f["lv"]),
      "sp":[{"lv":min([int(p["index"].rsplit("-",1)[1]) for p in x.get("prerequisites",[]) if p.get("type")=="level"] or [1]),"i":x["spell"]["index"]} for x in s.get("spells",[])]}
traits={t["index"]:{"n":t["name"],"x":short(t["desc"],200)} for t in J("Traits")}
races={}
for r in J("Races"):
    races[r["index"]]={"n":r["name"],"sp":r["speed"],"ab":{AB[b["ability_score"]["index"]]:b["bonus"] for b in r["ability_bonuses"]},
      "abo":({"n":r["ability_bonus_options"]["choose"],"of":[AB[o["ability_score"]["index"]] for o in r["ability_bonus_options"]["from"]["options"]]} if r.get("ability_bonus_options") else None),
      "tr":[t["index"] for t in r["traits"]],"lang":[l["name"] for l in r["languages"]],
      "skc":None,"sub":[s["index"] for s in r.get("subraces",[])]}
    po=r.get("starting_proficiency_options")
    if po and "Skill" in json.dumps(po): races[r["index"]]["skc"]={"n":po["choose"],"of":[o.replace("skill-","") for o in opts(po)]}
    races[r["index"]]["skf"]=[p["index"].replace("skill-","") for p in r.get("starting_proficiencies",[]) if p["index"].startswith("skill-")]
subraces={}
for s in J("Subraces"):
    subraces[s["index"]]={"n":s["name"],"r":s["race"]["index"],"ab":{AB[b["ability_score"]["index"]]:b["bonus"] for b in s["ability_bonuses"]},"tr":[t["index"] for t in s.get("racial_traits",[])],"x":short(s.get("desc",""),200)}
eq={}
for e in J("Equipment"):
    o={"n":e["name"],"cat":e["equipment_category"]["index"]}
    if e.get("armor_class"): o["ac"]=[e["armor_class"]["base"],1 if e["armor_class"].get("dex_bonus") else 0,e["armor_class"].get("max_bonus")]; o["acat"]=e.get("armor_category")
    if e.get("damage"): o["dmg"]=e["damage"]["damage_dice"]; o["dt"]=e["damage"]["damage_type"]["name"]
    if e.get("weapon_category"): o["wc"]=e["weapon_category"]; o["wr"]=e.get("weapon_range"); o["pp"]=[p["name"] for p in e.get("properties",[])]
    if e.get("contents"): o["ct"]=[[x["item"]["index"],x["quantity"]] for x in e["contents"]]
    eq[e["index"]]=o
cats={c["index"]:[x["index"] for x in c["equipment"]] for c in J("Equipment-Categories") if c["index"] in ("simple-weapons","martial-weapons","martial-melee-weapons","simple-melee-weapons","musical-instruments","arcane-foci","druidic-foci","holy-symbols","artisans-tools")}
out={"skills":skills,"spells":spells,"classes":classes,"subclasses":subclasses,"traits":traits,"races":races,"subraces":subraces,"eq":eq,"cats":cats}
open(sys.argv[2],"w").write("window.CDATA="+json.dumps(out,separators=(",",":"),ensure_ascii=False)+";")
print(len(json.dumps(out))//1024,"KB", len(spells),"spells")
