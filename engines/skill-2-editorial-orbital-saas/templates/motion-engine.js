(function (root) {
  'use strict';

  const C = root.OrbitalComponents || {};

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  // Smooth editorial cubic-bezier(0.22, 1, 0.36, 1) approximation via cubic solve
  function easeEditorial(t) {
    const x = clamp(t, 0, 1);
    return 1 - Math.pow(1 - x, 3.2);
  }

  // Analytical damped spring step response (stiffness=240, damping=26, mass=1.0)
  function springResponse(timeSec, stiffness, damping, mass) {
    if (timeSec <= 0) return 0;
    const k = stiffness || 240;
    const c = damping || 26;
    const m = mass || 1.0;
    const w0 = Math.sqrt(k / m);
    const zeta = c / (2 * Math.sqrt(k * m));
    if (zeta < 1) {
      const wd = w0 * Math.sqrt(1 - zeta * zeta);
      const decay = Math.exp(-zeta * w0 * timeSec);
      return 1 - decay * (Math.cos(wd * timeSec) + (zeta * w0 / wd) * Math.sin(wd * timeSec));
    }
    return 1 - Math.exp(-w0 * timeSec) * (1 + w0 * timeSec);
  }

  function buildKineticHeadline(text, highlightWords, style) {
    const h2 = document.createElement('h2');
    h2.className = 'kinetic-headline';
    h2.setAttribute('dir', 'rtl');
    const highlights = new Set(highlightWords || []);
    const words = String(text || '').split(/\s+/).filter(Boolean);
    const spans = words.map((word) => {
      const sp = document.createElement('span');
      sp.className = 'kinetic-word';
      sp.textContent = word;
      const clean = word.replace(/[.,،؟!«»]/g, '');
      if (highlights.has(clean) || highlights.has(word)) {
        if (style === 'underline') sp.classList.add('is-underline');
        else if (style === 'obsidian_pill') sp.classList.add('is-pill');
        else sp.classList.add('is-crimson');
      }
      h2.appendChild(sp);
      return sp;
    });
    return { element: h2, spans };
  }

  class EditorialOrbitalEngine {
    constructor(mountEl, storyboard) {
      this.mountEl = mountEl;
      this.storyboard = storyboard;
      this.duration = (storyboard.meta && storyboard.meta.durationSeconds) || 31.483;
      this.orbitalLayer = mountEl.querySelector('.orbital-layer');
      this.connectorLayer = mountEl.querySelector('.connector-layer');
      this.sceneLayer = mountEl.querySelector('.scene-layer');
      this.scenes = [];
      this.currentTime = 0;
      this.playing = false;
      this.rafId = null;
      this.lastTick = 0;

      this.rings = C.OrbitalRingCanvas({
        width: 1080,
        height: 1920,
        cx: 540,
        cy: 960
      });
      this.orbitalLayer.innerHTML = '';
      this.orbitalLayer.appendChild(this.rings.element);

      this.buildScenes();
      this.seekTo(0);
    }

    buildScenes() {
      this.sceneLayer.innerHTML = '';
      this.connectorLayer.innerHTML = '';
      this.scenes = (this.storyboard.scenes || []).map((cfg) => {
        const el = document.createElement('section');
        el.className = 'scene';
        el.dataset.sceneId = cfg.id;
        el.dataset.sceneType = cfg.type;
        const refs = { cfg, el, words: [], connector: null, track: null, dots: [], nodes: [], badges: [], compCards: [] };

        if (cfg.topPill) {
          const pill = document.createElement('div');
          pill.className = cfg.type === 'orbital_hub' ? 'top-pill dark' : 'top-pill';
          pill.innerHTML = `<span class="pill-dot"></span><span>${cfg.topPill}</span>`;
          el.appendChild(pill);
          refs.topPill = pill;
        }

        if (cfg.type === 'orbital_hero' || cfg.type === 'orbital_grid') {
          const stage = document.createElement('div');
          stage.className = 'badges-stage';
          (cfg.badges || []).forEach((b) => {
            const badgeEl = C.FloatingAppBadge(b);
            stage.appendChild(badgeEl);
            refs.badges.push(badgeEl);
          });
          el.appendChild(stage);
        }

        if (cfg.type === 'comparison_stack') {
          const stack = document.createElement('div');
          stack.className = 'comparison-stack';
          (cfg.comparisonCards || []).forEach((c, idx) => {
            const card = document.createElement('div');
            card.className = 'comparison-card';
            card.innerHTML = `
              <div class="comparison-card-head">
                <span class="comparison-filename" dir="ltr">${c.filename}</span>
                <span class="comparison-badge">${c.badge}</span>
              </div>
              <div class="comparison-wireframe">
                <div class="wireframe-thumb"></div>
                <div class="wireframe-lines"><span></span><span></span><span></span></div>
              </div>
              <div class="comparison-progress"><div style="width:${Math.round((c.progress || 0.72) * 100)}%"></div></div>
            `;
            stack.appendChild(card);
            refs.compCards.push({ el: card, idx });
          });
          el.appendChild(stack);
        }

        if (cfg.type === 'signpost_split' && cfg.signpost) {
          const sp = document.createElement('div');
          sp.className = 'signpost-wrap';
          sp.innerHTML = `
            <div class="signpost-pole"></div>
            <div class="signpost-board negative"><span>${cfg.signpost.negativeLabel}</span><span>×</span></div>
            <div class="signpost-board positive"><span>${cfg.signpost.positiveLabel}</span><span class="signpost-dot"></span></div>
          `;
          el.appendChild(sp);

          const conn = C.RedConnectorPath({
            d: 'M 150 1160 Q 370 1090 500 890',
            strokeWidth: 3.2
          });
          this.connectorLayer.appendChild(conn.element);
          conn.element.style.opacity = '0';
          refs.connector = conn;
        }

        if (cfg.type === 'orbital_hub') {
          const hubStage = document.createElement('div');
          hubStage.className = 'orbital-hub-stage';
          const core = document.createElement('div');
          core.className = 'orbital-core-hub';
          core.innerHTML = `<div class="hub-title" dir="ltr">${cfg.hubLabel || 'SKILL.md'}</div><div class="hub-sub">${cfg.hubSublabel || ''}</div>`;
          hubStage.appendChild(core);

          (cfg.nodes || []).forEach((n) => {
            const rad = (n.angleDeg * Math.PI) / 180;
            const x = 430 + Math.cos(rad) * n.radius;
            const y = 430 + Math.sin(rad) * n.radius;
            const nodeEl = document.createElement('div');
            nodeEl.className = 'orbital-node';
            nodeEl.style.left = `${x}px`;
            nodeEl.style.top = `${y}px`;
            nodeEl.innerHTML = `<div class="orbital-node-label" dir="ltr">${n.label}</div>`;
            hubStage.appendChild(nodeEl);
            refs.nodes.push({ el: nodeEl, cfg: n });
          });
          el.appendChild(hubStage);
        }

        if (cfg.type === 'step_carousel') {
          const dots = document.createElement('div');
          dots.className = 'carousel-dots';
          (cfg.steps || []).forEach((_, i) => {
            const d = document.createElement('span');
            d.className = i === 0 ? 'carousel-dot active' : 'carousel-dot';
            dots.appendChild(d);
            refs.dots.push(d);
          });
          el.appendChild(dots);

          const vp = document.createElement('div');
          vp.className = 'carousel-viewport';
          const track = document.createElement('div');
          track.className = 'carousel-track';
          (cfg.steps || []).forEach((step) => {
            track.appendChild(C.StepCarouselCard(step));
          });
          vp.appendChild(track);
          el.appendChild(vp);
          refs.track = track;
        }

        if (cfg.headline && cfg.type !== 'cta_pill' && cfg.type !== 'monogram_outro') {
          const built = buildKineticHeadline(cfg.headline, cfg.highlightWords, cfg.highlightStyle);
          el.appendChild(built.element);
          refs.words = built.spans;
        }

        if (cfg.subline && cfg.type !== 'cta_pill') {
          const sub = document.createElement('p');
          sub.className = 'kinetic-subline';
          sub.textContent = cfg.subline;
          el.appendChild(sub);
        }

        if (cfg.type === 'device_stack') {
          const wrap = document.createElement('div');
          wrap.className = 'device-stack-wrap';
          wrap.innerHTML = `
            <div class="studio-main-card">
              <div class="studio-rec" dir="ltr">PROD // 60FPS · 1080×1920</div>
              <div class="studio-center-spec">استوديو موشن متكامل</div>
              <div class="studio-timeline-bar"><div></div></div>
            </div>
          `;
          el.appendChild(wrap);

          const chips = document.createElement('div');
          chips.className = 'role-chips-row';
          (cfg.roleChips || []).forEach((label, idx) => {
            const c = document.createElement('span');
            c.className = idx === (cfg.activeRoleIndex || 0) ? 'role-chip active' : 'role-chip';
            c.textContent = label;
            chips.appendChild(c);
          });
          el.appendChild(chips);
        }

        if (cfg.type === 'cta_pill') {
          el.appendChild(C.PillCTABanner({
            eyebrow: cfg.topPill || 'بدك تبدأ اليوم؟',
            ctaLabel: cfg.ctaLabel || cfg.headline || 'علّق «موشن غرافيك»',
            subline: cfg.subline || '',
            dmTitle: cfg.dmPreview && cfg.dmPreview.title,
            dmUrl: cfg.dmPreview && cfg.dmPreview.url
          }));
        }

        if (cfg.type === 'monogram_outro') {
          const creator = (this.storyboard.meta && this.storyboard.meta.creator) || {};
          el.appendChild(C.MonogramOutro(creator));
        }

        this.sceneLayer.appendChild(el);
        return refs;
      });
    }

    seekTo(timeSec) {
      this.currentTime = clamp(timeSec, 0, this.duration);
      this.rings.update(this.currentTime, 1);

      this.scenes.forEach((s) => {
        const dur = Math.max(0.01, s.cfg.end - s.cfg.start);
        const local = this.currentTime - s.cfg.start;
        const active = local >= 0 && local < dur;
        s.el.classList.toggle('is-active', active);

        if (s.connector) {
          s.connector.element.style.opacity = active ? '1' : '0';
          if (active) {
            s.connector.setProgress(easeEditorial(local / Math.min(0.85, dur * 0.55)));
          }
        }

        if (!active) return;

        const enterSpring = springResponse(local, 240, 26, 1.0);
        const exitFade = local > dur - 0.25 ? clamp((dur - local) / 0.25, 0, 1) : 1;
        s.el.style.opacity = String(clamp(enterSpring, 0, 1) * exitFade);
        s.el.style.transform = `translate3d(0, ${((1 - clamp(enterSpring, 0, 1)) * 24).toFixed(2)}px, 0) scale(${(0.96 + 0.04 * clamp(enterSpring, 0, 1)).toFixed(4)})`;

        // Word-by-word kinetic reveal
        s.words.forEach((wordEl, idx) => {
          const wt = local - idx * 0.115;
          const p = easeEditorial(wt / 0.36);
          wordEl.style.opacity = String(p);
          wordEl.style.transform = `translate3d(0, ${((1 - p) * 24).toFixed(2)}px, 0)`;
          if (wordEl.classList.contains('is-underline')) {
            wordEl.style.setProperty('--ul-scale', String(easeEditorial((wt - 0.18) / 0.34)));
          }
        });

        // Floating badges spring pop + subtle drift
        s.badges.forEach((b, idx) => {
          const bp = springResponse(local - idx * 0.08, 240, 26, 1.0);
          const tilt = parseFloat(b.dataset.baseTilt || '0');
          const floatY = Math.sin(this.currentTime * 1.4 + idx * 1.1) * 5;
          b.style.opacity = String(clamp(bp, 0, 1));
          b.style.transform = `translate(-50%, calc(-50% + ${floatY.toFixed(2)}px)) scale(${(0.84 + 0.16 * bp).toFixed(3)}) rotate(${tilt}deg)`;
        });

        // Stacked comparison cards spread out
        s.compCards.forEach(({ el, idx }) => {
          const p = easeEditorial((local - idx * 0.12) / 0.48);
          const offsetY = (idx - 1) * 44 * p;
          const offsetX = (idx - 1) * -32 * p;
          const rot = (idx - 1) * 2.5 * p;
          el.style.transform = `translate(calc(-50% + ${offsetX.toFixed(1)}px), calc(-50% + ${offsetY.toFixed(1)}px)) rotate(${rot.toFixed(2)}deg)`;
          el.style.zIndex = String(10 - idx);
        });

        // Orbital hub sequential highlight
        if (s.nodes.length > 0) {
          let activeNode = null;
          s.nodes.forEach((n) => {
            const isHi = local >= (n.cfg.activeAt || 0);
            if (isHi) activeNode = n;
          });
          s.nodes.forEach((n) => n.el.classList.toggle('is-highlighted', n === activeNode));
          if (s.topPill && activeNode) {
            s.topPill.innerHTML = `<span class="pill-dot"></span><span dir="ltr">${activeNode.cfg.label}</span>`;
          }
        }

        // 3-step horizontal RTL sliding carousel
        if (s.track && s.dots.length > 0) {
          const count = s.dots.length;
          const segment = dur / count;
          const idx = Math.min(count - 1, Math.floor(local / segment));
          // Card 820 + gap 36 = 856 stride; -58 centres the 820 card
          // in the 936 viewport ((936-820)/2). RTL row + positive
          // translate reveals step 2, then 3, from the left.
          const slideOffset = idx * 856 - 58;
          s.track.style.transform = `translate3d(${slideOffset}px, 0, 0)`;
          s.track.style.transition = 'transform 0.54s cubic-bezier(0.22, 1, 0.36, 1)';
          s.dots.forEach((d, di) => d.classList.toggle('active', di === idx));
        }
      });
    }

    play() {
      if (this.playing) return;
      this.playing = true;
      this.lastTick = performance.now();
      const loop = (now) => {
        if (!this.playing) return;
        const dt = (now - this.lastTick) / 1000;
        this.lastTick = now;
        const next = this.currentTime + dt;
        this.seekTo(next >= this.duration ? 0 : next);
        if (this.onTimeUpdate) this.onTimeUpdate(this.currentTime, this.duration);
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    pause() {
      this.playing = false;
      if (this.rafId) cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  root.EditorialOrbitalEngine = EditorialOrbitalEngine;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { EditorialOrbitalEngine, easeEditorial, springResponse };
  }
})(typeof window !== 'undefined' ? window : globalThis);
