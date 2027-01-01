(function (root) {
  'use strict';

  function createStepCarouselCard(step) {
    const s = Object.assign({
      stepCode: 'STEP 01',
      title: '',
      progress: 0,
      progressLabel: '',
      rows: []
    }, step || {});

    const card = document.createElement('article');
    card.className = 'step-carousel-card';
    card.setAttribute('dir', 'rtl');

    const head = document.createElement('div');
    head.className = 'step-card-header';

    const titleEl = document.createElement('h3');
    titleEl.className = 'step-card-title';
    titleEl.textContent = s.title;

    const tag = document.createElement('span');
    tag.className = 'step-card-code';
    tag.setAttribute('dir', 'ltr');
    tag.textContent = s.stepCode;

    head.appendChild(titleEl);
    head.appendChild(tag);
    card.appendChild(head);

    if (typeof s.progress === 'number' && s.progress > 0 && s.progressLabel) {
      const monitor = document.createElement('div');
      monitor.className = 'step-render-monitor';
      monitor.innerHTML = `<div class="monitor-spec" dir="ltr">${s.progressLabel}</div>`;
      const track = document.createElement('div');
      track.className = 'step-progress-track';
      const fill = document.createElement('div');
      fill.className = 'step-progress-fill';
      fill.style.width = `${Math.round(s.progress * 100)}%`;
      track.appendChild(fill);
      card.appendChild(monitor);
      card.appendChild(track);
    }

    const list = document.createElement('div');
    list.className = 'step-rows';
    s.rows.forEach((row) => {
      const item = document.createElement('div');
      item.className = 'step-row';

      const main = document.createElement('div');
      main.className = 'step-row-main';

      const dot = document.createElement('span');
      dot.className = row.checked === false ? 'step-row-dot muted' : 'step-row-dot';
      dot.textContent = row.checked === false ? '•' : '✓';

      const textWrap = document.createElement('div');
      textWrap.className = 'step-row-text';

      const lbl = document.createElement('div');
      lbl.className = 'step-row-label';
      lbl.textContent = row.label;
      textWrap.appendChild(lbl);

      if (row.detail) {
        const det = document.createElement('div');
        det.className = 'step-row-detail';
        det.textContent = row.detail;
        textWrap.appendChild(det);
      }

      main.appendChild(dot);
      main.appendChild(textWrap);
      item.appendChild(main);

      if (row.metric) {
        const m = document.createElement('span');
        m.className = 'step-row-metric';
        m.setAttribute('dir', 'ltr');
        m.textContent = row.metric;
        item.appendChild(m);
      }

      list.appendChild(item);
    });

    card.appendChild(list);
    return card;
  }

  root.OrbitalComponents = root.OrbitalComponents || {};
  root.OrbitalComponents.StepCarouselCard = createStepCarouselCard;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { StepCarouselCard: createStepCarouselCard };
  }
})(typeof window !== 'undefined' ? window : globalThis);
