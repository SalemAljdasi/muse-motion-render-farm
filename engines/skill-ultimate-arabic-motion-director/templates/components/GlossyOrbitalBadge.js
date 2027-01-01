/**
 * GlossyOrbitalBadge.js
 * KEYED dark orbital concentric rings, 4-point sparkles, glossy coral badge & CTA pill.
 */
(function (global) {
  function mount(container, props) {
    const wrap = document.createElement('div');
    wrap.className = 'cmp-orbital-badge';

    const rings = document.createElement('div');
    rings.className = 'orbital-rings';
    rings.innerHTML = `<span class="ring r1"></span><span class="ring r2"></span><span class="ring r3"></span>`;

    const starA = document.createElement('img');
    starA.className = 'orbital-star s1';
    starA.src = '../assets/stickers/sparkle_4pt.svg';
    starA.alt = '';
    const starB = document.createElement('img');
    starB.className = 'orbital-star s2';
    starB.src = '../assets/stickers/sparkle_4pt.svg';
    starB.alt = '';

    const core = document.createElement('div');
    core.className = 'orbital-core';
    core.innerHTML = `<span>${props.icon || '✦'}</span>`;

    wrap.append(rings, starA, starB, core);
    container.appendChild(wrap);

    return {
      el: wrap,
      update(localT) {
        const p = Math.min(1, Math.max(0, localT / 0.5));
        const ease = 1 - Math.pow(1 - p, 3);
        rings.style.transform = `translate(-50%, -50%) rotate(${(localT * 18).toFixed(2)}deg) scale(${(0.88 + 0.12 * ease).toFixed(4)})`;
        core.style.transform = `translate(-50%, -50%) scale(${(0.65 + 0.35 * ease).toFixed(4)}) rotate(${(Math.sin(localT * 2.2) * 8).toFixed(2)}deg)`;
        const tw = 0.65 + 0.35 * Math.sin(localT * 5.2);
        starA.style.opacity = tw.toFixed(3);
        starB.style.opacity = (1.3 - tw).toFixed(3);
      }
    };
  }

  global.UAMD = global.UAMD || {};
  global.UAMD.components = global.UAMD.components || {};
  global.UAMD.components.GlossyOrbitalBadge = { mount };
})(window);
