/**
 * motion-engine.js
 * Deterministic frame-accurate Arabic motion director engine.
 * Exposes window.UAMD.init(storyboard) and window.UAMD.setTime(seconds)
 * so headless Chromium CDP can capture exact frame-by-frame PNGs at any FPS.
 */
(function (global) {
  const UAMD = global.UAMD || {};
  UAMD.components = UAMD.components || {};

  let state = {
    storyboard: null,
    sceneEntries: [],
    progressFill: null,
    flashEl: null
  };

  function init(storyboard) {
    state.storyboard = storyboard;
    state.sceneEntries = [];

    const stage = document.getElementById('stage');
    stage.innerHTML = '';
    state.progressFill = document.getElementById('progress-fill');
    state.flashEl = document.getElementById('transition-flash');

    (storyboard.scenes || []).forEach((sc) => {
      const layer = document.createElement('div');
      layer.className = `scene-layer mode-${sc.mode}`;
      layer.dataset.sceneId = sc.id;

      const mounted = [];
      (sc.components || []).forEach((cmpDef) => {
        const factory = UAMD.components[cmpDef.type];
        if (!factory || typeof factory.mount !== 'function') {
          console.warn('Unknown component:', cmpDef.type);
          return;
        }
        mounted.push(factory.mount(layer, cmpDef.props || {}));
      });

      stage.appendChild(layer);
      state.sceneEntries.push({ sc, layer, mounted });
    });

    setTime(0);
    return true;
  }

  function setTime(t) {
    const sb = state.storyboard;
    if (!sb) return;
    const dur = sb.duration || 1;
    const clampedT = Math.max(0, Math.min(dur, t));

    if (state.progressFill) {
      state.progressFill.style.width = ((clampedT / dur) * 100).toFixed(3) + '%';
    }

    let flashAlpha = 0;

    state.sceneEntries.forEach(({ sc, layer, mounted }) => {
      const sDur = Math.max(0.05, sc.end - sc.start);
      const localT = clampedT - sc.start;
      const inRange = clampedT >= sc.start - 0.12 && clampedT <= sc.end + 0.12;

      if (!inRange) {
        layer.style.opacity = '0';
        layer.style.visibility = 'hidden';
        return;
      }

      layer.style.visibility = 'visible';

      // Crisp transitions at scene edges
      let alpha = 1;
      if (localT < 0.16 && sc.start > 0.01) {
        alpha = Math.max(0, (localT + 0.12) / 0.28);
      } else if (clampedT > sc.end - 0.16 && sc.end < dur - 0.05) {
        alpha = Math.max(0, (sc.end + 0.12 - clampedT) / 0.28);
      }
      layer.style.opacity = Math.min(1, alpha).toFixed(3);

      // Subtle transition flash on whip/glitch cuts
      if ((sc.transition === 'whip' || sc.transition === 'glitch') && sc.start > 0.01) {
        const dist = Math.abs(localT);
        if (dist < 0.12) {
          flashAlpha = Math.max(flashAlpha, (1 - dist / 0.12) * 0.24);
        }
      }

      mounted.forEach((m) => {
        if (m && typeof m.update === 'function') {
          m.update(Math.max(0, localT), sDur);
        }
      });
    });

    if (state.flashEl) {
      state.flashEl.style.opacity = flashAlpha.toFixed(3);
    }
  }

  UAMD.init = init;
  UAMD.setTime = setTime;
  UAMD.getDuration = () => (state.storyboard ? state.storyboard.duration : 0);
  global.UAMD = UAMD;
})(window);
