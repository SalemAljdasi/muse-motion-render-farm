// assets/maps/yemen.geojson assets/textures/editorial-grain.png assets/textures/torn-paper-light.png assets/icons/ lucide-react assets/sfx/
import React,{useEffect,useState} from 'react';
import {AbsoluteFill,useCurrentFrame,useVideoConfig,staticFile,Img,delayRender,continueRender,spring} from 'remotion';
import {Sparkles,Map,Layers,Check,Cloud,MoonStar} from 'lucide-react';
const GOLD='#E8A838',IVORY='#F8F5EE',OBS='#0B0D10';
const W:[string,number][]=[["في", 0.0], ["خمسين", 0.44], ["ثانية", 1.02], ["فقط", 1.56], ["سأريك", 2.4], ["شيئاً", 3.06], ["لا", 3.52], ["يفعله", 3.72], ["أي", 4.32], ["ذكاء", 4.64], ["اصطناعي", 5.12], ["عادي", 5.88], ["أنا", 6.6], ["سالم", 7.14], ["وهذه", 7.92], ["أداتي", 8.46], ["نقطة", 9.26], ["واحدة", 10.12], ["تتحول", 10.94], ["إلى", 11.64], ["فكرة", 11.94], ["ثم", 12.72], ["إلى", 13.1], ["عالم", 13.34], ["يتحرك", 13.78], ["على", 14.68], ["إيقاع", 15.0], ["كل", 15.48], ["كلمة", 15.78], ["نحلّل", 16.76], ["النص", 17.34], ["نصنع", 18.1], ["خريطة", 18.6], ["حقيقية", 19.24], ["لا", 20.08], ["رسماً", 20.42], ["بدائياً", 20.64], ["نحوّل", 20.8], ["المعلومة", 21.28], ["إلى", 22.32], ["كولاج", 23.06], ["حي", 23.3], ["ونبني", 23.8], ["شخصية", 24.54], ["تتفاعل", 25.02], ["معك", 25.58], ["وقائمة", 26.36], ["تتكشّف", 27.04], ["لحظة", 27.64], ["بلحظة", 28.48], ["ومع", 29.04], ["كلام", 29.64], ["الله", 30.4], ["أو", 30.76], ["الموعظة", 31.06], ["يهدأ", 31.56], ["المشهد", 32.48], ["كله", 33.04], ["احتراماً", 33.56], ["للمعنى", 34.1], ["وجمال", 35.04], ["الخط", 35.76], ["وكل", 36.4], ["هذا", 36.8], ["لا", 37.54], ["يُرندر", 37.9], ["على", 38.6], ["جهاز", 39.1], ["واحد", 39.28], ["بل", 39.68], ["يتوزّع", 40.52], ["بالتوازي", 40.68], ["على", 41.24], ["السحابة", 41.92], ["بدقة", 42.12], ["كاملة", 42.86], ["وصفر", 43.38], ["تنازل", 44.04], ["النتيجة", 44.74], ["موشن", 45.64], ["له", 46.48], ["هوية", 47.2], ["ويصنع", 47.42], ["الفرق", 48.24], ["الفرق", 48.88]];
const YEMEN="M696 20 L717 74 L742 136 L753 159 L776 211 L764 216 L741 225 L714 251 L711 261 L714 276 L715 292 L701 299 L689 305 L688 308 L675 312 L664 319 L654 326 L602 340 L567 358 L557 358 L513 373 L494 384 L483 398 L477 405 L473 411 L461 423 L445 427 L425 429 L411 422 L380 444 L315 473 L285 473 L260 477 L232 491 L204 511 L200 522 L195 524 L197 520 L196 521 L191 523 L188 526 L184 529 L176 529 L171 523 L154 535 L141 537 L138 537 L125 540 L114 535 L101 529 L90 533 L85 518 L81 509 L75 496 L73 461 L69 436 L57 408 L51 386 L53 389 L52 375 L51 371 L48 362 L45 354 L49 355 L44 341 L33 328 L25 326 L30 322 L31 320 L38 328 L38 314 L36 305 L31 293 L34 284 L40 274 L38 236 L41 232 L49 224 L59 209 L65 205 L67 198 L62 183 L63 169 L70 158 L84 140 L106 154 L116 156 L123 153 L135 149 L165 149 L224 156 L321 162 L353 186 L389 135 L460 68 L536 45 L628 30 Z M787 579 L789 579 L790 579 L791 579 L792 579 L792 580 L789 580 L788 580 L787 579 Z M773 575 L774 575 L776 576 L776 577 L776 578 L775 578 L774 579 L771 578 L770 576 L769 576 L769 575 L770 575 L771 575 L772 574 L772 574 L773 575 Z M719 573 L721 574 L725 573 L726 573 L726 573 L726 574 L725 574 L724 575 L725 576 L726 577 L724 577 L723 577 L722 577 L718 576 L715 576 L715 576 L714 574 L714 574 L713 574 L712 575 L711 575 L710 575 L710 573 L710 573 L709 573 L708 572 L707 573 L706 573 L705 572 L705 572 L703 571 L702 570 L704 570 L705 569 L706 569 L708 570 L711 572 L712 572 L713 572 L716 573 L719 573 Z M83 534 L84 535 L84 535 L85 536 L85 537 L84 538 L83 537 L82 536 L82 536 L81 536 L81 536 L81 535 L81 534 L82 534 L83 534 Z M875 545 L877 545 L878 544 L879 544 L880 544 L879 545 L877 546 L875 547 L874 547 L873 547 L873 550 L870 551 L868 552 L865 553 L862 553 L859 554 L858 554 L857 557 L856 557 L854 558 L852 560 L851 560 L849 560 L846 561 L845 560 L843 561 L842 562 L840 562 L840 562 L839 561 L837 562 L834 562 L825 564 L822 565 L818 564 L814 563 L811 562 L809 560 L808 559 L807 557 L806 555 L804 554 L801 552 L794 547 L792 545 L792 545 L792 544 L794 545 L796 545 L797 544 L797 543 L798 543 L798 541 L798 540 L798 536 L799 535 L800 535 L803 534 L804 533 L805 532 L805 531 L807 531 L811 532 L813 532 L815 532 L817 532 L819 535 L824 539 L827 540 L830 540 L832 538 L832 536 L834 536 L836 536 L837 537 L839 536 L842 537 L844 535 L845 534 L847 533 L848 532 L850 532 L851 533 L852 534 L853 535 L854 535 L855 534 L856 534 L856 535 L857 536 L858 536 L860 536 L861 538 L862 538 L864 539 L867 540 L870 542 L872 542 L875 545 Z M32 447 L35 445 L37 444 L38 445 L38 447 L35 449 L35 451 L34 452 L30 454 L30 454 L30 453 L30 453 L30 453 L31 451 L32 447 Z M35 421 L36 421 L38 423 L38 424 L38 425 L37 428 L37 431 L37 432 L37 433 L35 433 L36 431 L34 430 L33 429 L32 428 L31 427 L31 427 L30 425 L31 424 L33 423 L34 421 L35 421 Z M26 309 L25 310 L24 311 L25 311 L25 311 L24 312 L24 312 L23 313 L23 313 L23 313 L24 313 L25 312 L26 313 L26 314 L25 317 L25 318 L25 318 L25 319 L24 319 L25 320 L25 319 L25 320 L23 322 L23 323 L22 323 L21 322 L20 321 L20 319 L21 317 L21 313 L22 312 L23 311 L23 310 L24 309 L24 309 L26 308 L26 308 L26 309 Z";
const clamp=(v:number,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ss=(t:number,a:number,b:number)=>{const x=clamp((t-a)/(b-a));return x*x*(3-2*x);};
const ACTS=[[0,6.6,'01 / البداية'],[6.6,16.4,'02 / الهوية'],[16.4,24.5,'03 / الخريطة والكولاج'],[24.5,29.6,'04 / الشخصية والقائمة'],[29.6,36.8,'05 / السكينة'],[36.8,99,'06 / السحابة']] as const;
export const DirectorCut:React.FC=()=>{
 const frame=useCurrentFrame();const {fps}=useVideoConfig();const t=frame/fps;
 const [h]=useState(()=>delayRender());
 useEffect(()=>{const fs=[new FontFace('Alexandria',`url(${staticFile('fonts/Alexandria-ExtraBold.ttf')})`,{weight:'800'}),new FontFace('Alexandria',`url(${staticFile('fonts/Alexandria-Medium.ttf')})`,{weight:'500'}),new FontFace('Amiri',`url(${staticFile('fonts/Amiri-Bold.ttf')})`,{weight:'700'})];Promise.all(fs.map(f=>f.load().then(x=>document.fonts.add(x)))).then(()=>continueRender(h)).catch(()=>continueRender(h));},[h]);
 const act=ACTS.findIndex(a=>t>=a[0]&&t<a[1]);const ai=act<0?5:act;
 const phrase=W.filter(w=>w[1]>=ACTS[ai][0]&&w[1]<ACTS[ai][1]);
 const sparkX=540+Math.sin(t*.9)*260,sparkY=620+Math.cos(t*1.3)*180;
 const bg=ai===4?'linear-gradient(180deg,#0E1F1B,#162B24)':ai===2?'linear-gradient(180deg,#14100B,#241A0E)':'radial-gradient(900px 700px at 50% 32%,#1d2129,#0B0D10 70%)';
 const cam=1+Math.sin(t*.7)*.015+(ai===0?ss(t,0,6.6)*.12:0);
 const steps=['نحلّل النص','نبني الشخصية','نكشف القائمة'];
 const done=t<25?0:t<27?1:t<28.5?2:3;
 return <AbsoluteFill style={{background:bg,fontFamily:'Alexandria',direction:'rtl',overflow:'hidden',color:IVORY}}>
  <Img src={staticFile('textures/editorial-grain.png')} style={{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'cover',opacity:.16,mixBlendMode:'screen'}}/>
  <div style={{position:'absolute',inset:0,transform:`scale(${cam})`}}>
  <div style={{position:'absolute',top:70,right:70,left:70,display:'flex',justifyContent:'space-between',fontSize:30,letterSpacing:2,color:GOLD}}><span>{ACTS[ai][2]}</span><span dir="ltr">SALEM / DIRECTOR CUT</span></div>
  {/* hero spark */}
  <div style={{position:'absolute',left:sparkX-16,top:sparkY-16,width:32,height:32,borderRadius:'50%',background:`radial-gradient(circle,#fff,${GOLD} 45%,transparent 72%)`,boxShadow:`0 0 70px 28px rgba(232,168,56,.75)`,zIndex:5}}/>
  {ai===0&&<div style={{position:'absolute',top:560,left:90,right:90,display:'flex',gap:10,alignItems:'center',justifyContent:'center',direction:'ltr'}}>{Array.from({length:42}).map((_,i)=><div key={i} style={{width:10,height:30+Math.abs(Math.sin(t*6+i))*(60+120*ss(t,.4,2)),borderRadius:6,background:i%5?GOLD:IVORY,opacity:.9}}/>)}</div>}
  {ai===1&&<div style={{position:'absolute',top:430,left:190,width:700,height:700}}>{Array.from({length:90}).map((_,i)=>{const a=i*.42+t*.8,r=18+i*3.6;return <div key={i} style={{position:'absolute',left:350+Math.cos(a)*r,top:350+Math.sin(a)*r,width:8+i*.12,height:8+i*.12,borderRadius:'50%',background:GOLD,opacity:.25+i/130}}/>})}<div style={{position:'absolute',inset:210,display:'grid',placeItems:'center',fontSize:120,fontWeight:800,color:GOLD}}>س</div></div>}
  {ai===2&&<>
    <svg viewBox="0 0 900 600" style={{position:'absolute',top:360,left:90,width:900,height:600,opacity:1-ss(t,21.3,22.3)}}><path d={YEMEN} fill="rgba(232,168,56,.14)" stroke={GOLD} strokeWidth={5} strokeLinejoin="round"/></svg>
    <div style={{position:'absolute',top:380,left:110,right:110,height:620,opacity:ss(t,21.3,22.3),transform:`rotate(${-3+ss(t,21.3,24)*3}deg) translateY(${(1-ss(t,21.3,22.3))*80}px)`}}>
      <Img src={staticFile('textures/torn-paper-light.png')} style={{width:'100%',height:'100%',objectFit:'cover',borderRadius:8,boxShadow:'0 40px 80px rgba(0,0,0,.6)'}}/>
      <div style={{position:'absolute',inset:60,color:'#241A0E'}}><div style={{fontSize:72,fontWeight:800,lineHeight:1.4}}>كولاج حي</div><div style={{height:18,background:GOLD,width:`${ss(t,22,24)*80}%`,marginTop:30}}/><div style={{fontSize:40,marginTop:36,lineHeight:1.5}}>معلومة تتحول إلى مشهد<br/>طبقة فوق طبقة بعمق حقيقي</div></div>
    </div></>}
  {ai===3&&<>
    <div style={{position:'absolute',top:430,left:120,width:300,height:560}}>
      <div style={{position:'absolute',left:95,top:Math.abs(Math.sin(t*5))*-18,width:110,height:110,borderRadius:'50%',border:`16px solid ${IVORY}`}}/>
      <div style={{position:'absolute',left:145,top:130,width:16,height:190,background:IVORY,borderRadius:8,transform:`rotate(${Math.sin(t*5)*8}deg)`,transformOrigin:'top'}}/>
      <div style={{position:'absolute',left:60,top:165,width:150,height:16,background:GOLD,borderRadius:8,transform:`rotate(${-38+Math.sin(t*4)*18}deg)`,transformOrigin:'right'}}/>
      <div style={{position:'absolute',left:150,top:165,width:170,height:16,background:GOLD,borderRadius:8,transform:`rotate(${28+Math.cos(t*4)*14}deg)`,transformOrigin:'left'}}/>
      <div style={{position:'absolute',left:105,top:315,width:16,height:210,background:IVORY,borderRadius:8,transform:`rotate(${Math.sin(t*5)*26}deg)`,transformOrigin:'top'}}/>
      <div style={{position:'absolute',left:165,top:315,width:16,height:210,background:IVORY,borderRadius:8,transform:`rotate(${-Math.sin(t*5)*26}deg)`,transformOrigin:'top'}}/>
    </div>
    <div style={{position:'absolute',top:470,right:80,width:520,background:'rgba(248,245,238,.96)',color:'#17130C',borderRadius:28,padding:36,boxShadow:'0 36px 70px rgba(0,0,0,.55)'}}>
      <div dir="ltr" style={{fontSize:34,fontWeight:800,color:'#B86A00'}}>{done}/3</div>
      {steps.map((s,i)=><div key={s} style={{display:'flex',gap:16,alignItems:'center',marginTop:26,opacity:i<done?.55:i===done?1:.35,transform:`translateX(${(1-ss(t,24.8+i*1.2,25.4+i*1.2))*60}px)`}}><div style={{width:52,height:52,borderRadius:'50%',background:i<done?'#12a150':GOLD,display:'grid',placeItems:'center',color:'#fff'}}>{i<done?<Check size={32}/>:<span style={{fontSize:28,fontWeight:800}}>{i+1}</span>}</div><div style={{fontSize:40,fontWeight:800,textDecoration:i<done?'line-through':'none'}}>{s}</div></div>)}
    </div></>}
  {ai===4&&<div style={{position:'absolute',top:420,left:120,right:120,textAlign:'center'}}>
    <div style={{margin:'0 auto',width:640,height:640,border:`3px solid rgba(232,168,56,.7)`,borderRadius:'320px 320px 24px 24px',display:'grid',placeItems:'center',background:'radial-gradient(circle at 50% 35%,rgba(232,168,56,.22),transparent 65%)'}}>
      <div style={{fontFamily:'Amiri',fontSize:92,lineHeight:1.6,color:'#F3D9A0',padding:40}}>ذكر الله<br/>طمأنينة القلب</div>
    </div></div>}
  {ai===5&&<>
    {t<45.6?<div style={{position:'absolute',top:400,left:90,right:90,display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:22,direction:'ltr'}}>
      {[Sparkles,Map,Layers,Check,MoonStar,Cloud].map((Icon,i)=><div key={i} style={{height:300,borderRadius:24,background:i%2?'rgba(232,168,56,.16)':'rgba(248,245,238,.09)',border:`2px solid rgba(232,168,56,.55)`,display:'grid',placeItems:'center',transform:`scale(${.7+ss(t,37+i*.5,38+i*.5)*.3}) rotateY(${Math.sin(t*2+i)*12}deg)`}}><Icon size={110} color={GOLD}/></div>)}
    </div>:<div style={{position:'absolute',top:560,left:70,right:70,textAlign:'center',opacity:ss(t,45.6,46.4),transform:`scale(${.92+ss(t,45.6,46.6)*.08})`}}>
      <div style={{fontSize:88,fontWeight:800,lineHeight:1.45}}>منظومة المهارات<br/><span style={{color:GOLD}}>المتكاملة</span></div>
      <div style={{fontSize:38,marginTop:34,color:'#E9DFC8'}}>موشن له هوية • رندر سحابي متوازٍ • صفر تنازل</div>
    </div>}
  </>}
  {/* captions word by word */}
  <div style={{position:'absolute',bottom:210,left:70,right:70,textAlign:'center',fontSize:58,fontWeight:800,lineHeight:1.5,minHeight:180}}>
    {phrase.map(([w,at],i)=><span key={i} style={{opacity:t>=at?1:.14,color:t>=at&&t<at+.7?GOLD:IVORY,textShadow:'0 4px 24px rgba(0,0,0,.8)'}}>{w} </span>)}
  </div>
  </div>
  <div style={{position:'absolute',bottom:54,left:70,right:70,height:3,background:'rgba(248,245,238,.22)'}}><div style={{height:'100%',width:`${clamp(t/49.53)*100}%`,background:GOLD}}/></div>
 </AbsoluteFill>;
};
