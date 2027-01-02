"""Charon voice + original cinematic investigative bed (composed in code, no licence issue)
+ ALL Ihsan CC0 SFX on spoken words. Salem explicitly requested cinematic music for this piece."""
import json, os
import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly
SR=48000; DUR=39.9
def load(p):
    sr,d=wavfile.read(p)
    if d.dtype==np.int16: d=d.astype(np.float32)/32768
    elif d.dtype==np.int32: d=d.astype(np.float32)/2147483648
    else: d=d.astype(np.float32)
    if d.ndim>1: d=d.mean(axis=1)
    if sr!=SR:
        from math import gcd; g=gcd(sr,SR); d=resample_poly(d,SR//g,sr//g).astype(np.float32)
    return d
mix=np.zeros(int(DUR*SR),dtype=np.float32)
v=load('voice.wav'); mix[:len(v)]+=v*0.95
# --- original investigative bed: low pulse 72bpm, minor strings pad, ticking, risers ---
t=np.arange(len(mix))/SR
bed=np.zeros_like(mix)
# deep drone D2/A1 swell
bed+=0.16*np.sin(2*np.pi*73.42*t)*(0.6+0.4*np.sin(2*np.pi*0.05*t))
bed+=0.10*np.sin(2*np.pi*55*t)
# string pad chords Dm - Bb - F - A (sawtooth-ish harmonics, slow attack per 4 bars)
chords=[[146.83,174.61,220],[116.54,146.83,174.61],[174.61,220,261.63],[110,138.59,164.81]]
bar=60/72*4
for i in range(int(DUR/bar)+1):
    s=int(i*bar*SR); e=min(len(mix),int((i+1)*bar*SR)); tt=t[s:e]-t[s]
    env=np.minimum(1,tt/1.2)*np.minimum(1,(bar-tt)/1.0)
    for f in chords[i%4]:
        for h,a in [(1,1),(2,.4),(3,.18)]:
            bed[s:e]+=0.028*a*np.sin(2*np.pi*f*h*(t[s:e])+h)*env
# heartbeat pulse kick each beat, stronger at scene beats
for beat in np.arange(0,DUR,60/72):
    s=int(beat*SR); n=int(0.22*SR); tt=np.arange(n)/SR
    seg=0.5*np.sin(2*np.pi*(58-30*tt)*tt)*np.exp(-tt*14)
    e=min(len(mix),s+n); bed[s:e]+=seg[:e-s]*0.55
# ticking clock 8ths quiet
for beat in np.arange(0.42,DUR,60/72/2):
    s=int(beat*SR); n=int(0.03*SR); tt=np.arange(n)/SR
    seg=np.sin(2*np.pi*2100*tt)*np.exp(-tt*180)
    e=min(len(mix),s+n); bed[s:e]+=seg[:e-s]*0.05
# duck bed under voice envelope approx: scale -13dB, fade in/out, swell finale
env=np.minimum(1,t/1.5)*np.minimum(1,(DUR-t)/2.0)
env*=np.where(t>36.18,1.5,1.0)
mix+=bed*env*(10**(-13/20))
CUES=[('boom',0.05,-6),('ratchet',0.5,-8),('impact',1.1,-7),('page',2.22,-8),('shutter',2.92,-7),
('whoosh',4.54,-8),('pop',4.92,-8),('ting',6.88,-8),('glitch',7.32,-8),('page',8.34,-8),
('swish1',9.64,-8),('impact',10.32,-6),('shutter',11.8,-7),('ratchet',12.72,-8),('boom',13.76,-7),
('whoosh',14.86,-8),('page',15.46,-8),('pop',17.08,-7),('pop',17.32,-8),('pop',17.56,-8),
('swish2',18.08,-8),('shutter',19.0,-7),('impact',20.66,-6),('ting',21.18,-7),('riser',21.72,-8),
('swish3',22.72,-8),('boom',23.36,-6),('glitch',24.16,-8),('impact',25.88,-7),('whoosh',26.34,-8),
('pop',27.84,-7),('ratchet',29.0,-8),('ting',29.34,-7),('page',31.04,-8),('whoosh',32.0,-7),
('boom',32.62,-6),('shutter',34.28,-8),('riser',36.18,-8),('impact',37.4,-6),('boom',38.26,-6)]
used=set()
for k,tt,db in CUES:
    d=load(f'public/sfx/{k}.wav')*(10**(db/20)); used.add(k)
    s=int(tt*SR); e=min(len(mix),s+len(d)); mix[s:e]+=d[:e-s]
allf={os.path.splitext(f)[0] for f in os.listdir('public/sfx') if f.endswith('.wav')}
print('SFX_USED',sorted(used)); print('SFX_UNUSED',sorted(allf-used)); print('CUES',len(CUES))
assert allf<=used
os.makedirs('out',exist_ok=True)
st=np.stack([mix,mix],axis=1)
wavfile.write('out/mix-raw.wav',SR,(np.clip(st,-1,1)*32767).astype(np.int16))
json.dump({'cues':[{'k':k,'t':tt,'db':db} for k,tt,db in CUES],'music':'original investigative bed composed in mix.py (Salem requested cinematic music)'},open('out/cues.json','w'))
print('mix-raw',len(mix)/SR)
