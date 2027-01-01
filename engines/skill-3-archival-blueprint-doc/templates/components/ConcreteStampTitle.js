(function (global) {
  'use strict';

  /**
   * ConcreteStampTitle
   * Renders the heavy distressed archival red Arabic stamp and tilted vintage yellow date strip.
   */
  function createConcreteStampTitle(options) {
    const {
      stampText = 'مايو',
      dateStripText = '١٩٤٦',
      subtitle = 'من ورشة صغيرة إلى معيار عالمي للهندسة',
      archiveCode = 'DOC-ARC-1946'
    } = options || {};

    const wrapper = document.createElement('section');
    wrapper.className = 'scene-layer concrete-stamp-scene';
    wrapper.setAttribute('data-component', 'ConcreteStampTitle');
    wrapper.innerHTML = `
      <div class="concrete-wall-backdrop" aria-hidden="true"></div>
      <div class="archive-side-rails" aria-hidden="true">
        <div class="rack-module"><span class="dial"></span><span class="meter red"></span></div>
        <div class="rack-module"><span class="dial"></span><span class="meter amber"></span></div>
        <div class="rack-module"><span class="dial"></span><span class="meter blue"></span></div>
      </div>
      <div class="stamp-hero-cluster">
        <span class="archive-code-tag" dir="ltr">${archiveCode}</span>
        <div class="stamp-distress-wrap">
          <h1 class="archival-red-stamp">${stampText}</h1>
        </div>
        <div class="vintage-yellow-strip">
          <span>${dateStripText}</span>
        </div>
        <p class="concrete-subtitle">${subtitle}</p>
      </div>
    `;
    return wrapper;
  }

  global.ArchivalComponents = global.ArchivalComponents || {};
  global.ArchivalComponents.ConcreteStampTitle = createConcreteStampTitle;
})(window);
