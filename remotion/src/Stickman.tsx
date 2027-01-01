import React, {useEffect, useState} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, spring, interpolate, staticFile, Img, delayRender, continueRender} from 'remotion';
import {BellRing, BellOff, Smartphone, Timer, Clock, EyeOff, Check, Sparkles, Hourglass, ShieldCheck, Moon, Zap} from 'lucide-react';

// assets/textures/editorial-grain.png + assets/icons/{bell-off,bell-ring,timer,eye-off,clock,shield-check,sparkles}.svg via lucide-react
const INK='#1f2430', COBALT='#2451e6', AMBER='#f59e0b', CORAL='#ff5d47', CREAM='#fff6e9', GREEN='#12a150';
const clamp=(v:number,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ss=(t:number,a:number,b:number)=>{const x=clamp((t-a)/(b-a));return x*x*(3-2*x);};
const mix=(a:number,b:number,x:number)=>a+(b-a)*x;

type W={w:string;at:number};
const PHRASES:{words:W[];until:number}[]=[
 {until:4.62,words:[['هاتفك',0],['لا',.78],['يسرق',.88],['وقتك',1.32],['دفعةً',1.74],['واحدة',2.12],['بل',2.8],['إشعاراً',3.2],['بعد',3.64],['إشعار',3.96]].map(([w,at])=>({w:w as string,at:at as number}))},
 {until:8.26,words:[['تنظر',4.62],['دقيقةً',5.28],['فتجد',5.84],['ساعتين',6.4],['اختفتا',7.1],['من',7.58],['يومك!',7.78]].map(([w,at])=>({w:w as string,at:at as number}))},
 {until:15.12,words:[['أوقف',9.28],['الإشعارات',9.58],['غير',10.18],['المهمة',10.44],['واترك',11.08],['الضروري',11.46],['فقط',12.02],['وفعّل',12.42],['عدم',13.38],['الإزعاج',13.66],['ساعةً',14.2],['كاملة',14.6]].map(([w,at])=>({w:w as string,at:at as number}))},
 {until:22.02,words:[['ضع',16.16],['الهاتف',16.36],['بعيداً',16.8],['أثناء',17.32],['العمل',17.62],['واجعل',18.06],['الشاشة',18.58],['بالأبيض',19.04],['والأسود',19.56],['لتقلّ',20.12],['رغبتك',20.76],['في',21.3],['التصفح',21.46]].map(([w,at])=>({w:w as string,at:at as number}))},
 {until:27.44,words:[['حدّد',23.02],['وقتاً',23.3],['للتصفح',23.7],['وعندما',24.32],['ينتهي',24.92],['المؤقّت',25.3],['أغلق',25.7],['التطبيق',26.32],['فوراً',26.8]].map(([w,at])=>({w:w as string,at:at as number}))},
 {until:31.0,words:[['جرّبها',27.44],['اليوم',27.92],['وستستعيد',28.28],['تركيزك',29.1],['ووقتك',29.72],['وهدوءك',30.32]].map(([w,at])=>({w:w as string,at:at as number}))},
 {until:99,words:[['فالهاتف',31.0],['أداة',31.74],['في',32.18],['يدك',32.38],['لا',32.78],['قائد',33.05],['ليومك',33.5]].map(([w,at])=>({w:w as string,at:at as number}))},
];
const STEPS=[
 {at:8.26,done:15.12,title:'أوقف الإشعارات غير المهمة',sub:'عدم الإزعاج ساعة كاملة'},
 {at:15.12,done:22.02,title:'أبعد الهاتف أثناء العمل',sub:'شاشة بالأبيض والأسود'},
 {at:22.02,done:27.44,title:'حدّد وقتاً للتصفح',sub:'أغلق التطبيق عند المؤقّت'},
];
// beat props: [from, icon, color, label]
const BEATS:[number,any,string,string][]=[
 [0,Smartphone,COBALT,'هاتفك'],[2.8,BellRing,CORAL,'إشعار!'],[4.62,Clock,AMBER,'دقيقة؟'],[6.4,Hourglass,CORAL,'ساعتين!'],
 [8.26,BellOff,COBALT,'أوقفها'],[12.42,Moon,'#6d28d9','عدم الإزعاج'],[15.12,Smartphone,GREEN,'بعيداً'],[18.58,EyeOff,INK,'أبيض وأسود'],
 [22.02,Timer,AMBER,'وقت محدد'],[25.3,Zap,CORAL,'أغلق فوراً'],[27.44,Sparkles,GREEN,'تركيزك عاد'],[31.0,ShieldCheck,COBALT,'أنت القائد'],
];

const Character:React.FC<{t:number;frame:number}> = ({t,frame})=>{
  // horizontal journey: runs in, panic center, steps left-of-prop, celebrate center
  // POLISH LOCK: head/face box stays left of floating side icons (icon x>=766) at ALL t incl. t=0
  let x=mix(150,360,ss(t,0,1.4));
  x=mix(x,330,ss(t,8.26,9.2)); x=mix(x,430,ss(t,27.44,28.4));
  const panic=ss(t,4.62,5.0)*(1-ss(t,7.9,8.26));
  const celebrate=ss(t,27.44,28.0);
  const pointing=ss(t,8.26,8.8)*(1-ss(t,26.8,27.44));
  const walking=(t<1.4?1:0)+ (ss(t,8.26,8.6)*(1-ss(t,9.0,9.4)));
  const jump=celebrate*Math.abs(Math.sin((t-27.44)*5.2))*70;
  const bob=Math.sin(t*10)*8*walking + Math.sin(t*2.4)*4;
  const shake=panic*Math.sin(t*38)*7;
  const groundY=1005, hipY=groundY-300-jump+bob, hipX=x+shake;
  const lean=mix(10*walking, -6, panic)+celebrate*-4+Math.sin(t*2.2)*2;
  const neckX=hipX+lean*2.2, neckY=hipY-240;
  const headX=neckX+lean*1.4, headY=neckY-105;
  const swing=Math.sin(t*10)*52*walking;
  const legSpread=58+celebrate*26;
  const kneeL={x:hipX-legSpread+swing*.55,y:hipY+150-jump*.25}, footL={x:hipX-legSpread-14+swing,y:groundY-jump};
  const kneeR={x:hipX+legSpread-swing*.55,y:hipY+150-jump*.25}, footR={x:hipX+legSpread+16-swing,y:groundY-jump};
  // arms: shoulder -> elbow -> hand, poses blended
  const shL={x:neckX-18,y:neckY+26}, shR={x:neckX+18,y:neckY+26};
  const runL={x:shL.x-95-swing*.7,y:shL.y+105}, runR={x:shR.x+95+swing*.7,y:shR.y+105};
  const panicL={x:headX-92,y:headY-58}, panicR={x:headX+92,y:headY-58};
  const pointR={x:shR.x+215,y:shR.y-38+Math.sin(t*3.2)*12};
  const thinkL={x:headX-46,y:headY+72};
  const celebL={x:shL.x-150,y:shL.y-205}, celebR={x:shR.x+150,y:shR.y-205};
  let handL={...runL}, handR={...runR};
  const blend=(h:any,p:any,k:number)=>({x:mix(h.x,p.x,k),y:mix(h.y,p.y,k)});
  handL=blend(handL,panicL,panic); handR=blend(handR,panicR,panic);
  handR=blend(handR,pointR,pointing); handL=blend(handL,thinkL,pointing*.85);
  handL=blend(handL,celebL,celebrate); handR=blend(handR,celebR,celebrate);
  const elbow=(s:any,h:any,dir:number)=>({x:(s.x+h.x)/2+dir*34,y:(s.y+h.y)/2+42});
  const eL=elbow(shL,handL,-1), eR=elbow(shR,handR,1);
  const eyeR=panic>0.4?13:9, browY=headY-34-panic*10;
  const mouth=panic>0.4?`M ${headX-24} ${headY+52} q 24 -26 48 0`:`M ${headX-28} ${headY+38} q 28 ${26+celebrate*16} 56 0`;
  const trail=[0.09,0.18].map((d,i)=>walking>0.1?<g key={i} opacity={0.16-i*0.06} transform={`translate(${d*260},0)`}><circle cx={headX} cy={headY} r="82" fill="none" stroke={COBALT} strokeWidth="16"/><path d={`M ${neckX} ${neckY} L ${hipX} ${hipY}`} stroke={COBALT} strokeWidth="22" strokeLinecap="round"/></g>:null);
  return <svg viewBox="0 0 1080 1400" style={{position:'absolute',inset:0,width:1080,height:1400,overflow:'visible'}}>
    {trail}
    <ellipse cx={hipX} cy={groundY+26} rx={150-jump*.55} ry="26" fill="rgba(31,36,48,.18)"/>
    <path d={`M ${hipX} ${hipY} L ${kneeL.x} ${kneeL.y} L ${footL.x} ${footL.y}`} fill="none" stroke={INK} strokeWidth="30" strokeLinecap="round" strokeLinejoin="round"/>
    <path d={`M ${hipX} ${hipY} L ${kneeR.x} ${kneeR.y} L ${footR.x} ${footR.y}`} fill="none" stroke={INK} strokeWidth="30" strokeLinecap="round" strokeLinejoin="round"/>
    <path d={`M ${footL.x} ${footL.y} l -42 4`} stroke={CORAL} strokeWidth="24" strokeLinecap="round"/>
    <path d={`M ${footR.x} ${footR.y} l 42 4`} stroke={CORAL} strokeWidth="24" strokeLinecap="round"/>
    <path d={`M ${neckX} ${neckY} L ${hipX} ${hipY}`} stroke={COBALT} strokeWidth="46" strokeLinecap="round"/>
    <path d={`M ${shL.x} ${shL.y} L ${eL.x} ${eL.y} L ${handL.x} ${handL.y}`} fill="none" stroke={INK} strokeWidth="27" strokeLinecap="round" strokeLinejoin="round"/>
    <path d={`M ${shR.x} ${shR.y} L ${eR.x} ${eR.y} L ${handR.x} ${handR.y}`} fill="none" stroke={INK} strokeWidth="27" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx={handL.x} cy={handL.y} r="24" fill={AMBER}/><circle cx={handR.x} cy={handR.y} r="24" fill={AMBER}/>
    <circle cx={headX} cy={headY} r="86" fill="#fff" stroke={INK} strokeWidth="15"/>
    <path d={`M ${headX-52} ${browY} l 36 ${panic>0.4?-14:6}`} stroke={INK} strokeWidth="11" strokeLinecap="round"/>
    <path d={`M ${headX+52} ${browY} l -36 ${panic>0.4?-14:6}`} stroke={INK} strokeWidth="11" strokeLinecap="round"/>
    <circle cx={headX-34} cy={headY-2} r={eyeR} fill={INK}/><circle cx={headX+34} cy={headY-2} r={eyeR} fill={INK}/>
    <path d={mouth} fill="none" stroke={INK} strokeWidth="11" strokeLinecap="round"/>
    <circle cx={headX-58} cy={headY+34} r="13" fill="rgba(255,93,71,.45)"/><circle cx={headX+58} cy={headY+34} r="13" fill="rgba(255,93,71,.45)"/>
  </svg>;
};

export const StickmanPro:React.FC<{progress?:number;hideCounter?:boolean}>=({progress,hideCounter})=>{
  const frame=useCurrentFrame(); const {fps}=useVideoConfig(); const t=frame/fps;
  const [h]=useState(()=>delayRender('fonts'));
  useEffect(()=>{const fs=[800,500].map(w=>new FontFace('Alexandria',`url(${staticFile(w===800?'fonts/Alexandria-ExtraBold.ttf':'fonts/Alexandria-Medium.ttf')})`,{weight:String(w)}));Promise.all(fs.map(f=>f.load().then(x=>document.fonts.add(x)))).then(()=>continueRender(h)).catch(()=>continueRender(h));},[h]);
  const phrase=PHRASES.find(p=>t<p.until)||PHRASES[PHRASES.length-1];
  const beat=[...BEATS].reverse().find(b=>t>=b[0])||BEATS[0];
  const BeatIcon=beat[1]; const beatAge=t-beat[0];
  const pop=spring({frame:Math.max(0,beatAge*fps),fps,config:{damping:11,stiffness:170}});
  const camScale=1+0.045*Math.sin(t*0.9)+(t>4.62&&t<8.26?0.05:0);
  const camX=Math.sin(t*0.7)*16+(t>4.62&&t<8.26?Math.sin(t*30)*5:0);
  const confetti=t>27.44?Array.from({length:42}).map((_,i)=>{const x=(i*173)%1040+20;const y=((t-27.44)*260+(i*97)%500)%900;const c=[COBALT,AMBER,CORAL,GREEN][i%4];return <div key={i} style={{position:'absolute',left:x,top:y,width:16,height:26,background:c,borderRadius:4,transform:`rotate(${(t*220+i*47)%360}deg)`,opacity:.9}}/>;}):null;
  const notifs=t<8.26?Array.from({length:5}).map((_,i)=>{const at=0.7+i*1.15;const k=ss(t,at,at+0.35)*(1-ss(t,at+1.5,at+1.9));return <div key={i} style={{position:'absolute',right:70+(i%2)*46,top:430+i*92,transform:`translateX(${(1-k)*-160}px) scale(${0.7+0.3*k})`,opacity:k,background:'#fff',border:`4px solid ${INK}`,borderRadius:26,padding:'14px 22px',display:'flex',gap:14,alignItems:'center',boxShadow:'0 16px 0 rgba(31,36,48,.14)',direction:'rtl'}}><BellRing size={42} color={CORAL} strokeWidth={2.6}/><span style={{fontSize:36,fontWeight:800,color:INK}}>إشعار جديد!</span><span style={{background:CORAL,color:'#fff',borderRadius:999,padding:'2px 16px',fontSize:32,fontWeight:800}}>{i+1}</span></div>;}):null;
  return <AbsoluteFill style={{background:`linear-gradient(165deg,${CREAM} 0%,#ffe9c9 52%,#dbe7ff 100%)`,fontFamily:'Alexandria',direction:'rtl',overflow:'hidden'}}>
    <Img src={staticFile('textures/editorial-grain.png')} style={{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'cover',opacity:.16,mixBlendMode:'multiply'}}/>
    <div style={{position:'absolute',width:760,height:760,borderRadius:'50%',background:'rgba(245,158,11,.20)',top:-260,left:-220}}/>
    <div style={{position:'absolute',width:620,height:620,borderRadius:'50%',background:'rgba(36,81,230,.14)',bottom:180,right:-260}}/>
    {confetti}
    {/* headline word-by-word */}
    <div style={{position:'absolute',top:64,left:56,right:56,minHeight:250,textAlign:'center',lineHeight:1.45}}>
      <div style={{fontSize:34,fontWeight:800,color:COBALT,letterSpacing:1,marginBottom:8}}>كيف يسرق هاتفك ساعتين؟</div>
      <div style={{fontSize:66,fontWeight:800,color:INK,lineHeight:1.45}}>
        {phrase.words.map((wd,i)=>{const on=t>=wd.at;const active=on&&(i===phrase.words.length-1||t<phrase.words[i+1].at);const k=clamp((t-wd.at)*6);return <span key={i} style={{opacity:on?1:0,color:active?'#b45309':INK,display:'inline-block',margin:'0 7px',transform:`translateY(${on?(1-k)*18:10}px) scale(${active?1.08:1})`,textShadow:active?'0 4px 0 rgba(245,158,11,.35)':'none'}}>{wd.w}</span>;})}
      </div>
    </div>
    {/* stage with camera */}
    <div style={{position:'absolute',top:330,left:0,width:1080,height:1040,transform:`translateX(${camX}px) scale(${camScale})`,transformOrigin:'50% 60%'}}>
      <Character t={t} frame={frame}/>
      {/* beat prop */}
      <div style={{position:'absolute',right:64,top:120,transform:`scale(${pop}) rotate(${Math.sin(t*2.6)*5}deg) translateY(${Math.sin(t*3.1)*12}px)`,textAlign:'center'}}>
        <div style={{width:250,height:250,borderRadius:64,background:'#fff',border:`7px solid ${beat[2]}`,boxShadow:`0 26px 0 ${beat[2]}33, 0 34px 60px rgba(31,36,48,.22)`,display:'flex',alignItems:'center',justifyContent:'center'}}>
          <BeatIcon size={148} color={beat[2]} strokeWidth={2.1}/>
        </div>
        <div style={{marginTop:18,display:'inline-block',background:beat[2],color:'#fff',fontSize:40,fontWeight:800,borderRadius:999,padding:'8px 30px',lineHeight:1.4}}>{beat[3]}</div>
      </div>
      {notifs}
      {t>=6.4&&t<8.26&&<div style={{position:'absolute',left:56,top:90,transform:`rotate(-7deg) scale(${spring({frame:(t-6.4)*fps,fps,config:{damping:9,stiffness:180}})})`,background:CORAL,color:'#fff',fontSize:92,fontWeight:800,borderRadius:36,padding:'10px 42px',boxShadow:'0 22px 0 rgba(31,36,48,.2)',lineHeight:1.4}}>ساعتين!</div>}
    </div>
    {/* dynamic reactive tracker */}
    <div style={{position:'absolute',left:56,right:56,bottom:52,background:'rgba(255,255,255,.92)',border:`5px solid ${INK}`,borderRadius:42,overflow:'hidden',padding:'26px 32px 20px',boxShadow:'0 24px 0 rgba(31,36,48,.14)'}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14}}>
        <span style={{fontSize:38,fontWeight:800,color:INK}}>٣ حركات توقفه الآن</span>
        <span dir="ltr" style={{display:hideCounter?'none':'inline',fontSize:32,fontWeight:800,color:COBALT,direction:'ltr',unicodeBidi:'isolate'}}>{(progress!==undefined?progress:STEPS.filter(s=>t>=s.done).length)}/3</span>
      </div>
      {STEPS.map((s,i)=>{const shown=progress!==undefined?true:t>=s.at;const active=progress!==undefined?i===progress:(shown&&t<s.done);const done=progress!==undefined?i<progress:t>=s.done;const k=progress!==undefined?1:spring({frame:Math.max(0,(t-s.at)*fps),fps,config:{damping:12,stiffness:160}});const ck=progress!==undefined?1:spring({frame:Math.max(0,(t-s.done)*fps),fps,config:{damping:8,stiffness:220}});
        return <div key={i} style={{display:'flex',alignItems:'center',gap:20,padding:'13px 18px',marginBottom:10,borderRadius:26,background:active?'#dbe7ff':done?'#dcf5e6':'#f3f4f6',border:`4px solid ${active?COBALT:done?GREEN:'#d1d5db'}`,opacity:shown?(done?0.82:1):0.32,transform:`translateX(${shown?(1-k)*-140:-60}px) scale(${active?1.025:1})`,direction:'rtl'}}>
          <div style={{width:64,height:64,flex:'0 0 64px',borderRadius:'50%',background:done?GREEN:active?COBALT:'#9ca3af',color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',fontSize:36,fontWeight:800,transform:`scale(${done?0.7+0.45*ck:1})`}}>{done?<Check size={42} strokeWidth={3.4}/>:i+1}</div>
          <div style={{textAlign:'right'}}>
            <div style={{fontSize:40,fontWeight:800,color:INK,lineHeight:1.4,textDecoration:done?'line-through':'none'}}>{shown?s.title:'؟؟؟'}</div>
            <div style={{fontSize:30,fontWeight:500,color:'#4b5563',lineHeight:1.4}}>{shown?s.sub:'تظهر عند ذكرها…'}</div>
          </div>
          {active&&<div style={{marginRight:'auto',width:22,height:22,borderRadius:'50%',background:CORAL,transform:`scale(${1+0.35*Math.sin(t*8)})`}}/>}
        </div>;})}
    </div>
  </AbsoluteFill>;
};
