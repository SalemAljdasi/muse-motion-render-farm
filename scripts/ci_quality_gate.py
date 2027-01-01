#!/usr/bin/env python3
import argparse,json,pathlib,re,subprocess,sys
ROOT=pathlib.Path(__file__).resolve().parent.parent
def fail(m): print('CI_QUALITY_GATE FAIL:',m); return 1
def load(p):
 try: return json.loads(p.read_text())
 except Exception: return None
def pre(job):
 d=ROOT/'jobs'/job; cfg=load(d/'job.json')
 if not cfg: return fail('job.json missing/invalid')
 eng=cfg.get('engine')
 if eng not in ('threejs','remotion'): return fail(f'invalid engine={eng!r}')
 a=d/'audio.wav'
 if not a.exists() or a.stat().st_size==0: return fail('audio.wav missing/empty; TTS in Actions banned')
 brief=load(d/'creative_brief.json')
 if not brief: return fail('creative_brief.json missing/invalid')
 for k in ('skill_used','concept_metaphors','asset_sources','uniqueness_note'):
  if not brief.get(k): return fail(f'creative_brief missing {k}')
 sources=cfg.get('source_files') or ([cfg['scene_entry']] if cfg.get('scene_entry') else [])
 text=''
 for s in sources:
  p=ROOT/s
  if p.exists(): text+=p.read_text(errors='ignore')+'\n'
 if eng=='threejs':
  if 'engine/threejs' not in text and '/engine/index.js' not in text and 'three.module.min.js' not in text: return fail('threejs scene does not import engine/threejs')
  objs=brief.get('visual_objects') or brief.get('concept_metaphors')
  if not objs: return fail('zero 3D/visual objects')
 else:
  refs=('assets/maps/','assets/textures/','assets/icons/','three','d3-geo','lucide-react')
  local=list((d/'assets').rglob('*')) if (d/'assets').exists() else []
  if not any(p.is_file() for p in local) and not any(x in text or x in json.dumps(brief) for x in refs): return fail('remotion job references zero real assets')
 # Template-integrity + real word-sync gate (2027-01-01 quarantine lesson)
 if any('BufferModes' in x for x in sources): return fail('template-integrity: shared BufferModes Scene banned; build a bespoke composition per piece')
 if re.search(r'dur\s*/\s*c\.lines\.length|durationInFrames\s*/\s*.*lines',text): return fail('fake-sync: equal-segment line timing banned; use real word timestamps')
 wj=load(d/'words.json')
 if not wj: return fail('words.json missing: real word-level timestamps required')
 words=wj if isinstance(wj,list) else wj.get('words') or []
 if len(words)<3: return fail('words.json has fewer than 3 timed words')
 prev=-1
 for w in words:
  st,en=w.get('start'),w.get('end')
  if st is None or en is None or en<st or st<prev-0.01: return fail(f'words.json non-monotonic timing at {w}')
  prev=st
 svg=len(re.findall(r'<svg\b',text)); prim=len(re.findall(r'<(?:path|polygon|circle|rect|line)\b',text))
 if svg>2 and prim>2: return fail(f'anti-SVG-stub: inline svg={svg} primitives={prim}')
 print(f'CI_QUALITY_GATE PRE PASS job={job} engine={eng} inline_svg={svg} primitives={prim}')
 return 0
def dur(p):
 r=subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(p)],text=True,capture_output=True)
 try:return float(r.stdout.strip())
 except:return 0
def post(job):
 out=ROOT/'out'; final=out/'final.mp4'
 if not final.exists(): return fail('out/final.mp4 missing')
 probe=load(out/'probe.json')
 if not probe:
  r=subprocess.run(['ffprobe','-v','error','-show_format','-show_streams','-of','json',str(final)],text=True,capture_output=True); probe=json.loads(r.stdout or '{}')
 v=next((s for s in probe.get('streams',[]) if s.get('codec_type')=='video'),{})
 if (v.get('width'),v.get('height'))!=(1080,1920): return fail(f"resolution {v.get('width')}x{v.get('height')}")
 fps=v.get('avg_frame_rate') or v.get('r_frame_rate') or '0/1'; n,d=fps.split('/'); fps=float(n)/float(d or 1)
 if abs(fps-30)>0.1: return fail(f'fps {fps}')
 loud=(out/'loudness.txt').read_text(errors='ignore') if (out/'loudness.txt').exists() else ''
 m=re.search(r'"input_i"\s*:\s*"(-?[\d.]+)".*?"input_tp"\s*:\s*"(-?[\d.]+)"',loud,re.S)
 if not m: return fail('loudness parse failed')
 lufs,tp=map(float,m.groups())
 if abs(lufs+15)>0.35 or tp>-1.2: return fail(f'loudness {lufs} LUFS TP {tp}')
 stills=[out/f'qa-qa{i}.jpg' for i in range(1,6)]
 if sum(p.exists() for p in stills)<5: return fail('fewer than 5 QA stills')
 if final.stat().st_size<250000: return fail('file <250KB')
 ad,vd=dur(ROOT/'jobs'/job/'audio.wav'),dur(final)
 if ad and abs(vd-ad)>2.5: return fail(f'duration mismatch video={vd} audio={ad}')
 print(f'CI_QUALITY_GATE POST PASS job={job} {v.get("width")}x{v.get("height")} fps={fps} LUFS={lufs} TP={tp} bytes={final.stat().st_size} duration={vd}')
 return 0
if __name__=='__main__':
 ap=argparse.ArgumentParser(); ap.add_argument('--mode',choices=['pre','post'],required=True); ap.add_argument('--job',required=True); a=ap.parse_args(); sys.exit(pre(a.job) if a.mode=='pre' else post(a.job))
