
import React,{useEffect,useState} from 'react';
import {AbsoluteFill,Audio,Img,Sequence,delayRender,continueRender,interpolate,spring,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {Plane,MapPinned,Route,Layers3,Download,Sparkles} from 'lucide-react';
// assets/maps/arabia-region-countries.geojson assets/maps/yemen.geojson
// assets/textures/editorial-grain.png assets/textures/torn-paper-light.png
// assets/fonts/Alexandria-ExtraBold.ttf assets/fonts/Alexandria-Medium.ttf
const clamp=(v:number,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ss=(t:number,a:number,b:number)=>{const x=clamp((t-a)/(b-a));return x*x*(3-2*x);};
const words:[number,string][]=[[0,'عندك'],[0.68,'قصة؟'],[1.12,'لا'],[1.62,'ترسمها'],[2.14,'رسماً'],[2.46,'عادياً'],[2.92,'حرّكها'],[3.86,'على'],[4.06,'خريطة'],[4.6,'حقيقية'],[5.56,'اكتب'],[6.12,'مدنك'],[6.62,'واختر'],[7.22,'الشكل'],[7.64,'ليلي'],[8.4,'ورقي'],[9.2,'أو'],[9.72,'نيون'],[10.16,'المسار'],[11.08,'ينحني'],[11.64,'والطائرة'],[12.54,'تعبر'],[13.08,'والمسافة'],[14.14,'تُحسب'],[14.58,'أمام'],[15,'عينك'],[15.48,'هذه'],[16.14,'مهارة'],[16.76,'الخرائط'],[17.34,'الوثائقية'],[18.06,'الحية'],[18.62,'قوالب'],[19.46,'ومسارات'],[20.3,'وخطوط'],[21.06,'تتحرك'],[21.78,'باحتراف'],[22.66,'تجدها'],[23.32,'لدى'],[23.6,'سالم'],[23.88,'الجداسي'],[24.78,'حيث'],[25.1,'تتحول'],[25.62,'الجغرافيا'],[26.34,'إلى'],[26.78,'حكاية']];
function useFonts(){const[h]=useState(()=>delayRender('fonts'))
useEffect(()=>{const fs=[new FontFace('Alexandria',`url(${staticFile('fonts/Alexandria-ExtraBold.ttf')})`,{weight:'800'}),new FontFace('Alexandria',`url(${staticFile('fonts/Alexandria-Medium.ttf')})`,{weight:'500'})]
Promise.all(fs.map(f=>f.load().then(x=>document.fonts.add(x)))).then(()=>continueRender(h)).catch(()=>continueRender(h));},[h]);}
type Pt=[number,number];
const cities:{name:string;lon:number;lat:number}[]=[{name:'جدة',lon:39.17,lat:21.49},{name:'الرياض',lon:46.68,lat:24.71},{name:'دبي',lon:55.27,lat:25.2}];
const proj=(lon:number,lat:number):Pt=>[30+(lon-32)/(63-32)*1020,800-(lat-12)/(33-12)*700];
const cityPts=cities.map(c=>proj(c.lon,c.lat));
function useGeo(file:string){const[paths,setPaths]=useState<string[]>([])
const[h]=useState(()=>delayRender(file))
useEffect(()=>{fetch(staticFile(file)).then(r=>r.json()).then(gj=>{const polys:number[][][]=[]
const walk=(g:any)=>{if(!g)return
if(g.type==='Polygon')polys.push(g.coordinates[0])
else if(g.type==='MultiPolygon')g.coordinates.forEach((p:any)=>polys.push(p[0]))
else if(g.type==='Feature')walk(g.geometry)
else if(g.type==='FeatureCollection')g.features.forEach(walk);}
walk(gj)
setPaths(polys.map(ring=>ring.map(([x,y],i)=>{const[px,py]=proj(x,y)
return `${i?'L':'M'}${px.toFixed(1)} ${py.toFixed(1)}`;}).join(' ')+' Z'))
continueRender(h);}).catch(()=>continueRender(h));},[file,h])
return paths;}
const routeD=`M${cityPts[0][0]} ${cityPts[0][1]} Q${(cityPts[0][0]+cityPts[1][0])/2} ${Math.min(cityPts[0][1],cityPts[1][1])-170} ${cityPts[1][0]} ${cityPts[1][1]} Q${(cityPts[1][0]+cityPts[2][0])/2} ${Math.min(cityPts[1][1],cityPts[2][1])-150} ${cityPts[2][0]} ${cityPts[2][1]}`;
const bez=(a:Pt,b:Pt,c:Pt,k:number):Pt=>[(1-k)*(1-k)*a[0]+2*(1-k)*k*b[0]+k*k*c[0],(1-k)*(1-k)*a[1]+2*(1-k)*k*b[1]+k*k*c[1]];
function planeAt(k:number){if(k<0.5)return bez(cityPts[0],[(cityPts[0][0]+cityPts[1][0])/2,Math.min(cityPts[0][1],cityPts[1][1])-170],cityPts[1],k*2)
return bez(cityPts[1],[(cityPts[1][0]+cityPts[2][0])/2,Math.min(cityPts[1][1],cityPts[2][1])-150],cityPts[2],(k-0.5)*2);}
const MapLayer:React.FC<{t:number;mode:number;zoom?:number}> = ({t,mode,zoom=1})=>{
 const paths=useGeo('maps/arabia-region-countries.geojson');
 const yemen=useGeo('maps/yemen.geojson');
 const draw=ss(t,5.2,10.2); const route=ss(t,10.1,14.6);
 const fills=['#252B6B','#E7D3A8','#341A6E']; const strokes=['#5963C9','#B99B5F','#7C4DFF'];
 const routeColor=mode===2?'#22D3EE':'#E11D2E';
 const [px,py]=planeAt(route);
 return <div style={{position:'absolute',inset:0,transform:`scale(${zoom}) translateY(${(1-zoom)*180}px)`,transformOrigin:'50% 55%'}}>
  <svg viewBox="0 0 1080 900" style={{position:'absolute',top:430,left:0,width:1080,height:900,overflow:'visible'}}>
   {paths.map((d,i)=><path key={i} d={d} fill={fills[mode]} stroke={strokes[mode]} strokeWidth={2.2} strokeLinejoin="round" opacity={0.96}/>)}
   {yemen.map((d,i)=><path key={'y'+i} d={d} fill="none" stroke={mode===1?'#8A6D2F':'#F8F5EE'} strokeWidth={4} strokeLinejoin="round" opacity={0.9}/>)}
<path d={routeD} fill="none" stroke={routeColor} strokeWidth={9} strokeLinecap="round" pathLength={100} strokeDasharray={100} strokeDashoffset={100*(1-Math.max(draw*0.72,route))} style={{filter:`drop-shadow(0 0 16px ${routeColor})`}}/>
{cityPts.map(([x,y],i)=>{const k=ss(t,5.8+i*1.4,6.5+i*1.4)
return <g key={i} opacity={k}><circle cx={x} cy={y} r={13+8*Math.sin(t*5+i)} fill={routeColor} stroke="#fff" strokeWidth={5}/><circle cx={x} cy={y} r={34} fill="none" stroke={routeColor} strokeWidth={3} opacity={0.45}/></g>;})}
  </svg>
{cityPts.map(([x,y],i)=><div key={i} style={{position:'absolute',left:x-62,top:430+y+34,width:124,textAlign:'center',fontSize:34,fontWeight:800,color:mode===1?'#3B2A12':'#fff',background:mode===1?'rgba(255,251,235,.88)':'rgba(5,8,30,.72)',borderRadius:12,padding:'4px 0',opacity:ss(t,6+i*1.4,6.7+i*1.4)}}>{cities[i].name}</div>)}
{t>10&&<div style={{position:'absolute',left:px-58,top:430+py-58,transform:`rotate(${18+Math.sin(t*3)*7}deg) scale(${0.7+ss(t,10.2,11)*0.45})`,filter:'drop-shadow(0 18px 24px rgba(0,0,0,.55))'}}><Plane size={116} color="#fff" fill="#fff" strokeWidth={1.4}/></div>}
 </div>;
};
const Caption:React.FC<{t:number;dark?:boolean}> = ({t,dark})=>{
 const visible=words.filter(w=>t>=w[0]-0.05);
 const start=Math.max(0,visible.length-7); const slice=visible.slice(start);
return <div style={{position:'absolute',bottom:118,left:64,right:64,textAlign:'center',direction:'rtl',fontSize:52,fontWeight:800,lineHeight:1.5,zIndex:20,textShadow:dark?'0 5px 26px rgba(0,0,0,.9)':'0 3px 18px rgba(255,255,255,.8)'}}>
  {slice.map(([at,w],i)=><span key={at} style={{color:i===slice.length-1?'#E11D2E':dark?'#fff':'#111827',opacity:0.35+0.65*ss(t,at,at+0.25)}}>{w} </span>)}
 </div>;
};
const Sfx:React.FC=()=>{const{fps}=useVideoConfig()
const cues:[number,string,number][]=[[0.2,'sfx/whoosh_soft_air_01.wav',0.08],[5.5,'sfx/ui_click_mechanical_soft_01.wav',0.1],[7.6,'sfx/ui-pop-sticker-02.wav',0.09],[8.4,'sfx/tick-05-metal-tick-1.wav',0.08],[10.1,'sfx/whoosh-fast-thin-03.wav',0.1],[14.7,'sfx/notification-02-chime-notification.wav',0.07],[18.6,'sfx/paper-05-ripping-paper.wav',0.08],[22.7,'sfx/Key_Lock_Door_01.wav',0.08]];
 return <>{cues.map(([at,f,v],i)=><Sequence key={i} from={Math.round(at*fps)} durationInFrames={75}><Audio src={staticFile(f)} volume={v}/></Sequence>)}</>;};

const Legend: React.FC<{t: number; mode: number}> = ({t, mode}) => {
  const items = [
    {label: 'محطة', color: '#E11D2E'},
    {label: 'مسار حي', color: mode === 2 ? '#22D3EE' : '#E11D2E'},
    {label: 'حدود حقيقية', color: mode === 1 ? '#8A6D2F' : '#F8F5EE'},
  ];
  return (
    <div
      style={{
        position: 'absolute',
        bottom: 250,
        right: 64,
        zIndex: 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        opacity: ss(t, 8.8, 9.5) * (1 - ss(t, 15, 15.6)),
      }}
    >
      {items.map((item, i) => (
        <div
          key={item.label}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            background: mode === 1 ? 'rgba(255,251,235,.9)' : 'rgba(5,8,30,.72)',
            color: mode === 1 ? '#2A1D08' : '#fff',
            borderRadius: 999,
            padding: '10px 20px',
            fontSize: 30,
            fontWeight: 800,
            transform: `translateX(${(1 - ss(t, 8.9 + i * 0.35, 9.5 + i * 0.35)) * 180}px)`,
          }}
        >
          <span style={{width: 22, height: 22, borderRadius: '50%', background: item.color}} />
          {item.label}
        </div>
      ))}
    </div>
  );
};
const ProgressRail: React.FC<{t: number}> = ({t}) => {
  const chapters = ['القصة', 'المدن', 'الشكل', 'المسار', 'القوالب', 'سالم'];
  const active = t < 5.2 ? 0 : t < 7.5 ? 1 : t < 10 ? 2 : t < 15.4 ? 3 : t < 22.5 ? 4 : 5;
  return (
    <div style={{position: 'absolute', top: 54, left: 64, right: 64, zIndex: 18, direction: 'rtl'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 27, fontWeight: 800}}>
        {chapters.map((c, i) => (
          <span key={c} style={{color: i === active ? '#E11D2E' : 'rgba(120,130,150,.75)'}}>{c}</span>
        ))}
      </div>
      <div style={{height: 6, background: 'rgba(120,130,150,.28)', borderRadius: 99, marginTop: 14, overflow: 'hidden'}}>
        <div style={{height: '100%', width: `${clamp(t / 29) * 100}%`, background: 'linear-gradient(90deg,#E11D2E,#FFD23F)'}} />
      </div>
    </div>
  );
};

export const MapSkillLive:React.FC=()=>{
 useFonts(); const frame=useCurrentFrame(); const{fps}=useVideoConfig(); const t=frame/fps;
 const mode=t<7.55?0:t<9.55?1:2;
const bg=t<5.2?'radial-gradient(900px 700px at 50% 38%,#ffffff,#E8EAF2 72%)':mode===1?'linear-gradient(180deg,#F7F0DC,#E9DFC8)':mode===2?'radial-gradient(1000px 800px at 50% 42%,#3B1470,#09051F 74%)':'radial-gradient(1000px 800px at 50% 42%,#16215E,#050816 76%)';
 const hook=spring({frame:Math.max(0,frame-8),fps,config:{damping:14,stiffness:130}});
 const panel=spring({frame:Math.max(0,(t-5.3)*fps),fps,config:{damping:16,stiffness:110}});
 const dist=Math.round(interpolate(ss(t,13.0,15.2),[0,1],[0,2536]));
 const zoom=interpolate(t,[5.2,10,15.4,18.5],[0.92,1.04,1.16,0.9],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
 const cards=ss(t,15.5,16.4); const close=ss(t,22.55,23.35);
 return <AbsoluteFill style={{background:bg,overflow:'hidden',fontFamily:'Alexandria',direction:'rtl'}}>
  <Sfx/>
<Img src={staticFile('textures/editorial-grain.png')} style={{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'cover',opacity:t<5.2?0.05:0.15,mixBlendMode:'screen'}}/>
  {t>=5.2&&t<22.7&&<MapLayer t={t} mode={mode} zoom={zoom}/>}
  {t<5.6&&<div style={{position:'absolute',inset:0,opacity:1-ss(t,4.9,5.6)}}>
    <div style={{position:'absolute',top:430,left:70,right:70,textAlign:'center',transform:`translateY(${(1-hook)*90}px) scale(${0.9+hook*0.1})`,filter:`blur(${(1-hook)*12}px)`}}>
      <div style={{fontSize:118,fontWeight:800,lineHeight:1.4,color:'#111827'}}>عندك <span style={{color:'#E11D2E'}}>قصة؟</span></div>
      <div style={{fontSize:58,fontWeight:800,lineHeight:1.55,color:'#4B5563',marginTop:34,opacity:ss(t,2.8,3.5)}}>حرّكها على</div>
<div style={{display:'inline-block',fontSize:92,fontWeight:800,lineHeight:1.35,color:'#fff',background:'#E11D2E',borderRadius:24,padding:'8px 46px 18px',marginTop:18,transform:`rotate(${-2+ss(t,3.7,4.4)*2}deg) scale(${0.75+ss(t,3.7,4.5)*0.25})`,boxShadow:'0 30px 70px rgba(225,29,46,.35)'}}>الخريطة</div>
    </div>
<div style={{position:'absolute',left:150+ss(t,0,5)*720,top:980-Math.sin(ss(t,0,5)*Math.PI)*260,width:34,height:34,borderRadius:'50%',background:'#E11D2E',boxShadow:'0 0 0 18px rgba(225,29,46,.16),0 0 60px rgba(225,29,46,.8)'}}/>
  </div>}
  {t>=5.2&&t<15.6&&<>
    <div style={{position:'absolute',top:118,left:64,right:64,display:'flex',justifyContent:'space-between',alignItems:'center',zIndex:12}}>
      <div style={{fontSize:66,fontWeight:800,color:mode===1?'#201708':'#fff'}}>اكتب مدنك</div>
      <div style={{fontSize:52,fontWeight:800,color:mode===1?'#201708':'#fff'}}>واختر الشكل</div>
    </div>
<div style={{position:'absolute',top:250,left:64,width:430,padding:30,borderRadius:26,background:'rgba(10,10,18,.88)',border:'2px solid rgba(255,255,255,.18)',boxShadow:'0 36px 80px rgba(0,0,0,.5)',transform:`translateX(${(1-panel)*-520}px) rotate(${(1-panel)*-5}deg)`,opacity:panel,zIndex:13,color:'#fff'}}>
      <div style={{fontSize:30,opacity:.75,marginBottom:18}}>الرحلة · 3 محطات</div>
{cities.map((c,i)=><div key={c.name} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'16px 18px',marginTop:12,borderRadius:16,background:i===1?'rgba(225,29,46,.22)':'rgba(255,255,255,.08)',border:i===1?'2px solid #E11D2E':'2px solid transparent',fontSize:36,fontWeight:800,opacity:ss(t,5.7+i*0.55,6.2+i*0.55)}}><span>{c.name}</span><MapPinned size={34} color="#FFD23F"/></div>)}
<div style={{display:'flex',gap:12,marginTop:24}}>{['ليلي','ورقي','نيون'].map((s,i)=><div key={s} style={{flex:1,textAlign:'center',padding:'12px 0',borderRadius:14,fontSize:31,fontWeight:800,background:mode===i?'#E11D2E':'rgba(255,255,255,.1)',color:'#fff'}}>{s}</div>)}</div>
    </div>
    <div style={{position:'absolute',top:300,right:72,textAlign:'center',zIndex:12,opacity:ss(t,7.5,8.2),transform:`scale(${0.8+ss(t,7.5,8.3)*0.2})`}}>
<div style={{fontSize:104,fontWeight:800,lineHeight:1.35,color:mode===1?'#171006':'#fff',border:'5px dashed #E11D2E',borderRadius:18,padding:'4px 34px 14px',position:'relative'}}>{mode===0?'ليلي':mode===1?'ورقي':'نيون'}<span style={{position:'absolute',right:-18,top:-18,width:34,height:34,borderRadius:'50%',background:'#E11D2E',border:'6px solid #fff'}}/></div>
    </div>
  </>}
{t>=12.7&&t<18.8&&<div style={{position:'absolute',bottom:370,left:300,right:300,textAlign:'center',background:'rgba(4,8,28,.9)',border:'3px solid rgba(34,211,238,.75)',borderRadius:28,padding:'22px 20px 28px',boxShadow:'0 34px 80px rgba(0,0,0,.55)',opacity:ss(t,12.8,13.5)*(1-ss(t,18.1,18.8)),transform:`translateY(${(1-ss(t,12.8,13.6))*90}px)`,zIndex:14}}>
    <div dir="ltr" style={{fontSize:82,fontWeight:800,color:'#fff',lineHeight:1.25}}>{dist.toLocaleString('en-US')} <span style={{fontSize:42,color:'#22D3EE'}}>كم</span></div>
    <div style={{fontSize:34,color:'#CBD5E1'}}>جدة ← الرياض ← دبي</div>
  </div>}
  {t>=15.4&&t<22.8&&<div style={{position:'absolute',inset:0,opacity:cards*(1-ss(t,22.2,22.8))}}>
    <div style={{position:'absolute',top:150,left:70,right:70,textAlign:'center',color:'#fff',zIndex:15}}>
      <div style={{fontSize:76,fontWeight:800,lineHeight:1.45}}>مهارة الخرائط الوثائقية الحية</div>
      <div style={{fontSize:40,color:'#FFD23F',marginTop:14}}>قوالب · مسارات · خطوط تتحرك</div>
    </div>
{[0,1,2].map(i=>{const k=spring({frame:Math.max(0,(t-16.1-i*0.55)*fps),fps,config:{damping:14,stiffness:105}})
return <div key={i} style={{position:'absolute',top:560+i*36,left:190+i*150,width:520,height:760,borderRadius:42,overflow:'hidden',background:i===0?'#101A52':i===1?'#EFE3C2':'#2A0A5E',border:'5px solid rgba(255,255,255,.75)',boxShadow:'0 50px 100px rgba(0,0,0,.6)',transform:`translateY(${(1-k)*650}px) rotate(${(i-1)*7}deg)`,opacity:k,zIndex:10+i}}>
      <Img src={staticFile('textures/torn-paper-light.png')} style={{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'cover',opacity:i===1?0.5:0.12}}/>
      <div style={{position:'absolute',top:54,left:36,right:36,textAlign:'center',fontSize:58,fontWeight:800,color:i===1?'#2A1D08':'#fff'}}>{['ليلي','ورقي','نيون'][i]}</div>
      <svg viewBox="0 0 520 430" style={{position:'absolute',top:170,left:0,width:520,height:430}}>
<path d="M70 340 Q190 150 275 250 T455 120" fill="none" stroke={i===2?'#22D3EE':'#E11D2E'} strokeWidth={9} strokeLinecap="round" pathLength={100} strokeDasharray={100} strokeDashoffset={100*(1-ss(t,17+i*0.5,19.5+i*0.5))}/>
<circle cx="70" cy="340" r="17" fill="#E11D2E" stroke="#fff" strokeWidth="6"/><circle cx="275" cy="250" r="17" fill="#E11D2E" stroke="#fff" strokeWidth="6"/><circle cx="455" cy="120" r="17" fill="#E11D2E" stroke="#fff" strokeWidth="6"/>
      </svg>
<div style={{position:'absolute',bottom:58,left:0,right:0,display:'flex',justifyContent:'center',gap:18,color:i===1?'#2A1D08':'#fff'}}><Route size={54}/><Layers3 size={54}/><Sparkles size={54}/></div>
    </div>;})}
  </div>}
  {t>=22.5&&<div style={{position:'absolute',inset:0,background:'radial-gradient(900px 760px at 50% 42%,#7F1D1D,#160404 76%)',opacity:close}}>
    <Img src={staticFile('textures/editorial-grain.png')} style={{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'cover',opacity:0.18,mixBlendMode:'screen'}}/>
    <div style={{position:'absolute',top:430,left:80,right:80,textAlign:'center',color:'#fff',transform:`translateY(${(1-close)*100}px) scale(${0.92+close*0.08})`}}>
<div style={{display:'flex',justifyContent:'center'}}><div style={{width:150,height:150,borderRadius:'50%',background:'radial-gradient(circle at 35% 30%,#FCA5A5,#DC2626 58%,#7F1D1D)',display:'grid',placeItems:'center',boxShadow:'0 0 90px rgba(220,38,38,.75)'}}><Route size={82} color="#fff"/></div></div>
      <div style={{fontSize:48,marginTop:42,opacity:.9}}>تجدها لدى</div>
      <div style={{fontSize:112,fontWeight:800,lineHeight:1.4}}>سالم الجداسي</div>
<div style={{display:'inline-flex',alignItems:'center',gap:16,background:'#E11D2E',borderRadius:999,padding:'16px 42px 22px',fontSize:46,fontWeight:800,marginTop:30}}><Download size={48}/>الخرائط الوثائقية الحية</div>
      <div style={{fontSize:42,color:'#FECACA',marginTop:38}}>حيث تتحول الجغرافيا إلى حكاية</div>
    </div>
  </div>}
  <Legend t={t} mode={mode} /><ProgressRail t={t} /><Caption t={t} dark={t>=5.2&&mode!==1}/>
 </AbsoluteFill>;
};
