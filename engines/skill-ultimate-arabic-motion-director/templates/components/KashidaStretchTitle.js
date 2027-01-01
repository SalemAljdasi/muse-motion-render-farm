/**
 * KashidaStretchTitle.js
 * Signature Dynamic Arabic Kashida (تطويل/تمديد الكشيدة) Stretch Engine.
 * Safely inserts Unicode tatweel (U+0640 'ـ') ONLY after dual-joining Arabic letters
 * so ligatures and cursive connections never break across frames.
 */
(function (global) {
  const NON_LEFT_JOINERS = new Set([
    'ا','أ','إ','آ','د','ذ','ر','ز','و','ؤ','ة','ى','ء','\u0640'
  ]);
  const HARAKAT_RE = /[\u064B-\u065F\u0670]/;

  function findJoinSlot(word, preferredIndex) {
    const chars = Array.from(word);
    if (typeof preferredIndex === 'number' && preferredIndex >= 0 && preferredIndex < chars.length - 1) {
      if (!NON_LEFT_JOINERS.has(chars[preferredIndex]) && !HARAKAT_RE.test(chars[preferredIndex])) {
        return preferredIndex + 1;
      }
    }
    // Prefer stretching near the middle-end for natural Arabic editorial rhythm
    for (let i = Math.floor(chars.length * 0.55); i >= 0; i--) {
      const ch = chars[i];
      const next = chars[i + 1];
      if (!next || HARAKAT_RE.test(ch) || NON_LEFT_JOINERS.has(ch)) continue;
      if (/[\u0621-\u064A]/.test(ch) && /[\u0621-\u064A]/.test(next)) {
        return i + 1;
      }
    }
    for (let i = chars.length - 2; i >= 0; i--) {
      const ch = chars[i];
      const next = chars[i + 1];
      if (NON_LEFT_JOINERS.has(ch) || HARAKAT_RE.test(ch)) continue;
      if (/[\u0621-\u064A]/.test(ch) && /[\u0621-\u064A]/.test(next)) {
        return i + 1;
      }
    }
    return -1;
  }

  function applyKashida(word, count) {
    const safeCount = Math.max(0, Math.min(12, Math.round(count)));
    if (safeCount === 0) return word;
    const slot = findJoinSlot(word);
    if (slot < 0) return word;
    const chars = Array.from(word);
    chars.splice(slot, 0, '\u0640'.repeat(safeCount));
    return chars.join('');
  }

  function mount(container, props) {
    const el = document.createElement('div');
    el.className = 'cmp-kashida-title';
    el.style.cssText = props.style || '';
    if (props.top !== undefined) el.style.top = props.top + 'px';

    if (props.englishAccent) {
      const en = document.createElement('div');
      en.className = 'kashida-en font-latin-accent';
      en.textContent = props.englishAccent;
      el.appendChild(en);
    }

    const line = document.createElement('div');
    line.className = 'kashida-ar font-kashida';
    if (props.color) line.style.color = props.color;
    if (props.fontSize) line.style.fontSize = props.fontSize + 'px';
    el.appendChild(line);

    if (props.pill) {
      const pill = document.createElement('div');
      pill.className = 'mirsat-pill';
      pill.textContent = props.pill;
      el.appendChild(pill);
    }

    container.appendChild(el);
    return {
      el,
      update(localT, duration) {
        const stretchStart = props.stretchStart ?? 0.25;
        const stretchEnd = props.stretchEnd ?? Math.max(stretchStart + 0.9, duration * 0.72);
        const maxT = props.maxTatweels ?? 6;
        const pIn = Math.min(1, Math.max(0, localT / 0.42));
        const easeIn = 1 - Math.pow(1 - pIn, 3);

        let stretchProg = 0;
        if (localT > stretchStart) {
          const raw = Math.min(1, (localT - stretchStart) / Math.max(0.25, stretchEnd - stretchStart));
          // Smooth swell up then hold at 85% emphasis
          stretchProg = raw < 0.75
            ? 1 - Math.pow(1 - raw / 0.75, 3)
            : 1 - 0.15 * ((raw - 0.75) / 0.25);
        }

        const tatweelCount = Math.round(stretchProg * maxT);
        const prefix = props.prefix ? props.prefix + ' ' : '';
        const target = applyKashida(props.word || '', tatweelCount);
        const suffix = props.suffix ? ' ' + props.suffix : '';

        line.innerHTML = '';
        if (prefix) {
          const s = document.createElement('span');
          s.textContent = prefix;
          line.appendChild(s);
        }
        const emph = document.createElement('span');
        emph.className = 'kashida-word' + (props.accentWord ? ' is-accent' : '');
        if (props.accentColor) emph.style.color = props.accentColor;
        emph.textContent = target;
        // Subtle scale-X polish paired with real Unicode tatweel
        emph.style.display = 'inline-block';
        emph.style.transform = `scaleX(${(1 + stretchProg * 0.045).toFixed(4)})`;
        line.appendChild(emph);
        if (suffix) {
          const s = document.createElement('span');
          s.textContent = suffix;
          line.appendChild(s);
        }

        const yOff = (1 - easeIn) * 44;
        el.style.opacity = easeIn.toFixed(3);
        el.style.transform = `translateY(${yOff.toFixed(2)}px)`;
      }
    };
  }

  global.UAMD = global.UAMD || {};
  global.UAMD.components = global.UAMD.components || {};
  global.UAMD.components.KashidaStretchTitle = { mount, applyKashida };
})(window);
