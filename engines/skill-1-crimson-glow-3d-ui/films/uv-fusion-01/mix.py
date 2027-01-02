#!/usr/bin/env python3
"""Leda VO offset 0.4s + original @crimson3d SFX, zero music, -15 LUFS."""
import subprocess, sys
SFX="engines/skill-1-crimson-glow-3d-ui/assets/sfx"
VO="engines/skill-1-crimson-glow-3d-ui/films/uv-fusion-01/assets/vo.wav"
CUES=[("whoosh.wav",.1,-13),("pop.wav",1.22,-11),("pop.wav",2.3,-13),("whoosh.wav",4.3,-15),
("ui_click.wav",6.5,-14),("whoosh.wav",8.3,-15),("pop.wav",10.3,-13),("pop.wav",11.7,-14),
("ribbon_wipe.wav",14.2,-11),("pop.wav",15.8,-12),("ui_click.wav",17.8,-13),("ui_click.wav",18.9,-13),
("ui_click.wav",20.4,-12),("pop.wav",22.3,-12),("chime_outro.wav",25.6,-12)]
cmd=["ffmpeg","-y","-v","error","-i",VO]
for f,_,_ in CUES: cmd+=["-i",f"{SFX}/{f}"]
parts=["[0:a]adelay=400|400,apad=whole_dur=28[vo]"]; labels=["[vo]"]
for i,(_,at,g) in enumerate(CUES,1):
    ms=int(at*1000); parts.append(f"[{i}:a]volume={g}dB,adelay={ms}|{ms}[s{i}]"); labels.append(f"[s{i}]")
parts.append("".join(labels)+f"amix=inputs={len(labels)}:normalize=0,loudnorm=I=-14.3:TP=-1.2:LRA=11[a]")
cmd+=["-filter_complex",";".join(parts),"-map","[a]","-t","28","-ar","48000","-ac","2",sys.argv[1]]
subprocess.run(cmd,check=True); print("MIX_OK cues=",len(CUES))
