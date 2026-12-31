import React from 'react';
import {AbsoluteFill,useCurrentFrame,useVideoConfig,spring,staticFile} from 'remotion';
import {Shield3D,Lock3D,Finger3D,Eye3D} from './Icons';
const models={
 shield:{title:'درع الحماية',sub:'حمايـــــة حسابك',accent:'#1ad1c5',bg:'#07101d',Icon:Shield3D,steps:['راجع الأجهزة المسجلة','سجّل خروج الغريب','فعّل التحقق بخطوتين']},
 lock:{title:'قفل كلمة المرور',sub:'كلمة مرور قوية',accent:'#f6c453',bg:'#171106',Icon:Lock3D,steps:['كلمة طويلة وفريدة','لا تكررها في حسابين','احفظها في مدير كلمات']},
 finger:{title:'بصمة الدخول',sub:'دخول آمن ببصمتك',accent:'#8b7cff',bg:'#0d0a24',Icon:Finger3D,steps:['فعّل البصمة','اربطها بالحساب','لا تشارك رموزك']},
 eye:{title:'عين المراقبة',sub:'رابط يطلب كلمة مرورك؟',accent:'#ff5d73',bg:'#1c0710',Icon:Eye3D,steps:['لا تضغط الرابط','تحقق من العنوان','ادخل من التطبيق الرسمي']},
} as const;
export type ModelKey=keyof typeof models;
export const Model:React.FC<{model:ModelKey}>=({model})=>{
 const m=models[model];const f=useCurrentFrame();const {fps}=useVideoConfig();const t=f/fps;
 const spr=(d:number)=>spring({frame:f-d,fps,config:{damping:13,stiffness:115,mass:.85}});
 const icon=spr(8),card=spr(0);const active=Math.min(2,Math.floor(t/2.6));
 return <AbsoluteFill style={{background:`radial-gradient(920px 760px at 50% 16%,${m.accent}33 0%,${m.bg} 58%,#03070d 100%)`,fontFamily:'Alexandria',direction:'rtl',overflow:'hidden'}}>
 <style>{`@font-face{font-family:Alexandria;src:url(${staticFile('fonts/Alexandria-ExtraBold.ttf')});font-weight:800}@font-face{font-family:Alexandria;src:url(${staticFile('fonts/Alexandria-Medium.ttf')});font-weight:500}`}</style>
 {Array.from({length:54}).map((_,i)=><div key={i} style={{position:'absolute',left:(i*167)%1080,top:((i*293+f*(1+i%3))%1920),width:3+(i%4),height:3+(i%4),borderRadius:99,background:m.accent,opacity:.15+.3*Math.abs(Math.sin(t+i))}}/>)}
 <div style={{position:'absolute',inset:0,perspective:1500,display:'flex',alignItems:'center',justifyContent:'center'}}>
 <div style={{width:920,height:1500,borderRadius:68,transform:`translateY(${(1-card)*240}px) rotateY(${Math.sin(t*.85)*4}deg) rotateX(${Math.cos(t*.65)*2.6}deg) scale(${.92+.08*card})`,background:'linear-gradient(150deg,rgba(255,255,255,.17),rgba(255,255,255,.05) 48%,rgba(255,255,255,.02))',border:`2px solid ${m.accent}aa`,boxShadow:`0 64px 150px rgba(0,0,0,.68),inset 0 2px 0 rgba(255,255,255,.55),0 0 100px ${m.accent}44`,padding:'64px',boxSizing:'border-box',position:'relative',overflow:'hidden'}}>
 <div style={{position:'absolute',top:0,left:`${-35+((f*2.2)%175)}%`,width:230,height:'100%',background:'linear-gradient(100deg,transparent,rgba(255,255,255,.17),transparent)',transform:'skewX(-18deg)'}}/>
 <div style={{width:520,height:520,margin:'0 auto',transformStyle:'preserve-3d',transform:`translateZ(110px) scale(${icon*(1+.045*Math.sin(t*3))}) rotateY(${Math.sin(t*1.35)*18}deg) rotateX(${Math.cos(t*1.1)*7}deg)`,filter:`drop-shadow(0 38px 44px ${m.accent}88)`}}><m.Icon/></div>
 <div style={{textAlign:'center',color:'#fff',fontSize:86,fontWeight:800,lineHeight:1.2,marginTop:18,textShadow:'0 12px 36px rgba(0,0,0,.65)'}}>{m.sub}</div>
 <div style={{textAlign:'center',color:m.accent,fontSize:42,fontWeight:800,marginTop:14}}>{m.title}</div>
 <div style={{marginTop:58,display:'flex',flexDirection:'column',gap:28}}>{m.steps.map((s,i)=>{const k=spr(i*78+24),on=i===active;return <div key={s} style={{display:'flex',alignItems:'center',gap:24,transform:`translateX(${(1-k)*-110}px) scale(${on?1.045:1})`,opacity:.72+.28*k,background:on?`${m.accent}2e`:'rgba(255,255,255,.06)',border:`2px solid ${on?m.accent:'rgba(255,255,255,.17)'}`,borderRadius:36,padding:'30px 34px',boxShadow:on?`0 24px 58px ${m.accent}44`:'none'}}><div style={{width:60,height:60,borderRadius:99,background:on?m.accent:'rgba(255,255,255,.18)',color:'#07101d',display:'flex',alignItems:'center',justifyContent:'center',fontSize:34,fontWeight:800,flexShrink:0}}>{i<active?'✓':i+1}</div><div style={{color:'#fff',fontSize:57,fontWeight:on?800:500,lineHeight:1.3}}>{s}</div></div>})}</div>
 <div style={{position:'absolute',bottom:56,left:64,right:64,height:14,borderRadius:99,background:'rgba(255,255,255,.16)',overflow:'hidden'}}><div style={{height:'100%',width:`${f/240*100}%`,background:`linear-gradient(90deg,${m.accent},#fff)`,borderRadius:99}}/></div>
 </div></div></AbsoluteFill>};
export const ShieldModel=()=><Model model="shield"/>;export const LockModel=()=><Model model="lock"/>;export const FingerModel=()=><Model model="finger"/>;export const EyeModel=()=><Model model="eye"/>;
