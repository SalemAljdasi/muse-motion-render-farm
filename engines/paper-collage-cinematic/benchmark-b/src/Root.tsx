import React from "react";
import {Composition} from "remotion";
import {SalemB} from "./SalemB";
export const Root: React.FC = () => (
  <Composition id="SalemB" component={SalemB} durationInFrames={1039} fps={30} width={1080} height={1920} />
);
