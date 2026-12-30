import json,math,os,time,urllib.request,urllib.parse,collections
D={"Srinagar":"Srinagar","Ganderbal":"Ganderbal","Budgam":"Bu?dgam|Badgam","Baramulla":"Baramull?ah?","Kupwara":"Kupwara","Bandipora":"Bandipor[ae]","Pulwama":"Pulwama","Shopian":"Sh[ou]piy?an","Anantnag":"Anantnag","Kulgam":"Kulgam"}
tiles=collections.defaultdict(lambda:{"r":[],"b":[],"p":[],"w":[]});places={};seen=set();over={"r":[],"s":[]}
def ask(q):
    for n in range(4):
        try:
            req=urllib.request.Request("https://overpass-api.de/api/interpreter",urllib.parse.urlencode({"data":q}).encode(),{"User-Agent":"yarbal-bake"})
            return json.load(urllib.request.urlopen(req,timeout=900))["elements"]
        except Exception as e: print(e);time.sleep(60*(n+1))
    raise SystemExit("Overpass failed")
for name,rx in D.items():
    a=f'[out:json][timeout:900][maxsize:1073741824];area["boundary"="administrative"]["admin_level"="5"]["name"~"^({rx})( District)?$"]->.a;'
    ways=ask(a+'(way["highway"](area.a);way["railway"="rail"](area.a);way["building"](area.a);way["natural"="water"](area.a););out tags geom;')
    pts=ask(a+'(nwr["railway"~"^(station|halt)$"](area.a);nwr["amenity"](area.a);nwr["shop"](area.a);nwr["office"](area.a);nwr["tourism"](area.a);nwr["historic"](area.a);nwr["craft"](area.a);nwr["man_made"="works"](area.a);nwr["landuse"~"orchard|farmland|industrial"](area.a);nwr["building"="houseboat"](area.a););out tags center;')
    if not ways: raise SystemExit("No data for "+name+": check the district name")
    kinds={}
    for e in pts:
        c=e.get("center",e);t=e.get("tags",{})
        k=next((t[x] for x in ("railway","amenity","shop","tourism","historic","office","craft","man_made","landuse","building") if x in t),"place")
        if "shop" in t:k="shop "+k
        if t.get("religion")=="muslim":k="mosque"
        kinds[(e["type"],e["id"])]=k
        key=f'{math.floor(c["lat"]/.01)}_{math.floor(c["lon"]/.01)}'
        if (e["type"],e["id"]) not in seen: seen.add((e["type"],e["id"]));tiles[key]["p"].append([k,t.get("name:ks") or t.get("name",""),c["lat"],c["lon"]])
        if k in("station","halt") and (e["type"],e["id"],"s") not in seen: seen.add((e["type"],e["id"],"s"));over["s"].append([t.get("name:en") or t.get("name","station"),c["lat"],c["lon"]])
        if t.get("place") or k in("marketplace","bus_station","hospital"): places.setdefault(name,[c["lat"],c["lon"]])
    for w in ways:
        if ("g",w["id"]) in seen or "geometry" not in w: continue
        seen.add(("g",w["id"]));t=w.get("tags",{});g=[[round(p["lat"],6),round(p["lon"],6)] for p in w["geometry"]]
        key=f'{math.floor(g[0][0]/.01)}_{math.floor(g[0][1]/.01)}'
        if "highway" in t:
            tiles[key]["r"].append([t["highway"],int("bridge" in t),g]);places.setdefault(name,g[0])
            if t["highway"].split("_")[0] in("motorway","trunk","primary","secondary"): over["r"].append([t["highway"],g])
        elif t.get("railway")=="rail": tiles[key]["r"].append(["rail",int("bridge" in t),g]);over["r"].append(["rail",g])
        elif "building" in t: tiles[key]["b"].append([kinds.get(("way",w["id"])) or ("mosque" if t["building"]=="mosque" else t["building"]),g])
        else: tiles[key]["w"].append(g)
    print(name,len(ways),len(pts));time.sleep(30)
places["Srinagar"]=[34.0725,74.8100]
os.makedirs("data",exist_ok=True)
for k,v in tiles.items(): json.dump(v,open(f"data/{k}.json","w"),ensure_ascii=False,separators=(",",":"))
size=lambda k:os.path.getsize(f"data/{k}.json")
total=sum(map(size,tiles))
for k in sorted(tiles,key=size,reverse=True):
    if total<90e6: break
    total-=size(k);tiles[k]["b"]=tiles[k]["b"][::3];json.dump(tiles[k],open(f"data/{k}.json","w"),ensure_ascii=False,separators=(",",":"));total+=size(k)
print("map MB",total/1e6,"largest MB",max(map(size,tiles))/1e6)
json.dump(over,open("data/overview.json","w"),ensure_ascii=False,separators=(",",":"))
print("train stations:",[s[0] for s in over["s"]])
json.dump({"tiles":list(tiles),"places":places},open("data/index.json","w"))
