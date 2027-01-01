(function (global) {
  'use strict';

  /**
   * VintageHardwareShowcase
   * Deep cobalt studio pedestal (#0E4D92) displaying classic analog hardware with
   * clean RTL technical spec callouts.
   */
  function createVintageHardwareShowcase(options) {
    const {
      headline = 'من المختبر إلى كل بيت',
      deviceModel = 'WM-1979',
      deviceName = 'مشغل شريط تناظري محمول',
      specs = [
        'استجابة ترددية: 40Hz – 12kHz',
        'هيكل ألمنيوم مؤكسد بالكوبالت',
        'تغذية مزدوجة منخفضة الضجيج'
      ]
    } = options || {};

    const section = document.createElement('section');
    section.className = 'scene-layer hardware-showcase-scene';
    section.setAttribute('data-component', 'VintageHardwareShowcase');

    section.innerHTML = `
      <div class="cobalt-studio-backdrop" aria-hidden="true"></div>
      <div class="hardware-content-wrap">
        <header class="hardware-header">
          <span class="hardware-model-tag" dir="ltr">${deviceModel}</span>
          <h2>${headline}</h2>
        </header>

        <div class="hardware-pedestal-stage">
          <svg class="hardware-device-svg" viewBox="0 0 420 560" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="${deviceName}">
            <rect x="64" y="42" width="292" height="476" rx="22" fill="#1464B4" stroke="#F7F5F0" stroke-width="4" />
            <rect x="64" y="42" width="110" height="476" rx="20" fill="#E8E1D3" />
            <rect x="86" y="72" width="66" height="36" rx="6" fill="#262A2E" />
            <circle cx="119" cy="182" r="22" fill="#D92B2B" />
            <rect x="200" y="96" width="124" height="278" rx="12" fill="#0E4D92" stroke="#F7F5F0" stroke-width="2.5" />
            <circle cx="262" cy="184" r="36" stroke="#F7F5F0" stroke-width="3" />
            <circle cx="262" cy="286" r="36" stroke="#F7F5F0" stroke-width="3" />
            <rect x="218" y="410" width="88" height="72" rx="8" fill="#262A2E" stroke="rgba(247,245,240,0.4)" stroke-width="2" />
            <rect x="234" y="434" width="56" height="8" rx="4" fill="#F2C94C" />
            <rect x="234" y="454" width="40" height="8" rx="4" fill="#F7F5F0" fill-opacity="0.7" />
          </svg>
          <div class="hardware-pedestal-shadow" aria-hidden="true"></div>
        </div>

        <div class="hardware-specs-panel">
          <h3>${deviceName}</h3>
          <ul>
            ${specs.map((spec) => `<li>${spec}</li>`).join('')}
          </ul>
        </div>
      </div>
    `;

    return section;
  }

  global.ArchivalComponents = global.ArchivalComponents || {};
  global.ArchivalComponents.VintageHardwareShowcase = createVintageHardwareShowcase;
})(window);
