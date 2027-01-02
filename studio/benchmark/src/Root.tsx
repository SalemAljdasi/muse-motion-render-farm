import React from 'react';
import {Composition} from 'remotion';
import {Collage, Documentary, Kinetic, Motion} from './films';
export const Root: React.FC = () => (<>
  <Composition id="BenchCollage" component={Collage} durationInFrames={360} fps={30} width={1080} height={1920} />
  <Composition id="BenchDocumentary" component={Documentary} durationInFrames={360} fps={30} width={1920} height={1080} />
  <Composition id="BenchKinetic" component={Kinetic} durationInFrames={360} fps={30} width={1080} height={1920} />
  <Composition id="BenchMotion" component={Motion} durationInFrames={360} fps={30} width={1080} height={1920} />
</>);
