/**
 * CrimsonRibbonWipe Component
 * Glossy dual twisting diagonal crimson silk ribbons used for the Dark-to-Light wipe
 * in Beat 3 and framing accents in Beat 4.
 */
(function (root) {
  function renderCrimsonRibbons() {
    return [
      '<div class="ribbon-layer" id="ribbon-layer" aria-hidden="true">',
      '  <svg class="ribbon-top" viewBox="0 0 1080 540" preserveAspectRatio="none">',
      '    <defs>',
      '      <linearGradient id="ribbonGradTopA" x1="0%" y1="0%" x2="100%" y2="0%">',
      '        <stop offset="0%" stop-color="#8C0F0A"/>',
      '        <stop offset="32%" stop-color="#E02418"/>',
      '        <stop offset="56%" stop-color="#FF5A3D"/>',
      '        <stop offset="84%" stop-color="#C81810"/>',
      '        <stop offset="100%" stop-color="#6F0C08"/>',
      '      </linearGradient>',
      '      <linearGradient id="ribbonGradTopB" x1="0%" y1="100%" x2="100%" y2="0%">',
      '        <stop offset="0%" stop-color="#FF6B4E"/>',
      '        <stop offset="48%" stop-color="#E02418"/>',
      '        <stop offset="100%" stop-color="#7D0C08"/>',
      '      </linearGradient>',
      '    </defs>',
      '    <path d="M -60 400 C 170 300, 320 205, 515 150 C 710 95, 895 75, 1140 -25 L 1140 50 C 895 160, 725 170, 515 215 C 320 258, 175 390, -60 510 Z" fill="url(#ribbonGradTopA)"/>',
      '    <path d="M -60 412 C 170 312, 325 220, 515 150 C 380 185, 210 280, -60 468 Z" fill="url(#ribbonGradTopB)" opacity="0.6"/>',
      '  </svg>',
      '  <svg class="ribbon-bottom" viewBox="0 0 1080 540" preserveAspectRatio="none">',
      '    <defs>',
      '      <linearGradient id="ribbonGradBotA" x1="0%" y1="100%" x2="100%" y2="0%">',
      '        <stop offset="0%" stop-color="#7D0C08"/>',
      '        <stop offset="30%" stop-color="#E02418"/>',
      '        <stop offset="60%" stop-color="#FF5638"/>',
      '        <stop offset="100%" stop-color="#A3120D"/>',
      '      </linearGradient>',
      '    </defs>',
      '    <path d="M -60 535 C 160 410, 360 365, 540 310 C 745 248, 915 150, 1140 30 L 1140 120 C 900 245, 735 320, 540 360 C 350 400, 170 465, -60 590 Z" fill="url(#ribbonGradBotA)"/>',
      '  </svg>',
      '</div>'
    ].join('\n');
  }

  const api = { renderCrimsonRibbons };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Skill1Components = Object.assign(root.Skill1Components || {}, api);
})(typeof window !== 'undefined' ? window : globalThis);
