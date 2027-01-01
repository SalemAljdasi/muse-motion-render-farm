/**
 * FloatingGlassCard Component
 * Generates the three 3D tilted floating crimson glassmorphic cards with SVG iconography,
 * specular corner glints, and orbital arc backdrop for Beat 2.
 */
(function (root) {
  function getCardSvg(iconType) {
    switch (iconType) {
      case 'bezier_curve':
        return (
          '<svg viewBox="0 0 120 120" class="card-icon-svg" aria-hidden="true">' +
          '  <path d="M22 92 C 30 32, 88 88, 98 28" fill="none" stroke="#FFFFFF" stroke-width="6.5" stroke-linecap="round"/>' +
          '  <line x1="22" y1="92" x2="48" y2="38" stroke="rgba(255,255,255,0.65)" stroke-width="2.5" stroke-dasharray="4 4"/>' +
          '  <line x1="98" y1="28" x2="72" y2="82" stroke="rgba(255,255,255,0.65)" stroke-width="2.5" stroke-dasharray="4 4"/>' +
          '  <circle cx="48" cy="38" r="6" fill="#FFFFFF"/>' +
          '  <circle cx="72" cy="82" r="6" fill="#FFFFFF"/>' +
          '  <rect x="15" y="85" width="14" height="14" rx="3" fill="#FF3B1F" stroke="#FFFFFF" stroke-width="3"/>' +
          '  <rect x="91" y="21" width="14" height="14" rx="3" fill="#FF3B1F" stroke="#FFFFFF" stroke-width="3"/>' +
          '</svg>'
        );
      case 'kinetic_glyphs':
        return (
          '<svg viewBox="0 0 120 120" class="card-icon-svg" aria-hidden="true">' +
          '  <path d="M30 86 Q 38 42 52 28 Q 48 64 56 88" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="5" stroke-linecap="round"/>' +
          '  <path d="M50 86 Q 58 42 72 28 Q 68 64 76 88" fill="none" stroke="rgba(255,255,255,0.72)" stroke-width="5.5" stroke-linecap="round"/>' +
          '  <path d="M70 86 Q 78 42 92 28 Q 88 64 96 88" fill="none" stroke="#FFFFFF" stroke-width="6.5" stroke-linecap="round"/>' +
          '  <circle cx="88" cy="96" r="4.5" fill="#FFFFFF"/>' +
          '</svg>'
        );
      case 'spark_bolt':
        return (
          '<svg viewBox="0 0 120 120" class="card-icon-svg" aria-hidden="true">' +
          '  <polygon points="68,14 28,66 58,66 52,106 92,54 62,54" fill="#FFFFFF"/>' +
          '</svg>'
        );
      case 'layers':
        return (
          '<svg viewBox="0 0 120 120" class="card-icon-svg" aria-hidden="true">' +
          '  <polygon points="60,24 100,44 60,64 20,44" fill="#FFFFFF"/>' +
          '  <polyline points="20,62 60,82 100,62" fill="none" stroke="rgba(255,255,255,0.8)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>' +
          '  <polyline points="20,78 60,98 100,78" fill="none" stroke="rgba(255,255,255,0.5)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>' +
          '</svg>'
        );
      case 'text_crop':
      default:
        return (
          '<svg viewBox="0 0 140 140" class="card-icon-svg" aria-hidden="true">' +
          '  <path d="M22 44 V26 Q22 22 26 22 H44" fill="none" stroke="rgba(255,255,255,0.9)" stroke-width="4.5" stroke-linecap="round"/>' +
          '  <path d="M118 44 V26 Q118 22 114 22 H96" fill="none" stroke="rgba(255,255,255,0.9)" stroke-width="4.5" stroke-linecap="round"/>' +
          '  <path d="M22 96 V114 Q22 118 26 118 H44" fill="none" stroke="rgba(255,255,255,0.9)" stroke-width="4.5" stroke-linecap="round"/>' +
          '  <path d="M118 96 V114 Q118 118 114 118 H96" fill="none" stroke="rgba(255,255,255,0.9)" stroke-width="4.5" stroke-linecap="round"/>' +
          '  <text x="70" y="96" text-anchor="middle" fill="#FFFFFF" font-family="Cairo, sans-serif" font-weight="900" font-size="82">T</text>' +
          '</svg>'
        );
    }
  }

  function renderFloatingGlassCards(cards) {
    const fallback = [
      { slot: 'left', iconType: 'bezier_curve', label: 'منحنيات ناعمة' },
      { slot: 'center', iconType: 'text_crop', label: 'عناوين ثلاثية الأبعاد' },
      { slot: 'right', iconType: 'kinetic_glyphs', label: 'إيقاع عربي' }
    ];
    const items = Array.isArray(cards) && cards.length === 3 ? cards : fallback;
    const bySlot = {};
    items.forEach(function (c) { bySlot[c.slot] = c; });

    const ordered = [
      bySlot.left || fallback[0],
      bySlot.center || fallback[1],
      bySlot.right || fallback[2]
    ];

    const cardsHtml = ordered.map(function (card) {
      const slot = card.slot || 'center';
      const isHero = slot === 'center';
      return [
        '<div class="glass-card glass-card-' + slot + '" data-slot="' + slot + '">',
        '  <div class="glass-card-sheen"></div>',
        '  <div class="glass-card-inner">',
        getCardSvg(card.iconType),
        '    <div class="glass-card-dots" aria-hidden="true"><span></span><span></span><span></span></div>',
        '  </div>',
        (isHero ? '  <div class="card-glint glint-hero" aria-hidden="true"></div>' : ''),
        (slot === 'right' ? '  <div class="card-glint glint-side" aria-hidden="true"></div>' : ''),
        '</div>'
      ].join('\n');
    }).join('\n');

    return [
      '<div class="glass-stage" id="glass-stage">',
      '  <svg class="orbital-arcs-svg" viewBox="0 0 1080 760" aria-hidden="true">',
      '    <ellipse cx="540" cy="390" rx="430" ry="180" transform="rotate(-14 540 390)" fill="none" stroke="rgba(255,92,69,0.42)" stroke-width="2.5"/>',
      '    <ellipse cx="540" cy="390" rx="495" ry="265" transform="rotate(9 540 390)" fill="none" stroke="rgba(255,92,69,0.2)" stroke-width="2"/>',
      '    <circle cx="945" cy="312" r="6" fill="#FF7A63"/>',
      '    <circle cx="142" cy="458" r="5" fill="#FF3B1F"/>',
      '  </svg>',
      '  <div class="glass-cards-deck" id="glass-cards-deck">',
      cardsHtml,
      '  </div>',
      '</div>'
    ].join('\n');
  }

  const api = { renderFloatingGlassCards, getCardSvg };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Skill1Components = Object.assign(root.Skill1Components || {}, api);
})(typeof window !== 'undefined' ? window : globalThis);
