import React,{useEffect,useState} from 'react';
import {AbsoluteFill,useCurrentFrame,useVideoConfig,staticFile,Img,delayRender,continueRender} from 'remotion';
import {Moon,Heart,BookOpen,Sparkles,ShieldCheck,Clock,Smartphone,BellRing,Timer,Check,Cloud,Lock,Star,Wind} from 'lucide-react';
// assets/textures/editorial-grain.png assets/icons via lucide-react; fonts Alexandria + Amiri-Bold
const clamp=(v:number,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ss=(t:number,a:number,b:number)=>{const x=clamp((t-a)/(b-a));return x*x*(3-2*x);};
type Cfg={bg:string;fg:string;accent:string;title:string;source:string;handle:string;lines:string[];icons:any[];amiri?:boolean;dark?:boolean};
const Scene:React.FC<{c:Cfg}>=({c})=>{
 const frame=useCurrentFrame();const {fps,durationInFrames}=useVideoConfig();const t=frame/fps;const dur=durationInFrames/fps;
 const [h]=useState(()=>delayRender('fonts'));
 useEffect(()=>{const fs=[new FontFace('Alexandria',`url(${staticFile('fonts/Alexandria-ExtraBold.ttf')})`,{weight:'800'}),new FontFace('Amiri',`url(${staticFile('fonts/Amiri-Bold.ttf')})`,{weight:'700'})];Promise.all(fs.map(f=>f.load().then(x=>document.fonts.add(x)))).then(()=>continueRender(h)).catch(()=>continueRender(h));},[h]);
 const seg=dur/c.lines.length;const idx=Math.min(c.lines.length-1,Math.floor(t/seg));const local=t-idx*seg;
 const Icon=c.icons[idx%c.icons.length];
 const words=c.lines[idx].split(' ');const shown=Math.max(1,Math.ceil(words.length*clamp(local/(seg*0.75))));
 const particles=Array.from({length:36}).map((_,i)=>({x:(i*173)%1040+20,y:((i*211)+t*(12+i%5*4))%1780+40,r:2+(i%4),o:.18+.5*Math.abs(Math.sin(t+i))}));
 return <AbsoluteFill dir="rtl" style={{background:c.bg,color:c.fg,fontFamily:c.amiri?'Amiri,serif':'Alexandria,sans-serif',overflow:'hidden'}}>
  <div style={{position:'absolute',inset:0,background:`radial-gradient(circle at ${50+18*Math.sin(t*.25)}% ${28+10*Math.cos(t*.2)}%, ${c.accent}55, transparent 55%),radial-gradient(circle at 50% 92%, ${c.accent}33, transparent 50%)`}}/>
  <Img src={staticFile('textures/editorial-grain.png')} style={{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'cover',opacity:.14,mixBlendMode:c.dark?'screen':'multiply'}}/>
  {particles.map((p,i)=><div key={i} style={{position:'absolute',left:p.x,top:p.y,width:p.r*2,height:p.r*2,borderRadius:99,background:c.accent,opacity:p.o}}/>)}
  <div style={{position:'absolute',top:110,left:70,right:70,textAlign:'center',fontSize:44,fontWeight:800,letterSpacing:0,color:c.accent}}>{c.title}</div>
  <div style={{position:'absolute',top:330,left:0,right:0,display:'flex',justifyContent:'center'}}>
   <div style={{width:330,height:330,borderRadius:90,display:'flex',alignItems:'center',justifyContent:'center',background:c.dark?'rgba(255,255,255,.08)':'rgba(255,255,255,.55)',border:`4px solid ${c.accent}`,boxShadow:`0 40px 90px ${c.accent}55`,transform:`translateY(${Math.sin(t*1.6)*14}px) rotate(${Math.sin(t*.8)*3}deg) scale(${.92+.08*ss(local,0,.5)})`}}>
    <Icon size={190} color={c.accent} strokeWidth={1.6}/>
   </div>
  </div>
  <div style={{position:'absolute',top:800,left:64,right:64,minHeight:430,textAlign:'center',fontSize:c.amiri?76:66,lineHeight:1.5,fontWeight:800}}>
   {words.map((w,i)=><span key={i} style={{opacity:i<shown?1:.14,color:i===shown-1?c.accent:c.fg,transition:'none'}}>{w} </span>)}
  </div>
  <div style={{position:'absolute',bottom:250,left:0,right:0,display:'flex',justifyContent:'center',gap:14}}>{c.lines.map((_,i)=><div key={i} style={{width:i===idx?64:22,height:14,borderRadius:99,background:i<=idx?c.accent:(c.dark?'#ffffff33':'#00000022')}}/>)}</div>
  <div style={{position:'absolute',bottom:150,left:70,right:70,textAlign:'center',fontSize:38,lineHeight:1.45,color:c.accent,fontWeight:800}}>{c.source}</div>
  <div dir="ltr" style={{position:'absolute',bottom:74,left:0,right:0,textAlign:'center',fontSize:34,opacity:.85,fontFamily:'Alexandria,sans-serif'}}>{c.handle}</div>
 </AbsoluteFill>;
};
export const MishkatQuran01=()=><Scene c={{bg:'#101820',fg:'#f7efdd',accent:'#d9a441',dark:true,amiri:true,title:'سورة الشرح',source:'الشرح 94 : 1-8 • تلاوة عاقب عزيز',handle:'@mishkat.aldhikr',icons:[Moon,Star,BookOpen,Sparkles,Heart,Wind],lines:['أَلَمْ نَشْرَحْ لَكَ صَدْرَكَ','وَوَضَعْنَا عَنكَ وِزْرَكَ','الَّذِي أَنقَضَ ظَهْرَكَ','وَرَفَعْنَا لَكَ ذِكْرَكَ','فَإِنَّ مَعَ الْعُسْرِ يُسْرًا','إِنَّ مَعَ الْعُسْرِ يُسْرًا','فَإِذَا فَرَغْتَ فَانصَبْ','وَإِلَىٰ رَبِّكَ فَارْغَب']}}/>;
export const MishkatDua01=()=><Scene c={{bg:'#0d2b26',fg:'#f7efdd',accent:'#e3b959',dark:true,amiri:true,title:'دعاء ذي النون',source:'الأنبياء 21 : 87-88',handle:'@mishkat.aldhikr',icons:[Moon,Heart,Sparkles,Star],lines:['لَّا إِلَٰهَ إِلَّا أَنتَ','سُبْحَانَكَ','إِنِّي كُنتُ مِنَ الظَّالِمِينَ','فاستجبنا له ونجيناه من الغم']}}/>;
export const MishkatStory01=()=><Scene c={{bg:'#f7efdd',fg:'#17202a',accent:'#0b6b4f',title:'الطمأنينة أهم من السعادة',source:'موعظة الشيخ محمد حسان',handle:'@mishkat.aldhikr',icons:[Heart,Sparkles,ShieldCheck,Clock,Star,Moon],lines:['الطمأنينة سكون وأمن','الطمأنينة نور وثقة وسكينة','يفيضها الله على قلوب المؤمنين','فالقلب المتصل بالله لا يضطرب','اذكر ربك تجد سكينتك','واطمئن بذكر الله']}}/>;
export const SosoStickman02=()=><Scene c={{bg:'#10131f',fg:'#fff6e9',accent:'#f59e0b',dark:true,title:'هاتفك يسرق ساعتين؟',source:'ثلاث حركات توقف النزيف الآن',handle:'@soso.ai.safety',icons:[Smartphone,BellRing,Clock,Timer,Check,ShieldCheck],lines:['هاتفك لا يسرق وقتك دفعة واحدة','تنظر دقيقة فتجد ساعتين اختفتا','أوقف الإشعارات غير المهمة','ضع الهاتف بعيداً أثناء العمل','حدّد وقتاً للتصفح وأغلق فوراً','الهاتف أداة في يدك لا قائد ليومك']}}/>;
export const Soso3d02=()=><Scene c={{bg:'#07101d',fg:'#ffffff',accent:'#1ad1c5',dark:true,title:'كيف يُخدَع الأذكياء؟',source:'تحقق قبل أن تثق',handle:'@SosoDigitalSafety',icons:[ShieldCheck,Lock,Clock,Smartphone,Cloud,Check],lines:['الخدعة تبدأ برسالة عاجلة','الاستعجال يطفئ التفكير','الرابط المقلد يشبه الأصلي','رمز التحقق لا يُشارك أبداً','توقف وتحقق من المصدر','بابك مقفل وأنت بأمان']}}/>;
