/**
 * ProfileEndCard Component
 * Dual-stage Beat 4 outro card on light canvas:
 *   Sub-beat A: Rounded glowing dark-crimson avatar card + bold Arabic name + vermilion Latin subtitle.
 *   Sub-beat B: Centered minimalist monogram emblem + Instagram icon and handle.
 */
(function (root) {
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderProfileEndCard(brand) {
    const b = brand || {};
    const nameAr = escapeHtml(b.displayNameAr || 'عيسى الفارس');
    const nameLat = escapeHtml(b.displayNameLat || 'Isa Alfares');
    const handle = escapeHtml(b.handle || 'isafares.tech');
    const monogram = escapeHtml(b.monogram || 'IF');

    const avatarInner = b.avatarImage
      ? '<img src="' + escapeHtml(b.avatarImage) + '" alt="' + nameAr + '" class="avatar-img" />'
      : '<div class="avatar-monogram">' + monogram + '</div>';

    return [
      '<div class="outro-stage" id="outro-stage">',
      '  <div class="outro-profile" id="outro-profile">',
      '    <div class="avatar-card">' + avatarInner + '</div>',
      '    <div class="profile-name-ar">' + nameAr + '</div>',
      '    <div class="profile-name-lat" dir="ltr">' + nameLat + '</div>',
      '  </div>',
      '  <div class="outro-emblem" id="outro-emblem">',
      '    <div class="emblem-mark" dir="ltr">',
      '      <svg viewBox="0 0 260 150" width="260" height="150" aria-hidden="true">',
      '        <path d="M24 128 C58 102, 72 68, 76 26 L124 26 L112 68 C104 98, 74 126, 24 128 Z" fill="#121212"/>',
      '        <circle cx="104" cy="48" r="24" fill="#E02418"/>',
      '        <path d="M132 32 H242 L222 62 H166 L154 84 H206 L186 112 H118 L132 32 Z" fill="#121212"/>',
      '      </svg>',
      '    </div>',
      '    <div class="emblem-handle" dir="ltr">',
      '      <span class="ig-badge" aria-hidden="true">',
      '        <svg viewBox="0 0 36 36" width="38" height="38">',
      '          <rect x="4" y="4" width="28" height="28" rx="8" fill="none" stroke="#E02418" stroke-width="3.2"/>',
      '          <circle cx="18" cy="18" r="6.5" fill="none" stroke="#E02418" stroke-width="3.2"/>',
      '          <circle cx="26.5" cy="9.5" r="2" fill="#E02418"/>',
      '        </svg>',
      '      </span>',
      '      <span class="handle-text">' + handle + '</span>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join('\n');
  }

  const api = { renderProfileEndCard };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Skill1Components = Object.assign(root.Skill1Components || {}, api);
})(typeof window !== 'undefined' ? window : globalThis);
