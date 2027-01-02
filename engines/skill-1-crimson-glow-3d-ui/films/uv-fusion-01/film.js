/* Fusion: @crimson3d original components + physical 3D phone + spectrum + dose indicator.
   Voice Leda local, zero music. Salem only, no surname. */
(function(){
const C=window.Skill1Components, DUR=28, VO=0.4;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), lerp=(a,b,t)=>a+(b-a)*t;
const norm=(t,a,b)=>clamp((t-a)/(b-a),0,1);
const eoc=x=>1-Math.pow(1-clamp(x,0,1),3);
const eio=x=>{x=clamp(x,0,1);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
function spring(el){if(el<=0)return 0;const k=320,d=22,m=.9,w0=Math.sqrt(k/m),z=d/(2*Math.sqrt(k*m)),wd=w0*Math.sqrt(1-z*z);
 return 1-Math.exp(-z*w0*el)*(Math.cos(wd*el)+(z*w0/wd)*Math.sin(wd*el));}
const $=id=>document.getElementById(id);
const W=[["هاتفك",0],["يخدعك!",.82],["الشاشة",1.62],["البنفسجية",2.04],["لا",2.72],["تعقّم",2.88],["شيئاً.",3.36],
["ضوء",3.9],["هاتفك",4.26],["مرئي،",4.72],["بين",5.22],["أربعمئة",5.44],["وسبعمئة",6.14],["نانومتر.",6.9],
["أما",7.76],["التعقيم",7.94],["الحقيقي",8.38],["فيحتاج",8.88],["أشعةً",9.46],["فوق",10.02],["بنفسجية",10.26],
["من",10.92],["نوع",11.14],["سي،",11.34],["لا",11.84],["تراها",12.06],["عينك",12.42],["أصلاً.",12.76],
["فكيف",13.38],["تتحقق",13.68],["بعينك؟",14.22],["مؤشر",14.96],["جرعةً",15.34],["يتغير",15.88],["لونه،",16.34],
["وزمنٌ",16.94],["كافٍ،",17.4],["ومسافةٌ",17.98],["قريبة،",18.56],["وسطحٌ",19.22],["بلا",19.7],["ظل.",20.0],
["بلا",20.52],["مؤشر،",20.8],["أنت",21.46],["ترى",21.66],["لوناً",21.9],["لا",22.3],["تعقيماً.",22.66],
["جرّبتها",23.5],["لك،",23.96],["وقلت",24.36],["لك",24.72],["ما",24.94],["رأيت.",25.06],["سالم.",25.72]];
$('s1').innerHTML='<div class="kicker" id="k1">تطبيق التعقيم البنفسجي</div>'+C.renderExtrudedTitle3D('هاتفك يخدعك!')+
 '<div class="phone-wrap"><div class="phone" id="phone1"><div class="ghost" id="ghost1"></div><div class="screen"><div class="uv">UV</div><div class="claim">تعقيم فوري؟</div></div></div></div>'+
 '<div class="badge" id="bd1">الشاشة البنفسجية لا تعقّم شيئاً</div>';
$('s2').innerHTML='<div class="headline" id="hl2">ضوء هاتفك <b>مرئي</b> فقط</div>'+
 '<div class="spectrum" id="spec"><div class="spec-bar"><div class="spec-marker" id="marker"></div></div>'+
 '<div class="spec-labels"><span>100</span><span>280</span><span>400</span><span>700</span><span>nm</span></div></div>'+
 '<div class="sub" id="sub2">بين 400 و700 نانومتر</div>';
$('s3').innerHTML=C.renderFloatingGlassCards([
 {slot:'right',iconType:'spark_bolt',label:'UV-C'},
 {slot:'center',iconType:'layers',label:'غير مرئي'},
 {slot:'left',iconType:'kinetic_glyphs',label:'200-280'}])+
 '<div class="headline" id="hl3">التعقيم الحقيقي <b>UV-C</b></div>'+
 '<div class="sub" id="sub3">لا تراها عينك أصلاً</div>';
$('ribbon-mount').innerHTML=C.renderCrimsonRibbons();
$('s5').innerHTML='<div class="headline" id="hl5">كيف تتحقق <b>بعينك؟</b></div>'+
 '<div class="indicator" id="ind"><div class="ind-dot" id="inddot"></div><div class="ind-label">مؤشر الجرعة</div><div class="ind-sub" id="indsub">يتغير لونه عند الجرعة الكافية</div></div>'+
 '<div class="steps"><div class="step" id="st1"><span class="ic">◷</span>زمن كافٍ</div>'+
 '<div class="step" id="st2"><span class="ic">↔</span>مسافة قريبة</div>'+
 '<div class="step" id="st3"><span class="ic">☀</span>سطح بلا ظل</div></div><div class="counter" id="counter">0/3</div>';
$('s6').innerHTML='<div class="closing" id="closing">بلا مؤشر… ترى <b>لوناً</b><br/>لا تعقيماً</div>'+
 '<div class="sub" id="sub6">جرّبتها لك، وقلت لك ما رأيت</div>'+
 C.renderProfileEndCard({displayNameAr:'سالم',displayNameLat:'Salem',handle:'',monogram:'س'});
const em=$('embers'),embers=[];
for(let i=0;i<26;i++){const e=document.createElement('div');e.className='ember';
 const s=5+((i*19)%18);e.style.width=s+'px';e.style.height=s+'px';
 e.style.left=((i*37)%100)+'%';e.style.top=((i*53)%100)+'%';em.appendChild(e);
 embers.push({e,sp:32+((i*11)%68),ph:i*.9,al:.28+((i*13)%58)/100});}
function show(id,t,a,b){const el=$(id),inn=eoc(norm(t,a,a+.45)),out=eio(norm(t,b-.4,b));
 el.style.opacity=(t<a||t>b)?0:(inn*(1-out)).toFixed(3);return inn;}
function pop(id,t,at,dy){const el=$(id);if(!el)return;const p=spring(t-at);
 el.style.opacity=clamp(p*1.6,0,1).toFixed(3);
 el.style.transform='translateY('+((1-p)*(dy||70)).toFixed(1)+'px) scale('+lerp(.82,1,clamp(p,0,1.15)).toFixed(3)+')';}
window.renderFrame=function(raw){
 const t=clamp(raw,0,DUR), v=t-VO;
 embers.forEach(o=>{o.e.style.transform='translate3d('+(Math.sin(t*1.4+o.ph)*18).toFixed(1)+'px,'+(-o.sp*t%900).toFixed(1)+'px,0)';
  o.e.style.opacity=(o.al*(.65+.35*Math.sin(t*3.8+o.ph))).toFixed(3);});
 /* S1 hook phone 0-4.2 */
 show('s1',t,0,4.3);
 const tw=document.querySelector('#s1 .extruded-title-wrap'),p1=spring(t-.1);
 if(tw)tw.style.transform='scale('+lerp(.55,1,p1).toFixed(3)+') rotateY('+lerp(-16,0,clamp(p1,0,1.2)).toFixed(1)+'deg) rotateX('+lerp(14,0,clamp(p1,0,1.2)).toFixed(1)+'deg)';
 pop('k1',t,.05,40);pop('bd1',t,VO+1.62,60);
 const pp=spring(t-.25), sway=Math.sin(t*2.2)*7, vel=Math.cos(t*2.2)*7;
 $('phone1').style.transform='translateY('+((1-pp)*240+Math.sin(t*1.8)*14).toFixed(1)+'px) rotateY('+(lerp(-38,0,clamp(pp,0,1.2))+sway).toFixed(1)+'deg) rotateX('+lerp(20,4,clamp(pp,0,1.2)).toFixed(1)+'deg) scale('+lerp(.7,1,clamp(pp,0,1.15)).toFixed(3)+')';
 $('phone1').style.filter='blur('+Math.min(3,Math.abs(vel)*.22*(t<1.6?1:.35)).toFixed(2)+'px)';
 $('ghost1').style.transform='translateX('+(-vel*2.4).toFixed(1)+'px)';$('ghost1').style.opacity=(Math.min(.75,Math.abs(vel)*.09)).toFixed(2);
 /* S2 spectrum 4.1-8.1 */
 show('s2',t,4.1,8.2);pop('hl2',t,VO+3.9,60);pop('spec',t,VO+4.72,90);pop('sub2',t,VO+5.44,60);
 const mk=eio(norm(v,5.22,6.9));$('marker').style.left=(30+mk*58).toFixed(1)+'%';
 /* S3 UV-C glass 8.0-14.3 */
 show('s3',t,8.0,14.4);pop('hl3',t,VO+7.94,60);pop('sub3',t,VO+11.84,60);
 document.querySelectorAll('.glass-card').forEach((el,i)=>{const p=spring(t-(VO+9.46+i*.9));
  el.style.opacity=clamp(p*1.7,0,1).toFixed(3);});
 /* ribbon wipe 14.2-15.0 */
 const rl=document.querySelector('#ribbon-layer');
 if(rl){const rp=norm(t,14.2,15.0);rl.style.opacity=(rp>0&&rp<1?1:0);
  rl.style.transform='translateY('+lerp(120,-120,eio(rp)).toFixed(1)+'%)';}
 /* S5 indicator + steps 14.6-21.2 */
 show('s5',t,14.6,21.3);pop('hl5',t,VO+13.38,60);
 const ip=spring(t-(VO+14.96));
 $('ind').style.opacity=clamp(ip*1.6,0,1).toFixed(3);
 $('ind').style.transform='translateY('+((1-ip)*180).toFixed(1)+'px) rotateX('+lerp(24,0,clamp(ip,0,1.2)).toFixed(1)+'deg) rotateY('+lerp(-14,0,clamp(ip,0,1.2)).toFixed(1)+'deg) scale('+lerp(.8,1,clamp(ip,0,1.12)).toFixed(3)+')';
 const dose=eio(norm(v,15.88,17.4));
 $('inddot').style.background='radial-gradient(circle at 38% 34%, hsl('+lerp(260,150,dose).toFixed(0)+' 90% '+lerp(88,52,dose).toFixed(0)+'%), hsl('+lerp(270,160,dose).toFixed(0)+' 85% '+lerp(70,38,dose).toFixed(0)+'%))';
 $('inddot').style.borderColor=dose>.95?'#12b76a':'#9aa5bd';
 $('indsub').textContent=dose>.95?'الجرعة وصلت — اللون تغيّر':'يتغير لونه عند الجرعة الكافية';
 pop('st1',t,VO+16.94,70);pop('st2',t,VO+17.98,70);pop('st3',t,VO+19.22,70);
 const cnt=(v>=17.4?1:0)+(v>=18.56?1:0)+(v>=20.0?1:0);
 $('counter').textContent=cnt+'/3';pop('counter',t,VO+16.94,40);
 /* S6 closing 21.1-28 */
 show('s6',t,21.1,28);pop('closing',t,VO+20.52,80);pop('sub6',t,VO+23.5,60);
 const card=document.querySelector('#s6 .profile-end-card, #s6 .end-card');
 if(card){const cp=spring(t-(VO+25.06));card.style.opacity=clamp(cp*1.6,0,1).toFixed(3);
  card.style.transform='translateY('+((1-cp)*140).toFixed(1)+'px) scale('+lerp(.85,1,clamp(cp,0,1.12)).toFixed(3)+')';}
 /* captions word sync */
 let cur=-1;for(let i=0;i<W.length;i++){if(v>=W[i][1])cur=i;}
 const from=Math.max(0,cur-3),to=Math.min(W.length-1,cur+2);
 $('caption').innerHTML=cur<0?'':W.slice(from,to+1).map((w,i)=>'<span class="'+(from+i===cur?'on':'')+'">'+w[0]+'</span>').join(' ');
};
window.renderFrame(0);
})();
