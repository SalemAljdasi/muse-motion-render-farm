(function (root) {
  'use strict';

  function createOrbitalRingCanvas(options) {
    const opts = Object.assign({
      width: 1080,
      height: 1920,
      cx: 540,
      cy: 960,
      radii: [210, 340, 470, 620],
      speeds: [2.4, -1.8, 1.2, -0.8],
      strokeColor: 'rgba(216, 46, 47, 0.18)',
      strongColor: 'rgba(216, 46, 47, 0.34)',
      dashedIndices: [0, 2],
      dashPattern: '6 8'
    }, options || {});

    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', `0 0 ${opts.width} ${opts.height}`);
    svg.setAttribute('class', 'orbital-rings-svg');
    svg.setAttribute('aria-hidden', 'true');

    const rings = opts.radii.map((r, i) => {
      const g = document.createElementNS(ns, 'g');
      g.style.transformOrigin = `${opts.cx}px ${opts.cy}px`;

      const circle = document.createElementNS(ns, 'circle');
      circle.setAttribute('cx', String(opts.cx));
      circle.setAttribute('cy', String(opts.cy));
      circle.setAttribute('r', String(r));
      circle.setAttribute('fill', 'none');
      circle.setAttribute('stroke', i === 1 ? opts.strongColor : opts.strokeColor);
      circle.setAttribute('stroke-width', i === 1 ? '1.8' : '1.3');
      if (opts.dashedIndices.includes(i)) {
        circle.setAttribute('stroke-dasharray', opts.dashPattern);
      }
      g.appendChild(circle);

      if (i % 2 === 1) {
        const dot = document.createElementNS(ns, 'circle');
        dot.setAttribute('cx', String(opts.cx + r));
        dot.setAttribute('cy', String(opts.cy));
        dot.setAttribute('r', '4');
        dot.setAttribute('fill', '#D82E2F');
        dot.setAttribute('fill-opacity', '0.55');
        g.appendChild(dot);
      }

      svg.appendChild(g);
      return { group: g, speed: opts.speeds[i] || 1.0 };
    });

    return {
      element: svg,
      update(timeSec, intensity) {
        const alpha = intensity === undefined ? 1 : Math.max(0, Math.min(1, intensity));
        svg.style.opacity = String(alpha);
        for (let i = 0; i < rings.length; i += 1) {
          const angle = timeSec * rings[i].speed;
          rings[i].group.setAttribute('transform', `rotate(${angle.toFixed(2)} ${opts.cx} ${opts.cy})`);
        }
      }
    };
  }

  root.OrbitalComponents = root.OrbitalComponents || {};
  root.OrbitalComponents.OrbitalRingCanvas = createOrbitalRingCanvas;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { OrbitalRingCanvas: createOrbitalRingCanvas };
  }
})(typeof window !== 'undefined' ? window : globalThis);
