/**
 * PriceStrikeContrast.js
 * KEYED-inspired strike-through old price/metric vs glowing emerald new price/metric.
 */
(function (global) {
  function mount(container, props) {
    const wrap = document.createElement('div');
    wrap.className = 'cmp-price-contrast';
    if (props.top !== undefined) wrap.style.top = props.top + 'px';

    const oldWrap = document.createElement('div');
    oldWrap.className = 'pc-old';
    const oldLabel = document.createElement('span');
    oldLabel.className = 'pc-prefix font-display';
    oldLabel.textContent = props.oldLabel || 'بدل';
    const oldVal = document.createElement('span');
    oldVal.className = 'pc-num is-old';
    oldVal.innerHTML = `${props.oldValue || '$75'}<i class="pc-strike"></i>`;
    oldWrap.append(oldLabel, oldVal);

    const newWrap = document.createElement('div');
    newWrap.className = 'pc-new';
    const newLabel = document.createElement('span');
    newLabel.className = 'pc-prefix font-display';
    newLabel.textContent = props.newLabel || 'صار بـ';
    const newVal = document.createElement('span');
    newVal.className = 'pc-num is-new';
    newVal.textContent = props.newValue || '$25';
    newWrap.append(newLabel, newVal);

    wrap.append(oldWrap, newWrap);
    container.appendChild(wrap);

    const strikeEl = oldVal.querySelector('.pc-strike');

    return {
      el: wrap,
      update(localT) {
        const pOld = Math.min(1, Math.max(0, localT / 0.35));
        oldWrap.style.opacity = pOld.toFixed(3);
        oldWrap.style.transform = `translateY(${((1 - pOld) * 28).toFixed(1)}px)`;

        // Cross-out slash draws across old value
        const pStrike = Math.min(1, Math.max(0, (localT - 0.55) / 0.32));
        strikeEl.style.transform = `translateY(-50%) rotate(-12deg) scaleX(${pStrike.toFixed(3)})`;

        // Emerald new price pops in
        const pNew = Math.min(1, Math.max(0, (localT - 0.85) / 0.42));
        const back = pNew >= 1 ? 1 : (1 + Math.pow(pNew - 1, 3) * 2.5 + Math.pow(pNew - 1, 2) * 1.5);
        newWrap.style.opacity = Math.min(1, pNew * 1.4).toFixed(3);
        newWrap.style.transform = `scale(${(0.7 + 0.3 * back).toFixed(4)})`;
      }
    };
  }

  global.UAMD = global.UAMD || {};
  global.UAMD.components = global.UAMD.components || {};
  global.UAMD.components.PriceStrikeContrast = { mount };
})(window);
