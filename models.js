// Original procedural vehicles and people. Uses helpers from game.js when called.
const KINDS=["hatch","sedan","suv","jeep","taxi","minibus","school","auto","truck","ambulance","police"];
// length,width,belt,roof,cabin rear x,cabin front x,rear slope,front slope,wheel radius,paint
const SPEC={hatch:[3.4,1.55,.95,1.55,-1.6,.7,.15,.6,.3,0xb3202a],sedan:[4.3,1.65,.92,1.45,-1.1,.8,.55,.65,.31,0xc9ced3],suv:[4.4,1.8,1.1,1.9,-2.1,.8,.15,.55,.38,0xf1f1ee],
jeep:[3.6,1.65,1.1,1.85,-1.7,.3,.05,.15,.4,0x4d5a32],taxi:[3.9,1.6,.95,1.55,-1.5,.8,.2,.6,.31,0xf1f1ee],minibus:[5.4,1.9,1.1,2.35,-2.65,2.5,.1,.35,.4,0x2f6fb0],
school:[6.6,2.1,1.2,2.6,-3.25,2.7,.1,.2,.45,0xf0b414],auto:[2.6,1.3,.8,1.75,-1.25,.8,.3,.35,.25,0x1c1c1c],truck:[6.4,2.1,1.35,2.5,1.2,2.9,.05,.2,.5,0xd9631e],
ambulance:[4.8,1.85,1.1,2.35,-2.3,1.5,.05,.5,.37,0xf7f7f7],police:[3.7,1.7,1.1,1.9,-1.75,.35,.05,.15,.4,0x1f2f55]};
const protos={},mats={},faces=[];let envMap;
function canvas(w,h,draw){const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"));return c}
const mat=(c,o)=>mats[c+JSON.stringify(o||{})]||(mats[c+JSON.stringify(o||{})]=M(c,o));
function env(){if(!envMap){const f=(a,b)=>canvas(16,16,g=>{const l=g.createLinearGradient(0,0,0,16);l.addColorStop(0,a);l.addColorStop(1,b);g.fillStyle=l;g.fillRect(0,0,16,16)});
 const d=sun>.2?["#cfe6f7","#59644a"]:["#1c2740","#111"],s=f(...d);envMap=new T.CubeTexture([s,s,f(d[0],d[0]),f(d[1],d[1]),s,s]);envMap.needsUpdate=true}return envMap}
// side profile extruded with a bevel gives rounded panels; low vertices get mud
function shell(shape,width,m,g,mud){const geo=new T.ExtrudeGeometry(shape,{depth:width-.16,bevelThickness:.08,bevelSize:.07,bevelSegments:2,curveSegments:6});geo.translate(0,0,-(width-.16)/2);
 if(mud){const p=geo.attributes.position,c=[],base=new T.Color(mud.c),dirt=new T.Color(0x6b5138);
  for(let i=0;i<p.count;i++){const t=Math.max(0,Math.min(1,(mud.top-p.getY(i))/.35))*(.4+R()*.6)*(wx=="clear"?.6:1),k=base.clone().lerp(dirt,t);c.push(k.r,k.g,k.b)}
  geo.setAttribute("color",new T.Float32BufferAttribute(c,3))}
 const o=new T.Mesh(geo,m);o.castShadow=true;g.add(o);return o}
function build(kind){const[l,w,belt,roof,cr,cf,rs,fs,r,col]=SPEC[kind],g=new T.Group,h=l/2;
 const paint=new T.MeshPhongMaterial({vertexColors:true,shininess:90,specular:0x999999,envMap:env(),reflectivity:.25,combine:T.MixOperation});
 const glassM=new T.MeshPhongMaterial({transparent:true,opacity:.6,color:0x29404d,shininess:120,envMap:env(),reflectivity:.55,combine:T.MixOperation});
 const s=new T.Shape();s.moveTo(-h,r);s.lineTo(h-.1,r);s.quadraticCurveTo(h+.08,belt*.6,h-.15,belt*.8);s.quadraticCurveTo(h-.5,belt,cf,belt);s.lineTo(-h+.15,belt);s.quadraticCurveTo(-h-.05,belt*.85,-h,r);
 shell(s,w,paint,g,{c:col,top:r+.4});
 const c=new T.Shape();c.moveTo(cr,belt);c.quadraticCurveTo(cr,roof,cr+rs+.15,roof);c.lineTo(cf-fs,roof);c.lineTo(cf,belt);shell(c,w-.12,glassM,g);
 const body=mat(col),black=mat(0x151515),rim=mat(0xc8ccd0,{emissive:0x222222});
 box(cf-fs-cr-rs,.09,w-.08,season==0?mat(0xf6f8fa):body,(cf-fs+cr+rs)/2,roof+.06,0,g);
 for(let x=cr+rs+.15;x<cf-fs;x+=1)box(.08,roof-belt,w-.06,body,x,(belt+roof)/2,0,g);
 if(season==0)box(Math.max(.2,h-cf-.3),.06,w-.35,mat(0xf6f8fa),(h+cf)/2-.1,belt+.06,0,g);
 const wheel=(x,z)=>{const t=new T.Group;for(const[rad,th,m]of[[r,.24,black],[r*.62,.26,rim],[r*.18,.29,black]]){const d=new T.Mesh(new T.CylinderGeometry(rad,rad,th,14),m);d.rotation.x=Math.PI/2;t.add(d)}
  box(r*1.1,.07,.27,rim,0,0,0,t);box(.07,r*1.1,.27,rim,0,0,0,t);t.position.set(x,r,z);t.name="wheel";g.add(t)};
 for(const z of[-w/2,w/2]){wheel(-h+r+.35,z);if(kind!="auto")wheel(h-r-.35,z);
  box(.08,.14,.3,mat(0xfff4cc,{emissive:sun<.3?0xffeeaa:0x444433}),h,belt*.7,z*.68,g);box(.08,.2,.2,mat(0xc0121f,{emissive:0x550000}),-h-.03,belt*.75,z*.75,g);
  box(.06,.06,.22,black,cf,belt+.12,z*1.08,g);box(.1,.18,.12,body,cf,belt+.18,z*1.22,g)}
 if(kind=="auto")wheel(h-r,0);
 const commercial=/taxi|minibus|school|auto|truck/.test(kind);
 const plate=new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas(128,32,x=>{x.fillStyle=commercial?"#f5c518":"#fff";x.fillRect(0,0,128,32);x.fillStyle="#111";x.font="bold 20px sans-serif";x.fillText("JK00 V "+(1000+KINDS.indexOf(kind)*137),6,23)}))});
 for(const[x,a]of[[h+.09,1],[-h-.09,-1]]){const p=new T.Mesh(new T.PlaneGeometry(.55,.14),plate);p.position.set(x,r+.18,0);p.rotation.y=a*Math.PI/2;g.add(p)}
 // wipers lie on the sloping windscreen and swing about its normal
 const dx=-fs,dy=roof-belt,len=Math.hypot(dx,dy);
 for(const z of[-.35,.25]){const base=new T.Group;base.position.set(cf+dy/len*.1,belt-dx/len*.1,z*w/1.6);base.rotation.z=Math.atan2(-dx,dy);const arm=new T.Group;arm.name="wiper";box(.02,len*.7,.035,black,0,len*.35,0,arm);base.add(arm);g.add(base)}
 const sign=(text,bg,fg,x,y,sw)=>{const m=new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas(256,48,q=>{q.fillStyle=bg;q.fillRect(0,0,256,48);q.fillStyle=fg;q.font="bold 30px sans-serif";q.textAlign="center";q.fillText(text,128,35)}))});
  for(const a of[1,-1]){const p=new T.Mesh(new T.PlaneGeometry(sw,sw*48/256),m);p.position.set(x,y,a*(w/2+.02));p.rotation.y=a>0?0:Math.PI;g.add(p)}};
 if(kind=="school")sign("SCHOOL BUS","#f0b414","#111",-.3,belt-.25,2.6);
 if(kind=="ambulance"){sign("AMBULANCE","#c0121f","#fff",-.5,belt-.2,2.4);box(.4,.15,1,mat(0x2266ff,{emissive:0x1133aa}),.4,roof+.18,0,g)}
 if(kind=="police"){sign("POLICE","#fff","#1f2f55",-.4,belt-.3,1.5);box(.25,.15,.8,mat(0xff2222,{emissive:0x881111}),-.3,roof+.18,0,g)}
 if(kind=="taxi")box(.3,.18,.5,mat(0xf5c518),-.3,roof+.2,0,g);
 if(kind=="auto")box(1.7,.14,w,mat(0xf5c518),-.3,roof+.14,0,g);
 if(kind=="truck"){box(4.1,1.5,w,mat(0xa8552a),-1.1,belt+.75,0,g);for(const[y,cl]of[[.3,0x1d7a4c],[.75,0xf0c02a],[1.2,0x1f4f9c]])box(4.14,.14,w+.03,mat(cl),-1.1,belt+y,0,g)}
 const br=new T.Group;br.name="brake";br.visible=false;for(const z of[-.75,.75])box(.1,.26,.3,mat(0xff2020,{emissive:0xff0000}),-h-.04,belt*.75,z*w/1.7,br);g.add(br);return g}
function vehicle(kind){const o=(protos[kind]||(protos[kind]=build(kind))).clone();o.userData={wipers:[],wheels:[]};o.traverse(n=>{if(n.name=="wiper")o.userData.wipers.push(n);if(n.name=="wheel")o.userData.wheels.push(n);if(n.name=="brake")o.userData.brake=n});world.add(o);return o}
function face(i){return faces[i]||(faces[i]=new T.MeshLambertMaterial({map:new T.CanvasTexture(canvas(128,64,g=>{
 g.fillStyle=["#e8b996","#d9a57e","#c68c66","#eec4a4"][i%4];g.fillRect(0,0,128,64);const cx=32,dx=7+i%3*2;
 g.fillStyle=["#1b120c","#3b2413","#4a5a3a"][i%3];for(const s of[-1,1]){g.fillRect(cx+s*dx-2,27,4,3+i%2);g.fillRect(cx+s*dx-4,21+i%3,8,2)}
 g.fillStyle="#a86b55";g.fillRect(cx-1,30,2+i%2,8);g.fillRect(cx-5,44,9+i%4,2);
 if(i%8>=4){g.fillStyle=i%8==7?"#bbb":"#241a14";g.fillRect(cx-9,40,18,3);if(i%2)g.fillRect(cx-11,46,22,12)}}))}))}
function part(geo,m,y,g){const o=new T.Mesh(geo,m);o.position.y=y;g.add(o);return o}
const G={};const geo=(k,f)=>G[k]||(G[k]=f());
function person(x,z,p=world,role){
 role=role||["pheran","pheran","shawl","kid","casual"][R()*5|0];const g=new T.Group,kid=role=="kid",woman=role=="shawl"||(kid&&R()<.5);
 const cloth=mat([0x5b4636,0x2f4858,0x6e1f33,0x45523a,0x777068,0x2b2b35][R()*6|0]),trim=mat([0xc9a45c,0xe4ded0,0x9c3d54][R()*3|0]);
 const legs=[],arms=[];
 for(const s of[-1,1]){const leg=new T.Group;leg.position.set(0,.8,s*.12);part(geo("leg",()=>new T.CylinderGeometry(.08,.07,.8,6)),mat(kid?0x444a55:0x33302e),-.4,leg);box(.24,.09,.13,mat(0x1a1410),.05,-.77,0,leg);g.add(leg);legs.push(leg);
  const arm=new T.Group;arm.position.set(0,1.34,s*.27);part(geo("arm",()=>new T.CylinderGeometry(.07,.055,.6,6)),kid?mat(0xf2f2f2):cloth,-.3,arm);g.add(arm);arms.push(arm)}
 if(role=="pheran"||role=="shawl")part(geo("pheran",()=>new T.CylinderGeometry(.2,.37,.95,12)),cloth,.95,g);
 else{part(geo("torso",()=>new T.CylinderGeometry(.22,.19,.65,10)),kid?mat(0xf2f2f2):cloth,1.1,g);if(kid){box(.2,.42,.34,mat(0x1f4f9c),-.22,1.12,0,g);box(.05,.35,.07,mat(0x8a1c2b),.21,1.18,0,g)}if(role=="shop")box(.4,.5,.42,mat(0x3a3028),0,1.12,0,g)}
 const head=part(geo("head",()=>new T.SphereGeometry(.17,14,10)),face(woman?R()*4|0:kid?R()*4|0:R()*12|0),1.6,g);head.rotation.y=Math.PI/2;
 if(woman){part(geo("scarf",()=>new T.SphereGeometry(.2,12,8,.75+Math.PI,Math.PI*2-1.5,0,2.2)),trim,1.62,g);box(.12,.5,.44,trim,-.15,1.3,0,g)}
 else if(role=="shop"||R()<.6)part(geo("cap",()=>new T.CylinderGeometry(.1,.17,.14,10)),mat(R()<.5?0x222222:0xe4ded0),1.76,g);
 else part(geo("hair",()=>new T.SphereGeometry(.18,12,6,0,Math.PI*2,0,1.2)),mat(0x1b120c),1.62,g);
 if(role=="pheran"&&R()<.4)part(geo("wrap",()=>new T.TorusGeometry(.2,.07,6,12)),trim,1.38,g).rotation.x=Math.PI/2;
 const sc=kid?.65+R()*.1:.92+R()*.16;g.scale.setScalar(sc);g.position.set(x,0,z);g.userData={legs,arms,phase:R()*9,sc};p.add(g);return g}
const LINES={ks:["اَسلامُ علیکُم","وارَے چھِوا؟","چاے چیوٕ؟","خۄدایَس حَوال"],en:["Peace be upon you","Are you well?","Will you have tea?","God keep you"],ur:["السلام علیکم","خیریت ہے؟","چائے پئیں گے؟","خدا حافظ"]},bubbles={};
const chat=()=>LINES[$("lang").value][R()*4|0];
function bubble(t){return bubbles[t]||(bubbles[t]=new T.SpriteMaterial({map:new T.CanvasTexture(canvas(256,64,g=>{g.fillStyle="#17343b";g.fillRect(0,0,256,64);g.fillStyle="#fff";g.font="28px serif";g.textAlign="center";g.fillText(t,128,42)}))}))}
function animate(ms){const wet=wx=="rain"||wx=="snow";
 for(const m of movers){const o=m.o,u=o.userData,d=Math.hypot(o.position.x-P.x,o.position.z-P.z);o.visible=d<(m.car?160:80);if(!o.visible)continue;
  if(m.car){const a=wet?(Math.sin(ms/220)*.9):1.35;u.wipers.forEach(w=>w.rotation.x=a);u.wheels.forEach(w=>w.rotation.z=-m.t*40)}
  else{const s=m.v?Math.sin(ms/150+u.phase)*.5:0;u.legs[0].rotation.z=u.arms[1].rotation.z=s;u.legs[1].rotation.z=u.arms[0].rotation.z=-s;
   const talk=d<9&&(ms/1000+u.phase)%11<3;if(talk&&!u.b){u.b=new T.Sprite(bubble(chat()));u.b.scale.set(1.6,.4,1);u.b.position.y=2.15;o.add(u.b)}else if(!talk&&u.b){o.remove(u.b);u.b=null}}}}
