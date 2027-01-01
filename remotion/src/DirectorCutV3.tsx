import React, {useEffect, useState} from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  Video,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {StickmanPro} from './Stickman';
import {ArabicKineticType} from './lib/ArabicKineticType';
import {GuidingHeroDot, LiquidCounter} from './lib/GuidingHeroDot';
import {LateStamp, MarkerSwipe, MaskingTape, TornPaperCaption, TypedForm} from './lib/VoxEffects';

const GOLD = '#E8A838';
const IVORY = '#F8F5EE';
const OBSIDIAN = '#0B0D10';
const EMERALD = '#0E1F1B';
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (t: number, a: number, b: number) => {
  const x = clamp((t - a) / (b - a));
  return x * x * (3 - 2 * x);
};

// Kinetic bursts: 2-4 words each, timed to the real Whisper word starts.
const BURSTS: {text: string; at: number; until: number}[] = [
  {text: 'في خمسين ثانية', at: 0.0, until: 2.4},
  {text: 'سأريك شيئاً', at: 2.4, until: 3.72},
  {text: 'لا يفعله عادي', at: 3.72, until: 6.6},
  {text: 'أنا سالم', at: 6.6, until: 7.92},
  {text: 'وهذه أداتي', at: 7.92, until: 9.26},
  {text: 'نقطة واحدة', at: 9.26, until: 10.94},
  {text: 'تتحول إلى فكرة', at: 10.94, until: 13.1},
  {text: 'عالم يتحرك', at: 13.1, until: 14.68},
  {text: 'على إيقاع كلمة', at: 14.68, until: 16.76},
  {text: 'نحلّل النص', at: 16.76, until: 18.1},
  {text: 'خريطة حقيقية', at: 18.1, until: 20.8},
  {text: 'كولاج حي', at: 20.8, until: 24.54},
  {text: 'شخصية تتفاعل معك', at: 24.54, until: 27.04},
  {text: 'قائمة تتكشّف', at: 27.04, until: 29.64},
  {text: 'ومع كلام الله', at: 29.64, until: 32.48},
  {text: 'يهدأ المشهد كله', at: 32.48, until: 36.8},
  {text: 'يتوزّع على السحابة', at: 36.8, until: 42.86},
  {text: 'بدقة كاملة', at: 42.86, until: 44.74},
  {text: 'صفر تنازل', at: 44.74, until: 45.64},
  {text: 'موشن له هوية', at: 45.64, until: 48.24},
  {text: 'ويصنع الفرق', at: 48.24, until: 99},
];

const ACTS = [
  {from: 0, to: 6.6, tag: '01 / البداية'},
  {from: 6.6, to: 16.4, tag: '02 / الهوية'},
  {from: 16.4, to: 24.5, tag: '03 / الخريطة والكولاج'},
  {from: 24.5, to: 29.6, tag: '04 / الشخصية والقائمة'},
  {from: 29.6, to: 36.8, tag: '05 / السكينة'},
  {from: 36.8, to: 99, tag: '06 / السحابة'},
];

// Real finale clips cut from proven renders (muted loops, no icon boxes).
// FINALE label->source mapping (gate-verified): Yemen cell renders the REAL
// parsed maps/yemen.geojson path; encrypted-drive clip banned.
const FINALE_CELLS = [
  {src: 'clips/clip-3d.mp4', label: 'ثلاثي الأبعاد'},
  {src: 'maps/yemen.geojson', label: 'خريطة اليمن'},
  {src: 'clips/clip-stickman.mp4', label: 'الشخصية الحية'},
  {src: 'clips/clip-collage.mp4', label: 'الكولاج الورقي'},
  {src: 'clips/clip-checklist.mp4', label: 'القائمة الحية'},
  {src: 'clips/clip-amiri.mp4', label: 'الخط القرآني'},
];

// Project real GeoJSON lon/lat rings into an SVG path at runtime.
function geoJsonToPath(geo: any, width: number, height: number): string {
  const feature = geo.features[0];
  const polys: number[][][][] =
    feature.geometry.type === 'MultiPolygon'
      ? feature.geometry.coordinates
      : [feature.geometry.coordinates];
  let minX = 1e9;
  let minY = 1e9;
  let maxX = -1e9;
  let maxY = -1e9;
  for (const poly of polys)
    for (const ring of poly)
      for (const [lon, lat] of ring) {
        minX = Math.min(minX, lon);
        maxX = Math.max(maxX, lon);
        minY = Math.min(minY, lat);
        maxY = Math.max(maxY, lat);
      }
  const sx = width / (maxX - minX);
  const sy = height / (maxY - minY);
  const s = Math.min(sx, sy) * 0.9;
  const ox = (width - (maxX - minX) * s) / 2;
  const oy = (height - (maxY - minY) * s) / 2;
  let d = '';
  for (const poly of polys) {
    for (const ring of poly) {
      ring.forEach(([lon, lat], i) => {
        const x = ox + (lon - minX) * s;
        const y = oy + (maxY - lat) * s;
        d += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)} `;
      });
      d += 'Z ';
    }
  }
  return d;
}

export const DirectorCutV3: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const [handle] = useState(() => delayRender('fonts+geojson'));
  const [yemenPath, setYemenPath] = useState('');
  useEffect(() => {
    const fonts = [
      new FontFace('Alexandria', `url(${staticFile('fonts/Alexandria-ExtraBold.ttf')})`, {weight: '800'}),
      new FontFace('Alexandria', `url(${staticFile('fonts/Alexandria-Medium.ttf')})`, {weight: '500'}),
      new FontFace('Amiri', `url(${staticFile('fonts/Amiri-Bold.ttf')})`, {weight: '700'}),
    ];
    const loadFonts = Promise.all(
      fonts.map((f) => f.load().then((x) => document.fonts.add(x))),
    );
    const loadGeo = fetch(staticFile('maps/yemen.geojson'))
      .then((r) => r.json())
      .then((geo) => setYemenPath(geoJsonToPath(geo, 880, 620)));
    Promise.all([loadFonts, loadGeo])
      .then(() => continueRender(handle))
      .catch(() => continueRender(handle));
  }, [handle]);

  const actIndex = Math.max(0, ACTS.findIndex((a) => t >= a.from && t < a.to));
  const ai = actIndex === -1 ? 5 : actIndex;
  const burst = BURSTS.find((b) => t >= b.at && t < b.until) || BURSTS[BURSTS.length - 1];
  const burstAge = Math.max(0, t - burst.at);
  const burstPop = spring({
    frame: burstAge * fps,
    fps,
    config: {damping: 13, stiffness: 190, mass: 0.8},
  });
  const burstY = interpolate(burstPop, [0, 1], [46, 0]);
  const sparkX = 540 + Math.sin(t * 0.9) * 250;
  const sparkY = 600 + Math.cos(t * 1.25) * 170;
  const camera = interpolate(t, [0, 6.6, 13, 36.8, 40], [1, 1.1, 1.04, 1.02, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const bg =
    ai === 4
      ? `linear-gradient(180deg, ${EMERALD}, #162B24)`
      : ai === 2
        ? 'linear-gradient(180deg,#171208,#241A0E)'
        : `radial-gradient(920px 720px at 50% 30%, #1E232E, ${OBSIDIAN} 72%)`;
  const stepsDone = t < 24.9 ? 0 : t < 25.6 ? 1 : t < 28.4 ? 2 : 3;
  const counterAge = t - [24.5, 24.9, 25.6, 28.4][stepsDone];

  return (
    <AbsoluteFill
      style={{
        background: bg,
        fontFamily: 'Alexandria',
        direction: 'rtl',
        overflow: 'hidden',
        color: IVORY,
      }}
    >
      {/* Real GOLDEN_SFX cues, quiet under the voice (also premixed into job audio) */}
      <Sequence from={Math.round(0.35 * fps)}>
        <Audio src={staticFile('sfx/whoosh-fast-thin-03.wav')} volume={0.1} />
      </Sequence>
      <Sequence from={Math.round(21.3 * fps)}>
        <Audio src={staticFile('sfx/comic-pop-click-05.wav')} volume={0.09} />
      </Sequence>
      <Sequence from={Math.round(25.4 * fps)}>
        <Audio src={staticFile('sfx/ui-click-02-sfx-ui-button-click.wav')} volume={0.09} />
      </Sequence>
      <Sequence from={Math.round(27.2 * fps)}>
        <Audio src={staticFile('sfx/ui-click-02-sfx-ui-button-click.wav')} volume={0.09} />
      </Sequence>
      <Sequence from={Math.round(45.6 * fps)}>
        <Audio src={staticFile('sfx/whoosh-fast-thin-03.wav')} volume={0.08} />
      </Sequence>

      <Img
        src={staticFile('textures/editorial-grain.png')}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: 0.15,
          mixBlendMode: 'screen',
        }}
      />
      {t < 20 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: 'radial-gradient(rgba(248,245,238,.20) 2.2px, transparent 2.6px)',
            backgroundSize: '54px 54px',
            opacity: 0.55,
          }}
        />
      )}
      <div style={{position: 'absolute', inset: 0, transform: `scale(${camera})`}}>
        <div
          style={{
            position: 'absolute',
            top: 68,
            right: 70,
            left: 70,
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 30,
            letterSpacing: 2,
            color: GOLD,
          }}
        >
          <span>{ACTS[ai].tag}</span>
          <span dir="ltr">SALEM / DIRECTOR CUT</span>
        </div>

        <GuidingHeroDot
          t={t}
          waypoints={[
            {t: 0, x: 540, y: 620},
            {t: 6.6, x: 820, y: 470},
            {t: 13, x: 260, y: 760},
            {t: 20, x: 760, y: 520},
            {t: 26, x: 300, y: 640},
            {t: 33, x: 540, y: 560},
            {t: 40, x: 820, y: 700},
            {t: 49.5, x: 540, y: 900},
          ]}
        />

        {ai === 0 && (
          <div
            style={{
              position: 'absolute',
              top: 540,
              left: 90,
              right: 90,
              display: 'flex',
              gap: 10,
              alignItems: 'center',
              justifyContent: 'center',
              direction: 'ltr',
            }}
          >
            {Array.from({length: 42}).map((_, i) => {
              const h = 28 + Math.abs(Math.sin(t * 6.2 + i * 0.8)) * (70 + 130 * smooth(t, 0.4, 2));
              return (
                <div
                  key={i}
                  style={{
                    width: 10,
                    height: h,
                    borderRadius: 6,
                    background: i % 5 ? GOLD : IVORY,
                    opacity: 0.92,
                  }}
                />
              );
            })}
          </div>
        )}

        {ai === 1 && (
          <div style={{position: 'absolute', top: 400, left: 170, width: 740, height: 740}}>
            {[0, 1, 2, 3].map((ring) => {
              const rot = interpolate(t, [6.6, 16.4], [ring * 24, ring * 24 + 210]);
              const scale = spring({
                frame: Math.max(0, (t - 6.6 - ring * 0.35) * fps),
                fps,
                config: {damping: 14, stiffness: 120},
              });
              return (
                <div
                  key={ring}
                  style={{
                    position: 'absolute',
                    inset: ring * 74,
                    borderRadius: '50%',
                    border: `3px ${ring % 2 ? 'dashed' : 'solid'} rgba(232,168,56,${0.75 - ring * 0.14})`,
                    transform: `rotate(${rot}deg) scale(${scale})`,
                  }}
                />
              );
            })}
            {Array.from({length: 70}).map((_, i) => {
              const a = i * 0.44 + t * 0.75;
              const r = 24 + i * 4.4;
              return (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    left: 370 + Math.cos(a) * r,
                    top: 370 + Math.sin(a) * r,
                    width: 7 + i * 0.1,
                    height: 7 + i * 0.1,
                    borderRadius: '50%',
                    background: GOLD,
                    opacity: 0.25 + i / 120,
                  }}
                />
              );
            })}
            <div
              style={{
                position: 'absolute',
                inset: 235,
                display: 'grid',
                placeItems: 'center',
                fontSize: 150,
                fontWeight: 800,
                color: GOLD,
                textShadow: '0 10px 50px rgba(232,168,56,.45)',
              }}
            >
              س
            </div>
          </div>
        )}

        {ai === 1 && t > 9.4 && (
          <div style={{position: 'absolute', top: 1180, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
            <LateStamp age={t - 9.4} startFrame={Math.round(9.4 * fps)} text="أداة سالم" />
          </div>
        )}
        {ai === 1 && t > 11 && (
          <div style={{position: 'absolute', top: 300, right: 90}}>
            <MaskingTape age={t - 11} label="نقطة واحدة" />
          </div>
        )}
        {ai === 2 && (
          <>
            <svg
              viewBox="0 0 880 620"
              style={{
                position: 'absolute',
                top: 330,
                left: 100,
                width: 880,
                height: 620,
                opacity: 1 - smooth(t, 21.3, 22.2),
              }}
            >
              <path
                d={yemenPath}
                fill="rgba(232,168,56,.15)"
                stroke={GOLD}
                strokeWidth={4.5}
                strokeLinejoin="round"
              />
              <circle cx={560} cy={300} r={10 + Math.sin(t * 5) * 3} fill={GOLD} />
              <circle cx={430} cy={380} r={8} fill={IVORY} />
              <path
                d="M430 380 Q500 300 560 300"
                fill="none"
                stroke={IVORY}
                strokeWidth={3}
                strokeDasharray="8 10"
                opacity={0.75}
              />
            </svg>
            <div style={{position: 'absolute', top: 360, left: 105}}>
              <TornPaperCaption
                age={Math.max(0, t - 21.3)}
                startFrame={Math.round(21.3 * fps)}
                title="كولاج حي"
                lines={['معلومة تتحول إلى مشهد', 'أرقام وطبقات بعمق حقيقي']}
              />
            </div>
            {t > 22.6 && (
              <div style={{position: 'absolute', top: 1060, left: 130}}>
                <TypedForm
                  age={t - 22.6}
                  startFrame={Math.round(22.6 * fps)}
                  rows={[
                    {label: 'الخريطة', value: 'اليمن الحقيقية'},
                    {label: 'الأرقام', value: 'أرقام موثقة'},
                  ]}
                />
              </div>
            )}
          </>
        )}

        {ai === 3 && (
          <>
            {/* REAL 144-line StickmanPro, time-shifted to its checklist beats */}
            <div
              style={{
                position: 'absolute',
                top: 250,
                left: 30,
                width: 1080,
                height: 1920,
                transform: 'scale(0.66)',
                transformOrigin: 'top left',
                borderRadius: 40,
                overflow: 'hidden',
                boxShadow: '0 40px 90px rgba(0,0,0,.55)',
              }}
            >
              <Sequence from={Math.round((24.5 - 8.26) * fps)}>
                <StickmanPro progress={stepsDone} hideCounter />
              </Sequence>
            </div>
            <div
              style={{
                position: 'absolute',
                top: 300,
                right: 64,
                background: 'rgba(11,13,16,.88)',
                border: '2px solid rgba(232,168,56,.65)',
                borderRadius: 26,
                padding: '14px 36px',
                boxShadow: '0 30px 60px rgba(0,0,0,.5)',
              }}
            >
              <LiquidCounter value={stepsDone} total={3} age={Math.max(0, counterAge)} fontSize={72} />
            </div>
          </>
        )}

        {ai === 4 && (
          <div style={{position: 'absolute', top: 400, left: 120, right: 120, textAlign: 'center'}}>
            {Array.from({length: 36}).map((_, i) => (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: (i * 173) % 820,
                  top: ((i * 97 + t * 22) % 640) - 40,
                  width: 5,
                  height: 5,
                  borderRadius: '50%',
                  background: GOLD,
                  opacity: 0.35 + (i % 5) * 0.1,
                }}
              />
            ))}
            <div
              style={{
                margin: '0 auto',
                width: 650,
                height: 660,
                border: '3px solid rgba(232,168,56,.72)',
                borderRadius: '325px 325px 26px 26px',
                display: 'grid',
                placeItems: 'center',
                background:
                  'radial-gradient(circle at 50% 34%, rgba(232,168,56,.24), transparent 66%)',
                transform: `scale(${interpolate(t, [29.6, 36.8], [0.97, 1.03], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                })})`,
              }}
            >
              <div
                style={{
                  fontFamily: 'Amiri',
                  fontSize: 96,
                  lineHeight: 1.6,
                  color: '#F3D9A0',
                  padding: 42,
                }}
              >
                ذكر الله
                <br />
                طمأنينة القلب
              </div>
            </div>
          </div>
        )}

        {ai === 5 && t < 45.6 && (
          <div
            style={{
              position: 'absolute',
              top: 330,
              left: 80,
              right: 80,
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr',
              gap: 22,
              direction: 'ltr',
            }}
          >
            {FINALE_CELLS.map((clip, i) => {
              const pop = spring({
                frame: Math.max(0, (t - 36.9 - i * 0.45) * fps),
                fps,
                config: {damping: 12, stiffness: 150},
              });
              return (
                <div
                  key={clip.src}
                  style={{
                    borderRadius: 24,
                    overflow: 'hidden',
                    border: '2px solid rgba(232,168,56,.6)',
                    background: '#11151C',
                    transform: `scale(${0.72 + pop * 0.28}) translateY(${(1 - pop) * 60}px)`,
                    boxShadow: '0 28px 56px rgba(0,0,0,.5)',
                  }}
                >
                  {clip.src.endsWith('.geojson') ? (
                    <svg viewBox="0 0 880 620" style={{width: '100%', height: 470, display: 'block', background: '#0E1F1B'}}>
                      <path d={yemenPath} fill="rgba(232,168,56,.22)" stroke={GOLD} strokeWidth={7} strokeLinejoin="round" />
                      <circle cx={560} cy={300} r={16} fill={GOLD} />
                    </svg>
                  ) : (
                    <Video
                      src={staticFile(clip.src)}
                      muted
                      loop
                      style={{width: '100%', height: 470, objectFit: 'cover', display: 'block'}}
                    />
                  )}
                  <div
                    style={{
                      direction: 'rtl',
                      textAlign: 'center',
                      fontSize: 34,
                      fontWeight: 800,
                      padding: '14px 6px',
                      color: IVORY,
                      lineHeight: 1.4,
                    }}
                  >
                    {clip.label}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {ai === 5 && t >= 45.6 && (
          <div
            style={{
              position: 'absolute',
              top: 540,
              left: 70,
              right: 70,
              textAlign: 'center',
              opacity: smooth(t, 45.6, 46.3),
              transform: `scale(${0.92 + smooth(t, 45.6, 46.6) * 0.08})`,
            }}
          >
            <div style={{fontSize: 92, fontWeight: 800, lineHeight: 1.45}}>
              منظومة المهارات
              <br />
              <span style={{color: GOLD}}>المتكاملة</span>
            </div>
            <div style={{fontSize: 39, marginTop: 36, color: '#E9DFC8', lineHeight: 1.5}}>
              موشن له هوية • رندر سحابي متوازٍ • صفر تنازل
            </div>
          </div>
        )}

        <div
          style={{
            position: 'absolute',
            bottom: 215,
            left: 40,
            right: 40,
            textAlign: 'center',
            minHeight: 140,
          }}
        >
          {t < 20 ? (
            <MarkerSwipe age={burstAge} width={760}>
              <ArabicKineticType
                text={burst.text}
                mode={(['elastic-pull', 'snap-back', 'wave', 'breathe', 'hold'] as const)[BURSTS.indexOf(burst) % 5]}
                age={burstAge}
                fontSize={78}
                circle={burst.text.includes('سالم') || burst.text.includes('خريطة')}
              />
            </MarkerSwipe>
          ) : (
            <div
              style={{
                fontSize: 72,
                fontWeight: 800,
                lineHeight: 1.45,
                opacity: burstPop,
                transform: `translateY(${burstY}px) scale(${0.94 + burstPop * 0.06})`,
                textShadow: '0 6px 34px rgba(0,0,0,.85)',
              }}
            >
              {burst.text}
            </div>
          )}
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: 54,
          left: 70,
          right: 70,
          height: 3,
          background: 'rgba(248,245,238,.22)',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${clamp(t / 49.53) * 100}%`,
            background: GOLD,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
