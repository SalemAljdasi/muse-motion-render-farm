/**
 * HalftoneSpotlightStage.js
 * Earn.Edits halftone dot grid, volumetric overhead spotlight cone, and amber grunge card.
 */
(function (global) {
  function mount(container, props) {
    const stage = document.createElement('div');
    stage.className = 'cmp-halftone-stage';

    const grid = document.createElement('div');
    grid.className = 'ht-grid';
    const cone = document.createElement('img');
    cone.className = 'ht-cone';
    cone.src = '../assets/overlays/spotlight_cone.svg';
    cone.alt = '';

    stage.append(grid, cone);

    let amber = null;
    if (props.label) {
      amber = document.createElement('div');
      amber.className = 'ht-amber-card font-display';
      amber.textContent = props.label;
      if (props.top !== undefined) amber.style.top = props.top + 'px';
      stage.appendChild(amber);
    }

    container.appendChild(stage);

    return {
      el: stage,
      update(localT) {
        const flicker = 0.88 + 0.12 * Math.sin(localT * 6.5);
        cone.style.opacity = flicker.toFixed(3);
        if (amber) {
          const p = Math.min(1, Math.max(0, (localT - 0.18) / 0.36));
          const ease = 1 - Math.pow(1 - p, 3);
          amber.style.opacity = ease.toFixed(3);
          amber.style.transform = `scale(${(0.84 + 0.16 * ease).toFixed(4)}) rotate(-1.5deg)`;
        }
      }
    };
  }

  global.UAMD = global.UAMD || {};
  global.UAMD.components = global.UAMD.components || {};
  global.UAMD.components.HalftoneSpotlightStage = { mount };
})(window);
