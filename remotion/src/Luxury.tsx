import React from 'react';
import {AbsoluteFill,useCurrentFrame,useVideoConfig,spring,interpolate,staticFile,Img} from 'remotion';
// Praised privacy level: navy #07101d + turquoise #1ad1c5 + silver, glass 3D, living icons on word, word captions, zero static template.
const lines=['جهاز غريب داخل حسابك؟','راجع الأجهزة المسجلة','سجّل خروج الغريب فوراً','وغيّر كلمة المرور'];
export const Luxury:React.FC=()=>{
 const f=useCurrentFrame();const {fps}=useVideoConfig();const t=f/fps;
 const spr=(d:number)=>spring({frame:f-d,fps,config:{damping:14,stiffness:120,mass:0.8}});
 const card=spr(0),shield=spr(10),lock=spr(150),check=spr(240);
 const tilt=Math.sin(t*0.9)*3.5, tiltX=Math.cos(t*0.7)*2.5;
 const active=Math.min(3,Math.floor(t/3));
 return <AbsoluteFill style={{background:'radial-gradient(900px 700px at 50% 18%,#123a4d 0%,#07101d 55%,#040a13 100%)',fontFamily:'Alexandria',direction:'rtl',overflow:'hidden'}}>
 <style>{`@font-face{font-family:Alexandria;src:url(${staticFile('fonts/Alexandria-ExtraBold.ttf')});font-weight:800}@font-face{font-family:Alexandria;src:url(${staticFile('fonts/Alexandria-Medium.ttf')});font-weight:500}`}</style>
 {Array.from({length:42}).map((_,i)=><div key={i} style={{position:'absolute',left:(i*173)%1080,top:((i*311+f*(1+i%3))%1920),width:3+(i%3),height:3+(i%3),borderRadius:99,background:'#1ad1c5',opacity:.18+.25*Math.abs(Math.sin(t+i))}}/>)}
 <div style={{position:'absolute',inset:0,perspective:1400,display:'flex',alignItems:'center',justifyContent:'center'}}>
  <div style={{width:900,height:1420,borderRadius:64,transform:`translateY(${(1-card)*220}px) rotateY(${tilt}deg) rotateX(${tiltX}deg) scale(${.92+.08*card})`,background:'linear-gradient(150deg,rgba(255,255,255,.16),rgba(26,209,197,.07) 45%,rgba(255,255,255,.03))',border:'2px solid rgba(26,209,197,.65)',boxShadow:'0 60px 140px rgba(0,0,0,.65),inset 0 2px 0 rgba(255,255,255,.5),0 0 90px rgba(26,209,197,.25)',backdropFilter:'blur(18px)',padding:'70px 64px',boxSizing:'border-box',position:'relative'}}>
   <div style={{position:'absolute',top:0,left:`${-30+((f*2)%160)}%`,width:220,height:'100%',background:'linear-gradient(100deg,transparent,rgba(255,255,255,.16),transparent)',transform:'skewX(-18deg)'}}/>
   <div style={{display:'flex',justifyContent:'center',gap:36,transformStyle:'preserve-3d'}}>
     <Img src={staticFile('icons/shield.svg')} style={{width:230,height:230,transform:`translateZ(90px) scale(${shield*(1+.05*Math.sin(t*3))}) rotateY(${Math.sin(t*1.4)*16}deg)`,filter:'invert(1) brightness(1.6) drop-shadow(0 28px 34px rgba(26,209,197,.8))'}}/>
     <Img src={staticFile('icons/lock.svg')} style={{width:190,height:190,marginTop:24,transform:`translateZ(70px) scale(${lock}) rotateY(${Math.cos(t*1.2)*14}deg)`,filter:'invert(1) brightness(1.6) drop-shadow(0 24px 30px rgba(255,255,255,.5))'}}/>
   </div>
   <div style={{textAlign:'center',color:'#fff',fontSize:82,fontWeight:800,lineHeight:1.25,marginTop:36,textShadow:'0 10px 34px rgba(0,0,0,.6)'}}>حمايـــــة حسابك</div>
   <div style={{marginTop:64,display:'flex',flexDirection:'column',gap:30}}>
   {lines.map((line,i)=>{const k=spr(i*90+20);const on=i===active;return <div key={i} style={{display:'flex',alignItems:'center',gap:24,opacity:.75+.25*k,transform:`translateX(${(1-k)*-90}px) scale(${on?1.04:1})`,background:on?'rgba(26,209,197,.18)':'rgba(255,255,255,.06)',border:`2px solid ${on?'#1ad1c5':'rgba(255,255,255,.16)'}`,borderRadius:34,padding:'30px 34px',boxShadow:on?'0 22px 54px rgba(26,209,197,.28)':'none'}}>
     <div style={{width:58,height:58,borderRadius:99,background:on?'#1ad1c5':'rgba(255,255,255,.18)',color:'#07101d',display:'flex',alignItems:'center',justifyContent:'center',fontSize:34,fontWeight:800,flexShrink:0}}>{i<active||(i===3&&check>.6)?'✓':i+1}</div>
     <div style={{color:'#fff',fontSize:56,fontWeight:on?800:500,lineHeight:1.3}}>{line}</div></div>})}
   </div>
   <div style={{position:'absolute',bottom:58,left:64,right:64,height:14,borderRadius:99,background:'rgba(255,255,255,.16)',overflow:'hidden'}}><div style={{height:'100%',width:`${f/360*100}%`,background:'linear-gradient(90deg,#1ad1c5,#fff)',borderRadius:99}}/></div>
  </div>
 </div>
 </AbsoluteFill>};
