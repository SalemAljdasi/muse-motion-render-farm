
import React from "react";
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {PaperBg, TornBand, torn} from "../../vendor/dayword-paper-collage-skill/template/src/components/Paper";
import springs from "./springs.json";
import wordsData from "../words.json";
import mapPaths from "./mapPaths.json";
type Word={w:string;start:number;end:number};
const WORDS=wordsData as Word[]; const FPS=30;
const INK="#171410",CREAM="#efe3c8",RED="#c0392b",GOLD="#d9a441",TEAL="#14665c",NAVY="#10222e";
const springAt=(n:"pop"|"soft"|"stamp",t:number,s:number)=>{const f=(springs as any)[n].frames as number[];const i=Math.floor((t-s)*FPS);return i<0?0:i>=f.length?1:f[i];};
const clamp01=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(t:number,a:number,b:number)=>clamp01((t-a)/(b-a));
const PHRASES:{text:string;start:number;end:number}[]=[];
for(let i=0;i<WORDS.length;i+=5){const g=WORDS.slice(i,i+5);PHRASES.push({text:g.map(x=>x.w).join(" "),start:g[0].start,end:g[g.length-1].end+0.25});}
const fontCss=`@font-face{font-family:KEY;src:url(${staticFile("fonts/KEY.ttf")})}@font-face{font-family:CAP;src:url(${staticFile("fonts/CAP.ttf")})}`;
// real GeoJSON projection lon30..65 lat10..42 -> 1080x1100, map placed top=360
const P=(lon:number,lat:number)=>({x:(lon-30)/35*1080,y:330+(38-lat)/30*1250});
const Pin:React.FC<{t:number;start:number;until?:number;lon:number;lat:number;label?:string;color?:string}> =({t,start,until=99,lon,lat,label,color=RED})=>{
 if(t<start||t>until)return null; const s=springAt("stamp",t,start); const p=P(lon,lat);
 return <div style={{position:"absolute",left:p.x,top:p.y,transform:`translate(-50%,-100%) scale(${2.4-1.4*s})`,opacity:clamp01(s*2),zIndex:30}}>
  <div style={{width:34,height:34,borderRadius:"50%",background:`radial-gradient(circle at 35% 30%,#fff3,${color} 55%)`,border:"4px solid #0006",boxShadow:"8px 12px 0 rgba(0,0,0,.35)",margin:"0 auto"}}/>
  <div style={{width:6,height:44,background:"#ddd",margin:"-4px auto 0",transform:"rotate(8deg)",boxShadow:"4px 4px 0 rgba(0,0,0,.3)"}}/>
  {label&&<div dir="rtl" style={{fontFamily:"CAP",fontSize:34,color:"#fff",background:"rgba(16,34,46,.88)",padding:"2px 16px 8px",borderRadius:10,whiteSpace:"nowrap",transform:"translateX(50%)",marginTop:2}}>{label}</div>}
 </div>;};
const StringLine:React.FC<{t:number;start:number;dur?:number;a:[number,number];b:[number,number];sag?:number}> =({t,start,dur=1.2,a,b,sag=90})=>{
 const p=ease(t,start,start+dur); if(p<=0)return null; const A=P(a[0],a[1]),B=P(b[0],b[1]);
 const mx=(A.x+B.x)/2,my=(A.y+B.y)/2+sag;
 return <svg style={{position:"absolute",inset:0,zIndex:25}} width={1080} height={1920}>
  <path d={`M${A.x},${A.y} Q${mx},${my} ${B.x},${B.y}`} fill="none" stroke={RED} strokeWidth={7} strokeLinecap="round"
   pathLength={100} strokeDasharray={100} strokeDashoffset={100-100*p} style={{filter:"drop-shadow(5px 7px 0 rgba(0,0,0,.35))"}}/></svg>;};
const Photo:React.FC<{t:number;start:number;until:number;src:string;label:string;x:number;y:number;w:number;rotate:number}> =({t,start,until,src,label,x,y,w,rotate})=>{
 if(t<start-0.05||t>until)return null; const s=springAt("soft",t,start); const out=1-ease(t,until-0.35,until);
 const drift=Math.sin((t-start)*0.8)*8;
 return <div style={{position:"absolute",left:x,top:y+drift,width:w,zIndex:20,opacity:out,
  transform:`translate(-50%,-50%) rotate(${rotate+(1-s)*-12}deg) scale(${Math.max(.001,s)})`,
  background:"#f7f1de",padding:"20px 20px 78px",boxShadow:"30px 38px 0 rgba(0,0,0,.38)",clipPath:torn("bottom",4)}}>
  <Img src={staticFile(src)} style={{width:"100%",height:w*1.05,objectFit:"cover",display:"block",filter:"sepia(.35) contrast(1.08)"}}/>
  <div dir="rtl" style={{fontFamily:"CAP",fontSize:42,color:INK,textAlign:"center",marginTop:14}}>{label}</div>
  <div style={{position:"absolute",top:-16,left:"50%",width:36,height:36,borderRadius:"50%",transform:"translateX(-50%)",background:`radial-gradient(circle at 35% 30%,#fff3,${RED} 55%)`,border:"4px solid #0006"}}/>
 </div>;};
const Stamp:React.FC<{t:number;start:number;until:number;text:string;x:number;y:number;color?:string;size?:number}> =({t,start,until,text,x,y,color=RED,size=92})=>{
 if(t<start||t>until)return null; const s=springAt("stamp",t,start);
 return <div dir="rtl" style={{position:"absolute",left:x,top:y,zIndex:40,transform:`translate(-50%,-50%) rotate(-9deg) scale(${2.3-1.3*s})`,
  fontFamily:"KEY",fontSize:size,color,border:`8px solid ${color}`,borderRadius:18,padding:"4px 36px 16px",
  opacity:.94*clamp01(s*2),mixBlendMode:"multiply",clipPath:torn("bottom",7),background:"rgba(239,227,200,.25)"}}>{text}</div>;};
const Headline:React.FC<{t:number;start:number;until:number;children:React.ReactNode;size?:number}> =({t,start,until,children,size=68})=>{
 if(t<start||t>until)return null; const s=springAt("soft",t,start); const out=1-ease(t,until-0.3,until);
 return <div dir="rtl" style={{position:"absolute",top:150,left:50,right:50,zIndex:45,textAlign:"center",fontFamily:"KEY",fontSize:size,lineHeight:1.35,color:CREAM,
  transform:`translateY(${(1-s)*70}px)`,opacity:out,textShadow:"6px 7px 0 rgba(0,0,0,.45)"}}>{children}</div>;};
const Counter:React.FC<{t:number;start:number;until:number;to:number;suffix:string;x:number;y:number}> =({t,start,until,to,suffix,x,y})=>{
 if(t<start||t>until)return null; const p=ease(t,start,start+1.6); const v=Math.round(to*(1-Math.pow(1-p,3)));
 return <div dir="ltr" style={{position:"absolute",left:x,top:y,zIndex:42,transform:"translate(-50%,-50%)",fontFamily:"KEY",fontSize:190,color:GOLD,textShadow:"8px 9px 0 rgba(0,0,0,.5)"}}>{v}<div dir="rtl" style={{fontSize:58,color:CREAM,textAlign:"center",marginTop:-30}}>{suffix}</div></div>;};
const PageSweep:React.FC<{t:number;at:number}> =({t,at})=>{const p=ease(t,at-0.3,at+0.3); if(p<=0||p>=1)return null;
 return <div style={{position:"absolute",top:-80,bottom:-80,width:1250,left:-1300+p*2450,zIndex:50,background:"#e7d9b8",clipPath:torn("top",Math.round(at*10)),transform:`rotate(${-4+p*8}deg)`,boxShadow:"-30px 0 0 rgba(0,0,0,.3)"}}/>;};

export const Investigative:React.FC=()=>{
 const frame=useCurrentFrame(); const {fps}=useVideoConfig(); const t=frame/fps;
 const beats=[0,8.34,15.46,21.72,31.04]; const bi=beats.filter(b=>t>=b).length-1;
 const cam=interpolate(t-beats[Math.max(0,bi)],[0,7],[1.02,1.09],{extrapolateRight:"clamp"});
 const camX=Math.sin(t*0.32)*16, camY=Math.cos(t*0.27)*10;
 const phrase=PHRASES.find(p=>t>=p.start&&t<p.end)||PHRASES[PHRASES.length-1];
 const capIn=phrase?springAt("pop",t,phrase.start):1;
 const paths=mapPaths as Record<string,string>;
 return <AbsoluteFill style={{background:NAVY,overflow:"hidden"}}>
  <style>{fontCss}</style>
  <div style={{position:"absolute",inset:-80,transform:`scale(${cam}) translate(${camX}px,${camY}px)`}}>
   <PaperBg tone="#1a2f3d" dots="tr" dotColor={GOLD}/>
   {/* real map board */}
   <div style={{position:"absolute",left:40,right:40,top:300,height:1320,background:"#e9dcbc",boxShadow:"34px 42px 0 rgba(0,0,0,.4)",clipPath:torn("bottom",3),transform:"rotate(-.6deg)"}}/>
   <svg style={{position:"absolute",left:0,top:330,zIndex:10}} width={1080} height={1250} viewBox="0 0 1080 1250">
    {Object.entries(paths).map(([n,d])=><path key={n} d={d} fill={n==="Yemen"?"#c9971c":n==="Iran"?"#a85b4a":n==="Saudi Arabia"?"#d8c491":"#cbbd93"} stroke="#5a4a2a" strokeWidth={2.5} opacity={.95}/>)}
   </svg>
   <TornBand top={-30} height={120} color={RED} seed={2} rotate={-1.2}/>
   {/* scene1 mine */}
   <Photo t={t} start={0.1} until={8.5} src="img/mine.jpg" label="لغم منجرف — صورة توضيحية" x={300} y={1080} w={430} rotate={-5}/>
   <Counter t={t} start={0.1} until={8.5} to={26} suffix="لغماً" x={790} y={760}/>
   <Pin t={t} start={4.92} until={8.5} lon={42.8} lat={13.5} label="جنوب البحر الأحمر"/>
   <Stamp t={t} start={2.92} until={8.5} text="يقول التحالف" x={790} y={1020} size={72}/>
   <Stamp t={t} start={6.88} until={8.5} text="ينفون" x={790} y={1230} color={TEAL} size={96}/>
   <Headline t={t} start={0.1} until={8.5}>من يملك البحر الأحمر؟</Headline>
   {/* scene2 runway */}
   <Photo t={t} start={8.5} until={15.6} src="img/runway.jpg" label="مدرج مطار صنعاء — صورة توضيحية" x={300} y={1080} w={430} rotate={4}/>
   <Pin t={t} start={11.8} until={15.6} lon={44.2} lat={15.35} label="صنعاء"/>
   <Pin t={t} start={14.18} until={15.6} lon={43.3} lat={12.6} label="باب المندب" color={GOLD}/>
   <StringLine t={t} start={12.72} a={[44.2,15.35]} b={[43.3,12.6]} sag={60}/>
   <Stamp t={t} start={13.76} until={15.6} text="حظر بحري" x={800} y={1080} size={84}/>
   <Headline t={t} start={8.5} until={15.6}>بدأ الانجراف في يوليو</Headline>
   {/* scene3 ports+tanker */}
   <Photo t={t} start={15.6} until={21.9} src="img/tanker.jpg" label="ناقلة عند مصفاة جازان — صورة توضيحية" x={300} y={1110} w={430} rotate={-4}/>
   <Pin t={t} start={17.08} until={21.9} lon={39.2} lat={21.5} label="جدة"/>
   <Pin t={t} start={17.2} until={21.9} lon={38.0} lat={24.0} label="ينبع"/>
   <Pin t={t} start={17.32} until={21.9} lon={39.0} lat={22.8} label="رابغ"/>
   <Pin t={t} start={17.44} until={21.9} lon={35.5} lat={27.9} label="نيوم"/>
   <Pin t={t} start={17.56} until={21.9} lon={42.5} lat={16.9} label="جازان"/>
   <Counter t={t} start={17.08} until={21.9} to={7} suffix="موانئ" x={800} y={760}/>
   <Stamp t={t} start={20.66} until={21.9} text="مقذوف مجهول ؟" x={790} y={1120} size={76}/>
   <Headline t={t} start={15.6} until={21.9}>سبعة موانئ… وناقلة مصابة</Headline>
   {/* scene4 hormuz */}
   <Photo t={t} start={21.9} until={31.2} src="img/strait.jpg" label="مضيق هرمز — صورة توضيحية" x={300} y={1110} w={430} rotate={5}/>
   <Pin t={t} start={25.88} until={31.2} lon={51.4} lat={35.7} label="إيران"/>
   <Pin t={t} start={27.84} until={31.2} lon={56.3} lat={26.6} label="هرمز" color={GOLD}/>
   <StringLine t={t} start={26.34} a={[51.4,35.7]} b={[56.3,26.6]} sag={70}/>
   <Stamp t={t} start={29.34} until={31.2} text="خُمس نفط العالم" x={790} y={1000} color={GOLD} size={80}/>
   <Headline t={t} start={21.9} until={31.2}>واتسعت الخريطة إلى هرمز</Headline>
   {/* scene5 finale */}
   <Pin t={t} start={32.0} lon={43.3} lat={12.6} label="باب المندب" color={GOLD}/>
   <Pin t={t} start={32.2} lon={56.3} lat={26.6} label="هرمز" color={GOLD}/>
   <Pin t={t} start={34.28} lon={44.0} lat={15.0} label="اليمن"/>
   <StringLine t={t} start={32.0} dur={2.2} a={[43.3,12.6]} b={[56.3,26.6]} sag={150}/>
   <Counter t={t} start={32.62} until={39.9} to={22} suffix="مليون يمني" x={540} y={760}/>
   <Stamp t={t} start={37.4} until={99} text="من يوقف الانجراف؟" x={540} y={1250} size={96}/>
   <Headline t={t} start={31.2} until={99}>بين المضيقين… الخريطة واحدة</Headline>
   {/* grain+vignette */}
   <div style={{position:"absolute",inset:0,zIndex:48,background:"radial-gradient(ellipse at 50% 42%,transparent 55%,rgba(0,0,0,.55) 100%)",pointerEvents:"none"}}/>
  </div>
  {[8.34,15.46,21.72,31.04].map(at=><PageSweep key={at} t={t} at={at}/>)}
  {phrase&&t<39.2&&<div dir="rtl" style={{position:"absolute",left:90,right:90,bottom:150,zIndex:60,textAlign:"center",fontFamily:"CAP",fontSize:52,lineHeight:1.45,color:"#fffdf6",background:"rgba(16,20,16,.9)",borderRadius:26,padding:"16px 30px 22px",transform:`translateY(${(1-capIn)*26}px)`,opacity:clamp01(capIn*1.6),boxShadow:"12px 14px 0 rgba(0,0,0,.35)"}}>{phrase.text}</div>}
  <div dir="rtl" style={{position:"absolute",bottom:64,left:0,right:0,zIndex:60,textAlign:"center",fontFamily:"CAP",fontSize:34,color:"rgba(239,227,200,.75)"}}>المصادر: رويترز والجزيرة نت — 31 ديسمبر 2026 و2 يناير 2027</div>
 </AbsoluteFill>;
};
