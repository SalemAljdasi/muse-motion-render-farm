(function (global) {
  'use strict';

  /**
   * FilmGrainOverlay
   * Adds subtle 35mm monochrome archival grain, optical vignette, and registration frame marks.
   */
  function createFilmGrainOverlay() {
    const layer = document.createElement('div');
    layer.className = 'film-grain-overlay';
    layer.setAttribute('data-component', 'FilmGrainOverlay');
    layer.setAttribute('aria-hidden', 'true');

    layer.innerHTML = `
      <div class="film-grain-texture"></div>
      <div class="optical-vignette"></div>
      <div class="frame-registration top-right"></div>
      <div class="frame-registration top-left"></div>
      <div class="frame-registration bottom-right"></div>
      <div class="frame-registration bottom-left"></div>
    `;

    return layer;
  }

  global.ArchivalComponents = global.ArchivalComponents || {};
  global.ArchivalComponents.FilmGrainOverlay = createFilmGrainOverlay;
})(window);
