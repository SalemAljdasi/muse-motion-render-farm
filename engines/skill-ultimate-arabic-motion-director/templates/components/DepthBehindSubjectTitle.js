/**
 * DepthBehindSubjectTitle.js
 * v1_forge clean studio dotted canvas with giant deep-red gradient kinetic word behind
 * a foreground silhouette/cutout plus elastic rounded framed cards.
 */
(function (global) {
  function mount(container, props) {
    const wrap = document.createElement('div');
    wrap.className = 'cmp-studio-depth';

    const giant = document.createElement('div');
    giant.className = 'sd-giant font-display';
    giant.textContent = props.giantWord || 'إبداع';

    const cards = (props.cards || ['كشيدة', 'عمق 2.5D', 'صوت 14-']).map((label) => {
      const c = document.createElement('div');
      c.className = 'sd-card font-display';
      c.setAttribute('dir', /^-?[0-9]/.test(label.trim()) ? 'ltr' : 'auto');
      c.textContent = label;
      return c;
    });

    const cardsRow = document.createElement('div');
    cardsRow.className = 'sd-cards-row';
    cards.forEach((c) => cardsRow.appendChild(c));

    // Clean stylized studio foreground silhouette so depth layering works with or without photo cutout
    const subject = document.createElement('div');
    subject.className = 'sd-subject';
    if (props.subjectImg) {
      subject.innerHTML = `<img src="${props.subjectImg}" alt=""/>`;
    } else {
      subject.innerHTML = `<svg viewBox="0 0 420 420" width="420" height="420">
        <defs>
          <linearGradient id="subjGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#2D2926"/>
            <stop offset="100%" stop-color="#141210"/>
          </linearGradient>
        </defs>
        <circle cx="210" cy="118" r="66" fill="url(#subjGrad)"/>
        <path d="M90,390 C90,260 138,206 210,206 C282,206 330,260 330,390 Z" fill="url(#subjGrad)"/>
        <rect x="166" y="254" width="88" height="10" rx="5" fill="#9E1B1B"/>
      </svg>`;
    }

    const sub = document.createElement('div');
    sub.className = 'sd-sub font-body';
    sub.textContent = props.subtitle || 'مهارة واحدة تحوّل فكرتك لإخراج متكامل';

    wrap.append(giant, cardsRow, subject, sub);
    container.appendChild(wrap);

    return {
      el: wrap,
      update(localT) {
        const p = Math.min(1, Math.max(0, localT / 0.55));
        const ease = 1 - Math.pow(1 - p, 3);
        giant.style.opacity = ease.toFixed(3);
        giant.style.transform = `translateY(${((1 - ease) * 65).toFixed(1)}px) scale(${(0.86 + 0.14 * ease).toFixed(4)})`;

        cards.forEach((c, idx) => {
          const cp = Math.min(1, Math.max(0, (localT - (0.35 + idx * 0.12)) / 0.45));
          const elastic = cp >= 1 ? 1 : (1 + Math.pow(cp - 1, 3) * 2.2 + Math.pow(cp - 1, 2) * 1.2);
          c.style.opacity = Math.min(1, cp * 1.5).toFixed(3);
          c.style.transform = `translateY(${((1 - cp) * 40).toFixed(1)}px) scale(${(0.75 + 0.25 * elastic).toFixed(4)})`;
        });

        subject.style.transform = `translateY(${((1 - ease) * 32).toFixed(1)}px)`;
        sub.style.opacity = Math.min(1, Math.max(0, (localT - 0.55) / 0.4)).toFixed(3);
      }
    };
  }

  global.UAMD = global.UAMD || {};
  global.UAMD.components = global.UAMD.components || {};
  global.UAMD.components.DepthBehindSubjectTitle = { mount };
})(window);
