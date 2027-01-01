(function (root) {
  'use strict';

  function createPillCTABanner(config) {
    const cfg = Object.assign({
      eyebrow: 'بدك تبدأ اليوم؟',
      ctaLabel: 'علّق «موشن غرافيك»',
      subline: 'ورح أبعتلك رابط المهارة عالخاص.',
      dmTitle: 'رسالة خاصة · رابط المهارة',
      dmUrl: 'editorial-orbital.dev/skill'
    }, config || {});

    const wrap = document.createElement('div');
    wrap.className = 'cta-banner-wrap';
    wrap.setAttribute('dir', 'rtl');

    const eyebrow = document.createElement('div');
    eyebrow.className = 'cta-eyebrow';
    eyebrow.textContent = cfg.eyebrow;

    const pill = document.createElement('div');
    pill.className = 'cta-crimson-pill';
    pill.textContent = cfg.ctaLabel;

    const sub = document.createElement('div');
    sub.className = 'cta-subline';
    sub.textContent = cfg.subline;

    const dm = document.createElement('div');
    dm.className = 'cta-dm-preview';
    dm.innerHTML = `
      <span class="cta-dm-check">✓</span>
      <div class="cta-dm-copy">
        <div class="cta-dm-title">${cfg.dmTitle}</div>
        <div class="cta-dm-url" dir="ltr">${cfg.dmUrl}</div>
      </div>
    `;

    wrap.appendChild(eyebrow);
    wrap.appendChild(pill);
    wrap.appendChild(sub);
    wrap.appendChild(dm);
    return wrap;
  }

  root.OrbitalComponents = root.OrbitalComponents || {};
  root.OrbitalComponents.PillCTABanner = createPillCTABanner;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { PillCTABanner: createPillCTABanner };
  }
})(typeof window !== 'undefined' ? window : globalThis);
