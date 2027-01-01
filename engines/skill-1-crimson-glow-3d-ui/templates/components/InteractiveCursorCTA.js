/**
 * InteractiveCursorCTA Component
 * Elevated white rounded pill button with dark/red Arabic copy, circular vermilion up-arrow button,
 * expanding radial ripple rings, and animated mouse cursor for Beat 3 (Light phase).
 */
(function (root) {
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderInteractiveCursorCTA(text) {
    const t = text || {};
    const primary = escapeHtml(t.primary || 'اكتب');
    const highlight = escapeHtml(t.highlight || '«حرّكة»');
    const secondary = escapeHtml(t.secondary || 'بالتعليقات');
    const tertiary = escapeHtml(t.tertiary || 'وببعتلك الحزمة عالخاص');

    return [
      '<div class="cta-stage" id="cta-stage">',
      '  <div class="cta-pill" id="cta-pill">',
      '    <span class="cta-pill-text">',
      '      <span class="cta-word-dark">' + primary + '</span> ',
      '      <span class="cta-word-red">' + highlight + '</span>',
      '    </span>',
      '    <div class="cta-arrow-wrap">',
      '      <div class="cta-ripple ripple-1" id="cta-ripple-1" aria-hidden="true"></div>',
      '      <div class="cta-ripple ripple-2" id="cta-ripple-2" aria-hidden="true"></div>',
      '      <div class="cta-ripple ripple-3" id="cta-ripple-3" aria-hidden="true"></div>',
      '      <button type="button" class="cta-arrow-btn" id="cta-arrow-btn" aria-label="إرسال">',
      '        <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true">',
      '          <path d="M24 38 V12 M13 23 L24 12 L35 23" fill="none" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>',
      '        </svg>',
      '      </button>',
      '    </div>',
      '  </div>',
      '  <div class="cta-subtext" id="cta-subtext">' + secondary + '</div>',
      '  <div class="cta-caption" id="cta-caption">' + tertiary + '</div>',
      '  <div class="cta-cursor" id="cta-cursor" aria-hidden="true">',
      '    <svg viewBox="0 0 64 76" width="84" height="100">',
      '      <path d="M8 6 L8 58 L22 46 L33 70 L42 66 L31 42 L50 42 Z" fill="#121212" stroke="#FFFFFF" stroke-width="4.5" stroke-linejoin="round"/>',
      '    </svg>',
      '  </div>',
      '</div>'
    ].join('\n');
  }

  const api = { renderInteractiveCursorCTA };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Skill1Components = Object.assign(root.Skill1Components || {}, api);
})(typeof window !== 'undefined' ? window : globalThis);
