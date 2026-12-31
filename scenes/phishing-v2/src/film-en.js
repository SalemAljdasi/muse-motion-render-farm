import { makeFilm } from './build.js';
// EN Leda 13.331s, pad 0.2; sentence timings proportional to ASSETS.md span
export default makeFilm({
  end: 14.6, q: 4.7, open: 6.7, urgent: 10.5, close: 12.55,
  title1: 'A link asking for', ts1: 88, title1At: [.20, .75, 1.45, 2.05],
  title2: 'your password?', ts2: 96, title2At: [2.45, 2.95],
  dont: 'Do not tap it', dontAt: 3.65,
  question: 'Do you really know the sender?', qs: 76, questionAt: [4.80, 5.15, 5.55, 6.00, 6.25],
  checkChip: 'Check before you trust',
  fakeLabel: 'Sign in now',
  openLine: 'Open the official app yourself', os: 72, openAt: [6.85, 7.45, 7.95, 8.45, 8.95],
  insideChip: 'Check the alert inside', insideAt: 9.55,
  urgentLine: 'Urgent links: the oldest trick', us: 72, urgentAt: [10.65, 11.15, 11.60, 11.95, 12.25],
  stampChip: 'Never type your password',
  closeLine: 'Learn it today', cs: 104, closeAt: [12.70, 13.15, 13.55],
  finalChip: 'Open the app yourself',
});
