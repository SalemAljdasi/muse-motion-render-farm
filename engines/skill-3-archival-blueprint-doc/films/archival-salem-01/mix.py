#!/usr/bin/env python3
"""Leda VO + @archival original foley + selected GOLDEN_SFX. Zero music."""
import subprocess,sys
ROOT="engines/skill-3-archival-blueprint-doc"
FILM=f"{ROOT}/films/archival-salem-01"
VO=f"{FILM}/assets/vo.wav"
# (path, at_seconds, gain_db)
CUES=[
 (f"{ROOT}/assets/sfx/sub_hit.wav",0.00,-7),
 (f"{ROOT}/assets/sfx/paper_tear.wav",0.70,-13),
 (f"{FILM}/assets/sfx/ui-pop-sticker-02.wav",3.60,-13),
 (f"{FILM}/assets/sfx/whoosh_soft_air_01.wav",5.58,-16),
 (f"{FILM}/assets/sfx/notification-02-chime-notification.wav",9.14,-17),
 (f"{ROOT}/assets/sfx/paper_slap.wav",9.75,-8),
 (f"{ROOT}/assets/sfx/paper_slap.wav",11.20,-10),
 (f"{ROOT}/assets/sfx/shutter_click.wav",15.52,-10),
 (f"{FILM}/assets/sfx/whoosh-camera-large-01.wav",17.92,-15),
 (f"{FILM}/assets/sfx/ui_click_mechanical_soft_01.wav",21.78,-20),
 (f"{FILM}/assets/sfx/ui_click_mechanical_soft_01.wav",23.48,-20),
 (f"{FILM}/assets/sfx/ui_click_mechanical_soft_01.wav",25.10,-20),
 (f"{FILM}/assets/sfx/ui_click_mechanical_soft_01.wav",26.76,-19),
 (f"{ROOT}/assets/sfx/paper_tear.wav",28.62,-11),
 (f"{ROOT}/assets/sfx/shutter_click.wav",29.36,-11),
 (f"{FILM}/assets/sfx/whoosh_deep_trailer_01.wav",30.94,-18),
 (f"{FILM}/assets/sfx/Key_Lock_Door_01.wav",34.42,-17),
 (f"{ROOT}/assets/sfx/sub_hit.wav",35.24,-8),
 (f"{FILM}/assets/sfx/chime_warm_01.wav",37.36,-18),
 (f"{FILM}/assets/sfx/notification-02-chime-notification.wav",39.20,-16),
]
cmd=["ffmpeg","-y","-v","error","-i",VO,"-stream_loop","-1","-i",f"{ROOT}/assets/sfx/tape_hiss.wav"]
for p,_,_ in CUES: cmd+=["-i",p]
parts=["[0:a]adelay=700|700,apad=whole_dur=41[vo]",
       "[1:a]atrim=0:41,asetpts=PTS-STARTPTS,volume=-34dB[bed]"]
labels=["[vo]","[bed]"]
for i,(_,at,g) in enumerate(CUES,2):
 ms=int(at*1000)
 parts.append(f"[{i}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={g}dB,adelay={ms}|{ms}[s{i}]")
 labels.append(f"[s{i}]")
parts.append("".join(labels)+f"amix=inputs={len(labels)}:duration=longest:dropout_transition=0:normalize=0,atrim=0:41,loudnorm=I=-14.0:TP=-1.2:LRA=11[a]")
cmd+=["-filter_complex",";".join(parts),"-map","[a]","-t","41","-ar","48000","-ac","2",sys.argv[1]]
subprocess.run(cmd,check=True)
print("MIX_OK cues=",len(CUES),"bed=tape_hiss")
