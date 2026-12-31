import React,{useEffect,useState} from 'react';
import {AbsoluteFill,useCurrentFrame,useVideoConfig,spring,staticFile,delayRender,continueRender,interpolate} from 'remotion';
const DATA=[
 {words:'رابطٌ يطلب كلمة مرورك؟ لا تضغط توقّف تحقّق من العنوان وادخل من التطبيق الرسمي فقط ثلاث ثوانٍ تحمي حسابك كاملاً'.split(' '),dur:11.01},
 {words:'قصاصةٌ واحدة قد تكشف الخدعة انظر إلى الحروف قارن الرابط ولا تثق بالعجلة الوعي درعك الأول'.split(' '),dur:11.01},
 {words:'من مأرب إلى تعز الخريطة تحكي قصة الطريق كل نقطةٍ شاهد وكل خطٍّ ذاكرة وطنٍ لا يُنسى'.split(' '),dur:10.25},
 {words:'لَا إِلَٰهَ إِلَّا ٱللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ لَهُ ٱلْمُلْكُ وَلَهُ ٱلْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ'.split(' '),dur:12},
];
const Words:React.FC<{i:number;color:string;size?:number;font?:string}>=({i,color,size=76,font='Alexandria'})=>{
 const f=useCurrentFrame();const {fps}=useVideoConfig();const t=f/fps;const d=DATA[i];
 return <div dir="rtl" style={{fontFamily:font,fontSize:size,fontWeight:800,lineHeight:1.45,textAlign:'center',color,padding:'0 70px'}}>
 {d.words.map((w,k)=>{const start=0.3+k*(d.dur-0.8)/d.words.length;const p=spring({frame:f-start*fps,fps,config:{damping:11,stiffness:160}});const spark=Math.max(0,1-Math.abs(t-start)*3);
 return <span key={k} style={{display:'inline-block',margin:'0 9px',opacity:Math.min(1,p*1.4),transform:`translateY(${(1-p)*46}px) scale(${0.7+0.3*p})`,textShadow:spark>0.1?`0 0 ${34*spark}px #fbbf24,0 0 ${70*spark}px #f59e0b`:'0 4px 22px rgba(0,0,0,.35)',position:'relative'}}>{w}{spark>0.25&&<span style={{position:'absolute',inset:-18,pointerEvents:'none'}}>{Array.from({length:6}).map((_,s)=><span key={s} style={{position:'absolute',left:'50%',top:'50%',width:7,height:7,borderRadius:99,background:'#fde68a',boxShadow:'0 0 14px #f59e0b',transform:`translate(${Math.cos(s)*70*spark}px,${Math.sin(s)*46*spark}px) scale(${spark})`}}/>)}</span>}</span>;})}
 </div>;};
const useFonts=()=>{const [h]=useState(()=>delayRender('fonts'));useEffect(()=>{const fs=[['Alexandria','fonts/Alexandria-ExtraBold.ttf','800'],['Amiri','fonts/Amiri-Bold.ttf','700']].map(([n,u,w])=>new FontFace(n,`url(${staticFile(u)})`,{weight:w}));Promise.all(fs.map(x=>x.load().then(y=>document.fonts.add(y)))).then(()=>continueRender(h)).catch(()=>continueRender(h));},[h]);};
export const Show01:React.FC=()=>{useFonts();const f=useCurrentFrame();const t=f/30;const rot=Math.sin(t*1.3)*16;
 return <AbsoluteFill style={{background:'linear-gradient(160deg,#fef9ec,#e0f2f1 55%,#cffafe)',overflow:'hidden',fontFamily:'Alexandria'}}>
 {Array.from({length:26}).map((_,i)=><div key={i} style={{position:'absolute',left:(i*197)%1080,top:((i*311+f*2)%1920),width:10+(i%4)*8,height:10+(i%4)*8,borderRadius:'38% 62% 55% 45%',background:i%3?'#1ad1c5':'#fbbf24',opacity:.35,transform:`rotate(${f+i*20}deg)`}}/>)}
 <div style={{margin:'170px auto 0',width:540,height:540,perspective:1100}}>
 <svg viewBox="0 0 560 560" style={{filter:'drop-shadow(0 55px 45px rgba(8,80,80,.4))',transform:`rotateY(${rot}deg) rotateX(${Math.cos(t)*7}deg) translateY(${Math.sin(t*2)*18}px)`}}>
 <defs><linearGradient id="clay" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ecfeff"/><stop offset=".35" stopColor="#5eead4"/><stop offset=".7" stopColor="#14b8a6"/><stop offset="1" stopColor="#0f766e"/></linearGradient><radialGradient id="gloss" cx=".3" cy=".2"><stop offset="0" stopColor="#fff" stopOpacity=".95"/><stop offset="1" stopColor="#fff" stopOpacity="0"/></radialGradient></defs>
 {[0,1,2].map(i=><ellipse key={i} cx="280" cy="290" rx={215+i*26} ry={76+i*20} fill="none" stroke="#f59e0b" strokeWidth="5" opacity={.7-i*.18} transform={`rotate(${-16+i*15+Math.sin(t+i)*6} 280 290)`}/>)}
 <path d="M280 40 L460 115 V280 C460 410 388 482 280 528 C172 482 100 410 100 280 V115 Z" fill="url(#clay)" stroke="#fff" strokeWidth="12"/>
 <path d="M280 40 L460 115 V280 C460 410 388 482 280 528 C172 482 100 410 100 280 V115 Z" fill="url(#gloss)"/>
 <circle cx="280" cy="245" r="58" fill="#fef3c7" stroke="#f59e0b" strokeWidth="12"/><rect x="262" y="285" width="36" height="95" rx="18" fill="#92400e"/>
 </svg></div>
 <div style={{marginTop:70}}><Words i={0} color="#0f2e2e"/></div>
 <div style={{margin:'56px auto 0',background:'#0f766e',color:'#fff',fontSize:44,fontWeight:800,padding:'20px 54px',borderRadius:99,boxShadow:'0 22px 44px rgba(15,118,110,.45)',transform:`scale(${1+0.04*Math.sin(t*3)})`}}>توقّف قبل الضغطة</div>
 </AbsoluteFill>;};
export const Show02:React.FC=()=>{useFonts();const f=useCurrentFrame();const t=f/30;const jag=(n:number)=>`polygon(${Array.from({length:14},(_,i)=>`${i*7.7}% ${i%2?2+n:0}%`).join(',')},100% 92%,${Array.from({length:14},(_,i)=>`${100-i*7.7}% ${i%2?98:100}%`).join(',')},0 8%)`;
 return <AbsoluteFill style={{background:'#e8dcc3',overflow:'hidden',fontFamily:'Alexandria'}}>
 {Array.from({length:500}).map((_,i)=><div key={i} style={{position:'absolute',left:(i*137)%1080,top:(i*271)%1920,width:3,height:3,background:'#8a6d3b',opacity:.16}}/>)}
 <div style={{position:'absolute',top:120,left:-60,width:900,height:640,background:'#fff7e0',clipPath:jag(1),transform:`rotate(-4deg) translateX(${Math.sin(t)*16}px)`,boxShadow:'30px 40px 60px rgba(0,0,0,.35)'}}/>
 <div style={{position:'absolute',top:300,right:-80,width:820,height:560,background:'#134e4a',clipPath:jag(2),transform:`rotate(3deg) translateX(${Math.cos(t*.8)*20}px)`}}/>
 <div style={{position:'absolute',top:180,left:390,width:300,height:70,background:'rgba(253,224,171,.75)',transform:'rotate(-7deg)',boxShadow:'0 8px 18px rgba(0,0,0,.25)'}}/>
 <div style={{position:'absolute',top:430,left:0,right:0,textAlign:'center',fontSize:150,fontWeight:800,color:'#fff7e0',lineHeight:1.45,transform:`rotate(-2deg) scale(${1+0.03*Math.sin(t*2.4)})`,textShadow:'8px 10px 0 #b45309'}}>الخدعة</div>
 <div style={{position:'absolute',top:820,left:60,right:60,background:'#fff',clipPath:jag(1),padding:'70px 30px',transform:`rotate(1.5deg) translateY(${Math.sin(t*1.6)*12}px)`,boxShadow:'24px 34px 50px rgba(0,0,0,.3)'}}><Words i={1} color="#292018" size={68}/></div>
 <div style={{position:'absolute',bottom:110,left:0,right:0,textAlign:'center',fontSize:52,fontWeight:800,color:'#b45309',lineHeight:1.45}}>الوعي درعك الأول ✂</div>
 </AbsoluteFill>;};
export const Show03:React.FC=()=>{useFonts();const f=useCurrentFrame();const t=f/30;const prog=Math.min(1,t/9);
 return <AbsoluteFill style={{background:'radial-gradient(900px 700px at 50% 28%,#1e3a5f,#050b18 70%)',overflow:'hidden',fontFamily:'Alexandria'}}>
 {Array.from({length:70}).map((_,i)=><div key={i} style={{position:'absolute',left:(i*173)%1080,top:(i*257)%1920,width:3,height:3,borderRadius:99,background:'#e2e8f0',opacity:.25+.4*Math.abs(Math.sin(t+i))}}/>)}
 <svg viewBox="0 0 1080 1050" style={{marginTop:90,transform:`scale(${1.12-prog*0.12})`}}>
 <path d="M180 220 L420 120 L760 150 L930 330 L860 620 L620 820 L330 860 L140 600 Z" fill="#0f2b46" stroke="#38bdf8" strokeWidth="6"/>
 <path d="M180 220 L420 120 L760 150 L930 330 L860 620 L620 820 L330 860 L140 600 Z" fill="none" stroke="#fbbf24" strokeWidth="2" strokeDasharray="10 14" opacity=".6"/>
 <path d="M690 330 C600 470 520 560 430 690" fill="none" stroke="#f59e0b" strokeWidth="12" strokeLinecap="round" strokeDasharray="560" strokeDashoffset={560*(1-prog)}/>
 <circle cx="690" cy="330" r={26+8*Math.sin(t*4)} fill="#fbbf24"/><circle cx="430" cy="690" r={26+8*Math.cos(t*4)} fill="#fb7185"/>
 <text x="690" y="270" textAnchor="middle" fontSize="62" fontWeight="800" fill="#fff" fontFamily="Alexandria">مأرب</text>
 <text x="430" y="780" textAnchor="middle" fontSize="62" fontWeight="800" fill="#fff" fontFamily="Alexandria">تعز</text>
 </svg>
 <div style={{marginTop:20}}><Words i={2} color="#f1f5f9" size={70}/></div>
 <div style={{position:'absolute',bottom:90,left:90,right:90,height:16,borderRadius:99,background:'rgba(226,232,240,.18)'}}><div style={{height:'100%',width:`${prog*100}%`,background:'linear-gradient(90deg,#f59e0b,#fde68a)',borderRadius:99}}/></div>
 </AbsoluteFill>;};
export const Show04:React.FC=()=>{useFonts();const f=useCurrentFrame();const t=f/30;
 return <AbsoluteFill style={{background:'linear-gradient(180deg,#020617,#0a2e2a 55%,#020617)',overflow:'hidden',fontFamily:'Amiri'}}>
 {Array.from({length:90}).map((_,i)=><div key={i} style={{position:'absolute',left:(i*167)%1080,top:((i*293+f)%1920),width:4,height:4,borderRadius:99,background:'#fde68a',opacity:.3+.5*Math.abs(Math.sin(t*1.5+i))}}/>)}
 <div style={{position:'absolute',top:180,left:'50%',width:560,height:560,marginLeft:-280,borderRadius:99,background:'radial-gradient(circle,#fef3c7,#f59e0b55 45%,transparent 70%)',opacity:.8,transform:`scale(${1+0.05*Math.sin(t*1.2)})`}}/>
 <svg viewBox="0 0 1080 760" style={{marginTop:300,filter:'drop-shadow(0 30px 40px rgba(0,0,0,.7))'}}>
 <path d="M540 60 C650 200 760 260 760 430 L320 430 C320 260 430 200 540 60Z" fill="#06231f" stroke="#d4af37" strokeWidth="7"/>
 <rect x="250" y="430" width="580" height="300" fill="#041a17" stroke="#d4af37" strokeWidth="5"/>
 <rect x="130" y="260" width="70" height="470" fill="#041a17" stroke="#d4af37" strokeWidth="5"/><path d="M165 150 L215 260 L115 260Z" fill="#06231f" stroke="#d4af37" strokeWidth="5"/>
 <rect x="880" y="260" width="70" height="470" fill="#041a17" stroke="#d4af37" strokeWidth="5"/><path d="M915 150 L965 260 L865 260Z" fill="#06231f" stroke="#d4af37" strokeWidth="5"/>
 <path d="M540 730 L540 560 C540 500 610 500 610 560 L610 730Z" fill="#f59e0b" opacity=".85"/>
 </svg>
 <div style={{marginTop:40}}><Words i={3} color="#fef9ec" size={72} font="Amiri"/></div>
 <div style={{position:'absolute',bottom:80,left:0,right:0,textAlign:'center',color:'#d4af37',fontSize:42,lineHeight:1.45,opacity:.9}}>@mishkat.aldhikr</div>
 </AbsoluteFill>;};
