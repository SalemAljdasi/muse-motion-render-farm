/**
 * SelectionBoxReveal.js
 * KEYED-inspired dashed bounding box snapping around Arabic copy with animated mouse cursor.
 */
(function (global) {
  function mount(container, props) {
    const wrap = document.createElement('div');
    wrap.className = 'cmp-selection-box';
    if (props.top !== undefined) wrap.style.top = props.top + 'px';

    const box = document.createElement('div');
    box.className = 'sel-frame';
    if (props.accent) box.style.borderColor = props.accent;

    ['tl','tr','bl','br'].forEach((c) => {
      const h = document.createElement('span');
      h.className = 'sel-handle ' + c;
      if (props.accent) h.style.borderColor = props.accent;
      box.appendChild(h);
    });

    const txt = document.createElement('div');
    txt.className = 'sel-text font-display';
    txt.textContent = props.text || '';
    if (props.fontSize) txt.style.fontSize = props.fontSize + 'px';
    if (props.color) txt.style.color = props.color;
    box.appendChild(txt);

    const cursor = document.createElement('img');
    cursor.className = 'sel-cursor';
    cursor.src = '../assets/stickers/cursor_arrow.svg';
    cursor.alt = '';
    box.appendChild(cursor);

    wrap.appendChild(box);
    container.appendChild(wrap);

    return {
      el: wrap,
      update(localT) {
        const snapP = Math.min(1, Math.max(0, localT / 0.45));
        const elastic = 1 + Math.pow(snapP - 1, 3) * 2.1 + Math.pow(snapP - 1, 2) * 1.1;
        const clampedScale = snapP >= 1 ? 1 : (0.82 + 0.18 * elastic);
        box.style.opacity = Math.min(1, localT / 0.22).toFixed(3);
        box.style.transform = `scale(${clampedScale.toFixed(4)})`;

        // Cursor slides in diagonally from bottom-left then snaps onto corner
        const curP = Math.min(1, Math.max(0, (localT - 0.1) / 0.55));
        const cEase = 1 - Math.pow(1 - curP, 3);
        const cx = -90 + cEase * 82;
        const cy = 95 - cEase * 84;
        const clickPulse = localT > 0.65 && localT < 0.85 ? 0.86 : 1;
        cursor.style.opacity = curP > 0 ? '1' : '0';
        cursor.style.transform = `translate(${cx.toFixed(1)}px, ${cy.toFixed(1)}px) scale(${clickPulse})`;
      }
    };
  }

  global.UAMD = global.UAMD || {};
  global.UAMD.components = global.UAMD.components || {};
  global.UAMD.components.SelectionBoxReveal = { mount };
})(window);
