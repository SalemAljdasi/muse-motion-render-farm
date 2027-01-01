(function (root) {
  'use strict';

  function createMonogramOutro(config) {
    const cfg = Object.assign({
      monogram: 'IA',
      name: 'إحسان العيسى',
      handle: 'ihsanalapsi.dev'
    }, config || {});

    const wrap = document.createElement('div');
    wrap.className = 'monogram-outro';

    const ring = document.createElement('div');
    ring.className = 'monogram-ring';

    const mark = document.createElement('div');
    mark.className = 'monogram-mark';
    const first = cfg.monogram.slice(0, 1);
    const rest = cfg.monogram.slice(1);
    mark.innerHTML = `<span class="mono-crimson">${first}</span><span class="mono-obsidian">${rest}</span>`;

    const nameEl = document.createElement('div');
    nameEl.className = 'monogram-name';
    nameEl.textContent = cfg.name;

    const handleEl = document.createElement('div');
    handleEl.className = 'monogram-handle';
    handleEl.setAttribute('dir', 'ltr');
    handleEl.textContent = cfg.handle;

    ring.appendChild(mark);
    ring.appendChild(nameEl);
    ring.appendChild(handleEl);
    wrap.appendChild(ring);
    return wrap;
  }

  root.OrbitalComponents = root.OrbitalComponents || {};
  root.OrbitalComponents.MonogramOutro = createMonogramOutro;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { MonogramOutro: createMonogramOutro };
  }
})(typeof window !== 'undefined' ? window : globalThis);
