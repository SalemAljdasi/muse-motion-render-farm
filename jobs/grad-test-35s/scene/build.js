// line-height: 1.4; open full-bleed Three.js; word-by-word amber spark reveal
// Yemen digital resilience — warm ivory/sand + slate teal + burnished amber.
// New heroes: extruded Yemen GeoJSON relief, encrypted drive, offline vault,
// 3D battery, recovery paper scroll. Zero phishing props.
import { film, E, words, panel, canvasTex, makePal, spring, clamp, lerp, tw, text,
         THREE, gloss, mesh, box, group } from '/engine/index.js';
const INK=[.004,.03,.035], WHITE=[.98,.97,.94];
const M={
 teal:gloss('#0d4f4a',{roughness:.3,metalness:.25,emissive:new THREE.Color('#04231f'),emissiveIntensity:.5}),
 slate:gloss('#173f4d',{roughness:.34,metalness:.3}),
 amber:gloss('#c97a00',{roughness:.28,metalness:.35,emissive:new THREE.Color('#4a2600'),emissiveIntensity:.55}),
 sand:gloss('#e8d5ae',{roughness:.42,metalness:.05}),
 ivory:gloss('#fff8ea',{roughness:.36,metalness:.04}),
 copper:gloss('#b86a00',{roughness:.24,metalness:.55}),
};
const tube=(pts,r,m)=>mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),48,r,12),m);
// Simplified ring derived from assets/maps/yemen.geojson (Natural Earth)
const YEM=[[51.979,18.996],[52.613,17.565],[53.09,16.642],[52.598,16.477],[52.047,15.57],[51.382,15.238],[50.18,14.843],[49.157,14.526],[48.478,13.997],[47.564,13.789],[45.89,13.382],[45.059,12.827],[44.652,12.818],[43.679,12.735],[43.309,13.139],[43.066,14.225],[42.942,14.789],[42.891,14.891],[42.733,15.209],[42.617,15.23],[42.795,15.38],[42.82,15.875],[43.085,16.673],[43.435,17.523],[44.562,17.404],[46.747,17.255],[47.686,17.58],[49.738,18.694],[51.02,18.867]];
function makeYemen(){
 const sh=new THREE.Shape();
 YEM.forEach(([lon,lat],i)=>{const x=(lon-47.3)*118,y=(lat-15.6)*118;i?sh.lineTo(x,y):sh.moveTo(x,y);});
 sh.closePath();
 const geo=new THREE.ExtrudeGeometry(sh,{depth:42,bevelEnabled:true,bevelThickness:8,bevelSize:7,bevelSegments:2});
 const land=mesh(geo,M.teal);
 const nodes=[[-260,60],[-90,150],[80,40],[230,120],[10,-120]].map(([x,y])=>mesh(new THREE.SphereGeometry(20,24,18),M.amber,x,y,70));
 const arcs=[tube([[-260,60,72],[-170,190,95],[-90,150,72]],7,M.copper),tube([[-90,150,72],[0,230,95],[80,40,72]],7,M.copper),tube([[80,40,72],[170,190,95],[230,120,72]],7,M.copper)];
 const sun=mesh(new THREE.SphereGeometry(58,36,24),M.amber,300,300,30);
 const ring=mesh(new THREE.TorusGeometry(88,9,16,64),M.copper,300,300,30);
 return group(land,...nodes,...arcs,sun,ring);
}
function makeDrive(){
 const body=box(620,420,70,M.slate,34);
 const platter=mesh(new THREE.CylinderGeometry(150,150,26,56),M.sand,-120,20,48);platter.rotation.x=Math.PI/2;
 const hub=mesh(new THREE.CylinderGeometry(48,48,34,36),M.amber,-120,20,58);hub.rotation.x=Math.PI/2;
 const arm=box(250,34,20,M.copper,14);arm.position.set(60,110,62);arm.rotation.z=-.5;
 const lock=box(150,170,34,M.amber,24);lock.position.set(190,-80,58);
 const shackle=mesh(new THREE.TorusGeometry(62,17,18,48,Math.PI),M.teal,190,8,58);
 const key=mesh(new THREE.SphereGeometry(24,24,18),M.ivory,190,-62,82);
 const stem=box(22,64,14,M.ivory,8);stem.position.set(190,-112,82);
 return group(body,platter,hub,arm,lock,shackle,key,stem);
}
function makeVault(){
 const body=box(560,560,90,M.teal,42);
 const door=mesh(new THREE.CylinderGeometry(205,205,44,64),M.slate,0,0,58);door.rotation.x=Math.PI/2;
 const wheel=mesh(new THREE.TorusGeometry(112,20,20,64),M.amber,0,0,92);
 const spokes=[0,1,2].map(i=>{const s=box(210,26,18,M.copper,10);s.position.z=94;s.rotation.z=i*Math.PI/3;return s;});
 const hub=mesh(new THREE.SphereGeometry(38,28,20),M.ivory,0,0,104);
 const bolts=Array.from({length:8},(_,i)=>{const a=i/8*Math.PI*2;return mesh(new THREE.SphereGeometry(17,18,14),M.amber,Math.cos(a)*205,Math.sin(a)*205,88);});
 return group(body,door,wheel,...spokes,hub,...bolts);
}
function makeBattery(){
 const body=box(640,340,80,M.slate,40);
 const cap=box(56,150,70,M.teal,18);cap.position.x=348;
 const cells=[-225,-75,75,225].map((x,i)=>{const c=box(122,240,26,i<3?M.amber:M.sand,22);c.position.set(x,0,52);return c;});
 const bolt=tube([[30,150,82],[-45,10,82],[25,10,82],[-35,-150,82]],20,M.ivory);
 const ring=mesh(new THREE.TorusGeometry(285,12,16,80),M.copper,0,0,-10);
 return group(body,cap,...cells,bolt,ring);
}
function makePaper(){
 const sheet=box(540,680,26,M.ivory,26);
 const rollT=mesh(new THREE.CylinderGeometry(52,52,560,36),M.sand,0,340,10);rollT.rotation.z=Math.PI/2;
 const rollB=mesh(new THREE.CylinderGeometry(52,52,560,36),M.sand,0,-340,10);rollB.rotation.z=Math.PI/2;
 const lines=[180,90,0,-90].map((y,i)=>{const l=box(i%2?330:410,26,12,i?M.teal:M.amber,12);l.position.set(i%2?30:0,y,24);return l;});
 const seal=mesh(new THREE.CylinderGeometry(66,66,24,44),M.copper,150,-230,34);seal.rotation.x=Math.PI/2;
 const check=tube([[118,-232,52],[142,-258,52],[188,-204,52]],13,M.ivory);
 return group(sheet,rollT,rollB,...lines,seal,check);
}
export function makeFilm(L){
 return film({size:[1080,1920],duration:L.end,fps:30,shutter:.3,samplesCap:3,dot:10,
 build(F){
  makePal('amber','#c97a00');makePal('resilience','#b86a00');
  F.world(0,{pal:'resilience',dots:0,silk:0,gain:1},.01);
  [0,7.56,13.82,19.9,25.82,32.2,L.end].forEach((t,i)=>F.cam(t,{at:[0,0],yaw:i%2?-.035:.04,pitch:.015,dist:i%2?.98:1.02,ease:E.ioC}));
  F.scene([0,0],[0,L.end+.1],G=>{
   const boardTex=canvasTex(540,960,(g,w,h)=>{
    const grad=g.createRadialGradient(w/2,h*.34,50,w/2,h*.55,h*.8);
    grad.addColorStop(0,'#fff6df');grad.addColorStop(.55,'#f3dfb4');grad.addColorStop(1,'#dfbd83');
    g.fillStyle=grad;g.fillRect(0,0,w,h);
    g.strokeStyle='rgba(13,79,74,.12)';g.lineWidth=1.4;
    for(let y=34;y<h;y+=34){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();}
    g.fillStyle='rgba(184,106,0,.22)';
    for(let y=22;y<h;y+=68)for(let x=22;x<w;x+=68){g.beginPath();g.arc(x,y,2.2,0,7);g.fill();}
   },1);
   const board=panel(1260,2240,0,{map:boardTex,order:1,fa:0});G.add(board);
   G.parts.push(t=>board.set({x:0,y:0,z:-280,a:1,e:0,g:0}));
   const anim=(obj,{at,out,s=1,y=470})=>{G.add(obj);G.parts.push(t=>{
     const u=spring(t-at,2,.55),e=tw(t,out,.28,E.inQ);
     obj.visible=t>=at&&e<1;if(!obj.visible)return;
     obj.position.set(0,y+Math.sin(t*1.2+at)*9-(1-clamp(u))*64,60);
     obj.rotation.set(.04*Math.sin(t*.9+at),Math.sin(t*.75+at)*.13,.02*Math.sin(t+at));
     obj.scale.setScalar(Math.max(.001,s*clamp(u,0,1.14)*(1-e)));
   });};
   const chip=(txt,at,out)=>{const m=text(txt,60,{order:18,color:WHITE});
     const q=panel(m.w+150,104,52,{order:14,fa:.95,fill:[.01,.07,.065],fill2:[.02,.11,.1]});
     const g=group(q,m);G.add(g);G.parts.push(t=>{
       const u=spring(t-at,2.1,.5),e=tw(t,out,.24,E.inQ),a=tw(t,at,.16)*(1-e);
       g.visible=a>.003;if(!g.visible)return;
       g.position.set(0,-430-(1-clamp(u))*52,20);g.scale.setScalar(lerp(.6,1,clamp(u,0,1.12)));
       q.set({a,e:.12,g:.05,tint:.2});m.set({x:0,y:0,z:14,a,dim:1,heat:Math.exp(-Math.max(0,t-at)*2.4)*.4});
     });};
   const line=(s,at,y,out,size=82)=>words(G,s,size,{at,mode:'pop',y,max:950,out,color:INK,dim:1,heat:.55});
   // 1 Yemen relief
   anim(makeYemen(),{at:-.35,out:7.5,s:1.05});
   line('في اليمن قد تنطفئ الكهرباء',L.w.slice(0,5),70,7.5,88);
   line('ويختفي الإنترنت فجأة',L.w.slice(5,8),-55,7.5,88);
   line('لكن بياناتك لا يجب أن تختفي معهما',L.w.slice(8,15),-180,7.5,76);
   chip('الصمود الرقمي في اليمن',.6,7.5);F.dot(0,[0,470]);F.hit(.55,{R:260,n:18,p:.45});
   // 2 encrypted drive
   anim(makeDrive(),{at:7.56,out:13.76,s:1.18});
   line('أولاً احفظ نسخة احتياطية مشفرة',L.w.slice(15,20),55,13.76,84);
   line('على قرص خارجي وحدّثها كل أسبوع',L.w.slice(20,26),-70,13.76,84);
   chip('نسخة مشفرة كل أسبوع',8.3,13.76);F.dot(7.66,[0,690],{arc:90,ease:E.inC});F.hit(7.66,{R:240,n:18,p:.5});
   // 3 offline vault
   anim(makeVault(),{at:13.82,out:19.84,s:1.12});
   line('ثانياً فعّل التخزين دون اتصال',L.w.slice(26,31),55,19.84,84);
   line('لملفاتك المهمة حتى تعمل بلا شبكة',L.w.slice(31,37),-70,19.84,84);
   chip('ملفاتك تعمل بلا شبكة',14.6,19.84);F.dot(13.92,[0,690],{arc:90,ease:E.inC});F.hit(13.92,{R:240,n:18,p:.5});
   // 4 battery
   anim(makeBattery(),{at:19.9,out:25.76,s:1.18});
   line('ثالثاً اشحن بطارية احتياطية',L.w.slice(37,41),55,25.76,88);
   line('وفعّل وضع توفير الطاقة قبل انقطاع التيار',L.w.slice(41,48),-70,25.76,78);
   chip('طاقة جاهزة قبل الانقطاع',20.7,25.76);F.dot(20,[0,690],{arc:90,ease:E.inC});F.hit(20,{R:240,n:18,p:.5});
   // 5 recovery paper
   anim(makePaper(),{at:25.82,out:32.14,s:1.02});
   line('ورابعاً اكتب أرقام الطوارئ وكلمات الاسترداد',L.w.slice(48,54),55,32.14,76);
   line('على ورقة آمنة بعيداً عن الهاتف',L.w.slice(54,60),-70,32.14,84);
   chip('ورقة آمنة بعيداً عن الهاتف',26.6,32.14);F.dot(25.92,[0,690],{arc:90,ease:E.inC});F.hit(25.92,{R:240,n:18,p:.5});
   // 6 finale Yemen + battery emblem
   anim(makeYemen(),{at:32.2,out:L.end+.1,s:1.0});
   line('هكذا يبقى عملك وذكرياتك محمية',L.w.slice(60,65),55,L.end,84);
   line('مهما انقطع الضوء والاتصال',L.w.slice(65,69),-70,L.end,88);
   chip('بياناتك محمية دائماً',33.2,L.end);F.dot(32.3,[0,690],{arc:100,ease:E.inC});F.hit(32.3,{R:260,n:20,p:.55});
  });
 }});
}
