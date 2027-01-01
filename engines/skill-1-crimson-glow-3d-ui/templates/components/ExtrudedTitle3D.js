/**
 * ExtrudedTitle3D Component
 * Renders a layered 3D extruded bevel Arabic hero title for Beat 1 (Dark phase).
 * Preserves Arabic shaping by rendering whole-word layered spans rather than splitting letters.
 */
(function (root) {
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderExtrudedTitle3D(text) {
    const safeText = escapeHtml(text || 'حرّك');
    const depthLayers = 14;
    let extrudeHtml = '';
    for (let i = depthLayers; i >= 1; i--) {
      const shade = Math.max(24, 145 - i * 8);
      const red = Math.min(255, shade + 48);
      const green = Math.max(8, Math.floor(shade * 0.14));
      const blue = Math.max(6, Math.floor(shade * 0.10));
      extrudeHtml +=
        '<span class="title-3d-layer" aria-hidden="true" style="transform: translate3d(' +
        (i * 1.45).toFixed(2) + 'px, ' + (i * 1.85).toFixed(2) + 'px, ' + (-i * 3) +
        'px); color: rgb(' + red + ',' + green + ',' + blue + ');">' +
        safeText +
        '</span>';
    }

    return [
      '<div class="extruded-title-wrap" id="extruded-title-wrap">',
      '  <div class="extruded-title-stack">',
      extrudeHtml,
      '    <span class="title-3d-rim" aria-hidden="true">' + safeText + '</span>',
      '    <span class="title-3d-face">' + safeText + '</span>',
      '  </div>',
      '  <div class="title-3d-sparkle sparkle-a" aria-hidden="true"></div>',
      '  <div class="title-3d-sparkle sparkle-b" aria-hidden="true"></div>',
      '</div>'
    ].join('\n');
  }

  const api = { renderExtrudedTitle3D };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Skill1Components = Object.assign(root.Skill1Components || {}, api);
})(typeof window !== 'undefined' ? window : globalThis);
