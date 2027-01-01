/* @crimson3d film — Salem CV. Uses ORIGINAL skill-1 components:
   ExtrudedTitle3D, FloatingGlassCard, CrimsonRibbonWipe,
   InteractiveCursorCTA, ProfileEndCard + skill spring physics
   (stiffness 320, damping 22, mass 0.9). Different templates/layouts
   from the Isa sample; same luxury motion language. */
(function(){
const C=window.Skill1Components, DUR=38, VO=1.0;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), lerp=(a,b,t)=>a+(b-a)*t;
const norm=(t,a,b)=>clamp((t-a)/(b-a),0,1);
const eoc=x=>1-Math.pow(1-clamp(x,0,1),3);
const eio=x=>{x=clamp(x,0,1);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
function spring(el){if(el<=0)return 0;const k=320,d=22,m=.9,w0=Math.sqrt(k/m),z=d/(2*Math.sqrt(k*m)),wd=w0*Math.sqrt(1-z*z);
 return 1-Math.exp(-z*w0*el)*(Math.cos(wd*el)+(z*w0/wd)*Math.sin(wd*el));}
const $=id=>document.getElementById(id);
/* caption words: correct script text, Whisper times + VO offset */
const W=[["أنا",0],["سالم",.44],["محمد",.84],["سالم",1.42],["الجداسي،",1.76],["من",2.46],["مأرب.",2.92],
["بكالوريوس",3.3],["علاقات",4.56],["عامة",5.08],["وإعلان",5.52],["من",6.08],["جامعة",6.4],["إقليم",6.88],["سبأ،",7.3],
["بتقدير",7.68],["جيد",8.5],["جداً",8.82],["مع",9.2],["مرتبة",9.44],["الشرف،",9.86],["والثاني",10.3],["على",11.22],["القسم.",11.38],
["أعمل",11.84],["في",12.86],["السلامة",13.02],["الرقمية،",13.56],["وأبني",14.18],["مواقع",14.96],["عربية",15.48],["فاخرة،",16.1],
["ومحتوى",16.76],["موشن",17.72],["بالذكاء",18.1],["الاصطناعي،",18.62],["وأتمتة",19.64],["تخدم",20.36],["الفكرة.",20.82],
["أحوّل",21.64],["الفكرة",22.26],["إلى",22.82],["حضور",23.12],["رقمي",23.56],["متكامل:",24.12],["هوية،",24.94],["وموقع،",25.68],
["وفيديو،",26.62],["ونظام",27.8],["يعمل",28.36],["بثبات.",28.86],["حضور",29.44],["آمن،",30.14],["وتصميم",30.64],["يليق،",31.44],
["وأثر",31.98],["يبقى.",32.72]];
/* scenes */
$('s1').innerHTML='<div class="kicker" id="k1">سيرة ذاتية</div>'+C.renderExtrudedTitle3D('سالم الجداسي')+
 '<div class="sub" id="sub1">سالم محمد سالم الجداسي</div><div class="badge" id="bd1">من مأرب</div>';
$('s2').innerHTML='<div class="panel" id="panel"><div class="tl">'+
 '<div class="tl-item" id="ti1"><div class="h">بكالوريوس علاقات عامة وإعلان</div><div class="d">جامعة إقليم سبأ — 2023</div></div>'+
 '<div class="tl-item" id="ti2"><div class="h">جيد جداً مع مرتبة الشرف</div><div class="d">الثاني على القسم</div></div></div>'+
 '<div class="ring-wrap" id="ringwrap"><div class="ring"><svg width="250" height="250"><circle cx="125" cy="125" r="108" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="20"/>'+
 '<circle id="ringarc" cx="125" cy="125" r="108" fill="none" stroke="#FF3B1F" stroke-width="20" stroke-linecap="round" stroke-dasharray="678" stroke-dashoffset="678"/></svg>'+
 '<div class="num" id="gpa">0%</div></div><div class="ring-label">المعدل العام<small>تقدير يستحق أن يُروى</small></div></div></div>';
$('s3').innerHTML=C.renderFloatingGlassCards([
 {slot:'right',iconType:'spark_bolt',label:'سلامة رقمية'},
 {slot:'center',iconType:'layers',label:'مواقع عربية فاخرة'},
 {slot:'left',iconType:'kinetic_glyphs',label:'موشن بالذكاء الاصطناعي'}])+
 '<div class="card-labels"><div id="cl1">سلامة رقمية</div><div id="cl2">مواقع عربية فاخرة</div><div id="cl3">موشن ذكاء اصطناعي</div></div>'+
 '<div class="headline" id="hl3">خدمات تصنع الحضور</div><div class="badge" id="bd3">وأتمتة تخدم الفكرة</div>';
$('ribbon-mount').innerHTML=C.renderCrimsonRibbons();
$('s5').innerHTML='<div class="light-h" id="lh5">حضور رقمي <b>متكامل</b></div><div class="steps">'+
 '<div class="step" id="st1"><span class="ic">◆</span>هوية</div><div class="step" id="st2"><span class="ic">▦</span>موقع</div>'+
 '<div class="step" id="st3"><span class="ic">▶</span>فيديو</div><div class="step" id="st4"><span class="ic">⚙</span>نظام يعمل بثبات</div></div>'+
 '<div class="counter" id="counter">0/4</div>'+C.renderInteractiveCursorCTA({primary:'سالم',highlight:'الجداسي',secondary:'',tertiary:''});
$('s6').innerHTML='<div class="closing" id="closing">حضور <b>آمن</b>، وتصميم <b>يليق</b>، وأثر <b>يبقى</b></div>'+
 C.renderProfileEndCard({displayNameAr:'سالم الجداسي',displayNameLat:'Salem Al-Jadasi',handle:'SalemAljdasi.github.io/CV',monogram:'س'});
/* embers (skill style) */
const em=$('embers'),embers=[];
for(let i=0;i<26;i++){const e=document.createElement('div');e.className='ember';
 const s=5+((i*19)%18);e.style.width=s+'px';e.style.height=s+'px';
 e.style.left=((i*37)%100)+'%';e.style.top=((i*53)%100)+'%';em.appendChild(e);
 embers.push({e,sp:32+((i*11)%68),ph:i*.9,al:.28+((i*13)%58)/100});}
function show(id,t,a,b){const el=$(id),inn=eoc(norm(t,a,a+.45)),out=eio(norm(t,b-.4,b));
 el.style.opacity=(t<a||t>b)?0:(inn*(1-out)).toFixed(3);return inn;}
function pop(id,t,at,dy){const el=$(id),p=spring(t-at);
 el.style.opacity=clamp(p*1.6,0,1).toFixed(3);
 el.style.transform='translateY('+((1-p)*(dy||70)).toFixed(1)+'px) scale('+lerp(.82,1,clamp(p,0,1.15)).toFixed(3)+')';}
window.renderFrame=function(raw){
 const t=clamp(raw,0,DUR);
 embers.forEach(o=>{o.e.style.transform='translate3d('+(Math.sin(t*1.4+o.ph)*18).toFixed(1)+'px,'+(-o.sp*t%900).toFixed(1)+'px,0)';
  o.e.style.opacity=(o.al*(.65+.35*Math.sin(t*3.8+o.ph))*(t<22.9?1:0)).toFixed(3);});
 /* S1 name 0-5.9 */
 show('s1',t,0,5.9);
 const tw=document.querySelector('#s1 .extruded-title-wrap'),p1=spring(t-.15);
 if(tw)tw.style.transform='scale('+lerp(.55,1,p1).toFixed(3)+') rotateY('+lerp(-16,0,clamp(p1,0,1.2)).toFixed(1)+'deg) rotateX('+lerp(14,0,clamp(p1,0,1.2)).toFixed(1)+'deg)';
 pop('k1',t,.05,40);pop('sub1',t,VO+.44,60);pop('bd1',t,VO+2.92,60);
 /* S2 education 5.7-13.1 */
 show('s2',t,5.7,13.1);
 const pp=spring(t-5.85);$('panel').style.transform='translateY('+((1-pp)*160).toFixed(1)+'px) rotateX('+lerp(16,0,clamp(pp,0,1.2)).toFixed(1)+'deg)';
 pop('ti1',t,VO+3.3,50);pop('ti2',t,VO+7.68,50);pop('ringwrap',t,VO+8.5,50);
 const gp=eoc(norm(t,VO+8.5,VO+10.6));$('gpa').textContent=(87.69*gp).toFixed(2)+'%';
 $('ringarc').style.strokeDashoffset=(678*(1-.8769*gp)).toFixed(1);
 /* S3 services 12.9-23.0 */
 show('s3',t,12.9,23.0);
 const cards={right:VO+13.02,center:VO+14.96,left:VO+16.76};
 ['right','center','left'].forEach((s,i)=>{const el=document.querySelector('.glass-card-'+s),p=spring(t-cards[s]);
  if(el){el.style.opacity=clamp(p*1.7,0,1).toFixed(3);
   el.style.transform+='';el.dataset.p=p;}});
 document.querySelectorAll('.glass-card').forEach(el=>{const p=parseFloat(el.dataset.p||0);
  const base=el.classList.contains('glass-card-center')?'rotateY(0deg) rotateZ(0deg)':
   el.classList.contains('glass-card-left')?'rotateY(24deg) rotateZ(-7deg)':'rotateY(-24deg) rotateZ(7deg)';
  el.style.transform='translateY('+((1-p)*220+Math.sin(t*1.8)*10).toFixed(1)+'px) '+base+' scale('+lerp(.8,1,clamp(p,0,1.15)).toFixed(3)+')';});
 pop('cl1',t,VO+13.56,40);pop('cl2',t,VO+15.48,40);pop('cl3',t,VO+17.72,40);
 pop('hl3',t,13.3,50);pop('bd3',t,VO+19.64,60);
 /* ribbon wipe to light 22.8-24.0 */
 const rw=eio(norm(t,22.8,24.0)),bl=$('bg-light');
 bl.style.opacity=rw>0?1:0;
 bl.style.clipPath='polygon(0 '+(100-rw*115)+'%,100% '+(100-rw*130)+'%,100% 100%,0 100%)';
 const rl=$('ribbon-layer');
 if(rl){rl.style.opacity=(t>22.6&&t<25.2)?1:0;
  const rp=eio(norm(t,22.8,24.6));
  rl.style.transform='translateY('+lerp(300,-1500,rp).toFixed(0)+'px)';}
 /* S5 integrated presence 23.8-30.9 */
 show('s5',t,23.8,30.9);pop('lh5',t,VO+22.82,60);
 const stepAt=[VO+24.94,VO+25.68,VO+26.62,VO+27.8];let done=0;
 stepAt.forEach((at,i)=>{pop('st'+(i+1),t,at,80);if(t>=at+.25)done++;
  $('st'+(i+1)).classList.toggle('done',t>=at+.25);});
 $('counter').textContent=done+'/4';$('counter').style.opacity=t>VO+24.5?1:0;
 const pill=$('cta-pill');if(pill){const p=spring(t-(VO+28.86));
  pill.style.opacity=clamp(p*1.6,0,1);pill.style.transform='translateY('+((1-p)*90).toFixed(1)+'px) scale('+lerp(.85,1,clamp(p,0,1.15)).toFixed(3)+')';}
 const cur=$('cta-cursor');if(cur){const cp=eio(norm(t,VO+28.2,VO+29.3));
  cur.style.opacity=t>VO+28.1&&t<VO+30.4?1:0;
  cur.style.transform='translate('+lerp(260,40,cp).toFixed(0)+'px,'+lerp(240,30,cp).toFixed(0)+'px)';}
 [1,2,3].forEach(i=>{const r=$('cta-ripple-'+i),rp=norm(t,VO+29.3+(i-1)*.22,VO+30.1+(i-1)*.22);
  if(r){r.style.opacity=(1-rp)*.8;r.style.transform='scale('+(0.4+rp*2.6).toFixed(2)+')';}});
 /* S6 outro 30.7-38 */
 const s6=$('s6');s6.style.opacity=t<30.7?0:eoc(norm(t,30.7,31.3)).toFixed(3);
 pop('closing',t,VO+29.44,50);
 const prof=$('outro-profile'),emb=$('outro-emblem');
 if(prof){const p=spring(t-31.2);prof.style.opacity=(clamp(p*1.6,0,1)*(1-eio(norm(t,35.2,35.7)))).toFixed(3);
  prof.style.transform='translateY('+((1-p)*120).toFixed(1)+'px) scale('+lerp(.85,1,clamp(p,0,1.15)).toFixed(3)+')';}
 if(emb){const p=spring(t-35.6);emb.style.opacity=clamp(p*1.6,0,1).toFixed(3);
  emb.style.transform='scale('+lerp(.7,1,clamp(p,0,1.15)).toFixed(3)+')';}
 /* caption */
 const cap=$('caption');cap.className=t>23.4?'light':'';
 let cur2=-1;W.forEach((w,i)=>{if(t>=VO+w[1])cur2=i;});
 if(cur2<0||t>VO+33.6){cap.innerHTML='';}
 else{const a=Math.max(0,cur2-3),b=Math.min(W.length,cur2+4);
  cap.innerHTML=W.slice(a,b).map((w,i)=>'<span class="'+(a+i===cur2?'on':'')+'">'+w[0]+'</span>').join(' ');}
};
window.renderFrame(0);
})();
