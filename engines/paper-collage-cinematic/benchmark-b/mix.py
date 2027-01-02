"""Voice Charon + ALL Ihsan CC0 SFX files in public/sfx, cues on spoken words. Zero music."""
import json, wave, os
import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly
SR=48000; DUR=34.63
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
v=load('voice.wav'); mix[:len(v)]+=v
# every sfx file used, on its spoken word / visual event, audible -6..-11 dB
CUES=[('page',0.05,-7),('impact',0.32,-8),('whoosh',1.32,-8),('ting',2.72,-9),
('shutter',3.1,-8),('page',4.34,-9),('glitch',5.72,-8),('pop',6.22,-8),
('boom',6.84,-7),('ting',7.42,-9),('swish1',8.6,-9),('page',9.94,-9),
('shutter',10.64,-8),('pop',12.0,-8),('impact',13.32,-7),('swish2',14.36,-9),
('shutter',15.48,-7),('pop',16.56,-8),('whoosh',18.06,-8),('ting',18.68,-8),
('swish3',20.14,-9),('page',21.64,-9),('riser',22.36,-10),('whoosh',23.22,-7),
('ratchet',24.5,-9),('pop',25.16,-8),('impact',26.7,-8),('swish1',27.76,-9),
('boom',28.32,-7),('ting',29.98,-9),('whoosh',31.12,-8),('impact',32.3,-7)]
used=set()
for k,t,db in CUES:
    d=load(f'public/sfx/{k}.wav')*(10**(db/20)); used.add(k)
    s=int(t*SR); e=min(len(mix),s+len(d)); mix[s:e]+=d[:e-s]
allf={os.path.splitext(f)[0] for f in os.listdir('public/sfx') if f.endswith('.wav')}
print('SFX_USED',sorted(used)); print('SFX_UNUSED',sorted(allf-used)); print('CUES',len(CUES))
assert allf<=used, 'not all SFX used'
os.makedirs('out',exist_ok=True)
st=np.stack([mix,mix],axis=1)
wavfile.write('out/mix-raw.wav',SR,(np.clip(st,-1,1)*32767).astype(np.int16))
json.dump({'cues':[{'k':k,'t':t,'db':db} for k,t,db in CUES]},open('out/cues.json','w'))
print('mix-raw written',len(mix)/SR)
