// voicekey-passkey-01 — bespoke real Three.js film.
// Assets: assets/textures/editorial-grain.png assets/textures/editorial-dark.webp
// assets/fonts/Alexandria-ExtraBold.ttf assets/fonts/Amiri-Bold.ttf
// SFX ffmpeg mix: whoosh-fast-thin-03.wav ui_click_mechanical_soft_01.wav
// tick-05-metal-tick-1.wav Key_Lock_Door_01.wav notification-02-chime-notification.wav
import { film, E, words, panel, canvasTex, makePal, spring, clamp, lerp, tw, THREE, gloss, mesh, box, group } from '/engine/index.js';
import { RoundedBoxGeometry } from '/scenes/phishing-v2/engine/vendor/RoundedBoxGeometry.js';

const IVORY=[.95,.91,.82], BRASS=[.79,.59,.25], RED=[.72,.08,.08];
const M={
 steel:gloss('#23282d',{roughness:.48,metalness:.82}),
 steel2:gloss('#111417',{roughness:.38,metalness:.75}),
 brass:gloss('#c9973f',{roughness:.2,metalness:.95,emissive:new THREE.Color('#3d2400'),emissiveIntensity:.45}),
 ivory:gloss('#f3ead8',{roughness:.42,metalness:.05}),
 red:gloss('#b91c1c',{roughness:.35,metalness:.2,emissive:new THREE.Color('#450000'),emissiveIntensity:.7}),
 glass:gloss('#d9e8e2',{roughness:.06,metalness:0,transparent:true,opacity:.3}),
 teal:gloss('#159b8c',{roughness:.25,metalness:.35,emissive:new THREE.Color('#003d36'),emissiveIntensity:.8}),
};
const tube=(pts,r,m,seg=90)=>mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),seg,r,12),m);
function label(lines,{w=920,h=300,font='Alexandria',size=86,color='#f3ead8',weight=800,lh=1.45}={}){
 const tex=canvasTex(w,h,g=>{g.clearRect(0,0,w,h);g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.direction='rtl';g.font=`${weight} ${size}px "${font}"`;const total=lines.length*size*lh;lines.forEach((s,i)=>g.fillText(s,w/2,h/2-total/2+size*lh*(i+.5)));},2);
 return panel(w,h,4,{map:tex,order:24,fa:0});
}
function anim(G,obj,{x=0,y=0,z=0,at=0,out=99,s=1,ry=0,rz=0,rise=80}={}){
 G.add(obj);G.parts.push(t=>{const u=spring(t-at,2.0,.58),e=tw(t,out,.18,E.inQ);obj.visible=t>=at&&e<1;if(!obj.visible)return;
 obj.position.set(x,y+Math.sin(t*1.05+at*2)*6-(1-clamp(u))*rise,z);obj.rotation.set(.015*Math.sin(t*.7+at),ry+Math.sin(t*.6+at)*.045,rz);
 obj.scale.setScalar(Math.max(.001,s*clamp(u,0,1.1)*(1-e)));});return obj;
}
function fade(G,p,{x=0,y=0,z=0,at=0,out=99,s=1,rz=0}={}){
 G.add(p);G.parts.push(t=>{const a=tw(t,at,.4)*(1-tw(t,out,.18,E.inQ));p.set({x,y:y-(1-tw(t,at,.55,E.outC))*42,z,a,s:s*lerp(.94,1,tw(t,at,.55,E.outC)),rz,e:0,g:0});});return p;
}
function vaultDoor(openAt=99){
 const g=group();
 const disc=mesh(new THREE.CylinderGeometry(430,430,90,96),M.steel);disc.rotation.x=Math.PI/2;g.add(disc);
 const rim=mesh(new THREE.TorusGeometry(430,34,20,110),M.brass,0,0,52);g.add(rim);
 const inner=mesh(new THREE.TorusGeometry(300,20,18,96),M.steel2,0,0,62);g.add(inner);
 for(let i=0;i<12;i++){const a=i/12*Math.PI*2;const bolt=mesh(new THREE.CylinderGeometry(27,27,70,24),M.brass,Math.cos(a)*365,Math.sin(a)*365,72);bolt.rotation.x=Math.PI/2;g.add(bolt);}
 const hub=mesh(new THREE.CylinderGeometry(105,105,120,64),M.brass,0,0,82);hub.rotation.x=Math.PI/2;g.add(hub);
 for(let i=0;i<4;i++){const spoke=mesh(new RoundedBoxGeometry(560,42,42,4,16),M.brass,0,0,96);spoke.rotation.z=i*Math.PI/4;g.add(spoke);}
 g.userData.openAt=openAt;return g;
}
function fingerprint(){
 const g=group();
 for(let i=0;i<9;i++){const r=55+i*38;const arc=mesh(new THREE.TorusGeometry(r,10,12,90,Math.PI*(1.25+((i%3)*.18))),i%3?M.brass:M.teal);arc.rotation.z=.65+i*.16;arc.position.z=i*3;g.add(arc);}
 const core=mesh(new THREE.SphereGeometry(34,32,24),M.brass,0,0,30);g.add(core);return g;
}
function keyProp(){
 const g=group();const bow=mesh(new THREE.TorusGeometry(150,34,22,90),M.brass,-300,0,0);g.add(bow);
 const shaft=mesh(new THREE.CylinderGeometry(38,38,620,36),M.brass,80,0,0);shaft.rotation.z=Math.PI/2;g.add(shaft);
 [[250,-95,150],[355,-75,110],[455,-105,170]].forEach(([x,y,h])=>{const tooth=mesh(new RoundedBoxGeometry(58,h,58,4,14),M.brass,x,y,0);g.add(tooth);});
 const gem=mesh(new THREE.OctahedronGeometry(62,0),M.teal,-300,0,48);g.add(gem);return g;
}
function phoneProp(){
 const g=group();g.add(mesh(new RoundedBoxGeometry(430,860,54,7,54),M.steel2));
 const screenTex=canvasTex(400,800,c=>{c.fillStyle='#0d2b27';c.fillRect(0,0,400,800);c.strokeStyle='#c9973f';c.lineWidth=8;c.beginPath();c.arc(200,330,105,0,7);c.stroke();c.beginPath();c.arc(200,330,66,0,7);c.stroke();c.fillStyle='#f3ead8';c.direction='rtl';c.textAlign='center';c.font='800 54px "Alexandria"';c.fillText('حضورك',200,560);c.font='700 42px "Amiri"';c.fillText('هو المفتاح',200,640);},2);
 const scr=panel(400,800,20,{map:screenTex,order:9,fa:.98});scr.position.z=32;g.add(scr);return g;
}
export default film({size:[1080,1920],duration:20,fps:30,shutter:.3,dot:10,
 async build(F){
  makePal('voicekey','#c9973f');makePal('amber','#c9973f');
  for(const [name,url,weight] of [['Alexandria','/assets/fonts/Alexandria-ExtraBold.ttf','800'],['Amiri','/assets/fonts/Amiri-Bold.ttf','700']])
   document.fonts.add(await new FontFace(name,`url("${url}")`,{weight}).load());
  const [grainTex,darkTex]=await Promise.all([F.tex('assets/textures/editorial-grain.png'),F.tex('assets/textures/editorial-dark.webp')]);
  F.world(0,{pal:'voicekey',dots:.18,silk:.08,gain:1},.01);
  F.cam(0,{at:[0,20],yaw:.06,pitch:.02,dist:1.05});F.cam(3.18,{at:[0,0],yaw:-.04,dist:.96,ease:E.ioC});
  F.cam(6.82,{at:[0,10],yaw:.05,dist:.94,ease:E.ioC});F.cam(13.18,{at:[0,-20],yaw:0,dist:1.0,ease:E.ioC});
  const backdrop=G=>{const bg=panel(1350,2400,0,{map:darkTex,order:1,fa:.97});const gr=panel(1200,2133,0,{map:grainTex,order:40,fa:.14});G.add(bg,gr);
   G.parts.push(t=>{bg.set({x:0,y:0,z:-360,a:1,e:0,g:0});gr.set({x:0,y:0,z:280,a:.45,e:0,g:0});});};
  const cap=(G,list,at,y,out)=>words(G,list,54,{at,mode:'pop',y,max:920,out,color:IVORY,dim:1,heat:.25});

  // 1 hard opening: stolen password, heavy closed vault
  F.scene([0,0],[0,3.22],G=>{backdrop(G);
   const door=vaultDoor();anim(G,door,{x:0,y:230,z:-40,at:.05,out:3.18,s:1.02,ry:.08,rise:40});
   const crack=tube([[-360,560,80],[-180,390,90],[-230,180,90],[40,-40,90],[-30,-300,90],[190,-520,80]],7,M.red,70);
   anim(G,crack,{x:0,y:230,z:20,at:1.46,out:3.18,rise:0});
   fade(G,label(['كلمة مرورك','قد تُسرق'],{size:92,color:'#f3ead8'}),{x:0,y:-430,z:80,at:.25,out:3.15});
   fade(G,label(['••••••••'],{w:620,h:120,size:72,color:'#ff6b5e'}),{x:0,y:-610,z:80,at:1.5,out:3.15});
   cap(G,['كلمة','مرورك','قد','تُسرق','في','ثانية','واحدة'],[0,.6,1.16,1.46,1.84,2.02,2.52],-820,3.15);
   F.dot(0,[300,650]);F.dot(1.46,[0,230],{arc:100});F.hit(1.46,{R:340,n:26,p:.65});});

  // 2 hard cut: fingerprint rings + 3D voice bars, no dissolve
  F.scene([0,0],[3.18,6.86],G=>{backdrop(G);
   const fp=fingerprint();anim(G,fp,{x:-170,y:330,z:0,at:3.2,out:6.8,s:1.05,ry:.12,rise:30});
   const bars=group();for(let i=0;i<18;i++){const h=90+Math.abs(Math.sin(i*1.7))*330;const b=mesh(new RoundedBoxGeometry(34,h,42,4,12),i%5?M.brass:M.teal,-390+i*46,-360,0);bars.add(b);}
   G.add(bars);G.parts.push(t=>{bars.visible=t>=3.7&&t<6.82;bars.children.forEach((b,i)=>{b.scale.y=.55+Math.abs(Math.sin(t*5+i*.8))*.75;b.position.y=-360+Math.sin(t*3+i)*8;});});
   fade(G,label(['لكن صوتك؟','وبصمتك؟'],{size:94}),{x:120,y:760,z:80,at:3.35,out:6.78});
   fade(G,label(['لا تُنسخ بسهولة'],{font:'Amiri',size:76,color:'#e8c97a',weight:700}),{x:0,y:-700,z:80,at:5.2,out:6.78});
   cap(G,['لكن','صوتك','وبصمتك','لا','تُنسخ','بسهولة'],[3.18,3.72,4.32,5.16,5.64,6.08],-860,6.8);
   F.dot(3.2,[-170,330]);F.dot(4.32,[250,-360],{arc:160});F.hit(4.32,{R:300,n:24,p:.55});});

  // 3 key + phone: presence unlocks, mechanical weight
  F.scene([0,0],[6.82,13.22],G=>{backdrop(G);
   const phone=phoneProp();anim(G,phone,{x:255,y:150,z:-30,at:6.9,out:13.18,s:.92,ry:-.2,rz:.03});
   const key=keyProp();G.add(key);G.parts.push(t=>{const u=spring(t-7.44,1.7,.62);key.visible=t>=7.44&&t<13.18;
    key.position.set(lerp(-430,-80,clamp(u))+Math.sin(t*1.4)*8,470+Math.sin(t*1.8)*10,150);
    key.rotation.set(.08*Math.sin(t),-.18,.22*Math.sin(t*.9)-.12);key.scale.setScalar(Math.max(.01,.92*clamp(u,0,1.08)));});
   const ring=mesh(new THREE.TorusGeometry(285,16,18,100),M.teal,255,260,80);anim(G,ring,{x:0,y:0,z:0,at:10.9,out:13.18,s:1,rise:0});
   fade(G,label(['فعّل مفتاح المرور'],{size:82}),{x:-90,y:790,z:90,at:7.0,out:13.15});
   fade(G,label(['كل دخول يحتاج','حضورك أنت'],{size:78,color:'#e8c97a'}),{x:-150,y:-560,z:90,at:10.9,out:13.15});
   cap(G,['فعّل','مفتاح','المرور','واربط','حسابك','بجهازك'],[6.82,7.44,7.84,8.34,8.96,9.48],-850,10.75);
   cap(G,['واجعل','كل','دخول','يحتاج','حضورك','أنت'],[10.24,10.9,11.1,11.6,12.12,12.74],-850,13.15);
   F.dot(6.9,[255,500]);F.dot(7.44,[-300,470],{arc:130});F.dot(12.74,[255,260],{arc:150});
   F.hit(7.44,{R:280,n:22,p:.5});F.hit(12.74,{R:360,n:30,p:.7});});

  // 4 vault opens with weight, light identity hold
  F.scene([0,0],[13.18,20.05],G=>{backdrop(G);
   const glowDisc=mesh(new THREE.CircleGeometry(405,80),gloss('#f7d98a',{roughness:.3,emissive:new THREE.Color('#8a5a00'),emissiveIntensity:1.4,transparent:true,opacity:.92}),0,250,-120);
   anim(G,glowDisc,{x:0,y:0,z:0,at:13.3,out:99,rise:0});
   const door=vaultDoor();G.add(door);G.parts.push(t=>{const u=tw(t,13.4,2.2,E.ioC);door.visible=t>=13.18;
    door.position.set(lerp(0,-520,u),250,lerp(0,180,u));door.rotation.y=lerp(.05,1.05,u);door.rotation.z=.01*Math.sin(t);
    door.scale.setScalar(lerp(1.02,.9,u));});
   const shieldShape=new THREE.Shape();shieldShape.moveTo(0,230);shieldShape.quadraticCurveTo(180,185,198,70);shieldShape.quadraticCurveTo(190,-135,0,-255);shieldShape.quadraticCurveTo(-190,-135,-198,70);shieldShape.quadraticCurveTo(-180,185,0,230);
   const shield=mesh(new THREE.ExtrudeGeometry(shieldShape,{depth:52,bevelEnabled:true,bevelThickness:12,bevelSize:12,bevelSegments:3}),M.brass);
   const check=tube([[-92,-8,78],[-28,-86,78],[112,98,78]],20,M.ivory,42);
   anim(G,group(shield,check),{x:150,y:250,z:80,at:14.2,out:99,s:1.02,ry:-.12});
   fade(G,label(['الأمان الحقيقي'],{size:96}),{x:0,y:-330,z:100,at:13.35,out:99});
   fade(G,label(['يعرف صاحبه'],{font:'Amiri',size:92,color:'#e8c97a',weight:700}),{x:0,y:-520,z:100,at:16.65,out:99});
   fade(G,label(['سالم الجداسي'],{w:760,h:140,size:72,color:'#f3ead8'}),{x:0,y:-760,z:100,at:17.4,out:99});
   cap(G,['الأمان','الحقيقي','لا','يحفظ','سرًّا','فقط','بل','يعرف','صاحبه'],[13.18,14.02,14.6,15.04,15.42,15.74,16.2,16.72,17.1],-900,19.6);
   F.dot(13.3,[0,250]);F.dot(16.72,[150,250],{arc:90});F.slam(13.4,{R:620,n:80,p:.8,shake:.35});F.hit(16.72,{R:340,n:28,p:.6});});
 }
});
