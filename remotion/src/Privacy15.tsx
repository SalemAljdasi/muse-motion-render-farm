import React,{useEffect,useState} from 'react';
import {AbsoluteFill,useCurrentFrame,useVideoConfig,spring,staticFile,delayRender,continueRender} from 'remotion';
import {Shield3D,Lock3D,Finger3D,Eye3D} from './Icons';
const scenes=[
 {Icon:Shield3D,title:'خصوصيتك خط أحمر',line:'راجع صلاحيات التطبيقات',accent:'#1ad1c5'},
 {Icon:Lock3D,title:'اقفل حسابك',line:'كلمة مرور قوية وفريدة',accent:'#f6c453'},
 {Icon:Finger3D,title:'فعّل البصمة',line:'والتحقق بخطوتين دائماً',accent:'#8b7cff'},
 {Icon:Eye3D,title:'لا تشارك رموزك',line:'ولا تضغط رابطاً مجهولاً',accent:'#ff5d73'},
];
export const Privacy15:React.FC=()=>{
 const [handle]=useState(()=>delayRender('fonts'));
 useEffect(()=>{const faces=[800,500].map(w=>new FontFace('Alexandria',`url(${staticFile(w===800?'fonts/Alexandria-ExtraBold.ttf':'fonts/Alexandria-Medium.ttf')})`,{weight:String(w)}));Promise.all(faces.map(f=>f.load().then(x=>document.fonts.add(x)))).then(()=>continueRender(handle)).catch(()=>continueRender(handle));},[handle]);
 const f=useCurrentFrame();const {fps}=useVideoConfig();const t=f/fps;const idx=Math.min(3,Math.floor(t/3.75));const s=scenes[idx];const local=f-idx*112.5;
 const spr=(d:number)=>spring({frame:local-d,fps,config:{damping:13,stiffness:115,mass:.85}});const icon=spr(4),text=spr(18);
 return <AbsoluteFill style={{background:`radial-gradient(920px 760px at 50% 16%,${s.accent}33,#07101d 58%,#03070d)`,fontFamily:'Alexandria',direction:'rtl',overflow:'hidden'}}>
 {Array.from({length:60}).map((_,i)=><div key={i} style={{position:'absolute',left:(i*167)%1080,top:((i*293+f*(1+i%3))%1920),width:3+(i%4),height:3+(i%4),borderRadius:99,background:s.accent,opacity:.15+.3*Math.abs(Math.sin(t+i))}}/>)}
 <div style={{position:'absolute',inset:0,perspective:1500,display:'flex',alignItems:'center',justifyContent:'center'}}>
 <div style={{width:920,height:1500,borderRadius:68,transform:`rotateY(${Math.sin(t*.8)*4}deg) rotateX(${Math.cos(t*.6)*2.5}deg)`,background:'linear-gradient(150deg,rgba(255,255,255,.17),rgba(255,255,255,.04))',border:`2px solid ${s.accent}aa`,boxShadow:`0 64px 150px rgba(0,0,0,.68),inset 0 2px 0 rgba(255,255,255,.55),0 0 100px ${s.accent}44`,padding:64,boxSizing:'border-box',position:'relative',overflow:'hidden'}}>
 <div style={{position:'absolute',top:0,left:`${-35+((f*2.2)%175)}%`,width:230,height:'100%',background:'linear-gradient(100deg,transparent,rgba(255,255,255,.17),transparent)',transform:'skewX(-18deg)'}}/>
 <div style={{display:'flex',gap:16,justifyContent:'center'}}>{scenes.map((x,i)=><div key={i} style={{width:i===idx?92:34,height:14,borderRadius:99,background:i===idx?s.accent:'rgba(255,255,255,.22)'}}/>)}</div>
 <div style={{width:500,height:500,margin:'54px auto 0',transform:`translateZ(110px) scale(${Math.max(.82,icon)*(1+.045*Math.sin(t*3))}) rotateY(${Math.sin(t*1.35)*18}deg) rotateX(${Math.cos(t*1.1)*7}deg)`,filter:`drop-shadow(0 38px 44px ${s.accent}88)`}}><s.Icon/></div>
 <div style={{textAlign:'center',color:'#fff',fontSize:92,fontWeight:800,lineHeight:1.2,marginTop:34,opacity:Math.max(.9,text),transform:`translateY(${(1-text)*70}px)`,textShadow:'0 12px 36px rgba(0,0,0,.65)'}}>{s.title}</div>
 <div style={{textAlign:'center',color:s.accent,fontSize:58,fontWeight:800,lineHeight:1.35,marginTop:58,opacity:Math.max(.9,text)}}>{s.line}</div>
 <div style={{position:'absolute',bottom:56,left:64,right:64,height:14,borderRadius:99,background:'rgba(255,255,255,.16)',overflow:'hidden'}}><div style={{height:'100%',width:`${f/450*100}%`,background:`linear-gradient(90deg,${s.accent},#fff)`}}/></div>
 </div></div></AbsoluteFill>};
