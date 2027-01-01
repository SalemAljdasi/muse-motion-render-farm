/**
 * NewspaperCutoutCard.js
 * Earn.Edits inspired spinning archival newspaper cutout with animated red highlighter sweep.
 */
(function (global) {
  function mount(container, props) {
    const card = document.createElement('div');
    card.className = 'cmp-newspaper-card';
    if (props.top !== undefined) card.style.top = props.top + 'px';

    const tape = document.createElement('img');
    tape.className = 'paper-tape';
    tape.src = '../assets/stickers/masking_tape.svg';
    tape.alt = '';

    const mast = document.createElement('div');
    mast.className = 'paper-masthead font-editorial';
    mast.textContent = props.masthead || 'أرشيف الموشن';

    const rule = document.createElement('div');
    rule.className = 'paper-rule';

    const headlineWrap = document.createElement('div');
    headlineWrap.className = 'paper-headline-wrap';

    const hl = document.createElement('img');
    hl.className = 'paper-highlighter';
    hl.src = '../assets/stickers/red_highlighter.svg';
    hl.alt = '';

    const headline = document.createElement('div');
    headline.className = 'paper-headline font-display';
    headline.textContent = props.headline || 'ثورة التحريك بالكود';

    headlineWrap.append(hl, headline);

    const cols = document.createElement('div');
    cols.className = 'paper-body-lines';
    for (let i = 0; i < 4; i++) {
      const bar = document.createElement('span');
      bar.style.width = (88 - (i % 2) * 14) + '%';
      cols.appendChild(bar);
    }

    const meta = document.createElement('div');
    meta.className = 'paper-meta font-latin-accent';
    meta.textContent = props.meta || 'EDITION NO. 01 — ARCHIVAL CUTOUT';

    card.append(tape, mast, rule, headlineWrap, cols, meta);
    container.appendChild(card);

    return {
      el: card,
      update(localT) {
        const p = Math.min(1, Math.max(0, localT / 0.65));
        const ease = 1 - Math.pow(1 - p, 3);
        const rot = -22 + ease * 19; // lands at -3deg
        const y = 140 * (1 - ease);
        const sc = 0.72 + 0.28 * ease;
        card.style.opacity = Math.min(1, localT / 0.22).toFixed(3);
        card.style.transform = `translateY(${y.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(4)})`;

        // Red highlighter marker sweep after card lands
        const hlP = Math.min(1, Math.max(0, (localT - 0.52) / 0.45));
        const hlEase = 1 - Math.pow(1 - hlP, 3);
        hl.style.clipPath = `inset(0 ${((1 - hlEase) * 100).toFixed(1)}% 0 0)`;
      }
    };
  }

  global.UAMD = global.UAMD || {};
  global.UAMD.components = global.UAMD.components || {};
  global.UAMD.components.NewspaperCutoutCard = { mount };
})(window);
