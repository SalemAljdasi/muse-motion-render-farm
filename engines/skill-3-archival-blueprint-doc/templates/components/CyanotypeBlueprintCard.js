(function (global) {
  'use strict';

  /**
   * CyanotypeBlueprintCard
   * Deep cobalt blueprint drafting sheet (#1464B4 / #0E4D92) with masking tape corners
   * and animated SVG stroke-dashoffset schematic line-draw reveals.
   */
  function createCyanotypeBlueprintCard(options) {
    const {
      sheetTitle = 'مخطط هندسة الصوت',
      sheetCode = 'CYANO-BP // 04',
      annotations = [
        'مسجل الشريط المغناطيسي',
        'مشغل الكاسيت المحمول',
        'شاشة الأنبوب الكاثودي',
        'محول الإشارة التناظرية'
      ]
    } = options || {};

    const section = document.createElement('section');
    section.className = 'scene-layer blueprint-reveal-scene';
    section.setAttribute('data-component', 'CyanotypeBlueprintCard');

    section.innerHTML = `
      <div class="drafting-desk-surface" aria-hidden="true"></div>
      <div class="cyanotype-sheet">
        <span class="masking-tape sheet-tape-top-right" aria-hidden="true"></span>
        <span class="masking-tape sheet-tape-top-left" aria-hidden="true"></span>
        <span class="masking-tape sheet-tape-bottom-right" aria-hidden="true"></span>
        <span class="masking-tape sheet-tape-bottom-left" aria-hidden="true"></span>

        <div class="blueprint-grid-overlay" aria-hidden="true"></div>
        <header class="blueprint-meta">
          <span class="blueprint-code" dir="ltr">${sheetCode}</span>
          <span class="blueprint-scale" dir="ltr">SCALE 1:2.5</span>
        </header>

        <svg class="blueprint-schematic-svg" viewBox="0 0 840 1120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="${sheetTitle}">
          <!-- Outer Technical Frame -->
          <rect class="draw-line" x="28" y="28" width="784" height="1064" stroke="#F7F5F0" stroke-width="3" />
          <rect class="draw-line" x="44" y="44" width="752" height="1032" stroke="#F7F5F0" stroke-width="1.2" stroke-opacity="0.7" />

          <!-- Top-Right Reel Schematic -->
          <g class="schematic-group">
            <rect class="draw-line" x="450" y="96" width="300" height="220" rx="10" stroke="#F7F5F0" stroke-width="2.6" />
            <circle class="draw-line" cx="540" cy="200" r="56" stroke="#F7F5F0" stroke-width="2.6" />
            <circle class="draw-line" cx="662" cy="200" r="56" stroke="#F7F5F0" stroke-width="2.6" />
            <circle class="draw-line" cx="540" cy="200" r="16" stroke="#F7F5F0" stroke-width="2" />
            <circle class="draw-line" cx="662" cy="200" r="16" stroke="#F7F5F0" stroke-width="2" />
            <line class="draw-line" x1="540" y1="256" x2="662" y2="256" stroke="#F7F5F0" stroke-width="2" />
          </g>

          <!-- Top-Left Cassette Schematic -->
          <g class="schematic-group">
            <rect class="draw-line" x="90" y="96" width="300" height="220" rx="10" stroke="#F7F5F0" stroke-width="2.6" />
            <rect class="draw-line" x="128" y="138" width="224" height="102" rx="6" stroke="#F7F5F0" stroke-width="2" />
            <circle class="draw-line" cx="188" cy="189" r="24" stroke="#F7F5F0" stroke-width="2.4" />
            <circle class="draw-line" cx="292" cy="189" r="24" stroke="#F7F5F0" stroke-width="2.4" />
            <path class="draw-line" d="M138 316 L160 278 H320 L342 316" stroke="#F7F5F0" stroke-width="2.2" />
          </g>

          <!-- Central Title Callout Window -->
          <rect class="draw-line" x="90" y="420" width="660" height="240" stroke="#F7F5F0" stroke-width="2" stroke-dasharray="10 8" />
          <line class="draw-line" x1="90" y1="364" x2="750" y2="364" stroke="#F7F5F0" stroke-width="1.5" stroke-opacity="0.7" />
          <line class="draw-line" x1="90" y1="716" x2="750" y2="716" stroke="#F7F5F0" stroke-width="1.5" stroke-opacity="0.7" />

          <!-- Bottom-Right CRT Schematic -->
          <g class="schematic-group">
            <rect class="draw-line" x="450" y="768" width="300" height="240" rx="14" stroke="#F7F5F0" stroke-width="2.6" />
            <rect class="draw-line" x="480" y="798" width="240" height="150" rx="10" stroke="#F7F5F0" stroke-width="2.2" />
            <path class="draw-line" d="M500 874 Q540 818, 570 874 T640 874 T700 874" stroke="#F7F5F0" stroke-width="2.2" />
          </g>

          <!-- Bottom-Left Signal Converter Schematic -->
          <g class="schematic-group">
            <rect class="draw-line" x="90" y="768" width="300" height="240" rx="14" stroke="#F7F5F0" stroke-width="2.6" />
            <line class="draw-line" x1="126" y1="842" x2="354" y2="842" stroke="#F7F5F0" stroke-width="2" />
            <circle class="draw-line" cx="176" cy="918" r="28" stroke="#F7F5F0" stroke-width="2.2" />
            <circle class="draw-line" cx="240" cy="918" r="28" stroke="#F7F5F0" stroke-width="2.2" />
            <circle class="draw-line" cx="304" cy="918" r="28" stroke="#F7F5F0" stroke-width="2.2" />
          </g>
        </svg>

        <div class="blueprint-center-title">
          <h2>${sheetTitle}</h2>
          <div class="blueprint-annotations-grid">
            ${annotations.slice(0, 4).map((note) => `<span class="bp-note">• ${note}</span>`).join('')}
          </div>
        </div>
      </div>
    `;

    return section;
  }

  global.ArchivalComponents = global.ArchivalComponents || {};
  global.ArchivalComponents.CyanotypeBlueprintCard = createCyanotypeBlueprintCard;
})(window);
