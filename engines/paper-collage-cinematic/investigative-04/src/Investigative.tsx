import React from "react";
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {torn} from "../../vendor/dayword-paper-collage-skill/template/src/components/Paper";
import springs from "./springs.json";
import wordsData from "../words.json";
import mapPaths from "./mapPaths.json";

/* Investigative v4 — ChatGPT critique applied: FLAT map (no pitch/tilt, Al Jazeera style),
   THREE disciplined camera scales only (wide 1080 / medium 860 / close 660 viewBox width),
   disciplined palette (navy + slate land + gold data + red alert only, no orange),
   labels with leader lines named at their word, drawn routes with arrowheads + route chips,
   varied compositions per scene (photo/counter/headline side alternates), typographic hierarchy
   (gold kicker / 64px headline / counter / caption). Literal metaphor per spoken word. */
type Word={w:string;start:number;end:number};
const WORDS=wordsData as Word[]; const FPS=30;
const BG="#0B1220",RED="#C1272D",WHITE="#F4F1E8",GOLD="#C9A227",SLATE="#1C2733",ORANGE="#C9A227";
const SHADOW="0 20px 40px rgba(0,0,0,.8)";
const springAt=(n:"pop"|"soft"|"stamp",t:number,s:number)=>{const f=(springs as any)[n].frames as number[];const i=Math.floor((t-s)*FPS);return i<0?0:i>=f.length?1:f[i];};
const clamp01=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(t:number,a:number,b:number)=>clamp01((t-a)/(b-a));
const smooth=(v:number)=>{v=clamp01(v);return v*v*(3-2*v);};
const PHRASES:{text:string;start:number;end:number}[]=[];
for(let i=0;i<WORDS.length;i+=5){const g=WORDS.slice(i,i+5);PHRASES.push({text:g.map(x=>x.w).join(" "),start:g[0].start,end:g[g.length-1].end+0.25});}
const fontCss=`@font-face{font-family:KEY;src:url(${staticFile("fonts/KEY.ttf")})}@font-face{font-family:CAP;src:url(${staticFile("fonts/CAP.ttf")})}`;
// real GeoJSON path space (mapPaths.json): lon30..65 -> x0..1080, lat38..8 -> y0..1250
const PX=(lon:number)=>(lon-30)/35*1080, PY=(lat:number)=>(38-lat)/30*1250;
const PLANE_W=1000,PLANE_H=980,PLANE_CY=730;
// camera keys [t, centerX, centerY, viewWidth] in path space; zoom 1080->820 = 1.32x at Hormuz
// THREE camera scales only: WIDE=1080 MEDIUM=860 CLOSE=660 (viewBox width in path space)
const CAM:[number,number,number,number][]=[
 [0,430,860,860],[4.6,395,905,660],[8.34,395,905,660],
 [10.3,450,885,660],[15.46,450,885,660],
 [17.1,340,625,860],[21.72,340,625,860],
 [24,640,470,1080],[27.2,745,405,660],[31.04,745,405,660],
 [33.2,560,655,1080],[39.9,560,655,1080]];
const camAt=(t:number)=>{let i=0;while(i<CAM.length-2&&t>CAM[i+1][0])i++;
 const a=CAM[i],b=CAM[i+1],p=smooth((t-a[0])/(b[0]-a[0]||1));
 const cx=a[1]+(b[1]-a[1])*p,cy=a[2]+(b[2]-a[2])*p,w=a[3]+(b[3]-a[3])*p,h=w*PLANE_H/PLANE_W;
 return {vx:cx-w/2,vy:cy-h/2,vw:w,vh:h};};
type View=ReturnType<typeof camAt>;
const toPlane=(lon:number,lat:number,v:View)=>({x:(PX(lon)-v.vx)/v.vw*PLANE_W,y:(PY(lat)-v.vy)/v.vh*PLANE_H});
// quadratic point/tangent in path space
const quad=(a:[number,number],c:[number,number],b:[number,number],p:number)=>{
 const x=(1-p)*(1-p)*a[0]+2*(1-p)*p*c[0]+p*p*b[0],y=(1-p)*(1-p)*a[1]+2*(1-p)*p*c[1]+p*p*b[1];
 const dx=2*(1-p)*(c[0]-a[0])+2*p*(b[0]-c[0]),dy=2*(1-p)*(c[1]-a[1])+2*p*(b[1]-c[1]);
 return {x,y,ang:Math.atan2(dy,dx)*180/Math.PI};};
const ctrl=(a:[number,number],b:[number,number],sag:number):[number,number]=>[(a[0]+b[0])/2,(a[1]+b[1])/2+sag];

// deterministic RNG + Yemen particle targets (point-in-polygon on real Yemen path)
const rng=(seed:number)=>()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
const YEMEN_PTS=(()=>{const nums=(mapPaths as any).Yemen.match(/-?\d+\.?\d*/g).map(Number);
 const poly:[number,number][]=[];for(let i=0;i<nums.length-1;i+=2)poly.push([nums[i],nums[i+1]]);
 const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]);
 const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
 const inside=(x:number,y:number)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){
   const[xi,yi]=poly[i],[xj,yj]=poly[j];
   if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))c=!c;}return c;};
 const r=rng(42),pts:[number,number][]=[];let guard=0;
 while(pts.length<650&&guard++<60000){const x=x0+r()*(x1-x0),y=y0+r()*(y1-y0);if(inside(x,y))pts.push([x,y]);}
 return pts;})();
// 26 mines along the south Red Sea axis Bab el-Mandeb -> north
const MINES=(()=>{const r=rng(26);return Array.from({length:26},(_,i)=>{
 const lat=12.85+i*0.155,axisLon=43.3-(lat-12.6)*0.42;
 return {lon:axisLon+(i%2?0.52:-0.52)+(r()-0.5)*0.3,lat:lat+(r()-0.5)*0.12};});})();
const PORTS:{lon:number;lat:number;label?:string;side:1|-1;dy?:number}[]=[
 {lon:34.9,lat:29.3,side:1},{lon:35.5,lat:27.9,label:"ضباء",side:1},
 {lon:38.0,lat:24.0,label:"ينبع",side:-1,dy:-36},{lon:39.0,lat:22.8,label:"رابغ",side:1,dy:-22},
 {lon:39.2,lat:21.5,label:"جدة",side:-1,dy:28},{lon:41.1,lat:19.1,side:1},
 {lon:42.5,lat:16.9,label:"جازان",side:1}];

const Pin:React.FC<{t:number;start:number;until?:number;lon:number;lat:number;view:View;label?:string;color?:string;side?:1|-1;dy?:number}> =
({t,start,until=99,lon,lat,view,label,color=RED,side=1,dy=0})=>{
 if(t<start||t>until)return null;const s=springAt("stamp",t,start);const p=toPlane(lon,lat,view);
 const pulse=((t-start)%1.6)/1.6;
 return <div style={{position:"absolute",left:p.x,top:p.y,zIndex:34,opacity:clamp01(s*2),transformStyle:"preserve-3d"}}>
  <div style={{position:"absolute",left:-40,top:-40,width:80,height:80,borderRadius:"50%",border:`3px solid ${color}`,opacity:.55*(1-pulse),transform:`scale(${.45+pulse*.9})`}}/>
  <div style={{position:"absolute",left:-8,top:-8,width:16,height:16,borderRadius:"50%",background:WHITE,boxShadow:`0 0 0 6px ${color},0 0 28px ${color}`}}/>
  {label&&<div style={{position:"absolute",top:-1,left:side===1?10:-38,width:28,height:2,background:color,opacity:.9}}/>}
  {label&&<div dir="rtl" style={{position:"absolute",top:-30+dy,left:side*40,
   transform:`${side===1?"translateX(0)":"translateX(-100%)"} scale(${.7+.3*s},${(.7+.3*s)*1.38})`,transformOrigin:"center",
   fontFamily:"CAP",fontSize:34,color:WHITE,background:"rgba(11,18,32,.96)",border:`2px solid ${color}`,
   padding:"2px 20px 9px",borderRadius:12,whiteSpace:"nowrap",boxShadow:SHADOW}}>{label}</div>}
 </div>;};

// animated dashed arrow with arrowhead, drawn in path space inside the map svg
const Arrow:React.FC<{t:number;start:number;dur?:number;a:[number,number];b:[number,number];sag?:number;color?:string;width?:number}> =
({t,start,dur=1.4,a,b,sag=60,color=RED,width=7})=>{
 const p=smooth(ease(t,start,start+dur));if(p<=0)return null;
 const A:[number,number]=[PX(a[0]),PY(a[1])],B:[number,number]=[PX(b[0]),PY(b[1])],C=ctrl(A,B,sag);
 const end=quad(A,C,B,p),C2:[number,number]=[A[0]+(C[0]-A[0])*p,A[1]+(C[1]-A[1])*p];
 const d=`M${A[0]},${A[1]} Q${C2[0]},${C2[1]} ${end.x},${end.y}`;
 return <g>
  <path d={d} fill="none" stroke={color} strokeWidth={width+5} strokeLinecap="round" opacity={.28}/>
  <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round"
   strokeDasharray="16 11" strokeDashoffset={-(t*46)%27}/>
  {p>0.06&&<g transform={`translate(${end.x},${end.y}) rotate(${end.ang})`}>
   <path d="M4,0 L-30,-14 L-20,0 L-30,14 Z" fill={color} stroke={WHITE} strokeWidth={2}/></g>}
 </g>;};

const Burst:React.FC<{x:number;y:number;t:number;start:number;color?:string;r?:number}> =({x,y,t,start,color=GOLD,r=54})=>{
 const p=ease(t,start,start+0.7);if(p<=0||p>=1)return null;
 return <g transform={`translate(${x},${y})`} opacity={1-p}>
  {Array.from({length:10}).map((_,i)=>{const a=i/10*Math.PI*2;
   return <line key={i} x1={Math.cos(a)*r*.3*p} y1={Math.sin(a)*r*.3*p}
    x2={Math.cos(a)*r*p} y2={Math.sin(a)*r*p} stroke={color} strokeWidth={6} strokeLinecap="round"/>;})}
  <circle r={r*.42*p} fill="none" stroke={color} strokeWidth={5}/></g>;};

const Photo:React.FC<{t:number;start:number;until:number;src:string;x?:number;y?:number;rot?:number}> =({t,start,until,src,x=70,y=1160,rot=-2})=>{
 if(t<start-0.05||t>until)return null;const s=springAt("soft",t,start);const out=1-ease(t,until-0.35,until);
 const drift=Math.sin((t-start)*0.7)*6,ken=1+ease(t,start,until)*0.07;
 return <div style={{position:"absolute",left:x,top:y+drift,width:410,height:350,zIndex:26,opacity:out,
  transform:`rotate(${rot+(1-s)*-8}deg) scale(${Math.max(.001,.82+.18*s)})`,transformOrigin:"center",
  background:SLATE,padding:14,boxShadow:SHADOW,clipPath:torn("bottom",4),border:`2px solid rgba(201,162,39,.7)`}}>
  <div style={{overflow:"hidden",height:"100%"}}>
   <Img src={staticFile(src)} style={{width:"100%",height:"100%",objectFit:"cover",display:"block",transform:`scale(${ken})`,filter:"contrast(1.12) saturate(1.05)"}}/>
  </div>
  <div style={{position:"absolute",top:-16,left:"50%",width:36,height:36,borderRadius:"50%",transform:"translateX(-50%)",
   background:`radial-gradient(circle at 32% 28%,#ffffffcc,${RED} 52%,#00000055 115%)`,border:"3px solid rgba(0,0,0,.45)",boxShadow:SHADOW}}/>
 </div>;};

const Stamp:React.FC<{t:number;start:number;until:number;text:string;x:number;y:number;color?:string;size?:number}> =
({t,start,until,text,x,y,color=RED,size=64})=>{
 if(t<start||t>until)return null;const s=springAt("stamp",t,start);
 return <div dir="rtl" style={{position:"absolute",left:x,top:y,zIndex:42,transform:`translate(-50%,-50%) rotate(-6deg) scale(${2.1-1.1*s})`,
  fontFamily:"KEY",fontSize:size,color,border:`6px solid ${color}`,borderRadius:16,padding:"2px 32px 13px",whiteSpace:"nowrap",
  opacity:.97*clamp01(s*2),background:"rgba(10,15,29,.82)",boxShadow:SHADOW,textShadow:"3px 4px 0 rgba(0,0,0,.6)"}}>{text}</div>;};

const Headline:React.FC<{t:number;start:number;until:number;kicker:string;align?:"center"|"right"|"left";children:React.ReactNode}> =({t,start,until,kicker,align="center",children})=>{
 if(t<start||t>until)return null;const s=springAt("soft",t,start);const out=1-ease(t,until-0.3,until);
 return <div dir="rtl" style={{position:"absolute",top:150,left:64,right:64,zIndex:46,textAlign:align,opacity:out,transform:`translateY(${(1-s)*36}px)`}}>
  <div style={{fontFamily:"CAP",fontSize:30,letterSpacing:1,color:GOLD,marginBottom:6}}>{kicker}</div>
  <div style={{fontFamily:"KEY",fontSize:66,lineHeight:1.25,color:WHITE,textShadow:"0 6px 26px rgba(0,0,0,.8)"}}>{children}</div>
  <div style={{width:170,height:6,background:GOLD,borderRadius:3,marginTop:12,transform:`scaleX(${s})`,
   marginInlineStart:align==="center"?"auto":0,marginInlineEnd:align==="center"?"auto":0}}/>
 </div>;};

// counter: number and unit stacked in a fixed-width flex column — suffix can never overlap (v2 flaw fix)
const Counter:React.FC<{t:number;start:number;until:number;to:number;unit:string;x:number;y:number;size:number;width?:number}> =
({t,start,until,to,unit,x,y,size,width=430})=>{
 if(t<start||t>until)return null;const p=ease(t,start,start+1.6);const v=Math.round(to*(1-Math.pow(1-p,3)));
 const s=springAt("pop",t,start);
 return <div style={{position:"absolute",left:x,top:y,zIndex:44,width,transform:`translate(-50%,-50%) scale(${.78+.22*s})`,
  display:"flex",flexDirection:"column",alignItems:"center",gap:6,background:"rgba(30,41,59,.92)",
  border:`3px solid ${GOLD}`,borderRadius:26,padding:"16px 20px 20px",boxShadow:SHADOW}}>
  <div dir="ltr" style={{fontFamily:"KEY",fontSize:size,lineHeight:1,color:GOLD,textShadow:"0 8px 30px rgba(226,183,20,.45)"}}>{v}</div>
  <div dir="rtl" style={{fontFamily:"KEY",fontSize:54,lineHeight:1.3,color:WHITE,whiteSpace:"nowrap"}}>{unit}</div>
 </div>;};

const Donut:React.FC<{t:number;start:number;until:number}> =({t,start,until})=>{
 if(t<start||t>until)return null;const p=smooth(ease(t,start,start+1.4));const s=springAt("pop",t,start);
 const R=104,C=2*Math.PI*R;
 return <div style={{position:"absolute",left:300,top:1265,zIndex:44,transform:`translate(-50%,-50%) scale(${.8+.2*s})`,
  display:"flex",flexDirection:"column",alignItems:"center",gap:8}}>
  <svg width={270} height={270} viewBox="0 0 270 270" style={{filter:"drop-shadow(0 20px 40px rgba(0,0,0,.8))"}}>
   <circle cx={135} cy={135} r={R} fill="rgba(30,41,59,.92)" stroke={SLATE} strokeWidth={34}/>
   <circle cx={135} cy={135} r={R} fill="none" stroke={GOLD} strokeWidth={34} strokeLinecap="round"
    strokeDasharray={`${C*0.2*p} ${C}`} transform="rotate(-90 135 135)"/>
   <text x={135} y={158} textAnchor="middle" fontFamily="KEY" fontSize={72} fill={GOLD}>20%</text>
  </svg>
  <div dir="rtl" style={{fontFamily:"KEY",fontSize:44,color:WHITE,whiteSpace:"nowrap",textShadow:"0 6px 22px rgba(0,0,0,.8)"}}>خُمس نفط العالم وغازه</div>
 </div>;};

const PageSweep:React.FC<{t:number;at:number}> =({t,at})=>{const p=ease(t,at-0.3,at+0.3);if(p<=0||p>=1)return null;
 return <div style={{position:"absolute",top:-80,bottom:-80,width:1250,left:-1300+p*2450,zIndex:52,
  background:`linear-gradient(100deg,${SLATE},#2b3a52)`,clipPath:torn("top",Math.round(at*10)),
  transform:`rotate(${-4+p*8}deg)`,boxShadow:"-40px 0 70px rgba(0,0,0,.7)"}}/>;};

export const Investigative:React.FC=()=>{
 const frame=useCurrentFrame();const {fps}=useVideoConfig();const t=frame/fps;
 const view=camAt(t);
 const phrase=PHRASES.find(p=>t>=p.start&&t<p.end)||PHRASES[PHRASES.length-1];
 const capIn=phrase?springAt("pop",t,phrase.start):1;
 const paths=mapPaths as Record<string,string>;
 const desat=1-0.85*smooth(ease(t,37.4,39.2)); // finale desaturate, question stays white
 const land=(n:string)=>n==="Yemen"?"#7A6220":n==="Iran"?"#39424F":n==="Saudi Arabia"?"#46536B":"#323E52";
 const iranGlow=t>=23.36?0.55+0.25*Math.sin((t-23.36)*3.2):0;
 // tanker Bab el-Mandeb -> Jazan, moves then stops at the word جازان (20.2)
 const tankerP=(()=>{const p=ease(t,18.08,20.2);return 1-Math.pow(1-p,2);})();
 const tankerPos=quad([PX(43.3),PY(12.6)],[PX(41.2),PY(15.2)],[PX(42.5),PY(16.9)],tankerP);
 return <AbsoluteFill style={{background:`radial-gradient(120% 90% at 50% 28%,#16213a 0%,${BG} 58%,#05080f 100%)`,overflow:"hidden",perspective:2400}}>
  <style>{fontCss}</style>
  <div style={{position:"absolute",inset:0,filter:`saturate(${desat})`,transformStyle:"preserve-3d"}}>
   {/* back depth layer translateZ(-200) */}
   <div style={{position:"absolute",inset:-80,transform:"translateZ(-200px)",opacity:.55}}>
    <div style={{position:"absolute",left:70,top:430,width:320,height:430,background:SLATE,transform:"rotate(-9deg)",boxShadow:SHADOW}}/>
    <div style={{position:"absolute",right:50,top:1010,width:290,height:410,background:"#16213a",transform:"rotate(8deg)",boxShadow:SHADOW}}/>
    <div style={{position:"absolute",left:130,bottom:300,width:370,height:290,background:"#101a2e",transform:"rotate(5deg)"}}/>
   </div>
   {/* mid layer: pitched map plane, thirds top */}
   <div style={{position:"absolute",left:540,top:PLANE_CY,width:PLANE_W,height:PLANE_H,zIndex:20,
    transform:"translate(-50%,-50%)",transformStyle:"preserve-3d",
    borderRadius:26,background:`linear-gradient(170deg,#14243C 0%,#0E1A2E 55%,#0A1424 100%)`,
    border:`2px solid rgba(201,162,39,.5)`,boxShadow:`${SHADOW}, inset 0 0 90px rgba(0,0,0,.5)`,overflow:"hidden"}}>
    <svg width={PLANE_W} height={PLANE_H} viewBox={`${view.vx} ${view.vy} ${view.vw} ${view.vh}`}
     style={{position:"absolute",inset:0}}>
     {Array.from({length:12}).map((_,i)=><line key={"v"+i} x1={i*100} y1={0} x2={i*100} y2={1250} stroke="rgba(245,245,245,.06)" strokeWidth={2}/>)}
     {Array.from({length:13}).map((_,i)=><line key={"h"+i} x1={0} y1={i*100} x2={1080} y2={i*100} stroke="rgba(245,245,245,.06)" strokeWidth={2}/>)}
     {/* extruded land shadow copies */}
     <g transform="translate(3,5)" opacity={.5}>
      {Object.entries(paths).map(([n,dd])=><path key={n} d={dd} fill="#05080F"/>)}
     </g>
     {Object.entries(paths).map(([n,dd])=><path key={n} d={dd} fill={land(n)} stroke="rgba(245,245,245,.38)" strokeWidth={2.2}/>)}
     <path d={paths.Yemen} fill="none" stroke={GOLD} strokeWidth={4} opacity={.9}/>
     {t>=23.36&&t<31.2&&<path d={paths.Iran} fill={ORANGE} opacity={Math.max(0,iranGlow)} stroke={ORANGE} strokeWidth={5}/>}
     {/* S1: 26 pulsing mines at the word لغماً (1.1) */}
     {t>=1.1&&t<8.5&&MINES.map((m,i)=>{const born=1.1+i*0.045;if(t<born)return null;
      const pulse=((t-born)%1.2)/1.2,s=springAt("pop",t,born);
      return <g key={i}>
       <circle cx={PX(m.lon)} cy={PY(m.lat)} r={12+32*pulse} fill="none" stroke={RED} strokeWidth={3} opacity={.65*(1-pulse)}/>
       <circle cx={PX(m.lon)} cy={PY(m.lat)} r={8.5*Math.max(.01,s)} fill={RED} stroke={WHITE} strokeWidth={2.5}/>
      </g>;})}
     {/* S2: runway X slam at ضُرب (10.32) + ban arc */}
     {t>=10.32&&t<15.6&&(()=>{const s=springAt("stamp",t,10.32),x=PX(44.2),y=PY(15.35);
      return <g transform={`translate(${x},${y}) scale(${2.4-1.4*s})`} opacity={clamp01(s*2)}>
       <line x1={-38} y1={-38} x2={38} y2={38} stroke={RED} strokeWidth={15} strokeLinecap="round"/>
       <line x1={38} y1={-38} x2={-38} y2={38} stroke={RED} strokeWidth={15} strokeLinecap="round"/>
       <line x1={-38} y1={-38} x2={38} y2={38} stroke={WHITE} strokeWidth={5} strokeLinecap="round" opacity={.85}/>
      </g>;})()}
     {t>=13.76&&t<15.6&&<circle cx={PX(43.3)} cy={PY(12.6)} r={95+10*Math.sin(t*4)} fill="rgba(201,28,28,.16)"
      stroke={RED} strokeWidth={6} strokeDasharray="18 12" strokeDashoffset={-(t*40)%30}/>}
     {t>=12.72&&t<15.6&&<Arrow t={t} start={12.72} a={[44.2,15.35]} b={[43.3,12.6]} sag={55}/>}
     {/* S3: 7 port icons + red dashed connection at سبعة موانئ (17.08) */}
     {t>=17.08&&t<21.9&&<g>
      <polyline points={PORTS.map(p=>`${PX(p.lon)},${PY(p.lat)}`).join(" ")} fill="none" stroke={RED}
       strokeWidth={6} strokeDasharray="15 11" strokeDashoffset={-(t*46)%26} opacity={.9}/>
      {PORTS.map((p,i)=>{const born=17.08+i*0.12;if(t<born)return null;const s=springAt("pop",t,born);
       return <g key={i} transform={`translate(${PX(p.lon)},${PY(p.lat)}) scale(${Math.max(.01,s)})`}>
        <circle r={23} fill={BG} stroke={RED} strokeWidth={5}/>
        <g stroke={WHITE} strokeWidth={4.5} fill="none" strokeLinecap="round">
         <circle cy={-11} r={5.5}/><line x1={0} y1={-5} x2={0} y2={15}/>
         <line x1={-11} y1={2} x2={11} y2={2}/>
         <path d="M-14,7 Q-13,17 0,17 Q13,17 14,7"/></g>
       </g>;})}
     </g>}
     {t>=18.08&&t<21.9&&<Arrow t={t} start={18.08} dur={1.8} a={[43.3,12.6]} b={[39.2,21.5]} sag={-165} color={GOLD}/>}
     {/* tanker moves, then stops at Jazan; burst at مقذوف (20.66) */}
     {t>=18.08&&t<21.9&&<g transform={`translate(${tankerPos.x},${tankerPos.y}) rotate(${tankerPos.ang}) scale(1.3)`}>
      <path d="M-62,12 L46,12 L68,-5 L-46,-5 Z" fill={SLATE} stroke={WHITE} strokeWidth={3.5}/>
      <rect x={-46} y={-24} width={24} height={20} fill={GOLD} stroke={BG} strokeWidth={3}/>
      <rect x={-8} y={-16} width={34} height={12} fill={RED} stroke={BG} strokeWidth={3}/>
     </g>}
     <Burst x={PX(42.5)} y={PY(16.9)} t={t} start={20.66} color={ORANGE} r={80}/>
     {/* S4: strikes on Iran + energy lines to Hormuz */}
     <Burst x={PX(51.4)} y={PY(35.7)} t={t} start={23.36} r={66}/>
     <Burst x={PX(54.5)} y={PY(32.5)} t={t} start={24.16} r={58}/>
     <Burst x={PX(57.5)} y={PY(30.5)} t={t} start={24.86} r={58}/>
     {t>=26.34&&t<31.2&&[[-70,ORANGE],[0,GOLD],[70,ORANGE]].map(([sag,c],i)=>
      <Arrow key={i} t={t} start={26.34+i*0.22} dur={1.5} a={[53.5,32.2]} b={[56.3,26.6]}
       sag={sag as number} color={c as string} width={i===1?8:5}/>)}
     {/* S5: strait-to-strait arrow + particles forming Yemen, then hold */}
     {t>=32.0&&<Arrow t={t} start={32.0} dur={2.2} a={[43.3,12.6]} b={[56.3,26.6]} sag={150} width={8}/>}
     {t>=18.6&&t<21.9&&<g transform={`translate(${PX(38.6)},${PY(17.6)})`}>
       <rect x={-118} y={-30} width={236} height={52} rx={12} fill="rgba(11,18,32,.94)" stroke={GOLD} strokeWidth={2.5}/>
       <text textAnchor="middle" y={10} fontFamily="CAP" fontSize={30} fill={WHITE}>مسار الناقلات</text></g>}
     {t>=27.0&&t<31.2&&<g transform={`translate(${PX(50.2)},${PY(24.6)})`}>
       <rect x={-128} y={-30} width={256} height={52} rx={12} fill="rgba(11,18,32,.94)" stroke={RED} strokeWidth={2.5}/>
       <text textAnchor="middle" y={10} fontFamily="CAP" fontSize={30} fill={WHITE}>ممر الطاقة العالمي</text></g>}
     {t>=32.62&&YEMEN_PTS.map((p,i)=>{
      const pp=smooth(ease(t,32.62+(i%60)*0.018,35.6+(i%60)*0.018));
      const sx=PX(43.3)+(PX(56.3)-PX(43.3))*((i*37)%100)/100, sy=PY(12.6)+(PY(26.6)-PY(12.6))*((i*53)%100)/100;
      return <circle key={i} cx={sx+(p[0]-sx)*pp} cy={sy+(p[1]-sy)*pp} r={3.4}
       fill={i%5===0?WHITE:GOLD} opacity={.35+.6*pp}/>;})}
    </svg>
    <div style={{position:"absolute",inset:0,background:"linear-gradient(115deg,rgba(244,241,232,.05) 0%,transparent 30%)",pointerEvents:"none"}}/>
    {/* pins named at their word */}
    <Pin t={t} start={4.92} until={8.5} lon={42.8} lat={13.5} view={view} label="جنوب البحر الأحمر" side={1}/>
    <Pin t={t} start={11.8} until={15.6} lon={44.2} lat={15.35} view={view} label="صنعاء" side={1} dy={-52}/>
    <Pin t={t} start={13.76} until={15.6} lon={43.3} lat={12.6} view={view} label="باب المندب" color={GOLD} side={-1} dy={-52}/>
    {PORTS.filter(p=>p.label).map((p,i)=><Pin key={p.label} t={t} start={17.08+i*0.12} until={21.9}
     lon={p.lon} lat={p.lat} view={view} label={p.label} side={p.side} dy={p.dy||0}/>)}
    {/* Iran pin clamped well below top edge (v2 flaw fix: projected y ~545) */}
    <Pin t={t} start={25.88} until={31.2} lon={53.5} lat={32.2} view={view} label="إيران" side={-1}/>
    <Pin t={t} start={27.84} until={31.2} lon={56.3} lat={26.6} view={view} label="هرمز" color={GOLD} side={1}/>
    <Pin t={t} start={32.0} lon={43.3} lat={12.6} view={view} label="باب المندب" color={GOLD} side={-1} dy={-52}/>
    <Pin t={t} start={32.2} lon={56.3} lat={26.6} view={view} label="هرمز" color={GOLD} side={1}/>
    <Pin t={t} start={34.28} lon={44.0} lat={15.0} view={view} label="اليمن" side={1} dy={46}/>
   </div>
   <Headline t={t} start={0.1} until={8.5} kicker="تحقيق خاص | البحر الأحمر" align="right">من يملك البحر الأحمر؟</Headline>
   <Headline t={t} start={8.5} until={15.6} kicker="نقطة التحول | صنعاء" align="left">بدأ الانجراف في يوليو</Headline>
   <Headline t={t} start={15.6} until={21.9} kicker="التصعيد | الساحل السعودي" align="right">سبعة موانئ… وناقلة مصابة</Headline>
   <Headline t={t} start={21.9} until={31.2} kicker="اتساع المسرح | هرمز" align="left">واتسعت الخريطة إلى هرمز</Headline>
   <Headline t={t} start={31.2} until={37.4} kicker="الخلاصة | مضيقان ومصير واحد">بين المضيقين… الخريطة واحدة</Headline>
   {/* front depth layer translateZ(+150): data middle third */}
   <div style={{position:"absolute",inset:0,zIndex:40,transform:"translateZ(150px)",transformStyle:"preserve-3d"}}>
    <Photo t={t} start={0.1} until={8.5} src="img/mine.jpg" x={64} y={1170} rot={-2}/>
    <Photo t={t} start={8.5} until={15.6} src="img/runway.jpg" x={606} y={1170} rot={2}/>
    <Photo t={t} start={15.6} until={21.9} src="img/tanker.jpg" x={64} y={1170} rot={-1.5}/>
    <Photo t={t} start={21.9} until={31.2} src="img/strait.jpg" x={606} y={1170} rot={1.5}/>
    <Counter t={t} start={0.1} until={8.5} to={26} unit="لغماً منجرفاً" x={760} y={1245} size={140}/>
    <Stamp t={t} start={2.92} until={8.5} text="يقول التحالف" x={760} y={1432} size={58}/>
    <Stamp t={t} start={6.88} until={8.5} text="ينفون زرعها" x={760} y={1506} color={WHITE} size={52}/>
    {t>=8.5&&t<15.6&&<div dir="rtl" style={{position:"absolute",left:300,top:1245,zIndex:44,width:430,
     transform:`translate(-50%,-50%) scale(${.8+.2*springAt("pop",t,8.5)})`,display:"flex",flexDirection:"column",
     alignItems:"center",background:"rgba(30,41,59,.92)",border:`3px solid ${GOLD}`,borderRadius:26,
     padding:"18px 20px 22px",boxShadow:SHADOW}}>
     <div style={{fontFamily:"KEY",fontSize:120,lineHeight:1.15,color:GOLD}}>يوليو</div>
     <div style={{fontFamily:"KEY",fontSize:46,color:WHITE,whiteSpace:"nowrap",textAlign:"center"}}>مدرج مطار صنعاء</div></div>}
    <Stamp t={t} start={13.76} until={15.6} text="حظر بحري" x={300} y={1452} size={72}/>
    <Counter t={t} start={16.46} until={21.9} to={7} unit="موانئ" x={760} y={1245} size={120}/>
    <Stamp t={t} start={20.66} until={21.9} text="مقذوف مجهول ؟" x={760} y={1452} size={60}/>
    <Stamp t={t} start={23.36} until={26.34} text="ضربات على إيران" x={300} y={1330} size={56}/>
    <Stamp t={t} start={26.34} until={29.34} text="تهديد لناقلات هرمز" x={300} y={1330} size={50}/>
    <Donut t={t} start={29.34} until={31.2}/>
    <Counter t={t} start={32.62} until={37.4} to={22} unit="مليون يمني" x={540} y={1330} size={160} width={520}/>
   </div>
   <div style={{position:"absolute",inset:0,zIndex:48,background:"radial-gradient(ellipse at 50% 42%,transparent 52%,rgba(0,0,0,.6) 100%)",pointerEvents:"none"}}/>
  </div>
  {[8.34,15.46,21.72,31.04].map(at=><PageSweep key={at} t={t} at={at}/>)}
  {/* finale question outside the desaturated layer: stays stark white */}
  <Stamp t={t} start={37.4} until={99} text="من يوقف الانجراف؟" x={540} y={1330} color={WHITE} size={92}/>
  {/* caption safe zone: bottom 350, <=5 words */}
  {phrase&&t<39.2&&<div dir="rtl" style={{position:"absolute",left:90,right:90,bottom:175,zIndex:60,textAlign:"center",
   fontFamily:"CAP",fontSize:50,lineHeight:1.45,color:WHITE,background:"rgba(10,15,29,.94)",
   border:`2px solid rgba(226,183,20,.55)`,borderRadius:24,padding:"14px 30px 20px",
   transform:`translateY(${(1-capIn)*24}px)`,opacity:clamp01(capIn*1.6),boxShadow:SHADOW}}>{phrase.text}</div>}
  <div dir="rtl" style={{position:"absolute",bottom:68,left:60,right:60,zIndex:60,textAlign:"center",
   fontFamily:"CAP",fontSize:33,color:"rgba(245,245,245,.78)"}}>المصادر: رويترز والجزيرة نت — 31 ديسمبر 2026 و2 يناير 2027</div>
 </AbsoluteFill>;
};
