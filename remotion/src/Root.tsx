import React from 'react';import {Composition} from 'remotion';import {Luxury} from './Luxury';import {ShieldModel,LockModel,FingerModel,EyeModel} from './Models';import {Privacy15} from './Privacy15';import {Phishing} from './Phishing';import {Smart45} from './Smart45';import {Show01,Show02,Show03,Show04} from './Showcase';
export const Root=()=><>
<Composition id="Luxury" component={Luxury} durationInFrames={360} fps={30} width={1080} height={1920}/>
<Composition id="ShieldModel" component={ShieldModel} durationInFrames={240} fps={30} width={1080} height={1920}/>
<Composition id="LockModel" component={LockModel} durationInFrames={240} fps={30} width={1080} height={1920}/>
<Composition id="FingerModel" component={FingerModel} durationInFrames={240} fps={30} width={1080} height={1920}/>
<Composition id="EyeModel" component={EyeModel} durationInFrames={240} fps={30} width={1080} height={1920}/>
<Composition id="Privacy15" component={Privacy15} durationInFrames={450} fps={30} width={1080} height={1920}/>
<Composition id="Phishing" component={Phishing} durationInFrames={450} fps={30} width={1080} height={1920}/><Composition id="Smart45" component={Smart45} durationInFrames={1500} fps={30} width={1080} height={1920}/><Composition id="Show01" component={Show01} durationInFrames={390} fps={30} width={1080} height={1920}/><Composition id="Show02" component={Show02} durationInFrames={390} fps={30} width={1080} height={1920}/><Composition id="Show03" component={Show03} durationInFrames={365} fps={30} width={1080} height={1920}/><Composition id="Show04" component={Show04} durationInFrames={420} fps={30} width={1080} height={1920}/></>;
