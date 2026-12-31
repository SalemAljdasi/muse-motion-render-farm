import { makeFilm } from './build.js';
// AR Leda 12.451s, pad 0.2; word times from plan/ASSETS.md (Whisper)
export default makeFilm({
  end: 13.7, q: 4.0, open: 5.25, urgent: 9.2, close: 11.15,
  title1: 'رابط وصلك يطلب', ts1: 96, title1At: [.20, .86, 1.42],
  title2: 'كلمة مرورك؟', ts2: 104, title2At: [1.88, 2.32],
  dont: 'لا تضغط', dontAt: 3.0,
  question: 'هل تعرف المرسل فعلاً؟', qs: 92, questionAt: [4.08, 4.24, 4.52, 4.98],
  checkChip: 'تحقق قبل أن تثق',
  fakeLabel: 'سجّل دخولك الآن',
  openLine: 'افتح التطبيق الرسمي بنفسك', os: 84, openAt: [5.30, 5.92, 6.36, 6.80],
  insideChip: 'وراجع التنبيه من الداخل', insideAt: 7.26,
  urgentLine: 'الرابط العاجل أقدم خدعة', us: 88, urgentAt: [9.26, 9.72, 10.12, 10.58],
  stampChip: 'لا تدخل كلمة مرورك',
  closeLine: 'معلومة تحميك', cs: 112, closeAt: [11.24, 11.90],
  finalChip: 'افتح التطبيق بنفسك',
});
