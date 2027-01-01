# `skill-3-archival-blueprint-doc`

حزمة مهارة وكيل إنتاجية متكاملة لإخراج فيديوهات **الوثائقي الأرشيفي والمخطط السيانوتيب (Cyanotype Blueprint)** بتصميم عربي أصيل `RTL` ومقاس عمودي `1080×1920 @ 60fps`، مستخلصة عبر الهندسة العكسية من الفيديو المرجعي `VID_20261224_030305_474.mp4`.

## البنية الأساسية
- `SKILL.md`: دستور التشغيل، القواعد السلبية لمكافحة مظهر الذكاء الاصطناعي النمطي، وتسلسل التنفيذ.
- `design-tokens.json`: نظام الألوان (`#6E7376`, `#262A2E`, `#1464B4`, `#0E4D92`, `#D92B2B`, `#F2C94C`, `#E8E1D3`, `#F7F5F0`)، الظلال، الخطوط، وفيزياء الحركة.
- `storyboard-schema.json`: مخطط JSON رسمي للتحقق من المشاهد، التوقيت، الكاميرا، ومؤثرات الصوت.
- `templates/`:
  - `index.html`: منصة عرض وتصيير تفاعلية بدقة `1080×1920` وباتجاه `dir="rtl"`.
  - `styles.css`: أنماط الخرسانة المتآكلة، المخطط الأزرق، الشريط اللاصق، البولارويد، وحبيبات الفيلم.
  - `motion-engine.js`: محرك كاميرا 3D على المحور Z، اهتزاز اليد الخفيف، زنبرك إسقاط الصور، رسم خطوط SVG، والانتقال السريع (`whip-zoom`).
  - `components/`: مكونات قابلة لإعادة الاستخدام (`ConcreteStampTitle`, `TapedPolaroidCutout`, `CyanotypeBlueprintCard`, `FilmGrainOverlay`, `VintageHardwareShowcase`).
- `assets/prompts/`: أوامر توليد أصول بصرية عالية الدقة لـ Nano Banana 3.
- `assets/sfx/`: ملفات مؤثرات صوتية حقيقية بصيغة WAV (`sub_hit.wav`, `paper_slap.wav`, `paper_tear.wav`, `shutter_click.wav`, `tape_hiss.wav`).
- `assets/fonts/fonts.css`: تعريف خطوط `Cairo` و `IBM Plex Sans Arabic` مع بدائل محلية.
- `scripts/`:
  - `render.sh`: سكربت تصيير الفيديو بدقة `1080×1920 @ 60fps`.
  - `master_audio.sh`: سكربت مزج الصوت وموازنته عبر FFmpeg إلى `-14.0 LUFS` و `-1.5 dBTP`.
  - `qa_verify.py`: فاحص جودة آلي للـ JSON، الملفات، الخطوط، الـ SFX، RTL، والأبعاد.
- `sample-project/storyboard.json`: مثال عربي كامل جاهز للتشغيل.

## التشغيل السريع
1. فحص الجودة والأصول:
   ```bash
   python3 scripts/qa_verify.py --mode static
   ```
2. موازنة الصوت ومزج المؤثرات إلى `-14.0 LUFS`:
   ```bash
   bash scripts/master_audio.sh voiceover.wav sample-project/storyboard.json out/master_audio.wav
   ```
3. تصيير الفيديو النهائي (يدعم Chromium/Playwright إن وُجد أو توليد معاينة FFmpeg احتياطية):
   ```bash
   bash scripts/render.sh sample-project/storyboard.json out/archival_doc.mp4
   ```
4. معاينة القالب مباشرة:
   افتح `templates/index.html` في المتصفح واضغط **تشغيل التسلسل** أو استخدم شريط الزمن للتنقل بين المشاهد.
