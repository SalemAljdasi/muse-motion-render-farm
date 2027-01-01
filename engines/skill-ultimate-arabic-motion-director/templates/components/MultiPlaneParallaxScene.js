/**
 * MultiPlaneParallaxScene.js
 * 2.5D continuous Z-axis camera push-in with background, midground, foreground silhouettes,
 * floating dust particles, and bold crimson archival stamp.
 */
(function (global) {
  function mount(container, props) {
    const stage = document.createElement('div');
    stage.className = 'cmp-parallax-stage';

    const bg = document.createElement('div');
    bg.className = 'px-plane px-bg';
    const mid = document.createElement('div');
    mid.className = 'px-plane px-mid';
    const fg = document.createElement('div');
    fg.className = 'px-plane px-fg';

    // Atmospheric mountain / architectural vector layers for guaranteed offline rendering
    bg.innerHTML = `<svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1E242B"/>
          <stop offset="55%" stop-color="#333B44"/>
          <stop offset="100%" stop-color="#121518"/>
        </linearGradient>
      </defs>
      <rect width="1080" height="1920" fill="url(#skyGrad)"/>
      <circle cx="540" cy="640" r="340" fill="#D92B2B" fill-opacity="0.14"/>
      <path d="M0,1240 L180,980 L380,1130 L610,880 L840,1080 L1080,910 L1080,1920 L0,1920 Z" fill="#181D22"/>
    </svg>`;

    mid.innerHTML = `<svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
      <path d="M-60,1520 L210,1210 L420,1380 L720,1160 L1140,1410 L1140,1920 L-60,1920 Z" fill="#0F1215" fill-opacity="0.92"/>
      <rect x="40" y="130" width="1000" height="1660" fill="none" stroke="#C99A5B" stroke-opacity="0.22" stroke-width="2"/>
    </svg>`;

    fg.innerHTML = `<div class="px-particles"></div>`;

    const stamp = document.createElement('div');
    stamp.className = 'px-crimson-stamp font-editorial';
    stamp.textContent = props.stamp || '٢٠٢٦';

    const title = document.createElement('div');
    title.className = 'px-caption font-display';
    title.textContent = props.title || '';

    stage.append(bg, mid, fg, stamp, title);
    container.appendChild(stage);

    return {
      el: stage,
      update(localT, duration) {
        const p = Math.min(1, Math.max(0, localT / Math.max(0.1, duration)));
        const ease = p * p * (3 - 2 * p);
        bg.style.transform = `scale(${(1.0 + ease * 0.08).toFixed(4)}) translateY(${(-ease * 18).toFixed(1)}px)`;
        mid.style.transform = `scale(${(1.0 + ease * 0.19).toFixed(4)}) translateY(${(-ease * 42).toFixed(1)}px)`;
        fg.style.transform = `scale(${(1.0 + ease * 0.32).toFixed(4)}) translateY(${(-ease * 75).toFixed(1)}px)`;

        const stP = Math.min(1, Math.max(0, (localT - 0.15) / 0.4));
        const stEase = 1 - Math.pow(1 - stP, 3);
        stamp.style.opacity = stEase.toFixed(3);
        stamp.style.transform = `scale(${(1.35 - 0.35 * stEase).toFixed(4)}) rotate(-3deg)`;

        title.style.opacity = Math.min(1, Math.max(0, (localT - 0.25) / 0.35)).toFixed(3);
        title.style.transform = `translateY(${((1 - stEase) * 28).toFixed(1)}px)`;
      }
    };
  }

  global.UAMD = global.UAMD || {};
  global.UAMD.components = global.UAMD.components || {};
  global.UAMD.components.MultiPlaneParallaxScene = { mount };
})(window);
