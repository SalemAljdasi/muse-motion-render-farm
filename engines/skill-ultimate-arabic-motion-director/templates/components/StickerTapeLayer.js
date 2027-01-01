/**
 * StickerTapeLayer.js
 * Attaches crisp reusable SVG stickers (masking tape, stamp frame, curved arrows, sparkles).
 */
(function (global) {
  function mount(container, props) {
    const layer = document.createElement('div');
    layer.className = 'cmp-sticker-layer';
    const items = (props.items || []).map((it) => {
      const img = document.createElement('img');
      img.className = 'sticker-item';
      img.src = '../assets/stickers/' + it.file;
      img.alt = '';
      img.style.left = (it.x ?? 50) + '%';
      img.style.top = (it.y ?? 50) + '%';
      img.style.width = (it.width ?? 160) + 'px';
      img.style.transform = `translate(-50%, -50%) rotate(${it.rotate ?? 0}deg)`;
      layer.appendChild(img);
      return { img, it };
    });
    container.appendChild(layer);
    return {
      el: layer,
      update(localT) {
        items.forEach(({ img, it }, idx) => {
          const delay = it.delay ?? idx * 0.08;
          const p = Math.min(1, Math.max(0, (localT - delay) / 0.35));
          const ease = 1 - Math.pow(1 - p, 3);
          const rot = (it.rotate ?? 0) + (it.spin ? localT * it.spin : 0);
          img.style.opacity = ((it.opacity ?? 1) * ease).toFixed(3);
          img.style.transform = `translate(-50%, -50%) rotate(${rot.toFixed(1)}deg) scale(${(0.7 + 0.3 * ease).toFixed(3)})`;
        });
      }
    };
  }

  global.UAMD = global.UAMD || {};
  global.UAMD.components = global.UAMD.components || {};
  global.UAMD.components.StickerTapeLayer = { mount };
})(window);
