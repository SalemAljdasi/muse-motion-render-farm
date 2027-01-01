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
 # BANNED_TEMPLATE (Salem 2027-01-01): DirectorCut template/style forgotten permanently
 if any('DirectorCut' in x for x in sources) or 'directorcut' in (json.dumps(brief,ensure_ascii=False).lower()+job.lower()): return fail('banned-template: DirectorCut routing quarantined by Salem; build a new bespoke composition')
 if '\\u0640' in text or chr(0x640) in text: return fail('banned-style: kashida tatweel stretch banned by Salem 2027-01-01')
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
 # CODE-TRUTH gate (2027-01-01 DirectorCut cheat lesson): parse actual source, never trust JSON claims
 code='\n'.join(l for l in text.splitlines() if not l.strip().startswith('//'))
 comp_files=[s for s in sources if s.endswith(('.tsx','.ts','.js','.jsx'))]
 main_code=''
 if comp_files and (ROOT/comp_files[0]).exists():
  main_code='\n'.join(l for l in (ROOT/comp_files[0]).read_text(errors='ignore').splitlines() if not l.strip().startswith('//'))
 nonempty=len([l for l in main_code.splitlines() if l.strip()])
 tags=json.dumps(brief,ensure_ascii=False).lower()+' '+job.lower()+' '+str(cfg.get('composition','')).lower()
 if any(k in tags for k in ('showcase','promo','explainer','director')) and nonempty<150:
  return fail(f'code-truth line-floor: {comp_files[0] if comp_files else "?"} has {nonempty} non-empty lines (<150) stub rejected')
 if 'stickman' in tags:
  if not re.search(r'import[^;]*StickmanPro',code) or '<StickmanPro' not in code:
   return fail('code-truth stickman: brief tags StickmanPro but source has no import + <StickmanPro JSX usage')
 motion_calls=len(re.findall(r'\b(?:spring|interpolate)\s*\(', '\n'.join(l for l in code.splitlines() if not l.strip().startswith('import'))))
 if any(k in tags for k in ('showcase','promo','explainer','director')) and motion_calls<3:
  return fail(f'code-truth motion: only {motion_calls} real spring()/interpolate() calls (<3)')
 asset_files=[]
 for entry in brief.get('asset_sources') or []:
  asset_files+=re.findall(r'[\w./-]+\.(?:geojson|png|jpg|jpeg|webp|wav|mp3|mp4)',str(entry))
 for af in asset_files:
  base=pathlib.PurePosixPath(af).name
  exists=(ROOT/af).exists() or (ROOT/'remotion'/'public'/af).exists() or any((ROOT/'remotion'/'public').rglob(base))
  if not exists: return fail(f'code-truth asset missing on disk: {af}')
  if base not in code: return fail(f'code-truth fake JSON asset: {af} listed in brief but never referenced in source code')
 sfx=brief.get('sfx_sources') or [a for a in asset_files if a.endswith(('.wav','.mp3'))]
 audio_tags=len(re.findall(r'<Audio\b',code))
 if sfx and audio_tags==0 and not brief.get('sfx_ffmpeg_mix'):
  return fail('code-truth sfx: sfx_sources non-empty but no <Audio> in source and no verified ffmpeg mix')
 if any(a.endswith('yemen.geojson') for a in asset_files):
  if 'yemen.geojson' not in code: return fail('code-truth geojson: yemen.geojson not read/imported in source')
  if re.search(r'["\']M\d[\d ,.LMZ-]{400,}["\']',code): return fail('code-truth geojson: huge inline hardcoded Yemen path string banned; parse real yemen.geojson')
 # TASTE-BIBLE-V2 gate (2027-01-01): director/showcase must use real lib modules
 if any(k in tags for k in ('director','showcase')) or brief.get('taste_bible_v2'):
  for mod in ('ArabicKineticType','GuidingHeroDot'):
   if not re.search(r'import[^;]*'+mod,code) or ('<'+mod) not in code:
    return fail(f'taste-bible-v2 module missing: {mod} import + JSX required')
  if not re.search(r'import[^;]*VoxEffects',code) or len([x for x in ('<MarkerSwipe','<TornPaperCaption','<MaskingTape','<LateStamp','<TypedForm') if x in code])<2:
   return fail('taste-bible-v2 module missing: VoxEffects import + >=2 VOX components required')
  if not re.search(r'import[^;]*StickmanPro',code) or '<StickmanPro' not in code:
   return fail('taste-bible-v2: StickmanPro import + JSX required')
  if 'yemen.geojson' not in code: return fail('taste-bible-v2: yemen.geojson required')
  if audio_tags==0: return fail('taste-bible-v2: <Audio> SFX required')
  # finale label->source mapping: Yemen cell must be geojson/map clip, never encrypted-drive clip
  cells=re.findall(r"src:\s*'([^']+)'[^}]*label:\s*'([^']+)'",code)
  for src,label in cells:
   if label=='خريطة اليمن' and not ('yemen.geojson' in src or 'yemen-map' in src):
    return fail(f'finale label mismatch: خريطة اليمن -> {src} (encrypted-drive clip banned)')
  for cell in brief.get('finale_cells') or []:
   if cell.get('label')=='خريطة اليمن' and not ('yemen.geojson' in str(cell.get('src')) or 'yemen-map' in str(cell.get('src'))):
    return fail(f"finale brief mismatch: خريطة اليمن -> {cell.get('src')}")
  # duplicate/unsynced counter: StickmanPro embedded beside an outer /3 counter
  # requires single-source progress prop (and hidden inner counter)
  if '<StickmanPro' in code and ('/3' in code or 'LiquidCounter' in code):
   if 'progress=' not in code or 'hideCounter' not in code:
    return fail('duplicate/unsynced counter: StickmanPro needs progress= + hideCounter single-source counter')
  if re.search(r'(?<![أإآ])ارقام',code): return fail('hamza: ارقام must be أرقام')
  if 'الفاتحة' in code and 'fatiha' not in tags and 'الفاتحة' not in str(brief.get('surah','')):
   return fail('basmalah label: الفاتحة banned on non-Fatihah pieces; use البسملة')
 svg=len(re.findall(r'<svg\b',main_code)); prim=len(re.findall(r'<(?:path|polygon|circle|rect|line)\b',main_code))
 if svg>2 and prim>2: return fail(f'anti-SVG-stub: inline svg={svg} primitives={prim}')
 print(f'CI_QUALITY_GATE PRE PASS job={job} engine={eng} lines={nonempty} stickman_import={"StickmanPro" in code} motion_calls={motion_calls} audio_tags={audio_tags} geojson={"yemen.geojson" in code} inline_svg={svg} primitives={prim}')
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
