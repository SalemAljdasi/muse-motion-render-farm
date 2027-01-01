(function (root) {
  'use strict';

  function createRedConnectorPath(options) {
    const opts = Object.assign({
      width: 1080,
      height: 1920,
      d: 'M 220 1120 Q 420 960 540 820',
      strokeWidth: 2.6,
      color: '#D82E2F',
      showNodes: true
    }, options || {});

    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', `0 0 ${opts.width} ${opts.height}`);
    svg.setAttribute('class', 'red-connector-svg');
    svg.setAttribute('aria-hidden', 'true');

    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', opts.d);
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', opts.color);
    path.setAttribute('stroke-width', String(opts.strokeWidth));
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('stroke-linejoin', 'round');
    svg.appendChild(path);

    let startDot = null;
    let endDot = null;
    if (opts.showNodes) {
      startDot = document.createElementNS(ns, 'circle');
      startDot.setAttribute('r', '5.5');
      startDot.setAttribute('fill', opts.color);
      svg.appendChild(startDot);

      endDot = document.createElementNS(ns, 'circle');
      endDot.setAttribute('r', '6.5');
      endDot.setAttribute('fill', '#FFFFFF');
      endDot.setAttribute('stroke', opts.color);
      endDot.setAttribute('stroke-width', '2.5');
      svg.appendChild(endDot);
    }

    let length = 0;

    function measure() {
      if (typeof path.getTotalLength === 'function') {
        length = path.getTotalLength();
        path.style.strokeDasharray = `${length}`;
        path.style.strokeDashoffset = `${length}`;
        if (startDot && typeof path.getPointAtLength === 'function') {
          const p0 = path.getPointAtLength(0);
          startDot.setAttribute('cx', String(p0.x));
          startDot.setAttribute('cy', String(p0.y));
        }
      }
    }

    function setProgress(p) {
      if (length === 0) measure();
      const clamped = Math.max(0, Math.min(1, p));
      if (length > 0) {
        path.style.strokeDashoffset = String(length * (1 - clamped));
        if (endDot && typeof path.getPointAtLength === 'function') {
          const pt = path.getPointAtLength(length * clamped);
          endDot.setAttribute('cx', String(pt.x));
          endDot.setAttribute('cy', String(pt.y));
          endDot.style.opacity = clamped > 0.04 ? '1' : '0';
        }
      }
      if (startDot) {
        startDot.style.opacity = clamped > 0.01 ? '1' : '0';
      }
    }

    return {
      element: svg,
      path,
      measure,
      setProgress
    };
  }

  root.OrbitalComponents = root.OrbitalComponents || {};
  root.OrbitalComponents.RedConnectorPath = createRedConnectorPath;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { RedConnectorPath: createRedConnectorPath };
  }
})(typeof window !== 'undefined' ? window : globalThis);
