(function(){
'use strict';
const VO_OFFSET=700, DURATION=41000;
const scenes=[
 {id:'hook',type:'concrete-stamp',startMs:0,endMs:9620,transitionIn:'stamp-impact',camera:{zoomStart:1,zoomEnd:1.09,shakeIntensity:1},content:{stampText:'سالم',dateStripText:'الجداسي',subtitle:'حيث تتحول الخبرة إلى أثر',archiveCode:'SALEM // MARIB'}},
 {id:'education',type:'polaroid-collage',startMs:9620,endMs:17920,transitionIn:'hard-cut',camera:{zoomStart:1.02,zoomEnd:1.11,shakeIntensity:1.1},content:{stampText:'سالم',dateStripText:'2023',cutouts:[
   {label:'علاقات عامة وإعلان',role:'بكالوريوس — جامعة إقليم سبأ',year:'2023',tiltDeg:-7,slapDelayMs:120},
   {label:'جيد جداً مع الشرف',role:'الثاني على القسم — 87.69%',year:'2023',tiltDeg:6,slapDelayMs:1500}]}},
 {id:'services',type:'blueprint-reveal',startMs:17920,endMs:28620,transitionIn:'whip-zoom',camera:{zoomStart:1.04,zoomEnd:1.13,shakeIntensity:.85},content:{sheetTitle:'حضور رقمي آمن',sheetCode:'SALEM // BLUEPRINT',annotations:['سلامة رقمية','محتوى بصري','مواقع عربية RTL','أتمتة ذكية']}},
 {id:'launch',type:'hardware-showcase',startMs:28620,endMs:35240,transitionIn:'paper-tear',camera:{zoomStart:1,zoomEnd:1.1,shakeIntensity:.7},content:{headline:'من الفكرة إلى الإطلاق',deviceModel:'SALEM-2027',deviceName:'كل تفصيلة لها معنى',specs:['كل خطوة موثقة','هوية واضحة وحضور متكامل','جودة تُفحص قبل التسليم']}},
 {id:'outro',type:'outro-stamp',startMs:35240,endMs:41000,transitionIn:'iris-fade',camera:{zoomStart:1,zoomEnd:1.05,shakeIntensity:.35},content:{brandTitle:'سالم الجداسي',tagline:'حضور يليق بخبرتك',handle:'SalemAljdasi.github.io/CV',stampBadge:'ملف الأثر'}}
];
const rig=document.getElementById('camera-rig'), viewport=document.getElementById('viewport-frame');
function outro(c){const s=document.createElement('section');s.className='scene-layer outro-stamp-scene';s.innerHTML=`<div class="outro-cluster"><span class="outro-stamp-badge">${c.stampBadge}</span><h2>${c.brandTitle}</h2><p>${c.tagline}</p><span class="outro-handle" dir="ltr">${c.handle}</span></div>`;return s;}
function build(scene){const c=window.ArchivalComponents;
 if(scene.type==='concrete-stamp')return c.ConcreteStampTitle(scene.content);
 if(scene.type==='polaroid-collage')return c.TapedPolaroidCutout(scene.content);
 if(scene.type==='blueprint-reveal')return c.CyanotypeBlueprintCard(scene.content);
 if(scene.type==='hardware-showcase')return c.VintageHardwareShowcase(scene.content);
 return outro(scene.content);}
const entries=scenes.map(data=>{const el=build(data);rig.appendChild(el);return{data,el};});
document.querySelectorAll('.polaroid-photo-frame').forEach(f=>{f.innerHTML='<img src="./assets/salem.jpg" alt="سالم الجداسي" style="width:100%;height:100%;object-fit:cover;display:block;filter:sepia(.18) contrast(1.05)">';});
const grain=window.ArchivalComponents.FilmGrainOverlay();viewport.appendChild(grain);
const engine=new window.ArchivalMotionEngine({cameraRig:rig,grainElement:grain.querySelector('.film-grain-texture'),scenes:entries,durationMs:DURATION,onTimeUpdate(){}});
window.__ARCHIVAL_ENGINE__=engine;
let words=[];
const caption=document.getElementById('caption'), badge=document.getElementById('hook-badge');
const baseSetTime=engine.setTime.bind(engine);
engine.setTime=function(ms){
 baseSetTime(ms);
 badge.style.opacity=ms<4300?'1':'0';
 badge.style.transform=`rotate(-3deg) scale(${ms<500?0.7+ms/500*0.3:1})`;
 const t=(ms-VO_OFFSET)/1000;
 let idx=words.findIndex(w=>t>=w.start&&t<w.end);
 if(idx<0)idx=words.filter(w=>t>=w.end).length-1;
 if(idx<0){caption.innerHTML='';return;}
 const lineStart=Math.floor(idx/6)*6, line=words.slice(lineStart,lineStart+6);
 caption.innerHTML=line.map((w,i)=>`<span class="${lineStart+i===idx?'on':lineStart+i<idx?'done':''}">${w.w}</span>`).join('');
};
fetch('./words.json').then(r=>r.json()).then(w=>{words=w;window.__WORDS_READY__=true;engine.setTime(0);});
})();
