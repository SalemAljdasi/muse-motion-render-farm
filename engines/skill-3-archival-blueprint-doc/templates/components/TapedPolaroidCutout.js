(function (global) {
  'use strict';

  /**
   * TapedPolaroidCutout
   * Renders tactile off-white Polaroid cutouts (#F7F5F0) held by cream masking tape (#E8E1D3)
   * with slap-down spring hooks.
   */
  function createTapedPolaroidCutout(options) {
    const {
      stampText = 'مايو',
      dateStripText = '١٩٤٦',
      cutouts = [
        { label: 'أكيو موريتا', role: 'الشريك المؤسس', year: '1946', tiltDeg: -7, slapDelayMs: 80 },
        { label: 'ماسارو إيبوكا', role: 'المهندس الرئيسي', year: '1946', tiltDeg: 6, slapDelayMs: 760 }
      ]
    } = options || {};

    const section = document.createElement('section');
    section.className = 'scene-layer polaroid-collage-scene';
    section.setAttribute('data-component', 'TapedPolaroidCutout');

    const cardsHtml = cutouts
      .map((item, idx) => {
        const positionClass = idx % 2 === 0 ? 'slot-right' : 'slot-left';
        return `
          <article class="polaroid-card ${positionClass}" data-slap-delay="${item.slapDelayMs || idx * 500}" data-tilt="${item.tiltDeg || (idx % 2 === 0 ? -6 : 6)}" style="--target-rot: ${item.tiltDeg || 0}deg;">
            <span class="masking-tape tape-top" aria-hidden="true"></span>
            <div class="polaroid-photo-frame">
              <svg viewBox="0 0 280 280" class="archival-portrait-svg" aria-hidden="true">
                <rect width="280" height="280" fill="#262A2E" />
                <rect x="14" y="14" width="252" height="252" fill="#3B4045" stroke="rgba(247,245,240,0.18)" stroke-width="2" />
                <circle cx="140" cy="108" r="46" fill="#6E7376" />
                <path d="M54 252 C60 184, 220 184, 226 252 Z" fill="#6E7376" />
                <line x1="28" y1="36" x2="96" y2="36" stroke="#F2C94C" stroke-width="3" />
                <text x="28" y="256" fill="rgba(247,245,240,0.55)" font-size="16" font-family="monospace">ARC-${item.year || '1946'}</text>
              </svg>
            </div>
            <div class="polaroid-caption">
              <strong>${item.label}</strong>
              <span>${item.role || ''}</span>
            </div>
            <span class="masking-tape tape-bottom" aria-hidden="true"></span>
          </article>
        `;
      })
      .join('');

    section.innerHTML = `
      <div class="concrete-wall-backdrop" aria-hidden="true"></div>
      <div class="stamp-background-echo" aria-hidden="true">
        <span class="archival-red-stamp faded">${stampText}</span>
        <span class="vintage-yellow-strip faded">${dateStripText}</span>
      </div>
      <div class="polaroid-stage">
        ${cardsHtml}
      </div>
    `;

    return section;
  }

  global.ArchivalComponents = global.ArchivalComponents || {};
  global.ArchivalComponents.TapedPolaroidCutout = createTapedPolaroidCutout;
})(window);
