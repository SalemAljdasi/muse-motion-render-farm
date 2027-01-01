(function (root) {
  'use strict';

  function iconMarkup(kind) {
    const icons = {
      audio: '<svg viewBox="0 0 28 28" width="28" height="28" fill="none"><path d="M4 14v0M8 9v10M12 6v16M16 10v8M20 7v14M24 12v4" stroke="#D82E2F" stroke-width="2.4" stroke-linecap="round"/></svg>',
      clapper: '<svg viewBox="0 0 28 28" width="28" height="28" fill="none"><rect x="3" y="10" width="22" height="14" rx="3" fill="#141414"/><path d="M3 10l20-4 1.2 4.5H3z" fill="#D82E2F"/><path d="M7 10l2-4M13 8.8l2-4M19 7.6l2-4" stroke="#FFFFFF" stroke-width="1.8"/></svg>',
      spark: '<svg viewBox="0 0 28 28" width="28" height="28" fill="none"><path d="M14 4v20M4 14h20M7 7l14 14M21 7L7 21" stroke="#D82E2F" stroke-width="2.8" stroke-linecap="round"/></svg>',
      timeline: '<svg viewBox="0 0 28 28" width="28" height="28" fill="none"><rect x="3" y="6" width="14" height="3.5" rx="1.75" fill="#141414"/><rect x="8" y="12.5" width="17" height="3.5" rx="1.75" fill="#D82E2F"/><rect x="5" y="19" width="12" height="3.5" rx="1.75" fill="#141414"/></svg>',
      node: '<svg viewBox="0 0 28 28" width="28" height="28" fill="none"><rect x="5" y="5" width="18" height="18" rx="4" stroke="#141414" stroke-width="3"/><circle cx="14" cy="14" r="3.5" fill="#D82E2F"/></svg>',
      code: '<svg viewBox="0 0 28 28" width="28" height="28" fill="none"><path d="M10 9l-5 5 5 5M18 9l5 5-5 5M15.5 7l-3 14" stroke="#141414" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      delta: '<svg viewBox="0 0 28 28" width="28" height="28" fill="none"><path d="M14 5L23 22H5L14 5z" stroke="#D82E2F" stroke-width="2.5" stroke-linejoin="round"/><circle cx="14" cy="17" r="2" fill="#141414"/></svg>'
    };
    return icons[kind] || icons.spark;
  }

  function createFloatingAppBadge(config) {
    const cfg = Object.assign({
      label: '',
      sublabel: '',
      icon: 'spark',
      tiltDeg: 0,
      x: 0,
      y: 0,
      variant: 'light',
      checked: false
    }, config || {});

    const el = document.createElement('div');
    el.className = `floating-app-badge variant-${cfg.variant}`;
    el.dataset.baseTilt = String(cfg.tiltDeg);
    el.style.left = `${cfg.x}px`;
    el.style.top = `${cfg.y}px`;
    el.style.transform = `translate(-50%, -50%) rotate(${cfg.tiltDeg}deg)`;

    const iconWrap = document.createElement('div');
    iconWrap.className = 'badge-icon-wrap';
    iconWrap.innerHTML = iconMarkup(cfg.icon);
    el.appendChild(iconWrap);

    if (cfg.label) {
      const labelEl = document.createElement('div');
      labelEl.className = 'badge-label';
      labelEl.textContent = cfg.label;
      el.appendChild(labelEl);
    }

    if (cfg.sublabel) {
      const subEl = document.createElement('div');
      subEl.className = 'badge-sublabel';
      subEl.textContent = cfg.sublabel;
      el.appendChild(subEl);
    }

    if (cfg.checked) {
      const check = document.createElement('span');
      check.className = 'badge-check';
      check.textContent = '✓';
      el.appendChild(check);
    }

    return el;
  }

  root.OrbitalComponents = root.OrbitalComponents || {};
  root.OrbitalComponents.FloatingAppBadge = createFloatingAppBadge;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { FloatingAppBadge: createFloatingAppBadge };
  }
})(typeof window !== 'undefined' ? window : globalThis);
