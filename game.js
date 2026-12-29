const $=id=>document.getElementById(id),T=THREE,R=Math.random,O=[34.0725,74.8100];
const xz=([a,o])=>[(o-O[1])*92200,(O[0]-a)*111000];
const L={
ks:{hi:"اَسلامُ علیکُم! توہہِ چھِوا وارَے؟",shop:"وَلِو، اَژِو۔ توہہِ کیا گژھِ؟",job:"اَکھ کٲم چھِ: یہِ چیز واتناوِو۔",done:"شُکریہ! کٲم مُکلیہِ۔"},
en:{hi:"Peace be upon you! Are you well?",shop:"Come in. What do you need?",job:"I have work: deliver this.",done:"Thank you! Job done."},
ur:{hi:"السلام علیکم! آپ خیریت سے ہیں؟",shop:"آئیے، اندر آئیے۔ کیا چاہیے؟",job:"ایک کام ہے: یہ سامان پہنچا دیں۔",done:"شکریہ! کام مکمل ہوا۔"}};
const story=[["Srinagar","Gul Kak's notebook has ten torn pages. Zoon asks you to find them."],["Ganderbal","A boatman kept a page dry in his cap."],["Budgam","A potter used one to wrap a cup."],["Baramulla","A trader remembers the handwriting."],["Kupwara","A teacher read a page to her class."],["Bandipora","A fisherman names the old ghat."],["Pulwama","A page smells of saffron."],["Shopian","An orchard worker saved one in an apple crate."],["Anantnag","A spring keeper knows the last verse."],["Kulgam","The pages make a map home, to Zoon's family yarbal."]];
const now=new Date(),mo=now.getMonth(),hr=now.getHours()+now.getMinutes()/60;
const season=mo<2||mo==11?0:mo<5?1:mo<8?2:3;
const ground=[0xdfe6ea,0x86a85a,0x4f8a3c,0x9a8a4a][season],leaf=[0x8a7a6a,0xf2b8c6,0x3f7d35,0xb8321f][season];
const sun=Math.max(0,Math.sin((hr-6)/13*Math.PI)),wx=R()<.3?(season==0?"snow":"rain"):R()<.25?"fog":"clear";
const ren=new T.WebGLRenderer({antialias:true});ren.setPixelRatio(Math.min(devicePixelRatio,1.5));ren.setSize(innerWidth,innerHeight);ren.shadowMap.enabled=true;document.body.append(ren.domElement);
const S=new T.Scene(),C=new T.PerspectiveCamera(70,innerWidth/innerHeight,.1,900);
onresize=()=>{ren.setSize(innerWidth,innerHeight);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix()};
const sky=new T.Color(0x0b1424).lerp(new T.Color(wx=="clear"?0x8ec3e6:0xaab4ba),sun);S.background=sky;S.fog=new T.Fog(sky,30,wx=="fog"?110:500);
S.add(new T.HemisphereLight(0xdde8ff,0x55483a,.25+sun*.55));
const dl=new T.DirectionalLight(0xffe2bc,sun*.8+.05);dl.castShadow=true;Object.assign(dl.shadow.camera,{left:-60,right:60,top:60,bottom:-60});S.add(dl,dl.target);
const M=(c,o)=>new T.MeshLambertMaterial(Object.assign({color:c,side:2},o));
function tex(bg,draw){const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d");g.fillStyle=bg;g.fillRect(0,0,64,64);draw(g);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=1000;return t}
const brick=M(0xffffff,{map:tex("#c9b59a",g=>{g.fillStyle="#94482f";for(let y=0;y<8;y++)for(let x=-1;x<4;x++)g.fillRect(x*16+(y%2)*8+1,y*8+1,14,6)})});
const khatam=M(0xffffff,{map:tex("#7a4a28",g=>{g.strokeStyle="#d9a865";g.lineWidth=2;for(let i=-64;i<128;i+=16){g.beginPath();g.moveTo(i,0);g.lineTo(i+64,64);g.moveTo(i,64);g.lineTo(i+64,0);g.stroke()}g.strokeRect(0,0,64,64)})});
const wood=M(0x5a331c),tin=M(season==0?0xe8eef2:0x8d3b2e),tin2=M(season==0?0xd5dde2:0x4d6b5c),road=M(0x3d3f42),water=M(0x3f7893),glass=M(sun<.2?0xffc766:0x35505c,{emissive:sun<.2?0x996622:0});
const ground_=new T.Mesh(new T.PlaneGeometry(3000,3000),M(ground));ground_.rotation.x=-Math.PI/2;ground_.receiveShadow=true;S.add(ground_);
const box=(w,h,d,m,x,y,z,p=S)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.castShadow=b.receiveShadow=true;p.add(b);return b};
function tris(v,m,p){const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(v,3));g.computeVertexNormals();const o=new T.Mesh(g,m);o.castShadow=true;p.add(o);return o}
let world,walls,doors,houses,roads,lights,movers,pois;
function reset(){if(world)S.remove(world);world=new T.Group;S.add(world);walls=[];doors=[];houses=[];roads=[];lights=[];movers=[];pois=[]}
// a wall segment with solid collision
function wall(a,b,m,p,h=3.2,y=0){const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.05)return;const w=box(l,h,.2,m,(a[0]+b[0])/2,y+h/2,(a[1]+b[1])/2,p);w.rotation.y=-Math.atan2(dz,dx);if(y==0)walls.push({a,b});return w}
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
function opening(a,b,y,h,m,isDoor){const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),piv=new T.Group;piv.position.set(a[0],0,a[1]);const base=-Math.atan2(dz,dx);piv.rotation.y=base;box(l,h,.12,m,l/2,y+h/2,0,piv);world.add(piv);const d={piv,base,open:false,c:mix(a,b,.5),seg:isDoor?{a,b}:null};doors.push(d);if(isDoor)walls.push(d.seg)}
function building(kind,pts){
 if(pts.length<3)return;let n=pts.length,best=0,len=0,cx=0,cz=0;
 pts.forEach((p,i)=>{const q=pts[(i+1)%n],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l>len){len=l;best=i}cx+=p[0]/n;cz+=p[1]/n});
 const m=/mosque|shrine/.test(kind)?wood:brick,v=[];
 pts.forEach((p,i)=>{const q=pts[(i+1)%n];
  v.push(p[0],3.2,p[1],q[0],3.2,q[1],cx,5.4,cz);
  if(i!=best||len<3){wall(p,q,m,world);return}
  const a=mix(p,q,.5-.7/len),b=mix(p,q,.5+.7/len);wall(p,a,m,world);wall(b,q,m,world);wall(a,b,m,world,1,2.2);
  opening(a,b,0,2.2,wood,true);
  if(len>6)for(const t of[.18,.82])opening(mix(p,q,t-.6/len),mix(p,q,t+.6/len),1.1,1.2,glass,false)});
 tris(v,R()<.5?tin:tin2,world);houses.push({kind,pts,c:[cx,cz],inside:null})
}
function interior(h){const g=new T.Group,[x,z]=h.c,shape=new T.Shape(h.pts.map(p=>new T.Vector2(p[0],p[1])));
 for(const[y,m]of[[.03,wood],[3.15,khatam]]){const f=new T.Mesh(new T.ShapeGeometry(shape),m.clone());if(m.map){f.material.map=m.map.clone();f.material.map.repeat.set(.8,.8);f.material.map.needsUpdate=true}f.rotation.x=Math.PI/2;f.position.y=y;g.add(f)}
 if(/hospital/.test(h.kind))for(const i of[-2,0,2]){box(.9,.5,2,M(0xffffff),x+i,.3,z,g)}
 else if(/police/.test(h.kind)){box(2,.9,.9,wood,x,.45,z,g);box(.5,1.7,.3,M(0x8a7d55),x,.85,z-1,g)}
 else if(/mosque|shrine/.test(h.kind))for(let i=-2;i<3;i++)box(.7,.05,3,M(0x7a1f2b),x+i*.8,.07,z,g);
 else if(/shop|market|fuel/.test(h.kind)){box(2.4,1,.6,wood,x,.5,z,g);person(x,z-.8,g);for(let i=-3;i<4;i++)box(.3,.3,.3,M(R()*0xffffff),x+i*.34,1.15,z,g)}
 else{box(2.4,.08,1.8,M(0x8e2f3c),x,.08,z,g);box(.4,.45,.4,M(0xb08d57),x,.3,z,g)}
 world.add(g);return g}
function person(x,z,p=world){const g=new T.Group,c=[0x4a5568,0x6b4f3a,0x2f5d62,0x7d2e46][R()*4|0];const b=new T.Mesh(new T.CylinderGeometry(.2,.36,1.3,8),M(c));b.position.y=.65;g.add(b);const hd=new T.Mesh(new T.SphereGeometry(.17,8,6),M(0xc8906a));hd.position.y=1.5;g.add(hd);box(.3,.1,.3,M(0x222222),0,1.66,0,g);g.position.set(x,0,z);p.add(g);return g}
function addRoad(type,bridge,p){const w=/trunk|primary/.test(type)?4.5:/foot|path|steps/.test(type)?.8:2.6,y=bridge?.35:.05+w*.004,v=[];
 for(let i=1;i<p.length;i++){const[a,b]=[p[i-1],p[i]],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=-dz/l*w,nz=dx/l*w;
  v.push(a[0]+nx,y,a[1]+nz,a[0]-nx,y,a[1]-nz,b[0]+nx,y,b[1]+nz,b[0]+nx,y,b[1]+nz,a[0]-nx,y,a[1]-nz,b[0]-nx,y,b[1]-nz)}
 tris(v,road,world);if(w>1&&p.length>1)roads.push({p,major:w>4})}
function chinar(x,z){box(.5,3,.5,wood,x,1.5,z,world);const c=new T.Mesh(new T.IcosahedronGeometry(2.2,0),M(leaf));c.position.set(x,4.2,z);c.scale.y=season==0?.4:1;world.add(c)}
function populate(){const n={};roads.filter(r=>r.major).forEach(r=>r.p.forEach(p=>{const k=p.map(Math.round);n[k]=(n[k]||0)+1}));
 Object.keys(n).filter(k=>n[k]>2).slice(0,20).forEach(k=>{const[x,z]=k.split(",").map(Number);box(.15,4,.15,wood,x+4,2,z+4,world);lights.push({x,z,m:box(.5,.5,.5,M(0),x+4,4.2,z+4,world)})});
 if(!roads.length)return;
 for(let i=0;i<(sun>.1?50:12);i++){const r=roads[R()*roads.length|0],car=i%3==0;let o;
  if(car){o=new T.Group;const bus=i%9==0;box(bus?5:2.6,bus?1.8:.9,1.5,M([0xf2f2f2,0x2b6cb0,0xe0a92e][R()*3|0]),0,bus?1.3:.8,0,o);world.add(o)}else o=person(0,0);
  movers.push({o,r,i:1,t:R(),car,v:car?8:1.2})}
 for(let i=0;i<40;i++){const r=roads[R()*roads.length|0],p=r.p[R()*r.p.length|0];chinar(p[0]+8,p[1]+8)}}
const P={x:0,z:0,a:0};let money=0,chapter=0,target=null,index=null,loading=false,cur="";
function sample(){$("info").title="sample";
 addRoad("primary",0,[[-90,8],[-40,2],[0,6],[50,0],[100,12]]);addRoad("residential",0,[[0,6],[4,-30],[18,-60],[14,-90]]);addRoad("residential",0,[[0,6],[-6,40],[-30,70]]);
 ["house","shop","mosque","hospital","police","shop","house","house"].forEach((k,i)=>{const x=-60+i*16,z=i%2?22:-14;building(k,[[x,z],[x+10,z],[x+10,z+9],[x,z+9]].map(p=>p))});
 pois=houses.map(h=>({name:"sample "+h.kind,c:h.c}));populate()}
async function loadAt(lat,lon){if(loading)return;loading=true;const ky=Math.floor(lat/.01),kx=Math.floor(lon/.01),ts=[];
 for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const k=(ky+a)+"_"+(kx+b);if(index.tiles.includes(k))ts.push(await(await fetch("data/"+k+".json")).json())}
 reset();cur=ky+"_"+kx;
 for(const t of ts){t.w.forEach(p=>{const s=new T.Shape(p.map(q=>{const[x,z]=xz(q);return new T.Vector2(x,z)}));const m=new T.Mesh(new T.ShapeGeometry(s),water);m.rotation.x=Math.PI/2;m.position.y=.04;world.add(m)});
  t.r.forEach(([k,br,p])=>addRoad(k,br,p.map(xz)));
  t.b.forEach(([k,p])=>building(k,p.slice(0,-1).map(xz)));
  t.p.forEach(([k,name,a,o])=>pois.push({name:name||k,kind:k,c:xz([a,o])}))}
 populate();loading=false}
function go(d){const c=index?index.places[d]:null;[P.x,P.z]=c?xz(c):[0,4];if(c)loadAt(...c);else{reset();sample()}}
let tmr;function say(t){$("say").textContent=t;$("say").style.display="block";clearTimeout(tmr);tmr=setTimeout(()=>$("say").style.display="none",6000);if(!ac)music()}
const tr=k=>L[$("lang").value][k],near=(c,d)=>Math.hypot(c[0]-P.x,c[1]-P.z)<d;
function use(){const d=doors.find(d=>near(d.c,2.6));if(d){d.open=!d.open;d.piv.rotation.y=d.base+(d.open?1.7:0);if(d.seg){d.open?walls.splice(walls.indexOf(d.seg),1):walls.push(d.seg)}return}
 if(houses.some(h=>/shop|market/.test(h.kind)&&near(h.c,5)))say(tr("shop"));else if(movers.some(m=>!m.car&&near([m.o.position.x,m.o.position.z],4)))say(tr("hi"))}
function job(){if(target)return;const l=pois.filter(p=>!near(p.c,30));if(!l.length)return;target=l[R()*l.length|0];say(tr("job")+" → "+target.name)}
$("use").onclick=use;$("job").onclick=job;
const keys={};onkeydown=e=>{keys[e.key]=1;if(e.key=="e")use();if(e.key=="j")job()};onkeyup=e=>keys[e.key]=0;
let jx=0,jy=0,look=null;const pad=$("pad");pad.onpointerdown=pad.onpointermove=e=>{if(!e.buttons)return;pad.setPointerCapture(e.pointerId);const r=pad.getBoundingClientRect();jx=Math.max(-1,Math.min(1,(e.clientX-r.x-65)/50));jy=Math.max(-1,Math.min(1,(e.clientY-r.y-65)/50))};pad.onpointerup=pad.onpointercancel=()=>jx=jy=0;
ren.domElement.onpointerdown=e=>look=e.clientX;ren.domElement.onpointermove=e=>{if(look!=null){P.a+=(e.clientX-look)*.006;look=e.clientX}};onpointerup=()=>look=null;
let ac;function music(){ac=new AudioContext;const s=[0,1,4,5,7,8,11,12];let i=3;setInterval(()=>{i=Math.max(0,Math.min(7,i+(R()*5|0)-2));const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type="triangle";o.frequency.value=293.7*2**(s[i]/12);g.gain.setValueAtTime(.08,t);g.gain.exponentialRampToValueAtTime(.001,t+1.2);o.connect(g).connect(ac.destination);o.start();o.stop(t+1.3)},420)}
const fall=wx=="snow"||wx=="rain"||season==3,pn=fall?700:0,pa=new Float32Array(pn*3).map((_,i)=>i%3==1?R()*20:R()*60-30);
const pg=new T.BufferGeometry();pg.setAttribute("position",new T.BufferAttribute(pa,3));const parts=new T.Points(pg,new T.PointsMaterial({color:wx=="snow"?0xffffff:wx=="rain"?0x99bbdd:leaf,size:wx=="rain"?.08:.15}));S.add(parts);
const hit=(x,z)=>walls.some(({a,b})=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)<.35});
let last=0;function frame(ms){requestAnimationFrame(frame);const dt=Math.min(.05,(ms-last)/1000);last=ms;
 P.a+=((keys.ArrowRight||0)-(keys.ArrowLeft||0))*dt*2;
 const f=((keys.w||keys.ArrowUp||0)-(keys.s||0)-jy)*dt*5,s=((keys.d||0)-(keys.a||0)+jx)*dt*4;
 const nx=P.x+Math.sin(P.a)*f+Math.cos(P.a)*s,nz=P.z-Math.cos(P.a)*f+Math.sin(P.a)*s;if(!hit(nx,P.z))P.x=nx;if(!hit(P.x,nz))P.z=nz;
 C.position.set(P.x,1.65,P.z);C.rotation.set(0,-P.a,0);dl.position.set(P.x+40,60,P.z+25);dl.target.position.set(P.x,0,P.z);ground_.position.set(P.x,0,P.z);
 for(const h of houses){const n=near(h.c,18);if(n&&!h.inside)h.inside=interior(h);else if(!n&&h.inside){world.remove(h.inside);h.inside=null}}
 const red=ms/8000%2<1;lights.forEach(l=>l.m.material.color.set(red?0xff2200:0x22cc44));
 for(const m of movers){const a=m.r.p[m.i-1],b=m.r.p[m.i],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
  const stop=m.car&&red&&lights.some(q=>Math.hypot(q.x-m.o.position.x,q.z-m.o.position.z)<8&&Math.hypot(q.x-m.o.position.x,q.z-m.o.position.z)>4);
  if(!stop)m.t+=m.v*dt/l;if(m.t>1){m.t=0;m.i=m.i+1<m.r.p.length?m.i+1:1;continue}
  const off=m.car?1.2:2.4;m.o.position.set(a[0]+(b[0]-a[0])*m.t-(b[1]-a[1])/l*off,0,a[1]+(b[1]-a[1])*m.t+(b[0]-a[0])/l*off);m.o.rotation.y=-Math.atan2(b[1]-a[1],b[0]-a[0])}
 if(fall){for(let i=1;i<pa.length;i+=3){pa[i]-=dt*(wx=="rain"?14:2);if(pa[i]<0)pa[i]=20}pg.attributes.position.needsUpdate=true;parts.position.set(P.x,0,P.z)}
 if(target&&near(target.c,8)){money+=150;target=null;const c=story[chapter++%10];say(tr("done")+($("lang").value=="en"?" "+c[1]:""))}
 if(index&&!loading){const lat=O[0]-P.z/111000,lon=O[1]+P.x/92200;if(Math.floor(lat/.01)+"_"+Math.floor(lon/.01)!=cur)loadAt(lat,lon)}
 $("info").textContent=`₹${money} ${["❄","✿","☀","🍁"][season]} ${now.toTimeString().slice(0,5)} ${wx}`+(index?" © OpenStreetMap":" · SAMPLE village, not real map")+(target?` · ${target.name} ${Math.round(Math.hypot(target.c[0]-P.x,target.c[1]-P.z))}m`:"");
 ren.render(S,C)}
story.forEach(([d])=>$("dist").add(new Option(d)));$("dist").onchange=()=>go($("dist").value);
fetch("data/index.json").then(r=>r.json()).then(j=>index=j).catch(()=>{}).finally(()=>{go("Srinagar");requestAnimationFrame(frame)});
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js");
