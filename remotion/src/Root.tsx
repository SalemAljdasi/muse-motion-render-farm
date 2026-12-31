import React from 'react';import {Composition} from 'remotion';import {Luxury} from './Luxury';import {ShieldModel,LockModel,FingerModel,EyeModel} from './Models';
export const Root=()=><>
<Composition id="Luxury" component={Luxury} durationInFrames={360} fps={30} width={1080} height={1920}/>
<Composition id="ShieldModel" component={ShieldModel} durationInFrames={240} fps={30} width={1080} height={1920}/>
<Composition id="LockModel" component={LockModel} durationInFrames={240} fps={30} width={1080} height={1920}/>
<Composition id="FingerModel" component={FingerModel} durationInFrames={240} fps={30} width={1080} height={1920}/>
<Composition id="EyeModel" component={EyeModel} durationInFrames={240} fps={30} width={1080} height={1920}/>
</>;
