/**
 * ClotheslineStoryboard.js
 * Mirsat-inspired Polaroid storyboard cards hanging from a clothesline with wooden clips.
 */
(function (global) {
  function mount(container, props) {
    const wrap = document.createElement('div');
    wrap.className = 'cmp-clothesline';
    if (props.top !== undefined) wrap.style.top = props.top + 'px';

    const twine = document.createElement('div');
    twine.className = 'clothesline-twine';
    wrap.appendChild(twine);

    const cards = (props.cards || [
      { label: '01', caption: 'الستايل', color: '#F2542D' },
      { label: '02', caption: 'الكشيدة', color: '#181818' },
      { label: '03', caption: 'الصوت', color: '#D92B2B' }
    ]).map((c, idx) => {
      const holder = document.createElement('div');
      holder.className = 'polaroid-holder';
      const rightOffsets = [62, 400, 738];
      const topOffsets = [16, 34, 52];
      holder.style.right = (rightOffsets[idx] ?? (62 + idx * 338)) + 'px';
      holder.style.top = (topOffsets[idx] ?? 24) + 'px';

      const pin = document.createElement('img');
      pin.className = 'polaroid-pin';
      pin.src = '../assets/stickers/wooden_clothespin.svg';
      pin.alt = '';

      const pol = document.createElement('div');
      pol.className = 'polaroid-card';

      const img = document.createElement('div');
      img.className = 'polaroid-art';
      img.style.background = `linear-gradient(145deg, ${c.color}, #232323)`;
      img.innerHTML = `<span class="polaroid-num">${c.label}</span>`;

      const cap = document.createElement('div');
      cap.className = 'polaroid-cap font-display';
      cap.textContent = c.caption;

      pol.append(img, cap);
      holder.append(pin, pol);
      wrap.appendChild(holder);
      return { holder, idx };
    });

    container.appendChild(wrap);

    return {
      el: wrap,
      update(localT) {
        cards.forEach(({ holder, idx }) => {
          const delay = idx * 0.14;
          const p = Math.min(1, Math.max(0, (localT - delay) / 0.55));
          const ease = 1 - Math.pow(1 - p, 3);
          const sway = Math.sin((localT + idx * 0.9) * 2.6) * (3.2 + (1 - ease) * 6);
          holder.style.opacity = ease.toFixed(3);
          holder.style.transform = `translateY(${((1 - ease) * -60).toFixed(1)}px) rotate(${sway.toFixed(2)}deg)`;
        });
      }
    };
  }

  global.UAMD = global.UAMD || {};
  global.UAMD.components = global.UAMD.components || {};
  global.UAMD.components.ClotheslineStoryboard = { mount };
})(window);
