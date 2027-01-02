import React from "react";
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {torn} from "../../vendor/dayword-paper-collage-skill/template/src/components/Paper";
import springs from "./springs.json";
import wordsData from "../words.json";
import mapPaths from "./mapPaths.json";
type Word={w:string;start:number;end:number};
const WORDS=wordsData as Word[]; const FPS=30;
// Al Jazeera-grade investigative palette: deep ink navy, teal sea, gold signal, red evidence
const INK="#0a1620",CREAM="#f4ecd8",RED="#e0342b",GOLD="#e8b84b",TEAL="#1b7f74",NAVY="#0d2233",SEA="#10394d";
const springAt=(n:"pop"|"soft"|"stamp",t:number,s:number)=>{const f=(springs as any)[n].frames as number[];const i=Math.floor((t-s)*FPS);return i<0?0:i>=f.length?1:f[i];};
const clamp01=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(t:number,a:number,b:number)=>clamp01((t-a)/(b-a));
const PHRASES:{text:string;start:number;end:number}[]=[];
for(let i=0;i<WORDS.length;i+=5){const g=WORDS.slice(i,i+5);PHRASES.push({text:g.map(x=>x.w).join(" "),start:g[0].start,end:g[g.length-1].end+0.25});}
const fontCss=`@font-face{font-family:KEY;src:url(${staticFile("fonts/KEY.ttf")})}@font-face{font-family:CAP;src:url(${staticFile("fonts/CAP.ttf")})}`;
// real GeoJSON projection lon30..65 lat10..42
const P=(lon:number,lat:number)=>({x:(lon-30)/35*1080,y:330+(38-lat)/30*1250});

const Pin:React.FC<{t:number;start:number;until?:number;lon:number;lat:number;label?:string;color?:string;side?:1|-1}> =({t,start,until=99,lon,lat,label,color=RED,side=1})=>{
 if(t<start||t>until)return null; const s=springAt("stamp",t,start); const p=P(lon,lat);
 const pulse=((t-start)%1.6)/1.6;
 return <div style={{position:"absolute",left:p.x,top:p.y,zIndex:34,opacity:clamp01(s*2)}}>
  <div style={{position:"absolute",left:-46,top:-46,width:92,height:92,borderRadius:"50%",border:`3px solid ${color}`,opacity:.55*(1-pulse),transform:`scale(${.45+pulse*.9})`}}/>
  <div style={{position:"absolute",left:-7,top:-7,width:14,height:14,borderRadius:"50%",background:"#fff",boxShadow:`0 0 0 5px ${color},0 0 26px ${color}`}}/>
  <div style={{position:"absolute",left:-22,top:-118,transform:`translateX(-50%) scale(${2.2-1.2*s})`,filter:"drop-shadow(10px 16px 10px rgba(0,0,0,.55))"}}>
   <div style={{width:44,height:44,borderRadius:"50%",background:`radial-gradient(circle at 32% 28%,#ffffffcc,${color} 52%,#00000055 115%)`,border:"3px solid rgba(0,0,0,.45)",margin:"0 auto"}}/>
   <div style={{width:5,height:66,background:"linear-gradient(#e8e8e8,#8a8a8a)",margin:"-3px auto 0",transform:"rotate(7deg)"}}/>
  </div>
  {label&&<div dir="rtl" style={{position:"absolute",top:-34,left:side*26,transform:side===1?"translateX(0)":"translateX(-100%)",fontFamily:"CAP",fontSize:32,color:"#fff",background:"rgba(8,20,30,.92)",border:`2px solid ${color}`,padding:"1px 18px 8px",borderRadius:12,whiteSpace:"nowrap",boxShadow:"8px 10px 18px rgba(0,0,0,.5)"}}>{label}</div>}
 </div>;};

const StringLine:React.FC<{t:number;start:number;dur?:number;a:[number,number];b:[number,number];sag?:number;color?:string}> =({t,start,dur=1.2,a,b,sag=90,color=RED})=>{
 const p=ease(t,start,start+dur); if(p<=0)return null; const A=P(a[0],a[1]),B=P(b[0],b[1]);
 const mx=(A.x+B.x)/2,my=(A.y+B.y)/2+sag;
 return <svg style={{position:"absolute",inset:0,zIndex:28}} width={1080} height={1920}>
  <path d={`M${A.x},${A.y} Q${mx},${my} ${B.x},${B.y}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round"
   pathLength={100} strokeDasharray={100} strokeDashoffset={100-100*p} style={{filter:"drop-shadow(6px 10px 6px rgba(0,0,0,.55))"}}/>
  <path d={`M${A.x},${A.y} Q${mx},${my} ${B.x},${B.y}`} fill="none" stroke="#ffffff88" strokeWidth={2} strokeLinecap="round"
   pathLength={100} strokeDasharray={100} strokeDashoffset={100-100*p}/>
  {p>=1&&<path d={`M${A.x},${A.y} Q${mx},${my} ${B.x},${B.y}`} fill="none" stroke="#ffd98a" strokeWidth={4} strokeLinecap="round" strokeDasharray="1.5 4" strokeDashoffset={-((t*14)%5.5)} pathLength={100}/>}
  {p>0.92&&<g transform={`translate(${B.x},${B.y}) rotate(${Math.atan2(B.y-my,B.x-mx)*180/Math.PI})`}><path d="M0,0 L-30,-13 L-22,0 L-30,13 Z" fill={color} stroke="#fff3" strokeWidth={2}/></g>}
 </svg>;};

// Semantic evidence photo: image only, no caption label of any kind
const Photo:React.FC<{t:number;start:number;until:number;src:string;x:number;y:number;w:number;rotate:number}> =({t,start,until,src,x,y,w,rotate})=>{
 if(t<start-0.05||t>until)return null; const s=springAt("soft",t,start); const out=1-ease(t,until-0.35,until);
 const drift=Math.sin((t-start)*0.7)*7; const ken=1+ease(t,start,until)*0.07;
 return <div style={{position:"absolute",left:x,top:y+drift,width:w,zIndex:26,opacity:out,
  transform:`perspective(1100px) translate(-50%,-50%) rotateY(${-7+(1-s)*26}deg) rotate(${rotate+(1-s)*-10}deg) scale(${Math.max(.001,s)})`,
  background:"#f6efdc",padding:16,boxShadow:"38px 52px 60px rgba(0,0,0,.65)",clipPath:torn("bottom",4)}}>
  <div style={{overflow:"hidden",border:`3px solid ${GOLD}`}}>
   <Img src={staticFile(src)} style={{width:"100%",height:w*1.02,objectFit:"cover",display:"block",transform:`scale(${ken})`,filter:"contrast(1.12) saturate(1.08)"}}/>
  </div>
  <div style={{position:"absolute",top:-18,left:"50%",width:40,height:40,borderRadius:"50%",transform:"translateX(-50%)",background:`radial-gradient(circle at 32% 28%,#ffffffcc,${RED} 52%,#00000055 115%)`,border:"3px solid rgba(0,0,0,.45)",boxShadow:"6px 10px 14px rgba(0,0,0,.55)"}}/>
 </div>;};

const Stamp:React.FC<{t:number;start:number;until:number;text:string;x:number;y:number;color?:string;size?:number}> =({t,start,until,text,x,y,color=RED,size=84})=>{
 if(t<start||t>until)return null; const s=springAt("stamp",t,start);
 return <div dir="rtl" style={{position:"absolute",left:x,top:y,zIndex:42,transform:`translate(-50%,-50%) rotate(-8deg) scale(${2.3-1.3*s})`,
  fontFamily:"KEY",fontSize:size,color,border:`7px solid ${color}`,borderRadius:16,padding:"2px 34px 14px",whiteSpace:"nowrap",
  opacity:.96*clamp01(s*2),background:"rgba(8,20,30,.55)",boxShadow:"14px 18px 30px rgba(0,0,0,.55)",textShadow:"3px 4px 0 rgba(0,0,0,.6)"}}>{text}</div>;};

const Headline:React.FC<{t:number;start:number;until:number;children:React.ReactNode}> =({t,start,until,children})=>{
 if(t<start||t>until)return null; const s=springAt("soft",t,start); const out=1-ease(t,until-0.3,until);
 return <div dir="rtl" style={{position:"absolute",top:132,left:60,right:60,zIndex:46,textAlign:"center",opacity:out,transform:`translateY(${(1-s)*56}px)`}}>
  <div style={{fontFamily:"KEY",fontSize:70,lineHeight:1.35,color:CREAM,textShadow:"0 6px 26px rgba(0,0,0,.75)"}}>{children}</div>
  <div style={{width:190,height:7,background:`linear-gradient(90deg,transparent,${GOLD},transparent)`,margin:"14px auto 0",borderRadius:4,transform:`scaleX(${s})`}}/>
 </div>;};

// Counter in a glass data chip: number and unit side by side, never overlapping
const Counter:React.FC<{t:number;start:number;until:number;to:number;unit:string;x:number;y:number}> =({t,start,until,to,unit,x,y})=>{
 if(t<start||t>until)return null; const p=ease(t,start,start+1.6); const v=Math.round(to*(1-Math.pow(1-p,3))); const s=springAt("pop",t,start);
 return <div style={{position:"absolute",left:x,top:y,zIndex:44,transform:`translate(-50%,-50%) scale(${.7+.3*s})`,
  display:"flex",alignItems:"center",gap:22,direction:"rtl",background:"rgba(8,22,34,.88)",border:`3px solid ${GOLD}`,borderRadius:26,
  padding:"18px 38px 26px",boxShadow:"22px 30px 50px rgba(0,0,0,.65)",backdropFilter:"blur(6px)"}}>
  <div dir="ltr" style={{fontFamily:"KEY",fontSize:150,lineHeight:1,color:GOLD,textShadow:"0 8px 30px rgba(232,184,75,.45)"}}>{v}</div>
  <div dir="rtl" style={{fontFamily:"KEY",fontSize:62,lineHeight:1.3,color:CREAM,whiteSpace:"nowrap"}}>{unit}</div>
 </div>;};

const PageSweep:React.FC<{t:number;at:number}> =({t,at})=>{const p=ease(t,at-0.3,at+0.3); if(p<=0||p>=1)return null;
 return <div style={{position:"absolute",top:-80,bottom:-80,width:1250,left:-1300+p*2450,zIndex:52,background:"linear-gradient(100deg,#132c40,#1d4258)",clipPath:torn("top",Math.round(at*10)),transform:`rotate(${-4+p*8}deg)`,boxShadow:"-40px 0 70px rgba(0,0,0,.7)"}}/>;};

export const Investigative:React.FC=()=>{
 const frame=useCurrentFrame(); const {fps}=useVideoConfig(); const t=frame/fps;
 const beats=[0,8.34,15.46,21.72,31.04]; const bi=Math.max(0,beats.filter(b=>t>=b).length-1);
 const local=t-beats[bi];
 const cam=interpolate(local,[0,7],[1.0,1.05],{extrapolateRight:"clamp"});
 const focus=[[40,-10],[-30,20],[30,30],[-50,-30],[0,0]][bi];
 const camX=interpolate(local,[0,7],[0,focus[0]],{extrapolateRight:"clamp"})+Math.sin(t*0.3)*10;
 const camY=interpolate(local,[0,7],[0,focus[1]],{extrapolateRight:"clamp"})+Math.cos(t*0.26)*7;
 const phrase=PHRASES.find(p=>t>=p.start&&t<p.end)||PHRASES[PHRASES.length-1];
 const capIn=phrase?springAt("pop",t,phrase.start):1;
 const paths=mapPaths as Record<string,string>;
 const land=(n:string)=>n==="Yemen"?"#d9a83c":n==="Iran"?"#b45a44":n==="Saudi Arabia"?"#c9b183":"#a8946c";
 return <AbsoluteFill style={{background:`radial-gradient(120% 90% at 50% 30%,#17374e 0%,${NAVY} 55%,${INK} 100%)`,overflow:"hidden"}}>
  <style>{fontCss}</style>
  {/* ambient depth: blurred evidence cards far behind */}
  <div style={{position:"absolute",inset:-120,transform:`scale(1.06) translate(${-camX*.35}px,${-camY*.35}px)`,filter:"blur(3px)",opacity:.5}}>
   <div style={{position:"absolute",left:60,top:420,width:330,height:440,background:"#24455c",transform:"rotate(-9deg)",boxShadow:"30px 40px 60px rgba(0,0,0,.6)"}}/>
   <div style={{position:"absolute",right:40,top:980,width:300,height:420,background:"#1d3a4f",transform:"rotate(8deg)",boxShadow:"30px 40px 60px rgba(0,0,0,.6)"}}/>
   <div style={{position:"absolute",left:120,bottom:260,width:380,height:300,background:"#16303f",transform:"rotate(5deg)"}}/>
  </div>
  <div style={{position:"absolute",inset:-36,transform:`scale(${cam}) translate(${camX}px,${camY}px)`}}>
   {/* raised 3D map slab: extrusion layers + sea + land + graticule */}
   <div style={{position:"absolute",left:46,right:46,top:308,height:1304,background:"#06121c",borderRadius:26,transform:"translate(26px,34px)",opacity:.85}}/>
   <div style={{position:"absolute",left:46,right:46,top:308,height:1304,background:"#0a1e2e",borderRadius:26,transform:"translate(13px,17px)"}}/>
   <div style={{position:"absolute",left:46,right:46,top:308,height:1304,borderRadius:26,overflow:"hidden",
    background:`linear-gradient(160deg,#16425e 0%,${SEA} 45%,#0b2a3d 100%)`,border:`3px solid rgba(232,184,75,.55)`,
    boxShadow:"inset 0 0 120px rgba(0,0,0,.55), 0 40px 80px rgba(0,0,0,.6)"}}>
    <svg width={988} height={1304} style={{position:"absolute",inset:0}}>
     {Array.from({length:9}).map((_,i)=><line key={"v"+i} x1={i*124} y1={0} x2={i*124} y2={1304} stroke="rgba(255,255,255,.07)" strokeWidth={2}/>)}
     {Array.from({length:11}).map((_,i)=><line key={"h"+i} x1={0} y1={i*132} x2={988} y2={i*132} stroke="rgba(255,255,255,.07)" strokeWidth={2}/>)}
    </svg>
    <div style={{position:"absolute",inset:0,background:"linear-gradient(115deg,rgba(255,255,255,.14) 0%,transparent 34%)"}}/>
   </div>
   {/* extruded land: dark offset copies under lit top face */}
   {[16,10,5].map(d=><svg key={d} style={{position:"absolute",left:d*.7,top:330+d,zIndex:11,opacity:.9}} width={1080} height={1250} viewBox="0 0 1080 1250">
    {Object.entries(paths).map(([n,dd])=><path key={n} d={dd} fill="#241a0c" stroke="#241a0c" strokeWidth={3}/>)}
   </svg>)}
   <svg style={{position:"absolute",left:0,top:330,zIndex:12,filter:"drop-shadow(0 14px 18px rgba(0,0,0,.5))"}} width={1080} height={1250} viewBox="0 0 1080 1250">
    {Object.entries(paths).map(([n,dd])=><path key={n} d={dd} fill={land(n)} stroke="#3d2f16" strokeWidth={2.5}/>)}
    {Object.entries(paths).filter(([n])=>n==="Yemen"||n==="Iran").map(([n,dd])=><path key={"g"+n} d={dd} fill="none" stroke={GOLD} strokeWidth={4} opacity={.85}/>)}
   </svg>
   {/* scene 1: mines */}
   <Photo t={t} start={0.1} until={8.5} src="img/mine.jpg" x={305} y={1130} w={470} rotate={-4}/>
   <Counter t={t} start={0.1} until={8.5} to={26} unit="لغماً" x={760} y={700}/>
   <Pin t={t} start={4.92} until={8.5} lon={42.8} lat={13.5} label="جنوب البحر الأحمر" side={1}/>
   <Stamp t={t} start={2.92} until={8.5} text="يقول التحالف" x={770} y={985} size={70}/>
   <Stamp t={t} start={6.88} until={8.5} text="ينفون" x={770} y={1205} color={TEAL} size={92}/>
   <Headline t={t} start={0.1} until={8.5}>من يملك البحر الأحمر؟</Headline>
   {/* scene 2: runway */}
   <Photo t={t} start={8.5} until={15.6} src="img/runway.jpg" x={305} y={1130} w={470} rotate={4}/>
   <Pin t={t} start={11.8} until={15.6} lon={44.2} lat={15.35} label="صنعاء" side={1}/>
   <Pin t={t} start={14.18} until={15.6} lon={43.3} lat={12.6} label="باب المندب" color={GOLD} side={-1}/>
   <StringLine t={t} start={12.72} a={[44.2,15.35]} b={[43.3,12.6]} sag={60}/>
   <Stamp t={t} start={13.76} until={15.6} text="حظر بحري" x={790} y={1050} size={86}/>
   <Headline t={t} start={8.5} until={15.6}>بدأ الانجراف في يوليو</Headline>
   {/* scene 3: ports + tanker */}
   <Photo t={t} start={15.6} until={21.9} src="img/tanker.jpg" x={305} y={1150} w={470} rotate={-3}/>
   <Pin t={t} start={17.08} until={21.9} lon={39.2} lat={21.5} label="جدة" side={-1}/>
   <Pin t={t} start={17.2} until={21.9} lon={38.0} lat={24.0} label="ينبع" side={-1}/>
   <Pin t={t} start={17.32} until={21.9} lon={39.0} lat={22.8} label="رابغ" side={1}/>
   <Pin t={t} start={17.44} until={21.9} lon={35.5} lat={27.9} label="نيوم" side={1}/>
   <Pin t={t} start={17.56} until={21.9} lon={42.5} lat={16.9} label="جازان" side={1}/>
   <StringLine t={t} start={18.08} dur={1.6} a={[43.3,12.6]} b={[39.2,21.5]} sag={-70} color={GOLD}/>
   <Counter t={t} start={17.08} until={21.9} to={7} unit="موانئ" x={775} y={680}/>
   <Stamp t={t} start={20.66} until={21.9} text="مقذوف مجهول ؟" x={780} y={1080} size={74}/>
   <Headline t={t} start={15.6} until={21.9}>سبعة موانئ… وناقلة مصابة</Headline>
   {/* scene 4: Hormuz */}
   <Photo t={t} start={21.9} until={31.2} src="img/strait.jpg" x={305} y={1150} w={470} rotate={4}/>
   <Pin t={t} start={25.88} until={31.2} lon={53.5} lat={32.2} label="إيران" side={-1}/>
   <Pin t={t} start={27.84} until={31.2} lon={56.3} lat={26.6} label="هرمز" color={GOLD} side={1}/>
   <StringLine t={t} start={26.34} a={[53.5,32.2]} b={[56.3,26.6]} sag={70}/>
   <Stamp t={t} start={29.34} until={31.2} text="خُمس نفط العالم" x={775} y={1010} color={GOLD} size={78}/>
   <Headline t={t} start={21.9} until={31.2}>واتسعت الخريطة إلى هرمز</Headline>
   {/* scene 5: finale */}
   <Pin t={t} start={32.0} lon={43.3} lat={12.6} label="باب المندب" color={GOLD} side={-1}/>
   <Pin t={t} start={32.2} lon={56.3} lat={26.6} label="هرمز" color={GOLD} side={1}/>
   <Pin t={t} start={34.28} lon={44.0} lat={15.0} label="اليمن" side={1}/>
   <StringLine t={t} start={32.0} dur={2.2} a={[43.3,12.6]} b={[56.3,26.6]} sag={150}/>
   <Counter t={t} start={32.62} until={39.9} to={22} unit="مليون يمني" x={540} y={720}/>
   <Stamp t={t} start={37.4} until={99} text="من يوقف الانجراف؟" x={540} y={1300} size={94}/>
   <Headline t={t} start={31.2} until={99}>بين المضيقين… الخريطة واحدة</Headline>
   <div style={{position:"absolute",inset:0,zIndex:48,background:"radial-gradient(ellipse at 50% 42%,transparent 52%,rgba(0,0,0,.6) 100%)",pointerEvents:"none"}}/>
  </div>
  {[8.34,15.46,21.72,31.04].map(at=><PageSweep key={at} t={t} at={at}/>)}
  {phrase&&t<39.2&&<div dir="rtl" style={{position:"absolute",left:110,right:110,bottom:158,zIndex:60,textAlign:"center",fontFamily:"CAP",fontSize:54,lineHeight:1.45,color:"#fffdf6",background:"rgba(6,16,24,.92)",border:"2px solid rgba(232,184,75,.5)",borderRadius:24,padding:"14px 30px 20px",transform:`translateY(${(1-capIn)*24}px)`,opacity:clamp01(capIn*1.6),boxShadow:"0 22px 44px rgba(0,0,0,.6)"}}>{phrase.text}</div>}
  <div dir="rtl" style={{position:"absolute",bottom:72,left:0,right:0,zIndex:60,textAlign:"center",fontFamily:"CAP",fontSize:36,color:"rgba(244,236,216,.8)"}}>المصادر: رويترز والجزيرة نت — 31 ديسمبر 2026 و2 يناير 2027</div>
 </AbsoluteFill>;
};
