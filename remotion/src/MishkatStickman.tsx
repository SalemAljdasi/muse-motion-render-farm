import React, {useEffect, useState} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, spring, staticFile, Img, delayRender, continueRender} from 'remotion';
import {Moon, Heart, BookOpen, Sparkles, ShieldCheck, Check, Clock} from 'lucide-react';

// assets/textures/editorial-grain.png + assets/icons/{clock,shield-check,sparkles,check}.svg via lucide-react
// Mishkat-Stickman-Black: dignified black thobe silhouette, serene, zero silly expressions,
// zero depiction of prophets/companions. Authentic voice: Sheikh Muhammad ibn Salih al-Uthaymeen.
// Citation on screen: Quran 2:152. Zero music.
const OBSIDIAN='#14161c', EMERALD='#0b6b4f', GOLD='#a97b12', IVORY='#f7efdd', PARCH='#efe3c8';
const clamp=(v:number,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ss=(t:number,a:number,b:number)=>{const x=clamp((t-a)/(b-a));return x*x*(3-2*x);};
const mix=(a:number,b:number,x:number)=>a+(b-a)*x;

type W={w:string;at:number};
const P=(until:number,arr:[string,number][]):{words:W[];until:number}=>({until,words:arr.map(([w,at])=>({w,at}))});
const PHRASES=[
 P(8.7,[['وأما',0.46],['ذكر',1.34],['القلب',1.6],['فهو',2.14],['استحضار',4.34],['الإنسان',4.78],['عظمة',5.2],['الله',7.14],['عز',7.34],['وجل',7.6]]),
 P(14.7,[['وأن',8.76],['يكون',9.0],['قلبه',9.6],['دائمًا',10.4],['مرتبطًا',11.6],['بالله',12.8],['سبحانه',13.4],['وتعالى',14.0]]),
 P(21.3,[['خوفًا',14.76],['ورجاءً',16.2],['وتوكلًا',17.6],['وقصدًا',19.0],['وغير',20.0],['ذلك',20.6]]),
 P(28.7,[['وهذا',21.42],['النوع',22.2],['من',23.0],['الذكر',23.4],['هو',24.4],['الذي',24.8],['تنبني',25.4],['عليه',26.4],['الأذكار',27.0],['كلها',27.8],['في',28.2],['الحقيقة',28.4]]),
 P(99,[['لأن',28.82],['الأذكار',29.6],['بدونه',30.6],['جوفاء',31.8],['ليس',32.8],['لها',33.4],['روح',34.15]]),
];
const STEPS=[
 {at:0.46,done:8.7,title:'استحضر عظمة الله بقلبك',sub:'ذكر القلب أولاً'},
 {at:8.76,done:21.3,title:'اربط قلبك بالله دائماً',sub:'خوفاً ورجاءً وتوكلاً'},
 {at:21.42,done:37.0,title:'اجعل ذكرك بروح حاضرة',sub:'لا أذكار جوفاء بلا روح'},
];
const BEATS:[number,any,string,string][]=[
 [0,Moon,EMERALD,'ذكر القلب'],[8.76,Heart,'#9a3412','قلب مرتبط'],[14.76,ShieldCheck,EMERALD,'خوف ورجاء'],
 [21.42,BookOpen,GOLD,'أساس الأذكار'],[28.82,Sparkles,GOLD,'روح الذكر'],[34.15,Clock,EMERALD,'دوام وحضور'],
];

const Character:React.FC<{t:number}>=({t})=>{
  // POLISH LOCK: head box stays left of floating icons (icon x>=766) at ALL t
  const x=mix(140,350,ss(t,0,1.6));
  const walk=1-ss(t,1.2,1.8);
  const bob=Math.sin(t*7)*6*walk+Math.sin(t*1.6)*3;
  const groundY=1010, hipY=groundY-330+bob, hipX=x;
  const sway=Math.sin(t*1.1)*4;
  const neckX=hipX+sway, neckY=hipY-250;
  const headX=neckX+sway*0.6, headY=neckY-100;
  const point=ss(t,8.76,9.4)*(1-ss(t,33.5,34.5));
  const dua=ss(t,34.15,35.2); // hands rise gently in dua at payoff
  const swing=Math.sin(t*7)*40*walk;
  const shL={x:neckX-52,y:neckY+34}, shR={x:neckX+52,y:neckY+34};
  const restL={x:shL.x-66,y:shL.y+190}, restR={x:shR.x+66,y:shR.y+190};
  const pointR={x:shR.x+230,y:shR.y-30+Math.sin(t*2.4)*10};
  const duaL={x:headX-78,y:headY+120}, duaR={x:headX+78,y:headY+120};
  const blend=(h:any,p:any,k:number)=>({x:mix(h.x,p.x,k),y:mix(h.y,p.y,k)});
  let handL={...restL}, handR={...restR};
  handR=blend(handR,pointR,point);
  handL=blend(handL,duaL,dua); handR=blend(handR,duaR,dua);
  const elbow=(s:any,h:any,dir:number)=>({x:(s.x+h.x)/2+dir*30,y:(s.y+h.y)/2+52});
  const eL=elbow(shL,handL,-1), eR=elbow(shR,handR,1);
  const beads=Array.from({length:9}).map((_,i)=>{const a=(i/8)*Math.PI*1.5+0.6+Math.sin(t*2+i)*0.05;return <circle key={i} cx={handL.x+Math.cos(a)*34} cy={handL.y+26+Math.sin(a)*44} r="10" fill={i%2?GOLD:EMERALD}/>;});
  const stars=Array.from({length:26}).map((_,i)=><circle key={i} cx={(i*167)%1060+10} cy={(i*89)%520+16} r={i%3===0?5:3} fill={GOLD} opacity={0.25+0.45*Math.abs(Math.sin(t*1.4+i))}/>);
  return <svg viewBox="0 0 1080 1400" style={{position:'absolute',inset:0,width:1080,height:1400,overflow:'visible'}}>
    {stars}
    {/* crescent */}
    <path d="M 150 60 a 74 74 0 1 0 52 128 a 58 58 0 1 1 -52 -128" fill={GOLD} opacity="0.9"/>
    {/* mosque skyline silhouette */}
    <g fill={OBSIDIAN} opacity="0.14">
      <rect x="0" y="930" width="1080" height="110"/>
      <path d="M 120 930 a 90 90 0 0 1 180 0 Z"/><rect x="196" y="806" width="10" height="60"/><circle cx="201" cy="796" r="12"/>
      <path d="M 760 930 a 110 110 0 0 1 220 0 Z"/><rect x="862" y="788" width="10" height="62"/><circle cx="867" cy="778" r="12"/>
      <rect x="60" y="800" width="26" height="140"/><path d="M 52 800 L 73 756 L 94 800 Z"/>
      <rect x="990" y="800" width="26" height="140"/><path d="M 982 800 L 1003 756 L 1024 800 Z"/>
    </g>
    <ellipse cx={hipX} cy={groundY+24} rx="170" ry="26" fill="rgba(20,22,28,.20)"/>
    {/* legs under thobe */}
    <path d={`M ${hipX-34} ${hipY+120} L ${hipX-58+swing*0.5} ${groundY}`} stroke={OBSIDIAN} strokeWidth="34" strokeLinecap="round"/>
    <path d={`M ${hipX+34} ${hipY+120} L ${hipX+58-swing*0.5} ${groundY}`} stroke={OBSIDIAN} strokeWidth="34" strokeLinecap="round"/>
    {/* thobe: dignified black robe silhouette */}
    <path d={`M ${neckX-78} ${neckY+6} Q ${neckX} ${neckY-34} ${neckX+78} ${neckY+6} L ${hipX+128} ${groundY-96} Q ${hipX} ${groundY-58} ${hipX-128} ${groundY-96} Z`} fill={OBSIDIAN}/>
    <path d={`M ${neckX} ${neckY+16} L ${hipX} ${groundY-92}`} stroke={GOLD} strokeWidth="7" strokeLinecap="round" opacity="0.85"/>
    {/* arms */}
    <path d={`M ${shL.x} ${shL.y} L ${eL.x} ${eL.y} L ${handL.x} ${handL.y}`} fill="none" stroke={OBSIDIAN} strokeWidth="38" strokeLinecap="round" strokeLinejoin="round"/>
    <path d={`M ${shR.x} ${shR.y} L ${eR.x} ${eR.y} L ${handR.x} ${handR.y}`} fill="none" stroke={OBSIDIAN} strokeWidth="38" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx={handL.x} cy={handL.y} r="22" fill="#c99b6d"/><circle cx={handR.x} cy={handR.y} r="22" fill="#c99b6d"/>
    {beads}
    {/* head: serene, white cap, gentle closed-eye calm */}
    <circle cx={headX} cy={headY} r="84" fill="#e8c39a" stroke={OBSIDIAN} strokeWidth="10"/>
    <path d={`M ${headX-86} ${headY-6} a 86 86 0 0 1 172 0 Z`} fill="#ffffff" stroke={OBSIDIAN} strokeWidth="8"/><path d={`M ${headX-86} ${headY-14} a 86 86 0 0 1 172 0`} fill="none" stroke={GOLD} strokeWidth="10"/>
    <path d={`M ${headX-52} ${headY+16} q 18 12 36 0`} fill="none" stroke={OBSIDIAN} strokeWidth="9" strokeLinecap="round"/>
    <path d={`M ${headX+16} ${headY+16} q 18 12 36 0`} fill="none" stroke={OBSIDIAN} strokeWidth="9" strokeLinecap="round"/>
    <path d={`M ${headX-24} ${headY+52} q 24 14 48 0`} fill="none" stroke={OBSIDIAN} strokeWidth="9" strokeLinecap="round"/>
    <path d={`M ${headX-58} ${headY+58} q 58 64 116 0 q -10 58 -58 62 q -48 -4 -58 -62`} fill={OBSIDIAN} opacity="0.92"/>
  </svg>;
};

export const MishkatStickman:React.FC=()=>{
  const frame=useCurrentFrame(); const {fps}=useVideoConfig(); const t=frame/fps;
  const [h]=useState(()=>delayRender('fonts'));
  useEffect(()=>{const fs=[new FontFace('Alexandria',`url(${staticFile('fonts/Alexandria-ExtraBold.ttf')})`,{weight:'800'}),
    new FontFace('Alexandria',`url(${staticFile('fonts/Alexandria-Medium.ttf')})`,{weight:'500'}),
    new FontFace('Amiri',`url(${staticFile('fonts/Amiri-Bold.ttf')})`,{weight:'700'})];
    Promise.all(fs.map(f=>f.load().then(x=>document.fonts.add(x)))).then(()=>continueRender(h)).catch(()=>continueRender(h));},[h]);
  const phrase=PHRASES.find(p=>t<p.until)||PHRASES[PHRASES.length-1];
  const beat=[...BEATS].reverse().find(b=>t>=b[0])||BEATS[0];
  const BeatIcon=beat[1]; const beatAge=t-beat[0];
  const pop=spring({frame:Math.max(0,beatAge*fps),fps,config:{damping:13,stiffness:150}});
  const camScale=1+0.03*Math.sin(t*0.55);
  const camX=Math.sin(t*0.45)*12;
  return <AbsoluteFill style={{background:`linear-gradient(168deg,${IVORY} 0%,${PARCH} 55%,#e6d7b4 100%)`,fontFamily:'Alexandria',direction:'rtl',overflow:'hidden'}}>
    <Img src={staticFile('textures/editorial-grain.png')} style={{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'cover',opacity:.14,mixBlendMode:'multiply'}}/>
    <div style={{position:'absolute',width:700,height:700,borderRadius:'50%',background:'rgba(11,107,79,.12)',top:-280,right:-200}}/>
    <div style={{position:'absolute',width:560,height:560,borderRadius:'50%',background:'rgba(169,123,18,.16)',bottom:260,left:-240}}/>
    {/* headline word-by-word + verified citation */}
    <div style={{position:'absolute',top:56,left:56,right:56,minHeight:270,textAlign:'center',lineHeight:1.45}}>
      <div style={{fontFamily:'Amiri',fontSize:52,fontWeight:700,color:EMERALD,lineHeight:1.45}}>﴿فَاذْكُرُونِي أَذْكُرْكُمْ﴾ <span style={{fontSize:34,color:GOLD}}>البقرة 152</span></div>
      <div style={{fontSize:62,fontWeight:800,color:OBSIDIAN,lineHeight:1.45,marginTop:10}}>
        {phrase.words.map((wd,i)=>{const on=t>=wd.at;const active=on&&(i===phrase.words.length-1||t<phrase.words[i+1].at);const k=clamp((t-wd.at)*6);
          return <span key={i} style={{opacity:on?1:0,color:active?GOLD:OBSIDIAN,display:'inline-block',margin:'0 7px',transform:`translateY(${on?(1-k)*16:10}px) scale(${active?1.07:1})`,textShadow:active?'0 4px 0 rgba(169,123,18,.30)':'none'}}>{wd.w}</span>;})}
      </div>
    </div>
    {/* stage */}
    <div style={{position:'absolute',top:340,left:0,width:1080,height:1040,transform:`translateX(${camX}px) scale(${camScale})`,transformOrigin:'50% 60%'}}>
      <Character t={t}/>
      <div style={{position:'absolute',right:64,top:110,transform:`scale(${pop}) rotate(${Math.sin(t*2)*4}deg) translateY(${Math.sin(t*2.6)*10}px)`,textAlign:'center'}}>
        <div style={{width:250,height:250,borderRadius:64,background:'#fffdf6',border:`7px solid ${beat[2]}`,boxShadow:`0 26px 0 ${beat[2]}33, 0 34px 60px rgba(20,22,28,.20)`,display:'flex',alignItems:'center',justifyContent:'center'}}>
          <BeatIcon size={148} color={beat[2]} strokeWidth={2}/>
        </div>
        <div style={{marginTop:18,display:'inline-block',background:beat[2],color:'#fff',fontSize:40,fontWeight:800,borderRadius:999,padding:'8px 30px',lineHeight:1.45}}>{beat[3]}</div>
      </div>
    </div>
    {/* live evolving checklist */}
    <div style={{position:'absolute',left:56,right:56,bottom:52,background:'rgba(255,253,246,.95)',border:`5px solid ${OBSIDIAN}`,borderRadius:42,overflow:'hidden',padding:'24px 32px 18px',boxShadow:'0 24px 0 rgba(20,22,28,.14)'}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:6}}>
        <span style={{fontSize:38,fontWeight:800,color:OBSIDIAN}}>٣ دروس لذكرٍ بقلب حاضر</span>
        <span dir="ltr" style={{fontSize:32,fontWeight:800,color:EMERALD,direction:'ltr',unicodeBidi:'isolate'}}>{STEPS.filter(s=>t>=s.done).length}/3</span>
      </div>
      <div style={{fontSize:27,fontWeight:500,color:'#5b5340',marginBottom:12,lineHeight:1.45}}>الشيخ محمد بن صالح العثيمين رحمه الله</div>
      {STEPS.map((s,i)=>{const shown=t>=s.at;const active=shown&&t<s.done;const done=t>=s.done;
        const k=spring({frame:Math.max(0,(t-s.at)*fps),fps,config:{damping:12,stiffness:160}});
        const ck=spring({frame:Math.max(0,(t-s.done)*fps),fps,config:{damping:8,stiffness:220}});
        return <div key={i} style={{display:'flex',alignItems:'center',gap:20,padding:'12px 18px',marginBottom:10,borderRadius:26,background:active?'#e2f0e8':done?'#f3e9cf':'#f1ead8',border:`4px solid ${active?EMERALD:done?GOLD:'#d8cba6'}`,opacity:shown?(done?0.85:1):0.32,transform:`translateX(${shown?(1-k)*-140:-60}px) scale(${active?1.025:1})`,direction:'rtl'}}>
          <div style={{width:64,height:64,flex:'0 0 64px',borderRadius:'50%',background:done?GOLD:active?EMERALD:'#a89a76',color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',fontSize:36,fontWeight:800,transform:`scale(${done?0.7+0.45*ck:1})`}}>{done?<Check size={42} strokeWidth={3.4}/>:i+1}</div>
          <div style={{textAlign:'right'}}>
            <div style={{fontSize:40,fontWeight:800,color:OBSIDIAN,lineHeight:1.45,textDecoration:done?'line-through':'none'}}>{shown?s.title:'؟؟؟'}</div>
            <div style={{fontSize:30,fontWeight:500,color:'#5b5340',lineHeight:1.45}}>{shown?s.sub:'يظهر عند ذكره…'}</div>
          </div>
          {active&&<div style={{marginRight:'auto',width:22,height:22,borderRadius:'50%',background:GOLD,transform:`scale(${1+0.35*Math.sin(t*8)})`}}/>}
        </div>;})}
      <div dir="ltr" style={{textAlign:'center',fontSize:28,fontWeight:800,color:EMERALD,lineHeight:1.45,direction:'ltr',unicodeBidi:'isolate'}}>@mishkat.aldhikr</div>
    </div>
  </AbsoluteFill>;
};
