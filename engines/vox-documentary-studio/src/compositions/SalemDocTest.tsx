import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {FilmPaperOverlay, HandDrawnAnnotation, VoxDataChart, VoxMapCanvas} from '../components/vox';
import timeline from '../data/salem-doc-timeline.json';
import mapData from '../data/yemen-map.json';

const font = 'AlexandriaVox, sans-serif';
const scriptWords='من مأرب تبدأ الحكاية مدينة صنعتها القوافل والسدود وربطت اليمن بطرق التجارة القديمة على الخريطة كل سهم يحكي رحلة وكل دبوس يثبت شاهداً هكذا تتحول الجغرافيا إلى ذاكرة حية'.split(' ');
const phrases: {text: string; start: number; end: number}[] = [];
for (let i = 0; i < timeline.words.length; i += 5) { const group=timeline.words.slice(i,i+5); phrases.push({text:scriptWords.slice(i,i+5).join(' '),start:group[0].start,end:group[group.length-1].end}); }
const Caption: React.FC = () => {
  const frame = useCurrentFrame(); const t = frame / 30;
  const active = phrases.find((p) => t >= p.start && t <= p.end + 0.25);
  if (!active) return null;
  return <div dir="rtl" style={{position:'absolute',left:90,right:90,bottom:44,display:'flex',justifyContent:'center',zIndex:50}}>
    <div style={{fontFamily:font,fontWeight:800,fontSize:42,lineHeight:1.45,color:'#fff',background:'rgba(10,12,16,.78)',padding:'16px 34px',borderRadius:24,textAlign:'center',maxWidth:1100}}>{active.text}</div>
  </div>;
};
const Title: React.FC = () => {
  const frame=useCurrentFrame(); const {fps}=useVideoConfig();
  const s=spring({frame,fps,config:{damping:14,stiffness:160,mass:.8}});
  const y=interpolate(s,[0,1],[90,0]); const scale=interpolate(frame,[0,150],[1.08,1]);
  return <AbsoluteFill style={{background:'#ECE8DF',overflow:'hidden'}}>
    <div style={{position:'absolute',inset:0,transform:`scale(${scale})`,background:'radial-gradient(circle at 70% 25%,#F4D03F55,transparent 38%),linear-gradient(145deg,#ECE8DF,#D8CDB8)'}}/>
    <div dir="rtl" style={{position:'absolute',top:110,left:80,right:80,textAlign:'center',transform:`translateY(${y}px)`,opacity:s}}>
      <div style={{fontFamily:font,fontSize:34,fontWeight:800,color:'#C0392B',letterSpacing:0}}>وثائقي خرائطي</div>
      <div style={{fontFamily:font,fontSize:104,fontWeight:900,lineHeight:1.35,color:'#161616'}}>من مأرب<br/>تبدأ الحكاية</div>
      <div style={{margin:'34px auto 0',width:520,height:18,background:'#F4D03F',transform:'rotate(-1deg)'}}/>
      <div style={{fontFamily:font,fontSize:40,fontWeight:700,lineHeight:1.5,color:'#3B352C',marginTop:42}}>قوافل وسدود وطرق تجارة قديمة</div>
    </div>
    <HandDrawnAnnotation variant="circle" width={620} height={250} startFrame={55} durationFrames={28} style={{position:'absolute',left:650,top:250}}/>
  </AbsoluteFill>;
};
const MapScene: React.FC = () => {
  const pins=mapData.pins as Record<string,number[]>;
  return <AbsoluteFill style={{background:'#CFC4AE'}}>
    <VoxMapCanvas seaColor="#B9C4BE" geographySvg={<>{mapData.paths.map((d,i)=><path key={i} d={d} fill="#E8DFC9" stroke="#4A4034" strokeWidth={5} strokeLinejoin="round"/>)}</>}
      routes={[
        {d:`M${pins.Marib[0]} ${pins.Marib[1]} C650 650 620 760 ${pins.Aden[0]} ${pins.Aden[1]}`,startFrame:25,durationFrames:65,color:'#C0392B',strokeWidth:10,arrowPolygon:`${pins.Aden[0]},${pins.Aden[1]} ${pins.Aden[0]-34},${pins.Aden[1]-8} ${pins.Aden[0]-8},${pins.Aden[1]-38}`},
        {d:`M${pins.Sanaa[0]} ${pins.Sanaa[1]} C470 520 500 535 ${pins.Marib[0]} ${pins.Marib[1]}`,startFrame:70,durationFrames:55,color:'#8A5A12',strokeWidth:8},
      ]}
      pins={[
        {x:pins.Marib[0],y:pins.Marib[1],label:'MARIB',labelX:pins.Marib[0]+28,labelY:pins.Marib[1]-28,pulseStartFrame:10},
        {x:pins.Sanaa[0],y:pins.Sanaa[1],label:'SANAA',labelX:pins.Sanaa[0]-118,labelY:pins.Sanaa[1]-28,pulseStartFrame:65},
        {x:pins.Aden[0],y:pins.Aden[1],label:'ADEN',labelX:pins.Aden[0]+28,labelY:pins.Aden[1]+28,pulseStartFrame:88},
      ]}
      tags={[{x:1250,y:300,text:'ROUTE',startFrame:95},{x:1250,y:430,text:'EVIDENCE',startFrame:130}]}
      camera={{startScale:1.15,endScale:1.55,xRange:[80,-80],yRange:[30,-50],durationFrames:210,origin:'38% 58%'}}
      scaleText="YEMEN • REAL GEOJSON"/>
    <div dir="rtl" style={{position:'absolute',top:54,left:70,right:70,textAlign:'center',fontFamily:font,fontSize:64,fontWeight:900,color:'#161616',textShadow:'0 3px 0 #ECE8DF'}}>الخريطة تتكلم</div>
  </AbsoluteFill>;
};
const Finale: React.FC = () => {
  const frame=useCurrentFrame(); const {fps}=useVideoConfig(); const s=spring({frame:frame-55,fps,config:{damping:13,stiffness:180}});
  return <AbsoluteFill style={{background:'#1A1714',overflow:'hidden'}}>
    <div style={{position:'absolute',inset:0,background:'radial-gradient(circle at 50% 38%,#D9933B44,transparent 45%)'}}/>
    <div style={{position:'absolute',top:90,left:260,right:260}}>
      <VoxDataChart variant="counter" mode="dark" title="محطات على الطريق" kicker="MARIB • SANAA • ADEN" counterTarget={3} counterLabel="شواهد مترابطة" startFrame={5} durationFrames={55}/>
    </div>
    <div dir="rtl" style={{position:'absolute',left:80,right:80,bottom:150,textAlign:'center',opacity:Math.max(0,s),transform:`translateY(${interpolate(s,[0,1],[70,0])}px)`}}>
      <div style={{fontFamily:font,fontSize:72,fontWeight:900,lineHeight:1.45,color:'#F5F1E8'}}>الجغرافيا<br/><span style={{color:'#F4D03F'}}>ذاكرة حية</span></div>
      <div style={{fontFamily:font,fontSize:42,fontWeight:800,color:'#DFD5C3',marginTop:28}}>سالم</div>
    </div>
  </AbsoluteFill>;
};
export const SalemDocTest: React.FC = () => <>
  <style>{`@font-face{font-family:AlexandriaVox;src:url(${staticFile('fonts/Alexandria-ExtraBold.ttf')}) format('truetype');font-weight:700 900}`}</style>
  <AbsoluteFill style={{background:'#1A1714'}}>
    <Sequence durationInFrames={165}><Title/></Sequence>
    <Sequence from={150} durationInFrames={330}><MapScene/></Sequence>
    <Sequence from={465} durationInFrames={285}><Finale/></Sequence>
    <Audio src={staticFile('audio/salem-doc.wav')} volume={1}/>
    <Sequence from={8}><Audio src={staticFile('audio/sfx/paper-whoosh.wav')} volume={0.5}/></Sequence>
    <Sequence from={150}><Audio src={staticFile('audio/sfx/paper-whoosh.wav')} volume={0.55}/></Sequence>
    <Sequence from={205}><Audio src={staticFile('audio/sfx/stamp-slam.wav')} volume={0.45}/></Sequence>
    <Sequence from={465}><Audio src={staticFile('audio/sfx/shutter-click.wav')} volume={0.5}/></Sequence>
    <Caption/>
    <FilmPaperOverlay grainOpacity={0.09} vignetteStrength={0.42} mode="paper"/>
  </AbsoluteFill>
</>;
export const SALEM_DOC_FRAMES=750;
